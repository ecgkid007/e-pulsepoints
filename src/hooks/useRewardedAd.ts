/**
 * useRewardedAd Hook
 * Handles rewarded video ads with user feedback
 * 
 * Usage:
 * const { watchAdForReels, watchAdForHeart } = useRewardedAd();
 * const success = await watchAdForReels();
 * if (success) { // Give user reward }
 */

import { useCallback } from 'react';
import { AdMobService } from '@/services/admob.service';
import { toast } from '@/components/ui/use-toast';
import { heartManager } from '@/services/heartManager';
import { useAuth } from '@/hooks/useAuth';

export function useRewardedAd() {
  const { user } = useAuth();
  /**
   * Watch ad to unlock 5 more reels beyond daily limit
   * Reward: 5 additional reels
   */
  const watchAdForReels = useCallback(async (): Promise<boolean> => {
    // Show loading toast
    toast({
      title: '📺 Loading Ad...',
      description: 'Please wait while we prepare your reward',
    });

    const result = await AdMobService.showRewardedAd('reel');
    
    if (result.watched) {
      // Success toast
      toast({
        title: '🎉 Reward Earned!',
        description: 'You unlocked 5 more reels! Keep watching and learning.',
        duration: 5000,
      });
      console.log('✅ User earned 5 more reels from ad');
      return true;
    } else {
      // Failed to show ad
      toast({
        title: '❌ Ad Not Available',
        description: 'No ads available right now. Try again later.',
        variant: 'destructive',
      });
      console.log('❌ Rewarded ad failed for reels');
      return false;
    }
  }, []);

  /**
   * Watch ad to get 1 heart immediately (skip 24h wait)
   * Reward: 1 heart
   */
  const watchAdForHeart = useCallback(async (): Promise<boolean> => {
    if (!user?.uid) {
      console.error('❌ No user logged in for heart ad');
      toast({
        title: '❌ Error',
        description: 'Please log in to watch ads',
        variant: 'destructive',
      });
      return false;
    }

    // Show loading toast
    toast({
      title: '📺 Loading Ad...',
      description: 'Watch this ad to restore 1 heart',
    });

    const result = await AdMobService.showRewardedAd('heart');
    
    if (result.watched) {
      // CRITICAL FIX: Add heart via heartManager
      const newHeartCount = await heartManager.addHearts(
        1,
        user.uid,
        (user as any).isGuest || false,
        'Rewarded ad'
      );
      
      console.log(`✅ Heart added from ad: ${newHeartCount} total`);
      
      // Success toast
      toast({
        title: '❤️ Heart Restored!',
        description: `You now have ${newHeartCount} hearts. Keep learning!`,
        duration: 5000,
      });
      return true;
    } else {
      // Failed to show ad
      toast({
        title: '❌ Ad Not Available',
        description: 'No ads available right now. Try again later.',
        variant: 'destructive',
      });
      console.log('❌ Rewarded ad failed for heart');
      return false;
    }
  }, [user]);

  return {
    watchAdForReels,
    watchAdForHeart,
  };
}
