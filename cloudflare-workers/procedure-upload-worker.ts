// Cloudflare Worker for ICU Procedure Video Uploads
// Deploy with: wrangler deploy
// Environment: ADMIN_API_KEY, PROCEDURE_VIDEOS_BUCKET (R2 binding), UPLOAD_KV (optional)

interface Env {
  ADMIN_API_KEY: string;
  PROCEDURE_VIDEOS_BUCKET: R2Bucket;
  UPLOAD_KV?: KVNamespace;
}

interface UploadRequest {
  procedureId: number;
  stepNumber: number;
  adminKey: string;
}

interface UploadTokenData {
  procedureId: number;
  stepNumber: number;
  videoKey: string;
  expiresAt: number;
}

// Helper to generate secure random token
function generateToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

// Helper to validate video file
function validateVideoFile(contentType: string, contentLength: number): { valid: boolean; error?: string } {
  // Check file type
  if (!contentType.startsWith('video/')) {
    return { valid: false, error: 'Only video files are allowed' };
  }

  // Check file size (50MB limit for procedure videos)
  const MAX_SIZE = 50 * 1024 * 1024; // 50MB
  if (contentLength > MAX_SIZE) {
    return { valid: false, error: `Video file too large. Maximum size is ${MAX_SIZE / (1024 * 1024)}MB` };
  }

  return { valid: true };
}

// Generate unique video key for R2 storage
function generateVideoKey(procedureId: number, stepNumber: number): string {
  const timestamp = Date.now();
  return `procedures/procedure-${procedureId.toString().padStart(2, '0')}/step-${stepNumber.toString().padStart(2, '0')}-${timestamp}.mp4`;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // CORS headers
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, x-admin-key, x-upload-token',
    };

    // Handle preflight requests
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    try {
      // Endpoint 1: Generate upload token and presigned URL
      if (path === '/generate-upload' && request.method === 'POST') {
        const adminKey = request.headers.get('x-admin-key');
        
        // Verify admin authentication
        if (!adminKey || adminKey !== env.ADMIN_API_KEY) {
          return new Response(JSON.stringify({ error: 'Unauthorized' }), {
            status: 401,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }

        const body: UploadRequest = await request.json();
        const { procedureId, stepNumber } = body;

        // Validate request
        if (!procedureId || !stepNumber || stepNumber < 1 || stepNumber > 7) {
          return new Response(JSON.stringify({ 
            error: 'Invalid procedureId or stepNumber. stepNumber must be 1-7.' 
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }

        // Generate unique token and video key
        const token = generateToken();
        const videoKey = generateVideoKey(procedureId, stepNumber);
        const expiresAt = Date.now() + (60 * 60 * 1000); // 1 hour expiration

        // Store token data (in KV if available, otherwise in-memory)
        const tokenData: UploadTokenData = {
          procedureId,
          stepNumber,
          videoKey,
          expiresAt
        };

        if (env.UPLOAD_KV) {
          await env.UPLOAD_KV.put(`upload-token:${token}`, JSON.stringify(tokenData), {
            expirationTtl: 3600 // 1 hour
          });
        }

        // Generate public video URL
        const videoUrl = `https://videos.ecgkid.com/${videoKey}`;
        const uploadUrl = `${url.origin}/upload/${token}`;

        return new Response(JSON.stringify({
          token,
          uploadUrl,
          videoUrl,
          videoKey,
          expiresAt: new Date(expiresAt).toISOString()
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // Endpoint 2: Upload video file
      if (path.startsWith('/upload/') && request.method === 'PUT') {
        const token = path.split('/')[2];
        
        if (!token) {
          return new Response(JSON.stringify({ error: 'Missing upload token' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }

        // Retrieve token data
        let tokenData: UploadTokenData | null = null;
        
        if (env.UPLOAD_KV) {
          const stored = await env.UPLOAD_KV.get(`upload-token:${token}`);
          if (stored) {
            tokenData = JSON.parse(stored);
          }
        }

        if (!tokenData) {
          return new Response(JSON.stringify({ error: 'Invalid or expired upload token' }), {
            status: 401,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }

        // Check token expiration
        if (Date.now() > tokenData.expiresAt) {
          return new Response(JSON.stringify({ error: 'Upload token expired' }), {
            status: 401,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }

        // Validate video file
        const contentType = request.headers.get('Content-Type') || '';
        const contentLength = parseInt(request.headers.get('Content-Length') || '0');
        
        const validation = validateVideoFile(contentType, contentLength);
        if (!validation.valid) {
          return new Response(JSON.stringify({ error: validation.error }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }

        // Upload to R2
        try {
          await env.PROCEDURE_VIDEOS_BUCKET.put(tokenData.videoKey, request.body, {
            httpMetadata: {
              contentType: 'video/mp4',
              cacheControl: 'public, max-age=31536000' // 1 year cache
            },
            customMetadata: {
              procedureId: tokenData.procedureId.toString(),
              stepNumber: tokenData.stepNumber.toString(),
              uploadedAt: new Date().toISOString()
            }
          });

          // Clean up token
          if (env.UPLOAD_KV) {
            await env.UPLOAD_KV.delete(`upload-token:${token}`);
          }

          const videoUrl = `https://videos.ecgkid.com/${tokenData.videoKey}`;
          
          return new Response(JSON.stringify({
            success: true,
            videoUrl,
            videoKey: tokenData.videoKey,
            procedureId: tokenData.procedureId,
            stepNumber: tokenData.stepNumber
          }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });

        } catch (error) {
          console.error('R2 upload failed:', error);
          return new Response(JSON.stringify({ error: 'Upload failed' }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }
      }

      // Endpoint 3: Health check
      if (path === '/health' && request.method === 'GET') {
        return new Response(JSON.stringify({ 
          status: 'healthy', 
          service: 'procedure-video-upload',
          timestamp: new Date().toISOString()
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // Default: Not found
      return new Response(JSON.stringify({ error: 'Endpoint not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });

    } catch (error) {
      console.error('Worker error:', error);
      return new Response(JSON.stringify({ error: 'Internal server error' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
  }
};
