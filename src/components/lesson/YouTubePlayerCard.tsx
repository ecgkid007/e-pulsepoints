import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Volume2, Loader2 } from 'lucide-react';

interface YouTubePlayerCardProps {
  videoId: string;
  title: string;
  description?: string;
  videoDuration?: number; // seconds
  minimumWatchTime?: number; // seconds
  requireFullWatch?: boolean;
  onComplete?: () => void;
  onProgress?: (watchedSeconds: number) => void;
  className?: string;
}

/**
 * YouTubePlayerCard - Dark rounded video card with progress tracking
 * Embeds YouTube iframe with watch time monitoring
 * Calls onComplete when minimum watch threshold met
 * Preserves existing analytics integration
 */
export const YouTubePlayerCard: React.FC<YouTubePlayerCardProps> = ({
  videoId,
  title,
  description,
  videoDuration = 0,
  minimumWatchTime,
  requireFullWatch = false,
  onComplete,
  onProgress,
  className = '',
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [watchedSeconds, setWatchedSeconds] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const playerRef = useRef<any>(null);

  // Calculate minimum watch time (default 80% of duration)
  const minWatch = minimumWatchTime || (videoDuration > 0 ? Math.floor(videoDuration * 0.8) : 0);
  const watchPercentage = videoDuration > 0 ? (watchedSeconds / videoDuration) * 100 : 0;
  const isThresholdMet = watchedSeconds >= minWatch;

  useEffect(() => {
    // Load YouTube IFrame API
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    }

    // Initialize player when API ready
    const initPlayer = () => {
      if (window.YT && window.YT.Player) {
        playerRef.current = new window.YT.Player(`youtube-player-${videoId}`, {
          videoId,
          playerVars: {
            autoplay: 0,
            modestbranding: 1,
            rel: 0,
          },
          events: {
            onReady: () => setIsLoading(false),
            onStateChange: handleStateChange,
          },
        });
      }
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [videoId]);

  const handleStateChange = (event: any) => {
    // YT.PlayerState.PLAYING = 1
    if (event.data === 1) {
      startTracking();
    } else {
      stopTracking();
    }
  };

  const startTracking = () => {
    if (intervalRef.current) return;

    intervalRef.current = setInterval(() => {
      if (playerRef.current && playerRef.current.getCurrentTime) {
        const currentTime = Math.floor(playerRef.current.getCurrentTime());
        setWatchedSeconds((prev) => {
          const newTime = Math.max(prev, currentTime);
          onProgress?.(newTime);

          // Check if threshold met
          if (!isCompleted && newTime >= minWatch) {
            setIsCompleted(true);
            onComplete?.();
          }

          return newTime;
        });
      }
    }, 1000);
  };

  const stopTracking = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`w-full max-w-4xl mx-auto ${className}`}
    >


      {/* Video card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-xl overflow-hidden border-2 border-gray-200"
      >
        {/* Video container */}
        <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
          {/* Loading spinner */}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
            </div>
          )}

          {/* YouTube iframe */}
          <div
            id={`youtube-player-${videoId}`}
            className="absolute inset-0 w-full h-full"
          />
        </div>

        {/* Progress bar */}
        {videoDuration > 0 && (
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-4 py-3 border-t border-gray-200">
            {/* Progress indicator */}
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-gray-700">
                📹 Watch Progress
              </span>
              <span className="text-xs font-bold text-indigo-600">
                {Math.min(Math.floor(watchPercentage), 100)}%
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 bg-white/60 rounded-full overflow-hidden shadow-inner">
              <motion.div
                className={`h-full rounded-full ${
                  isThresholdMet
                    ? 'bg-gradient-to-r from-green-400 to-emerald-500'
                    : 'bg-gradient-to-r from-indigo-500 to-purple-600'
                }`}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(watchPercentage, 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>

            {/* Time info */}
            <div className="flex items-center justify-between mt-2">
              <span className="text-[10px] text-gray-600 font-medium">
                {formatTime(watchedSeconds)} / {formatTime(videoDuration)}
              </span>
              {minWatch > 0 && (
                <span
                  className={`text-[10px] font-semibold ${
                    isThresholdMet ? 'text-green-600' : 'text-gray-600'
                  }`}
                >
                  {isThresholdMet ? '✓ Completed' : `Watch ${formatTime(minWatch - watchedSeconds)} more`}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Completion badge */}
        {isCompleted && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-green-500 to-emerald-600 px-4 py-2 flex items-center justify-center gap-2"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
            >
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
              </svg>
            </motion.div>
            <span className="text-white font-bold text-sm">
              Video completed! Great work! 🎉
            </span>
          </motion.div>
        )}
      </motion.div>

      {/* Requirement notice */}
      {requireFullWatch && !isCompleted && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-3 bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-xl px-4 py-2.5 text-center"
        >
          <p className="text-xs font-semibold text-yellow-800">
            ⏱️ You must watch {minWatch > 0 ? formatTime(minWatch) : 'the entire video'} to continue
          </p>
        </motion.div>
      )}
    </motion.div>
  );
};

// Helper function to format seconds as MM:SS
function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Extend window type for YouTube API
declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

export default YouTubePlayerCard;
