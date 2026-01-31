/**
 * Dynamic Links Service
 * Client-side service for generating and handling Firebase Dynamic Links
 */

import { getFunctions, httpsCallable } from 'firebase/functions';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';

const functions = getFunctions();

interface DynamicLinkParams {
  path: string;
  queryParams?: Record<string, string>;
  socialTitle?: string;
  socialDescription?: string;
  socialImageUrl?: string;
}

interface DynamicLinkResult {
  shortLink: string;
  previewLink: string;
  longLink: string;
}

/**
 * Generate a Firebase Dynamic Link
 * 
 * @example
 * ```typescript
 * const link = await DynamicLinksService.generateLink({
 *   path: '/exam',
 *   queryParams: { id: '123' },
 *   socialTitle: 'Beat my score!',
 *   socialDescription: 'Can you score higher on this ECG exam?'
 * });
 * 
 * // Share the short link
 * await Share.share({ url: link.shortLink });
 * ```
 */
export class DynamicLinksService {
  
  /**
   * Generate a short dynamic link
   */
  static async generateLink(params: DynamicLinkParams): Promise<DynamicLinkResult> {
    try {
      console.log('🔗 Generating dynamic link:', params);

      const generateDynamicLink = httpsCallable<DynamicLinkParams, DynamicLinkResult>(
        functions,
        'generateDynamicLink'
      );

      const result = await generateDynamicLink(params);
      
      console.log('✅ Dynamic link generated:', result.data.shortLink);
      
      return result.data;

    } catch (error) {
      console.error('❌ Failed to generate dynamic link:', error);
      throw error;
    }
  }

  /**
   * Generate share link for content
   */
  static async generateShareLink(
    contentType: 'exam' | 'quiz' | 'achievement' | 'community' | 'product',
    contentId: string,
    options?: {
      title?: string;
      description?: string;
      imageUrl?: string;
      additionalParams?: Record<string, string>;
    }
  ): Promise<string> {
    try {
      const path = `/${contentType}/${contentId}`;
      
      const queryParams: Record<string, string> = {
        utm_source: 'share',
        utm_medium: 'dynamic_link',
        utm_campaign: contentType,
        ...options?.additionalParams
      };

      const result = await this.generateLink({
        path,
        queryParams,
        socialTitle: options?.title,
        socialDescription: options?.description,
        socialImageUrl: options?.imageUrl
      });

      return result.shortLink;

    } catch (error) {
      console.error('❌ Failed to generate share link:', error);
      // Fallback to direct link
      return `https://links.ecgkid.com/${contentType}/${contentId}`;
    }
  }

  /**
   * Track dynamic link click
   */
  static async trackClick(shortLink: string, isNewInstall: boolean): Promise<void> {
    try {
      const trackClick = httpsCallable(functions, 'trackDynamicLinkClick');
      await trackClick({ shortLink, isNewInstall });
    } catch (error) {
      console.error('❌ Failed to track dynamic link click:', error);
    }
  }

  /**
   * Get initial deep link on app launch
   * Handles deferred deep linking after install
   * 
   * CRITICAL: This handles the Play Store → Install → Launch flow
   */
  static async getInitialDeepLink(): Promise<string | null> {
    if (!Capacitor.isNativePlatform()) {
      return null;
    }

    try {
      // Get the URL that launched the app
      const result = await App.getLaunchUrl();
      
      if (result?.url) {
        console.log('🚀 App launched with URL:', result.url);
        
        // Check if this is a Firebase Dynamic Link
        if (this.isDynamicLink(result.url)) {
          console.log('🔗 Detected Firebase Dynamic Link on launch');
          
          // Extract deep link from Dynamic Link
          const deepLink = await this.extractDeepLink(result.url);
          
          if (deepLink) {
            // Track as potential new install
            await this.trackClick(result.url, true);
            return deepLink;
          }
        }
        
        return result.url;
      }

      return null;

    } catch (error) {
      console.error('❌ Error getting initial deep link:', error);
      return null;
    }
  }

  /**
   * Check if URL is a Firebase Dynamic Link
   */
  private static isDynamicLink(url: string): boolean {
    return url.includes('page.link') || url.includes('firebase.app');
  }

  /**
   * Extract deep link from Firebase Dynamic Link
   */
  private static async extractDeepLink(dynamicLinkUrl: string): Promise<string | null> {
    try {
      // Firebase Dynamic Links automatically redirects to the deep link
      // The URL will already contain the deep link
      const urlObj = new URL(dynamicLinkUrl);
      
      // Check for 'link' parameter (contains the actual deep link)
      const linkParam = urlObj.searchParams.get('link');
      if (linkParam) {
        console.log('📍 Extracted deep link:', linkParam);
        return linkParam;
      }

      // Otherwise, return the full URL
      return dynamicLinkUrl;

    } catch (error) {
      console.error('❌ Error extracting deep link:', error);
      return null;
    }
  }
}

/**
 * Example Usage:
 * 
 * // In your share button:
 * const shareExam = async () => {
 *   const link = await DynamicLinksService.generateShareLink(
 *     'exam',
 *     examId,
 *     {
 *       title: `I scored ${score}% on ECG Master Exam!`,
 *       description: 'Can you beat my score?',
 *       imageUrl: 'https://ecgkid.com/exam-badge.png'
 *     }
 *   );
 * 
 *   await Share.share({
 *     title: 'Challenge Me!',
 *     text: 'Beat my ECG exam score!',
 *     url: link
 *   });
 * };
 * 
 * // In App.tsx (on mount):
 * useEffect(() => {
 *   const handleInitialDeepLink = async () => {
 *     const deepLink = await DynamicLinksService.getInitialDeepLink();
 *     if (deepLink) {
 *       // Parse and navigate
 *       handleDeepLinkNavigation(deepLink);
 *     }
 *   };
 *   
 *   handleInitialDeepLink();
 * }, []);
 */
