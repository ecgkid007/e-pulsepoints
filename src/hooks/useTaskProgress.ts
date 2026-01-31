import { useCallback } from 'react';
import { auth } from '@/firebase';
import type { TaskActionEvent } from '@/types/daily-tasks';
import { updateTaskProgress } from '@/services/daily-tasks.service';
import { toast } from '@/components/ui/use-toast';
import { useRewardStore } from '@/stores/rewardStore';

// Custom event for task completion notifications
export const TASK_COMPLETED_EVENT = 'taskCompleted';

export interface TaskCompletedDetail {
  gems: number;
  xp: number;
  taskName?: string;
  taskType?: string;
}

export interface UseTaskProgressReturn {
  trackQuizCompletion: (mode: string, score: number) => Promise<void>;
  trackLessonCompletion: (lessonId: string, difficulty: string) => Promise<void>;
  trackAlgorithmCompletion: (algorithmId: string, score: number, category: string) => Promise<void>;
  trackEventParticipation: (eventId: string, placement?: number) => Promise<void>;
  trackVideoWatch: (videoId: string) => Promise<void>;
  trackFlashcardReview: (count: number) => Promise<void>;
  trackCaseCompletion: (caseId: string, score: number) => Promise<void>;
  trackLogin: () => Promise<void>;
  trackDigitalProductPurchase: (productId: string, productType: string) => Promise<void>;
  trackCommunityAction: (actionType: 'post' | 'reply' | 'like' | 'invite', contentId?: string) => Promise<void>;
}

/**
 * React hook for tracking task progress
 * Provides helper functions to track various user actions
 */
export function useTaskProgress(): UseTaskProgressReturn {
  // Get userId from Firebase auth or fallback to localStorage guest ID
  const firebaseUserId = auth.currentUser?.uid;
  const guestId = typeof window !== 'undefined' ? localStorage.getItem('ecg-guest-id') : null;
  const userId = firebaseUserId || guestId || 'guest-user';
  const { addReward } = useRewardStore();

  /**
   * Track quiz completion (any mode)
   */
  const trackQuizCompletion = useCallback(async (mode: string, score: number) => {
    try {
      console.log(`📝 Tracking quiz completion for ${userId}: ${mode}, score: ${score}%`);

      const event: TaskActionEvent = {
        type: 'quiz_completed',
        userId,
        timestamp: new Date().toISOString(),
        context: {
          mode,
          score,
          isPerfect: score === 100
        }
      };

      const updates = await updateTaskProgress(event);

      // Show sliding notification for completed tasks
      if (updates.some(u => u.justCompleted)) {
        const completedTasks = updates.filter(u => u.justCompleted);
        const totalGems = completedTasks.reduce((sum, u) => sum + (u.rewards?.gems || 0), 0);
        const totalXP = completedTasks.reduce((sum, u) => sum + (u.rewards?.xp || 0), 0);
        const taskName = mode.includes('boost') ? 'Boost Mode Quiz' : 'Quiz Task';

        // Dispatch custom event for notification
        const detail: TaskCompletedDetail = { 
          gems: totalGems, 
          xp: totalXP,
          taskName: taskName,
          taskType: mode.includes('boost') ? 'boost-mode' : 'quiz'
        };
        console.log('🎯 Dispatching task completion event:', detail);
        window.dispatchEvent(new CustomEvent(TASK_COMPLETED_EVENT, { detail }));
      }

      console.log(`✅ Updated ${updates.length} tasks`);
    } catch (error) {
      console.error('❌ Failed to track quiz completion:', error);
    }
  }, [userId]);

  /**
   * Track lesson completion
   */
  const trackLessonCompletion = useCallback(async (lessonId: string, difficulty: string) => {
    try{
      console.log(`📚 Tracking lesson completion: ${lessonId}, difficulty: ${difficulty}`);

      const event: TaskActionEvent = {
        type: 'lesson_completed',
        userId,
        timestamp: new Date().toISOString(),
        context: {
          lessonId,
          mode: difficulty // Using mode field for difficulty
        }
      };

      const updates = await updateTaskProgress(event);

      // Show sliding notification for completed tasks
      if (updates.some(u => u.justCompleted)) {
        const completedTasks = updates.filter(u => u.justCompleted);
        const totalGems = completedTasks.reduce((sum, u) => sum + (u.rewards?.gems || 0), 0);
        const totalXP = completedTasks.reduce((sum, u) => sum + (u.rewards?.xp || 0), 0);
        const taskName = 'Lesson Task';

        // Dispatch custom event for notification
        const detail: TaskCompletedDetail = { 
          gems: totalGems, 
          xp: totalXP,
          taskName: taskName,
          taskType: 'learn-mode'
        };
        console.log('🎯 Dispatching lesson completion event:', detail);
        window.dispatchEvent(new CustomEvent(TASK_COMPLETED_EVENT, { detail }));
      }

      console.log(`✅ Updated ${updates.length} tasks`);
    } catch (error) {
      console.error('❌ Failed to track lesson completion:', error);
    }
  }, [userId]);

  /**
   * Track algorithm completion
   */
  const trackAlgorithmCompletion = useCallback(async (
    algorithmId: string,
    score: number,
    category: string
  ) => {
    try {
      console.log(`🔄 Tracking algorithm completion: ${algorithmId}, score: ${score}%`);

      const event: TaskActionEvent = {
        type: 'algorithm_completed',
        userId,
        timestamp: new Date().toISOString(),
        context: {
          algorithmId,
          score,
          mode: category // Using mode field for category
        }
      };

      const updates = await updateTaskProgress(event);

      // Show sliding notification for completed tasks
      if (updates.some(u => u.justCompleted)) {
        const completedTasks = updates.filter(u => u.justCompleted);
        const totalGems = completedTasks.reduce((sum, u) => sum + (u.rewards?.gems || 0), 0);
        const totalXP = completedTasks.reduce((sum, u) => sum + (u.rewards?.xp || 0), 0);
        const taskName = 'Algorithm Task'; // TaskUpdateResult doesn't have title property

        // Dispatch custom event for notification
        const detail: TaskCompletedDetail = { 
          gems: totalGems, 
          xp: totalXP,
          taskName: taskName,
          taskType: 'algorithm'
        };
        window.dispatchEvent(new CustomEvent(TASK_COMPLETED_EVENT, { detail }));
      }

      console.log(`✅ Updated ${updates.length} tasks`);
    } catch (error) {
      console.error('❌ Failed to track algorithm completion:', error);
    }
  }, [userId]);

  /**
   * Track event participation/win
   */
  const trackEventParticipation = useCallback(async (eventId: string, placement?: number) => {
    try {
      const isWin = placement && placement <= 3;
      console.log(`🎪 Tracking event: ${eventId}, placement: ${placement}, win: ${isWin}`);

      const event: TaskActionEvent = {
        type: isWin ? 'event_won' : 'event_participated',
        userId,
        timestamp: new Date().toISOString(),
        context: {
          eventId,
          mode: placement === 1 ? 'first' : placement && placement <= 3 ? 'top3' : undefined
        }
      };

      const updates = await updateTaskProgress(event);

      // Show sliding notification for completed tasks
      if (updates.some(u => u.justCompleted)) {
        const completedTasks = updates.filter(u => u.justCompleted);
        const totalGems = completedTasks.reduce((sum, u) => sum + (u.rewards?.gems || 0), 0);
        const totalXP = completedTasks.reduce((sum, u) => sum + (u.rewards?.xp || 0), 0);
        const taskName = 'Event Task'; // TaskUpdateResult doesn't have title property

        // Dispatch custom event for notification
        const detail: TaskCompletedDetail = { 
          gems: totalGems, 
          xp: totalXP,
          taskName: taskName,
          taskType: 'event'
        };
        window.dispatchEvent(new CustomEvent(TASK_COMPLETED_EVENT, { detail }));
      }

      console.log(`✅ Updated ${updates.length} tasks`);
    } catch (error) {
      console.error('❌ Failed to track event participation:', error);
    }
  }, [userId]);

  /**
   * Track video watch
   */
  const trackVideoWatch = useCallback(async (videoId: string) => {
    try {
      console.log(`🎥 Tracking video watch: ${videoId}`);

      const event: TaskActionEvent = {
        type: 'video_watched',
        userId,
        timestamp: new Date().toISOString(),
        context: {
          eventId: videoId // Using eventId field for videoId
        }
      };

      const updates = await updateTaskProgress(event);

      // Show sliding notification for completed tasks
      if (updates.some(u => u.justCompleted)) {
        const completedTasks = updates.filter(u => u.justCompleted);
        const totalGems = completedTasks.reduce((sum, u) => sum + (u.rewards?.gems || 0), 0);
        const totalXP = completedTasks.reduce((sum, u) => sum + (u.rewards?.xp || 0), 0);
        const taskName = 'Video Task';

        // Dispatch custom event for notification
        const detail: TaskCompletedDetail = { 
          gems: totalGems, 
          xp: totalXP,
          taskName: taskName,
          taskType: 'video'
        };
        window.dispatchEvent(new CustomEvent(TASK_COMPLETED_EVENT, { detail }));
      }

      console.log(`✅ Updated ${updates.length} tasks`);
    } catch (error) {
      console.error('❌ Failed to track video watch:', error);
    }
  }, [userId]);

  /**
   * Track flashcard review
   */
  const trackFlashcardReview = useCallback(async (count: number = 1) => {
    try {
      console.log(`🎴 Tracking flashcard review: ${count} cards`);

      // Track each flashcard individually to increment progress
      for (let i = 0; i < count; i++) {
        const event: TaskActionEvent = {
          type: 'flashcard_reviewed',
          userId,
          timestamp: new Date().toISOString(),
          context: {
            mode: 'learning-mode'
          }
        };

        await updateTaskProgress(event);
      }

      console.log(`✅ Tracked ${count} flashcard reviews`);
    } catch (error) {
      console.error('❌ Failed to track flashcard review:', error);
    }
  }, [userId]);

  /**
   * Track case study completion
   */
  const trackCaseCompletion = useCallback(async (caseId: string, score: number) => {
    try {
      console.log(`🏥 Tracking case completion: ${caseId}, score: ${score}%`);

      const event: TaskActionEvent = {
        type: 'case_completed',
        userId,
        timestamp: new Date().toISOString(),
        context: {
          eventId: caseId,
          score
        }
      };

      const updates = await updateTaskProgress(event);

      if (updates.some(u => u.justCompleted)) {
        const completedTasks = updates.filter(u => u.justCompleted);
        const totalGems = completedTasks.reduce((sum, u) => sum + (u.rewards?.gems || 0), 0);
        const totalXP = completedTasks.reduce((sum, u) => sum + (u.rewards?.xp || 0), 0);

        toast({
          title: '🎉 Task Completed!',
          description: `Earned ${totalGems} gems and ${totalXP} XP`,
        });
      }

      console.log(`✅ Updated ${updates.length} tasks`);
    } catch (error) {
      console.error('❌ Failed to track case completion:', error);
    }
  }, [userId]);

  /**
   * Track daily login
   */
  const trackLogin = useCallback(async () => {
    try {
      console.log('🎁 Tracking daily login');

      const event: TaskActionEvent = {
        type: 'login',
        userId,
        timestamp: new Date().toISOString()
      };

      const updates = await updateTaskProgress(event);

      if (updates.some(u => u.justCompleted)) {
        const completedTasks = updates.filter(u => u.justCompleted);
        const totalGems = completedTasks.reduce((sum, u) => sum + (u.rewards?.gems || 0), 0);
        const totalXP = completedTasks.reduce((sum, u) => sum + (u.rewards?.xp || 0), 0);

        toast({
          title: '🎁 Daily Login Reward!',
          description: `Earned ${totalGems} gems and ${totalXP} XP`,
        });
      }

      console.log(`✅ Login tracked`);
    } catch (error) {
      console.error('❌ Failed to track login:', error);
    }
  }, [userId]);

  /**
   * Track digital product purchase
   */
  const trackDigitalProductPurchase = useCallback(async (productId: string, productType: string) => {
    try {
      console.log(`🛒 Tracking digital product purchase: ${productId}`);

      const event: TaskActionEvent = {
        type: 'digital_product_purchased',
        userId,
        timestamp: new Date().toISOString(),
        context: {
          eventId: productId,
          mode: productType
        }
      };

      const updates = await updateTaskProgress(event);

      // Show sliding notification for completed tasks
      if (updates.some(u => u.justCompleted)) {
        const completedTasks = updates.filter(u => u.justCompleted);
        const totalGems = completedTasks.reduce((sum, u) => sum + (u.rewards?.gems || 0), 0);
        const totalXP = completedTasks.reduce((sum, u) => sum + (u.rewards?.xp || 0), 0);

        // Dispatch custom event for notification
        const detail: TaskCompletedDetail = { 
          gems: totalGems, 
          xp: totalXP,
          taskName: 'Digital Product Purchase',
          taskType: 'digital-product'
        };
        console.log('🎯 Dispatching task completion event:', detail);
        window.dispatchEvent(new CustomEvent(TASK_COMPLETED_EVENT, { detail }));
      }

      console.log(`✅ Updated ${updates.length} tasks`);
    } catch (error) {
      console.error('❌ Failed to track digital product purchase:', error);
    }
  }, [userId]);

  /**
   * Track community actions (post, reply, like, invite)
   */
  const trackCommunityAction = useCallback(async (
    actionType: 'post' | 'reply' | 'like' | 'invite',
    contentId?: string
  ) => {
    try {
      console.log(`👥 Tracking community action: ${actionType}`);

      const eventTypeMap = {
        post: 'community_post_created',
        reply: 'community_reply_created',
        like: 'community_post_liked',
        invite: 'community_invite_sent'
      };

      const event: TaskActionEvent = {
        type: eventTypeMap[actionType] as any,
        userId,
        timestamp: new Date().toISOString(),
        context: contentId ? { eventId: contentId } : undefined
      };

      const updates = await updateTaskProgress(event);

      // Show sliding notification for completed tasks
      if (updates.some(u => u.justCompleted)) {
        const completedTasks = updates.filter(u => u.justCompleted);
        const totalGems = completedTasks.reduce((sum, u) => sum + (u.rewards?.gems || 0), 0);
        const totalXP = completedTasks.reduce((sum, u) => sum + (u.rewards?.xp || 0), 0);

        // Dispatch custom event for notification
        const detail: TaskCompletedDetail = { 
          gems: totalGems, 
          xp: totalXP,
          taskName: `Community ${actionType.charAt(0).toUpperCase() + actionType.slice(1)}`,
          taskType: `community-${actionType}`
        };
        console.log('🎯 Dispatching task completion event:', detail);
        window.dispatchEvent(new CustomEvent(TASK_COMPLETED_EVENT, { detail }));
      }

      console.log(`✅ Updated ${updates.length} tasks`);
    } catch (error) {
      console.error('❌ Failed to track community action:', error);
    }
  }, [userId]);

  return {
    trackQuizCompletion,
    trackLessonCompletion,
    trackAlgorithmCompletion,
    trackEventParticipation,
    trackVideoWatch,
    trackFlashcardReview,
    trackCaseCompletion,
    trackLogin,
    trackDigitalProductPurchase,
    trackCommunityAction
  };
}
