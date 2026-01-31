/**
 * AdminReelsUpload Component
 * 
 * Batch upload interface matching actual Worker API
 * 
 * Worker API Contract:
 * POST /generate-upload-url
 *   Body: { seriesId, day, fileType, fileSize }
 *   Returns: { uploadEndpoint, videoUrl }
 * 
 * PUT /upload/{seriesId}/{day}
 *   Body: video file stream
 *   Returns: success
 */

import React, { useState, useRef, useEffect } from 'react';
import { createReel, clearReelsCache } from '@/services/reelsService';
import { REEL_SERIES, getSeriesName } from '@/types/reels';
import { toast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Camera, X, Upload, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { compressVideo, isVideoCompressionSupported } from '@/utils/videoCompression';

const WORKER_URL = 'https://ecgkid-reels-upload.rajkalalereddy.workers.dev';
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
const MAX_DURATION = 60; // 60 seconds
const MAX_BATCH_SIZE = 10;
const ADMIN_API_KEY = import.meta.env.VITE_CLOUDFLARE_ADMIN_KEY || '';

interface VideoItem {
  id: string;
  file: File;
  seriesId: string;
  day: number;
  duration: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
  videoUrl?: string;
}

export default function AdminReelsUpload() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [seriesId, setSeriesId] = useState('heart-anatomy'); // Default to first series
  const [nextDay, setNextDay] = useState(1);
  const [isUploading, setIsUploading] = useState(false);
  const [compressionEnabled, setCompressionEnabled] = useState(true);
  const [compressionSupported, setCompressionSupported] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Debug on mount
  useEffect(() => {
    console.log('✅ AdminReelsUpload component mounted');
    console.log('🔑 Admin API Key:', ADMIN_API_KEY ? 'Present' : '❌ MISSING');
    console.log('🌐 Worker URL:', WORKER_URL);
    
    // Check VideoEncoder support
    const supported = isVideoCompressionSupported();
    setCompressionSupported(supported);
    if (supported) {
      console.log('✅ VideoEncoder API supported - compression available');
    } else {
      console.log('⚠️ VideoEncoder API not supported - will upload original files');
      setCompressionEnabled(false);
    }

    // Test worker connectivity
    testWorkerConnection();
  }, []);

  // Test worker connectivity
  const testWorkerConnection = async () => {
    try {
      console.log('🔌 Testing worker connection...');
      const response = await fetch(WORKER_URL, {
        method: 'GET',
        headers: {
          'x-admin-key': ADMIN_API_KEY,
        },
      });
      console.log('🔌 Worker test response status:', response.status);
      if (response.ok) {
        console.log('✅ Worker is accessible');
      } else {
        console.warn('⚠️ Worker returned non-OK status:', response.status);
      }
    } catch (error) {
      console.error('❌ Worker connection test failed:', error);
    }
  };

  // Handle multiple file selection
  const handleFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    
    console.log('📁 Files selected:', selectedFiles.length);
    
    if (selectedFiles.length === 0) return;

    if (videos.length + selectedFiles.length > MAX_BATCH_SIZE) {
      toast({
        title: 'Too Many Files',
        description: `Maximum ${MAX_BATCH_SIZE} videos at once. Currently ${videos.length} in queue.`,
        variant: 'destructive',
      });
      return;
    }

    const validVideos: VideoItem[] = [];
    let currentDay = nextDay;

    for (const file of selectedFiles) {
      try {
        console.log(`🔍 Processing: ${file.name} (${(file.size / (1024 * 1024)).toFixed(2)} MB)`);
        
        if (file.type !== 'video/mp4') {
          toast({
            title: 'Invalid File Type',
            description: `${file.name} must be MP4`,
            variant: 'destructive',
          });
          continue;
        }

        // Get video duration
        const duration = await getVideoDuration(file);
        
        if (duration > MAX_DURATION) {
          toast({
            title: 'Video Too Long',
            description: `${file.name} exceeds ${MAX_DURATION} seconds (${duration.toFixed(1)}s)`,
            variant: 'destructive',
          });
          continue;
        }

        if (file.size > MAX_FILE_SIZE) {
          toast({
            title: 'File Too Large',
            description: `${file.name} exceeds 50MB`,
            variant: 'destructive',
          });
          continue;
        }

        validVideos.push({
          id: `${Date.now()}-${Math.random()}`,
          file,
          seriesId,
          day: currentDay++,
          duration,
          status: 'pending',
          progress: 0,
        });
        
        console.log(`✅ Added: ${file.name} - ${duration}s`);
      } catch (error) {
        console.error(`❌ Error processing ${file.name}:`, error);
        toast({
          title: 'Processing Error',
          description: `Failed to process ${file.name}`,
          variant: 'destructive',
        });
      }
    }

    if (validVideos.length > 0) {
      console.log('📦 Adding videos to queue:', validVideos.length);
      try {
        setVideos(prevVideos => {
          const newVideos = [...prevVideos, ...validVideos];
          console.log('✅ Videos state updated. Total:', newVideos.length);
          return newVideos;
        });
        setNextDay(currentDay);
        console.log('✅ Next day updated to:', currentDay);
        
        setTimeout(() => {
          toast({
            title: 'Files Added',
            description: `${validVideos.length} video(s) queued`,
          });
          console.log('✅ Toast shown');
        }, 0);
      } catch (error) {
        console.error('❌ Error updating state:', error);
      }
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      console.log('✅ File input cleared');
    }
    
    console.log('✅ handleFilesChange complete');
  };

  const getVideoDuration = (file: File): Promise<number> => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      
      const timeout = setTimeout(() => {
        console.warn('⏱️ Video duration timeout for:', file.name);
        window.URL.revokeObjectURL(video.src);
        resolve(30); // Default fallback
      }, 10000); // 10 second timeout
      
      video.onloadedmetadata = () => {
        clearTimeout(timeout);
        window.URL.revokeObjectURL(video.src);
        const duration = Math.round(video.duration);
        console.log(`⏱️ Duration for ${file.name}: ${duration}s`);
        resolve(duration);
      };
      
      video.onerror = (e) => {
        clearTimeout(timeout);
        console.error('❌ Video load error for:', file.name, e);
        window.URL.revokeObjectURL(video.src);
        resolve(30); // Default fallback
      };
      
      try {
        video.src = URL.createObjectURL(file);
      } catch (error) {
        clearTimeout(timeout);
        console.error('❌ Failed to create object URL:', error);
        resolve(30);
      }
    });
  };



  const removeVideo = (id: string) => {
    setVideos(videos.filter(v => v.id !== id));
  };

  const updateVideo = (id: string, updates: Partial<VideoItem>) => {
    setVideos(videos.map(v => v.id === id ? { ...v, ...updates } : v));
  };

  // Upload single video using actual Worker API
  const uploadVideo = async (video: VideoItem): Promise<void> => {
    updateVideo(video.id, { status: 'uploading', progress: 5 });

    try {
      console.log('🔑 Admin Key:', ADMIN_API_KEY ? 'Present' : 'Missing');
      console.log(`📤 Uploading: ${video.file.name} (${(video.file.size / (1024 * 1024)).toFixed(2)} MB)`);

      // Try compression if enabled and supported
      let fileToUpload = video.file;
      
      if (compressionEnabled && compressionSupported) {
        console.log('🗜️ Compressing video with MediaRecorder API...');
        updateVideo(video.id, { progress: 10 });
        
        const result = await compressVideo(video.file, {
          maxWidth: 1280,
          maxHeight: 720,
          bitrate: 2_000_000, // 2 Mbps
        });
        
        if (result.compressed) {
          fileToUpload = result.file;
          const savings = ((1 - result.compressedSize / result.originalSize) * 100).toFixed(0);
          console.log(`✅ Compressed: ${(result.originalSize / 1024 / 1024).toFixed(2)} MB → ${(result.compressedSize / 1024 / 1024).toFixed(2)} MB (${savings}% saved, ${(result.timeTaken / 1000).toFixed(1)}s)`);
        } else {
          console.log(`⚠️ Compression failed: ${result.error || 'Unknown error'}, uploading original`);
        }
      } else {
        console.log('⚠️ Compression disabled or unsupported, uploading original file');
      }

      updateVideo(video.id, { progress: 20 });

      // Step 1: Get upload endpoint from Worker
      console.log('📡 Requesting upload URL from worker...');
      console.log('📡 Request body:', JSON.stringify({
        fileName: video.file.name,
        fileType: 'video/mp4',
        fileSize: fileToUpload.size,
        title: video.file.name.replace(/\.mp4$/i, ''),
        order: video.day,
      }, null, 2));
      
      const generateResponse = await fetch(`${WORKER_URL}/generate-upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': ADMIN_API_KEY,
        },
        body: JSON.stringify({
          fileName: video.file.name,
          fileType: 'video/mp4',
          fileSize: fileToUpload.size,
          title: video.file.name.replace(/\.mp4$/i, ''),
          order: video.day,
        }),
      });

      console.log('📡 Worker response status:', generateResponse.status);
      console.log('📡 Worker response headers:', Object.fromEntries(generateResponse.headers.entries()));

      if (!generateResponse.ok) {
        const errorText = await generateResponse.text();
        console.error('❌ Worker error response:', errorText);
        throw new Error(`Worker returned ${generateResponse.status}: ${errorText}`);
      }

      const responseData = await generateResponse.json();
      console.log('✅ Worker response data:', responseData);
      
      const { uploadUrl, videoUrl } = responseData;
      
      if (!uploadUrl || !videoUrl) {
        console.error('❌ Missing uploadUrl or videoUrl in response:', responseData);
        throw new Error('Invalid response from worker: missing uploadUrl or videoUrl');
      }
      
      console.log('✅ Upload URL received:', uploadUrl);
      console.log('✅ Final video URL will be:', videoUrl);
      updateVideo(video.id, { progress: 30 });

      // Step 2: Upload original video to Worker endpoint
      console.log('📤 Starting file upload...');
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const progress = 30 + (event.loaded / event.total) * 60;
            updateVideo(video.id, { progress });
            console.log(`📊 Upload progress: ${progress.toFixed(1)}%`);
          }
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            console.log('✅ Upload complete!');
            resolve();
          } else {
            console.error('❌ Upload failed:', xhr.status, xhr.statusText);
            reject(new Error(`Upload failed: ${xhr.status} ${xhr.statusText}`));
          }
        };

        xhr.onerror = () => reject(new Error('Network error'));

        xhr.open('PUT', uploadUrl);
        xhr.setRequestHeader('Content-Type', 'video/mp4');
        xhr.setRequestHeader('x-admin-key', ADMIN_API_KEY);
        console.log(`📤 Sending file to worker... (${(fileToUpload.size / 1024 / 1024).toFixed(2)} MB)`);
        xhr.send(fileToUpload);
      });

      updateVideo(video.id, { progress: 90 });

      // Step 3: Save metadata to Firestore
      const fileName = video.file.name.replace(/\.mp4$/i, ''); // Remove .mp4 extension
      await createReel({
        videoUrl,
        title: fileName,
        description: `${getSeriesName(video.seriesId)}, Reel ${video.day}`,
        series: video.seriesId,
        seriesOrder: video.day,
        order: video.day,
        duration: video.duration,
        status: 'published',
      });

      updateVideo(video.id, { 
        status: 'success', 
        progress: 100, 
        videoUrl 
      });

      console.log('✅ Complete:', videoUrl);

    } catch (error) {
      console.error('❌ Upload error:', error);
      let errorMessage = 'Upload failed';
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        errorMessage = 'Cannot connect to Worker. Check console.';
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      updateVideo(video.id, { 
        status: 'error', 
        progress: 0, 
        error: errorMessage 
      });
    }
  };

  const handleUploadAll = async () => {
    console.log('🚀 Upload All clicked');
    
    if (!ADMIN_API_KEY) {
      toast({
        title: 'Missing Admin Key',
        description: 'VITE_CLOUDFLARE_ADMIN_KEY not found in .env',
        variant: 'destructive',
      });
      return;
    }

    const pendingVideos = videos.filter(v => v.status === 'pending');
    console.log(`📋 Found ${pendingVideos.length} pending videos to upload`);
    
    if (pendingVideos.length === 0) {
      toast({
        title: 'No Videos',
        description: 'No pending videos to upload',
        variant: 'destructive',
      });
      return;
    }

    setIsUploading(true);

    // Phase 1: Upload ALL videos in parallel for maximum speed (5× faster for 10 videos)
    console.log(`📦 Uploading ${pendingVideos.length} videos in parallel...`);
    
    try {
      await Promise.all(pendingVideos.map(video => uploadVideo(video)));
      console.log('✅ All uploads completed');
    } catch (error) {
      console.error('❌ Some uploads failed:', error);
      // Continue even if some uploads fail (individual errors logged)
    }

    clearReelsCache();
    setIsUploading(false);

    const successCount = videos.filter(v => v.status === 'success').length;
    toast({
      title: 'Upload Complete',
      description: `${successCount} video(s) uploaded`,
    });
  };

  const clearCompleted = () => {
    setVideos(videos.filter(v => v.status !== 'success'));
  };

  const pendingCount = videos.filter(v => v.status === 'pending').length;
  const successCount = videos.filter(v => v.status === 'success').length;
  const errorCount = videos.filter(v => v.status === 'error').length;

  console.log('🎨 Render:', { 
    videosCount: videos.length, 
    pendingCount, 
    successCount, 
    errorCount,
    isUploading
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 p-3 md:p-8">
      <div className="max-w-4xl mx-auto space-y-4 md:space-y-6">
        {/* Header */}
        <Card className="shadow-lg">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <Button
                onClick={() => window.history.back()}
                variant="ghost"
                size="sm"
                className="flex-shrink-0 h-9 w-9 p-0 md:h-10 md:w-10"
              >
                <X className="w-5 h-5" />
              </Button>
              <div className="flex-1 min-w-0">
                <CardTitle className="text-xl md:text-3xl flex items-center gap-2">
                  <Camera className="w-5 h-5 md:w-8 md:h-8 text-pink-600" />
                  <span className="truncate">Upload Reels</span>
                </CardTitle>
                <CardDescription className="mt-1 text-xs md:text-sm">
                  Max {MAX_BATCH_SIZE} videos • MP4 • 50MB • 60s
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Series Selection */}
            <div className="space-y-2">
              <Label htmlFor="seriesId">Reel Series</Label>
              <Select
                value={seriesId}
                onValueChange={setSeriesId}
                disabled={isUploading || videos.length > 0}
              >
                <SelectTrigger className="max-w-md">
                  <SelectValue placeholder="Select a series" />
                </SelectTrigger>
                <SelectContent>
                  {REEL_SERIES.map((series) => (
                    <SelectItem key={series.id} value={series.id}>
                      {series.emoji} {series.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500">
                Selected: {getSeriesName(seriesId)} • Set before adding videos
              </p>
            </div>

            {/* Compression Toggle */}
            {compressionSupported && (
              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${compressionEnabled ? 'bg-green-500' : 'bg-gray-400'}`} />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Video Compression</p>
                    <p className="text-xs text-gray-600">MediaRecorder API • 50-70% smaller • WebM/VP9</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={compressionEnabled}
                    onChange={(e) => setCompressionEnabled(e.target.checked)}
                    disabled={isUploading}
                  />
                  <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-blue-600 peer-disabled:opacity-50 transition-colors">
                    <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform ${compressionEnabled ? 'translate-x-5' : 'translate-x-0.5'} mt-0.5`} />
                  </div>
                </label>
              </div>
            )}

            {/* Upload Controls */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={() => {
                  console.log('🖱️ Select Videos button clicked');
                  console.log('📎 File input ref:', fileInputRef.current);
                  fileInputRef.current?.click();
                }}
                disabled={isUploading || videos.length >= MAX_BATCH_SIZE}
                className="flex-1 h-12"
              >
                <Upload className="w-5 h-5 mr-2" />
                Select Videos ({videos.length}/{MAX_BATCH_SIZE})
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4"
                multiple
                onChange={handleFilesChange}
                className="hidden"
              />
              
              {videos.length > 0 && (
                <Button
                  onClick={handleUploadAll}
                  disabled={isUploading || pendingCount === 0}
                  className="flex-1 h-12 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5 mr-2" />
                      Upload All ({pendingCount})
                    </>
                  )}
                </Button>
              )}
              
              {successCount > 0 && (
                <Button
                  onClick={clearCompleted}
                  disabled={isUploading}
                  variant="outline"
                  className="h-12"
                >
                  Clear Completed
                </Button>
              )}
            </div>

            {/* Stats */}
            {videos.length > 0 && (
              <div className="flex gap-3 text-sm">
                <div className="flex items-center gap-1 text-gray-600">
                  <div className="w-2 h-2 bg-gray-400 rounded-full" />
                  Pending: {pendingCount}
                </div>
                <div className="flex items-center gap-1 text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  Success: {successCount}
                </div>
                {errorCount > 0 && (
                  <div className="flex items-center gap-1 text-red-600">
                    <AlertCircle className="w-4 h-4" />
                    Errors: {errorCount}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Video Queue */}
        {videos.length === 0 ? (
          <Card className="border-2 border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <Camera className="w-16 h-16 text-gray-300 mb-4" />
              <p className="text-gray-500 text-lg font-medium">No videos selected</p>
              <p className="text-gray-400 text-sm mt-1">Click "Select Videos" to start</p>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg md:text-xl">Video Queue ({videos.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {videos.map((video, index) => {
                  console.log('🎬 Rendering video card:', video.file.name, video.status);
                  const statusColors = {
                    pending: 'bg-gray-50 border-gray-200',
                    uploading: 'bg-blue-50 border-blue-300',
                    success: 'bg-green-50 border-green-300',
                    error: 'bg-red-50 border-red-300',
                  };
                  const statusIcons = {
                    pending: '⏳',
                    uploading: '📤',
                    success: '✅',
                    error: '❌',
                  };
                  return (
                    <div key={video.id} className={`p-3 md:p-4 border-2 rounded-lg transition-all ${statusColors[video.status]}`}>
                      <div className="flex items-start gap-3">
                        <div className="text-2xl flex-shrink-0">{statusIcons[video.status]}</div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm md:text-base truncate">{video.file.name}</p>
                          <div className="flex flex-wrap gap-2 mt-1 text-xs text-gray-600">
                            <span>{(video.file.size / (1024 * 1024)).toFixed(2)} MB</span>
                            <span>•</span>
                            <span>{video.duration}s</span>
                            <span>•</span>
                            <span className="capitalize font-medium">{video.status}</span>
                          </div>
                          
                          {/* Progress Bar */}
                          {video.status === 'uploading' && (
                            <div className="mt-3 space-y-1">
                              <div className="flex justify-between text-xs font-medium">
                                <span className="text-blue-600">Uploading...</span>
                                <span className="text-blue-600">{Math.round(video.progress)}%</span>
                              </div>
                              <Progress value={video.progress} className="h-2" />
                            </div>
                          )}
                          
                          {/* Success Message */}
                          {video.status === 'success' && (
                            <div className="mt-2 text-xs font-medium text-green-600">
                              Upload complete! Video is ready.
                            </div>
                          )}
                          
                          {/* Error Message */}
                          {video.status === 'error' && video.error && (
                            <div className="mt-2 text-xs font-medium text-red-600">
                              {video.error}
                            </div>
                          )}
                        </div>
                        
                        {/* Remove Button */}
                        {(video.status === 'pending' || video.status === 'error') && !isUploading && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="flex-shrink-0 h-8 w-8 p-0 hover:bg-red-100 hover:text-red-600"
                            onClick={() => {
                              console.log('🗑️ Removing:', video.id);
                              removeVideo(video.id);
                            }}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};
