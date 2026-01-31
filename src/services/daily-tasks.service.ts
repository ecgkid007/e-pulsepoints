import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  query, 
  where,
  orderBy,
  Timestamp,
  writeBatch
} from 'firebase/firestore';
import { db } from '@/firebase';
import { DAILY_TASK_TEMPLATES } from '@/data/daily-task-templates';
import { LocalDailyTaskService } from './daily-tasks-local.service';
import type {
  DailyTaskDefinition,
  UserTaskProgress,
  TaskActionEvent,
  TaskUpdateResult,
  DailyTaskSummary,
  WeeklyMission,
  StreakMilestone,
  TaskRewards
} from '@/types/daily-tasks';

// Feature flag for localStorage fallback (set to false now that Firebase rules are deployed)
const USE_LOCAL_FALLBACK = false;

/**
 * Firebase Service for Daily Task System
 * Manages task generation, progress tracking, and rewards
 */

// ========================================
// TASK GENERATION
// ========================================

/**
 * Generate daily tasks for a user
 * Should be called at midnight UTC or on first login of the day
 */
export async function generateDailyTasks(
  userId: string,
  date: string // YYYY-MM-DD
): Promise<DailyTaskDefinition[]> {
  try {
    console.log(`🎯 Generating daily tasks for ${userId} on ${date}`);
    
    // Get user's task history to avoid repetition
    console.log('📊 Getting user stats...');
    const userStats = await getUserTaskStats(userId);
    console.log('✅ User stats loaded:', userStats);
    
    // Get available task definitions
    console.log('📚 Loading task templates...');
    const taskTemplates = await getTaskTemplates();
    console.log(`✅ Loaded ${taskTemplates.length} task templates`);
    
    // Select 15 tasks using smart algorithm
    console.log('🎲 Selecting tasks...');
    const selectedTasks = selectTasksForUser(taskTemplates, userStats, date);
    console.log(`✅ Selected ${selectedTasks.length} tasks`);
    
    // Save to Firestore
    const progressRef = doc(db, 'dailyTasks', userId, 'progress', date);
    const taskProgress: UserTaskProgress = {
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
    
    // Initialize task progress
    selectedTasks.forEach(task => {
      taskProgress.tasks[task.id] = {
        progress: 0,
        completed: false,
        rewardClaimed: false
      };
    });
    
    await setDoc(progressRef, taskProgress);
    
    console.log(`✅ Generated ${selectedTasks.length} daily tasks`);
    return selectedTasks;
    
  } catch (error) {
    console.error('❌ Failed to generate daily tasks:', error);
    throw error;
  }
}

/**
 * Get task templates from imported definitions
 */
async function getTaskTemplates(): Promise<DailyTaskDefinition[]> {
  // Get all task templates and add dynamic fields
  const templates = Object.values(DAILY_TASK_TEMPLATES);
  const now = new Date().toISOString();
  const endOfDay = getEndOfDay().toISOString();
  
  return templates.map(template => ({
    ...template,
    createdAt: template.createdAt || now,
    expiresAt: template.expiresAt || endOfDay,
    progress: template.progress || 0,
    completed: template.completed || false,
    isActive: template.isActive !== undefined ? template.isActive : true
  }));
}

// Old inline templates replaced - keeping this comment for reference
/*
async function getTaskTemplates_OLD(): Promise<DailyTaskDefinition[]> {
  const templates: DailyTaskDefinition[] = [
    // QUICK WINS
    {
      id: 'daily-login',
      taskType: 'login',
      category: 'quick',
      title: 'Daily Login',
      description: 'Open the app and earn rewards',
      icon: '🎁',
      priority: 1,
      requirement: { type: 'count', target: 1 },
      rewards: { gems: 10, xp: 5 },
      progress: 0,
      completed: false,
      createdAt: new Date().toISOString(),
      expiresAt: getEndOfDay().toISOString(),
      isActive: true
    },
    {
      id: 'quiz-1',
      taskType: 'quiz',
      category: 'quick',
      title: 'Complete 1 ECG Quiz',
      description: 'Test your knowledge with any quiz',
      icon: '📝',
      priority: 2,
      requirement: { type: 'count', target: 1 },
      rewards: { gems: 15, xp: 10 },
      progress: 0,
      completed: false,
      createdAt: new Date().toISOString(),
      expiresAt: getEndOfDay().toISOString(),
      isActive: true
    },
    {
      id: 'video-1',
      taskType: 'video',
      category: 'quick',
      title: 'Watch 1 Educational Video',
      description: 'Learn from expert explanations',
      icon: '🎥',
      priority: 3,
      requirement: { type: 'count', target: 1 },
      rewards: { gems: 10, xp: 8 },
      progress: 0,
      completed: false,
      createdAt: new Date().toISOString(),
      expiresAt: getEndOfDay().toISOString(),
      isActive: true
    },
    {
      id: 'flashcard-5',
      taskType: 'flashcard',
      category: 'quick',
      title: 'Review 5 Flashcards',
      description: 'Quick review of key concepts',
      icon: '🎴',
      priority: 4,
      requirement: { type: 'count', target: 5 },
      rewards: { gems: 10, xp: 8 },
      progress: 0,
      completed: false,
      createdAt: new Date().toISOString(),
      expiresAt: getEndOfDay().toISOString(),
      isActive: true
    },
    {
      id: 'event-participate',
      taskType: 'event',
      category: 'quick',
      title: 'Join Daily Event',
      description: 'Participate in today\'s challenge',
      icon: '🎪',
      priority: 5,
      requirement: { type: 'count', target: 1 },
      rewards: { gems: 15, xp: 10 },
      progress: 0,
      completed: false,
      createdAt: new Date().toISOString(),
      expiresAt: getEndOfDay().toISOString(),
      isActive: true
    },
    
    // CORE ACTIVITIES
    {
      id: 'lesson-complete-1',
      taskType: 'lesson',
      category: 'core',
      title: 'Complete Lesson 1',
      description: 'Finish Heart Anatomy lesson',
      icon: '📚',
      priority: 6,
      requirement: { type: 'complete', target: 1, specificId: 'lesson-1' },
      rewards: { gems: 50, xp: 25 },
      progress: 0,
      completed: false,
      createdAt: new Date().toISOString(),
      expiresAt: getEndOfDay().toISOString(),
      isActive: true
    },
    {
      id: 'quiz-5-flash',
      taskType: 'quiz',
      category: 'core',
      title: '5 Flash Mode Quizzes',
      description: 'Complete 5 quizzes in Flash Mode',
      icon: '⚡',
      priority: 7,
      requirement: { type: 'count', target: 5, context: 'flash-mode' },
      rewards: { gems: 25, xp: 15 },
      progress: 0,
      completed: false,
      createdAt: new Date().toISOString(),
      expiresAt: getEndOfDay().toISOString(),
      isActive: true
    },
    {
      id: 'algorithm-1',
      taskType: 'algorithm',
      category: 'core',
      title: 'Complete 1 Algorithm',
      description: 'Master a life-saving algorithm',
      icon: '🔄',
      priority: 8,
      requirement: { type: 'count', target: 1 },
      rewards: { gems: 25, xp: 20 },
      progress: 0,
      completed: false,
      createdAt: new Date().toISOString(),
      expiresAt: getEndOfDay().toISOString(),
      isActive: true
    },
    {
      id: 'case-1',
      taskType: 'case',
      category: 'core',
      title: 'Complete 1 Case Study',
      description: 'Solve a real clinical case',
      icon: '🏥',
      priority: 9,
      requirement: { type: 'count', target: 1 },
      rewards: { gems: 30, xp: 20 },
      progress: 0,
      completed: false,
      createdAt: new Date().toISOString(),
      expiresAt: getEndOfDay().toISOString(),
      isActive: true
    },
    {
      id: 'quiz-score-80',
      taskType: 'score',
      category: 'core',
      title: 'Score 80%+ on 3 Quizzes',
      description: 'Show mastery in your answers',
      icon: '🎯',
      priority: 10,
      requirement: { type: 'score', target: 3, minScore: 80 },
      rewards: { gems: 35, xp: 25 },
      progress: 0,
      completed: false,
      createdAt: new Date().toISOString(),
      expiresAt: getEndOfDay().toISOString(),
      isActive: true
    },
    
    // CHALLENGES
    {
      id: 'quiz-10',
      taskType: 'quiz',
      category: 'challenge',
      title: 'Complete 10 ECG Quizzes',
      description: 'Intensive practice session',
      icon: '🔥',
      priority: 11,
      requirement: { type: 'count', target: 10 },
      rewards: { gems: 50, xp: 40 },
      progress: 0,
      completed: false,
      createdAt: new Date().toISOString(),
      expiresAt: getEndOfDay().toISOString(),
      isActive: true
    },
    {
      id: 'lesson-2',
      taskType: 'lesson',
      category: 'challenge',
      title: 'Complete 2 Lessons',
      description: 'Deep dive into cardiac knowledge',
      icon: '📖',
      priority: 12,
      requirement: { type: 'count', target: 2 },
      rewards: { gems: 75, xp: 50 },
      progress: 0,
      completed: false,
      createdAt: new Date().toISOString(),
      expiresAt: getEndOfDay().toISOString(),
      isActive: true
    },
    {
      id: 'quiz-perfect-5',
      taskType: 'score',
      category: 'challenge',
      title: 'Perfect Score on 5 Quizzes',
      description: 'Get 100% on 5 different quizzes',
      icon: '💯',
      priority: 13,
      requirement: { type: 'score', target: 5, minScore: 100 },
      rewards: { gems: 100, xp: 75 },
      progress: 0,
      completed: false,
      createdAt: new Date().toISOString(),
      expiresAt: getEndOfDay().toISOString(),
      isActive: true
    },
    {
      id: 'event-win-top3',
      taskType: 'event',
      category: 'challenge',
      title: 'Win Daily Event - Top 3',
      description: 'Place in the top 3 of today\'s event',
      icon: '🏆',
      priority: 14,
      requirement: { type: 'win', target: 1 },
      rewards: { gems: 60, xp: 40 },
      progress: 0,
      completed: false,
      createdAt: new Date().toISOString(),
      expiresAt: getEndOfDay().toISOString(),
      isActive: true
    },
    {
      id: 'algorithm-master',
      taskType: 'algorithm',
      category: 'challenge',
      title: 'Master 1 Algorithm',
      description: 'Complete algorithm and pass test with 90%+',
      icon: '⚡',
      priority: 15,
      requirement: { type: 'score', target: 1, minScore: 90 },
      rewards: { gems: 80, xp: 60 },
      progress: 0,
      completed: false,
      createdAt: new Date().toISOString(),
      expiresAt: getEndOfDay().toISOString(),
      isActive: true
    }
  ];
  
  return templates;
}
*/

/**
 * Smart task selection algorithm
 * Ensures variety and progressive difficulty
 */
function selectTasksForUser(
  templates: DailyTaskDefinition[],
  userStats: any,
  date: string
): DailyTaskDefinition[] {
  const seed = date.split('-').reduce((acc, val) => acc + parseInt(val), 0);
  const selected: DailyTaskDefinition[] = [];
  
  // ALWAYS INCLUDE: Daily login (priority 1)
  const loginTask = templates.find(t => t.id === 'daily-login');
  if (loginTask) selected.push(loginTask);
  
  // ALWAYS INCLUDE: At least 1 lesson task (guaranteed)
  const lessonTasks = templates.filter(t => t.taskType === 'lesson');
  if (lessonTasks.length > 0) {
    selected.push(...selectRandom(lessonTasks, 1, seed + 50));
  }
  
  // ALWAYS INCLUDE: At least 1 algorithm task (guaranteed)
  const algoTasks = templates.filter(t => t.taskType === 'algorithm');
  if (algoTasks.length > 0) {
    selected.push(...selectRandom(algoTasks, 1, seed + 75));
  }
  
  // ALWAYS INCLUDE: At least 1 event task (guaranteed)
  const eventTasks = templates.filter(t => t.taskType === 'event');
  if (eventTasks.length > 0) {
    selected.push(...selectRandom(eventTasks, 1, seed + 90));
  }
  
  // QUICK WINS: Select 2 from available (exclude already selected)
  const quickWins = templates.filter(t => 
    t.category === 'quick' && !selected.find(s => s.id === t.id)
  );
  selected.push(...selectRandom(quickWins, 2, seed));
  
  // CORE ACTIVITIES: Select 2 more (exclude already selected)
  const coreActivities = templates.filter(t => 
    t.category === 'core' && !selected.find(s => s.id === t.id)
  );
  selected.push(...selectRandom(coreActivities, 2, seed + 100));
  
  // CHALLENGES: Select 2
  const challenges = templates.filter(t => 
    t.category === 'challenge' && !selected.find(s => s.id === t.id)
  );
  selected.push(...selectRandom(challenges, 2, seed + 200));
  
  console.log('📋 Selected task types:', selected.map(t => `${t.title} (${t.taskType})`));
  
  return selected.slice(0, 15); // Return up to 15 tasks
}

/**
 * Seeded random selection
 */
function selectRandom<T>(items: T[], count: number, seed: number): T[] {
  const shuffled = [...items].sort((a, b) => {
    const hashA = (seed + JSON.stringify(a).charCodeAt(0)) % 1000;
    const hashB = (seed + JSON.stringify(b).charCodeAt(0)) % 1000;
    return hashA - hashB;
  });
  
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

/**
 * Get end of current day (23:59:59)
 */
function getEndOfDay(): Date {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return end;
}

// ========================================
// TASK PROGRESS TRACKING
// ========================================

/**
 * Update task progress based on user action
 */
export async function updateTaskProgress(
  event: TaskActionEvent
): Promise<TaskUpdateResult[]> {
  try {
    const { userId, type, context } = event;
    const today = new Date().toISOString().split('T')[0];
    
    // Get today's tasks
    const progressRef = doc(db, 'dailyTasks', userId, 'progress', today);
    const progressSnap = await getDoc(progressRef);
    
    if (!progressSnap.exists()) {
      // Generate tasks if they don't exist
      await generateDailyTasks(userId, today);
      return [];
    }
    
    const progress = progressSnap.data() as UserTaskProgress;
    const updates: TaskUpdateResult[] = [];
    
    // Get task templates
    const templates = await getTaskTemplates();
    
    console.log(`🔍 Checking ${Object.keys(progress.tasks).length} active tasks for user ${userId}`);
    console.log(`📋 Active task IDs:`, Object.keys(progress.tasks));
    
    // Find matching tasks and update progress
    for (const [taskId, taskProgress] of Object.entries(progress.tasks)) {
      if (taskProgress.completed) {
        console.log(`⏭️ Skipping completed task: ${taskId}`);
        continue; // Skip completed tasks
      }
      
      const template = templates.find(t => t.id === taskId);
      if (!template) {
        console.log(`⚠️ No template found for task: ${taskId}`);
        continue;
      }
      
      console.log(`🔍 Checking task ${taskId} (${template.title}) - progress: ${taskProgress.progress}/${template.requirement.target}`);
      
      // Check if this event matches the task
      if (shouldUpdateTask(template, event)) {
        const previousProgress = taskProgress.progress;
        const newProgress = Math.min(
          taskProgress.progress + 1,
          template.requirement.target
        );
        
        const completed = newProgress >= template.requirement.target;
        
        // Update progress - only include completedAt if task is completed
        const updatedTaskProgress: any = {
          ...taskProgress,
          progress: newProgress,
          completed
        };
        
        if (completed) {
          updatedTaskProgress.completedAt = new Date().toISOString();
        }
        
        progress.tasks[taskId] = updatedTaskProgress;
        
        if (completed && !taskProgress.completed) {
          progress.tasksCompleted++;
          progress.totalGemsEarned += template.rewards.gems;
          progress.totalXPEarned += template.rewards.xp;
        }
        
        updates.push({
          taskId,
          previousProgress,
          newProgress,
          completed,
          justCompleted: completed && !taskProgress.completed,
          rewards: completed ? template.rewards : undefined,
          nextMilestone: completed ? undefined : template.requirement.target
        });
      }
    }
    
    // Save updates
    if (updates.length > 0) {
      progress.updatedAt = new Date().toISOString();
      await updateDoc(progressRef, progress as any);
      console.log(`✅ Updated ${updates.length} tasks for ${userId}`);
    }
    
    return updates;
    
  } catch (error: any) {
    console.error('❌ Failed to update task progress:', error);
    
    // Fallback to localStorage if Firebase permissions fail
    if (USE_LOCAL_FALLBACK && (error?.code === 'permission-denied' || error?.message?.includes('permission'))) {
      console.log('🔄 Falling back to localStorage for update...');
      return LocalDailyTaskService.updateTaskProgress(event);
    }
    
    throw error;
  }
}

/**
 * Check if event should update task
 */
function shouldUpdateTask(
  task: DailyTaskDefinition,
  event: TaskActionEvent
): boolean {
  // Match task type to event type
  const eventTypeMap: Record<string, TaskActionEvent['type'][]> = {
    login: ['login'],
    quiz: ['quiz_completed'],
    lesson: ['lesson_completed'],
    algorithm: ['algorithm_completed'],
    event: ['event_participated', 'event_won'],
    video: ['video_watched'],
    flashcard: ['flashcard_reviewed'],
    case: ['case_completed'],
    score: ['quiz_completed', 'algorithm_completed']
  };
  
  const matchingTypes = eventTypeMap[task.taskType] || [];
  if (!matchingTypes.includes(event.type)) {
    console.log(`❌ Task ${task.id}: event type mismatch (${event.type} not in [${matchingTypes.join(', ')}])`);
    return false;
  }
  
  // Check context if specified
  if (task.requirement.context && event.context?.mode !== task.requirement.context) {
    console.log(`❌ Task ${task.id}: context mismatch (event: "${event.context?.mode}" !== required: "${task.requirement.context}")`);
    return false;
  }
  
  // Check specific ID if specified
  if (task.requirement.specificId) {
    const eventId = event.context?.lessonId || event.context?.algorithmId || event.context?.eventId;
    if (eventId !== task.requirement.specificId) {
      console.log(`❌ Task ${task.id}: specific ID mismatch`);
      return false;
    }
  }
  
  // Check score requirements
  if (task.requirement.minScore && event.context?.score !== undefined) {
    if (event.context.score < task.requirement.minScore) {
      console.log(`❌ Task ${task.id}: score too low (${event.context.score} < ${task.requirement.minScore})`);
      return false;
    }
  }
  
  console.log(`✅ Task ${task.id} matches event!`);
  return true;
}

// ========================================
// TASK RETRIEVAL
// ========================================

/**
 * Get today's tasks for user
 */
export async function getTodaysTasks(userId: string): Promise<{
  tasks: DailyTaskDefinition[];
  progress: UserTaskProgress;
}> {
  try {
    const today = new Date().toISOString().split('T')[0];
    console.log(`📋 getTodaysTasks for ${userId} on ${today}`);
    
    // Check if tasks exist
    const progressRef = doc(db, 'dailyTasks', userId, 'progress', today);
    const progressSnap = await getDoc(progressRef);
    
    if (!progressSnap.exists()) {
      console.log('📝 No tasks found, generating new tasks...');
      // Generate new tasks
      const tasks = await generateDailyTasks(userId, today);
      const newProgressSnap = await getDoc(progressRef);
      
      if (!newProgressSnap.exists()) {
        throw new Error('Failed to generate daily tasks - progress document not created');
      }
      
      return {
        tasks,
        progress: newProgressSnap.data() as UserTaskProgress
      };
    }
    
    console.log('✅ Found existing tasks, loading...');
    const progress = progressSnap.data() as UserTaskProgress;
    const templates = await getTaskTemplates();
    
    // Merge templates with progress
    const tasks = Object.keys(progress.tasks).map(taskId => {
      const template = templates.find(t => t.id === taskId);
      if (!template) {
        console.warn(`⚠️ Template not found for task: ${taskId}`);
        return null;
      }
      
      return {
        ...template,
        progress: progress.tasks[taskId].progress,
        completed: progress.tasks[taskId].completed,
        completedAt: progress.tasks[taskId].completedAt,
        rewardClaimed: progress.tasks[taskId].rewardClaimed
      };
    }).filter(Boolean) as DailyTaskDefinition[];
    
    console.log(`✅ Loaded ${tasks.length} tasks`);
    return { tasks, progress };
    
  } catch (error: any) {
    console.error('❌ Error in getTodaysTasks:', error);
    
    // Fallback to localStorage if Firebase permissions fail
    if (USE_LOCAL_FALLBACK && (error?.code === 'permission-denied' || error?.message?.includes('permission'))) {
      console.log('🔄 Falling back to localStorage...');
      return LocalDailyTaskService.getTodaysTasks(userId);
    }
    
    throw error;
  }
}

/**
 * Get user's all-time task statistics
 */
async function getUserTaskStats(userId: string): Promise<any> {
  const statsRef = doc(db, 'userTaskStats', userId);
  const statsSnap = await getDoc(statsRef);
  
  if (!statsSnap.exists()) {
    return {
      totalTasksCompleted: 0,
      currentStreak: 0,
      longestStreak: 0
    };
  }
  
  return statsSnap.data();
}

/**
 * Get daily task summary
 */
export async function getDailyTaskSummary(
  userId: string,
  date: string
): Promise<DailyTaskSummary> {
  try {
    const { tasks, progress } = await getTodaysTasks(userId);
    
    const byCategory = {
      quick: { total: 0, completed: 0 },
      core: { total: 0, completed: 0 },
      challenge: { total: 0, completed: 0 }
    };
    
    tasks.forEach(task => {
      if (task.category in byCategory) {
        byCategory[task.category as keyof typeof byCategory].total++;
        if (task.completed) {
          byCategory[task.category as keyof typeof byCategory].completed++;
        }
      }
    });
    
    const nextMilestone = [3, 7, 14, 30, 60, 90].find(m => m > progress.currentStreak) || 365;
    
    return {
      date,
      totalTasks: tasks.length,
      completedTasks: progress.tasksCompleted,
      completionRate: (progress.tasksCompleted / tasks.length) * 100,
      gemsEarned: progress.totalGemsEarned,
      xpEarned: progress.totalXPEarned,
      byCategory,
      streakStatus: {
        current: progress.currentStreak,
        nextMilestone,
        daysUntilMilestone: nextMilestone - progress.currentStreak
      }
    };
  } catch (error: any) {
    // Fallback to localStorage if Firebase permissions fail
    if (USE_LOCAL_FALLBACK && (error?.code === 'permission-denied' || error?.message?.includes('permission'))) {
      console.log('🔄 Falling back to localStorage for summary...');
      return LocalDailyTaskService.getDailyTaskSummary(userId, date);
    }
    
    throw error;
  }
}

// ========================================
// CLAIM REWARDS
// ========================================

/**
 * Claim rewards for a completed task
 * Prevents duplicate claims by checking rewardClaimed flag
 */
export async function claimTaskReward(
  userId: string,
  taskId: string
): Promise<{
  success: boolean;
  rewards?: TaskRewards;
  error?: string;
}> {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    // Get progress document
    const progressRef = doc(db, 'dailyTasks', userId, 'progress', today);
    const progressSnap = await getDoc(progressRef);
    
    if (!progressSnap.exists()) {
      return { success: false, error: 'No tasks found for today' };
    }
    
    const progress = progressSnap.data() as UserTaskProgress;
    const taskProgress = progress.tasks[taskId];
    
    if (!taskProgress) {
      return { success: false, error: 'Task not found' };
    }
    
    if (!taskProgress.completed) {
      return { success: false, error: 'Task not completed yet' };
    }
    
    if (taskProgress.rewardClaimed) {
      return { success: false, error: 'Rewards already claimed' };
    }
    
    // Get task template to get reward amounts
    const templates = await getTaskTemplates();
    const template = templates.find(t => t.id === taskId);
    
    if (!template) {
      return { success: false, error: 'Task template not found' };
    }
    
    // Mark rewards as claimed
    progress.tasks[taskId].rewardClaimed = true;
    progress.updatedAt = new Date().toISOString();
    
    // Update progress document
    await updateDoc(progressRef, progress as any);
    
    // Update user's gems and XP
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      const currentGems = userSnap.data()?.gems || 0;
      const currentXP = userSnap.data()?.xp || 0;
      
      await updateDoc(userRef, {
        gems: currentGems + template.rewards.gems,
        xp: currentXP + template.rewards.xp,
        updatedAt: new Date().toISOString()
      });
    }
    
    console.log(`✅ Claimed rewards for task ${taskId}: ${template.rewards.gems} gems, ${template.rewards.xp} XP`);
    
    return {
      success: true,
      rewards: template.rewards
    };
    
  } catch (error: any) {
    console.error('❌ Failed to claim task reward:', error);
    
    // Fallback to localStorage if Firebase permissions fail
    if (USE_LOCAL_FALLBACK && (error?.code === 'permission-denied' || error?.message?.includes('permission'))) {
      console.log('🔄 Falling back to localStorage for claim...');
      // TODO: Implement localStorage claim logic
      return { success: false, error: 'Permission denied' };
    }
    
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}
