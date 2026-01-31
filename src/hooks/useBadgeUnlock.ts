/**
 * useBadgeUnlock Hook - Manage Badge Unlocking Throughout App
 * 
 * Features:
 * - Auto-check for new badges on progress updates
 * - Show unlock popup automatically
 * - Grant rewards (XP + Gems)
 * - Track unlocked badges in state
 */

import { useState, useCallback, useEffect } from 'react';
import { Badge } from '@/data/badges';
import {
  getUserBadgeProgress,
  trackLessonCompletion,
  trackQuizCompletion,
  trackAlgorithmCompletion,
  trackReelWatch,
  updateStreak,
  claimBadgeRewards
} from '@/services/badgeService';
import { useAuth } from '@/hooks/useAuth';
import { useGameState } from '@/hooks/useGameState';

export interface BadgeUnlockState {
  badge: Badge | null;
  isVisible: boolean;
}

export const useBadgeUnlock = () => {
  const { user } = useAuth();
  const { addXP, addGems } = useGameState();
  
  const [unlockState, setUnlockState] = useState<BadgeUnlockState>({
    badge: null,
    isVisible: false
  });
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Load unlocked badges on mount
  useEffect(() => {
    if (user?.uid) {
      loadUnlockedBadges();
    }
  }, [user?.uid]);

  const loadUnlockedBadges = async () => {
    if (!user?.uid) return;

    try {
      const progress = await getUserBadgeProgress(user.uid);
      if (progress) {
        setUnlockedBadges(progress.unlockedBadges);
      }
    } catch (error) {
      console.error('❌ Error loading unlocked badges:', error);
    }
  };

  /**
   * Show badge unlock popup
   */
  const showBadgeUnlock = useCallback((badge: Badge) => {
    console.log('🎉 Showing badge unlock popup:', badge.name);
    setUnlockState({ badge, isVisible: true });
  }, []);

  /**
   * Hide badge unlock popup and claim rewards
   */
  const hideBadgeUnlock = useCallback(async () => {
    if (!unlockState.badge || !user?.uid) {
      setUnlockState({ badge: null, isVisible: false });
      return;
    }

    try {
      // Claim rewards (XP + Gems)
      const badge = unlockState.badge;
      
      console.log('🎁 Claiming badge rewards:', {
        xp: badge.reward.xp,
        gems: badge.reward.gems,
        title: badge.reward.title
      });

      // Add XP and Gems to user account
      if (badge.reward.xp > 0) {
        await addXP(badge.reward.xp);
      }
      if (badge.reward.gems > 0) {
        await addGems(badge.reward.gems);
      }

      // Mark rewards as claimed in Firestore
      await claimBadgeRewards(user.uid, badge.id);

      // Update local state
      setUnlockedBadges(prev => [...prev, badge.id]);

      console.log('✅ Badge rewards claimed successfully');
    } catch (error) {
      console.error('❌ Error claiming badge rewards:', error);
    } finally {
      setUnlockState({ badge: null, isVisible: false });
    }
  }, [unlockState.badge, user?.uid, addXP, addGems]);

  /**
   * Check for badge unlock after lesson completion
   */
  const onLessonComplete = useCallback(async (lessonNumber: number) => {
    if (!user?.uid || isLoading) return;

    try {
      setIsLoading(true);
      const newBadges = await trackLessonCompletion(user.uid, lessonNumber);
      
      if (newBadges.length > 0) {
        // Show first badge (queue others if multiple)
        showBadgeUnlock(newBadges[0]);
      }
    } catch (error) {
      console.error('❌ Error checking lesson badge unlock:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.uid, isLoading, showBadgeUnlock]);

  /**
   * Check for badge unlock after quiz completion
   */
  const onQuizComplete = useCallback(async (score: number, maxScore: number) => {
    if (!user?.uid || isLoading) return;

    try {
      setIsLoading(true);
      const newBadges = await trackQuizCompletion(user.uid, score, maxScore);
      
      if (newBadges.length > 0) {
        showBadgeUnlock(newBadges[0]);
      }
    } catch (error) {
      console.error('❌ Error checking quiz badge unlock:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.uid, isLoading, showBadgeUnlock]);

  /**
   * Check for badge unlock after algorithm completion
   */
  const onAlgorithmComplete = useCallback(async () => {
    if (!user?.uid || isLoading) return;

    try {
      setIsLoading(true);
      const newBadges = await trackAlgorithmCompletion(user.uid);
      
      if (newBadges.length > 0) {
        showBadgeUnlock(newBadges[0]);
      }
    } catch (error) {
      console.error('❌ Error checking algorithm badge unlock:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.uid, isLoading, showBadgeUnlock]);

  /**
   * Check for badge unlock after reel watch
   */
  const onReelWatch = useCallback(async () => {
    if (!user?.uid || isLoading) return;

    try {
      setIsLoading(true);
      const newBadges = await trackReelWatch(user.uid);
      
      if (newBadges.length > 0) {
        showBadgeUnlock(newBadges[0]);
      }
    } catch (error) {
      console.error('❌ Error checking reel badge unlock:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.uid, isLoading, showBadgeUnlock]);

  /**
   * Check for badge unlock after streak update
   */
  const onStreakUpdate = useCallback(async (currentStreak: number) => {
    if (!user?.uid || isLoading) return;

    try {
      setIsLoading(true);
      const newBadges = await updateStreak(user.uid, currentStreak);
      
      if (newBadges.length > 0) {
        showBadgeUnlock(newBadges[0]);
      }
    } catch (error) {
      console.error('❌ Error checking streak badge unlock:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.uid, isLoading, showBadgeUnlock]);

  return {
    // State
    unlockState,
    unlockedBadges,
    isLoading,

    // Actions
    showBadgeUnlock,
    hideBadgeUnlock,

    // Event Handlers
    onLessonComplete,
    onQuizComplete,
    onAlgorithmComplete,
    onReelWatch,
    onStreakUpdate
  };
};

export default useBadgeUnlock;
