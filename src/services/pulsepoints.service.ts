/**
 * Pulsepoints Service
 * Premium currency system for PulsePoints app
 * 1 PulsePoint (₹49) = 5 hearts + 500 gems (XP earned only through gameplay)
 * - Restore all hearts (5 hearts)
 * - Award gems (500 gems)
 * - Purchase digital products
 */

import { doc, getDoc, updateDoc, setDoc, increment } from 'firebase/firestore';
import { db } from '@/firebase';

// Pulsepoints constants
export const PULSEPOINTS_PACKAGES = [
  { amount: 10, price: 99, popular: false, bestValue: false, productId: 'com.ecgkid.pulsepoints.10' },
  { amount: 25, price: 199, popular: false, bestValue: true, productId: 'com.ecgkid.pulsepoints.25' },
  { amount: 50, price: 399, popular: true, bestValue: false, productId: 'com.ecgkid.pulsepoints.50' },
  { amount: 100, price: 699, popular: false, bestValue: false, productId: 'com.ecgkid.pulsepoints.100' },
] as const;

// Usage costs - Updated Pricing: 1 PulsePoint = ₹49 = 5 hearts + 500 gems (XP earned only through gameplay)
export const PULSEPOINTS_COSTS = {
  FULL_REWARD_PACK: 1, // 1 Pulsepoint = 5 hearts + 500 gems (₹49)
  RESTORE_HEARTS: 1, // 1 Pulsepoint = Restore all 5 hearts only (₹49)
  GET_GEMS: 1, // 1 Pulsepoint = 500 gems only (₹49)
  DIGITAL_PRODUCT_MULTIPLIER: 1, // 1 Pulsepoint per ₹49 of product value
} as const;

// Rewards for using Pulsepoints (Note: XP cannot be purchased, only earned)
export const PULSEPOINTS_REWARDS = {
  HEARTS_RESTORED: 5, // Restore to max hearts (1 PulsePoint)
  GEMS_AWARDED: 500, // 500 gems per PulsePoint
} as const;

// XP to Gems conversion (users can buy gems with earned XP)
export const XP_TO_GEMS_RATE = {
  XP_COST: 5000, // 5000 XP
  GEMS_AWARDED: 500, // = 500 gems
} as const;

/**
 * Initialize Pulsepoints for a new user
 */
export async function initializePulsepoints(userId: string): Promise<void> {
  try {
    const userRef = doc(db, 'users', userId);
    await setDoc(userRef, { pulsepoints: 0 }, { merge: true });
  } catch (error) {
    console.error('Error initializing Pulsepoints:', error);
    throw error;
  }
}

/**
 * Get user's current Pulsepoints balance
 */
export async function getUserPulsepoints(userId: string): Promise<number> {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      await initializePulsepoints(userId);
      return 0;
    }

    return userDoc.data()?.pulsepoints ?? 0;
  } catch (error) {
    console.error('Error getting Pulsepoints:', error);
    return 0;
  }
}

/**
 * Purchase Pulsepoints with real money
 * @param userId User ID
 * @param amount Amount of Pulsepoints to purchase
 * @param paymentId Payment transaction ID from payment gateway
 * @returns Success status
 */
export async function purchasePulsepoints(
  userId: string,
  amount: number,
  paymentId: string
): Promise<boolean> {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      await initializePulsepoints(userId);
    }

    // Add Pulsepoints to user balance
    await updateDoc(userRef, {
      pulsepoints: increment(amount),
      [`pulsepointsHistory.${Date.now()}`]: {
        type: 'purchase',
        amount,
        paymentId,
        timestamp: new Date().toISOString(),
      },
    });

    return true;
  } catch (error) {
    console.error('Error purchasing Pulsepoints:', error);
    return false;
  }
}

/**
 * Use 1 Pulsepoint to get full reward pack
 * Awards: 5 hearts + 500 gems (XP earned only through gameplay)
 * @param userId User ID
 * @param currentHearts Current hearts count
 * @returns Object with new hearts and pulsepoints values
 */
export async function usePulsepointForHearts(
  userId: string,
  currentHearts: number
): Promise<{ success: boolean; newHearts: number; newPulsepoints: number }> {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      return { success: false, newHearts: currentHearts, newPulsepoints: 0 };
    }

    const currentPulsepoints = userDoc.data()?.pulsepoints ?? 0;

    // Check if user has enough Pulsepoints
    if (currentPulsepoints < PULSEPOINTS_COSTS.RESTORE_HEARTS) {
      return {
        success: false,
        newHearts: currentHearts,
        newPulsepoints: currentPulsepoints,
      };
    }

    // Calculate new values
    const newHearts = PULSEPOINTS_REWARDS.HEARTS_RESTORED;
    const newPulsepoints = currentPulsepoints - PULSEPOINTS_COSTS.RESTORE_HEARTS;

    // Update user document - Award 5 hearts + 500 gems (XP not awarded - earned only)
    await updateDoc(userRef, {
      hearts: newHearts,
      gems: increment(PULSEPOINTS_REWARDS.GEMS_AWARDED),
      pulsepoints: newPulsepoints,
      lastHeartLossTime: null, // Clear heart loss timer
      heartsLastRestored: new Date().toISOString(),
      [`pulsepointsHistory.${Date.now()}`]: {
        type: 'used_for_full_reward',
        amount: PULSEPOINTS_COSTS.RESTORE_HEARTS,
        heartsRestored: PULSEPOINTS_REWARDS.HEARTS_RESTORED,
        gemsAwarded: PULSEPOINTS_REWARDS.GEMS_AWARDED,
        timestamp: new Date().toISOString(),
      },
    });

    return { success: true, newHearts, newPulsepoints };
  } catch (error) {
    console.error('Error using Pulsepoint for hearts:', error);
    return { success: false, newHearts: currentHearts, newPulsepoints: 0 };
  }
}

/**
 * Use 1 Pulsepoint to get full reward pack
 * Awards: 500 gems + 5 hearts (XP earned only through gameplay)
 * @param userId User ID
 * @param currentGems Current gems count
 * @returns Object with new gems and pulsepoints values
 */
export async function usePulsepointForGems(
  userId: string,
  currentGems: number
): Promise<{ success: boolean; newGems: number; newPulsepoints: number }> {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      return { success: false, newGems: currentGems, newPulsepoints: 0 };
    }

    const currentPulsepoints = userDoc.data()?.pulsepoints ?? 0;

    // Check if user has enough Pulsepoints
    if (currentPulsepoints < PULSEPOINTS_COSTS.GET_GEMS) {
      return {
        success: false,
        newGems: currentGems,
        newPulsepoints: currentPulsepoints,
      };
    }

    // Calculate new values
    const newGems = currentGems + PULSEPOINTS_REWARDS.GEMS_AWARDED;
    const newPulsepoints = currentPulsepoints - PULSEPOINTS_COSTS.GET_GEMS;

    // Update user document - Award 500 gems + 5 hearts (XP not awarded - earned only)
    await updateDoc(userRef, {
      gems: newGems,
      hearts: PULSEPOINTS_REWARDS.HEARTS_RESTORED,
      pulsepoints: newPulsepoints,
      lastHeartLossTime: null,
      [`pulsepointsHistory.${Date.now()}`]: {
        type: 'used_for_full_reward',
        amount: PULSEPOINTS_COSTS.GET_GEMS,
        heartsRestored: PULSEPOINTS_REWARDS.HEARTS_RESTORED,
        gemsAwarded: PULSEPOINTS_REWARDS.GEMS_AWARDED,
        timestamp: new Date().toISOString(),
      },
    });

    return { success: true, newGems, newPulsepoints };
  } catch (error) {
    console.error('Error using Pulsepoint for gems:', error);
    return { success: false, newGems: currentGems, newPulsepoints: 0 };
  }
}

/**
 * Convert XP to Gems
 * Rate: 5000 XP = 500 gems (users can buy gems with earned XP)
 */
export async function convertXPToGems(
  userId: string,
  currentXP: number,
  currentGems: number
): Promise<{ success: boolean; newXP: number; newGems: number; message: string }> {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      return { 
        success: false, 
        newXP: currentXP, 
        newGems: currentGems,
        message: 'User not found'
      };
    }

    // Check if user has enough XP
    if (currentXP < XP_TO_GEMS_RATE.XP_COST) {
      return {
        success: false,
        newXP: currentXP,
        newGems: currentGems,
        message: 'Not enough XP'
      };
    }

    // Calculate new values
    const newXP = currentXP - XP_TO_GEMS_RATE.XP_COST;
    const newGems = currentGems + XP_TO_GEMS_RATE.GEMS_AWARDED;

    // Update user document
    await updateDoc(userRef, {
      xp: newXP,
      gems: newGems,
    });

    return { 
      success: true, 
      newXP, 
      newGems,
      message: `Successfully converted 5000 XP to 500 gems!`
    };
  } catch (error) {
    console.error('Error converting XP to gems:', error);
    return { 
      success: false, 
      newXP: currentXP, 
      newGems: currentGems,
      message: 'Conversion failed'
    };
  }
}

/**
 * @deprecated Use usePulsepointForHearts() or usePulsepointForGems() instead
 * Legacy function kept for backwards compatibility
 */
export async function usePulsepointForRewards(
  userId: string,
  currentHearts: number,
  currentGems: number
): Promise<{ success: boolean; newHearts: number; newGems: number; newPulsepoints: number }> {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      return { success: false, newHearts: currentHearts, newGems: currentGems, newPulsepoints: 0 };
    }

    const currentPulsepoints = userDoc.data()?.pulsepoints ?? 0;

    // Check if user has enough Pulsepoints (deprecated - use separate functions)
    if (currentPulsepoints < PULSEPOINTS_COSTS.RESTORE_HEARTS) {
      return {
        success: false,
        newHearts: currentHearts,
        newGems: currentGems,
        newPulsepoints: currentPulsepoints,
      };
    }

    // Calculate new values
    const newHearts = PULSEPOINTS_REWARDS.HEARTS_RESTORED;
    const newGems = currentGems + PULSEPOINTS_REWARDS.GEMS_AWARDED;
    const newPulsepoints = currentPulsepoints - PULSEPOINTS_COSTS.RESTORE_HEARTS;

    // Update user document
    await updateDoc(userRef, {
      hearts: newHearts,
      gems: newGems,
      pulsepoints: newPulsepoints,
      heartsLastRestored: new Date().toISOString(),
      [`pulsepointsHistory.${Date.now()}`]: {
        type: 'used_for_rewards',
        amount: PULSEPOINTS_COSTS.RESTORE_HEARTS,
        heartsRestored: PULSEPOINTS_REWARDS.HEARTS_RESTORED,
        gemsAwarded: PULSEPOINTS_REWARDS.GEMS_AWARDED,
        timestamp: new Date().toISOString(),
      },
    });

    return { success: true, newHearts, newGems, newPulsepoints };
  } catch (error) {
    console.error('Error using Pulsepoint for rewards:', error);
    return { success: false, newHearts: currentHearts, newGems: currentGems, newPulsepoints: 0 };
  }
}

/**
 * Use Pulsepoints to purchase a digital product
 * @param userId User ID
 * @param productPrice Product price in rupees
 * @param productId Product ID
 * @returns Success status and new Pulsepoints balance
 */
export async function usePulsepointsForProduct(
  userId: string,
  productPrice: number,
  productId: string
): Promise<{ success: boolean; newPulsepoints: number }> {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      return { success: false, newPulsepoints: 0 };
    }

    const currentPulsepoints = userDoc.data()?.pulsepoints ?? 0;

    // Calculate required Pulsepoints (5 Pulsepoints per ₹100)
    const requiredPulsepoints = Math.ceil((productPrice / 100) * PULSEPOINTS_COSTS.DIGITAL_PRODUCT_MULTIPLIER);

    // Check if user has enough Pulsepoints
    if (currentPulsepoints < requiredPulsepoints) {
      return { success: false, newPulsepoints: currentPulsepoints };
    }

    // Deduct Pulsepoints
    const newPulsepoints = currentPulsepoints - requiredPulsepoints;

    await updateDoc(userRef, {
      pulsepoints: newPulsepoints,
      [`pulsepointsHistory.${Date.now()}`]: {
        type: 'used_for_product',
        amount: requiredPulsepoints,
        productId,
        productPrice,
        timestamp: new Date().toISOString(),
      },
    });

    return { success: true, newPulsepoints };
  } catch (error) {
    console.error('Error using Pulsepoints for product:', error);
    return { success: false, newPulsepoints: 0 };
  }
}

/**
 * Award free Pulsepoints (e.g., from events, promotions)
 * @param userId User ID
 * @param amount Amount of Pulsepoints to award
 * @param source Source of the award (e.g., 'event', 'promotion', 'referral')
 * @returns Success status
 */
export async function awardPulsepoints(
  userId: string,
  amount: number,
  source: string
): Promise<boolean> {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      await initializePulsepoints(userId);
    }

    await updateDoc(userRef, {
      pulsepoints: increment(amount),
      [`pulsepointsHistory.${Date.now()}`]: {
        type: 'awarded',
        amount,
        source,
        timestamp: new Date().toISOString(),
      },
    });

    return true;
  } catch (error) {
    console.error('Error awarding Pulsepoints:', error);
    return false;
  }
}

/**
 * Get Pulsepoints history for a user
 * @param userId User ID
 * @returns Array of Pulsepoints transactions
 */
export async function getPulsepointsHistory(userId: string): Promise<any[]> {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      return [];
    }

    const history = userDoc.data()?.pulsepointsHistory ?? {};
    return Object.entries(history)
      .map(([timestamp, data]) => ({ 
        timestamp: parseInt(timestamp), 
        ...(typeof data === 'object' && data !== null ? data : {})
      }))
      .sort((a, b) => b.timestamp - a.timestamp);
  } catch (error) {
    console.error('Error getting Pulsepoints history:', error);
    return [];
  }
}

/**
 * Calculate Pulsepoints required for a product
 * @param productPrice Product price in rupees
 * @returns Required Pulsepoints
 */
export function calculateRequiredPulsepoints(productPrice: number): number {
  return Math.ceil((productPrice / 100) * PULSEPOINTS_COSTS.DIGITAL_PRODUCT_MULTIPLIER);
}
