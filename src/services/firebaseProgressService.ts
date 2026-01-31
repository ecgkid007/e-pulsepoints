// Firebase Progress Service
// This service handles all Firebase interactions for user progress tracking

import { doc, getDoc, setDoc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
// import { db } from '@/lib/firebase'; // You'll need to configure this

// Temporary placeholder for db - replace with actual Firebase config
const db = null as any;

export interface UserProgressData {
  userId: string;
  totalLessonsCompleted: number;
  totalModulesCompleted: number;
  currentStreak: number;
  longestStreak: number;
  totalXP: number;
  totalStudyTime: number; // in minutes
  certifications: string[];
  achievements: string[];
  lastActiveDate: string;
  weeklyGoal: number;
  weeklyProgress: number;
  monthlyProgress: number;
  completedLessons: string[];
  completedModules: string[];
  averageScore: number;
  totalQuizzesTaken: number;
  perfectScores: number;
  createdAt: string;
  updatedAt: string;
  profileData: {
    name: string;
    email: string;
    profession: string;
    institution: string;
    yearOfExperience: number;
    specialization: string[];
  };
  preferences: {
    dailyGoal: number;
    notifications: {
      reminders: boolean;
      achievements: boolean;
      weeklyReport: boolean;
    };
    theme: 'light' | 'dark' | 'auto';
    language: string;
  };
  statistics: {
    totalLoginDays: number;
    averageSessionTime: number;
    favoriteTopics: string[];
    weakAreas: string[];
    strongAreas: string[];
    studyPattern: 'morning' | 'afternoon' | 'evening' | 'night';
  };
}

export class FirebaseProgressService {
  
  // Initialize user progress document
  static async initializeUserProgress(userId: string, initialData: Partial<UserProgressData>): Promise<void> {
    try {
      const userRef = doc(db, 'userProgress', userId);
      const defaultData: UserProgressData = {
        userId,
        totalLessonsCompleted: 0,
        totalModulesCompleted: 0,
        currentStreak: 0,
        longestStreak: 0,
        totalXP: 0,
        totalStudyTime: 0,
        certifications: [],
        achievements: [],
        lastActiveDate: new Date().toISOString(),
        weeklyGoal: 5,
        weeklyProgress: 0,
        monthlyProgress: 0,
        completedLessons: [],
        completedModules: [],
        averageScore: 0,
        totalQuizzesTaken: 0,
        perfectScores: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        profileData: {
          name: '',
          email: '',
          profession: '',
          institution: '',
          yearOfExperience: 0,
          specialization: []
        },
        preferences: {
          dailyGoal: 3,
          notifications: {
            reminders: true,
            achievements: true,
            weeklyReport: true
          },
          theme: 'light',
          language: 'en'
        },
        statistics: {
          totalLoginDays: 1,
          averageSessionTime: 0,
          favoriteTopics: [],
          weakAreas: [],
          strongAreas: [],
          studyPattern: 'evening'
        },
        ...initialData
      };

      await setDoc(userRef, defaultData);
    } catch (error) {
      console.error('Error initializing user progress:', error);
      throw error;
    }
  }

  // Get user progress
  static async getUserProgress(userId: string): Promise<UserProgressData | null> {
    try {
      const userRef = doc(db, 'userProgress', userId);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        return userSnap.data() as UserProgressData;
      } else {
        // Initialize with default data if user doesn't exist
        await this.initializeUserProgress(userId, {});
        return await this.getUserProgress(userId);
      }
    } catch (error) {
      console.error('Error getting user progress:', error);
      return null;
    }
  }

  // Update lesson completion
  static async updateLessonCompletion(
    userId: string, 
    lessonId: string, 
    moduleId: string, 
    score: number, 
    timeSpent: number,
    xpEarned: number
  ): Promise<void> {
    try {
      const userRef = doc(db, 'userProgress', userId);
      const currentProgress = await this.getUserProgress(userId);
      
      if (!currentProgress) return;

      const updates: any = {
        updatedAt: new Date().toISOString(),
        lastActiveDate: new Date().toISOString(),
        totalStudyTime: increment(timeSpent),
        totalXP: increment(xpEarned),
        totalQuizzesTaken: increment(1)
      };

      // Add lesson to completed if not already there
      if (!currentProgress.completedLessons.includes(lessonId)) {
        updates.completedLessons = [...currentProgress.completedLessons, lessonId];
        updates.totalLessonsCompleted = increment(1);
        updates.weeklyProgress = increment(1);
        updates.monthlyProgress = increment(1);
      }

      // Update average score
      const newTotalQuizzes = currentProgress.totalQuizzesTaken + 1;
      const newAverageScore = Math.round(
        ((currentProgress.averageScore * currentProgress.totalQuizzesTaken) + score) / newTotalQuizzes
      );
      updates.averageScore = newAverageScore;

      // Track perfect scores
      if (score >= 95) {
        updates.perfectScores = increment(1);
      }

      // Update streak
      const today = new Date().toDateString();
      const lastActive = new Date(currentProgress.lastActiveDate).toDateString();
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      if (lastActive === today) {
        // Same day, don't update streak
      } else if (lastActive === yesterday.toDateString()) {
        // Consecutive day
        updates.currentStreak = increment(1);
        if (currentProgress.currentStreak + 1 > currentProgress.longestStreak) {
          updates.longestStreak = currentProgress.currentStreak + 1;
        }
      } else {
        // Streak broken
        updates.currentStreak = 1;
      }

      await updateDoc(userRef, updates);

      // Log activity
      await this.logActivity(userId, 'lesson_completed', {
        lessonId,
        moduleId,
        score,
        timeSpent,
        xpEarned
      });

    } catch (error) {
      console.error('Error updating lesson completion:', error);
      throw error;
    }
  }

  // Update module completion
  static async updateModuleCompletion(userId: string, moduleId: string): Promise<void> {
    try {
      const userRef = doc(db, 'userProgress', userId);
      const currentProgress = await this.getUserProgress(userId);
      
      if (!currentProgress || currentProgress.completedModules.includes(moduleId)) {
        return;
      }

      const updates = {
        completedModules: [...currentProgress.completedModules, moduleId],
        totalModulesCompleted: increment(1),
        updatedAt: new Date().toISOString()
      };

      await updateDoc(userRef, updates);

      // Log activity
      await this.logActivity(userId, 'module_completed', { moduleId });

    } catch (error) {
      console.error('Error updating module completion:', error);
      throw error;
    }
  }

  // Add achievement
  static async addAchievement(userId: string, achievementId: string): Promise<void> {
    try {
      const userRef = doc(db, 'userProgress', userId);
      const currentProgress = await this.getUserProgress(userId);
      
      if (!currentProgress || currentProgress.achievements.includes(achievementId)) {
        return;
      }

      const updates = {
        achievements: [...currentProgress.achievements, achievementId],
        updatedAt: new Date().toISOString()
      };

      await updateDoc(userRef, updates);

      // Log activity
      await this.logActivity(userId, 'achievement_earned', { achievementId });

    } catch (error) {
      console.error('Error adding achievement:', error);
      throw error;
    }
  }

  // Update user preferences
  static async updatePreferences(userId: string, preferences: Partial<UserProgressData['preferences']>): Promise<void> {
    try {
      const userRef = doc(db, 'userProgress', userId);
      const currentProgress = await this.getUserProgress(userId);
      
      if (!currentProgress) return;

      const updates = {
        preferences: { ...currentProgress.preferences, ...preferences },
        updatedAt: new Date().toISOString()
      };

      await updateDoc(userRef, updates);

    } catch (error) {
      console.error('Error updating preferences:', error);
      throw error;
    }
  }

  // Reset weekly progress (call this weekly)
  static async resetWeeklyProgress(userId: string): Promise<void> {
    try {
      const userRef = doc(db, 'userProgress', userId);
      
      const updates = {
        weeklyProgress: 0,
        updatedAt: new Date().toISOString()
      };

      await updateDoc(userRef, updates);

    } catch (error) {
      console.error('Error resetting weekly progress:', error);
      throw error;
    }
  }

  // Log user activity
  static async logActivity(userId: string, activityType: string, data: any): Promise<void> {
    try {
      const activityRef = doc(db, 'userActivities', `${userId}_${Date.now()}`);
      
      await setDoc(activityRef, {
        userId,
        activityType,
        data,
        timestamp: serverTimestamp(),
        createdAt: new Date().toISOString()
      });

    } catch (error) {
      console.error('Error logging activity:', error);
      // Don't throw here as it's not critical
    }
  }

  // Get user activity feed
  static async getUserActivities(userId: string, limit: number = 10): Promise<any[]> {
    try {
      // Implementation depends on your query needs
      // This is a placeholder for activity retrieval
      return [];
    } catch (error) {
      console.error('Error getting user activities:', error);
      return [];
    }
  }

  // Update daily login
  static async updateDailyLogin(userId: string): Promise<void> {
    try {
      const userRef = doc(db, 'userProgress', userId);
      
      const updates = {
        'statistics.totalLoginDays': increment(1),
        lastActiveDate: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await updateDoc(userRef, updates);

      // Log activity
      await this.logActivity(userId, 'daily_login', {});

    } catch (error) {
      console.error('Error updating daily login:', error);
      throw error;
    }
  }

  // Get leaderboard data
  static async getLeaderboard(type: 'xp' | 'streak' | 'lessons', limit: number = 10): Promise<any[]> {
    try {
      // Implementation for leaderboard queries
      // This would require proper Firestore queries
      return [];
    } catch (error) {
      console.error('Error getting leaderboard:', error);
      return [];
    }
  }
}

export default FirebaseProgressService;