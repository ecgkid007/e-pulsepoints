/**
 * YouTube Embed Component
 * 
 * Renders YouTube videos inline in community posts
 * Responsive, lazy-loaded, with fallback thumbnail
 */

import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { getYouTubeThumbnail } from '@/utils/linkParser';

interface YouTubeEmbedProps {
  videoId: string;
  url: string;
  className?: string;
}

export default function YouTubeEmbed({ videoId, url, className = '' }: YouTubeEmbedProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handlePlay = () => {
    setIsLoaded(true);
  };

  if (hasError) {
    // Fallback: Show link if embed fails
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={`block w-full p-4 bg-red-50 border-2 border-red-200 rounded-xl hover:bg-red-100 transition-colors ${className}`}
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0">
            <Play className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900 mb-1">YouTube Video</p>
            <p className="text-sm text-gray-600 truncate">{url}</p>
          </div>
        </div>
      </a>
    );
  }

  if (!isLoaded) {
    // Show thumbnail with play button (lazy load)
    return (
      <button
        onClick={handlePlay}
        className={`relative w-full rounded-xl overflow-hidden group cursor-pointer ${className}`}
        aria-label="Play YouTube video"
      >
        <img
          src={getYouTubeThumbnail(videoId, 'high')}
          alt="YouTube video thumbnail"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          onError={() => setHasError(true)}
        />
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors duration-300" />
        
        {/* Play Button */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-red-600 rounded-full flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300 shadow-2xl">
            <Play className="w-8 h-8 sm:w-10 sm:h-10 text-white ml-1" fill="currentColor" />
          </div>
        </div>
        
        {/* YouTube Badge */}
        <div className="absolute top-3 left-3 bg-red-600 text-white px-2.5 py-1 rounded-full text-xs font-bold shadow-lg">
          YouTube
        </div>
      </button>
    );
  }

  // Show embedded player
  return (
    <div className={`relative w-full rounded-xl overflow-hidden shadow-lg ${className}`}>
      <div className="relative pb-[56.25%]">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
          title="YouTube video player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full"
          loading="lazy"
          onError={() => setHasError(true)}
        />
      </div>
    </div>
  );
}
