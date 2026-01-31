/**
 * Modern Video Compression using MediaRecorder API + Canvas
 * 
 * Supports: Chrome 49+, Edge 79+, Android 5+
 * Produces valid MP4/WebM files that play everywhere
 */

interface CompressionResult {
  file: File;
  compressed: boolean;
  originalSize: number;
  compressedSize: number;
  timeTaken: number;
  error?: string;
}

/**
 * Check if video compression is supported
 */
export function isVideoCompressionSupported(): boolean {
  return typeof MediaRecorder !== 'undefined' && 
         MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ||
         MediaRecorder.isTypeSupported('video/webm;codecs=vp8') ||
         MediaRecorder.isTypeSupported('video/mp4');
}

/**
 * Compress video using MediaRecorder API
 * Creates valid video files with proper container format
 */
export async function compressVideo(
  file: File,
  options: {
    maxWidth?: number;
    maxHeight?: number;
    bitrate?: number;
  } = {}
): Promise<CompressionResult> {
  const startTime = Date.now();
  const originalSize = file.size;

  // Check support
  if (!isVideoCompressionSupported()) {
    console.warn('⚠️ MediaRecorder API not supported, skipping compression');
    return {
      file,
      compressed: false,
      originalSize,
      compressedSize: originalSize,
      timeTaken: 0,
      error: 'MediaRecorder API not supported in this browser',
    };
  }

  try {
    console.log('🗜️ Starting video compression...');

    // Default options
    const {
      maxWidth = 1280,
      maxHeight = 720,
      bitrate = 2_000_000, // 2 Mbps
    } = options;

    // Create video element to read source
    const video = document.createElement('video');
    video.src = URL.createObjectURL(file);
    video.muted = true; // Mute video playback during compression
    
    await new Promise((resolve, reject) => {
      video.onloadedmetadata = resolve;
      video.onerror = reject;
    });

    // Calculate target dimensions (maintain aspect ratio)
    let targetWidth = video.videoWidth;
    let targetHeight = video.videoHeight;
    
    if (targetWidth > maxWidth) {
      targetHeight = Math.round((targetHeight * maxWidth) / targetWidth);
      targetWidth = maxWidth;
    }
    
    if (targetHeight > maxHeight) {
      targetWidth = Math.round((targetWidth * maxHeight) / targetHeight);
      targetHeight = maxHeight;
    }

    // Ensure dimensions are even
    targetWidth = targetWidth - (targetWidth % 2);
    targetHeight = targetHeight - (targetHeight % 2);

    console.log(`📐 Original: ${video.videoWidth}x${video.videoHeight}`);
    console.log(`📐 Target: ${targetWidth}x${targetHeight}`);

    // Create canvas for re-encoding
    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d')!;

    // Get canvas video stream
    const canvasStream = canvas.captureStream(30); // 30 fps
    const videoTrack = canvasStream.getVideoTracks()[0];

    // Create audio element to capture audio separately
    const audioElement = document.createElement('audio');
    audioElement.src = URL.createObjectURL(file);
    audioElement.muted = true; // Mute audio playback during compression - only capture stream
    
    await new Promise((resolve) => {
      audioElement.onloadedmetadata = resolve;
    });

    // Capture audio stream from audio element
    let stream = new MediaStream([videoTrack]);
    
    try {
      // @ts-ignore - captureStream exists on HTMLMediaElement
      const audioStream = audioElement.captureStream();
      const audioTracks = audioStream.getAudioTracks();
      
      if (audioTracks.length > 0) {
        stream.addTrack(audioTracks[0]);
        console.log('✅ Audio track included');
      } else {
        console.warn('⚠️ No audio track found in video');
      }
    } catch (err) {
      console.warn('⚠️ Could not capture audio:', err);
    }

    // Choose best codec
    let mimeType = 'video/webm;codecs=vp9';
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = 'video/webm;codecs=vp8';
    }
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = 'video/webm';
    }

    console.log(`🎬 Using codec: ${mimeType}`);

    // Create MediaRecorder
    const chunks: Blob[] = [];
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: bitrate,
    });

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    // Start recording
    recorder.start(100); // Collect data every 100ms
    
    // Play both video and audio in sync
    video.currentTime = 0;
    audioElement.currentTime = 0;
    
    video.play();
    audioElement.play();

    // Draw frames
    const drawFrame = () => {
      if (video.paused || video.ended) {
        return;
      }
      ctx.drawImage(video, 0, 0, targetWidth, targetHeight);
      requestAnimationFrame(drawFrame);
    };

    drawFrame();

    // Wait for video to finish
    await new Promise<void>((resolve) => {
      video.onended = () => {
        audioElement.pause();
        recorder.stop();
        resolve();
      };
    });

    // Wait for final chunks
    await new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
    });

    // Combine chunks
    const compressedBlob = new Blob(chunks, { type: mimeType });
    const extension = mimeType.includes('webm') ? '.webm' : '.mp4';
    const compressedFile = new File(
      [compressedBlob],
      file.name.replace(/\.(mp4|webm)$/i, `-compressed${extension}`),
      { type: mimeType }
    );

    // Cleanup
    URL.revokeObjectURL(video.src);
    URL.revokeObjectURL(audioElement.src);
    stream.getTracks().forEach(track => track.stop());
    canvasStream.getTracks().forEach(track => track.stop());

    const timeTaken = Date.now() - startTime;
    const compressedSize = compressedFile.size;
    const savings = ((1 - compressedSize / originalSize) * 100).toFixed(0);

    console.log(`✅ Compression complete!`);
    console.log(`📊 ${(originalSize / 1024 / 1024).toFixed(2)} MB → ${(compressedSize / 1024 / 1024).toFixed(2)} MB`);
    console.log(`💾 Saved ${savings}% | ⏱️ ${(timeTaken / 1000).toFixed(1)}s`);

    return {
      file: compressedFile,
      compressed: true,
      originalSize,
      compressedSize,
      timeTaken,
    };

  } catch (error) {
    console.error('❌ Compression failed:', error);
    const timeTaken = Date.now() - startTime;
    
    return {
      file,
      compressed: false,
      originalSize,
      compressedSize: originalSize,
      timeTaken,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Get compression info without actually compressing
 */
export async function getVideoInfo(file: File): Promise<{
  width: number;
  height: number;
  duration: number;
  size: number;
}> {
  const video = document.createElement('video');
  video.src = URL.createObjectURL(file);
  
  await new Promise((resolve) => {
    video.onloadedmetadata = resolve;
  });

  const info = {
    width: video.videoWidth,
    height: video.videoHeight,
    duration: video.duration,
    size: file.size,
  };

  URL.revokeObjectURL(video.src);
  
  return info;
}
