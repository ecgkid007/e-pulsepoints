/**
 * useReelProgress Hook
 * 
 * Manages user's reel watching progress:
 * - Daily limit tracking (10 reels/day)
 * - Reward claiming (250 gems)
 * - Progress persistence
 */

import { useState, useEffect } from 'react';
import { 
  getUserReelProgress, 
  getRandomDailyReels, 
  markReelAsWatched,
  claimDailyReelReward 
} from '@/services/reelsService';
import { UserReelProgress, Reel, DAILY_REEL_LIMIT, DAILY_REEL_REWARD } from '@/types/reels';
import { useAuth } from '@/hooks/useAuth';
import { useGameState } from '@/hooks/useGameState';

interface UseReelProgressReturn {
  // State
  progress: UserReelProgress | null;
  dailyReels: Reel[];
  isLoading: boolean;
  error: string | null;
  
  // Computed
  reelsWatchedToday: number;
  reelsRemainingToday: number;
  dailyLimitReached: boolean;
  canClaimReward: boolean;
  rewardClaimed: boolean;
  
  // Actions
  loadDailyReels: () => Promise<void>;
  watchReel: (reelId: string, seriesId: string) => Promise<void>;
  claimReward: () => Promise<boolean>;
  refreshProgress: () => Promise<void>;
}

export function useReelProgress(): UseReelProgressReturn {
  const { user } = useAuth();
  const { gameState, addGems } = useGameState();
  
  // Use gameState.user.id instead of user.id
  const userId = user?.uid || gameState?.user?.id;
  
  const [progress, setProgress] = useState<UserReelProgress | null>(null);
  const [dailyReels, setDailyReels] = useState<Reel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load progress on mount
  useEffect(() => {
    if (userId) {
      loadProgress();
    }
  }, [userId]);

  /**
   * Load user progress from Firestore
   */
  const loadProgress = async () => {
    if (!userId) return;

    try {
      setIsLoading(true);
      setError(null);

      const userProgress = await getUserReelProgress(userId);
      setProgress(userProgress);

      console.log('✅ Loaded reel progress:', userProgress);
    } catch (err) {
      console.error('❌ Error loading reel progress:', err);
      setError('Failed to load progress');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Load daily reels (10 random reels)
   * For authenticated users: Personalized selection based on watch history
   * For guests: All published reels (no limits, no rewards)
   */
  const loadDailyReels = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Guest users: Load all published reels directly (no progress tracking)
      if (!userId) {
        console.log('👤 Guest user - Loading all published reels without tracking');
        const { getPublishedReels } = await import('@/services/reelsService');
        const allReels = await getPublishedReels();
        
        if (allReels.length === 0) {
          setError('No reels available yet.');
        } else {
          // Shuffle reels for variety
          const shuffled = [...allReels].sort(() => Math.random() - 0.5);
          setDailyReels(shuffled);
          console.log(`✅ Loaded ${shuffled.length} reel(s) for guest`);
        }
        return;
      }

      // Authenticated users: Personalized reels with progress tracking
      console.log('🎬 Loading daily reels for user:', userId);
      const reels = await getRandomDailyReels(userId);
      
      if (reels.length === 0) {
        setError('No reels available. Admin needs to upload reels.');
        console.warn('⚠️ No reels returned from service');
      } else {
        console.log(`✅ Loaded ${reels.length} daily reel(s)`);
      }
      
      setDailyReels(reels);

    } catch (err) {
      console.error('❌ Error loading daily reels:', err);
      
      // User-friendly error messages
      let errorMessage = 'Failed to load reels';
      
      if (err instanceof Error) {
        if (err.message.includes('permission')) {
          errorMessage = 'Permission denied. Please check Firestore rules.';
        } else if (err.message.includes('network')) {
          errorMessage = 'Network error. Please check your connection.';
        } else if (err.message.includes('index')) {
          errorMessage = 'Database index missing. Please contact support.';
        }
      }
      
      setError(errorMessage);
      setDailyReels([]); // Clear reels on error
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Mark reel as watched
   */
  const watchReel = async (reelId: string, seriesId: string) => {
    if (!userId) {
      console.error('❌ User not authenticated');
      return;
    }

    // Check if already watched today (prevent duplicate tracking)
    if (progress?.today.reelsWatched.includes(reelId)) {
      console.log('⚠️ Reel already watched today, skipping:', reelId);
      return;
    }

    // Check if daily limit already reached
    if (progress && progress.today.count >= DAILY_REEL_LIMIT) {
      console.log('⚠️ Daily limit already reached');
      return;
    }

    try {
      // Optimistically update local state first to prevent race conditions
      if (progress) {
        const updatedProgress = {
          ...progress,
          today: {
            ...progress.today,
            count: progress.today.count + 1,
            reelsWatched: [...progress.today.reelsWatched, reelId]
          }
        };
        setProgress(updatedProgress);
      }
      
      // Then update Firestore
      await markReelAsWatched(userId, reelId, seriesId);
      
      // Refresh progress from server to ensure consistency
      await loadProgress();

      const newCount = (progress?.today.count || 0) + 1;
      console.log('✅ Reel watched:', reelId, `(${newCount}/${DAILY_REEL_LIMIT})`);
      
      // Check if limit just reached
      if (newCount >= DAILY_REEL_LIMIT) {
        console.log('🚨 DAILY LIMIT REACHED! Should show popup now.');
      }
    } catch (err) {
      console.error('❌ Error watching reel:', err);
      // Revert optimistic update on error
      await loadProgress();
    }
  };

  /**
   * Claim daily reward (250 gems)
   */
  const claimReward = async (): Promise<boolean> => {
    if (!userId) {
      console.error('❌ User not authenticated');
      return false;
    }

    try {
      const success = await claimDailyReelReward(userId);

      if (success) {
        // Add gems to user's balance
        await addGems(DAILY_REEL_REWARD, 'reels_daily_reward');
        
        // Refresh progress
        await loadProgress();

        console.log(`✅ Claimed ${DAILY_REEL_REWARD} gems from reels`);
        return true;
      }

      return false;
    } catch (err) {
      console.error('❌ Error claiming reward:', err);
      return false;
    }
  };

  /**
   * Refresh progress (manual)
   */
  const refreshProgress = async () => {
    await loadProgress();
  };

  // Computed values
  // Guests have unlimited viewing (no progress tracking)
  const reelsWatchedToday = userId ? (progress?.today.count || 0) : 0;
  const reelsRemainingToday = userId ? Math.max(0, DAILY_REEL_LIMIT - reelsWatchedToday) : 999; // Unlimited for guests
  const dailyLimitReached = userId ? (reelsWatchedToday >= DAILY_REEL_LIMIT) : false;
  const canClaimReward = userId ? (dailyLimitReached && !progress?.today.rewardClaimed) : false;
  const rewardClaimed = userId ? (progress?.today.rewardClaimed || false) : false;

  // Debug logging for limit tracking
  if (userId && reelsWatchedToday > 0) {
    console.log('📊 Reel Progress Status:', {
      watched: reelsWatchedToday,
      limit: DAILY_REEL_LIMIT,
      remaining: reelsRemainingToday,
      limitReached: dailyLimitReached,
      canClaim: canClaimReward,
      rewardClaimed
    });
  }

  return {
    // State
    progress,
    dailyReels,
    isLoading,
    error,
    
    // Computed
    reelsWatchedToday,
    reelsRemainingToday,
    dailyLimitReached,
    canClaimReward,
    rewardClaimed,
    
    // Actions
    loadDailyReels,
    watchReel,
    claimReward,
    refreshProgress
  };
}

export default useReelProgress;
