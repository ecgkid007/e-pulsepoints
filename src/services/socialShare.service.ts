/**
 * Social Sharing Service
 * Beautiful share cards for achievements, badges, scores, streaks
 * Supports: WhatsApp, Twitter, Facebook, Instagram, LinkedIn, Copy Link
 */

import html2canvas from 'html2canvas';

export interface ShareableContent {
  type: 'achievement' | 'badge' | 'score' | 'streak' | 'lesson' | 'rank' | 'milestone';
  title: string;
  description: string;
  stats?: {
    label: string;
    value: string | number;
    icon?: string;
  }[];
  imageUrl?: string;
  colors?: {
    primary: string;
    secondary: string;
    accent: string;
  };
  metadata?: {
    username?: string;
    date?: string;
    rank?: string;
    xp?: number;
    gems?: number;
  };
}

export interface ShareOptions {
  platform: 'whatsapp' | 'twitter' | 'facebook' | 'instagram' | 'linkedin' | 'copy' | 'download';
  content: ShareableContent;
  includeAppLink?: boolean;
}

const APP_URL = 'https://pulsepoints.app'; // Update with actual URL
const APP_NAME = 'ECGKid PulsePoints';

/**
 * Generate share text based on content type
 */
export function generateShareText(content: ShareableContent): string {
  const { type, title, description, metadata } = content;
  
  let text = `🎉 ${title}\n\n`;
  
  // Add description
  if (description) {
    text += `${description}\n\n`;
  }
  
  // Add stats
  if (content.stats && content.stats.length > 0) {
    content.stats.forEach(stat => {
      text += `${stat.icon || '📊'} ${stat.label}: ${stat.value}\n`;
    });
    text += '\n';
  }
  
  // Add metadata
  if (metadata) {
    if (metadata.username) text += `👤 ${metadata.username}\n`;
    if (metadata.rank) text += `🏆 ${metadata.rank}\n`;
    if (metadata.xp) text += `⭐ ${metadata.xp} XP\n`;
    if (metadata.gems) text += `💎 ${metadata.gems} Gems\n`;
  }
  
  // Add app promotion
  text += `\n🚀 Join me on ${APP_NAME}!\n${APP_URL}`;
  
  return text;
}

/**
 * Share to WhatsApp
 */
export function shareToWhatsApp(content: ShareableContent): void {
  const text = encodeURIComponent(generateShareText(content));
  const url = `https://wa.me/?text=${text}`;
  window.open(url, '_blank');
}

/**
 * Share to Twitter/X
 */
export function shareToTwitter(content: ShareableContent): void {
  const text = encodeURIComponent(generateShareText(content));
  const url = `https://twitter.com/intent/tweet?text=${text}`;
  window.open(url, '_blank');
}

/**
 * Share to Facebook
 */
export function shareToFacebook(content: ShareableContent): void {
  const text = encodeURIComponent(content.title);
  const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(APP_URL)}&quote=${text}`;
  window.open(url, '_blank');
}

/**
 * Share to LinkedIn
 */
export function shareToLinkedIn(content: ShareableContent): void {
  const title = encodeURIComponent(content.title);
  const summary = encodeURIComponent(content.description || '');
  const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(APP_URL)}&title=${title}&summary=${summary}`;
  window.open(url, '_blank');
}

/**
 * Copy share link to clipboard
 */
export async function copyShareLink(content: ShareableContent): Promise<boolean> {
  const text = generateShareText(content);
  
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
}

/**
 * Download share card as image
 */
export async function downloadShareCard(
  elementId: string,
  filename: string = 'pulsepoints-achievement'
): Promise<boolean> {
  try {
    const element = document.getElementById(elementId);
    if (!element) {
      console.error('Element not found:', elementId);
      return false;
    }

    const canvas = await html2canvas(element, {
      backgroundColor: null,
      scale: 2, // Higher quality
      logging: false
    });

    const link = document.createElement('a');
    link.download = `${filename}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();

    return true;
  } catch (error) {
    console.error('Failed to download share card:', error);
    return false;
  }
}

/**
 * Share via Web Share API (mobile native sharing)
 */
export async function shareNative(content: ShareableContent, imageBlob?: Blob): Promise<boolean> {
  if (!navigator.share) {
    console.warn('Web Share API not supported');
    return false;
  }

  try {
    const shareData: ShareData = {
      title: content.title,
      text: generateShareText(content),
      url: APP_URL
    };

    // Add image if provided
    if (imageBlob) {
      const filesArray = [new File([imageBlob], 'achievement.png', { type: 'image/png' })];
      if (navigator.canShare && navigator.canShare({ files: filesArray })) {
        shareData.files = filesArray;
      }
    }

    await navigator.share(shareData);
    return true;
  } catch (error) {
    if ((error as Error).name !== 'AbortError') {
      console.error('Native share failed:', error);
    }
    return false;
  }
}

/**
 * Generate share card as blob for native sharing
 */
export async function generateShareCardBlob(elementId: string): Promise<Blob | null> {
  try {
    const element = document.getElementById(elementId);
    if (!element) return null;

    const canvas = await html2canvas(element, {
      backgroundColor: null,
      scale: 2,
      logging: false
    });

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob);
      }, 'image/png');
    });
  } catch (error) {
    console.error('Failed to generate share card blob:', error);
    return null;
  }
}

/**
 * Main share function - routes to appropriate platform
 */
export async function share(options: ShareOptions): Promise<boolean> {
  const { platform, content } = options;

  try {
    switch (platform) {
      case 'whatsapp':
        shareToWhatsApp(content);
        return true;

      case 'twitter':
        shareToTwitter(content);
        return true;

      case 'facebook':
        shareToFacebook(content);
        return true;

      case 'linkedin':
        shareToLinkedIn(content);
        return true;

      case 'copy':
        return await copyShareLink(content);

      case 'download':
        return await downloadShareCard('share-card', `${content.type}-${Date.now()}`);

      case 'instagram':
        // Instagram doesn't have direct share API, download image instead
        return await downloadShareCard('share-card', `${content.type}-instagram`);

      default:
        return false;
    }
  } catch (error) {
    console.error('Share failed:', error);
    return false;
  }
}

/**
 * Preset share content templates
 */
export const ShareTemplates = {
  achievement: (name: string, xp: number): ShareableContent => ({
    type: 'achievement',
    title: `🏆 Achievement Unlocked!`,
    description: `I just unlocked "${name}" on ${APP_NAME}!`,
    stats: [
      { label: 'Achievement', value: name, icon: '🎯' },
      { label: 'XP Earned', value: `+${xp}`, icon: '⭐' }
    ],
    colors: {
      primary: '#f59e0b',
      secondary: '#fbbf24',
      accent: '#fcd34d'
    }
  }),

  badge: (name: string, description: string): ShareableContent => ({
    type: 'badge',
    title: `🎖️ New Badge Earned!`,
    description: `I earned the "${name}" badge!`,
    stats: [
      { label: 'Badge', value: name, icon: '🏅' },
      { label: 'Description', value: description, icon: '📝' }
    ],
    colors: {
      primary: '#8b5cf6',
      secondary: '#a78bfa',
      accent: '#c4b5fd'
    }
  }),

  score: (score: number, total: number, mode: string): ShareableContent => ({
    type: 'score',
    title: `🎯 Perfect Score!`,
    description: `I scored ${score}/${total} on ${mode} mode!`,
    stats: [
      { label: 'Score', value: `${score}/${total}`, icon: '💯' },
      { label: 'Mode', value: mode, icon: '⚡' },
      { label: 'Accuracy', value: `${Math.round((score/total)*100)}%`, icon: '🎯' }
    ],
    colors: {
      primary: '#10b981',
      secondary: '#34d399',
      accent: '#6ee7b7'
    }
  }),

  streak: (days: number, longestStreak: number): ShareableContent => ({
    type: 'streak',
    title: `🔥 ${days}-Day Streak!`,
    description: `I've been learning for ${days} days straight on ${APP_NAME}!`,
    stats: [
      { label: 'Current Streak', value: `${days} days`, icon: '🔥' },
      { label: 'Longest Streak', value: `${longestStreak} days`, icon: '⚡' }
    ],
    colors: {
      primary: '#ef4444',
      secondary: '#f87171',
      accent: '#fca5a5'
    }
  }),

  lessonComplete: (title: string, score: number): ShareableContent => ({
    type: 'lesson',
    title: `📚 Lesson Completed!`,
    description: `I just completed "${title}" with ${score}% accuracy!`,
    stats: [
      { label: 'Lesson', value: title, icon: '📖' },
      { label: 'Score', value: `${score}%`, icon: '⭐' }
    ],
    colors: {
      primary: '#3b82f6',
      secondary: '#60a5fa',
      accent: '#93c5fd'
    }
  }),

  rankUp: (oldRank: string, newRank: string, xp: number): ShareableContent => ({
    type: 'rank',
    title: `🚀 Rank Up!`,
    description: `I just ranked up from ${oldRank} to ${newRank}!`,
    stats: [
      { label: 'New Rank', value: newRank, icon: '👑' },
      { label: 'Total XP', value: xp, icon: '⭐' }
    ],
    colors: {
      primary: '#ec4899',
      secondary: '#f472b6',
      accent: '#f9a8d4'
    }
  }),

  milestone: (title: string, description: string): ShareableContent => ({
    type: 'milestone',
    title: `🎊 Milestone Reached!`,
    description: `${title}: ${description}`,
    stats: [
      { label: 'Milestone', value: title, icon: '🎯' }
    ],
    colors: {
      primary: '#06b6d4',
      secondary: '#22d3ee',
      accent: '#67e8f9'
    }
  })
};
