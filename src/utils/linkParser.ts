/**
 * Link Parser Utility
 * 
 * Detects and parses URLs in text content
 * Supports: YouTube, general URLs, link validation
 */

export interface ParsedContent {
  type: 'text' | 'link' | 'youtube' | 'hashtag';
  content: string;
  url?: string;
  videoId?: string;
}

/**
 * Extract YouTube video ID from various URL formats
 */
export const extractYouTubeId = (url: string): string | null => {
  try {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/live\/([a-zA-Z0-9_-]{11})/
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }

    return null;
  } catch (error) {
    console.error('Error extracting YouTube ID:', error);
    return null;
  }
};

/**
 * Check if URL is a YouTube link
 */
export const isYouTubeUrl = (url: string): boolean => {
  return /(?:youtube\.com|youtu\.be)/.test(url);
};

/**
 * Validate and sanitize URL
 */
export const sanitizeUrl = (url: string): string | null => {
  try {
    // Add protocol if missing
    let fullUrl = url;
    if (!/^https?:\/\//i.test(url)) {
      fullUrl = 'https://' + url;
    }

    const urlObj = new URL(fullUrl);
    
    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      return null;
    }

    return urlObj.href;
  } catch (error) {
    return null;
  }
};

/**
 * Parse text content into structured parts
 * Detects: URLs, YouTube links, hashtags
 */
export const parseContent = (text: string): ParsedContent[] => {
  const parts: ParsedContent[] = [];
  
  // URL pattern (improved to catch more URLs)
  const urlPattern = /(https?:\/\/[^\s]+|www\.[^\s]+|[a-zA-Z0-9-]+\.[a-zA-Z]{2,}[^\s]*)/gi;
  
  // Hashtag pattern
  const hashtagPattern = /#[a-zA-Z0-9_]+/g;
  
  let lastIndex = 0;
  const matches: Array<{ index: number; match: string; type: 'url' | 'hashtag' }> = [];
  
  // Find all URLs
  let urlMatch;
  while ((urlMatch = urlPattern.exec(text)) !== null) {
    matches.push({ 
      index: urlMatch.index, 
      match: urlMatch[0],
      type: 'url'
    });
  }
  
  // Find all hashtags
  let hashtagMatch;
  while ((hashtagMatch = hashtagPattern.exec(text)) !== null) {
    matches.push({ 
      index: hashtagMatch.index, 
      match: hashtagMatch[0],
      type: 'hashtag'
    });
  }
  
  // Sort matches by position
  matches.sort((a, b) => a.index - b.index);
  
  // Process matches
  matches.forEach((match) => {
    // Add text before match
    if (match.index > lastIndex) {
      const textBefore = text.substring(lastIndex, match.index);
      if (textBefore) {
        parts.push({ type: 'text', content: textBefore });
      }
    }
    
    if (match.type === 'url') {
      const sanitized = sanitizeUrl(match.match);
      if (sanitized) {
        if (isYouTubeUrl(sanitized)) {
          const videoId = extractYouTubeId(sanitized);
          if (videoId) {
            parts.push({ 
              type: 'youtube', 
              content: match.match,
              url: sanitized,
              videoId 
            });
          } else {
            parts.push({ 
              type: 'link', 
              content: match.match,
              url: sanitized 
            });
          }
        } else {
          parts.push({ 
            type: 'link', 
            content: match.match,
            url: sanitized 
          });
        }
      } else {
        // Invalid URL, treat as text
        parts.push({ type: 'text', content: match.match });
      }
    } else if (match.type === 'hashtag') {
      parts.push({ type: 'hashtag', content: match.match });
    }
    
    lastIndex = match.index + match.match.length;
  });
  
  // Add remaining text
  if (lastIndex < text.length) {
    const remainingText = text.substring(lastIndex);
    if (remainingText) {
      parts.push({ type: 'text', content: remainingText });
    }
  }
  
  // If no matches found, return entire text as one part
  if (parts.length === 0) {
    parts.push({ type: 'text', content: text });
  }
  
  return parts;
};

/**
 * Get YouTube thumbnail URL
 */
export const getYouTubeThumbnail = (videoId: string, quality: 'default' | 'medium' | 'high' | 'max' = 'medium'): string => {
  const qualityMap = {
    default: 'default',      // 120x90
    medium: 'mqdefault',     // 320x180
    high: 'hqdefault',       // 480x360
    max: 'maxresdefault'     // 1280x720
  };
  
  return `https://img.youtube.com/vi/${videoId}/${qualityMap[quality]}.jpg`;
};

/**
 * Get domain from URL for display
 */
export const getDomainFromUrl = (url: string): string => {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace('www.', '');
  } catch (error) {
    return url;
  }
};
