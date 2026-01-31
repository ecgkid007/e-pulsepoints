/**
 * Reel Deep Link Handler
 * Auto-scrolls to specific reel when opened via deep link
 */

import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

interface ReelDeepLinkHandlerProps {
  reels: any[];  // Your reel array
  onScrollToReel: (reelId: string) => void;  // Callback to scroll to specific reel
  onReelsReady?: () => void;  // Callback when reels are loaded
}

/**
 * Hook to handle reel deep links
 * 
 * Monitors URL for ?reel=<reelId> parameter and auto-scrolls
 * 
 * Usage:
 * ```tsx
 * // In ReelsFeed.tsx
 * const [searchParams, setSearchParams] = useSearchParams();
 * 
 * useReelDeepLinkHandler({
 *   reels: publishedReels,
 *   onScrollToReel: (reelId) => {
 *     const index = publishedReels.findIndex(r => r.id === reelId);
 *     if (index !== -1) {
 *       setCurrentIndex(index);
 *       // Remove query param after navigation
 *       searchParams.delete('reel');
 *       setSearchParams(searchParams);
 *     }
 *   },
 *   onReelsReady: () => {
 *     console.log('✅ Reels loaded, ready for deep link');
 *   }
 * });
 * ```
 */
export function useReelDeepLinkHandler({
  reels,
  onScrollToReel,
  onReelsReady
}: ReelDeepLinkHandlerProps) {
  const [searchParams] = useSearchParams();

  useEffect(() => {
    // Wait for reels to load
    if (reels.length === 0) {
      console.log('⏳ Waiting for reels to load...');
      return;
    }

    // Notify that reels are ready
    if (onReelsReady) {
      onReelsReady();
    }

    // Check for reel ID in URL
    const reelId = searchParams.get('reel');
    
    if (reelId) {
      console.log('🎬 Deep link to reel:', reelId);

      // Find reel index
      const reelIndex = reels.findIndex((r: any) => r.id === reelId);

      if (reelIndex !== -1) {
        console.log('✅ Found reel at index:', reelIndex);
        
        // Small delay to ensure UI is ready
        setTimeout(() => {
          onScrollToReel(reelId);
          console.log('🎯 Auto-scrolled to reel:', reelId);
        }, 300);
      } else {
        console.warn('⚠️ Reel not found:', reelId);
        console.log('Available reels:', reels.map((r: any) => r.id));
      }
    }
  }, [reels, searchParams, onScrollToReel, onReelsReady]);
}

/**
 * Generate reel share link
 * 
 * @example
 * ```tsx
 * import { CanonicalLinkService } from '@/services/canonicalLinkService';
 * 
 * const shareCurrentReel = async () => {
 *   const link = await CanonicalLinkService.shareReel(
 *     currentReel.id,
 *     currentReel.title,
 *     currentReel.thumbnailUrl
 *   );
 *   
 *   await Share.share({
 *     title: currentReel.title,
 *     text: 'Watch this ECG Reel!',
 *     url: link
 *   });
 * };
 * ```
 */

/**
 * IMPLEMENTATION GUIDE FOR REELS FEED
 * 
 * 1. Update ReelsFeed.tsx:
 * 
 * ```tsx
 * import { useReelDeepLinkHandler } from '@/hooks/useReelDeepLinkHandler';
 * import { useSearchParams } from 'react-router-dom';
 * 
 * const ReelsFeed: React.FC = () => {
 *   const [currentIndex, setCurrentIndex] = useState(0);
 *   const [publishedReels, setPublishedReels] = useState([]);
 *   const [searchParams, setSearchParams] = useSearchParams();
 * 
 *   // Handle reel deep links
 *   useReelDeepLinkHandler({
 *     reels: publishedReels,
 *     onScrollToReel: (reelId) => {
 *       const index = publishedReels.findIndex(r => r.id === reelId);
 *       if (index !== -1) {
 *         console.log('🎯 Scrolling to reel index:', index);
 *         setCurrentIndex(index);
 *         
 *         // Clean up URL after navigation
 *         searchParams.delete('reel');
 *         setSearchParams(searchParams, { replace: true });
 *       }
 *     }
 *   });
 * 
 *   // Rest of your component...
 * };
 * ```
 * 
 * 2. Add share button to ReelPlayer:
 * 
 * ```tsx
 * import { Share } from '@capacitor/share';
 * import { CanonicalLinkService } from '@/services/canonicalLinkService';
 * 
 * const shareReel = async () => {
 *   try {
 *     const link = await CanonicalLinkService.shareReel(
 *       reel.id,
 *       reel.title,
 *       `https://videos.ecgkid.com/${reel.videoUrl}`
 *     );
 *     
 *     await Share.share({
 *       title: reel.title,
 *       text: 'Check out this ECG learning reel!',
 *       url: link
 *     });
 *   } catch (error) {
 *     console.error('Share failed:', error);
 *   }
 * };
 * 
 * // Add button in UI:
 * <button onClick={shareReel}>
 *   <Share2 className="w-6 h-6" />
 * </button>
 * ```
 * 
 * 3. Test flow:
 * 
 * a) Share reel:
 *    - User clicks share on Reel #5
 *    - Link generated: https://ecgkid.page.link/xyz789
 *    - Wraps: https://links.ecgkid.com/reel?id=reel-005-timestamp
 * 
 * b) Recipient clicks (app installed):
 *    - App opens
 *    - URL: https://links.ecgkid.com/reel?id=reel-005-timestamp
 *    - Parsed: { path: '/reel', queryParams: { id: 'reel-005-timestamp' } }
 *    - Routes to: /?tab=reels&reel=reel-005-timestamp
 *    - useReelDeepLinkHandler scrolls to Reel #5
 * 
 * c) Recipient clicks (app NOT installed):
 *    - Play Store opens
 *    - User installs app
 *    - App launches with getLaunchUrl() → https://links.ecgkid.com/reel?id=reel-005-timestamp
 *    - Same routing as (b)
 *    - Auto-scrolls to Reel #5
 * 
 * 4. Edge cases handled:
 * 
 * - Reel not found → Log warning, stay on first reel
 * - Reels not loaded yet → Wait for reels to load, then scroll
 * - URL cleaned up after scroll → Remove ?reel= param
 * - One-time consumption → Won't re-scroll on app restart
 */
