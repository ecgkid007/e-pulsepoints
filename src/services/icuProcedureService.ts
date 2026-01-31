import { db, getUserData } from '@/firebase';
import { doc, getDoc, setDoc, updateDoc, increment, arrayUnion, Timestamp } from 'firebase/firestore';
import { useRewardStore } from '@/stores/rewardStore';

export interface ICUProcedureProgress {
  completedProcedures: number[];
  unlockedProcedures: number[];
  hasAllUnlocked: boolean;
  purchaseHistory: {
    [purchaseId: string]: {
      type: 'single' | 'all';
      procedureId?: number;
      amount: number;
      currency: 'INR';
      timestamp: any; // Firestore Timestamp
      playStoreTransactionId?: string;
      status: 'completed' | 'pending' | 'failed';
    };
  };
  totalXpEarned: number;
  totalGemsEarned: number;
  achievements: string[];
  lastAccessed: any; // Firestore Timestamp
  // STRICT DAY-BASED UNLOCK TRACKING
  lastCompletionDate?: string; // YYYY-MM-DD format (user's local timezone)
  currentProcedureIndex: number; // 0-12 (13 total procedures)
}

export interface ICURewards {
  xp: number;
  gems: number;
  achievement?: string;
  title: string;
  message: string;
}

/**
 * Calculate rewards for ICU procedure completion
 */
export function calculateICURewards(procedureId: number, quizScore: number, timeSpent: number): ICURewards {
  // Base rewards
  let xp = 500;
  let gems = 25;
  
  // Quiz score bonus (up to 50% more)
  if (quizScore >= 90) {
    xp += Math.round(xp * 0.5); // 50% bonus
    gems += Math.round(gems * 0.5);
  } else if (quizScore >= 80) {
    xp += Math.round(xp * 0.3); // 30% bonus  
    gems += Math.round(gems * 0.3);
  } else if (quizScore >= 70) {
    xp += Math.round(xp * 0.1); // 10% bonus
    gems += Math.round(gems * 0.1);
  }
  
  // Time efficiency bonus (completed under 10 minutes)
  if (timeSpent < 600) {
    xp += 100;
    gems += 10;
  }
  
  // Procedure difficulty multiplier
  const difficultyMultipliers: { [key: number]: number } = {
    1: 1.0,   // Basic procedures
    2: 1.2,   // Intermediate
    3: 1.4,   // Advanced
    4: 1.6,   // Expert level
  };
  
  const difficulty = Math.floor((procedureId - 1) / 3) + 1; // Groups of 3
  const multiplier = difficultyMultipliers[difficulty] || 1.0;
  
  xp = Math.round(xp * multiplier);
  gems = Math.round(gems * multiplier);
  
  return {
    xp,
    gems,
    title: 'ICU Procedure Mastered',
    message: 'Great work completing this procedure!',
    achievement: quizScore >= 95 ? 'icu_perfectionist' : quizScore >= 85 ? 'icu_expert' : undefined
  };
}

class ICUProcedureService {
  private static instance: ICUProcedureService;

  static getInstance(): ICUProcedureService {
    if (!ICUProcedureService.instance) {
      ICUProcedureService.instance = new ICUProcedureService();
    }
    return ICUProcedureService.instance;
  }

  /**
   * Get today's date in YYYY-MM-DD format (user's local timezone)
   * This is the canonical date format for day-based unlock logic
   */
  private getTodayDate(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Check if two dates are different calendar days
   * Returns true if dates are different, false if same day
   */
  private isDifferentDay(date1: string | undefined, date2: string): boolean {
    if (!date1) return true; // No previous date = different day
    return date1 !== date2;
  }

  /**
   * Get user's ICU procedure progress
   */
  async getUserProgress(userId: string): Promise<ICUProcedureProgress> {
    try {
      const userDoc = doc(db, 'users', userId, 'icuProgress', 'data');
      const docSnap = await getDoc(userDoc);

      if (docSnap.exists()) {
        return docSnap.data() as ICUProcedureProgress;
      } else {
        // Initialize default progress - only procedure 1 is unlocked by default
        const defaultProgress: ICUProcedureProgress = {
          completedProcedures: [],
          unlockedProcedures: [1], // First procedure always unlocked
          hasAllUnlocked: false,
          purchaseHistory: {},
          totalXpEarned: 0,
          totalGemsEarned: 0,
          achievements: [],
          lastAccessed: Timestamp.now(),
          // STRICT DAY-BASED UNLOCK INITIALIZATION
          lastCompletionDate: undefined, // No completion yet
          currentProcedureIndex: 0 // Start at Day 1 (procedure 1)
        };

        await this.updateUserProgress(userId, defaultProgress);
        return defaultProgress;
      }
    } catch (error) {
      console.error('Error getting ICU procedure progress:', error);
      throw error;
    }
  }

  /**
   * Update user's ICU procedure progress
   */
  async updateUserProgress(userId: string, progress: Partial<ICUProcedureProgress>): Promise<void> {
    try {
      const userDoc = doc(db, 'users', userId, 'icuProgress', 'data');
      await setDoc(userDoc, { 
        ...progress, 
        lastAccessed: Timestamp.now() 
      }, { merge: true });
    } catch (error) {
      console.error('Error updating ICU procedure progress:', error);
      throw error;
    }
  }

  /**
   * Check if a procedure is unlocked for the user
   * 
   * UNLOCK PRIORITY (checked in this order):
   * 1. PURCHASES ALWAYS WIN - hasAllUnlocked or specific unlock
   * 2. First procedure (Day 1) always unlocked for free
   * 3. Day-based unlock for sequential progression
   * 
   * STRICT DAY-BASED UNLOCK LOGIC (for non-purchased procedures):
   * - Completing procedure N on Day X does NOT unlock procedure N+1 immediately
   * - Procedure N+1 unlocks ONLY on the NEXT calendar day after completion
   * - Uses midnight boundary (local timezone) to define new day
   * - Skipping multiple days still only unlocks ONE next procedure
   * 
   * PURCHASE OVERRIDE:
   * - Purchases ALWAYS bypass day-based restrictions
   * - No date checks for purchased procedures
   * - Instant unlock on purchase confirmation
   */
  async isProcedureUnlocked(userId: string, procedureId: number): Promise<boolean> {
    try {
      const progress = await this.getUserProgress(userId);
      
      // ✅ PRIORITY 1: All-access purchase (bypass ALL restrictions)
      if (progress.hasAllUnlocked) return true;
      
      // ✅ PRIORITY 2: Specific procedure purchase (bypass day-based logic)
      if (progress.unlockedProcedures.includes(procedureId)) return true;
      
      // First procedure always unlocked
      if (procedureId === 1) return true;
      
      // DAY-BASED UNLOCK LOGIC
      const today = this.getTodayDate();
      const lastCompletionDate = progress.lastCompletionDate;
      
      // If no completion yet, only procedure 1 is unlocked
      if (!lastCompletionDate || progress.completedProcedures.length === 0) {
        return procedureId === 1;
      }
      
      // Check if we're on a different calendar day than last completion
      const isDifferentDay = this.isDifferentDay(lastCompletionDate, today);
      
      // Calculate which procedure should be unlocked based on completion progress
      const lastCompletedProcedureId = Math.max(...progress.completedProcedures);
      const nextProcedureId = lastCompletedProcedureId + 1;
      
      // CORE RULE: Next procedure unlocks ONLY on next calendar day
      if (procedureId === nextProcedureId && isDifferentDay) {
        return true; // Unlock next procedure on new day
      }
      
      // Already completed procedures are always accessible
      if (progress.completedProcedures.includes(procedureId)) {
        return true;
      }
      
      // Procedure is beyond next unlockable procedure
      if (procedureId > nextProcedureId) {
        return false; // Cannot skip ahead
      }
      
      // Current day - same day as completion - next procedure stays locked
      if (procedureId === nextProcedureId && !isDifferentDay) {
        return false; // Must wait until tomorrow
      }
      
      return false;
    } catch (error) {
      console.error('Error checking procedure unlock status:', error);
      return false;
    }
  }

  /**
   * Complete a procedure and handle rewards
   * 
   * CRITICAL: This function does NOT unlock the next procedure immediately.
   * The next procedure will only unlock on the NEXT calendar day.
   * This enforces the "one procedure per day" learning model.
   */
  async completeProcedure(userId: string, procedureId: number): Promise<ICURewards> {
    try {
      const progress = await this.getUserProgress(userId);
      
      // Check if already completed
      if (progress.completedProcedures.includes(procedureId)) {
        return {
          xp: 0,
          gems: 0,
          title: 'Already Completed',
          message: 'You have already completed this procedure.'
        };
      }

      // Calculate rewards based on procedure difficulty
      const rewards = this.calculateProcedureRewards(procedureId);
      
      // STRICT DAY-BASED TRACKING: Store today's date as last completion date
      const today = this.getTodayDate();
      
      // Update progress with completion date
      const updatedProgress: Partial<ICUProcedureProgress> = {
        completedProcedures: [...progress.completedProcedures, procedureId],
        totalXpEarned: progress.totalXpEarned + rewards.xp,
        totalGemsEarned: progress.totalGemsEarned + rewards.gems,
        lastCompletionDate: today, // Store completion date
        currentProcedureIndex: procedureId // Update current index (0-based would be procedureId-1, but using 1-based)
      };

      // Check for achievements
      const achievement = this.checkAchievements(updatedProgress.completedProcedures!);
      if (achievement) {
        updatedProgress.achievements = [...progress.achievements, achievement];
        rewards.achievement = achievement;
      }

      // ❌ REMOVED: Auto-unlock next procedure immediately
      // ✅ NEW LOGIC: Next procedure will unlock on next calendar day
      // The isProcedureUnlocked() function handles day-based unlock checks
      // Users will see "Unlocks Tomorrow" message in UI

      await this.updateUserProgress(userId, updatedProgress);

      // Update user's main stats (XP, gems)
      await this.updateUserStats(userId, rewards.xp, rewards.gems);

      // Trigger reward popup
      useRewardStore.getState().addReward('xp', rewards.xp, 'icu-procedure');
      if (rewards.gems > 0) {
        useRewardStore.getState().addReward('gems', rewards.gems, 'icu-procedure');
      }

      return rewards;
    } catch (error) {
      console.error('Error completing procedure:', error);
      throw error;
    }
  }

  /**
   * Calculate rewards for completing a procedure
   */
  private calculateProcedureRewards(procedureId: number): ICURewards {
    // Reward structure based on procedure difficulty and importance
    const rewardMap: { [key: number]: { xp: number; gems: number; title: string; message: string } } = {
      1: { xp: 100, gems: 25, title: 'Central Line Mastered!', message: 'You completed your first ICU procedure!' },
      2: { xp: 120, gems: 30, title: 'Arterial Line Expert!', message: 'Continuous monitoring skills acquired!' },
      3: { xp: 150, gems: 40, title: 'Intubation Master!', message: 'Critical airway management completed!' },
      4: { xp: 150, gems: 40, title: 'Chest Tube Specialist!', message: 'Thoracic emergency skills mastered!' },
      5: { xp: 130, gems: 35, title: 'Lumbar Puncture Pro!', message: 'Neurological assessment completed!' },
      6: { xp: 180, gems: 50, title: 'Advanced Airway Expert!', message: 'Complex intubation techniques mastered!' },
      7: { xp: 140, gems: 35, title: 'Paracentesis Specialist!', message: 'Abdominal intervention completed!' },
      8: { xp: 140, gems: 35, title: 'Thoracentesis Expert!', message: 'Pleural space procedures mastered!' },
      9: { xp: 200, gems: 60, title: 'Pericardiocentesis Master!', message: 'Life-saving cardiac procedure completed!' },
      10: { xp: 200, gems: 60, title: 'Central Line Virtuoso!', message: 'Multiple approach mastery achieved!' },
      11: { xp: 180, gems: 50, title: 'Cardiac Rhythm Expert!', message: 'Emergency cardiac interventions mastered!' },
      12: { xp: 100, gems: 25, title: 'Ryles Tube Specialist!', message: 'GI access procedures completed!' },
      13: { xp: 160, gems: 45, title: 'STEMI Recognition Expert!', message: 'Critical ECG interpretation mastered!' }
    };

    return rewardMap[procedureId] || { 
      xp: 100, 
      gems: 25, 
      title: 'Procedure Completed!', 
      message: 'Great job completing this procedure!' 
    };
  }

  /**
   * Check for achievements based on completed procedures
   */
  private checkAchievements(completedProcedures: number[]): string | null {
    const completedCount = completedProcedures.length;
    
    if (completedCount === 1) return 'first_procedure';
    if (completedCount === 5) return 'five_procedures';
    if (completedCount === 10) return 'ten_procedures';
    if (completedCount === 13) return 'icu_master'; // All procedures completed
    
    // Specialty achievements
    const vascularProcedures = [1, 2, 10]; // Central line, arterial line, advanced central line
    if (vascularProcedures.every(id => completedProcedures.includes(id))) {
      return 'vascular_access_master';
    }
    
    const airwayProcedures = [3, 6]; // Intubation procedures
    if (airwayProcedures.every(id => completedProcedures.includes(id))) {
      return 'airway_management_expert';
    }
    
    return null;
  }

  /**
   * Update user's main stats (XP, gems)
   */
  private async updateUserStats(userId: string, xp: number, gems: number): Promise<void> {
    try {
      const userDoc = doc(db, 'users', userId);
      await updateDoc(userDoc, {
        xp: increment(xp),
        gems: increment(gems),
        'stats.icuProceduresCompleted': increment(1),
        'stats.totalIcuXp': increment(xp),
        'stats.totalIcuGems': increment(gems)
      });
    } catch (error) {
      console.error('Error updating user stats:', error);
    }
  }

  /**
   * Process purchase for procedure unlock
   * 
   * CRITICAL: This function ALWAYS succeeds in unlocking procedures.
   * Purchases OVERRIDE all day-based restrictions.
   * 
   * @param userId - Firebase user ID
   * @param purchaseType - 'single' or 'all'
   * @param procedureId - Required for single purchase
   * @param transactionId - Optional Play Store transaction ID
   */
  async processPurchase(
    userId: string, 
    purchaseType: 'single' | 'all', 
    procedureId?: number,
    transactionId?: string
  ): Promise<{ success: boolean; message: string }> {
    try {
      const progress = await this.getUserProgress(userId);
      const purchaseId = `${purchaseType}_${Date.now()}`;
      
      console.log('🛒 Processing ICU procedure purchase:', {
        userId,
        purchaseType,
        procedureId,
        transactionId
      });
      
      const purchaseData = {
        type: purchaseType,
        procedureId: procedureId,
        amount: purchaseType === 'single' ? 49 : 199,
        currency: 'INR' as const,
        timestamp: Timestamp.now(),
        playStoreTransactionId: transactionId,
        status: 'completed' as const
      };

      const updatedProgress: Partial<ICUProcedureProgress> = {
        purchaseHistory: {
          ...progress.purchaseHistory,
          [purchaseId]: purchaseData
        }
      };

      if (purchaseType === 'all') {
        // ✅ UNLOCK ALL 13 PROCEDURES - bypasses day-based restrictions
        updatedProgress.hasAllUnlocked = true;
        updatedProgress.unlockedProcedures = Array.from({ length: 13 }, (_, i) => i + 1);
        console.log('✅ All procedures unlocked via purchase');
      } else if (purchaseType === 'single' && procedureId) {
        // ✅ UNLOCK SPECIFIC PROCEDURE - bypasses day-based restrictions
        if (!progress.unlockedProcedures.includes(procedureId)) {
          updatedProgress.unlockedProcedures = [...progress.unlockedProcedures, procedureId];
          console.log(`✅ Procedure ${procedureId} unlocked via purchase`);
        } else {
          console.log(`⚠️ Procedure ${procedureId} already unlocked`);
        }
      }

      await this.updateUserProgress(userId, updatedProgress);
      
      console.log('💾 Purchase processed and saved to Firestore');

      return { 
        success: true, 
        message: purchaseType === 'all' 
          ? 'All ICU procedures unlocked successfully!' 
          : `Procedure ${procedureId} unlocked successfully!` 
      };
    } catch (error) {
      console.error('❌ Error processing purchase:', error);
      return { success: false, message: 'Purchase processing failed. Please try again.' };
    }
  }

  /**
   * Get unlock cost for a procedure
   */
  getUnlockCost(procedureId: number): number {
    return 29; // ₹29 for any individual procedure
  }

  /**
   * Get all-unlock cost
   */
  getAllUnlockCost(): number {
    return 199; // ₹199 for all procedures
  }

  /**
   * Get procedure unlock status summary
   */
  async getProcedureUnlockSummary(userId: string): Promise<{
    totalProcedures: number;
    unlockedCount: number;
    completedCount: number;
    hasAllAccess: boolean;
    nextUnlockCost: number | null;
    canUnlockAll: boolean;
  }> {
    try {
      const progress = await this.getUserProgress(userId);
      const totalProcedures = 13;
      
      return {
        totalProcedures,
        unlockedCount: progress.hasAllUnlocked ? totalProcedures : progress.unlockedProcedures.length,
        completedCount: progress.completedProcedures.length,
        hasAllAccess: progress.hasAllUnlocked,
        nextUnlockCost: progress.hasAllUnlocked ? null : 29,
        canUnlockAll: !progress.hasAllUnlocked
      };
    } catch (error) {
      console.error('Error getting unlock summary:', error);
      throw error;
    }
  }
}

export const icuProcedureService = ICUProcedureService.getInstance();