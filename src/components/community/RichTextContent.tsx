/**
 * Rich Text Content Component
 * 
 * Renders post content with:
 * - Clickable links
 * - YouTube embeds
 * - Hashtag badges
 * - Plain text
 */

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { ExternalLink } from 'lucide-react';
import { parseContent, getDomainFromUrl } from '@/utils/linkParser';
import YouTubeEmbed from './YouTubeEmbed';

interface RichTextContentProps {
  content: string;
  className?: string;
  showYouTubeEmbeds?: boolean;
}

export default function RichTextContent({ 
  content, 
  className = '',
  showYouTubeEmbeds = true 
}: RichTextContentProps) {
  const parts = parseContent(content);
  
  // Separate YouTube embeds from inline content
  const youtubeEmbeds = parts.filter(p => p.type === 'youtube');
  const inlineContent = parts.filter(p => p.type !== 'youtube' || !showYouTubeEmbeds);

  return (
    <div className={className}>
      {/* Inline content (text, links, hashtags) */}
      <div className="text-gray-900 text-base leading-relaxed mb-3">
        {inlineContent.map((part, index) => {
          switch (part.type) {
            case 'hashtag':
              return (
                <Badge 
                  key={index} 
                  variant="secondary" 
                  className="text-xs mr-1 mb-1 px-2 py-1 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 transition-colors cursor-pointer"
                >
                  {part.content}
                </Badge>
              );
            
            case 'link':
              return (
                <a
                  key={index}
                  href={part.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 hover:underline font-medium transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  {getDomainFromUrl(part.url || part.content)}
                  <ExternalLink className="w-3 h-3 flex-shrink-0" />
                </a>
              );
            
            case 'youtube':
              // If embeds are disabled, show as link
              if (!showYouTubeEmbeds) {
                return (
                  <a
                    key={index}
                    href={part.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-red-600 hover:text-red-700 hover:underline font-medium transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    YouTube Video
                    <ExternalLink className="w-3 h-3 flex-shrink-0" />
                  </a>
                );
              }
              return null; // Will be rendered separately below
            
            case 'text':
            default:
              return <span key={index}>{part.content}</span>;
          }
        })}
      </div>

      {/* YouTube embeds (full width, below text) */}
      {showYouTubeEmbeds && youtubeEmbeds.length > 0 && (
        <div className="space-y-3">
          {youtubeEmbeds.map((embed, index) => (
            <YouTubeEmbed
              key={index}
              videoId={embed.videoId!}
              url={embed.url!}
              className="aspect-video"
            />
          ))}
        </div>
      )}
    </div>
  );
}
