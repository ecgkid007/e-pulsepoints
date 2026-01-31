import { useState, useEffect, useCallback } from 'react';
import { User, DailyTask, GameState, RANK_THRESHOLDS } from '@/types/game';
import { toast } from '@/components/ui/use-toast';
// Firestore tasks service
import { fetchAllActiveTasks, selectDailyTasks, updateTaskUsage, FirestoreTask } from '@/services/firestore-tasks';
import { checkAchievements } from '@/services/achievements'; // ❌ Removed: updateUserActivity (archived)
import { auth, db, getUserData, createUserIfNotExists, updateUserStreak } from "@/firebase";
import { doc, setDoc, getDoc, onSnapshot, collection, query, where, updateDoc } from "firebase/firestore";
import { useRewardSound } from './useRewardSound';
import { UserService } from '@/services/userService';
import { useRewardStore } from '@/stores/rewardStore';

// Curated daily tasks with verified Firebase URLs
import curatedDailyTasks from '@/data/curated-daily-tasks.json';

// Valid task types and difficulties
const validTaskTypes = ['quiz', 'flashcard', 'case', 'rhythm', 'lead-match', 'video', 'community'] as const;
type ValidTaskType = typeof validTaskTypes[number];

const validDifficulties = ['easy', 'medium', 'hard'] as const;
type ValidDifficulty = typeof validDifficulties[number];

const isValidTaskType = (type: string): type is ValidTaskType => {
  return validTaskTypes.includes(type as ValidTaskType);
};

const isValidDifficulty = (difficulty: string): difficulty is ValidDifficulty => {
  return validDifficulties.includes(difficulty as ValidDifficulty);
};

// Return type for useGameState hook
export interface UseGameStateReturn {
  gameState: GameState;
  login: (username: string, email?: string) => Promise<void>;
  logout: () => Promise<void>;
  skipLogin: () => void;
  completeTask: (taskId: string, isCorrect: boolean) => Promise<void>;
  refreshUserStatsImmediately: () => Promise<void>;
  refreshDailyTasks: () => Promise<void>;
  updateUserOnboardingData: (data: any) => Promise<void>;
  loadLearningProgress: () => Promise<void>;
  completeLearningLesson: (moduleId: string, lessonId: string, score: number, timeSpent: number, perfect?: boolean) => Promise<void>;
  completeLesson: (lessonId: string, moduleId: string, score: number, timeSpent: number, isFirstAttempt: boolean) => Promise<void>;
  checkAndUnlockNextLesson: (moduleId: string, lessonId: string) => Promise<void>;
  refreshModuleProgress: (moduleId: string) => Promise<void>;
  updateLearningProgressInState: (moduleId: string, progressData: any) => void;
  loseHeart: () => Promise<void>;
  showHeartShop: () => void;
  hideHeartShop: () => void;
  handleHeartPurchaseSuccess: (heartsReceived: number) => Promise<void>;
  showHeartRestoredPopup: boolean;
  hideHeartRestoredPopup: () => void;
  addXP: (amount: number, source?: string, moduleId?: number) => Promise<void>;
  addGems: (amount: number, source?: string) => Promise<void>;
  spendGems: (amount: number, reason?: string) => Promise<boolean>;
  addHearts: (amount: number, reason?: string) => Promise<void>;
  addPulsePoints: (amount: number, source?: string) => Promise<void>;
  handleShopPurchase: (itemId: string, currency: string, cost: number, reward: any) => Promise<void>;
  usePulsepoint: () => Promise<void>;
  useECGCredit: (analysisRecord: any) => Promise<{ success: boolean; remainingCredits: number }>;
  purchaseECGCredits: (creditsToAdd: number, cost: number) => Promise<{ success: boolean; newCredits: number }>;
  initializeECGCredits: () => Promise<void>;
}

const getRankFromXP = (xp: number): User['rank'] => {
  // Find the highest rank the user qualifies for
  for (let i = RANK_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= RANK_THRESHOLDS[i].xpRequired) {
      return RANK_THRESHOLDS[i].rank;
    }
  }
  return 'E-Pulsepoints Intern'; // Default to the lowest rank
};

/**
 * Select random daily tasks from curated collection
 * Uses date as seed for consistent daily selection
 */
const selectCuratedDailyTasks = (count: number = 5): any[] => {
  const today = new Date().toISOString().split('T')[0];
  const seed = today.split('-').reduce((acc, val) => acc + parseInt(val), 0);
  
  const shuffled = [...curatedDailyTasks].sort((a, b) => {
    const hashA = (seed + a.id.charCodeAt(0)) % 100;
    const hashB = (seed + b.id.charCodeAt(0)) % 100;
    return hashA - hashB;
  });
  
  return shuffled.slice(0, count);
};

export const useGameState = (): UseGameStateReturn => {
  // Initialize all state variables first to maintain consistent hook order
  const [gameState, setGameState] = useState<GameState>({
    user: null,
    dailyTasks: [],
    completedTasks: 0,
    todayDate: new Date().toDateString(),
    isAuthenticated: false,
    isGuestUser: false,
    learningProgress: {},
    currentLearningModule: undefined,
    currentLearningLesson: undefined,
    showHeartShop: false,
  });
  
  const [lastRefreshTime, setLastRefreshTime] = useState<number>(Date.now());
  const [showHeartRestoredPopup, setShowHeartRestoredPopup] = useState<boolean>(false);
  const [lastHeartRegenCheck, setLastHeartRegenCheck] = useState<string | null>(null);
  
  // Custom hooks after all useState calls
  const { playRewardSound } = useRewardSound();

  // Listen for reviewer access granted event
  useEffect(() => {
    const handleReviewerAccess = (event: CustomEvent) => {
      console.log('🏆 Reviewer access detected in useGameState:', event.detail);
      
      // Apply reviewer premium features immediately
      setGameState(prevState => ({
        ...prevState,
        user: prevState.user ? {
          ...prevState.user,
          hearts: 5, // Start with 5 hearts (no auto-regen)
          gems: 99999, // Unlimited gems
          pulsepoints: 99999, // Unlimited pulsepoints
          xp: 999999, // Unlimited XP
          streak: 999,
          consultationCredits: 999,
          ecgCredits: 999,
          paidAnalysisCount: 999,
          freeAnalysisCount: 999,
          totalPoints: 999999,
          currentStreak: 999,
          longestStreak: 999,
          modulesCompleted: 999,
          lessonsPerfected: 999,
          achievements: ['ALL'],
          badges: [{ id: 'reviewer', name: 'Reviewer', description: 'Play Store Reviewer', icon: '⭐', rarity: 'legendary' }],
          // Add reviewer flags for premium feature detection
          isReviewer: true,
          hasUnlimitedAccess: true,
          premiumFeatures: {
            unlimitedHearts: true,
            unlimitedPulsepoints: true,
            premiumContent: true,
            ecgAnalysis: true
          }
        } : null
      }));
      
      // Show notification about reviewer access
      toast({
        title: '🏆 Reviewer Access Granted',
        description: 'All premium features have been unlocked for testing.',
        duration: 5000,
      });
      
      console.log('✅ Reviewer premium access applied to game state');
    };

    window.addEventListener('reviewerAccessGranted', handleReviewerAccess as EventListener);
    
    return () => {
      window.removeEventListener('reviewerAccessGranted', handleReviewerAccess as EventListener);
    };
  }, []);

  // Check for reviewer status on user authentication
  useEffect(() => {
    if (gameState.user?.email === 'epulsepoints@gmail.com') {
      console.log('🏆 Reviewer email detected in game state - applying premium access');
      
      // Trigger reviewer access for existing reviewer account
      const reviewerEvent = new CustomEvent('reviewerAccessGranted', {
        detail: {
          unlimitedHearts: true,
          unlimitedPulsepoints: true,
          premiumContent: true,
          ecgAnalysis: true,
          timestamp: Date.now()
        }
      });
      
      window.dispatchEvent(reviewerEvent);
    }
  }, [gameState.user?.email]);

  // Fetch daily tasks from Firestore with video prioritization
  const fetchDailyTasksFromFirestore = useCallback(async (): Promise<DailyTask[]> => {
    try {
      console.log('🔄 Fetching daily tasks from Firestore...');
      
      // Use curated daily tasks with verified Firebase URLs
      console.log('✨ Using curated daily tasks with verified Firebase URLs');
      
      const selectedTasks = selectCuratedDailyTasks(5);
      
      console.log(`🎯 Selected ${selectedTasks.length} curated tasks for today`);

      // Convert curated tasks to DailyTask format
      const processedTasks: DailyTask[] = selectedTasks.map((task: any) => ({
        id: task.id,
        type: task.taskType,
        title: `${task.taskType.charAt(0).toUpperCase() + task.taskType.slice(1)} Task`,
        question: task.question,
        options: [task.optionA, task.optionB, task.optionC, task.optionD].filter(Boolean),
        correctAnswer: parseInt(task.correctAnswer, 10),
        points: task.xp,
        difficulty: task.difficulty,
        imageUrl: task.imageUrl, // ✅ Already has Firebase URL
        explanation: task.explanation,
        completed: false,
        earnedPoints: 0,
        gems: task.gems,
      }));

      console.log('✅ Processed tasks:', processedTasks.length);
      console.log('📊 Task breakdown:', {
        total: processedTasks.length,
        byType: processedTasks.reduce((acc, task) => {
          acc[task.type] = (acc[task.type] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        byDifficulty: processedTasks.reduce((acc, task) => {
          acc[task.difficulty] = (acc[task.difficulty] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      });

      return processedTasks;
      
    } catch (error: any) {
      console.error('💥 Failed to fetch daily tasks:', error);
      toast({
        title: 'Error fetching tasks',
        description: error.message || 'Failed to load tasks from Firestore',
        variant: 'destructive',
      });
      return [];
    }
  }, []);

  const login = useCallback(async (username: string, email?: string) => {
    console.log('🔐 Logging in user:', username);
    
    const userEmail = email || `${username}@example.com`;
    
    // Check if this is a guest login
    const isGuestUser = username.startsWith('GuestUser');
    
    // Store guest mode status in localStorage for persistence
    if (isGuestUser) {
      localStorage.setItem('ecg-guest-mode', 'true');
      console.log('👤 Setting guest mode in localStorage');
    } else {
      // Make sure to remove guest mode flag if logging in as a real user
      localStorage.removeItem('ecg-guest-mode');
    }
    
    // Get or create a consistent guest ID
    let guestId = localStorage.getItem('ecg-guest-id');
    if (!guestId && isGuestUser) {
      guestId = `guest-${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
      localStorage.setItem('ecg-guest-id', guestId);
    }
    
    // Try to load existing user data from Firebase first
    let user: User = {
      id: isGuestUser ? (guestId || `guest-${Date.now()}`) : 'mock-user-123',
      username,
      email: userEmail,
      xp: 0,
      gems: 50, // Give guest users some starting gems
      hearts: 5, // Start with full hearts
      heartsLastRestored: new Date().toISOString(),
      pulsepoints: 0, // Premium currency
      streak: 0,
      streakCount: 0,
      totalPoints: 0,
      lastLoginDate: new Date().toDateString(),
      rank: 'E-Pulsepoints Intern'
    };

    // Only load from Firebase if not a guest user
    if (auth.currentUser && !isGuestUser) {
      const userId = auth.currentUser.uid;
      user.id = userId;
      
      try {
        const userRef = doc(db, "users", userId);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const userData = userSnap.data();
          console.log('📊 Loading existing user data:', userData);
          
          // Merge existing data with defaults
          user = {
            ...user,
            xp: userData.xp || 0,
            gems: userData.gems || 0,
            streak: userData.streak || 0,
            streakCount: userData.streakCount || 0,
            totalPoints: userData.totalPoints || 0,
            rank: userData.rank || 'ECGKid Intern',
            totalTasksCompleted: userData.totalTasksCompleted || 0,
            videosWatched: userData.videosWatched || 0,
            quizzesCompleted: userData.quizzesCompleted || 0,
            flashcardsStudied: userData.flashcardsStudied || 0,
            currentStreak: userData.currentStreak || 0,
            longestStreak: userData.longestStreak || 0,
            joinDate: userData.joinDate || userData.createdAt || new Date().toISOString(),
            // Extended profile fields
            bio: userData.bio || '',
            location: userData.location || '',
            profession: userData.profession || '',
            specialization: userData.specialization || '',
            phone: userData.phone || '',
            yearsOfExperience: userData.yearsOfExperience || '',
            institution: userData.institution || '',
            goals: userData.goals || '',
            avatar: userData.avatar || '',
            // Learning progress fields
            totalLearningTime: userData.totalLearningTime || 0,
            learningStreak: userData.learningStreak || 0,
            lessonsPerfected: userData.lessonsPerfected || 0,
            modulesCompleted: userData.modulesCompleted || 0,
            hearts: userData.hearts ?? 5,
            pulsepoints: userData.pulsepoints !== undefined ? userData.pulsepoints : 1, // Default to 1 PP for users without field
            consultationCredits: userData.consultationCredits || 0,
            learningLevel: userData.learningLevel || 1,
            // New onboarding professional data
            professionCategory: userData.professionCategory,
            professionRole: userData.professionRole,
            experienceLevel: userData.experienceLevel,
            onboardingAssessmentScore: userData.onboardingAssessmentScore,
            recommendedModule: userData.recommendedModule,
            learningGoals: userData.learningGoals,
            dailyGoal: userData.dailyGoal,
            studySchedule: userData.studySchedule,
            onboardingCompleted: userData.onboardingCompleted || false,
            onboardingCompletedDate: userData.onboardingCompletedDate
          };
          console.log('✅ User data loaded from Firebase');
          console.log('💎 PulsePoints loaded:', user.pulsepoints);
        } else {
          // Create new user document if doesn't exist
          await setDoc(userRef, {
            username,
            email: userEmail,
            xp: user.xp,
            gems: user.gems,
            pulsepoints: 1, // Always 1 PulsePoint on first signup
            streak: user.streak,
            streakCount: user.streakCount,
            totalPoints: user.totalPoints,
            lastLoginDate: new Date().toDateString(),
            rank: user.rank,
            totalTasksCompleted: 0,
            videosWatched: 0,
            quizzesCompleted: 0,
            flashcardsStudied: 0,
            currentStreak: 0,
            longestStreak: 0,
            joinDate: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            // Learning progress fields
            totalLearningTime: 0,
            learningStreak: 0,
            lessonsPerfected: 0,
            modulesCompleted: 0,
            hearts: 5,
            learningLevel: 1
          });
          console.log('✅ New user created in Firebase');
        }
        
        // Update last login date and ensure pulsepoints field exists
        const updates: any = {
          lastLoginDate: new Date().toDateString(),
          username,
          email: userEmail
        };
        
        // Backfill pulsepoints if missing (for users created before this field existed)
        if (userSnap.exists()) {
          const userData = userSnap.data();
          if (userData.pulsepoints === undefined || userData.pulsepoints === null) {
            updates.pulsepoints = 1;
            user.pulsepoints = 1; // Update local user object too
            console.log('💎 Backfilled missing pulsepoints field with value: 1');
          }
        }
        
        await setDoc(userRef, updates, { merge: true });

        // Check if this is the reviewer account and grant unlimited currencies
        if (userEmail === 'epulsepoints@gmail.com' && user?.id) {
          console.log('🏆 Reviewer account detected - granting unlimited currencies');
          try {
            await UserService.grantReviewerCurrencies(user.id);
            console.log('✅ Reviewer currencies granted and stored in Firebase');
          } catch (error) {
            console.error('❌ Failed to grant reviewer currencies:', error);
          }
        } else if (userEmail === 'epulsepoints@gmail.com') {
          console.warn('⚠️ Reviewer account detected but no userId available yet');
        }

      } catch (error) {
        console.error('❌ Failed to load/save user data:', error);
      }
    }

    const fetchedTasks = await fetchDailyTasksFromFirestore();

    // Load today's completed tasks from Firebase only for authenticated users
    if (auth.currentUser && !isGuestUser) {
      try {
        const userProgressRef = doc(db, "userProgress", auth.currentUser.uid);
        const progressSnap = await getDoc(userProgressRef);
        
        if (progressSnap.exists()) {
          const progressData = progressSnap.data();
          const completedTasksFromFirestore = progressData.completedTasks || {};
          
          // Update fetched tasks with completion status
          const updatedTasks = fetchedTasks.map(task => {
            if (completedTasksFromFirestore[task.id]) {
              return {
                ...task,
                completed: true,
                earnedPoints: task.points
              };
            }
            return task;
          });
          
          const completedCount = updatedTasks.filter(t => t.completed).length;
          
          console.log('💎 Setting user in gameState with pulsepoints:', user.pulsepoints);
          console.log('🔍 DEBUG - Full user object being set:', {
            id: user.id,
            email: user.email,
            pulsepoints: user.pulsepoints,
            gems: user.gems,
            hearts: user.hearts,
            xp: user.xp
          });
          
          setGameState(prev => ({
            ...prev,
            user,
            isAuthenticated: true,
            isGuestUser,
            dailyTasks: updatedTasks,
            completedTasks: completedCount,
            todayDate: new Date().toDateString(),
          }));
          
          console.log(`✅ Loaded ${completedCount} completed tasks from Firebase`);

          // Login notifications disabled - pulsepoints debugging
          console.log('🎯 Login complete - notifications skipped for debugging');

          return;
        }
      } catch (error) {
        console.error('❌ Failed to load completed tasks:', error);
      }
    }

    setGameState(prev => ({
      ...prev,
      user,
      isAuthenticated: true,
      isGuestUser,
      dailyTasks: fetchedTasks,
      completedTasks: 0,
      todayDate: new Date().toDateString(),
    }));

    // Login notifications disabled - pulsepoints debugging
    console.log('🎯 Login complete - notifications skipped for debugging');
  }, [fetchDailyTasksFromFirestore]);

  const skipLogin = useCallback(async () => {
    const guestName = `GuestUser${Math.floor(Math.random() * 1000)}`;
    console.log('👤 Creating guest user:', guestName);
    
    try {
      // Let's store guest mode setting first, before the login call
      localStorage.setItem('ecg-guest-mode', 'true');
      
      // Generate consistent guest ID to use across sessions
      let guestId = localStorage.getItem('ecg-guest-id');
      if (!guestId) {
        guestId = `guest-${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
        localStorage.setItem('ecg-guest-id', guestId);
      }
      
      // Pre-load tasks before login to ensure we have content ready
      console.log('🔄 Pre-loading tasks for guest mode...');
      const tasks = await fetchAllActiveTasks(true);
      console.log(`✅ Pre-loaded ${tasks.length} tasks for guest mode`);
      
      // Then login as guest
      login(guestName);
    } catch (error) {
      console.error('❌ Error in guest login:', error);
      // Fallback to regular login
      login(guestName);
    }
  }, [login, fetchAllActiveTasks]);

  // Add this function to calculate and update streaks
  const updateUserStreaks = useCallback(async (userId: string) => {
    try {
      const userRef = doc(db, "users", userId);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        const userData = userSnap.data();
        const today = new Date().toDateString();
        const lastCompletion = userData.lastCompletionDate;
        
        let newStreak = 1;
        const currentStreak = userData.currentStreak || 0;
        let streakBroken = false;
        
        if (lastCompletion) {
          const lastDate = new Date(lastCompletion);
          const todayDate = new Date(today);
          const daysDiff = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
          
          if (daysDiff === 1) {
            // Consecutive day
            newStreak = currentStreak + 1;
          } else if (daysDiff === 0) {
            // Same day
            newStreak = currentStreak;
          } else {
            // Streak broken
            if (currentStreak > 0) {
              streakBroken = true;
            }
            newStreak = 1;
          }
        }
        
        // Update streak data
        await setDoc(userRef, {
          currentStreak: newStreak,
          longestStreak: Math.max(userData.longestStreak || 0, newStreak),
          lastCompletionDate: today,
          streakCount: newStreak, // Keep for compatibility
          pulsepoints: userData.pulsepoints || 0
        }, { merge: true });

        // Create streak notifications with throttling
        try {
          if (streakBroken && currentStreak > 1) {
            // Only send streak broken notification once per day
            const streakBrokenKey = `streak-broken-${today}`;
            const lastStreakBrokenNotification = localStorage.getItem(streakBrokenKey);
            
            if (!lastStreakBrokenNotification) {
              localStorage.setItem(streakBrokenKey, 'sent');
            }
          } else if (newStreak > currentStreak && newStreak > 1) {
            // Celebrate streak milestones - only once per milestone
            if (newStreak % 7 === 0 || newStreak === 3 || newStreak === 5) {
              const milestoneKey = `streak-milestone-${newStreak}-${today}`;
              const lastMilestoneNotification = localStorage.getItem(milestoneKey);
              
              if (!lastMilestoneNotification) {
                localStorage.setItem(milestoneKey, 'sent');
              }
            }
          }
        } catch (notificationError) {
          console.error('Failed to create streak notification:', notificationError);
        }
        
        // Update local state
        setGameState(prev => ({
          ...prev,
          user: prev.user ? {
            ...prev.user,
            currentStreak: newStreak,
            longestStreak: Math.max(userData.longestStreak || 0, newStreak),
            streakCount: newStreak,
            lastCompletionDate: today
          } : null
        }));
        
        console.log('✅ Streak updated:', newStreak);
      }
    } catch (error) {
      console.error('❌ Failed to update streaks:', error);
    }
  }, []);

  // Update completeTask function to track detailed stats
  const completeTask = useCallback(async (taskId: string, isCorrect: boolean) => {
    console.log('📝 Completing task:', taskId, 'correct:', isCorrect);
    
    let updatedUser: User | null = null;
    
    setGameState(prev => {
      const task = prev.dailyTasks.find(t => t.id === taskId);
      if (!task || task.completed) {
        console.warn('⚠️ Task not found or already completed:', taskId);
        return prev;
      }

      // Calculate rewards
      const points = task.type === 'video' ? task.points : (isCorrect ? task.points : Math.floor(task.points / 2));
      const gemsEarned = task.type === 'video' ? (task.gems || 1) : (isCorrect ? 1 : 0);

      const updatedTasks = prev.dailyTasks.map(t =>
        t.id === taskId ? { ...t, completed: true, earnedPoints: points } : t
      );

      const newCompletedTasks = updatedTasks.filter(t => t.completed).length;
      let bonusXP = 0;
      if (newCompletedTasks === updatedTasks.length && updatedTasks.length > 0) {
        bonusXP = 50;
        console.log('🎉 All tasks completed! Bonus XP awarded:', bonusXP);
      }

      // Update user stats
      updatedUser = prev.user ? {
        ...prev.user,
        xp: prev.user.xp + points + bonusXP,
        gems: prev.user.gems + gemsEarned,
        totalTasksCompleted: (prev.user.totalTasksCompleted || 0) + 1,
        videosWatched: task.type === 'video' ? (prev.user.videosWatched || 0) + 1 : (prev.user.videosWatched || 0),
        quizzesCompleted: task.type === 'quiz' ? (prev.user.quizzesCompleted || 0) + 1 : (prev.user.quizzesCompleted || 0),
        flashcardsStudied: task.type === 'flashcard' ? (prev.user.flashcardsStudied || 0) + 1 : (prev.user.flashcardsStudied || 0),
      } : null;

      if (updatedUser) {
        updatedUser.rank = getRankFromXP(updatedUser.xp);
      }

      return {
        ...prev,
        dailyTasks: updatedTasks,
        completedTasks: newCompletedTasks,
        user: updatedUser
      };
    });
    
    // Save to Firebase with detailed stats (only for authenticated users, not guests)
    if (auth.currentUser && updatedUser && !gameState.isGuestUser) {
      const userId = auth.currentUser.uid;
      
      try {
        // Update user profile with detailed stats
        const userRef = doc(db, "users", userId);
        await setDoc(userRef, {
          xp: updatedUser.xp,
          gems: updatedUser.gems,
          pulsepoints: updatedUser.pulsepoints || 0,
          rank: updatedUser.rank,
          totalTasksCompleted: updatedUser.totalTasksCompleted,
          videosWatched: updatedUser.videosWatched,
          quizzesCompleted: updatedUser.quizzesCompleted,
          flashcardsStudied: updatedUser.flashcardsStudied,
          lastLoginDate: new Date().toISOString(),
          lastUpdated: new Date().toISOString()
        }, { merge: true });

        // Update user progress
        const userProgressRef = doc(db, "userProgress", userId);
        let prevCompletedTasks = {};
        const snap = await getDoc(userProgressRef);
        if (snap.exists()) {
          const progress = snap.data();
          prevCompletedTasks = progress.completedTasks || {};
        }

        await setDoc(userProgressRef, {
          completedTasks: {
            ...prevCompletedTasks,
            [taskId]: {
              completed: true,
              isCorrect,
              completedAt: new Date().toISOString(),
              taskType: gameState.dailyTasks.find(t => t.id === taskId)?.type,
            },
          },
          lastUpdated: new Date().toISOString(),
        }, { merge: true });

        // Check if all daily tasks completed and update streaks
        const allTasksCompleted = gameState.dailyTasks.every((task) => {
          if (task.id === taskId) return true;
          return task.completed;
        });

        if (allTasksCompleted) {
          await updateUserStreaks(userId);
        }

        // Check and update achievements
        try {
          const task = gameState.dailyTasks.find(t => t.id === taskId);
          const taskType = task?.type;
          
          // ❌ ARCHIVED: userActivity tracking removed (moved to Cloudflare)
          // const mappedType = taskType === 'case' || taskType === 'rhythm' || taskType === 'lead-match' ? 'quiz' : 
          //                   taskType === 'community' ? 'task' : taskType || 'task';
          // await updateUserActivity(userId, {
          //   type: mappedType as 'quiz' | 'flashcard' | 'video' | 'task',
          //   taskId,
          //   points: task?.points || 0,
          //   correct: isCorrect
          // });
          
          await checkAchievements(userId, updatedUser);
          console.log('✅ Achievements checked and updated');
        } catch (error) {
          console.error('❌ Failed to check/update achievements:', error);
        }

        // Create progress notifications for milestones
        try {
          if (updatedUser) {
            const totalCompleted = updatedUser.totalTasksCompleted || 0;
            const currentXP = updatedUser.xp || 0;
            
            // 🎯 DUOLINGO-STYLE: Daily task progress encouragement (already throttled in service)
            const currentDailyTasks = gameState.dailyTasks.filter(t => t.completed).length + 1; // +1 for the just completed task
            const dailyTasksRemaining = 5 - currentDailyTasks;
            
            if (dailyTasksRemaining > 0 && currentDailyTasks > 0) {
            }
            
            // All daily tasks completed - send notification only once per day
            if (allTasksCompleted) {
              const dailyCompleteKey = `daily-complete-${new Date().toDateString()}`;
              const lastDailyCompleteNotification = localStorage.getItem(dailyCompleteKey);
              
              if (!lastDailyCompleteNotification) {
                localStorage.setItem(dailyCompleteKey, 'sent');
                
                // Also send new events unlocked notification (already throttled in service)
              }
            }
          }
        } catch (notificationError) {
          console.error('Failed to create progress notification:', notificationError);
        }

        console.log('✅ Progress and stats saved to Firebase');
      } catch (error) {
        console.error('❌ Failed to save progress:', error);
      }
    }
  }, [gameState.dailyTasks, updateUserStreaks]);

  const loadUserProfile = useCallback(async (userId: string) => {
    try {
      const userRef = doc(db, "users", userId);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        const userData = userSnap.data();
        
        setGameState(prev => ({
          ...prev,
          user: prev.user ? {
            ...prev.user,
            totalTasksCompleted: userData.totalTasksCompleted || 0,
            videosWatched: userData.videosWatched || 0,
            quizzesCompleted: userData.quizzesCompleted || 0,
            flashcardsStudied: userData.flashcardsStudied || 0,
            currentStreak: userData.currentStreak || 0,
            longestStreak: userData.longestStreak || 0,
            joinDate: userData.joinDate || userData.createdAt || new Date().toISOString(),
            achievements: userData.achievements || [],
            claimedRewards: userData.claimedRewards || [],
          } : null
        }));
        
        console.log('✅ User profile loaded from Firebase');
      }
    } catch (error) {
      console.error('❌ Failed to load user profile:', error);
    }
  }, []);

  // Call loadUserProfile after authentication
  useEffect(() => {
    if (auth.currentUser && gameState.isAuthenticated) {
      loadUserProfile(auth.currentUser.uid);
    }
  }, [auth.currentUser, gameState.isAuthenticated, loadUserProfile]);

  // Initialize authentication state with enhanced guest mode support
  useEffect(() => {
    // First check if we have a guest mode preference stored
    const storedGuestMode = localStorage.getItem('ecg-guest-mode') === 'true';
    
    if (storedGuestMode) {
      console.log('👤 Restoring previous guest session');
      // We're in guest mode, create a guest user automatically
      const guestName = `GuestUser${Math.floor(Math.random() * 1000)}`;
      login(guestName);
      return () => {}; // No cleanup needed for guest mode
    }
    
    // Standard Firebase authentication flow for normal users
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        console.log('🔐 User authenticated:', user.uid);
        
        // Clear any guest mode flags when logging in as a real user
        localStorage.removeItem('ecg-guest-mode');
        localStorage.removeItem('ecg-guest-id');
        
        // Grant default badge to new authenticated users
        try {
          const { grantDefaultBadge } = await import('@/services/badgeService');
          await grantDefaultBadge(user.uid);
          console.log('✅ Default badge check completed for user:', user.uid);
        } catch (error) {
          console.error('Error granting default badge:', error);
        }
        
        // Auto-login if user is authenticated but game state isn't set
        if (!gameState.isAuthenticated) {
          const userRef = doc(db, "users", user.uid);
          const userSnap = await getDoc(userRef);
          
          if (userSnap.exists()) {
            const userData = userSnap.data();
            console.log('🔄 Auto-logging in existing user');
            await login(userData.username || 'User', userData.email);
          }
        }
      } else {
        console.log('🔓 No authenticated user');
        // Clear game state when user logs out
        if (gameState.isAuthenticated) {
          console.log('🔄 Clearing game state on logout');
          setGameState(prev => ({
            ...prev,
            isAuthenticated: false,
            user: null,
            isGuestUser: false,
            dailyTasks: [],
            hearts: 5,
            pulsepoints: 0,
            currentStreak: 0
          }));
          
          // Clear any stored auth data
          localStorage.removeItem('ecg-guest-mode');
          localStorage.removeItem('ecg-guest-id');
          localStorage.removeItem('ecg-user-data');
        }
      }
    });

    return () => unsubscribe();
  }, [gameState.isAuthenticated, login]);

  // Real-time user data listener for live currency updates
  useEffect(() => {
    let userDataUnsubscribe: (() => void) | null = null;

    if (auth.currentUser && gameState.isAuthenticated && !gameState.isGuestUser) {
      const userRef = doc(db, 'users', auth.currentUser.uid);
      
      console.log('🔄 Setting up real-time user data listener...');
      
      userDataUnsubscribe = onSnapshot(userRef, (docSnapshot) => {
        if (docSnapshot.exists()) {
          const userData = docSnapshot.data();
          console.log('⚡ Real-time Firebase update received:', { 
            hearts: userData.hearts, 
            gems: userData.gems, 
            pulsepoints: userData.pulsepoints, 
            xp: userData.xp,
            lastHeartReset: userData.lastHeartReset,
            lastHeartLossTime: userData.lastHeartLossTime
          });
          
          // Update state with Firebase data
          setGameState(prev => {
            // CRITICAL: Log if hearts are being increased (potential regeneration bug)
            const currentLocalHearts = prev.user?.hearts;
            if (currentLocalHearts !== undefined && userData.hearts > currentLocalHearts) {
              console.warn('⚠️ HEARTS INCREASED FROM FIREBASE:', currentLocalHearts, '→', userData.hearts);
              console.warn('⚠️ This may indicate unwanted regeneration!');
            }
            
            const newPulsepoints = userData.pulsepoints !== undefined ? userData.pulsepoints : (prev.user?.pulsepoints ?? 0);
            console.log('🔍 DEBUG - Before setState:', {
              'userData.pulsepoints': userData.pulsepoints,
              'prev.user.pulsepoints': prev.user?.pulsepoints,
              'calculated newPulsepoints': newPulsepoints,
              'isReviewer': prev.user?.email === 'epulsepoints@gmail.com'
            });

            const updatedUser = prev.user ? {
              ...prev.user,
              hearts: userData.hearts ?? prev.user.hearts,
              gems: userData.gems ?? prev.user.gems,
              pulsepoints: newPulsepoints,
              xp: userData.xp ?? prev.user.xp,
              streakCount: userData.streakCount ?? prev.user.streakCount,
              rank: userData.rank ?? prev.user.rank,
              lastUpdated: userData.lastUpdated,
              // Apply reviewer override for gems/xp only (NOT hearts)
              ...(prev.user.email === 'epulsepoints@gmail.com' ? {
                gems: 99999,
                pulsepoints: 99999,
                xp: 999999,
                consultationCredits: 999,
                ecgCredits: 999
              } : {})
            } : null;

            console.log('🔍 DEBUG - After setState:', {
              'updatedUser.pulsepoints': updatedUser?.pulsepoints,
              'full updatedUser': updatedUser
            });

            console.log('💎 After update - PulsePoints in state:', prev.user?.pulsepoints, '→', userData.pulsepoints);

            return {
              ...prev,
              user: updatedUser
            };
          });
        }
      }, (error) => {
        console.error('❌ Real-time user data listener error:', error);
      });
    }

    return () => {
      if (userDataUnsubscribe) {
        console.log('🔇 Cleaning up real-time user data listener');
        userDataUnsubscribe();
      }
    };
  }, [gameState.isAuthenticated, gameState.isGuestUser, auth.currentUser?.uid]);

  useEffect(() => {
    const currentTodayDate = new Date().toDateString();
    if (gameState.isAuthenticated && gameState.todayDate !== currentTodayDate) {
      console.log('📅 New day detected, refreshing tasks...');
      setGameState(prev => ({
        ...prev,
        dailyTasks: [],
        completedTasks: 0,
        todayDate: currentTodayDate,
        user: prev.user ? { ...prev.user, streak: prev.user.streak + 1 } : null,
      }));
      fetchDailyTasksFromFirestore();
    } else if (gameState.isAuthenticated && gameState.dailyTasks.length === 0) {
      console.log('📋 No tasks loaded, fetching...');
      fetchDailyTasksFromFirestore();
    }
  }, [gameState.isAuthenticated, gameState.todayDate, gameState.dailyTasks.length, fetchDailyTasksFromFirestore]);

  // Merge Firestore progress into local state when both are ready
  useEffect(() => {
    const mergeProgress = async () => {
      if (auth.currentUser && gameState.dailyTasks.length > 0) {
        console.log('🔄 Merging progress from Firebase...');
        const userId = auth.currentUser.uid;
        const userProgressRef = doc(db, "userProgress", userId);
        
        try {
          const snap = await getDoc(userProgressRef);
          if (snap.exists()) {
            const progress = snap.data();
            setGameState(prev => {
              const completedTasksFromFirestore = progress.completedTasks || {};
              const updatedDailyTasks = prev.dailyTasks.map(task => {
                if (completedTasksFromFirestore[task.id]) {
                  return {
                    ...task,
                    completed: true,
                    earnedPoints: task.points,
                  };
                }
                return task;
              });
              
              const mergedState = {
                ...prev,
                dailyTasks: updatedDailyTasks,
                completedTasks: updatedDailyTasks.filter(t => t.completed).length,
                user: prev.user
                  ? {
                      ...prev.user,
                      streak: progress.streak ?? prev.user.streak,
                      gems: progress.gems ?? prev.user.gems,
                      xp: progress.xp ?? prev.user.xp,
                      streakCount: progress.streakCount ?? prev.user.streakCount,
                      totalPoints: progress.totalPoints ?? prev.user.totalPoints,
                    }
                  : prev.user,
              };
              
              console.log('✅ Progress merged from Firebase');
              return mergedState;
            });
          }
        } catch (error) {
          console.error('❌ Failed to merge progress from Firebase:', error);
        }
      }
    };
    mergeProgress();
  }, [auth.currentUser, gameState.dailyTasks.length]);

  // Debug function to check current state
  const debugCurrentState = useCallback(() => {
    console.log('🔍 DEBUG: Current Game State:', {
      isAuthenticated: gameState.isAuthenticated,
      user: gameState.user ? {
        id: gameState.user.id,
        username: gameState.user.username,
        xp: gameState.user.xp,
        gems: gameState.user.gems,
        rank: gameState.user.rank,
        totalTasksCompleted: gameState.user.totalTasksCompleted
      } : null,
      dailyTasksCount: gameState.dailyTasks.length,
      completedTasks: gameState.completedTasks
    });
  }, [gameState]);

  // Expose debug function globally in development
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).debugGameState = debugCurrentState;
    }
  }, [debugCurrentState]);

  // Immediate state refresh function for real-time updates
  const refreshUserStatsImmediately = useCallback(async () => {
    if (!auth.currentUser || gameState.isGuestUser) return;

    try {
      console.log('⚡ Refreshing user stats immediately...');
      // Refresh user data
      const userData = await getUserData(auth.currentUser.uid);
      if (userData) {
        let patchedUser = { ...userData, id: auth.currentUser!.uid };
        // Reviewer override: always max out stats
        if (userData.email === 'epulsepoints@gmail.com') {
          patchedUser = {
            ...userData,
            id: auth.currentUser!.uid,
            // DO NOT SET HEARTS HERE - respect Firebase value
            gems: 99999,
            pulsepoints: 99999,
            xp: 999999,
            streak: 999,
            consultationCredits: 999,
            ecgCredits: 999,
            paidAnalysisCount: 999,
            freeAnalysisCount: 999,
            totalPoints: 999999,
            currentStreak: 999,
            longestStreak: 999,
            modulesCompleted: 999,
            lessonsPerfected: 999,
            achievements: ['ALL'],
            badges: [{ id: 'reviewer', name: 'Reviewer', description: 'Play Store Reviewer', icon: '⭐', rarity: 'legendary' }],
            isReviewer: true,
            hasUnlimitedAccess: true,
            premiumFeatures: {
              unlimitedHearts: false,
              unlimitedPulsepoints: true,
              premiumContent: true,
              ecgAnalysis: true
            }
          } as User;
        }
        setGameState(prev => ({
          ...prev,
          user: {
            ...prev.user,
            ...patchedUser
          } as User
        }));
      }
      console.log('✅ User stats refreshed immediately');
    } catch (error) {
      console.error('❌ Error refreshing user stats:', error);
    }
  }, [gameState.isGuestUser]);

  // Learning progress management functions
  const loadLearningProgress = useCallback(async () => {
    // Special handling for guest mode
    if (gameState.isGuestUser) {
      console.log('👤 Setting up learning progress for guest user');
      
      // For guest users, provide a more complete learning experience with unlocked modules
      const guestProgress = {
        'module-1': {
          moduleId: 'module-1',
          status: 'available' as const,
          completedLessons: 2, // Simulate some progress to make it more engaging
          totalLessons: 10,
          lastAccessed: new Date().toISOString(),
          averageScore: 75,
          totalTimeSpent: 600, // 10 minutes
          streak: 1,
          masteryLevel: 15
        },
        'module-2': {
          moduleId: 'module-2',
          status: 'available' as const,
          completedLessons: 0,
          totalLessons: 8,
          lastAccessed: new Date().toISOString(),
          averageScore: 0,
          totalTimeSpent: 0,
          streak: 0,
          masteryLevel: 0
        }
      };
      
      setGameState(prev => ({
        ...prev,
        learningProgress: guestProgress,
        currentLearningModule: 'module-1',
        currentLearningLesson: 'lesson-3' // Set to the next uncompleted lesson
      }));
      
      console.log('✅ Guest learning progress initialized with sample data');
      return;
    }
    
    // Regular flow for authenticated users
    if (!auth.currentUser) return;

    try {
      const userId = auth.currentUser.uid;
      const learningProgressRef = doc(db, "learningProgress", userId);
      const progressSnap = await getDoc(learningProgressRef);
      
      if (progressSnap.exists()) {
        const progressData = progressSnap.data();
        setGameState(prev => ({
          ...prev,
          learningProgress: progressData.modules || {},
          currentLearningModule: progressData.currentModule,
          currentLearningLesson: progressData.currentLesson,
        }));
        console.log('✅ Learning progress loaded from Firebase');
      } else {
        // Initialize with first module available
        const initialProgress = {
          'module-1': {
            moduleId: 'module-1',
            status: 'available' as const,
            completedLessons: 0,
            totalLessons: 10, // This will be updated with real data
            lastAccessed: new Date().toISOString(),
            averageScore: 0,
            totalTimeSpent: 0,
            streak: 0,
            masteryLevel: 0
          }
        };
        
        setGameState(prev => ({
          ...prev,
          learningProgress: initialProgress,
          currentLearningModule: 'module-1'
        }));
        
        // Save initial progress to Firebase
        await setDoc(learningProgressRef, {
          modules: initialProgress,
          currentModule: 'module-1',
          createdAt: new Date().toISOString(),
          lastUpdated: new Date().toISOString()
        });
        
        console.log('✅ Initialized learning progress in Firebase');
      }
    } catch (error) {
      console.error('❌ Failed to load learning progress:', error);
    }
  }, [gameState.isGuestUser]);

  const completeLearningLesson = useCallback(async (
    moduleId: string, 
    lessonId: string, 
    score: number, 
    timeSpent: number,
    perfect: boolean = false
  ) => {
    console.log('🎯 Completing learning lesson:', { moduleId, lessonId, score, timeSpent, perfect });
    
    // Special handling for guest mode
    if (gameState.isGuestUser) {
      console.log('👤 Updating guest learning progress locally');
      
      // For guest users, update progress in local state only
      setGameState(prev => {
        const currentModule = prev.learningProgress[moduleId];
        if (!currentModule) return prev;

        // Calculate next lesson ID based on simple increment
        const lessonNumber = parseInt(lessonId.split('-')[1], 10);
        const nextLessonId = `lesson-${lessonNumber + 1}`;
        const newCompletedLessons = currentModule.completedLessons + 1;
        
        // Update guest module progress
        const updatedProgress = {
          ...prev.learningProgress,
          [moduleId]: {
            ...currentModule,
            completedLessons: newCompletedLessons,
            lastAccessed: new Date().toISOString(),
            averageScore: Math.round(((currentModule.averageScore || 0) * (currentModule.completedLessons || 0) + score) / newCompletedLessons),
            totalTimeSpent: (currentModule.totalTimeSpent || 0) + timeSpent,
            streak: perfect ? (currentModule.streak || 0) + 1 : 0,
            masteryLevel: Math.min(100, (currentModule.masteryLevel || 0) + (perfect ? 5 : 3)),
            status: newCompletedLessons >= currentModule.totalLessons ? 'completed' as const : 'in-progress' as const
          }
        };
        
        // Check if we need to unlock the next module
        if (moduleId === 'module-1' && newCompletedLessons >= 5 && !prev.learningProgress['module-2']) {
          // Unlock module 2 after completing 5 lessons of module 1
          updatedProgress['module-2'] = {
            moduleId: 'module-2',
            status: 'available',
            completedLessons: 0,
            totalLessons: 8,
            lastAccessed: new Date().toISOString(),
            averageScore: 0,
            totalTimeSpent: 0,
            streak: 0,
            masteryLevel: 0
          };
        }
        
        // Calculate XP and gems to award
        const baseXP = score >= 80 ? 25 : score >= 60 ? 15 : 10;
        const bonusXP = perfect ? 10 : 0;
        const earnedXP = baseXP + bonusXP;
        const earnedGems = score >= 90 ? 3 : score >= 70 ? 2 : 1;
        
        // Handle hearts: restore for perfect, lose for poor performance
        let heartsChange = 0;
        if (perfect) {
          heartsChange = 1; // Restore heart for perfect score
        } else if (score < 60) {
          heartsChange = -1; // Lose heart for poor performance
        }
        
        // Update user with new XP, gems, and hearts
        const updatedUser = prev.user ? {
          ...prev.user,
          xp: (prev.user.xp || 0) + earnedXP,
          gems: (prev.user.gems || 0) + earnedGems,
          hearts: Math.max(0, Math.min(5, (prev.user.hearts ?? 0) + heartsChange)),
          rank: getRankFromXP((prev.user.xp || 0) + earnedXP)
        } : null;
        
        console.log(`✅ Guest user earned ${earnedXP} XP and ${earnedGems} gems, hearts: ${heartsChange > 0 ? '+' : ''}${heartsChange}`);
        
        // Show appropriate toast based on progression
        const hasNextLesson = lessonNumber < (currentModule.totalLessons || 8);
        const hasUnlockedModule = moduleId === 'module-1' && newCompletedLessons >= 5;
        
        if (hasUnlockedModule) {
          toast({
            title: '🎉 Module 2 Unlocked!',
            description: `Amazing! You've completed 5 lessons and unlocked the next module!`,
            variant: 'default',
          });
        } else if (hasNextLesson) {
          toast({
            title: perfect ? '🌟 Perfect! Next Lesson Unlocked!' : '✅ Next Lesson Unlocked!',
            description: `You earned ${earnedXP} XP and ${earnedGems} gems. Ready for lesson ${lessonNumber + 1}?`,
            variant: 'default',
          });
        } else {
          toast({
            title: perfect ? '🌟 Perfect Score!' : '✅ Lesson Completed',
            description: `You earned ${earnedXP} XP and ${earnedGems} gems.`,
            variant: 'default',
          });
        }
        
        // Return updated state with next lesson automatically set
        return {
          ...prev,
          learningProgress: updatedProgress,
          currentLearningModule: moduleId,
          currentLearningLesson: hasNextLesson ? nextLessonId : lessonId,
          user: updatedUser
        };
      });
      
      return;
    }
    
    // Normal flow for authenticated users
    if (!auth.currentUser) return;

    try {
      const userId = auth.currentUser.uid;
      const learningProgressRef = doc(db, "learningProgress", userId);
      const userRef = doc(db, "users", userId);
      
      // Use lesson progression service for proper unlocking logic
      try {
        const { handleLessonProgression } = await import('@/services/lessonProgression');
        
        // Get progression results including next lesson unlocking
        const progressionResult = await handleLessonProgression(
          userId,
          moduleId,
          lessonId,
          score,
          timeSpent,
          true // First attempt
        );
        
        console.log('📈 Progression result:', progressionResult);
        
        // Update local state with progression results
        setGameState(prev => {
          const currentModule = prev.learningProgress[moduleId];
          if (!currentModule) return prev;

          const updatedProgress = {
            ...prev.learningProgress,
            [moduleId]: {
              ...currentModule,
              completedLessons: currentModule.completedLessons + 1,
              lastAccessed: new Date().toISOString(),
              averageScore: Math.round(((currentModule.averageScore || 0) * (currentModule.completedLessons || 0) + score) / (currentModule.completedLessons + 1)),
              totalTimeSpent: (currentModule.totalTimeSpent || 0) + timeSpent,
              streak: perfect ? (currentModule.streak || 0) + 1 : 0,
              masteryLevel: Math.min(100, (currentModule.masteryLevel || 0) + (perfect ? 5 : 3)),
              status: currentModule.completedLessons + 1 >= currentModule.totalLessons ? 'completed' as const : 'in-progress' as const
            }
          };

          // Handle hearts: restore for perfect, lose for poor performance
          let heartsChange = 0;
          if (perfect) {
            heartsChange = 1; // Restore heart for perfect score
          } else if (score < 60) {
            heartsChange = -1; // Lose heart for poor performance
          }

          // Update user with progression rewards and hearts
          const updatedUser = prev.user ? {
            ...prev.user,
            xp: prev.user.xp + progressionResult.rewards.xp,
            gems: prev.user.gems + progressionResult.rewards.gems,
            hearts: Math.max(0, Math.min(5, (prev.user.hearts ?? 0) + heartsChange)),
            totalLearningTime: (prev.user.totalLearningTime || 0) + timeSpent,
            lessonsPerfected: perfect ? (prev.user.lessonsPerfected || 0) + 1 : (prev.user.lessonsPerfected || 0)
          } : null;

          // Show progression-based toasts
          if (progressionResult.nextModuleUnlocked) {
            toast({
              title: '🎉 New Module Unlocked!',
              description: `Congratulations! You've unlocked "${progressionResult.nextModuleTitle}"!`,
              variant: 'default',
            });
          } else if (progressionResult.nextLessonAvailable) {
            toast({
              title: perfect ? '🌟 Perfect! Next Lesson Unlocked!' : '✅ Next Lesson Unlocked!',
              description: `You earned ${progressionResult.rewards.xp} XP and ${progressionResult.rewards.gems} gems. Ready for "${progressionResult.nextLessonTitle}"?`,
              variant: 'default',
            });
          } else if (progressionResult.moduleCompleted) {
            toast({
              title: '🏆 Module Completed!',
              description: `Amazing work! You've completed the entire module!`,
              variant: 'default',
            });
          } else {
            toast({
              title: perfect ? '🌟 Perfect Score!' : '✅ Lesson Completed',
              description: `You earned ${progressionResult.rewards.xp} XP and ${progressionResult.rewards.gems} gems.`,
              variant: 'default',
            });
          }

          return {
            ...prev,
            learningProgress: updatedProgress,
            currentLearningLesson: progressionResult.nextLessonId || lessonId,
            currentLearningModule: moduleId,
            user: updatedUser
          };
        });
        
      } catch (importError) {
        console.warn('⚠️ Lesson progression service not available, using fallback logic');
        
        // Fallback to basic progression logic
        setGameState(prev => {
          const currentModule = prev.learningProgress[moduleId];
          if (!currentModule) return prev;

          const updatedProgress = {
            ...prev.learningProgress,
            [moduleId]: {
              ...currentModule,
              completedLessons: currentModule.completedLessons + 1,
              lastAccessed: new Date().toISOString(),
              averageScore: Math.round(((currentModule.averageScore || 0) * (currentModule.completedLessons || 0) + score) / (currentModule.completedLessons + 1)),
              totalTimeSpent: (currentModule.totalTimeSpent || 0) + timeSpent,
              streak: perfect ? (currentModule.streak || 0) + 1 : 0,
              masteryLevel: Math.min(100, (currentModule.masteryLevel || 0) + (perfect ? 5 : 3)),
              status: currentModule.completedLessons + 1 >= currentModule.totalLessons ? 'completed' as const : 'in-progress' as const
            }
          };

          // Calculate XP and gems earned
          const baseXP = score >= 80 ? 25 : score >= 60 ? 15 : 10;
          const bonusXP = perfect ? 10 : 0;
          const totalXP = baseXP + bonusXP;
          const gemsEarned = perfect ? 2 : 1;

          // Handle hearts
          let heartsChange = 0;
          if (perfect) {
            heartsChange = 1;
          } else if (score < 60) {
            heartsChange = -1;
          }

          return {
            ...prev,
            learningProgress: updatedProgress,
            currentLearningLesson: lessonId,
            user: prev.user ? {
              ...prev.user,
              xp: prev.user.xp + totalXP,
              gems: prev.user.gems + gemsEarned,
              hearts: Math.max(0, Math.min(5, (prev.user.hearts ?? 0) + heartsChange)),
              totalLearningTime: (prev.user.totalLearningTime || 0) + timeSpent,
              lessonsPerfected: perfect ? (prev.user.lessonsPerfected || 0) + 1 : (prev.user.lessonsPerfected || 0)
            } : null
          };
        });
      }

      // Calculate next lesson for progression
      const lessonNumber = parseInt(lessonId.split('-')[1], 10);
      const nextLessonId = `lesson-${lessonNumber + 1}`;
      const currentModule = gameState.learningProgress[moduleId];
      const newCompletedLessons = (currentModule?.completedLessons || 0) + 1;
      
      // Save progress to Firebase
      console.log('💾 Starting Firebase save operations...');
      console.log(`   User ID: ${userId}`);
      console.log(`   Module: ${moduleId}, Lesson: ${lessonId}`);
      console.log(`   Score: ${score}, Time: ${timeSpent}, Perfect: ${perfect}`);
      
      const progressSnap = await getDoc(learningProgressRef);
      const existingData = progressSnap.exists() ? progressSnap.data() : {};
      console.log(`   Existing progress data: ${progressSnap.exists() ? 'Found' : 'Creating new'}`);
      
      const updatedModuleProgress = {
        ...currentModule,
        completedLessons: newCompletedLessons,
        lastAccessed: new Date().toISOString(),
        averageScore: currentModule ? 
          Math.round(((currentModule.averageScore || 0) * (currentModule.completedLessons || 0) + score) / newCompletedLessons) 
          : score,
        totalTimeSpent: (currentModule?.totalTimeSpent || 0) + timeSpent,
        streak: perfect ? (currentModule?.streak || 0) + 1 : 0,
        masteryLevel: Math.min(100, (currentModule?.masteryLevel || 0) + (perfect ? 5 : 3)),
        status: newCompletedLessons >= (currentModule?.totalLessons || 10) ? 'completed' : 'in-progress'
      };

      // Check if we should unlock next module
      const updatedModules = {
        ...existingData.modules,
        [moduleId]: updatedModuleProgress
      };

      // Auto-unlock module 2 after completing 5 lessons of module 1
      if (moduleId === 'module-1' && newCompletedLessons >= 5 && !updatedModules['module-2']) {
        console.log('🎉 Unlocking Module 2!');
        updatedModules['module-2'] = {
          moduleId: 'module-2',
          status: 'available',
          completedLessons: 0,
          totalLessons: 8,
          lastAccessed: new Date().toISOString(),
          averageScore: 0,
          totalTimeSpent: 0,
          streak: 0,
          masteryLevel: 0
        };
      }

      // Determine next lesson to set
      const hasNextLesson = lessonNumber < (currentModule?.totalLessons || 10);
      const nextLesson = hasNextLesson ? nextLessonId : lessonId;
      console.log(`   Next lesson: ${nextLesson} (has next: ${hasNextLesson})`);

      console.log('💾 Saving learning progress to Firebase...');
      await setDoc(learningProgressRef, {
        ...existingData,
        modules: updatedModules,
        currentModule: moduleId,
        currentLesson: nextLesson,
        lastUpdated: new Date().toISOString()
      }, { merge: true });
      console.log('✅ Learning progress saved successfully');

      // Update user stats
      const baseXP = score >= 80 ? 25 : score >= 60 ? 15 : 10;
      const bonusXP = perfect ? 10 : 0;
      const totalXP = baseXP + bonusXP;
      const gemsEarned = perfect ? 2 : 1;

      // Handle hearts
      let heartsChange = 0;
      if (perfect) {
        heartsChange = 1;
      } else if (score < 60) {
        heartsChange = -1;
      }

      console.log(`💎 Updating user stats: +${totalXP} XP, +${gemsEarned} gems, ${heartsChange > 0 ? '+' : ''}${heartsChange} hearts`);
      await setDoc(userRef, {
        xp: (gameState.user?.xp || 0) + totalXP,
        gems: (gameState.user?.gems || 0) + gemsEarned,
        totalLearningTime: (gameState.user?.totalLearningTime || 0) + timeSpent,
        lessonsPerfected: perfect ? (gameState.user?.lessonsPerfected || 0) + 1 : (gameState.user?.lessonsPerfected || 0),
        hearts: Math.max(0, Math.min(5, (gameState.user?.hearts ?? 0) + heartsChange)),
        lastUpdated: new Date().toISOString()
      }, { merge: true });
      console.log('✅ User stats saved successfully');

      // Update local state to reflect progression
      setGameState(prev => ({
        ...prev,
        learningProgress: {
          ...prev.learningProgress,
          ...updatedModules
        },
        currentLearningLesson: nextLesson,
        user: prev.user ? {
          ...prev.user,
          xp: prev.user.xp + totalXP,
          gems: prev.user.gems + gemsEarned,
          hearts: Math.max(0, Math.min(5, (prev.user.hearts ?? 0) + heartsChange)),
          totalLearningTime: (prev.user.totalLearningTime || 0) + timeSpent,
          lessonsPerfected: perfect ? (prev.user.lessonsPerfected || 0) + 1 : (prev.user.lessonsPerfected || 0)
        } : null
      }));

      // Show progression toasts
      if (moduleId === 'module-1' && newCompletedLessons >= 5 && !existingData.modules?.['module-2']) {
        toast({
          title: '🎉 Module 2 Unlocked!',
          description: `Amazing! You've completed 5 lessons and unlocked the next module!`,
          variant: 'default',
        });
      } else if (hasNextLesson) {
        toast({
          title: perfect ? '🌟 Perfect! Next Lesson Unlocked!' : '✅ Next Lesson Unlocked!',
          description: `You earned ${totalXP} XP and ${gemsEarned} gems. Ready for lesson ${lessonNumber + 1}?`,
          variant: 'default',
        });
      } else {
        toast({
          title: perfect ? '🌟 Perfect Score!' : '✅ Lesson Completed',
          description: `You earned ${totalXP} XP and ${gemsEarned} gems.`,
          variant: 'default',
        });
      }

      // Create achievement notifications
      if (perfect) {
      }

      // Play reward sound
      playRewardSound();

      console.log('✅ Learning lesson completed and saved to Firebase');
    } catch (error) {
      console.error('❌ Failed to complete learning lesson:', error);
      
      // Check if it's a permission error
      if (error.code === 'permission-denied') {
        console.error('🔐 Permission denied - user may not be properly authenticated');
        toast({
          title: '🔐 Permission Error',
          description: 'Unable to save progress. Please sign in again.',
          variant: 'destructive',
        });
        
        // Try to refresh auth state
        if (auth.currentUser) {
          try {
            await auth.currentUser.getIdToken(true); // Force token refresh
            console.log('🔄 Auth token refreshed, please try again');
          } catch (tokenError) {
            console.error('❌ Failed to refresh auth token:', tokenError);
          }
        }
      } else {
        // Show error to user
        toast({
          title: '❌ Save Failed',
          description: `Failed to save progress: ${error.message || 'Unknown error'}`,
          variant: 'destructive',
        });
      }
      
      // Still update local state even if Firebase save fails
      setGameState(prev => {
        const currentModule = prev.learningProgress[moduleId];
        if (!currentModule) return prev;

        const lessonNumber = parseInt(lessonId.split('-')[1], 10);
        const nextLessonId = `lesson-${lessonNumber + 1}`;
        const newCompletedLessons = currentModule.completedLessons + 1;
        const hasNextLesson = lessonNumber < (currentModule.totalLessons || 10);
        
        const updatedProgress = {
          ...prev.learningProgress,
          [moduleId]: {
            ...currentModule,
            completedLessons: newCompletedLessons,
            lastAccessed: new Date().toISOString(),
            averageScore: Math.round(((currentModule.averageScore || 0) * (currentModule.completedLessons || 0) + score) / newCompletedLessons),
            totalTimeSpent: (currentModule.totalTimeSpent || 0) + timeSpent,
            streak: perfect ? (currentModule.streak || 0) + 1 : 0,
            masteryLevel: Math.min(100, (currentModule.masteryLevel || 0) + (perfect ? 5 : 3)),
            status: newCompletedLessons >= (currentModule.totalLessons || 10) ? 'completed' as const : 'in-progress' as const
          }
        };

        const baseXP = score >= 80 ? 25 : score >= 60 ? 15 : 10;
        const bonusXP = perfect ? 10 : 0;
        const totalXP = baseXP + bonusXP;
        const gemsEarned = perfect ? 2 : 1;

        // No heart changes on lesson completion

        return {
          ...prev,
          learningProgress: updatedProgress,
          currentLearningLesson: hasNextLesson ? nextLessonId : lessonId,
          user: prev.user ? {
            ...prev.user,
            xp: prev.user.xp + totalXP,
            gems: prev.user.gems + gemsEarned,
            totalLearningTime: (prev.user.totalLearningTime || 0) + timeSpent,
            lessonsPerfected: perfect ? (prev.user.lessonsPerfected || 0) + 1 : (prev.user.lessonsPerfected || 0)
          } : null
        };
      });
    }
  }, [gameState.learningProgress, gameState.user, gameState.isGuestUser, playRewardSound]);

  // Alias for lesson viewer compatibility
  const completeLesson = useCallback(async (
    lessonId: string,
    moduleId: string,
    score: number,
    timeSpent: number,
    isFirstAttempt: boolean
  ) => {
    const perfect = score >= 90;
    await completeLearningLesson(moduleId, lessonId, score, timeSpent, perfect);
  }, [completeLearningLesson]);

  const checkAndUnlockNextLesson = useCallback(async (moduleId: string, lessonId: string) => {
    // This is handled automatically in completeLearningLesson
    console.log('✅ Next lesson check handled in completion logic');
  }, []);

  const refreshModuleProgress = useCallback(async (moduleId: string) => {
    // Reload learning progress
    await loadLearningProgress();
  }, [loadLearningProgress]);

  const loseHeart = useCallback(async () => {
    console.log('💔 loseHeart called - delegating to heartManager');
    
    if (!gameState.user?.id) {
      console.error('❌ No user ID for heart loss');
      return;
    }

    try {
      const { heartManager } = await import('@/services/heartManager');
      const newHearts = await heartManager.loseHeart(
        gameState.user.id,
        gameState.isGuestUser
      );
      
      // Show appropriate toast (event system handles shop modal)
      if (newHearts <= 0) {
        toast({
          title: '💔 No Hearts Left!',
          description: 'Purchase hearts to continue immediately, or wait for them to regenerate!',
          variant: 'destructive',
        });
      } else {
        toast({
          title: '💔 Heart Lost!',
          description: `${newHearts} hearts remaining. Keep trying!`,
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('❌ Failed to lose heart:', error);
    }
  }, [gameState.user, gameState.isGuestUser]);

  // ========================================
  // HEART MANAGER INTEGRATION
  // ========================================
  // Initialize hearts from Firebase/localStorage ONCE at app launch
  // Force re-init when user ID changes (login/logout)
  useEffect(() => {
    const initHearts = async () => {
      if (gameState.user?.id) {
        console.log('💖 Initializing hearts for user:', {
          userId: gameState.user.id.substring(0, 8) + '...',
          isGuest: gameState.isGuestUser
        });
        
        const { heartManager } = await import('@/services/heartManager');
        
        // Force re-initialization on user change (e.g., login/logout)
        const forceReinit = true;
        
        // Initialize hearts from storage
        await heartManager.initializeHearts(
          gameState.user.id,
          gameState.isGuestUser,
          forceReinit
        );
        
        // Check midnight regeneration ONCE at launch
        const regenerated = await heartManager.checkMidnightRegen(
          gameState.user.id,
          gameState.isGuestUser
        );
        
        if (regenerated) {
          console.log('🎉 Hearts regenerated at midnight!');
          setShowHeartRestoredPopup(true);
          setTimeout(() => setShowHeartRestoredPopup(false), 5000);
        }
        
        console.log('✅ Heart initialization complete');
      } else {
        console.log('ℹ️ No user ID, skipping heart initialization');
      }
    };
    
    initHearts();
  }, [gameState.user?.id, gameState.isGuestUser]); // Only runs when user ID changes (login/logout)

  // Subscribe to heart manager events
  useEffect(() => {
    const setupHeartListeners = async () => {
      const { heartManager } = await import('@/services/heartManager');
      
      const handleHeartsUpdate = (count: number) => {
        setGameState(prev => ({
          ...prev,
          user: prev.user ? { ...prev.user, hearts: count } : null
        }));
      };
      
      const handleHeartsZero = () => {
        setGameState(prev => ({ ...prev, showHeartShop: true }));
      };
      
      const handleHeartsRegen = () => {
        setShowHeartRestoredPopup(true);
        setTimeout(() => setShowHeartRestoredPopup(false), 5000);
      };
      
      heartManager.on('heartsUpdated', handleHeartsUpdate);
      heartManager.on('heartsZero', handleHeartsZero);
      heartManager.on('heartsRegenerated', handleHeartsRegen);
      
      return () => {
        heartManager.off('heartsUpdated', handleHeartsUpdate);
        heartManager.off('heartsZero', handleHeartsZero);
        heartManager.off('heartsRegenerated', handleHeartsRegen);
      };
    };
    
    setupHeartListeners();
  }, []);

  // Load learning progress when user is authenticated
  useEffect(() => {
    if (gameState.isAuthenticated && !gameState.isGuestUser) {
      loadLearningProgress();
    }
  }, [gameState.isAuthenticated, gameState.isGuestUser, loadLearningProgress]);

  // Function to force refresh daily tasks from Firebase
  const refreshDailyTasks = useCallback(async () => {
    console.log('🔄 Force refreshing daily tasks from Firebase...');
    
    try {
      // Reset last refresh time to prevent throttling
      setLastRefreshTime(Date.now());
      
      // Check auth state first to prevent permission errors
      const isAuthenticated = auth.currentUser !== null && !gameState.isGuestUser;
      if (!isAuthenticated) {
        console.warn('⚠️ Cannot refresh tasks - user not authenticated');
        toast({
          title: 'Authentication Required',
          description: 'Please log in to refresh your tasks.',
          variant: 'destructive'
        });
        return;
      }
      
      // Fetch fresh tasks from Firebase
      const freshTasks = await fetchDailyTasksFromFirestore();
      
      if (freshTasks.length > 0) {
        console.log('✅ Successfully refreshed tasks:', freshTasks.length);
        
        // Update completed status if user is authenticated
        if (auth.currentUser && !gameState.isGuestUser) {
          try {
            const userProgressRef = doc(db, "userProgress", auth.currentUser.uid);
            const progressSnap = await getDoc(userProgressRef);
            
            if (progressSnap.exists()) {
              const progressData = progressSnap.data();
              const completedTasksFromFirestore = progressData.completedTasks || {};
              
              // Update tasks with completion status
              const updatedTasks = freshTasks.map(task => {
                if (completedTasksFromFirestore[task.id]) {
                  return {
                    ...task,
                    completed: true,
                    earnedPoints: task.points
                  };
                }
                return task;
              });
              
              const completedCount = updatedTasks.filter(t => t.completed).length;
              
              setGameState(prev => ({
                ...prev,
                dailyTasks: updatedTasks,
                completedTasks: completedCount
              }));
              
              console.log(`✅ Updated ${completedCount} completed tasks from Firebase`);
              return;
            }
          } catch (error) {
            console.error('❌ Failed to load completed tasks during refresh:', error);
          }
        }
        
        // If not authenticated or no completion data, just update tasks
        setGameState(prev => ({
          ...prev,
          dailyTasks: freshTasks
        }));
      } else {
        console.warn('⚠️ No tasks returned during refresh');
        toast({
          title: 'No Daily Tasks Available',
          description: 'Unable to load tasks from Firebase. Please check your connection.',
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('❌ Error refreshing daily tasks:', error);
      toast({
        title: 'Error Refreshing Tasks',
        description: 'Failed to refresh daily tasks. Please try again later.',
        variant: 'destructive'
      });
    }
  }, [fetchDailyTasksFromFirestore, gameState.isGuestUser]);

  // Function to update learning progress in state (used by real-time sync)
  const updateLearningProgressInState = useCallback((moduleId: string, progressData: any) => {
    setGameState(prev => ({
      ...prev,
      learningProgress: {
        ...prev.learningProgress,
        [moduleId]: progressData
      }
    }));
  }, []);

  // Add logout function
  const logout = useCallback(async () => {
    try {
      console.log('🚪 Logging out user...');
      
      // Reset HeartManager first
      try {
        const { heartManager } = await import('@/services/heartManager');
        heartManager.reset();
        console.log('✅ HeartManager reset complete');
      } catch (error) {
        console.error('❌ Failed to reset HeartManager:', error);
      }
      
      // Then clear local state
      setGameState(prev => ({
        ...prev,
        isAuthenticated: false,
        user: null,
        isGuestUser: false,
        dailyTasks: [],
        hearts: 5,
        pulsepoints: 0,
        currentStreak: 0,
        totalXP: 0,
        todayXP: 0,
        rank: 'Bronze',
        todayDate: new Date().toDateString()
      }));
      
      // Clear all localStorage items
      const itemsToClear = [
        'ecg-guest-mode',
        'ecg-guest-id',
        'ecg-user-data',
        'gameState',
        'ecg-guest-hearts',
        'ecg-last-heart-reset'
      ];
      
      itemsToClear.forEach(item => {
        try {
          localStorage.removeItem(item);
        } catch (e) {
          console.warn(`Failed to remove ${item}:`, e);
        }
      });
      
      console.log('✅ LocalStorage cleared');
      
      // Sign out from Firebase
      const { signOutUser } = await import('@/firebase');
      await signOutUser();
      
      console.log('✅ Logout completed successfully');
      
      // Force a page reload to ensure clean state
      setTimeout(() => {
        console.log('🔄 Reloading page for clean state...');
        window.location.reload();
      }, 100);
      
    } catch (error) {
      console.error('❌ Error during logout:', error);
      console.error('Stack trace:', error instanceof Error ? error.stack : 'No stack trace');
      throw error; // Re-throw to allow UI to handle
    }
  }, []);

  // Function to update user profile with onboarding data - Android optimized
  const updateUserOnboardingData = useCallback(async (onboardingData: {
    professionCategory: 'physician' | 'nursing' | 'student' | 'allied-health';
    professionRole: string;
    experienceLevel: 'beginner' | 'intermediate' | 'advanced';
    assessmentScore?: number;
    assessmentAnswers: number[];
    timeSpent: number;
    recommendedModule: number;
    learningGoals: string;
    dailyGoal: string;
    studySchedule: string;
  }) => {
    try {
      console.log('📝 Updating user onboarding data (Android optimized):', onboardingData);
      
      // Update local state immediately for responsive UI
      setGameState(prev => ({
        ...prev,
        user: prev.user ? {
          ...prev.user,
          professionCategory: onboardingData.professionCategory,
          professionRole: onboardingData.professionRole,
          experienceLevel: onboardingData.experienceLevel,
          onboardingAssessmentScore: onboardingData.assessmentScore || 0,
          onboardingAssessmentAnswers: onboardingData.assessmentAnswers,
          onboardingTimeSpent: onboardingData.timeSpent,
          recommendedModule: onboardingData.recommendedModule,
          learningGoals: onboardingData.learningGoals,
          dailyGoal: onboardingData.dailyGoal,
          studySchedule: onboardingData.studySchedule,
          onboardingCompleted: true,
          onboardingCompletedDate: new Date().toISOString()
        } : prev.user
      }));
      
      if (auth.currentUser && !gameState.isGuestUser) {
        const userId = auth.currentUser.uid;
        const userRef = doc(db, "users", userId);
        
        // Batch Firebase operations for better performance
        const updateData = {
          professionCategory: onboardingData.professionCategory,
          professionRole: onboardingData.professionRole,
          experienceLevel: onboardingData.experienceLevel,
          onboardingAssessmentScore: onboardingData.assessmentScore || 0,
          onboardingAssessmentAnswers: onboardingData.assessmentAnswers,
          onboardingTimeSpent: onboardingData.timeSpent,
          recommendedModule: onboardingData.recommendedModule,
          learningGoals: onboardingData.learningGoals,
          dailyGoal: onboardingData.dailyGoal,
          studySchedule: onboardingData.studySchedule,
          onboardingCompleted: true,
          onboardingCompletedDate: new Date().toISOString(),
          lastUpdated: new Date().toISOString()
        };
        
        // Update Firebase with optimized single write operation
        await setDoc(userRef, updateData, { merge: true });
        
        console.log('✅ useGameState: Onboarding data updated successfully, onboardingCompleted set to true');
        
        // Create welcome notification in background (non-blocking)
        setTimeout(async () => {
          try {
          } catch (notifError) {
            console.warn('⚠️ Failed to create welcome notification (non-critical):', notifError);
          }
        }, 1000);
        
      } else if (gameState.isGuestUser) {
        // Store onboarding data in localStorage for guest users
        localStorage.setItem('ecg-guest-onboarding', JSON.stringify(onboardingData));
        console.log('✅ Guest onboarding data stored locally');
      }
      
    } catch (error) {
      console.error('❌ Error updating onboarding data:', error);
      // Don't show error toast in Android as it might cause additional UI issues
      if (typeof window !== 'undefined' && !window.navigator.userAgent.includes('Android')) {
        toast({
          title: "Setup Error",
          description: "Failed to save your preferences. Please try again.",
          variant: "destructive",
        });
      }
    }
  }, [gameState.isGuestUser]);

  // Heart shop functions
  const showHeartShop = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      showHeartShop: true
    }));
  }, []);

  const hideHeartShop = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      showHeartShop: false
    }));
  }, []);

  const handleHeartPurchaseSuccess = useCallback(async (heartsReceived: number) => {
    try {
      // Update hearts in gameState
      setGameState(prev => ({
        ...prev,
        user: prev.user ? {
          ...prev.user,
          hearts: Math.min(5, (prev.user.hearts || 0) + heartsReceived)
        } : null,
        showHeartShop: false // Hide the shop after successful purchase
      }));

      // Show success message
      toast({
        title: '💖 Hearts Purchased!',
        description: `Successfully added ${heartsReceived} hearts. Keep learning!`,
        variant: 'default',
      });

      console.log(`💖 Heart purchase successful: +${heartsReceived} hearts`);
    } catch (error) {
      console.error('❌ Error handling heart purchase:', error);
    }
  }, []);

  // Add XP to user (for legacy compatibility)
  const addXP = useCallback(async (amount: number, reason?: string) => {
    if (!gameState.user) {
      console.warn('⚠️ Cannot add XP: No user logged in');
      return;
    }

    try {
      const previousXP = gameState.user.xp || 0;
      const newXP = Math.max(0, previousXP + amount);
      setGameState(prev => ({
        ...prev,
        user: prev.user ? { ...prev.user, xp: newXP } : prev.user
      }));

      // Update Firebase if authenticated
      if (auth.currentUser && !gameState.isGuestUser) {
        const userRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userRef, { 
          xp: newXP, 
          pulsepoints: Math.max(0, gameState.user.pulsepoints || 0),
          updatedAt: new Date().toISOString()
        });
      }

      // Trigger reward popup (XP popups are disabled in rewardStore by default)
      useRewardStore.getState().addReward('xp', amount, reason, previousXP);

      console.log(`✅ Added ${amount} XP${reason ? ` (${reason})` : ''}`);
    } catch (error) {
      console.error('❌ Error adding XP:', error);
    }
  }, [gameState.user, gameState.isGuestUser]);

  // Add gems to user (for legacy compatibility)
  const addGems = useCallback(async (amount: number, reason?: string) => {
    if (!gameState.user) {
      console.warn('⚠️ Cannot add gems: No user logged in');
      return;
    }

    try {
      const previousGems = gameState.user.gems || 0;
      const newGems = Math.max(0, previousGems + amount);
      setGameState(prev => ({
        ...prev,
        user: prev.user ? { ...prev.user, gems: newGems } : prev.user
      }));

      // Update Firebase if authenticated
      if (auth.currentUser && !gameState.isGuestUser) {
        const userRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userRef, { 
          gems: newGems, 
          pulsepoints: Math.max(0, gameState.user.pulsepoints || 0),
          updatedAt: new Date().toISOString()
        });
      }

      // Trigger reward popup for gems
      useRewardStore.getState().addReward('gems', amount, reason, previousGems);

      console.log(`✅ Added ${amount} gems${reason ? ` (${reason})` : ''}`);
    } catch (error) {
      console.error('❌ Error adding gems:', error);
    }
  }, [gameState.user, gameState.isGuestUser]);

  // Spend gems (deduct from user balance)
  const spendGems = useCallback(async (amount: number, reason?: string): Promise<boolean> => {
    if (!gameState.user) {
      console.warn('⚠️ Cannot spend gems: No user logged in');
      return false;
    }

    if (gameState.user.gems < amount) {
      console.warn(`⚠️ Insufficient gems: Need ${amount}, have ${gameState.user.gems}`);
      return false;
    }

    try {
      const newGems = gameState.user.gems - amount;
      setGameState(prev => ({
        ...prev,
        user: prev.user ? { ...prev.user, gems: newGems } : prev.user
      }));

      // Update Firebase if authenticated
      if (auth.currentUser && !gameState.isGuestUser) {
        const userRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userRef, { 
          gems: newGems,
          updatedAt: new Date().toISOString()
        });
      }

      console.log(`✅ Spent ${amount} gems${reason ? ` (${reason})` : ''} - Remaining: ${newGems}`);
      return true;
    } catch (error) {
      console.error('❌ Error spending gems:', error);
      return false;
    }
  }, [gameState.user, gameState.isGuestUser]);

  const addHearts = useCallback(async (amount: number, reason?: string) => {
    if (!gameState.user?.id) {
      console.warn('⚠️ Cannot add hearts: No user ID');
      return;
    }

    try {
      const { heartManager } = await import('@/services/heartManager');
      await heartManager.addHearts(
        amount,
        gameState.user.id,
        gameState.isGuestUser,
        reason
      );
      // Event system handles UI updates
    } catch (error) {
      console.error('❌ Error adding hearts:', error);
    }
  }, [gameState.user, gameState.isGuestUser]);

  const addPulsePoints = useCallback(async (amount: number, reason?: string) => {
    if (!gameState.user) {
      console.warn('⚠️ Cannot add pulsepoints: No user logged in');
      return;
    }

    try {
      const previousPulsePoints = gameState.user.pulsepoints || 0;
      const newPulsePoints = Math.max(0, previousPulsePoints + amount);
      setGameState(prev => ({
        ...prev,
        user: prev.user ? { ...prev.user, pulsepoints: newPulsePoints } : prev.user
      }));

      // Update Firebase if authenticated
      if (auth.currentUser && !gameState.isGuestUser) {
        const userRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userRef, { 
          pulsepoints: newPulsePoints,
          updatedAt: new Date().toISOString()
        });
      }

      // Trigger reward popup for pulsepoints
      useRewardStore.getState().addReward('pulsepoints', amount, reason, previousPulsePoints);

      console.log(`✅ Added ${amount} pulsepoints${reason ? ` (${reason})` : ''} - new total: ${newPulsePoints}`);
    } catch (error) {
      console.error('❌ Error adding pulsepoints:', error);
    }
  }, [gameState.user, gameState.isGuestUser]);

  // Handle shop purchase (for legacy compatibility)
  const handleShopPurchase = useCallback(async (itemId: string, currency?: string, cost?: number, reward?: any) => {
    console.log(`🛒 Shop purchase: ${itemId}`, { currency, cost, reward });
    
    if (!gameState.user?.id) {
      toast({
        title: 'Error',
        description: 'Please sign in to make purchases',
        variant: 'destructive',
      });
      return;
    }

    try {
      // Handle hearts purchase with gems
      if (reward?.type === 'hearts' && currency === 'gems' && cost) {
        const currentGems = gameState.user.gems || 0;

        if (currentGems < cost) {
          toast({
            title: 'Not Enough Gems',
            description: `You need ${cost} gems. You have ${currentGems} gems.`,
            variant: 'destructive',
          });
          return;
        }

        console.log('💎 Purchasing hearts with gems:', { cost, currentGems, heartsToAdd: reward.quantity });

        // Use HeartManager for heart operations
        const { heartManager } = await import('@/services/heartManager');
        
        // Deduct gems FIRST (before adding hearts)
        const newGems = currentGems - cost;
        const userRef = doc(db, 'users', gameState.user.id);
        await updateDoc(userRef, {
          gems: newGems,
          lastUpdated: new Date().toISOString(),
        });

        // Add hearts via HeartManager (syncs to Firebase + emits events)
        const newHeartCount = await heartManager.addHearts(
          reward.quantity || 5,
          gameState.user.id,
          gameState.isGuestUser,
          `Purchased with ${cost} gems`
        );

        console.log('✅ Heart purchase complete:', { newGems, newHeartCount });

        // Update local state with new gems (hearts update via event system)
        setGameState(prev => ({
          ...prev,
          user: prev.user ? {
            ...prev.user,
            gems: newGems,
            hearts: newHeartCount // Update hearts too for immediate sync
          } : null
        }));

        toast({
          title: '💖 Hearts Purchased!',
          description: `You now have ${newHeartCount}/5 hearts! Gems: ${newGems}`,
          variant: 'default',
        });

        // Refresh stats to ensure Firebase sync
        await refreshUserStats();
        
        return;
      }

      // Handle other reward types (gems, xp, etc.)
      if (reward && currency && cost) {
        const updates: Partial<User> = {};
        
        // Deduct currency
        if (currency === 'gems' && gameState.user.gems) {
          updates.gems = Math.max(0, gameState.user.gems - cost);
        } else if (currency === 'xp' && gameState.user.xp) {
          updates.xp = Math.max(0, gameState.user.xp - cost);
        } else if (currency === 'pulsepoints' && gameState.user.pulsepoints) {
          updates.pulsepoints = Math.max(0, gameState.user.pulsepoints - cost);
        }

        // Add reward
        if (reward.type === 'gems') {
          updates.gems = (updates.gems ?? gameState.user.gems ?? 0) + reward.amount;
        } else if (reward.type === 'xp') {
          updates.xp = (updates.xp ?? gameState.user.xp ?? 0) + reward.amount;
        } else if (reward.type === 'hearts') {
          updates.hearts = Math.min(5, (gameState.user.hearts ?? 0) + reward.amount);
        } else if (reward.type === 'pulsepoints') {
          updates.pulsepoints = (updates.pulsepoints ?? gameState.user.pulsepoints ?? 0) + reward.amount;
          console.log(`✅ Adding ${reward.amount} pulsepoints - new total: ${updates.pulsepoints}`);
        }

        // Update Firebase
        if (Object.keys(updates).length > 0) {
          // Always include pulsepoints in updates to ensure it's not lost
          const firebaseUpdates = {
            ...updates,
            pulsepoints: updates.pulsepoints !== undefined ? updates.pulsepoints : (gameState.user.pulsepoints || 0),
            updatedAt: new Date().toISOString()
          };
          await updateDoc(doc(db, 'users', gameState.user.id), firebaseUpdates);
          console.log('💎 Firebase update:', firebaseUpdates);
          
          setGameState(prev => ({
            ...prev,
            user: prev.user ? { ...prev.user, ...updates } : null
          }));

          toast({
            title: '🎉 Purchase Successful!',
            description: `You received ${reward.amount} ${reward.type}!`,
            variant: 'default',
          });
        }
      }
    } catch (error) {
      console.error('❌ Shop purchase error:', error);
      toast({
        title: 'Purchase Failed',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    }
  }, [gameState.user]);

  // Handle using a Pulsepoint (restore all hearts + 1000 gems)
  const usePulsepoint = useCallback(async () => {
    if (!gameState.user?.id) {
      throw new Error('User not authenticated');
    }

    // Import service function properly without hook
    const pulsepointService = await import('@/services/pulsepoints.service');
    
    const result = await pulsepointService.usePulsepointForRewards(
      gameState.user.id,
      gameState.user.hearts || 0,
      gameState.user.gems || 0
    );

    if (result.success) {
      // Update local state
      setGameState(prev => ({
        ...prev,
        user: prev.user ? {
          ...prev.user,
          hearts: result.newHearts,
          gems: result.newGems,
          pulsepoints: result.newPulsepoints
        } : null
      }));
    } else {
      throw new Error('Not enough Pulsepoints');
    }
  }, [gameState.user]);

  // ECG Credit Management Functions
  const initializeECGCredits = useCallback(async () => {
    if (!gameState.user?.id) return;
    
    try {
      const userRef = doc(db, 'users', gameState.user.id);
      const userDoc = await getDoc(userRef);
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        if (userData.ecgCredits === undefined) {
          // Initialize with 5 free credits for new users
          try {
            await updateDoc(userRef, {
              ecgCredits: 5,
              ecgCreditsUsed: 0,
              ecgAnalysisHistory: [],
              pulsepoints: gameState.user.pulsepoints || 0,
              updatedAt: new Date().toISOString()
            });
          } catch (updateError: any) {
            // If Firestore update fails (permissions/offline), just set locally
            console.warn('Could not update ECG credits in Firestore, setting locally:', updateError.message);
          }
          
          setGameState(prev => ({
            ...prev,
            user: prev.user ? {
              ...prev.user,
              ecgCredits: 5,
              ecgCreditsUsed: 0,
              ecgAnalysisHistory: []
            } : null
          }));
        }
      }
    } catch (error: any) {
      console.warn('Error initializing ECG credits (non-critical):', error.message);
    }
  }, [gameState.user?.id]);

  const useECGCredit = useCallback(async (analysisRecord: import('@/types/game').ECGAnalysisRecord) => {
    if (!gameState.user?.id) {
      throw new Error('User not authenticated');
    }
    
    const currentCredits = gameState.user.ecgCredits || 0;
    if (currentCredits <= 0) {
      throw new Error('No ECG credits remaining');
    }
    
    try {
      const userRef = doc(db, 'users', gameState.user.id);
      const newCredits = currentCredits - 1;
      const newUsed = (gameState.user.ecgCreditsUsed || 0) + 1;
      const history = [...(gameState.user.ecgAnalysisHistory || []), analysisRecord];
      
      await updateDoc(userRef, {
        ecgCredits: newCredits,
        ecgCreditsUsed: newUsed,
        ecgAnalysisHistory: history
      });
      
      setGameState(prev => ({
        ...prev,
        user: prev.user ? {
          ...prev.user,
          ecgCredits: newCredits,
          ecgCreditsUsed: newUsed,
          ecgAnalysisHistory: history
        } : null
      }));
      
      return { success: true, remainingCredits: newCredits };
    } catch (error) {
      console.error('Error using ECG credit:', error);
      throw error;
    }
  }, [gameState.user]);

  const purchaseECGCredits = useCallback(async (creditsToAdd: number, cost: number) => {
    if (!gameState.user?.id) {
      throw new Error('User not authenticated');
    }
    
    try {
      // For now, we'll add credits without payment processing
      // In production, this would integrate with payment gateway
      const userRef = doc(db, 'users', gameState.user.id);
      const currentCredits = gameState.user.ecgCredits || 0;
      const newCredits = currentCredits + creditsToAdd;
      
      await updateDoc(userRef, {
        ecgCredits: newCredits,
        pulsepoints: gameState.user.pulsepoints
      });
      
      setGameState(prev => ({
        ...prev,
        user: prev.user ? {
          ...prev.user,
          ecgCredits: newCredits
        } : null
      }));
      
      toast({
        title: "Credits Purchased!",
        description: `Added ${creditsToAdd} ECG analysis credits to your account.`,
      });
      
      return { success: true, newCredits };
    } catch (error) {
      console.error('Error purchasing ECG credits:', error);
      throw error;
    }
  }, [gameState.user]);

  // Initialize ECG credits for authenticated users
  useEffect(() => {
    if (gameState.user?.id && gameState.user.ecgCredits === undefined) {
      initializeECGCredits();
    }
  }, [gameState.user?.id, initializeECGCredits]);

  return { 
    gameState, 
    login, 
    logout, // Add logout function
    skipLogin, 
    completeTask,
    refreshUserStatsImmediately,
    refreshDailyTasks, // Add the new function
    updateUserOnboardingData, // Add new onboarding function
    // Learning functions
    loadLearningProgress,
    completeLearningLesson,
    completeLesson: completeLearningLesson, // Updated alias
    checkAndUnlockNextLesson, // For LessonViewer
    refreshModuleProgress, // For LessonViewer
    updateLearningProgressInState,
    loseHeart,
    // Heart shop functions
    showHeartShop,
    hideHeartShop,
    handleHeartPurchaseSuccess,
    // Heart restored popup
    showHeartRestoredPopup,
    hideHeartRestoredPopup: () => setShowHeartRestoredPopup(false),
    // Legacy compatibility functions
    addXP,
    addGems,
    spendGems,
    addHearts,
    addPulsePoints,
    handleShopPurchase,
    // Pulsepoints
    usePulsepoint,
    // ECG Credits
    useECGCredit,
    purchaseECGCredits,
    initializeECGCredits
  };
};