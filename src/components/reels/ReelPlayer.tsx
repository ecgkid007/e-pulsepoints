/**
 * ReelPlayer Component
 * 
 * HTML5 video player optimized for vertical short-form content
 * 
 * Features:
 * - Autoplay when active
 * - Loops continuously
 * - Muted by default (tap to unmute)
 * - Smooth video loading
 * - Minimal UI (tap to show controls)
 * - Preload metadata only
 */

import React, { useRef, useEffect, useState } from 'react';
import { Volume2, VolumeX, BookOpen, Activity, Stethoscope, Lightbulb, Share2, Sparkles, Loader2 } from 'lucide-react';
import type { Reel } from '@/types/reels';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { toast } from '@/components/ui/use-toast';
import { Badge } from '@/components/ui/badge';
import { CanonicalLinkService } from '@/services/canonicalLinkService';

interface ReelPlayerProps {
  reel: Reel;
  isActive: boolean;
  shouldPreload?: boolean;
  onLoadComplete?: () => void;
  onError?: (error: Error) => void;
  onEnded?: () => void; // Callback when video ends
  onNavigate?: (tab: string) => void; // Navigation callback
}

export default function ReelPlayer({
  reel,
  isActive,
  shouldPreload = false,
  onLoadComplete,
  onError,
  onEnded,
  onNavigate,
}: ReelPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const autoShowTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [isMuted, setIsMuted] = useState(false); // Auto-on sound by default
  const [showControls, setShowControls] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isBuffering, setIsBuffering] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Handle autoplay when active (Phase 1: Removed force reload)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isActive) {
      // Phase 1 optimization: Only load if video not already buffered
      if (video.readyState < 3) {
        // Video not buffered - need to load
        console.log('📹 Loading video:', reel.videoUrl);
        video.load();
      } else {
        // Video already buffered - just play (no reload needed)
        console.log('📹 Video already buffered, playing immediately');
      }
      
      const playPromise = video.play();
      
      playPromise?.catch((error) => {
        console.warn('Autoplay failed:', error);
        // Autoplay blocked - usually requires user interaction
        setShowControls(true);
      });
    } else {
      video.pause();
    }
  }, [isActive, reel.videoUrl]);

  // Auto-show controls for 5 seconds when reel becomes active
  useEffect(() => {
    if (isActive && !isLoading) {
      // Show controls immediately when reel becomes active
      setShowControls(true);
      
      // Clear any existing timer
      if (autoShowTimerRef.current) {
        clearTimeout(autoShowTimerRef.current);
      }
      
      // Hide controls after 5 seconds
      autoShowTimerRef.current = setTimeout(() => {
        setShowControls(false);
      }, 5000);
    }
    
    // Cleanup on unmount or when isActive changes
    return () => {
      if (autoShowTimerRef.current) {
        clearTimeout(autoShowTimerRef.current);
        autoShowTimerRef.current = null;
      }
    };
  }, [isActive, isLoading]);

  // Handle video loading and buffering
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoadedMetadata = () => {
      setIsLoading(false);
      onLoadComplete?.();
    };

    const handleError = (e: Event) => {
      const videoElement = e.target as HTMLVideoElement;
      console.error('Video load error:', e);
      console.error('Video URL:', reel.videoUrl);
      console.error('Video error code:', videoElement.error?.code);
      console.error('Video error message:', videoElement.error?.message);
      console.error('Network state:', videoElement.networkState);
      console.error('Ready state:', videoElement.readyState);
      
      setHasError(true);
      setIsLoading(false);
      setIsBuffering(false);
      onError?.(new Error(`Failed to load video: ${videoElement.error?.message || 'Unknown error'}`));
    };

    const handleCanPlay = () => {
      setIsLoading(false);
      setIsBuffering(false);
    };

    const handleWaiting = () => {
      setIsBuffering(true);
    };

    const handlePlaying = () => {
      setIsBuffering(false);
    };

    const handleStalled = () => {
      setIsBuffering(true);
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('error', handleError);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('playing', handlePlaying);
    video.addEventListener('stalled', handleStalled);

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('error', handleError);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('stalled', handleStalled);
    };
  }, [reel.videoUrl, onLoadComplete, onError]);

  // Toggle mute
  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (video) {
      video.muted = !video.muted;
      setIsMuted(video.muted);
    }
  };

  // Handle tap to show/hide controls
  const handleTap = () => {
    // Clear the auto-show timer if it exists
    if (autoShowTimerRef.current) {
      clearTimeout(autoShowTimerRef.current);
      autoShowTimerRef.current = null;
    }
    
    const newShowState = !showControls;
    setShowControls(newShowState);
    
    // If showing controls, auto-hide after 4s
    if (newShowState) {
      autoShowTimerRef.current = setTimeout(() => {
        setShowControls(false);
      }, 4000);
    }
  };

  // Handle action button clicks
  const handleActionClick = (e: React.MouseEvent, action: string) => {
    e.stopPropagation();
    onNavigate?.(action);
  };

  // Handle share button with canonical deep linking
  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    try {
      // Generate Firebase Dynamic Link that wraps canonical URL
      // After Play Store install, app receives: https://links.ecgkid.com/reel?id={reelId}
      // useReelDeepLinkHandler auto-scrolls to this reel
      const thumbnailUrl = reel.thumbnailUrl || `https://videos.ecgkid.com/${reel.videoUrl}`;
      const shareLink = await CanonicalLinkService.shareReel(
        reel.id,
        reel.title,
        thumbnailUrl
      );
      
      console.log('🔗 Generated share link:', shareLink);
      console.log('📍 Will route to reel:', reel.id);
      
      // Enhanced share text with emojis for better preview
      const seriesName = reel.series ? reel.series.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : 'ECG Series';
      const shareText = `🩺 ${reel.title}\n\n📚 ${seriesName} - Part ${reel.seriesOrder || 1}\n${reel.description ? `\n${reel.description}\n` : ''}\n⏱️ ${Math.floor(reel.duration / 60)}:${(reel.duration % 60).toString().padStart(2, '0')} min`;
      
      const shareData = {
        title: `${reel.title} - ECGKid PulsePoints`,
        text: shareText,
        url: shareLink, // Firebase Dynamic Link (wraps canonical link)
      };

      if (Capacitor.isNativePlatform()) {
        // Use native share on mobile - Android will handle the deep link
        await Share.share(shareData);
        
        toast({
          title: 'Shared Successfully! 🎉',
          description: 'Link opens app if installed',
        });
      } else if (navigator.share) {
        // Use Web Share API on desktop if available
        await navigator.share(shareData);
      } else {
        // Fallback: Copy enhanced text + link to clipboard
        const textToCopy = `${shareText}\n\n${deepLinkUrl}`;
        await navigator.clipboard.writeText(textToCopy);
        toast({
          title: 'Link Copied! 📋',
          description: 'Opens in app if installed',
        });
      }
    } catch (error) {
      // User cancelled or error occurred
      if (error instanceof Error && error.name !== 'AbortError') {
        console.error('Share error:', error);
        toast({
          title: 'Share Failed',
          description: 'Could not share this video',
          variant: 'destructive',
        });
      }
    }
  };

  if (hasError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white">
        <div className="text-center p-4">
          <p className="text-lg mb-2">Failed to load video</p>
          <p className="text-sm text-gray-400">{reel.title}</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="relative w-full h-full bg-black"
      style={{ willChange: 'contents' }}
      onClick={handleTap}
    >
      {/* Video Element */}
      <video
        key={reel.id || reel.videoUrl}
        ref={videoRef}
        className="w-full h-full object-cover"
        src={reel.videoUrl}
        muted={isMuted}
        playsInline
        preload={shouldPreload ? 'auto' : 'metadata'}
        onEnded={onEnded}
        style={{
          maxHeight: '100vh',
          maxWidth: '100vw',
          objectFit: 'cover',
        }}
      />

      {/* YouTube Shorts-Style Loading Skeleton */}
      {isLoading && (
        <div className="absolute inset-0 bg-gradient-to-b from-gray-900 via-gray-800 to-black animate-pulse">
          {/* Shimmer effect */}
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          
          {/* Content skeleton */}
          <div className="absolute inset-0 flex flex-col justify-between p-4">
            {/* Top section - placeholder for controls */}
            <div className="flex justify-between items-start">
              <div className="w-8 h-8 rounded-full bg-gray-700 animate-pulse" />
              <div className="w-8 h-8 rounded-full bg-gray-700 animate-pulse" />
            </div>
            
            {/* Center - Loading spinner */}
            <div className="flex-1 flex items-center justify-center">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-gray-700 border-t-blue-500 animate-spin" />
                <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-blue-400 animate-pulse" />
              </div>
            </div>
            
            {/* Bottom section - placeholder for title */}
            <div className="space-y-3">
              <div className="h-6 bg-gray-700 rounded-lg w-3/4 animate-pulse" />
              <div className="h-4 bg-gray-700 rounded-lg w-1/2 animate-pulse" />
              <div className="flex gap-2">
                <div className="h-3 bg-gray-700 rounded-full w-20 animate-pulse" />
                <div className="h-3 bg-gray-700 rounded-full w-16 animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Buffering Indicator */}
      {isBuffering && !isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-20">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-gray-600/30 border-t-blue-500 animate-spin" />
            <Loader2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-blue-400 animate-spin" />
          </div>
        </div>
      )}

      {/* Mute/Unmute Button */}
      <button
        onClick={toggleMute}
        className={`
          absolute top-2 right-2 md:top-4 md:right-4 p-2 md:p-2.5 rounded-full bg-black bg-opacity-70 backdrop-blur-sm
          text-white transition-all duration-300 hover:bg-opacity-90 hover:scale-110 z-10
          ${showControls || !isActive ? 'opacity-100' : 'opacity-80'}
        `}
        aria-label={isMuted ? 'Unmute' : 'Mute'}
      >
        {isMuted ? <VolumeX size={18} className="md:w-5 md:h-5" /> : <Volume2 size={18} className="md:w-5 md:h-5" />}
      </button>

      {/* Action Buttons - Bottom Right */}
      <div className={`
        absolute bottom-16 right-2 md:bottom-24 md:right-4 flex flex-col gap-2 md:gap-3 transition-all duration-300
        ${showControls ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'}
      `}>
        {/* Learn Lessons */}
        <button
          onClick={(e) => handleActionClick(e, 'learn')}
          className="group relative p-2.5 md:p-4 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-200 backdrop-blur-sm"
          aria-label="Go to Lessons"
        >
          <BookOpen size={18} className="md:w-6 md:h-6" />
          <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-black bg-opacity-80 text-white text-xs px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            Learn Lessons
          </span>
        </button>

        {/* ECG Simulator */}
        <button
          onClick={(e) => handleActionClick(e, 'ecg-simulator')}
          className="group relative p-2.5 md:p-4 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-200 backdrop-blur-sm"
          aria-label="Try ECG Simulator"
        >
          <Activity size={18} className="md:w-6 md:h-6" />
          <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-black bg-opacity-80 text-white text-xs px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            ECG Simulator
          </span>
        </button>

        {/* Algorithms */}
        <button
          onClick={(e) => handleActionClick(e, 'algorithms')}
          className="group relative p-2.5 md:p-4 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-200 backdrop-blur-sm"
          aria-label="View Algorithms"
        >
          <Stethoscope size={18} className="md:w-6 md:h-6" />
          <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-black bg-opacity-80 text-white text-xs px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            Algorithms
          </span>
        </button>
      </div>

      {/* Reel Info (Bottom) - Premium Design with Series Badge */}
      <div 
        className={`
          absolute bottom-2 left-2 right-14 md:bottom-4 md:left-4 md:right-20 text-white transition-all duration-300
          ${showControls || !isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
        `}
      >
        <div className="bg-gradient-to-t from-black/90 via-black/70 to-transparent p-3 md:p-5 rounded-2xl backdrop-blur-md border border-white/10 shadow-2xl">
          {/* Series Badge */}
          <div className="flex items-center gap-2 mb-2">
            <Badge className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white text-[9px] md:text-xs px-2 md:px-3 py-0.5 md:py-1 font-semibold border-0 shadow-lg">
              <Sparkles className="w-2.5 h-2.5 md:w-3 md:h-3 mr-1" />
              {reel.series ? reel.series.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : 'ECG Series'}
            </Badge>
            <span className="text-[8px] md:text-[10px] text-gray-400 font-medium">
              Part {reel.seriesOrder || 1}
            </span>
          </div>
          
          {/* Title with Share button */}
          <div className="flex items-center gap-2 mb-1 md:mb-2">
            <h3 className="flex-1 text-xs md:text-lg font-bold drop-shadow-lg line-clamp-1 bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent">
              {reel.title}
            </h3>
            <button
              onClick={handleShare}
              className="flex-shrink-0 p-2 md:p-2.5 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all hover:scale-110 active:scale-95 border border-white/20"
              aria-label="Share Reel"
            >
              <Share2 size={14} className="md:w-4 md:h-4 text-white" />
            </button>
          </div>
          
          {/* Description */}
          {reel.description && (
            <p className="text-[10px] md:text-sm text-gray-300 line-clamp-1 md:line-clamp-2 drop-shadow-md leading-relaxed">
              {reel.description}
            </p>
          )}
          
          {/* Duration badge */}
          {reel.duration && (
            <div className="mt-2 inline-flex items-center gap-1 text-[9px] md:text-xs text-gray-400">
              <div className="w-1 h-1 rounded-full bg-blue-400 animate-pulse" />
              {Math.floor(reel.duration / 60)}:{(reel.duration % 60).toString().padStart(2, '0')} min
            </div>
          )}
        </div>
      </div>

      {/* Tap to see actions hint */}
      {!showControls && isActive && (
        <div className="absolute bottom-24 md:bottom-32 left-1/2 -translate-x-1/2 text-white text-[8px] md:text-[10px] bg-black bg-opacity-50 px-2 py-0.5 md:px-3 md:py-1.5 rounded-full animate-bounce backdrop-blur-sm">
          Tap to see actions
        </div>
      )}
    </div>
  );
}
