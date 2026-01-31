/**
 * Hearts/Lives System Service
 * Manages quiz attempt lives across the app
 * - Max 5 hearts
 * - Lose 1 heart per failed quiz
 * - Restore all hearts after 24 hours
 * - Purchase options: 500 gems OR ₹49 for 5 hearts
 * - Never go below 0 hearts
 */

import { db, auth } from '@/firebase';
import { doc, getDoc, updateDoc, setDoc } from 'firebase/firestore';
import { simpleNotificationService } from './simpleNotificationService';

export const MAX_HEARTS = 5;
export const HEARTS_RESTORE_HOURS = 24; // Restore after 24 hours
export const HEARTS_PURCHASE_GEMS = 500;
export const HEARTS_PURCHASE_INR = 49;

export interface HeartsData {
  hearts: number;
  heartsLastRestored: string; // ISO timestamp
  maxHearts: number;
}

/**
 * Get user's current hearts data
 */
export async function getUserHearts(userId: string): Promise<HeartsData> {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    
    if (!userDoc.exists()) {
      // Return default hearts for new user
      return {
        hearts: MAX_HEARTS,
        heartsLastRestored: new Date().toISOString(),
        maxHearts: MAX_HEARTS
      };
    }

    const userData = userDoc.data();
    const heartsData = {
      hearts: userData.hearts ?? MAX_HEARTS,
      heartsLastRestored: userData.heartsLastRestored || new Date().toISOString(),
      maxHearts: MAX_HEARTS
    };

    // Check if hearts need restoration (24 hours passed)
    const restored = await checkAndRestoreHearts(userId, heartsData);
    return restored || heartsData;

  } catch (error) {
    console.error('❌ Error getting user hearts:', error);
    return {
      hearts: MAX_HEARTS,
      heartsLastRestored: new Date().toISOString(),
      maxHearts: MAX_HEARTS
    };
  }
}

/**
 * Check if 24 hours have passed and restore hearts if needed
 * Only restores if FULL 24 hours have elapsed, not just midnight
 */
export async function checkAndRestoreHearts(
  userId: string,
  currentData: HeartsData
): Promise<HeartsData | null> {
  const now = new Date();
  const lastRestored = new Date(currentData.heartsLastRestored);

  // Calculate hours since last restoration
  const hoursSinceRestore = (now.getTime() - lastRestored.getTime()) / (1000 * 60 * 60);
  
  console.log(`💖 Heart check: ${hoursSinceRestore.toFixed(1)} hours since last restore (need 24h)`);

  // Only restore if FULL 24 hours have passed AND hearts are below max
  if (hoursSinceRestore >= 24 && currentData.hearts < MAX_HEARTS) {
    // 24 hours passed, restore hearts
    const restoredData: HeartsData = {
      hearts: MAX_HEARTS,
      heartsLastRestored: now.toISOString(),
      maxHearts: MAX_HEARTS
    };

    try {
      await updateDoc(doc(db, 'users', userId), {
        hearts: MAX_HEARTS,
        heartsLastRestored: now.toISOString()
      });

      console.log('💖 Hearts restored to full after 24 hours');
      
      // Send notification about restored hearts
      await simpleNotificationService.sendHeartRestoredNow();
      
      return restoredData;
    } catch (error) {
      console.error('❌ Error restoring hearts:', error);
      return null;
    }
  }

  console.log(`⏳ No restoration: Need to wait ${(24 - hoursSinceRestore).toFixed(1)} more hours`);
  return null; // No restoration needed
}

/**
 * Lose a heart (on failed quiz)
 * Returns new heart count (never goes below 0)
 */
export async function loseHeart(userId: string): Promise<number> {
  try {
    const heartsData = await getUserHearts(userId);
    const newHearts = Math.max(0, heartsData.hearts - 1); // Never go below 0

    await updateDoc(doc(db, 'users', userId), {
      hearts: newHearts
    });

    console.log(`💔 Lost a heart. Remaining: ${newHearts}/${MAX_HEARTS}`);
    
    // Schedule notification for heart restoration if hearts are low
    if (newHearts === 0) {
      // Schedule notification for 24 hours from now (when hearts restore)
      await simpleNotificationService.scheduleHeartRestoration(24);
    }
    
    return newHearts;

  } catch (error) {
    console.error('❌ Error losing heart:', error);
    throw error;
  }
}

/**
 * Check if user has hearts available
 */
export async function hasHeartsAvailable(userId: string): Promise<boolean> {
  const heartsData = await getUserHearts(userId);
  return heartsData.hearts > 0;
}

/**
 * Purchase hearts with gems (500 gems = 5 hearts)
 */
export async function purchaseHeartsWithGems(
  userId: string,
  currentGems: number
): Promise<{ success: boolean; newHearts: number; newGems: number; error?: string }> {
  try {
    // Check if user has enough gems
    if (currentGems < HEARTS_PURCHASE_GEMS) {
      return {
        success: false,
        newHearts: 0,
        newGems: currentGems,
        error: `Not enough gems. Need ${HEARTS_PURCHASE_GEMS} gems.`
      };
    }

    // Get current hearts
    const heartsData = await getUserHearts(userId);

    // Check if already at max
    if (heartsData.hearts >= MAX_HEARTS) {
      return {
        success: false,
        newHearts: heartsData.hearts,
        newGems: currentGems,
        error: 'Hearts already full!'
      };
    }

    // Deduct gems and restore hearts
    const newGems = currentGems - HEARTS_PURCHASE_GEMS;
    const newHearts = MAX_HEARTS; // Restore to full

    await updateDoc(doc(db, 'users', userId), {
      hearts: newHearts,
      gems: newGems,
      heartsLastRestored: new Date().toISOString()
    });

    console.log(`💎 Purchased hearts with gems. Hearts: ${newHearts}/${MAX_HEARTS}, Gems: ${newGems}`);

    return {
      success: true,
      newHearts,
      newGems
    };

  } catch (error) {
    console.error('❌ Error purchasing hearts with gems:', error);
    return {
      success: false,
      newHearts: 0,
      newGems: currentGems,
      error: 'Purchase failed. Please try again.'
    };
  }
}

/**
 * Purchase hearts with real money (₹49 = 5 hearts)
 * This would integrate with payment gateway
 */
export async function purchaseHeartsWithMoney(
  userId: string,
  paymentId: string
): Promise<{ success: boolean; newHearts: number; error?: string }> {
  try {
    // TODO: Verify payment with payment gateway
    // For now, just restore hearts after successful payment

    const newHearts = MAX_HEARTS;

    await updateDoc(doc(db, 'users', userId), {
      hearts: newHearts,
      heartsLastRestored: new Date().toISOString()
    });

    console.log(`💰 Purchased hearts with money (₹${HEARTS_PURCHASE_INR}). Hearts: ${newHearts}/${MAX_HEARTS}`);

    return {
      success: true,
      newHearts
    };

  } catch (error) {
    console.error('❌ Error purchasing hearts with money:', error);
    return {
      success: false,
      newHearts: 0,
      error: 'Purchase failed. Please try again.'
    };
  }
}

/**
 * Get time until midnight (next hearts restoration)
 */
export function getTimeUntilRestore(): string {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setHours(24, 0, 0, 0); // Next midnight

  const diff = tomorrow.getTime() - now.getTime();

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Initialize hearts for a new user
 */
export async function initializeHearts(userId: string): Promise<void> {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));

    if (!userDoc.exists() || userDoc.data().hearts === undefined) {
      await setDoc(
        doc(db, 'users', userId),
        {
          hearts: MAX_HEARTS,
          heartsLastRestored: new Date().toISOString()
        },
        { merge: true }
      );

      console.log('💖 Initialized hearts for new user');
    }
  } catch (error) {
    console.error('❌ Error initializing hearts:', error);
  }
}
