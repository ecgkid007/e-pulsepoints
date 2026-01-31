/**
 * Badge Service - Handle Badge Unlocking and Progress Tracking
 * 
 * Integrates with:
 * - Lesson completion tracking
 * - Quiz completion tracking
 * - Algorithm completion tracking
 * - Reel watch tracking
 * - Streak tracking
 */

import { db } from '@/firebase';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, arrayUnion } from 'firebase/firestore';
import { CORE_BADGES, Badge, checkBadgeCriteria, getUnlockableBadges } from '@/data/badges';

export interface UserBadgeProgress {
  userId: string;
  unlockedBadges: string[]; // Badge IDs
  badgeDetails: Record<string, {
    badgeId: string;
    unlockedAt: string;
    claimedRewards: boolean;
  }>;
  progress: {
    lessonsCompleted: number;
    modulesCompleted: number; // Track modules (3 lessons each)
    quizzesCompleted: number;
    algorithmsCompleted: number;
    reelsWatched: number;
    currentStreak: number;
    longestStreak: number;
    perfectScores: number;
  };
  lastUpdated: string;
}

/**
 * Grant default welcome badge to new users
 */
export const grantDefaultBadge = async (userId: string): Promise<void> => {
  try {
    const badgeRef = doc(db, 'userBadges', userId);
    const badgeDoc = await getDoc(badgeRef);

    // Only grant if user doesn't have any badges yet
    if (!badgeDoc.exists() || !badgeDoc.data()?.unlockedBadges?.length) {
      const welcomeBadge = CORE_BADGES[0]; // ECG Fundamentals Master
      
      await setDoc(badgeRef, {
        userId,
        unlockedBadges: [welcomeBadge.id],
        badgeDetails: {
          [welcomeBadge.id]: {
            badgeId: welcomeBadge.id,
            unlockedAt: new Date().toISOString(),
            claimedRewards: true // Auto-claim welcome badge
          }
        },
        progress: {
          lessonsCompleted: 0,
          modulesCompleted: 0,
          quizzesCompleted: 0,
          algorithmsCompleted: 0,
          reelsWatched: 0,
          currentStreak: 0,
          longestStreak: 0,
          perfectScores: 0
        },
        lastUpdated: new Date().toISOString()
      });

      console.log(`✅ Default badge granted to user: ${userId}`);
    }
  } catch (error: any) {
    // Graceful error handling
    if (error?.code === 'permission-denied' || error?.message?.includes('permissions')) {
      console.warn('⚠️ Unable to grant default badge - please refresh page and log in again.');
    } else {
      console.error('Error granting default badge:', error);
    }
  }
};

/**
 * Get user's badge progress from Firestore
 */
export const getUserBadgeProgress = async (userId: string): Promise<UserBadgeProgress | null> => {
  try {
    const badgeRef = doc(db, 'userBadges', userId);
    const badgeDoc = await getDoc(badgeRef);

    if (badgeDoc.exists()) {
      return badgeDoc.data() as UserBadgeProgress;
    }

    // Initialize if doesn't exist
    const initialProgress: UserBadgeProgress = {
      userId,
      unlockedBadges: [],
      badgeDetails: {},
      progress: {
        lessonsCompleted: 0,
        modulesCompleted: 0,
        quizzesCompleted: 0,
        algorithmsCompleted: 0,
        reelsWatched: 0,
        currentStreak: 0,
        longestStreak: 0,
        perfectScores: 0
      },
      lastUpdated: new Date().toISOString()
    };

    await setDoc(badgeRef, initialProgress);
    return initialProgress;
  } catch (error: any) {
    // Graceful error handling - don't spam console
    if (error?.code === 'permission-denied' || error?.message?.includes('permissions')) {
      console.warn('⚠️ Badge permissions not yet configured. Please refresh the page and log in again.');
    } else {
      console.error('❌ Error fetching user badge progress:', error);
    }
    return null;
  }
};

/**
 * Update user progress and check for new badge unlocks
 */
export const updateBadgeProgress = async (
  userId: string,
  progressUpdate: Partial<UserBadgeProgress['progress']>
): Promise<Badge[]> => {
  try {
    const badgeRef = doc(db, 'userBadges', userId);
    const currentProgress = await getUserBadgeProgress(userId);

    if (!currentProgress) {
      console.error('❌ Could not load user badge progress');
      return [];
    }

    // Merge progress updates - increment values properly
    const updatedProgress = {
      ...currentProgress.progress
    };
    
    // Increment each provided field
    Object.keys(progressUpdate).forEach((key) => {
      const typedKey = key as keyof UserBadgeProgress['progress'];
      if (typeof progressUpdate[typedKey] === 'number') {
        updatedProgress[typedKey] = (currentProgress.progress[typedKey] || 0) + (progressUpdate[typedKey] as number);
      } else {
        updatedProgress[typedKey] = progressUpdate[typedKey] as any;
      }
    });

    // Check for newly unlockable badges
    const newlyUnlocked = getUnlockableBadges(currentProgress.unlockedBadges, updatedProgress);

    if (newlyUnlocked.length > 0) {
      console.log('🎉 New badges unlocked:', newlyUnlocked.map(b => b.name));

      // Update badge details
      const updatedBadgeDetails = { ...currentProgress.badgeDetails };
      newlyUnlocked.forEach(badge => {
        updatedBadgeDetails[badge.id] = {
          badgeId: badge.id,
          unlockedAt: new Date().toISOString(),
          claimedRewards: false
        };
      });

      // Update Firestore
      await updateDoc(badgeRef, {
        unlockedBadges: arrayUnion(...newlyUnlocked.map(b => b.id)),
        badgeDetails: updatedBadgeDetails,
        progress: updatedProgress,
        lastUpdated: serverTimestamp()
      });
    } else {
      // Just update progress (no new badges)
      await updateDoc(badgeRef, {
        progress: updatedProgress,
        lastUpdated: serverTimestamp()
      });
    }

    return newlyUnlocked;
  } catch (error) {
    console.error('❌ Error updating badge progress:', error);
    return [];
  }
};

/**
 * Mark badge rewards as claimed (XP and Gems)
 */
export const claimBadgeRewards = async (userId: string, badgeId: string): Promise<boolean> => {
  try {
    const badgeRef = doc(db, 'userBadges', userId);
    const currentProgress = await getUserBadgeProgress(userId);

    if (!currentProgress || !currentProgress.badgeDetails[badgeId]) {
      console.error('❌ Badge not found in user progress');
      return false;
    }

    // Update claimed status
    const updatedBadgeDetails = {
      ...currentProgress.badgeDetails,
      [badgeId]: {
        ...currentProgress.badgeDetails[badgeId],
        claimedRewards: true
      }
    };

    await updateDoc(badgeRef, {
      badgeDetails: updatedBadgeDetails,
      lastUpdated: serverTimestamp()
    });

    console.log('✅ Badge rewards claimed:', badgeId);
    return true;
  } catch (error) {
    console.error('❌ Error claiming badge rewards:', error);
    return false;
  }
};

/**
 * Track lesson completion and check for badge unlocks
 */
export const trackLessonCompletion = async (userId: string, lessonNumber: number): Promise<Badge[]> => {
  const moduleNumber = Math.ceil(lessonNumber / 3); // 3 lessons per module
  const lessonInModule = (lessonNumber - 1) % 3 + 1; // 1, 2, or 3

  console.log(`📚 Lesson ${lessonNumber} completed (Module ${moduleNumber}, Lesson ${lessonInModule})`);

  // Check if module completed (3 lessons)
  const isModuleCompleted = lessonInModule === 3;

  return updateBadgeProgress(userId, {
    lessonsCompleted: 1, // Increment by 1
    ...(isModuleCompleted && { modulesCompleted: 1 }) // Increment module count if completed
  });
};

/**
 * Track quiz completion and check for badge unlocks
 */
export const trackQuizCompletion = async (
  userId: string,
  score: number,
  maxScore: number
): Promise<Badge[]> => {
  const isPerfectScore = score === maxScore;

  console.log(`📝 Quiz completed: ${score}/${maxScore} ${isPerfectScore ? '(Perfect!)' : ''}`);

  return updateBadgeProgress(userId, {
    quizzesCompleted: 1,
    ...(isPerfectScore && { perfectScores: 1 })
  });
};

/**
 * Track algorithm completion and check for badge unlocks
 */
export const trackAlgorithmCompletion = async (userId: string): Promise<Badge[]> => {
  console.log('⚡ Algorithm completed');

  return updateBadgeProgress(userId, {
    algorithmsCompleted: 1
  });
};

/**
 * Track reel watch and check for badge unlocks
 */
export const trackReelWatch = async (userId: string): Promise<Badge[]> => {
  console.log('🎥 Reel watched');

  return updateBadgeProgress(userId, {
    reelsWatched: 1
  });
};

/**
 * Update streak and check for badge unlocks
 */
export const updateStreak = async (userId: string, currentStreak: number): Promise<Badge[]> => {
  const currentProgress = await getUserBadgeProgress(userId);
  
  if (!currentProgress) return [];

  const longestStreak = Math.max(currentProgress.progress.longestStreak, currentStreak);

  console.log(`🔥 Streak updated: ${currentStreak} (longest: ${longestStreak})`);

  return updateBadgeProgress(userId, {
    currentStreak,
    longestStreak
  });
};

/**
 * Get all unlocked badges with full details
 */
export const getUnlockedBadgesWithDetails = async (userId: string): Promise<Badge[]> => {
  const progress = await getUserBadgeProgress(userId);
  
  if (!progress) return [];

  return CORE_BADGES.filter(badge => progress.unlockedBadges.includes(badge.id));
};

/**
 * Get badge completion percentage
 */
export const getBadgeCompletionPercentage = (userId: string): Promise<number> => {
  return getUserBadgeProgress(userId).then(progress => {
    if (!progress) return 0;
    return Math.round((progress.unlockedBadges.length / CORE_BADGES.length) * 100);
  });
};

/**
 * Get user's top 3 badges for profile display (by rarity)
 */
export const getTopBadgesForProfile = async (userId: string): Promise<Badge[]> => {
  console.log('🏅 [badgeService] Getting top badges for userId:', userId);
  const progress = await getUserBadgeProgress(userId);
  
  console.log('🏅 [badgeService] User badge progress:', progress);
  
  if (!progress || progress.unlockedBadges.length === 0) {
    console.log('🏅 [badgeService] No badges unlocked for user:', userId);
    return [];
  }

  // Get unlocked badges and sort by rarity
  const rarityOrder = { diamond: 5, platinum: 4, gold: 3, silver: 2, bronze: 1 };
  
  const unlockedBadges = CORE_BADGES
    .filter(badge => progress.unlockedBadges.includes(badge.id))
    .sort((a, b) => rarityOrder[b.rarity] - rarityOrder[a.rarity]);
  
  console.log('🏅 [badgeService] Top badges:', unlockedBadges.slice(0, 3));
  
  // Return top 3 badges
  return unlockedBadges.slice(0, 3);
};

/**
 * Get badge stats for user (unlocked count, completion %)
 */
export const getBadgeStats = async (userId: string): Promise<{
  unlocked: number;
  total: number;
  percentage: number;
}> => {
  const progress = await getUserBadgeProgress(userId);
  
  if (!progress) {
    return { unlocked: 0, total: CORE_BADGES.length, percentage: 0 };
  }

  const unlocked = progress.unlockedBadges.length;
  const percentage = Math.round((unlocked / CORE_BADGES.length) * 100);
  
  return {
    unlocked,
    total: CORE_BADGES.length,
    percentage
  };
};

export default {
  getUserBadgeProgress,
  updateBadgeProgress,
  claimBadgeRewards,
  trackLessonCompletion,
  trackQuizCompletion,
  trackAlgorithmCompletion,
  trackReelWatch,
  updateStreak,
  getUnlockedBadgesWithDetails,
  getBadgeCompletionPercentage,
  getTopBadgesForProfile,
  getBadgeStats
};
