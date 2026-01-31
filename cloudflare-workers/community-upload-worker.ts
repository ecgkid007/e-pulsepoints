/**
 * Cloudflare Worker for Community Image Uploads
 * 
 * Handles secure image uploads to R2 bucket
 * Similar to reels upload but for community posts
 * 
 * Endpoints:
 * - POST /generate-upload: Get signed upload URL
 * - PUT /upload/:token: Upload image to R2
 * 
 * Environment:
 * - ADMIN_API_KEY: Admin authentication key
 * - COMMUNITY_BUCKET: R2 bucket binding
 * - UPLOAD_KV: KV namespace for upload tokens (optional)
 */

// Cloudflare Workers types
interface R2Bucket {
  put(key: string, value: ReadableStream | ArrayBuffer | ArrayBufferView | string | null, options?: R2PutOptions): Promise<R2Object | null>;
  get(key: string): Promise<R2ObjectBody | null>;
  delete(key: string): Promise<void>;
}

interface R2Object {
  key: string;
  version: string;
  size: number;
  etag: string;
  httpEtag: string;
  uploaded: Date;
  httpMetadata?: R2HTTPMetadata;
  customMetadata?: Record<string, string>;
}

interface R2ObjectBody extends R2Object {
  body: ReadableStream;
  bodyUsed: boolean;
  arrayBuffer(): Promise<ArrayBuffer>;
  text(): Promise<string>;
  json<T>(): Promise<T>;
  blob(): Promise<Blob>;
}

interface R2PutOptions {
  httpMetadata?: R2HTTPMetadata;
  customMetadata?: Record<string, string>;
}

interface R2HTTPMetadata {
  contentType?: string;
  contentLanguage?: string;
  contentDisposition?: string;
  contentEncoding?: string;
  cacheControl?: string;
  cacheExpiry?: Date;
}

interface KVNamespace {
  get(key: string, options?: { type?: 'text' | 'json' | 'arrayBuffer' | 'stream' }): Promise<string | null>;
  put(key: string, value: string | ArrayBuffer | ReadableStream, options?: { expirationTtl?: number; expiration?: number; metadata?: any }): Promise<void>;
  delete(key: string): Promise<void>;
  list(options?: { prefix?: string; limit?: number; cursor?: string }): Promise<{ keys: { name: string; expiration?: number; metadata?: any }[]; list_complete: boolean; cursor?: string }>;
}

interface Env {
  ADMIN_API_KEY: string;
  COMMUNITY_BUCKET: R2Bucket;
  UPLOAD_KV?: KVNamespace;
}

interface UploadRequest {
  userId: string;
  imageType?: 'post' | 'profile' | 'comment';
}

// Admin user IDs who can upload images
const ADMIN_USERS = [
  'admin@ecgkid.com',
  'support@ecgkid.com',
  'rajka@gmail.com',
  'epulsepoints@gmail.com',
];

// Generate secure token
function generateToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

// Validate image file
function validateImage(contentType: string | null, contentLength: string | null): { valid: boolean; error?: string } {
  if (!contentType) {
    return { valid: false, error: 'Missing Content-Type header' };
  }

  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(contentType.toLowerCase())) {
    return { valid: false, error: 'Invalid image type. Only JPEG, PNG, WebP, and GIF allowed' };
  }

  const maxSize = 5 * 1024 * 1024; // 5MB
  if (contentLength && parseInt(contentLength) > maxSize) {
    return { valid: false, error: 'Image too large. Max 5MB' };
  }

  return { valid: true };
}

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-key',
  'Access-Control-Max-Age': '86400',
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // ========================================
    // ENDPOINT 1: Generate Upload URL
    // ========================================
    if (url.pathname === '/generate-upload' && request.method === 'POST') {
      try {
        const body = await request.json() as UploadRequest;
        const { userId, imageType = 'post' } = body;

        if (!userId) {
          return new Response(JSON.stringify({ error: 'userId is required' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Verify admin authentication
        const authHeader = request.headers.get('Authorization');
        const adminKey = request.headers.get('x-admin-key');
        
        const isAdmin = adminKey === env.ADMIN_API_KEY || ADMIN_USERS.includes(userId);
        
        if (!isAdmin) {
          return new Response(JSON.stringify({ error: 'Unauthorized. Only admins can upload images.' }), {
            status: 403,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Generate upload token and R2 key
        const uploadToken = generateToken();
        const timestamp = Date.now();
        const imageKey = `community/${imageType}/${userId}/${timestamp}.webp`;

        // Store token in KV with 1 hour expiration (if KV available)
        if (env.UPLOAD_KV) {
          await env.UPLOAD_KV.put(uploadToken, imageKey, { expirationTtl: 3600 });
        }

        // Generate signed upload URL
        const uploadUrl = `${url.origin}/upload/${uploadToken}`;
        const imageUrl = `https://pub-47ccbb661f6c4eb38ff990ea77dfd16b.r2.dev/${imageKey}`;

        console.log('✅ Generated upload URL:', { uploadToken, imageKey, userId });

        return new Response(JSON.stringify({
          uploadUrl,
          imageUrl,
          token: uploadToken,
          expiresIn: 3600,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      } catch (error) {
        console.error('❌ Error generating upload URL:', error);
        return new Response(JSON.stringify({ 
          error: 'Failed to generate upload URL',
          details: error instanceof Error ? error.message : 'Unknown error'
        }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // ========================================
    // ENDPOINT 2: Upload Image to R2
    // ========================================
    if (url.pathname.startsWith('/upload/') && request.method === 'PUT') {
      try {
        const token = url.pathname.split('/')[2];

        if (!token) {
          return new Response(JSON.stringify({ error: 'Missing upload token' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Retrieve image key from KV
        let imageKey: string | null = null;
        
        if (env.UPLOAD_KV) {
          imageKey = await env.UPLOAD_KV.get(token);
          if (!imageKey) {
            return new Response(JSON.stringify({ error: 'Invalid or expired upload token' }), {
              status: 401,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
          }
        } else {
          // Fallback: extract from token (less secure)
          return new Response(JSON.stringify({ error: 'Upload token validation failed' }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Validate image
        const contentType = request.headers.get('Content-Type');
        const contentLength = request.headers.get('Content-Length');
        const validation = validateImage(contentType, contentLength);

        if (!validation.valid) {
          return new Response(JSON.stringify({ error: validation.error }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Upload to R2
        await env.COMMUNITY_BUCKET.put(imageKey, request.body, {
          httpMetadata: {
            contentType: contentType || 'image/webp',
            cacheControl: 'public, max-age=31536000, immutable',
          },
        });

        // Delete token from KV
        if (env.UPLOAD_KV) {
          await env.UPLOAD_KV.delete(token);
        }

        console.log('✅ Image uploaded successfully:', imageKey);

        return new Response(JSON.stringify({
          success: true,
          imageUrl: `https://pub-47ccbb661f6c4eb38ff990ea77dfd16b.r2.dev/${imageKey}`,
          message: 'Image uploaded successfully',
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

      } catch (error) {
        console.error('❌ Error uploading image:', error);
        return new Response(JSON.stringify({ 
          error: 'Failed to upload image',
          details: error instanceof Error ? error.message : 'Unknown error'
        }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // ========================================
    // 404 - Not Found
    // ========================================
    return new Response(JSON.stringify({ error: 'Not found' }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  },
};
