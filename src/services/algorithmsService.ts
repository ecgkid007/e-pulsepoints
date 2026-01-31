/**
 * Service for managing 24 Life-Saving Algorithms module system
 * Handles unlock logic, heart system, Firebase sync, and progress tracking
 */

import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  query, 
  where,
  serverTimestamp,
  Timestamp 
} from 'firebase/firestore';
import { db } from '../firebase';
import type {
  AlgorithmModule,
  AlgorithmProgress,
  HeartSystem,
  HeartPurchase,
  UserAlgorithmStats,
  UnlockResult,
  QuizSubmission,
  QuizResult
} from '../types/algorithmTypes';

// Firebase collection for algorithm modules
const ALGORITHMS_COLLECTION = 'algorithmModules';
const HEARTS_COLLECTION = 'algorithmHearts';
const PROGRESS_COLLECTION = 'algorithmProgress';
const STATS_COLLECTION = 'algorithmStats';
const PURCHASES_COLLECTION = 'heartPurchases';

const MAX_HEARTS = 5;
const HEART_REGENERATION_HOURS = 24;
const PASSING_SCORE = 60;
const HEARTS_PURCHASE_PRICE = 49; // ₹49 for 5 hearts

// Cache for algorithm modules to avoid repeated Firebase calls
let modulesCache: AlgorithmModule[] | null = null;
let cacheTimestamp: number | null = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// All modules loaded from Firebase only - no fallback modules

class AlgorithmsService {
  /**
   * Load algorithm modules from Firebase Firestore
   * Includes caching to avoid repeated calls
   */
  private async loadModulesFromFirebase(): Promise<AlgorithmModule[]> {
    try {
      // Check cache first
      const now = Date.now();
      if (modulesCache && cacheTimestamp && (now - cacheTimestamp) < CACHE_DURATION) {
        console.log('📦 Using cached algorithm modules');
        return modulesCache;
      }

      console.log('🔍 Loading algorithm modules from Firebase...');
      console.log('🔥 loadModulesFromFirebase: Fetching from Firebase collection:', ALGORITHMS_COLLECTION);
      const snapshot = await getDocs(collection(db, ALGORITHMS_COLLECTION));
      
      if (snapshot.empty) {
        console.error('❌ No algorithm modules found in Firebase - no fallback available');
        throw new Error('No algorithm modules found in Firebase');
      }

      console.log('🔥 loadModulesFromFirebase: Found', snapshot.size, 'documents in Firebase');
      const modules: AlgorithmModule[] = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        console.log('🔥 loadModulesFromFirebase: Processing document', doc.id, 'with title:', data.title);
        modules.push({
          ...data,
          id: String(data.id || doc.id),
          // Ensure required fields have defaults
          flowchartSteps: data.flowchartSteps || [],
          flashcards: data.flashcards || [],
          quiz: data.quiz || [],
          scenarioSteps: data.scenarioSteps || [],
          passingScore: data.passingScore || PASSING_SCORE,
          unlocked: false, // Will be set based on user progress
          completed: false, // Will be set based on user progress
          score: null // Will be set based on user progress
        } as AlgorithmModule);
      });

      // Sort modules by ID to maintain consistent order
      modules.sort((a, b) => Number(a.id) - Number(b.id));
      console.log('🔥 loadModulesFromFirebase: Sorted modules, first 3:', modules.slice(0, 3).map(m => ({ id: m.id, title: m.title })));

      // Update cache
      modulesCache = modules;
      cacheTimestamp = now;

      console.log(`✅ Loaded ${modules.length} algorithm modules from Firebase`);
      return modules;

    } catch (error) {
      console.error('❌ Error loading modules from Firebase:', error);
      console.error('❌ No fallback available - all modules must come from Firebase');
      throw error; // Re-throw the error to be handled by getAlgorithms
    }
  }

  // getFallbackModules removed - no fallback modules, Firebase only

  /**
   * Clear the modules cache (useful for testing or forced refresh)
   */
  public clearCache(): void {
    modulesCache = null;
    cacheTimestamp = null;
    console.log('🗑️ Algorithm modules cache cleared');
  }

  /**
   * Get cached modules or load from Firebase if not cached
   */
  private async getModulesFromCache(): Promise<AlgorithmModule[]> {
    return await this.loadModulesFromFirebase();
  }

  /**
   * Get all algorithm modules with user's progress
   */
  async getAlgorithms(userId: string): Promise<AlgorithmModule[]> {
    try {
      console.log('🔍 algorithmsService.getAlgorithms: Starting for userId:', userId);
      console.log('🔍 algorithmsService.getAlgorithms: userId type:', typeof userId);
      console.log('🔍 algorithmsService.getAlgorithms: userId === "":', userId === '');
      console.log('🔍 algorithmsService.getAlgorithms: !userId:', !userId);
      
      // Check for guest user BEFORE loading anything from Firebase
      if (!userId || userId === '') {
        console.log('⚠️ GUEST USER DETECTED - No userId provided, returning empty array immediately');
        console.log('⚠️ Guest users must sign in to access algorithms - NO FALLBACK MODULES');
        return []; // Guest users see only sign-in prompt, no preview modules
      }
      
      // Load modules from Firebase (only for authenticated users)
      console.log('🔍 algorithmsService.getAlgorithms: Loading modules for authenticated user:', userId);
      const allModules = await this.loadModulesFromFirebase();
      console.log('🔍 algorithmsService.getAlgorithms: Loaded', allModules.length, 'modules from Firebase');
      
      // UPDATED: Dynamic unlocking based on completion and hearts
      console.log('🔧 UPDATED: Implementing proper unlocking logic with hearts system');

      // Get user's progress and heart system
      const [progressMap, heartSystem] = await Promise.all([
        this.getUserProgressMap(userId),
        this.getHeartSystem(userId)
      ]);
      
      console.log(`📊 Progress map size: ${progressMap.size}`);
      console.log(`💖 Heart system: ${heartSystem.currentHearts}/${MAX_HEARTS} hearts`);
      
      // Merge Firebase module data with user progress and apply unlocking logic
      const result = allModules.map((module, index) => {
        const moduleId = String(module.id);
        const progress = progressMap.get(moduleId);
        
        // Unlocking logic:
        // 1. Module 1 is always unlocked
        // 2. Subsequent modules unlock when previous module is completed with passing score
        // 3. User must have hearts to attempt locked modules
        let unlocked = false;
        
        if (index === 0) {
          // Module 1 is always unlocked
          unlocked = true;
        } else {
          // Check if previous module is completed
          const prevModuleId = String(index); // Previous module ID (index is 0-based, so this gets the previous module)
          const prevProgress = progressMap.get(prevModuleId);
          const prevCompleted = prevProgress?.completed && (prevProgress?.score || 0) >= PASSING_SCORE;
          
          // Module unlocks if: previous completed OR already unlocked
          // Hearts allow access to locked modules but don't permanently unlock them
          unlocked = prevCompleted || (progress?.unlocked ?? false);
        }
        
        console.log(`📋 Module ${index + 1} (${moduleId}): unlocked=${unlocked}, completed=${progress?.completed ?? false}, score=${progress?.score ?? null}`);
        
        return {
          ...module,
          id: moduleId,
          unlocked,
          completed: progress?.completed ?? false,
          score: progress?.score ?? null
        };
      });
      
      console.log('✅ algorithmsService.getAlgorithms: Returning', result.length, 'modules with proper unlocking');
      return result;
    } catch (error) {
      console.error('❌ algorithmsService.getAlgorithms: Error:', error);
      
      // Handle errors - no fallback for anyone
      console.error('❌ algorithmsService.getAlgorithms: Firebase error, no fallback available');
      console.error('❌ Error details:', error);
      
      if (!userId || userId === '') {
        console.log('⚠️ Guest user with Firebase error - returning empty array to show sign-in prompt');
        return []; // Guest users should see sign-in prompt
      }
      
      // For authenticated users, also return empty array - no fallback
      console.log('❌ Authenticated user with Firebase error - returning empty array (no fallback)');
      return [];
    }
  }

  /**
   * Get a specific algorithm module by ID
   */
  async getModuleById(moduleId: string, userId: string): Promise<AlgorithmModule | null> {
    try {
      console.log(`🔍 getModuleById: Looking for module ${moduleId} for user ${userId}`);
      const modules = await this.getAlgorithms(userId);
      console.log(`📦 getModuleById: Got ${modules.length} modules from getAlgorithms`);
      const module = modules.find(m => m.id === moduleId) || null;
      console.log(`📦 getModuleById: Found module:`, module ? `${module.id} - unlocked=${module.unlocked}` : 'null');
      return module;
    } catch (error) {
      console.error(`❌ getModuleById: Error loading module ${moduleId}:`, error);
      return null;
    }
  }

  /**
   * Get user's progress map for all modules
   */
  private async getUserProgressMap(userId: string): Promise<Map<string, AlgorithmProgress>> {
    const progressMap = new Map<string, AlgorithmProgress>();
    
    try {
      console.log('🔍 getUserProgressMap: Querying for userId:', userId);
      const q = query(
        collection(db, PROGRESS_COLLECTION),
        where('userId', '==', userId)
      );
      
      const snapshot = await getDocs(q);
      console.log(`📊 getUserProgressMap: Found ${snapshot.size} documents via query`);
      
      snapshot.forEach(doc => {
        const progress = doc.data() as AlgorithmProgress;
        console.log(`📄 getUserProgressMap: Doc ${doc.id}:`, progress);
        progressMap.set(progress.moduleId, progress);
      });
      
      console.log(`✅ getUserProgressMap: Built map with ${progressMap.size} entries`);
      
      // Fallback: If query returned no results but we expect some modules to be unlocked,
      // try to load progress directly for modules 1-24
      if (progressMap.size === 0 && userId) {
        console.log('⚠️ getUserProgressMap: Query returned 0 results, trying direct document lookup...');
        for (let i = 1; i <= 24; i++) {
          try {
            const docRef = doc(db, PROGRESS_COLLECTION, `${userId}_${i}`);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
              const progress = docSnap.data() as AlgorithmProgress;
              console.log(`📄 getUserProgressMap: Found direct doc for module ${i}:`, progress);
              // Use the moduleId from the document, not the loop index
              progressMap.set(progress.moduleId, progress);
            }
          } catch (err) {
            // Silently skip if document doesn't exist
            console.log(`⚠️ getUserProgressMap: No document found for ${userId}_${i}`);
          }
        }
        console.log(`✅ getUserProgressMap: After direct lookup, map has ${progressMap.size} entries`);
      }
    } catch (error) {
      console.error('❌ getUserProgressMap: Error fetching user progress:', error);
    }
    
    return progressMap;
  }

  /**
   * Check if a user can access a module (either unlocked OR has hearts to use)
   */
  async canAccessModule(moduleId: string, userId: string): Promise<{ canAccess: boolean; reason?: string }> {
    try {
      const modules = await this.getAlgorithms(userId);
      const module = modules.find(m => m.id === moduleId);
      
      if (!module) {
        return { canAccess: false, reason: 'Module not found' };
      }
      
      // If module is unlocked, user can access it
      if (module.unlocked) {
        return { canAccess: true };
      }
      
      // If module is locked, check if user has hearts
      const heartSystem = await this.getHeartSystem(userId);
      if (heartSystem.currentHearts > 0) {
        return { canAccess: true, reason: 'Using hearts for access' };
      }
      
      return { canAccess: false, reason: 'Module locked and no hearts available' };
    } catch (error) {
      console.error('❌ canAccessModule: Error:', error);
      return { canAccess: false, reason: 'Error checking access' };
    }
  }

  /**
   * Get user's heart system status
   */
  async getHeartSystem(userId: string): Promise<HeartSystem> {
    try {
      const heartDoc = doc(db, HEARTS_COLLECTION, userId);
      const snapshot = await getDoc(heartDoc);
      
      if (snapshot.exists()) {
        const data = snapshot.data() as HeartSystem;
        
        // Check if regeneration is due
        const now = new Date();
        const nextRegen = new Date(data.nextRegenerationTime);
        
        if (now >= nextRegen && data.currentHearts < MAX_HEARTS) {
          // Regenerate hearts
          const updatedSystem = await this.regenerateHearts(userId, data);
          return updatedSystem;
        }
        
        return data;
      } else {
        // Initialize heart system for new user
        return await this.initializeHeartSystem(userId);
      }
    } catch (error) {
      console.error('Error getting heart system:', error);
      throw error;
    }
  }

  /**
   * Initialize heart system for new user
   */
  private async initializeHeartSystem(userId: string): Promise<HeartSystem> {
    const now = new Date();
    const nextRegen = new Date(now.getTime() + HEART_REGENERATION_HOURS * 60 * 60 * 1000);
    
    const heartSystem: HeartSystem = {
      userId,
      currentHearts: MAX_HEARTS,
      maxHearts: MAX_HEARTS,
      lastRegenerationTime: now.toISOString(),
      nextRegenerationTime: nextRegen.toISOString(),
      totalHeartsPurchased: 0,
      lastPurchaseDate: null
    };
    
    const heartDoc = doc(db, HEARTS_COLLECTION, userId);
    await setDoc(heartDoc, heartSystem);
    
    return heartSystem;
  }

  /**
   * Regenerate hearts (called automatically when time has passed)
   */
  private async regenerateHearts(userId: string, currentSystem: HeartSystem): Promise<HeartSystem> {
    const now = new Date();
    const nextRegen = new Date(now.getTime() + HEART_REGENERATION_HOURS * 60 * 60 * 1000);
    
    const updatedSystem: HeartSystem = {
      ...currentSystem,
      currentHearts: MAX_HEARTS,
      lastRegenerationTime: now.toISOString(),
      nextRegenerationTime: nextRegen.toISOString()
    };
    
    const heartDoc = doc(db, HEARTS_COLLECTION, userId);
    await updateDoc(heartDoc, {
      currentHearts: MAX_HEARTS,
      lastRegenerationTime: now.toISOString(),
      nextRegenerationTime: nextRegen.toISOString()
    });
    
    return updatedSystem;
  }

  /**
   * Lose a heart (when quiz score < passing score)
   */
  async loseHeart(userId: string): Promise<HeartSystem> {
    try {
      const heartSystem = await this.getHeartSystem(userId);
      
      if (heartSystem.currentHearts > 0) {
        const updatedHearts = heartSystem.currentHearts - 1;
        
        const heartDoc = doc(db, HEARTS_COLLECTION, userId);
        await updateDoc(heartDoc, {
          currentHearts: updatedHearts
        });
        
        return {
          ...heartSystem,
          currentHearts: updatedHearts
        };
      }
      
      return heartSystem;
    } catch (error) {
      console.error('Error losing heart:', error);
      throw error;
    }
  }

  /**
   * Check if user has hearts available
   */
  async hasHeartsAvailable(userId: string): Promise<boolean> {
    const heartSystem = await this.getHeartSystem(userId);
    return heartSystem.currentHearts > 0;
  }

  /**
   * Purchase hearts (₹49 for 5 hearts)
   */
  async purchaseHearts(userId: string, playStoreOrderId?: string): Promise<HeartSystem> {
    try {
      const heartSystem = await this.getHeartSystem(userId);
      const now = new Date();
      
      // Add 5 hearts (can exceed max)
      const newHeartCount = heartSystem.currentHearts + 5;
      
      // Record purchase
      const purchaseId = `purchase_${Date.now()}`;
      const purchase: HeartPurchase = {
        userId,
        purchaseId,
        hearts: 5,
        price: HEARTS_PURCHASE_PRICE,
        currency: 'INR',
        purchaseDate: now.toISOString(),
        playStoreOrderId
      };
      
      // Save purchase record
      const purchaseDoc = doc(db, PURCHASES_COLLECTION, purchaseId);
      await setDoc(purchaseDoc, purchase);
      
      // Update heart system
      const heartDoc = doc(db, HEARTS_COLLECTION, userId);
      await updateDoc(heartDoc, {
        currentHearts: newHeartCount,
        totalHeartsPurchased: heartSystem.totalHeartsPurchased + 5,
        lastPurchaseDate: now.toISOString()
      });
      
      return {
        ...heartSystem,
        currentHearts: newHeartCount,
        totalHeartsPurchased: heartSystem.totalHeartsPurchased + 5,
        lastPurchaseDate: now.toISOString()
      };
    } catch (error) {
      console.error('Error purchasing hearts:', error);
      throw error;
    }
  }

  /**
   * Consume a heart when accessing a locked module
   */
  async consumeHeart(userId: string): Promise<HeartSystem> {
    try {
      const heartSystem = await this.getHeartSystem(userId);
      
      if (heartSystem.currentHearts <= 0) {
        throw new Error('No hearts available to consume');
      }
      
      const newHeartCount = heartSystem.currentHearts - 1;
      const heartDoc = doc(db, HEARTS_COLLECTION, userId);
      
      await updateDoc(heartDoc, {
        currentHearts: newHeartCount
      });
      
      console.log(`💔 Heart consumed for user ${userId}. Hearts: ${newHeartCount}/${heartSystem.maxHearts}`);
      
      return {
        ...heartSystem,
        currentHearts: newHeartCount
      };
    } catch (error) {
      console.error('Error consuming heart:', error);
      throw error;
    }
  }

  /**
   * Submit quiz and update progress
   */
  async submitQuiz(
    moduleId: string,
    userId: string,
    answers: number[]
  ): Promise<QuizResult> {
    try {
      // Get the module from Firebase (with caching)
      const modules = await this.getModulesFromCache();
      const module = modules.find(m => String(m.id) === moduleId);
      if (!module) {
        throw new Error('Module not found');
      }
      
      console.log(`📝 Quiz Submission - Module: ${moduleId}, User: ${userId}`);
      console.log(`📝 Total questions: ${module.quiz.length}`);
      console.log(`📝 User answers:`, answers);
      
      // Use module's passingScore, fallback to default 60
      const passingScore = module.passingScore || PASSING_SCORE;
      console.log(`📝 Passing score required: ${passingScore}%`);
      
      // Check hearts
      const hasHearts = await this.hasHeartsAvailable(userId);
      console.log(`💖 Hearts available: ${hasHearts}`);
      
      // Calculate score
      let correctCount = 0;
      module.quiz.forEach((question, index) => {
        const correctAnswerIndex = question.answerIndex ?? question.correctAnswer;
        const isCorrect = answers[index] === correctAnswerIndex;
        console.log(`Q${index + 1}: User answered ${answers[index]}, Correct: ${correctAnswerIndex}, ${isCorrect ? '✅' : '❌'}`);
        if (isCorrect) {
          correctCount++;
        }
      });
      
      const score = Math.round((correctCount / module.quiz.length) * 100);
      const passed = score >= passingScore;
      
      console.log(`📊 Final Score: ${correctCount}/${module.quiz.length} correct = ${score}%`);
      console.log(`${passed ? '✅' : '❌'} Quiz ${passed ? 'PASSED' : 'FAILED'} (needed ${passingScore}%)`);

      
      // Create submission
      const submission: QuizSubmission = {
        moduleId,
        userId,
        answers,
        score,
        passed,
        heartLost: !passed,
        attemptDate: new Date().toISOString()
      };
      
      // Update progress
      const progressDoc = doc(db, PROGRESS_COLLECTION, `${userId}_${moduleId}`);
      const progressSnapshot = await getDoc(progressDoc);
      
      const currentProgress = progressSnapshot.exists() 
        ? progressSnapshot.data() as AlgorithmProgress
        : null;
      
      // Check if rewards were already awarded
      const shouldAwardRewards = passed && !currentProgress?.rewardsAwarded;
      
      const updatedProgress: AlgorithmProgress = {
        moduleId,
        userId,
        unlocked: true,
        completed: passed || (currentProgress?.completed ?? false),
        score: Math.max(score, currentProgress?.score ?? 0),
        attempts: (currentProgress?.attempts ?? 0) + 1,
        lastAttemptDate: submission.attemptDate,
        completedDate: passed ? submission.attemptDate : (currentProgress?.completedDate ?? null),
        flashcardsViewed: currentProgress?.flashcardsViewed ?? false,
        flowchartViewed: currentProgress?.flowchartViewed ?? false,
        rewardsAwarded: passed ? true : (currentProgress?.rewardsAwarded ?? false) // Set to true if passed
      };
      
      console.log(`💾 Saving progress for Module ${moduleId}:`, updatedProgress);
      await setDoc(progressDoc, updatedProgress);
      console.log(`✅ Progress saved to Firestore: ${PROGRESS_COLLECTION}/${userId}_${moduleId}`);
      
      // Handle hearts
      let heartsRemaining = MAX_HEARTS;
      let heartSystem: HeartSystem | null = null;
      
      if (!passed && hasHearts) {
        heartSystem = await this.loseHeart(userId);
        heartsRemaining = heartSystem.currentHearts;
      } else {
        const currentHearts = await this.getHeartSystem(userId);
        heartsRemaining = currentHearts.currentHearts;
      }
      
      // Unlock next module if passed
      let moduleUnlocked: string | undefined;
      if (passed) {
        console.log('✅ Quiz PASSED! Checking for next module to unlock...');
        const currentIndex = modules.findIndex(m => String(m.id) === moduleId);
        console.log(`📍 Current module index: ${currentIndex}, moduleId: ${moduleId}`);
        
        if (currentIndex >= 0 && currentIndex < modules.length - 1) {
          const nextModule = modules[currentIndex + 1];
          const nextModuleId = String(nextModule.id);
          console.log(`🔓 Unlocking next module: ${nextModuleId} (${nextModule.title})`);
          
          const unlockResult = await this.unlockModule(nextModuleId, userId);
          console.log('🔓 Unlock result:', unlockResult);
          
          moduleUnlocked = nextModuleId;
          console.log(`✨ Module unlocked successfully: ${moduleUnlocked}`);
        } else {
          console.log('⚠️ No next module to unlock (either invalid index or last module)');
        }
      } else {
        console.log('❌ Quiz FAILED - not unlocking next module');
      }
      
      // Notification system removed
      
      // Update stats
      await this.updateUserStats(userId);
      
      // Get current heart system for regeneration info
      const finalHeartSystem = await this.getHeartSystem(userId);
      
      return {
        submission,
        moduleUnlocked,
        heartsRemaining,
        canRetry: heartsRemaining > 0 || passed,
        nextRegenerationTime: heartsRemaining === 0 ? finalHeartSystem.nextRegenerationTime : undefined,
        shouldAwardRewards // Only true for first-time completion
      };
    } catch (error) {
      console.error('Error submitting quiz:', error);
      throw error;
    }
  }

  /**
   * Unlock a module
   */
  async unlockModule(moduleId: string, userId: string): Promise<UnlockResult> {
    try {
      console.log(`🔓 unlockModule() called - moduleId: ${moduleId}, userId: ${userId}`);
      const progressDoc = doc(db, PROGRESS_COLLECTION, `${userId}_${moduleId}`);
      console.log(`📄 Firestore document path: ${PROGRESS_COLLECTION}/${userId}_${moduleId}`);
      const snapshot = await getDoc(progressDoc);
      
      if (snapshot.exists()) {
        const progress = snapshot.data() as AlgorithmProgress;
        if (progress.unlocked) {
          console.log('ℹ️ Module already unlocked');
          return {
            success: true,
            message: 'Module already unlocked',
            moduleId
          };
        }
      }
      
      // Create or update progress to unlock
      const progress: Partial<AlgorithmProgress> = {
        moduleId,
        userId,
        unlocked: true,
        completed: false,
        score: null,
        attempts: 0,
        lastAttemptDate: null,
        completedDate: null,
        flashcardsViewed: false,
        flowchartViewed: false
      };
      
      console.log('💾 Writing progress to Firestore:', progress);
      await setDoc(progressDoc, progress, { merge: true });
      console.log('✅ Firestore write successful!');
      
      return {
        success: true,
        message: 'Module unlocked successfully',
        moduleId
      };
    } catch (error) {
      console.error('Error unlocking module:', error);
      return {
        success: false,
        message: 'Failed to unlock module'
      };
    }
  }

  /**
   * Skip to next module by spending hearts (2 hearts required)
   */
  async skipToNextModule(moduleId: string, userId: string): Promise<{ success: boolean; message: string; nextModuleId?: string; heartsRemaining?: number }> {
    try {
      const HEARTS_REQUIRED = 2;
      
      // Check if user has enough hearts
      const heartSystem = await this.getHeartSystem(userId);
      if (heartSystem.currentHearts < HEARTS_REQUIRED) {
        return {
          success: false,
          message: `You need ${HEARTS_REQUIRED} hearts to skip. You have ${heartSystem.currentHearts} hearts.`
        };
      }
      
      // Get modules from Firebase and find next module
      const modules = await this.getModulesFromCache();
      const currentIndex = modules.findIndex(m => String(m.id) === moduleId);
      if (currentIndex < 0 || currentIndex >= modules.length - 1) {
        return {
          success: false,
          message: 'No next module available'
        };
      }
      
      const nextModule = modules[currentIndex + 1];
      const nextModuleId = String(nextModule.id);
      
      // Deduct hearts
      const heartDoc = doc(db, HEARTS_COLLECTION, userId);
      const newHeartCount = heartSystem.currentHearts - HEARTS_REQUIRED;
      await updateDoc(heartDoc, {
        currentHearts: newHeartCount
      });
      
      // Unlock next module
      await this.unlockModule(nextModuleId, userId);
      
      return {
        success: true,
        message: `Next module unlocked! ${HEARTS_REQUIRED} hearts spent.`,
        nextModuleId,
        heartsRemaining: newHeartCount
      };
    } catch (error) {
      console.error('Error skipping to next module:', error);
      return {
        success: false,
        message: 'Failed to skip to next module'
      };
    }
  }

  /**
   * Mark flashcards as viewed
   */
  async markFlashcardsViewed(moduleId: string, userId: string): Promise<void> {
    try {
      const progressDoc = doc(db, PROGRESS_COLLECTION, `${userId}_${moduleId}`);
      await updateDoc(progressDoc, {
        flashcardsViewed: true
      });
    } catch (error) {
      console.error('Error marking flashcards viewed:', error);
    }
  }

  /**
   * Mark flowchart as viewed
   */
  async markFlowchartViewed(moduleId: string, userId: string): Promise<void> {
    try {
      const progressDoc = doc(db, PROGRESS_COLLECTION, `${userId}_${moduleId}`);
      await updateDoc(progressDoc, {
        flowchartViewed: true
      });
    } catch (error) {
      console.error('Error marking flowchart viewed:', error);
    }
  }

  /**
   * Get user's overall statistics
   */
  async getUserStats(userId: string): Promise<UserAlgorithmStats> {
    try {
      const statsDoc = doc(db, STATS_COLLECTION, userId);
      const snapshot = await getDoc(statsDoc);
      
      if (snapshot.exists()) {
        return snapshot.data() as UserAlgorithmStats;
      } else {
        // Initialize stats
        return await this.initializeUserStats(userId);
      }
    } catch (error) {
      console.error('Error getting user stats:', error);
      throw error;
    }
  }

  /**
   * Initialize user statistics
   */
  private async initializeUserStats(userId: string): Promise<UserAlgorithmStats> {
    const stats: UserAlgorithmStats = {
      userId,
      totalModulesCompleted: 0,
      totalModulesUnlocked: 1, // Module 1 unlocked by default
      averageScore: 0,
      totalQuizAttempts: 0,
      categoriesCompleted: {
        BLS: 0,
        ACLS: 0,
        Airway: 0,
        Pulmonary: 0,
        Procedures: 0,
        Toxicology: 0
      },
      lastActivityDate: null
    };
    
    const statsDoc = doc(db, STATS_COLLECTION, userId);
    await setDoc(statsDoc, stats);
    
    return stats;
  }

  /**
   * Update user statistics (called after quiz submission)
   */
  private async updateUserStats(userId: string): Promise<void> {
    try {
      const progressMap = await this.getUserProgressMap(userId);
      const modules = await this.getModulesFromCache();
      
      let totalCompleted = 0;
      let totalUnlocked = 0;
      let totalScore = 0;
      let scoredModules = 0;
      let totalAttempts = 0;
      
      const categoriesCompleted = {
        BLS: 0,
        ACLS: 0,
        Airway: 0,
        Pulmonary: 0,
        Procedures: 0,
        Toxicology: 0
      };
      
      modules.forEach(module => {
        const moduleId = String(module.id);
        const progress = progressMap.get(moduleId);
        
        if (progress?.unlocked) totalUnlocked++;
        if (progress?.completed) {
          totalCompleted++;
          categoriesCompleted[module.category]++;
        }
        if (progress?.score !== null && progress?.score !== undefined) {
          totalScore += progress.score;
          scoredModules++;
        }
        if (progress?.attempts) {
          totalAttempts += progress.attempts;
        }
      });
      
      const averageScore = scoredModules > 0 ? Math.round(totalScore / scoredModules) : 0;
      
      const stats: UserAlgorithmStats = {
        userId,
        totalModulesCompleted: totalCompleted,
        totalModulesUnlocked: totalUnlocked,
        averageScore,
        totalQuizAttempts: totalAttempts,
        categoriesCompleted,
        lastActivityDate: new Date().toISOString()
      };
      
      const statsDoc = doc(db, STATS_COLLECTION, userId);
      await setDoc(statsDoc, stats);
    } catch (error) {
      console.error('Error updating user stats:', error);
    }
  }

  /**
   * Debug method to validate all algorithm modules
   */
  async validateAllModules(): Promise<{ valid: boolean; issues: string[] }> {
    const issues: string[] = [];
    
    console.log('🔍 Validating all algorithm modules...');
    
    try {
      // Get modules from Firebase (with caching)
      const modules = await this.getModulesFromCache();
      
      // Check if all 24 modules are loaded
      if (modules.length !== 24) {
        issues.push(`Expected 24 modules, found ${modules.length}`);
      }
      
      // Validate each module
      modules.forEach((module, index) => {
        const expectedId = index + 1;
        
        // Check ID
        if (Number(module.id) !== expectedId) {
          issues.push(`Module ${index}: ID mismatch (expected ${expectedId}, got ${module.id})`);
        }
      
        // Check required fields
        if (!module.title) issues.push(`Module ${module.id}: Missing title`);
        if (!module.category) issues.push(`Module ${module.id}: Missing category`);
        if (!module.description) issues.push(`Module ${module.id}: Missing description`);
        if (!module.youtubeLink) issues.push(`Module ${module.id}: Missing youtubeLink`);
        if (!module.flowchartId) issues.push(`Module ${module.id}: Missing flowchartId`);
        
        // Check arrays
        if (!Array.isArray(module.flowchartSteps)) {
          issues.push(`Module ${module.id}: flowchartSteps is not an array`);
        }
        if (!Array.isArray(module.quiz)) {
          issues.push(`Module ${module.id}: quiz is not an array`);
        } else if (module.quiz.length === 0) {
          issues.push(`Module ${module.id}: quiz array is empty`);
        }
        if (!Array.isArray(module.flashcards)) {
          issues.push(`Module ${module.id}: flashcards is not an array`);
        }
        
        // Check passingScore
        if (!module.passingScore || module.passingScore < 0 || module.passingScore > 100) {
          issues.push(`Module ${module.id}: Invalid passingScore (${module.passingScore})`);
        }
      });
    
    const valid = issues.length === 0;
    
    console.log(`📊 Module validation complete: ${valid ? '✅ All valid' : `❌ ${issues.length} issues found`}`);
    if (issues.length > 0) {
      console.log('🚨 Issues found:', issues);
    }
    
    return { valid, issues };
    
    } catch (error) {
      console.error('❌ Error validating modules:', error);
      issues.push(`Validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return { valid: false, issues };
    }
  }
}

export const algorithmsService = new AlgorithmsService();
