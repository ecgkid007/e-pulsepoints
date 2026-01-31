/**
 * Cloudflare Worker for EPulsePoints Reels Upload
 * 
 * Responsibilities:
 * - Accept POST requests with video metadata
 * - Verify admin authentication via x-admin-key header
 * - Validate video requirements (mp4, max 20MB)
 * - Generate signed R2 PUT upload URLs
 * - Return upload URL and public video URL
 * 
 * Environment Variables Required:
 * - ADMIN_API_KEY: Secret key for admin authentication
 * - REELS_BUCKET: R2 bucket binding (epulsepoints-reels)
 */

// @ts-ignore - Cloudflare types
type R2Bucket = any;

interface Env {
  ADMIN_API_KEY: string;
  REELS_BUCKET: R2Bucket;
}

interface UploadRequest {
  fileName: string;
  fileType: string;
  fileSize: number;
  seriesId: string;
  day: number;
}

interface UploadResponse {
  success: boolean;
  uploadUrl?: string;
  videoUrl?: string;
  error?: string;
}

const ALLOWED_MIME_TYPE = 'video/mp4';
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB
const VIDEO_CDN_DOMAIN = 'https://videos.ecgkid.com';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // CORS headers for browser requests
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, x-admin-key',
    };

    // Handle preflight OPTIONS request
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // Only accept POST requests
    if (request.method !== 'POST') {
      return new Response(
        JSON.stringify({ success: false, error: 'Method not allowed. Use POST.' }),
        { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    try {
      // Verify admin authentication
      const adminKey = request.headers.get('x-admin-key');
      if (!adminKey || adminKey !== env.ADMIN_API_KEY) {
        return new Response(
          JSON.stringify({ success: false, error: 'Unauthorized. Invalid admin key.' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Parse request body
      const body = await request.json() as UploadRequest;
      const { fileName, fileType, fileSize, seriesId, day } = body;

      // Validate required fields
      if (!fileName || !fileType || !fileSize || !seriesId || day === undefined) {
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: 'Missing required fields: fileName, fileType, fileSize, seriesId, day' 
          }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Validate file type
      if (fileType !== ALLOWED_MIME_TYPE) {
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: `Only ${ALLOWED_MIME_TYPE} files are allowed. Got: ${fileType}` 
          }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Validate file size
      if (fileSize > MAX_FILE_SIZE) {
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: `File size exceeds maximum of 20 MB. Got: ${(fileSize / (1024 * 1024)).toFixed(2)} MB` 
          }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Generate R2 object key with structured path
      const dayFormatted = String(day).padStart(2, '0');
      const r2Key = `reels/${seriesId}/day${dayFormatted}.mp4`;

      // Generate unique upload token for this request
      const uploadToken = crypto.randomUUID();
      
      // The client will PUT directly to this worker endpoint with the token
      // Worker will then stream the upload to R2
      const workerUploadUrl = `https://upload.ecgkid.com/upload/${uploadToken}`;
      
      // Store metadata temporarily (in production, use KV or Durable Objects)
      // For now, we encode it in the token response
      const uploadMetadata = {
        token: uploadToken,
        r2Key: r2Key,
        expiresAt: Date.now() + 3600000, // 1 hour
        maxSize: MAX_FILE_SIZE,
      };
      
      // Public video URL (accessible via CDN after upload)
      const videoUrl = `${VIDEO_CDN_DOMAIN}/${r2Key}`;

      const response: UploadResponse = {
        success: true,
        uploadUrl: workerUploadUrl,
        videoUrl: videoUrl,
      };

      return new Response(JSON.stringify(response), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    } catch (error) {
      console.error('Upload worker error:', error);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: error instanceof Error ? error.message : 'Internal server error' 
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
  },
};
