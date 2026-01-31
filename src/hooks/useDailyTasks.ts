import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { db, auth } from '@/firebase';
import type {
  DailyTaskDefinition,
  UserTaskProgress,
  DailyTaskSummary
} from '@/types/daily-tasks';
import {
  generateDailyTasks,
  getTodaysTasks,
  getDailyTaskSummary,
  claimTaskReward
} from '@/services/daily-tasks.service';
import { toast } from '@/components/ui/use-toast';

export interface UseDailyTasksReturn {
  tasks: DailyTaskDefinition[];
  progress: UserTaskProgress | null;
  summary: DailyTaskSummary | null;
  loading: boolean;
  error: string | null;
  isGuestUser: boolean;
  refreshTasks: () => Promise<void>;
  claimReward: (taskId: string) => Promise<{ success: boolean; rewards?: any; error?: string }>;
  getTaskById: (taskId: string) => DailyTaskDefinition | undefined;
  getCompletedTasks: () => DailyTaskDefinition[];
  getIncompleteTasks: () => DailyTaskDefinition[];
  getTasksByCategory: (category: DailyTaskDefinition['category']) => DailyTaskDefinition[];
}

/**
 * React hook for managing daily tasks
 * Fetches tasks, tracks progress, and provides real-time updates
 */
export function useDailyTasks(): UseDailyTasksReturn {
  const [tasks, setTasks] = useState<DailyTaskDefinition[]>([]);
  const [progress, setProgress] = useState<UserTaskProgress | null>(null);
  const [summary, setSummary] = useState<DailyTaskSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get userId from Firebase auth or fallback to localStorage guest ID
  const firebaseUserId = auth.currentUser?.uid;
  const guestId = typeof window !== 'undefined' ? localStorage.getItem('ecg-guest-id') : null;
  const userId = firebaseUserId || guestId || 'guest-user';
  const today = new Date().toISOString().split('T')[0];

  /**
   * Load today's tasks and set up real-time listener
   */
  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('📋 Loading daily tasks for', userId, '(Firebase:', !!firebaseUserId, 'Guest:', !!guestId, ')');

      // Fetch today's tasks
      const { tasks: dailyTasks, progress: taskProgress } = await getTodaysTasks(userId);
      
      setTasks(dailyTasks);
      setProgress(taskProgress);

      // Get summary
      const taskSummary = await getDailyTaskSummary(userId, today);
      setSummary(taskSummary);

      console.log('✅ Loaded', dailyTasks.length, 'tasks');
      console.log('📊 Progress:', taskProgress.tasksCompleted, 'completed');

    } catch (err) {
      console.error('❌ Failed to load daily tasks:', err);
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
      
      toast({
        title: 'Failed to Load Tasks',
        description: 'Could not load your daily tasks. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  }, [userId, today]);

  /**
   * Set up real-time listener for task progress
   */
  useEffect(() => {
    if (!userId) return;

    const progressRef = doc(db, 'dailyTasks', userId, 'progress', today);
    
    console.log('👂 Setting up real-time listener for task progress');

    const unsubscribe = onSnapshot(
      progressRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const updatedProgress = snapshot.data() as UserTaskProgress;
          setProgress(updatedProgress);

          // Update tasks with new progress
          setTasks(prevTasks => 
            prevTasks.map(task => ({
              ...task,
              progress: updatedProgress.tasks[task.id]?.progress || 0,
              completed: updatedProgress.tasks[task.id]?.completed || false,
              completedAt: updatedProgress.tasks[task.id]?.completedAt
            }))
          );

          console.log('🔄 Task progress updated:', updatedProgress.tasksCompleted, 'completed');
        }
      },
      (error) => {
        console.error('❌ Real-time listener error:', error);
      }
    );

    return () => {
      console.log('👋 Cleaning up real-time listener');
      unsubscribe();
    };
  }, [userId, today]);

  /**
   * Load tasks on mount and when user changes
   */
  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  /**
   * Refresh tasks manually
   */
  const refreshTasks = useCallback(async () => {
    await loadTasks();
  }, [loadTasks]);

  /**
   * Get task by ID
   */
  const getTaskById = useCallback((taskId: string) => {
    return tasks.find(task => task.id === taskId);
  }, [tasks]);

  /**
   * Get completed tasks
   */
  const getCompletedTasks = useCallback(() => {
    return tasks.filter(task => task.completed);
  }, [tasks]);

  /**
   * Get incomplete tasks
   */
  const getIncompleteTasks = useCallback(() => {
    return tasks.filter(task => !task.completed);
  }, [tasks]);

  /**
   * Get tasks by category
   */
  const getTasksByCategory = useCallback((category: DailyTaskDefinition['category']) => {
    return tasks.filter(task => task.category === category);
  }, [tasks]);

  /**
   * Claim reward for a completed task
   */
  const claimReward = useCallback(async (taskId: string) => {
    try {
      console.log(`🎁 Claiming reward for task: ${taskId}`);
      
      const result = await claimTaskReward(userId, taskId);
      
      if (result.success) {
        // Refresh tasks to show updated claimed status
        await loadTasks();
        
        toast({
          title: '🎉 Rewards Claimed!',
          description: `You earned ${result.rewards?.gems || 0} gems and ${result.rewards?.xp || 0} XP!`,
          variant: 'default'
        });
      } else {
        toast({
          title: 'Already Claimed',
          description: result.error || 'You have already claimed rewards for this task.',
          variant: 'destructive'
        });
      }
      
      return result;
    } catch (error) {
      console.error('❌ Failed to claim reward:', error);
      toast({
        title: 'Claim Failed',
        description: 'Unable to claim rewards. Please try again.',
        variant: 'destructive'
      });
      return { success: false, error: 'Failed to claim reward' };
    }
  }, [userId, loadTasks]);

  return {
    tasks,
    progress,
    summary,
    loading,
    error,
    isGuestUser: !firebaseUserId,
    refreshTasks,
    claimReward,
    getTaskById,
    getCompletedTasks,
    getIncompleteTasks,
    getTasksByCategory
  };
}
