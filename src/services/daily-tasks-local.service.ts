import type {
  DailyTaskDefinition,
  UserTaskProgress,
  DailyTaskSummary,
  TaskActionEvent,
  TaskUpdateResult
} from '@/types/daily-tasks';
import { DAILY_TASK_TEMPLATES } from '@/data/daily-task-templates';

const STORAGE_PREFIX = 'daily-tasks-';

/**
 * LocalStorage fallback service for Daily Tasks
 * Used when Firebase permissions are not available
 */

export class LocalDailyTaskService {
  /**
   * Get today's tasks from localStorage
   */
  static getTodaysTasks(userId: string): {
    tasks: DailyTaskDefinition[];
    progress: UserTaskProgress;
  } {
    const today = new Date().toISOString().split('T')[0];
    const storageKey = `${STORAGE_PREFIX}${userId}-${today}`;
    
    const stored = localStorage.getItem(storageKey);
    
    if (!stored) {
      // Generate new tasks
      return this.generateDailyTasks(userId, today);
    }
    
    const progress = JSON.parse(stored) as UserTaskProgress;
    const templates = this.getTaskTemplates();
    
    // Merge templates with progress
    const tasks = Object.keys(progress.tasks).map(taskId => {
      const template = templates.find(t => t.id === taskId);
      if (!template) return null;
      
      return {
        ...template,
        progress: progress.tasks[taskId].progress,
        completed: progress.tasks[taskId].completed,
        completedAt: progress.tasks[taskId].completedAt
      };
    }).filter(Boolean) as DailyTaskDefinition[];
    
    return { tasks, progress };
  }

  /**
   * Generate daily tasks
   */
  static generateDailyTasks(userId: string, date: string): {
    tasks: DailyTaskDefinition[];
    progress: UserTaskProgress;
  } {
    const templates = this.getTaskTemplates();
    const userStats = this.getUserStats(userId);
    
    // Select 15 tasks
    const selectedTasks = this.selectTasks(templates, date);
    
    const progress: UserTaskProgress = {
      userId,
      date,
      tasks: {},
      tasksCompleted: 0,
      totalGemsEarned: 0,
      totalXPEarned: 0,
      currentStreak: userStats.currentStreak || 0,
      longestStreak: userStats.longestStreak || 0,
      lastLoginDate: date,
      weeklyTasksCompleted: 0,
      weeklyXPEarned: 0,
      weeklyEventsWon: 0,
      weeklyLessonsCompleted: 0,
      weeklyQuizzesCompleted: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    selectedTasks.forEach(task => {
      progress.tasks[task.id] = {
        progress: 0,
        completed: false,
        rewardClaimed: false
      };
    });
    
    // Save to localStorage
    const storageKey = `${STORAGE_PREFIX}${userId}-${date}`;
    localStorage.setItem(storageKey, JSON.stringify(progress));
    
    return { tasks: selectedTasks, progress };
  }

  /**
   * Update task progress
   */
  static async updateTaskProgress(event: TaskActionEvent): Promise<TaskUpdateResult[]> {
    const today = new Date().toISOString().split('T')[0];
    const storageKey = `${STORAGE_PREFIX}${event.userId}-${today}`;
    
    const stored = localStorage.getItem(storageKey);
    if (!stored) return [];
    
    const progress = JSON.parse(stored) as UserTaskProgress;
    const templates = this.getTaskTemplates();
    const updates: TaskUpdateResult[] = [];
    
    // Find matching tasks and update progress
    Object.keys(progress.tasks).forEach(taskId => {
      const template = templates.find(t => t.id === taskId);
      if (!template || progress.tasks[taskId].completed) return;
      
      // Check if event matches task
      if (this.matchesTask(event, template)) {
        const taskProgress = progress.tasks[taskId];
        const oldProgress = taskProgress.progress;
        
        // Increment progress
        taskProgress.progress = Math.min(
          taskProgress.progress + 1,
          template.requirement.target
        );
        
        // Check if completed
        const justCompleted = !taskProgress.completed && 
                             taskProgress.progress >= template.requirement.target;
        
        if (justCompleted) {
          taskProgress.completed = true;
          taskProgress.completedAt = new Date().toISOString();
          progress.tasksCompleted++;
          progress.totalGemsEarned += template.rewards.gems;
          progress.totalXPEarned += template.rewards.xp;
        }
        
        progress.updatedAt = new Date().toISOString();
        
        updates.push({
          taskId,
          previousProgress: oldProgress,
          newProgress: taskProgress.progress,
          completed: taskProgress.completed,
          justCompleted,
          rewards: justCompleted ? template.rewards : undefined,
          nextMilestone: justCompleted ? undefined : template.requirement.target
        });
      }
    });
    
    // Save updated progress
    localStorage.setItem(storageKey, JSON.stringify(progress));
    
    return updates;
  }

  /**
   * Get daily task summary
   */
  static getDailyTaskSummary(userId: string, date: string): DailyTaskSummary {
    const storageKey = `${STORAGE_PREFIX}${userId}-${date}`;
    const stored = localStorage.getItem(storageKey);
    
    if (!stored) {
      return {
        date,
        totalTasks: 0,
        completedTasks: 0,
        completionRate: 0,
        gemsEarned: 0,
        xpEarned: 0,
        byCategory: {
          quick: { total: 0, completed: 0 },
          core: { total: 0, completed: 0 },
          challenge: { total: 0, completed: 0 }
        },
        streakStatus: {
          current: 0,
          nextMilestone: 3,
          daysUntilMilestone: 3
        }
      };
    }
    
    const progress = JSON.parse(stored) as UserTaskProgress;
    const totalTasks = Object.keys(progress.tasks).length;
    
    return {
      date,
      totalTasks,
      completedTasks: progress.tasksCompleted,
      completionRate: totalTasks > 0 ? (progress.tasksCompleted / totalTasks) * 100 : 0,
      gemsEarned: progress.totalGemsEarned,
      xpEarned: progress.totalXPEarned,
      byCategory: {
        quick: { total: 0, completed: 0 },
        core: { total: 0, completed: 0 },
        challenge: { total: 0, completed: 0 }
      },
      streakStatus: {
        current: progress.currentStreak,
        nextMilestone: [3, 7, 14, 30, 60, 90].find(m => m > progress.currentStreak) || 365,
        daysUntilMilestone: ([3, 7, 14, 30, 60, 90].find(m => m > progress.currentStreak) || 365) - progress.currentStreak
      }
    };
  }

  /**
   * Helper methods
   */
  
  private static getTaskTemplates(): DailyTaskDefinition[] {
    const templates = Object.values(DAILY_TASK_TEMPLATES);
    const now = new Date().toISOString();
    const endOfDay = this.getEndOfDay().toISOString();
    
    return templates.map(template => ({
      ...template,
      createdAt: template.createdAt || now,
      expiresAt: template.expiresAt || endOfDay,
      progress: template.progress || 0,
      completed: template.completed || false,
      isActive: template.isActive !== undefined ? template.isActive : true
    }));
  }

  private static selectTasks(templates: DailyTaskDefinition[], date: string): DailyTaskDefinition[] {
    // Use date as seed for consistent selection
    const seed = date.split('-').join('');
    const rng = this.seededRandom(parseInt(seed));
    
    // Separate by category
    const quick = templates.filter(t => t.category === 'quick');
    const core = templates.filter(t => t.category === 'core');
    const challenge = templates.filter(t => t.category === 'challenge');
    const streak = templates.filter(t => t.category === 'streak');
    
    // Select tasks
    const selected: DailyTaskDefinition[] = [];
    
    // 1 login task
    const loginTask = templates.find(t => t.taskType === 'login');
    if (loginTask) selected.push(loginTask);
    
    // 4 quick wins (excluding login)
    const quickTasks = quick.filter(t => t.taskType !== 'login');
    selected.push(...this.randomSelect(quickTasks, 4, rng));
    
    // 5 core activities
    selected.push(...this.randomSelect(core, 5, rng));
    
    // 3 challenges
    selected.push(...this.randomSelect(challenge, 3, rng));
    
    // 2 streak tasks
    selected.push(...this.randomSelect(streak, 2, rng));
    
    return selected.slice(0, 15); // Cap at 15
  }

  private static randomSelect<T>(arr: T[], count: number, rng: () => number): T[] {
    const shuffled = [...arr].sort(() => rng() - 0.5);
    return shuffled.slice(0, count);
  }

  private static seededRandom(seed: number): () => number {
    let value = seed;
    return () => {
      value = (value * 9301 + 49297) % 233280;
      return value / 233280;
    };
  }

  private static getEndOfDay(): Date {
    const date = new Date();
    date.setHours(23, 59, 59, 999);
    return date;
  }

  private static getUserStats(userId: string) {
    const statsKey = `${STORAGE_PREFIX}stats-${userId}`;
    const stored = localStorage.getItem(statsKey);
    
    if (!stored) {
      return {
        totalTasksCompleted: 0,
        currentStreak: 0,
        longestStreak: 0
      };
    }
    
    return JSON.parse(stored);
  }

  private static matchesTask(event: TaskActionEvent, task: DailyTaskDefinition): boolean {
    // Match by task type and context
    if (event.type === 'login' && task.taskType === 'login') return true;
    if (event.type === 'quiz_completed' && task.taskType === 'quiz') {
      if (task.requirement.context && event.context?.mode) {
        return event.context.mode === task.requirement.context;
      }
      return true;
    }
    if (event.type === 'lesson_completed' && task.taskType === 'lesson') {
      if (task.requirement.context && event.context?.mode) {
        return event.context.mode === task.requirement.context;
      }
      return true;
    }
    if (event.type === 'algorithm_completed' && task.taskType === 'algorithm') {
      if (task.requirement.context && event.context?.mode) {
        return event.context.mode === task.requirement.context;
      }
      return true;
    }
    if (event.type === 'event_participated' && task.taskType === 'event') return true;
    if (event.type === 'event_won' && task.taskType === 'event') return true;
    if (event.type === 'video_watched' && task.taskType === 'video') return true;
    if (event.type === 'flashcard_reviewed' && task.taskType === 'flashcard') return true;
    if (event.type === 'case_completed' && task.taskType === 'case') return true;
    
    return false;
  }
}
