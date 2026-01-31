/**
 * Reels Service
 * 
 * Handles all Firestore operations for the Reels system.
 * Enhanced with series support, daily limits, and smart random selection.
 * 
 * Firestore Collections:
 * - reels: Reel metadata with series info
 * - userReelProgress: User watch progress and rewards
 */

import { 
  collection, 
  doc, 
  addDoc, 
  getDocs, 
  getDoc,
  setDoc,
  query, 
  where, 
  orderBy, 
  Timestamp,
  updateDoc,
  deleteDoc,
  DocumentData,
  QuerySnapshot,
} from 'firebase/firestore';
import { db } from '@/firebase';
import { Reel, UserReelProgress, DAILY_REEL_LIMIT } from '@/types/reels';

const REELS_COLLECTION = 'reels';
const USER_REEL_PROGRESS_COLLECTION = 'userReelProgress';

// Cache for published reels (memory only, cleared on reload)
let reelsCache: Reel[] | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Create a new reel in Firestore
 */
export async function createReel(reelData: Omit<Reel, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  try {
    const now = Timestamp.now();
    const reelDoc = await addDoc(collection(db, REELS_COLLECTION), {
      ...reelData,
      createdAt: now,
      updatedAt: now,
    });

    // Invalidate cache
    reelsCache = null;

    console.log('✅ Reel created:', reelDoc.id);
    return reelDoc.id;
  } catch (error) {
    console.error('❌ Error creating reel:', error);
    throw new Error('Failed to create reel');
  }
}

/**
 * Fetch all published reels (cached)
 * Phase 1 optimization: localStorage as primary cache (survives page reloads)
 */
export async function getPublishedReels(): Promise<Reel[]> {
  const now = Date.now();

  // Phase 1: Try localStorage first (primary cache)
  const localReels = loadReelsFromLocalStorage();
  if (localReels && localReels.length > 0) {
    console.log('📦 Returning cached reels from localStorage (instant load)');
    reelsCache = localReels; // Sync memory cache
    cacheTimestamp = now;
    return localReels;
  }

  // Return memory cached data if valid
  if (reelsCache && (now - cacheTimestamp) < CACHE_DURATION_MS) {
    console.log('📦 Returning cached reels from memory');
    return reelsCache;
  }

  try {
    console.log('🔍 Querying Firestore for published reels...');
    
    const reelsQuery = query(
      collection(db, REELS_COLLECTION),
      where('status', '==', 'published'),
      orderBy('order', 'asc')
    );

    const snapshot = await getDocs(reelsQuery);
    const reels: Reel[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data() as Omit<Reel, 'id'>,
    }));

    // Update both memory and localStorage caches
    reelsCache = reels;
    cacheTimestamp = now;
    cacheReelsLocally(reels); // Phase 1: Persist to localStorage

    console.log(`✅ Fetched ${reels.length} published reel(s) from Firestore and cached locally`);
    
    if (reels.length === 0) {
      console.warn('⚠️ No published reels found in Firestore collection');
    }
    
    return reels;
  } catch (error) {
    console.error('❌ Error fetching published reels:', error);
    
    // Enhanced error logging
    if (error instanceof Error) {
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    
    // Return stale cache if available
    if (reelsCache && reelsCache.length > 0) {
      console.warn('⚠️ Using stale cache due to fetch error');
      return reelsCache;
    }
    
    // Return empty array instead of throwing
    console.warn('⚠️ No cache available, returning empty array');
    return [];
  }
}

/**
 * Update reel metadata
 */
export async function updateReel(reelId: string, updates: Partial<Reel>): Promise<void> {
  try {
    const reelRef = doc(db, REELS_COLLECTION, reelId);
    await updateDoc(reelRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });

    // Invalidate cache
    reelsCache = null;

    console.log('✅ Reel updated:', reelId);
  } catch (error) {
    console.error('❌ Error updating reel:', error);
    throw new Error('Failed to update reel');
  }
}

/**
 * Delete a reel
 */
export async function deleteReel(reelId: string): Promise<void> {
  try {
    const reelRef = doc(db, REELS_COLLECTION, reelId);
    await deleteDoc(reelRef);

    // Invalidate cache
    reelsCache = null;

    console.log('✅ Reel deleted:', reelId);
  } catch (error) {
    console.error('❌ Error deleting reel:', error);
    throw new Error('Failed to delete reel');
  }
}

/**
 * Clear reels cache (useful for admin operations)
 */
export function clearReelsCache(): void {
  reelsCache = null;
  cacheTimestamp = 0;
  console.log('🗑️ Reels cache cleared');
}

/**
 * Store reel metadata in localStorage for offline access (optional)
 */
export function cacheReelsLocally(reels: Reel[]): void {
  try {
    localStorage.setItem('reels_cache', JSON.stringify(reels));
    localStorage.setItem('reels_cache_timestamp', Date.now().toString());
    console.log('💾 Reels cached locally');
  } catch (error) {
    console.warn('⚠️ Failed to cache reels locally:', error);
  }
}

/**
 * Load reels from localStorage
 */
export function loadReelsFromLocalStorage(): Reel[] | null {
  try {
    const cached = localStorage.getItem('reels_cache');
    const timestamp = localStorage.getItem('reels_cache_timestamp');

    if (!cached || !timestamp) {
      return null;
    }

    const age = Date.now() - parseInt(timestamp, 10);
    if (age > CACHE_DURATION_MS) {
      console.log('⚠️ Local cache expired');
      return null;
    }

    const reels = JSON.parse(cached) as Reel[];
    console.log(`📦 Loaded ${reels.length} reels from localStorage`);
    return reels;
  } catch (error) {
    console.warn('⚠️ Failed to load reels from localStorage:', error);
    return null;
  }
}

// ==================== NEW: DAILY REEL SYSTEM ====================

/**
 * Shuffle array using Fisher-Yates algorithm
 */
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Get today's date string in YYYY-MM-DD format (IST timezone)
 * Resets at midnight IST (12:00 AM) - same as heart restoration
 */
function getTodayDateString(): string {
  const now = new Date();
  // Convert to IST (UTC+5:30)
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(now.getTime() + istOffset);
  // Return date string (YYYY-MM-DD) - automatically resets at midnight
  return istDate.toISOString().split('T')[0];
}

/**
 * Get user's reel progress
 */
export async function getUserReelProgress(userId: string): Promise<UserReelProgress | null> {
  try {
    const progressRef = doc(db, USER_REEL_PROGRESS_COLLECTION, userId);
    const progressDoc = await getDoc(progressRef);

    if (!progressDoc.exists()) {
      return null;
    }

    return progressDoc.data() as UserReelProgress;
  } catch (error) {
    console.error('❌ Error fetching user reel progress:', error);
    return null;
  }
}

/**
 * Initialize user reel progress (first time)
 */
async function initializeUserProgress(userId: string): Promise<UserReelProgress> {
  const today = getTodayDateString();
  const initialProgress: UserReelProgress = {
    userId,
    today: {
      date: today,
      reelsWatched: [],
      count: 0,
      rewardClaimed: false
    },
    allTimeWatched: [],
    totalGemsEarned: 0,
    lastWatchDate: Timestamp.now(),
    seriesProgress: {}
  };

  const progressRef = doc(db, USER_REEL_PROGRESS_COLLECTION, userId);
  await setDoc(progressRef, initialProgress);

  console.log('✅ Initialized user reel progress:', userId);
  return initialProgress;
}

/**
 * Reset daily progress if new day
 */
async function resetDailyProgressIfNeeded(userId: string, progress: UserReelProgress): Promise<UserReelProgress> {
  const today = getTodayDateString();

  if (progress.today.date !== today) {
    console.log('🔄 Resetting daily progress for new day');
    
    const updatedProgress: UserReelProgress = {
      ...progress,
      today: {
        date: today,
        reelsWatched: [],
        count: 0,
        rewardClaimed: false
      }
    };

    const progressRef = doc(db, USER_REEL_PROGRESS_COLLECTION, userId);
    await updateDoc(progressRef, {
      'today.date': today,
      'today.reelsWatched': [],
      'today.count': 0,
      'today.rewardClaimed': false
    });

    return updatedProgress;
  }

  return progress;
}

/**
 * Get random daily reels for user (10 reels max, with looping)
 * 
 * Logic:
 * 1. If < 10 reels total: Duplicate reels to fill 10 slots
 * 2. If unwatched reels >= 10: Return 10 random unwatched
 * 3. If unwatched < 10: Mix unwatched + watched (random)
 * 4. If all watched: Return 10 random from all reels (loop)
 */
export async function getRandomDailyReels(userId: string): Promise<Reel[]> {
  try {
    console.log('🎬 Getting daily reels for user:', userId);

    // Get user progress
    let progress = await getUserReelProgress(userId);
    
    if (!progress) {
      console.log('📝 Initializing user progress...');
      progress = await initializeUserProgress(userId);
    } else {
      progress = await resetDailyProgressIfNeeded(userId, progress);
    }

    // Check if daily limit reached
    if (progress.today.count >= DAILY_REEL_LIMIT) {
      console.log('⚠️ Daily reel limit reached');
      return [];
    }

    // Get all published reels
    console.log('📥 Fetching published reels...');
    const allReels = await getPublishedReels();
    
    if (allReels.length === 0) {
      console.warn('⚠️ No reels available in database');
      return [];
    }

    console.log(`✅ Found ${allReels.length} published reel(s)`);

    // SPECIAL CASE: If total reels < 10, duplicate to fill daily limit
    if (allReels.length < DAILY_REEL_LIMIT) {
      const duplicatedReels: Reel[] = [];
      for (let i = 0; i < DAILY_REEL_LIMIT; i++) {
        duplicatedReels.push(allReels[i % allReels.length]);
      }
      console.log(`🔄 Duplicated ${allReels.length} reel(s) to fill ${DAILY_REEL_LIMIT} slots`);
      return shuffleArray(duplicatedReels);
    }

    // Split into watched and unwatched
    const unwatchedReels = allReels.filter(r => !progress!.allTimeWatched.includes(r.id!));
    const watchedReels = allReels.filter(r => progress!.allTimeWatched.includes(r.id!));

    console.log(`📊 Unwatched: ${unwatchedReels.length}, Watched: ${watchedReels.length}`);

    let selectedReels: Reel[];

    if (unwatchedReels.length >= DAILY_REEL_LIMIT) {
      // Case 1: Enough unwatched reels
      selectedReels = shuffleArray(unwatchedReels).slice(0, DAILY_REEL_LIMIT);
      console.log(`✅ Selected ${DAILY_REEL_LIMIT} unwatched reels`);
    } else if (unwatchedReels.length > 0) {
      // Case 2: Mix unwatched + watched
      const remaining = DAILY_REEL_LIMIT - unwatchedReels.length;
      const extraReels = shuffleArray(watchedReels).slice(0, remaining);
      selectedReels = shuffleArray([...unwatchedReels, ...extraReels]);
      console.log(`✅ Selected ${unwatchedReels.length} unwatched + ${extraReels.length} watched reels`);
    } else {
      // Case 3: All watched - loop through all reels
      selectedReels = shuffleArray(allReels).slice(0, DAILY_REEL_LIMIT);
      console.log(`🔄 All reels watched - looping with ${selectedReels.length} random reels`);
    }

    return selectedReels;

  } catch (error) {
    console.error('❌ Error getting random daily reels:', error);
    
    // Enhanced error logging
    if (error instanceof Error) {
      console.error('Error details:', error.message);
      console.error('Error stack:', error.stack);
    }
    
    // Try to return at least some reels as fallback
    try {
      console.log('🔄 Attempting fallback reel fetch...');
      const fallbackReels = await getPublishedReels();
      
      if (fallbackReels.length > 0) {
        console.log(`✅ Fallback successful: ${fallbackReels.length} reel(s)`);
        
        // Duplicate if less than 10
        if (fallbackReels.length < DAILY_REEL_LIMIT) {
          const duplicated: Reel[] = [];
          for (let i = 0; i < DAILY_REEL_LIMIT; i++) {
            duplicated.push(fallbackReels[i % fallbackReels.length]);
          }
          return shuffleArray(duplicated);
        }
        
        return shuffleArray(fallbackReels).slice(0, DAILY_REEL_LIMIT);
      }
    } catch (fallbackError) {
      console.error('❌ Fallback also failed:', fallbackError);
    }
    
    throw new Error('Failed to get daily reels');
  }
}

/**
 * Mark reel as watched
 */
export async function markReelAsWatched(userId: string, reelId: string, seriesId: string): Promise<void> {
  try {
    let progress = await getUserReelProgress(userId);
    
    if (!progress) {
      progress = await initializeUserProgress(userId);
    } else {
      progress = await resetDailyProgressIfNeeded(userId, progress);
    }

    // Check if already watched today
    if (progress.today.reelsWatched.includes(reelId)) {
      console.log('⚠️ Reel already watched today');
      return;
    }

    // Check daily limit
    if (progress.today.count >= DAILY_REEL_LIMIT) {
      console.log('⚠️ Daily limit reached, cannot mark as watched');
      return;
    }

    const progressRef = doc(db, USER_REEL_PROGRESS_COLLECTION, userId);

    // Update today's progress
    const updatedTodayWatched = [...progress.today.reelsWatched, reelId];
    const updatedTodayCount = progress.today.count + 1;

    // Update all-time watched (if not already there)
    const updatedAllTimeWatched = progress.allTimeWatched.includes(reelId)
      ? progress.allTimeWatched
      : [...progress.allTimeWatched, reelId];

    // Update series progress
    const currentSeriesProgress = progress.seriesProgress[seriesId] || { watched: 0, total: 0 };
    const updatedSeriesProgress = {
      ...progress.seriesProgress,
      [seriesId]: {
        ...currentSeriesProgress,
        watched: progress.allTimeWatched.includes(reelId) 
          ? currentSeriesProgress.watched 
          : currentSeriesProgress.watched + 1
      }
    };

    await updateDoc(progressRef, {
      'today.reelsWatched': updatedTodayWatched,
      'today.count': updatedTodayCount,
      allTimeWatched: updatedAllTimeWatched,
      lastWatchDate: Timestamp.now(),
      seriesProgress: updatedSeriesProgress
    });

    console.log(`✅ Reel marked as watched: ${reelId} (${updatedTodayCount}/${DAILY_REEL_LIMIT})`);

  } catch (error) {
    console.error('❌ Error marking reel as watched:', error);
    throw new Error('Failed to mark reel as watched');
  }
}

/**
 * Claim daily reward (250 gems)
 */
export async function claimDailyReelReward(userId: string): Promise<boolean> {
  try {
    const progress = await getUserReelProgress(userId);
    
    if (!progress) {
      console.log('⚠️ No progress found');
      return false;
    }

    // Check if already claimed
    if (progress.today.rewardClaimed) {
      console.log('⚠️ Reward already claimed today');
      return false;
    }

    // Check if watched enough reels
    if (progress.today.count < DAILY_REEL_LIMIT) {
      console.log(`⚠️ Not enough reels watched: ${progress.today.count}/${DAILY_REEL_LIMIT}`);
      return false;
    }

    const progressRef = doc(db, USER_REEL_PROGRESS_COLLECTION, userId);

    // Mark reward as claimed
    await updateDoc(progressRef, {
      'today.rewardClaimed': true,
      totalGemsEarned: progress.totalGemsEarned + 250
    });

    console.log('✅ Daily reel reward claimed: 250 gems');
    return true;

  } catch (error) {
    console.error('❌ Error claiming daily reward:', error);
    return false;
  }
}