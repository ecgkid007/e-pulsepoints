// Daily Task System Types - FIFA Mobile Style

export type TaskCategory = 'quick' | 'core' | 'challenge' | 'streak' | 'weekly' | 'bonus';

export type TaskType = 
  | 'login'           // Daily login
  | 'quiz'            // Complete quizzes
  | 'lesson'          // Complete lessons
  | 'algorithm'       // Complete algorithms
  | 'event'           // Participate in events
  | 'flashcard'       // Review flashcards
  | 'video'           // Watch videos
  | 'case'            // Complete case studies
  | 'streak'          // Maintain streaks
  | 'score'           // Achieve score threshold
  | 'ecg-analyzer'    // E-Analyzer ECG analysis - FEATURE REMOVED
  | 'community-post'  // Create community posts
  | 'community-reply' // Reply to community posts
  | 'community-join'  // Join study groups
  | 'community-invite'// Invite friends to app
  | 'community-like'; // Like community posts

export type RequirementType = 
  | 'count'           // Complete X items
  | 'score'           // Achieve X% score
  | 'complete'        // Complete specific item
  | 'win'             // Win/place in event
  | 'consecutive';    // X days in a row

export interface TaskRequirement {
  type: RequirementType;
  target: number;                    // e.g., 5 quizzes, 80% score, 3 days streak
  context?: string;                  // e.g., 'flash-mode', 'lesson-1', 'algorithm-acls'
  minScore?: number;                 // For score-based tasks (0-100)
  specificId?: string;               // For specific lesson/algorithm/event
}

export interface TaskRewards {
  gems: number;
  xp: number;
  badge?: string;                    // Badge ID to award
  avatar?: string;                   // Avatar unlock ID
  title?: string;                    // Special title unlock
}

export interface DailyTaskDefinition {
  id: string;                        // e.g., 'daily-login', 'quiz-5-flash'
  taskType: TaskType;
  category: TaskCategory;
  
  // Display
  title: string;                     // e.g., "Complete 5 Flash Quizzes"
  description: string;               // e.g., "Test your ECG knowledge in Flash Mode"
  icon: string;                      // Emoji or icon name
  priority: number;                  // Display order (1-10, lower = higher priority)
  
  // Requirements
  requirement: TaskRequirement;
  
  // Rewards
  rewards: TaskRewards;
  
  // Tracking
  progress: number;                  // Current progress (0 to requirement.target)
  completed: boolean;
  completedAt?: string;              // ISO timestamp
  rewardClaimed?: boolean;           // Whether rewards have been claimed
  
  // Metadata
  createdAt: string;                 // ISO timestamp
  expiresAt: string;                 // ISO timestamp (usually end of day)
  
  // Optional
  isActive: boolean;                 // Can be disabled
  isPremium?: boolean;               // Requires premium subscription
  multiplier?: number;               // Reward multiplier (2x, 3x)
}

export interface UserTaskProgress {
  userId: string;
  date: string;                      // YYYY-MM-DD
  
  // Today's tasks
  tasks: {
    [taskId: string]: {
      progress: number;
      completed: boolean;
      completedAt?: string;
      rewardClaimed: boolean;
    };
  };
  
  // Daily summary
  tasksCompleted: number;
  totalGemsEarned: number;
  totalXPEarned: number;
  
  // Streaks
  currentStreak: number;
  longestStreak: number;
  lastLoginDate: string;
  streakFreezeUsed?: boolean;        // If user used streak freeze
  
  // Weekly progress (resets every Monday)
  weeklyTasksCompleted: number;
  weeklyXPEarned: number;
  weeklyEventsWon: number;
  weeklyLessonsCompleted: number;
  weeklyQuizzesCompleted: number;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
}

export interface WeeklyMission {
  id: string;
  title: string;
  description: string;
  icon: string;
  
  requirement: TaskRequirement;
  rewards: TaskRewards;
  
  progress: number;
  completed: boolean;
  completedAt?: string;
  
  startsAt: string;                  // Monday 00:00 UTC
  endsAt: string;                    // Sunday 23:59 UTC
}

export interface StreakMilestone {
  days: number;                      // 3, 7, 14, 30, etc.
  rewards: TaskRewards;
  title: string;
  badge?: string;
  claimed: boolean;
}

export interface TaskStatistics {
  userId: string;
  
  // All-time stats
  totalTasksCompleted: number;
  totalGemsEarned: number;
  totalXPEarned: number;
  
  // By category
  quickWinsCompleted: number;
  coreActivitiesCompleted: number;
  challengesCompleted: number;
  weeklyMissionsCompleted: number;
  
  // By type
  quizzesCompleted: number;
  lessonsCompleted: number;
  algorithmsCompleted: number;
  eventsParticipated: number;
  videosWatched: number;
  flashcardsReviewed: number;
  
  // Streaks
  longestStreak: number;
  currentStreak: number;
  streaksMaintained: number;         // Times reached 7+ days
  
  // Achievements
  badges: string[];
  avatars: string[];
  titles: string[];
  
  // Metadata
  accountCreatedAt: string;
  lastActive: string;
}

// Firebase Firestore Structure
export interface FirestoreCollections {
  // User's daily task progress
  // Path: /dailyTasks/{userId}/progress/{date}
  dailyTaskProgress: UserTaskProgress;
  
  // Master task definitions (admin managed)
  // Path: /taskDefinitions/{taskId}
  taskDefinitions: DailyTaskDefinition;
  
  // User overall statistics
  // Path: /userTaskStats/{userId}
  userTaskStats: TaskStatistics;
  
  // Weekly missions
  // Path: /weeklyMissions/{weekId}
  weeklyMissions: WeeklyMission;
  
  // User weekly mission progress
  // Path: /weeklyMissions/{userId}/progress/{weekId}
  weeklyMissionProgress: {
    userId: string;
    weekId: string;
    missions: {
      [missionId: string]: {
        progress: number;
        completed: boolean;
        completedAt?: string;
        rewardClaimed: boolean;
      };
    };
  };
}

// Task Action Events (for tracking)
export interface TaskActionEvent {
  type: 
    | 'quiz_completed'
    | 'lesson_completed'
    | 'algorithm_completed'
    | 'event_participated'
    | 'event_won'
    | 'video_watched'
    | 'flashcard_reviewed'
    | 'case_completed'
    | 'login'
    | 'digital_product_purchased'
    | 'community_post_created'
    | 'community_reply_created'
    | 'community_post_liked'
    | 'community_invite_sent';
  
  userId: string;
  timestamp: string;
  
  // Context
  context?: {
    mode?: string;                   // e.g., 'flash-mode', 'practice'
    lessonId?: string;
    moduleId?: string;               // Module ID for lessons
    algorithmId?: string;
    eventId?: string;
    score?: number;                  // Percentage (0-100)
    isPerfect?: boolean;             // 100% score
    duration?: number;               // Seconds
  };
  
  // Metadata
  sessionId?: string;
  deviceId?: string;
}

// Task Update Result
export interface TaskUpdateResult {
  taskId: string;
  previousProgress: number;
  newProgress: number;
  completed: boolean;
  justCompleted: boolean;            // True if completed on this action
  rewards?: TaskRewards;
  nextMilestone?: number;            // Next progress milestone
}

// Daily Task Summary
export interface DailyTaskSummary {
  date: string;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;            // Percentage
  gemsEarned: number;
  xpEarned: number;
  
  byCategory: {
    quick: { total: number; completed: number; };
    core: { total: number; completed: number; };
    challenge: { total: number; completed: number; };
  };
  
  streakStatus: {
    current: number;
    nextMilestone: number;
    daysUntilMilestone: number;
  };
}
