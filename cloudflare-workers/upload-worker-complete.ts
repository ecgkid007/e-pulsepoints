/**
 * Cloudflare Worker for EPulsePoints Reels Upload (Complete Implementation)
 * 
 * This worker handles both:
 * 1. POST /generate-upload - Generate upload URL and metadata
 * 2. PUT /upload/:token - Receive video bytes and stream to R2
 * 
 * Environment Variables Required:
 * - ADMIN_API_KEY: Secret key for admin authentication
 * - REELS_BUCKET: R2 bucket binding (epulsepoints-reels)
 * - UPLOAD_KV: KV namespace for storing upload tokens (optional)
 * 
 * Note: Types are provided by @cloudflare/workers-types
 * Install with: npm install -D @cloudflare/workers-types
 */

// @ts-ignore - Cloudflare types
type R2Bucket = any;
type KVNamespace = any;
type ExecutionContext = any;

interface Env {
  ADMIN_API_KEY: string;
  REELS_BUCKET: R2Bucket;
  UPLOAD_KV?: KVNamespace;
}

interface GenerateUploadRequest {
  fileName: string;
  fileType: string;
  fileSize: number;
  title: string;
  order: number;
}

interface UploadMetadata {
  r2Key: string;
  fileType: string;
  fileSize: number;
  expiresAt: number;
}

interface GenerateUploadResponse {
  success: boolean;
  uploadUrl?: string;
  videoUrl?: string;
  token?: string;
  error?: string;
}

const ALLOWED_MIME_TYPE = 'video/mp4';
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
const VIDEO_CDN_DOMAIN = 'https://videos.ecgkid.com';
const TOKEN_EXPIRY_MS = 3600000; // 1 hour

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, PUT, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, x-admin-key',
};

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    // Handle preflight OPTIONS request
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    // Route: Generate upload URL
    if (path === '/generate-upload' && request.method === 'POST') {
      return handleGenerateUpload(request, env);
    }

    // Route: Handle direct upload
    if (path.startsWith('/upload/') && request.method === 'PUT') {
      const token = path.split('/')[2];
      return handleDirectUpload(request, env, token);
    }

    // 404 for other routes
    return new Response(
      JSON.stringify({ success: false, error: 'Not found' }),
      { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  },
};

/**
 * Handle POST /generate-upload
 * Validates request and generates upload token + URLs
 */
async function handleGenerateUpload(request: Request, env: Env): Promise<Response> {
  try {
    // Verify admin authentication
    const adminKey = request.headers.get('x-admin-key');
    if (!adminKey || adminKey !== env.ADMIN_API_KEY) {
      return jsonResponse({ success: false, error: 'Unauthorized. Invalid admin key.' }, 401);
    }

    // Parse and validate request
    const body = await request.json() as GenerateUploadRequest;
    const { fileName, fileType, fileSize, title, order } = body;

    if (!fileName || !fileType || !fileSize || !title || order === undefined) {
      return jsonResponse({ 
        success: false, 
        error: 'Missing required fields: fileName, fileType, fileSize, title, order' 
      }, 400);
    }

    if (fileType !== ALLOWED_MIME_TYPE) {
      return jsonResponse({ 
        success: false, 
        error: `Only ${ALLOWED_MIME_TYPE} files allowed. Got: ${fileType}` 
      }, 400);
    }

    if (fileSize > MAX_FILE_SIZE) {
      return jsonResponse({ 
        success: false, 
        error: `File size exceeds 50 MB. Got: ${(fileSize / (1024 * 1024)).toFixed(2)} MB` 
      }, 400);
    }

    // Generate R2 key with structured path using order number
    const orderFormatted = String(order).padStart(3, '0');
    const timestamp = Date.now();
    const r2Key = `reels/reel-${orderFormatted}-${timestamp}.mp4`;
    
    // Store upload metadata (in KV if available, or encode in token)
    const metadata: UploadMetadata = {
      r2Key,
      fileType,
      fileSize,
      expiresAt: Date.now() + TOKEN_EXPIRY_MS,
    };

    let uploadToken: string;

    if (env.UPLOAD_KV) {
      uploadToken = crypto.randomUUID();
      await env.UPLOAD_KV.put(
        `upload:${uploadToken}`, 
        JSON.stringify(metadata), 
        { expirationTtl: 3600 }
      );
    } else {
      // Fallback: Encode metadata in token (base64 JSON)
      uploadToken = btoa(JSON.stringify(metadata));
    }

    const response: GenerateUploadResponse = {
      success: true,
      uploadUrl: `https://ecgkid-reels-upload.rajkalalereddy.workers.dev/upload/${uploadToken}`,
      videoUrl: `${VIDEO_CDN_DOMAIN}/${r2Key}`,
      token: uploadToken,
    };

    return jsonResponse(response, 200);

  } catch (error) {
    console.error('Generate upload error:', error);
    return jsonResponse({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Internal server error' 
    }, 500);
  }
}

/**
 * Handle PUT /upload/:token
 * Streams video bytes directly to R2
 */
async function handleDirectUpload(
  request: Request, 
  env: Env, 
  token: string
): Promise<Response> {
  try {
    if (!token) {
      return jsonResponse({ success: false, error: 'Upload token required' }, 400);
    }

    // Verify admin authentication
    const adminKey = request.headers.get('x-admin-key');
    if (!adminKey || adminKey !== env.ADMIN_API_KEY) {
      return jsonResponse({ success: false, error: 'Unauthorized. Invalid admin key.' }, 401);
    }

    // Retrieve upload metadata
    let metadata: UploadMetadata | null = null;

    if (env.UPLOAD_KV) {
      const metadataStr = await env.UPLOAD_KV.get(`upload:${token}`);
      if (!metadataStr) {
        return jsonResponse({ success: false, error: 'Invalid or expired upload token' }, 401);
      }
      metadata = JSON.parse(metadataStr);
    } else {
      // Fallback: Decode metadata from token (base64 encoded JSON)
      try {
        const decoded = atob(token);
        metadata = JSON.parse(decoded) as UploadMetadata;
      } catch (e) {
        return jsonResponse({ 
          success: false, 
          error: 'Upload KV not configured and token decode failed.' 
        }, 500);
      }
    }

    // Check expiry
    if (!metadata || metadata.expiresAt < Date.now()) {
      return jsonResponse({ success: false, error: 'Upload token expired' }, 401);
    }

    // Validate content type
    const contentType = request.headers.get('content-type');
    if (contentType !== ALLOWED_MIME_TYPE) {
      return jsonResponse({ 
        success: false, 
        error: `Invalid content type. Expected ${ALLOWED_MIME_TYPE}` 
      }, 400);
    }

    // Stream video to R2
    const videoBody = request.body;
    if (!videoBody) {
      return jsonResponse({ success: false, error: 'No video data provided' }, 400);
    }

    await env.REELS_BUCKET.put(metadata.r2Key, videoBody, {
      httpMetadata: {
        contentType: ALLOWED_MIME_TYPE,
      },
    });

    // Clean up token
    if (env.UPLOAD_KV) {
      await env.UPLOAD_KV.delete(`upload:${token}`);
    }

    return jsonResponse({ 
      success: true, 
      message: 'Video uploaded successfully',
      videoUrl: `${VIDEO_CDN_DOMAIN}/${metadata.r2Key}`,
    }, 200);

  } catch (error) {
    console.error('Direct upload error:', error);
    return jsonResponse({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Upload failed' 
    }, 500);
  }
}

/**
 * Helper to return JSON responses with CORS
 */
function jsonResponse(data: any, status: number): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
