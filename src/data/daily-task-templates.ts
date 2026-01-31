import type { DailyTaskDefinition } from '@/types/daily-tasks';

/**
 * Complete Task Template Library
 * Integrates: 24 Algorithms, 84 Lessons, Events (30 days), ECG Simulator (5 modes)
 */

// Helper to get end of day
const getEndOfDay = (): string => {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return end.toISOString();
};

const now = () => new Date().toISOString();

// ============================================
// COMPLETE TASK TEMPLATES (60+ unique tasks)
// ============================================

export const DAILY_TASK_TEMPLATES: Record<string, DailyTaskDefinition> = {
  
  // ===== LOGIN TASKS =====
  'daily-login': {
    id: 'daily-login',
    taskType: 'login',
    category: 'quick',
    title: 'Daily Login',
    description: 'Open the app and claim your daily reward',
    icon: '🎁',
    priority: 1,
    requirement: { type: 'count', target: 1 },
    rewards: { gems: 10, xp: 5 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // ===== ECG SIMULATOR - FLASH MODE =====
  'flash-1-quick': {
    id: 'flash-1-quick',
    taskType: 'quiz',
    category: 'quick',
    title: '1 Flash Quiz',
    description: 'Complete 1 quiz in Flash Mode',
    icon: '⚡',
    priority: 2,
    requirement: { type: 'count', target: 1, context: 'flash-mode' },
    rewards: { gems: 15, xp: 10 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'flash-5-core': {
    id: 'flash-5-core',
    taskType: 'quiz',
    category: 'core',
    title: '5 Flash Quizzes',
    description: 'Complete 5 quizzes in Flash Mode',
    icon: '⚡',
    priority: 7,
    requirement: { type: 'count', target: 5, context: 'flash-mode' },
    rewards: { gems: 25, xp: 15 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'flash-10-challenge': {
    id: 'flash-10-challenge',
    taskType: 'quiz',
    category: 'challenge',
    title: '10 Flash Quizzes',
    description: 'Complete 10 quizzes in Flash Mode',
    icon: '⚡',
    priority: 11,
    requirement: { type: 'count', target: 10, context: 'flash-mode' },
    rewards: { gems: 50, xp: 40 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'flash-20-challenge': {
    id: 'flash-20-challenge',
    taskType: 'quiz',
    category: 'challenge',
    title: '20 Flash Quizzes Marathon',
    description: 'Complete 20 quizzes in Flash Mode',
    icon: '⚡',
    priority: 15,
    requirement: { type: 'count', target: 20, context: 'flash-mode' },
    rewards: { gems: 100, xp: 80 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // ===== ECG SIMULATOR - PRACTICE MODE =====
  'practice-5-quick': {
    id: 'practice-5-quick',
    taskType: 'quiz',
    category: 'quick',
    title: '5 Practice Quizzes',
    description: 'Complete 5 quizzes in Practice Mode',
    icon: '📝',
    priority: 3,
    requirement: { type: 'count', target: 5, context: 'practice-mode' },
    rewards: { gems: 15, xp: 12 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'practice-10-core': {
    id: 'practice-10-core',
    taskType: 'quiz',
    category: 'core',
    title: '10 Practice Quizzes',
    description: 'Complete 10 quizzes in Practice Mode',
    icon: '📝',
    priority: 8,
    requirement: { type: 'count', target: 10, context: 'practice-mode' },
    rewards: { gems: 30, xp: 18 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'practice-25-challenge': {
    id: 'practice-25-challenge',
    taskType: 'quiz',
    category: 'challenge',
    title: '25 Practice Sessions',
    description: 'Complete 25 quizzes in Practice Mode',
    icon: '📝',
    priority: 14,
    requirement: { type: 'count', target: 25, context: 'practice-mode' },
    rewards: { gems: 75, xp: 60 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // ===== ECG SIMULATOR - TIMED MODE =====
  'timed-1-core': {
    id: 'timed-1-core',
    taskType: 'quiz',
    category: 'core',
    title: '1 Timed Challenge',
    description: 'Complete 1 session in Timed Mode',
    icon: '⏱️',
    priority: 9,
    requirement: { type: 'count', target: 1, context: 'timed-mode' },
    rewards: { gems: 35, xp: 20 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'timed-3-challenge': {
    id: 'timed-3-challenge',
    taskType: 'quiz',
    category: 'challenge',
    title: '3 Timed Challenges',
    description: 'Complete 3 sessions in Timed Mode',
    icon: '⏱️',
    priority: 12,
    requirement: { type: 'count', target: 3, context: 'timed-mode' },
    rewards: { gems: 90, xp: 60 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'timed-perfect': {
    id: 'timed-perfect',
    taskType: 'score',
    category: 'challenge',
    title: 'Perfect Timed Challenge',
    description: 'Get 100% on a Timed Mode session',
    icon: '💯',
    priority: 13,
    requirement: { type: 'score', target: 1, minScore: 100, context: 'timed-mode' },
    rewards: { gems: 120, xp: 100 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // ===== ECG SIMULATOR - CHALLENGE MODE =====
  'challenge-1-core': {
    id: 'challenge-1-core',
    taskType: 'quiz',
    category: 'core',
    title: '1 Challenge Mode',
    description: 'Complete 1 session in Challenge Mode',
    icon: '🎯',
    priority: 10,
    requirement: { type: 'count', target: 1, context: 'challenge-mode' },
    rewards: { gems: 40, xp: 25 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'challenge-3-hard': {
    id: 'challenge-3-hard',
    taskType: 'quiz',
    category: 'challenge',
    title: '3 Challenge Modes',
    description: 'Complete 3 sessions in Challenge Mode',
    icon: '🎯',
    priority: 13,
    requirement: { type: 'count', target: 3, context: 'challenge-mode' },
    rewards: { gems: 100, xp: 80 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // ===== ECG SIMULATOR - LEARNING MODE =====
  'learning-5-quick': {
    id: 'learning-5-quick',
    taskType: 'flashcard',
    category: 'quick',
    title: '5 Learning Cards',
    description: 'Review 5 flashcards in Learning Mode',
    icon: '🎴',
    priority: 4,
    requirement: { type: 'count', target: 5, context: 'learning-mode' },
    rewards: { gems: 10, xp: 8 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'learning-20-core': {
    id: 'learning-20-core',
    taskType: 'flashcard',
    category: 'core',
    title: '20 Learning Cards',
    description: 'Review 20 flashcards in Learning Mode',
    icon: '🎴',
    priority: 8,
    requirement: { type: 'count', target: 20, context: 'learning-mode' },
    rewards: { gems: 30, xp: 20 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'learning-50-challenge': {
    id: 'learning-50-challenge',
    taskType: 'flashcard',
    category: 'challenge',
    title: '50 Learning Cards',
    description: 'Review 50 flashcards in Learning Mode',
    icon: '🎴',
    priority: 12,
    requirement: { type: 'count', target: 50, context: 'learning-mode' },
    rewards: { gems: 60, xp: 45 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // ===== E-ANALYZER - ECG ANALYSIS =====
  'analyzer-1-quick': {
    id: 'analyzer-1-quick',
    taskType: 'quiz',
    category: 'quick',
    title: 'Analyze 1 ECG',
    description: 'Use E-Analyzer to analyze an ECG image',
    icon: '🔬',
    priority: 6,
    requirement: { type: 'count', target: 1, context: 'ecg-analyzer' },
    rewards: { gems: 40, xp: 25 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'analyzer-3-core': {
    id: 'analyzer-3-core',
    taskType: 'quiz',
    category: 'core',
    title: 'Analyze 3 ECGs',
    description: 'Complete 3 ECG analyses with E-Analyzer',
    icon: '🔬',
    priority: 7,
    requirement: { type: 'count', target: 3, context: 'ecg-analyzer' },
    rewards: { gems: 80, xp: 50 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'analyzer-5-challenge': {
    id: 'analyzer-5-challenge',
    taskType: 'quiz',
    category: 'challenge',
    title: 'E-Analyzer Expert',
    description: 'Analyze 5 different ECG images',
    icon: '🔬',
    priority: 11,
    requirement: { type: 'count', target: 5, context: 'ecg-analyzer' },
    rewards: { gems: 120, xp: 80 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'analyzer-share': {
    id: 'analyzer-share',
    taskType: 'quiz',
    category: 'core',
    title: 'Share Analysis',
    description: 'Export and share an E-Analyzer report',
    icon: '📤',
    priority: 8,
    requirement: { type: 'count', target: 1, context: 'analyzer-share' },
    rewards: { gems: 50, xp: 30 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'analyzer-pdf-export': {
    id: 'analyzer-pdf-export',
    taskType: 'quiz',
    category: 'challenge',
    title: 'Professional Report',
    description: 'Export an E-Analyzer analysis as PDF',
    icon: '📄',
    priority: 11,
    requirement: { type: 'count', target: 1, context: 'analyzer-pdf' },
    rewards: { gems: 75, xp: 50 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'analyzer-daily': {
    id: 'analyzer-daily',
    taskType: 'quiz',
    category: 'streak',
    title: 'Daily E-Analyzer',
    description: 'Use E-Analyzer at least once today',
    icon: '🔥',
    priority: 5,
    requirement: { type: 'count', target: 1, context: 'ecg-analyzer' },
    rewards: { gems: 60, xp: 35 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'analyzer-10-challenge': {
    id: 'analyzer-10-challenge',
    taskType: 'quiz',
    category: 'challenge',
    title: 'E-Analyzer Marathon',
    description: 'Analyze 10 ECG images in one day',
    icon: '🏆',
    priority: 14,
    requirement: { type: 'count', target: 10, context: 'ecg-analyzer' },
    rewards: { gems: 200, xp: 150 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'analyzer-master': {
    id: 'analyzer-master',
    taskType: 'quiz',
    category: 'challenge',
    title: 'E-Analyzer Master',
    description: 'Complete 5 analyses and export 1 PDF report',
    icon: '🎖️',
    priority: 15,
    requirement: { type: 'complete', target: 1, context: 'analyzer-expert' },
    rewards: { gems: 250, xp: 200 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // ===== ECG SIMULATOR - BOOST MODE =====
  'boost-mode-1-quick': {
    id: 'boost-mode-1-quick',
    taskType: 'boost-mode',
    category: 'quick',
    title: 'Complete 1 Boost Quiz',
    description: 'Finish 1 quiz in Boost Mode for maximum XP',
    icon: '🚀',
    priority: 5,
    requirement: { type: 'count', target: 1, context: 'boost-mode' },
    rewards: { gems: 25, xp: 20 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'boost-mode-3-core': {
    id: 'boost-mode-3-core',
    taskType: 'boost-mode',
    category: 'core',
    title: 'Complete 3 Boost Quizzes',
    description: 'Master 3 quizzes in Boost Mode',
    icon: '🚀',
    priority: 9,
    requirement: { type: 'count', target: 3, context: 'boost-mode' },
    rewards: { gems: 60, xp: 50 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'boost-mode-5-challenge': {
    id: 'boost-mode-5-challenge',
    taskType: 'boost-mode',
    category: 'challenge',
    title: 'Boost Mode Champion',
    description: 'Complete 5 quizzes in Boost Mode',
    icon: '🚀',
    priority: 13,
    requirement: { type: 'count', target: 5, context: 'boost-mode' },
    rewards: { gems: 120, xp: 100 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'boost-mode-perfect': {
    id: 'boost-mode-perfect',
    taskType: 'score',
    category: 'challenge',
    title: 'Perfect Boost Quiz',
    description: 'Score 100% on a Boost Mode quiz',
    icon: '💯',
    priority: 15,
    requirement: { type: 'score', target: 1, minScore: 100, context: 'boost-mode' },
    rewards: { gems: 200, xp: 150 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // ===== ECG MASTER HUB - LESSONS (Main Feature - 20 Additional Tasks) =====
  
  // BEGINNER LESSON TASKS (Quick Wins)
  'lesson-first-step': {
    id: 'lesson-first-step',
    taskType: 'lesson',
    category: 'quick',
    title: 'First Lesson',
    description: 'Complete your first lesson in ECG Master Hub',
    icon: '📖',
    priority: 2,
    requirement: { type: 'count', target: 1, context: 'lesson' },
    rewards: { gems: 15, xp: 10 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-2-quick': {
    id: 'lesson-2-quick',
    taskType: 'lesson',
    category: 'quick',
    title: 'Complete 2 Lessons',
    description: 'Learn 2 lessons in ECG Master Hub',
    icon: '📚',
    priority: 3,
    requirement: { type: 'count', target: 2, context: 'lesson' },
    rewards: { gems: 25, xp: 20 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-3-quick': {
    id: 'lesson-3-quick',
    taskType: 'lesson',
    category: 'quick',
    title: 'Complete 3 Lessons',
    description: 'Master 3 lessons today',
    icon: '📚',
    priority: 4,
    requirement: { type: 'count', target: 3, context: 'lesson' },
    rewards: { gems: 40, xp: 30 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // CORE LESSON TASKS (Regular Progress)
  'lesson-5-core': {
    id: 'lesson-5-core',
    taskType: 'lesson',
    category: 'core',
    title: 'Complete 5 Lessons',
    description: 'Finish 5 lessons in ECG Master Hub',
    icon: '📘',
    priority: 7,
    requirement: { type: 'count', target: 5, context: 'lesson' },
    rewards: { gems: 60, xp: 50 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-7-core': {
    id: 'lesson-7-core',
    taskType: 'lesson',
    category: 'core',
    title: 'Complete 7 Lessons',
    description: 'Study 7 lessons in one day',
    icon: '📘',
    priority: 8,
    requirement: { type: 'count', target: 7, context: 'lesson' },
    rewards: { gems: 80, xp: 65 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-10-core': {
    id: 'lesson-10-core',
    taskType: 'lesson',
    category: 'core',
    title: 'Lesson Marathon',
    description: 'Complete 10 lessons in ECG Master Hub',
    icon: '📙',
    priority: 9,
    requirement: { type: 'count', target: 10, context: 'lesson' },
    rewards: { gems: 120, xp: 100 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // MODULE COMPLETION TASKS
  'lesson-module-basic': {
    id: 'lesson-module-basic',
    taskType: 'lesson',
    category: 'core',
    title: 'Basic ECG Module',
    description: 'Complete Module 1: Basic ECG Interpretation',
    icon: '🎓',
    priority: 10,
    requirement: { type: 'complete', target: 10, context: 'module-1' },
    rewards: { gems: 150, xp: 120 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-module-arrhythmias': {
    id: 'lesson-module-arrhythmias',
    taskType: 'lesson',
    category: 'challenge',
    title: 'Arrhythmias Expert',
    description: 'Complete Module 2: Cardiac Arrhythmias',
    icon: '💓',
    priority: 12,
    requirement: { type: 'complete', target: 10, context: 'module-2' },
    rewards: { gems: 180, xp: 140 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-module-mi': {
    id: 'lesson-module-mi',
    taskType: 'lesson',
    category: 'challenge',
    title: 'MI Mastery',
    description: 'Complete Module 3: Myocardial Infarction',
    icon: '❤️',
    priority: 13,
    requirement: { type: 'complete', target: 10, context: 'module-3' },
    rewards: { gems: 200, xp: 160 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-module-any-advanced': {
    id: 'lesson-module-any-advanced',
    taskType: 'lesson',
    category: 'challenge',
    title: 'Advanced Module',
    description: 'Complete any Module 4-10',
    icon: '🏆',
    priority: 14,
    requirement: { type: 'complete', target: 10, context: 'module-advanced' },
    rewards: { gems: 250, xp: 200 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // CHALLENGE LESSON TASKS
  'lesson-15-challenge': {
    id: 'lesson-15-challenge',
    taskType: 'lesson',
    category: 'challenge',
    title: 'Study Champion',
    description: 'Complete 15 lessons in one day',
    icon: '🌟',
    priority: 14,
    requirement: { type: 'count', target: 15, context: 'lesson' },
    rewards: { gems: 200, xp: 150 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-20-challenge': {
    id: 'lesson-20-challenge',
    taskType: 'lesson',
    category: 'challenge',
    title: 'Learning Beast',
    description: 'Complete 20 lessons in one day',
    icon: '🔥',
    priority: 15,
    requirement: { type: 'count', target: 20, context: 'lesson' },
    rewards: { gems: 300, xp: 250 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-all-modules': {
    id: 'lesson-all-modules',
    taskType: 'lesson',
    category: 'bonus',
    title: 'Master All Modules',
    description: 'Complete all 84 lessons across 10 modules',
    icon: '👑',
    priority: 20,
    requirement: { type: 'complete', target: 84, context: 'all-modules' },
    rewards: { gems: 1000, xp: 800 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // DIFFICULTY-SPECIFIC TASKS
  'lesson-beginner-complete': {
    id: 'lesson-beginner-complete',
    taskType: 'lesson',
    category: 'quick',
    title: 'Beginner Lesson',
    description: 'Complete a beginner difficulty lesson',
    icon: '🟢',
    priority: 3,
    requirement: { type: 'count', target: 1, context: 'difficulty-beginner' },
    rewards: { gems: 15, xp: 10 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-intermediate-complete': {
    id: 'lesson-intermediate-complete',
    taskType: 'lesson',
    category: 'core',
    title: 'Intermediate Lesson',
    description: 'Complete an intermediate difficulty lesson',
    icon: '🟡',
    priority: 7,
    requirement: { type: 'count', target: 1, context: 'difficulty-intermediate' },
    rewards: { gems: 30, xp: 25 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-advanced-complete': {
    id: 'lesson-advanced-complete',
    taskType: 'lesson',
    category: 'challenge',
    title: 'Advanced Lesson',
    description: 'Complete an advanced difficulty lesson',
    icon: '🔴',
    priority: 12,
    requirement: { type: 'count', target: 1, context: 'difficulty-advanced' },
    rewards: { gems: 50, xp: 40 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // PERFECT SCORE TASKS
  'lesson-perfect-score': {
    id: 'lesson-perfect-score',
    taskType: 'lesson',
    category: 'challenge',
    title: 'Perfect Lesson',
    description: 'Score 100% on any lesson quiz',
    icon: '💯',
    priority: 13,
    requirement: { type: 'score', target: 1, minScore: 100 },
    rewards: { gems: 100, xp: 75 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-3-perfect': {
    id: 'lesson-3-perfect',
    taskType: 'lesson',
    category: 'challenge',
    title: 'Triple Perfect',
    description: 'Score 100% on 3 lesson quizzes',
    icon: '⭐',
    priority: 15,
    requirement: { type: 'score', target: 3, minScore: 100 },
    rewards: { gems: 250, xp: 200 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // DAILY & BONUS TASKS
  'lesson-daily-study': {
    id: 'lesson-daily-study',
    taskType: 'lesson',
    category: 'streak',
    title: 'Daily Study',
    description: 'Complete at least 1 lesson today',
    icon: '📅',
    priority: 5,
    requirement: { type: 'count', target: 1, context: 'daily' },
    rewards: { gems: 25, xp: 20 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-speed-run': {
    id: 'lesson-speed-run',
    taskType: 'lesson',
    category: 'bonus',
    title: 'Speed Learner',
    description: 'Complete 5 lessons in under 30 minutes',
    icon: '⚡',
    priority: 16,
    requirement: { type: 'count', target: 5, context: 'speed-run' },
    rewards: { gems: 150, xp: 120 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // ===== ECG MASTER HUB - LEARN MODE (Legacy) =====
  'learn-mode-1-quick': {
    id: 'learn-mode-1-quick',
    taskType: 'learn-mode',
    category: 'quick',
    title: 'Complete 1 Lesson',
    description: 'Finish 1 lesson in Learn Mode (ECG Master Hub)',
    icon: '📚',
    priority: 3,
    requirement: { type: 'count', target: 1, context: 'learn-mode' },
    rewards: { gems: 20, xp: 15 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'learn-mode-3-core': {
    id: 'learn-mode-3-core',
    taskType: 'learn-mode',
    category: 'core',
    title: 'Complete 3 Lessons',
    description: 'Master 3 lessons in Learn Mode',
    icon: '📚',
    priority: 8,
    requirement: { type: 'count', target: 3, context: 'learn-mode' },
    rewards: { gems: 50, xp: 40 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'learn-mode-5-challenge': {
    id: 'learn-mode-5-challenge',
    taskType: 'learn-mode',
    category: 'challenge',
    title: 'Learn Mode Master',
    description: 'Complete 5 lessons in Learn Mode',
    icon: '📚',
    priority: 12,
    requirement: { type: 'count', target: 5, context: 'learn-mode' },
    rewards: { gems: 100, xp: 80 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'learn-module-complete': {
    id: 'learn-module-complete',
    taskType: 'lesson',
    category: 'challenge',
    title: 'Complete Full Module',
    description: 'Finish all lessons in one module',
    icon: '🎓',
    priority: 14,
    requirement: { type: 'complete', target: 1, context: 'full-module' },
    rewards: { gems: 150, xp: 120 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // ===== DIGITAL PRODUCT PURCHASES =====
  'purchase-product-1-quick': {
    id: 'purchase-product-1-quick',
    taskType: 'digital-product',
    category: 'quick',
    title: 'Buy 1 Digital Product',
    description: 'Purchase any digital product from Downloads',
    icon: '🛒',
    priority: 4,
    requirement: { type: 'count', target: 1, context: 'purchase' },
    rewards: { gems: 30, xp: 20 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'purchase-product-5-core': {
    id: 'purchase-product-5-core',
    taskType: 'digital-product',
    category: 'core',
    title: 'Buy 5 Digital Products',
    description: 'Purchase 5 digital products today',
    icon: '🛒',
    priority: 10,
    requirement: { type: 'count', target: 5, context: 'purchase' },
    rewards: { gems: 100, xp: 75 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'purchase-product-10-challenge': {
    id: 'purchase-product-10-challenge',
    taskType: 'digital-product',
    category: 'challenge',
    title: 'Shopaholic - 10 Products',
    description: 'Buy 10 digital products in one day',
    icon: '🛍️',
    priority: 13,
    requirement: { type: 'count', target: 10, context: 'purchase' },
    rewards: { gems: 200, xp: 150 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'purchase-product-collector': {
    id: 'purchase-product-collector',
    taskType: 'digital-product',
    category: 'bonus',
    title: 'Product Collector',
    description: 'Purchase at least one from each category (PDF, Audio, Interactive)',
    icon: '🎁',
    priority: 15,
    requirement: { type: 'complete', target: 1, context: 'all-categories' },
    rewards: { gems: 300, xp: 250 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // ===== ALGORITHMS (24 total) =====
  'algo-start-1': {
    id: 'algo-start-1',
    taskType: 'algorithm',
    category: 'core',
    title: 'Start An Algorithm',
    description: 'Begin any of the 24 algorithms',
    icon: '🔄',
    priority: 6,
    requirement: { type: 'count', target: 1 },
    rewards: { gems: 30, xp: 20 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'algo-complete-any': {
    id: 'algo-complete-any',
    taskType: 'algorithm',
    category: 'core',
    title: 'Complete Any Algorithm',
    description: 'Finish any algorithm from start to finish',
    icon: '✅',
    priority: 8,
    requirement: { type: 'complete', target: 1 },
    rewards: { gems: 80, xp: 50 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'algo-complete-80': {
    id: 'algo-complete-80',
    taskType: 'algorithm',
    category: 'challenge',
    title: 'Complete Algorithm (80%+)',
    description: 'Finish algorithm with score of 80% or higher',
    icon: '✅',
    priority: 11,
    requirement: { type: 'score', target: 1, minScore: 80 },
    rewards: { gems: 100, xp: 75 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'algo-master-90': {
    id: 'algo-master-90',
    taskType: 'algorithm',
    category: 'challenge',
    title: 'Master Algorithm (90%+)',
    description: 'Achieve 90% or higher on algorithm',
    icon: '⭐',
    priority: 13,
    requirement: { type: 'score', target: 1, minScore: 90 },
    rewards: { gems: 150, xp: 100 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'algo-perfect': {
    id: 'algo-perfect',
    taskType: 'algorithm',
    category: 'challenge',
    title: 'Perfect Algorithm (100%)',
    description: 'Get perfect score on an algorithm',
    icon: '💯',
    priority: 15,
    requirement: { type: 'score', target: 1, minScore: 100 },
    rewards: { gems: 200, xp: 150 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'algo-cardiac': {
    id: 'algo-cardiac',
    taskType: 'algorithm',
    category: 'challenge',
    title: 'Cardiac Algorithm',
    description: 'Complete any cardiac-related algorithm',
    icon: '❤️',
    priority: 12,
    requirement: { type: 'complete', target: 1, context: 'cardiac' },
    rewards: { gems: 120, xp: 80 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'algo-3-day': {
    id: 'algo-3-day',
    taskType: 'algorithm',
    category: 'challenge',
    title: 'Complete 3 Algorithms',
    description: 'Finish 3 different algorithms in one day',
    icon: '🔄',
    priority: 14,
    requirement: { type: 'count', target: 3 },
    rewards: { gems: 250, xp: 180 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'algo-5-marathon': {
    id: 'algo-5-marathon',
    taskType: 'algorithm',
    category: 'challenge',
    title: 'Algorithm Marathon',
    description: 'Complete 5 different algorithms',
    icon: '🏃',
    priority: 15,
    requirement: { type: 'count', target: 5 },
    rewards: { gems: 400, xp: 300 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'algo-acls': {
    id: 'algo-acls',
    taskType: 'algorithm',
    category: 'core',
    title: 'ACLS Algorithm',
    description: 'Complete any ACLS algorithm',
    icon: '🚑',
    priority: 10,
    requirement: { type: 'complete', target: 1, context: 'acls' },
    rewards: { gems: 100, xp: 70 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'algo-pals': {
    id: 'algo-pals',
    taskType: 'algorithm',
    category: 'core',
    title: 'PALS Algorithm',
    description: 'Complete any PALS algorithm',
    icon: '👶',
    priority: 10,
    requirement: { type: 'complete', target: 1, context: 'pals' },
    rewards: { gems: 100, xp: 70 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'algo-bls': {
    id: 'algo-bls',
    taskType: 'algorithm',
    category: 'quick',
    title: 'BLS Algorithm',
    description: 'Complete any BLS algorithm',
    icon: '💓',
    priority: 6,
    requirement: { type: 'complete', target: 1, context: 'bls' },
    rewards: { gems: 60, xp: 40 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'algo-review': {
    id: 'algo-review',
    taskType: 'algorithm',
    category: 'core',
    title: 'Review Algorithm',
    description: 'Repeat an algorithm you\'ve already completed',
    icon: '🔄',
    priority: 7,
    requirement: { type: 'count', target: 1, context: 'review' },
    rewards: { gems: 40, xp: 25 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'algo-perfect-streak': {
    id: 'algo-perfect-streak',
    taskType: 'algorithm',
    category: 'challenge',
    title: 'Perfect Streak',
    description: 'Get 100% on 3 algorithms in a row',
    icon: '🎯',
    priority: 15,
    requirement: { type: 'streak', target: 3, minScore: 100 },
    rewards: { gems: 300, xp: 250 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // ===== ECG MASTER HUB - VIDEOS =====
  'video-1-quick': {
    id: 'video-1-quick',
    taskType: 'video',
    category: 'quick',
    title: 'Watch 1 Video',
    description: 'Watch a complete lesson video',
    icon: '📹',
    priority: 3,
    requirement: { type: 'count', target: 1 },
    rewards: { gems: 15, xp: 10 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'video-3-core': {
    id: 'video-3-core',
    taskType: 'video',
    category: 'core',
    title: 'Watch 3 Videos',
    description: 'Complete 3 lesson videos',
    icon: '📹',
    priority: 7,
    requirement: { type: 'count', target: 3 },
    rewards: { gems: 40, xp: 25 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'video-5-challenge': {
    id: 'video-5-challenge',
    taskType: 'video',
    category: 'challenge',
    title: 'Watch 5 Videos',
    description: 'Complete 5 lesson videos in one day',
    icon: '📹',
    priority: 11,
    requirement: { type: 'count', target: 5 },
    rewards: { gems: 80, xp: 50 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'video-10-challenge': {
    id: 'video-10-challenge',
    taskType: 'video',
    category: 'challenge',
    title: 'Video Marathon',
    description: 'Watch 10 lesson videos',
    icon: '🎬',
    priority: 14,
    requirement: { type: 'count', target: 10 },
    rewards: { gems: 150, xp: 100 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // ===== ECG MASTER HUB - LESSONS =====
  'lesson-1-quick': {
    id: 'lesson-1-quick',
    taskType: 'lesson',
    category: 'quick',
    title: 'Complete 1 Lesson',
    description: 'Finish a complete ECG lesson',
    icon: '📚',
    priority: 4,
    requirement: { type: 'complete', target: 1 },
    rewards: { gems: 50, xp: 30 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-2-core': {
    id: 'lesson-2-core',
    taskType: 'lesson',
    category: 'core',
    title: 'Complete 2 Lessons',
    description: 'Finish 2 ECG lessons',
    icon: '📚',
    priority: 8,
    requirement: { type: 'complete', target: 2 },
    rewards: { gems: 90, xp: 60 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-3-challenge': {
    id: 'lesson-3-challenge',
    taskType: 'lesson',
    category: 'challenge',
    title: 'Complete 3 Lessons',
    description: 'Finish 3 ECG lessons in one day',
    icon: '📚',
    priority: 12,
    requirement: { type: 'complete', target: 3 },
    rewards: { gems: 150, xp: 100 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-80-challenge': {
    id: 'lesson-80-challenge',
    taskType: 'lesson',
    category: 'challenge',
    title: 'Score 80%+ on Lesson',
    description: 'Complete a lesson with 80% or higher',
    icon: '⭐',
    priority: 11,
    requirement: { type: 'score', target: 1, minScore: 80 },
    rewards: { gems: 120, xp: 80 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-perfect': {
    id: 'lesson-perfect',
    taskType: 'lesson',
    category: 'challenge',
    title: 'Perfect Lesson (100%)',
    description: 'Get a perfect score on a lesson',
    icon: '💯',
    priority: 15,
    requirement: { type: 'score', target: 1, minScore: 100 },
    rewards: { gems: 200, xp: 150 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // ===== ECG MASTER HUB - LESSON QUIZZES =====
  'lesson-quiz-5': {
    id: 'lesson-quiz-5',
    taskType: 'quiz',
    category: 'quick',
    title: 'Answer 5 Quiz Questions',
    description: 'Answer 5 quiz questions correctly in lessons',
    icon: '❓',
    priority: 5,
    requirement: { type: 'count', target: 5, context: 'lesson-quiz' },
    rewards: { gems: 25, xp: 15 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-quiz-10': {
    id: 'lesson-quiz-10',
    taskType: 'quiz',
    category: 'core',
    title: 'Answer 10 Quiz Questions',
    description: 'Answer 10 quiz questions correctly in lessons',
    icon: '❓',
    priority: 8,
    requirement: { type: 'count', target: 10, context: 'lesson-quiz' },
    rewards: { gems: 50, xp: 30 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'lesson-quiz-20': {
    id: 'lesson-quiz-20',
    taskType: 'quiz',
    category: 'challenge',
    title: 'Answer 20 Quiz Questions',
    description: 'Answer 20 quiz questions correctly in lessons',
    icon: '❓',
    priority: 13,
    requirement: { type: 'count', target: 20, context: 'lesson-quiz' },
    rewards: { gems: 100, xp: 70 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // ===== SCORE-BASED TASKS =====
  'perfect-3': {
    id: 'perfect-3',
    taskType: 'score',
    category: 'core',
    title: '100% On 3 Quizzes',
    description: 'Get perfect score on 3 different quizzes',
    icon: '💯',
    priority: 9,
    requirement: { type: 'score', target: 3, minScore: 100 },
    rewards: { gems: 60, xp: 40 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'perfect-5': {
    id: 'perfect-5',
    taskType: 'score',
    category: 'challenge',
    title: '100% On 5 Quizzes',
    description: 'Get perfect score on 5 different quizzes',
    icon: '💯',
    priority: 13,
    requirement: { type: 'score', target: 5, minScore: 100 },
    rewards: { gems: 100, xp: 75 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'perfect-10': {
    id: 'perfect-10',
    taskType: 'score',
    category: 'challenge',
    title: '100% On 10 Quizzes',
    description: 'Get perfect score on 10 different quizzes',
    icon: '💯',
    priority: 15,
    requirement: { type: 'score', target: 10, minScore: 100 },
    rewards: { gems: 200, xp: 150 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'score-80-plus-5': {
    id: 'score-80-plus-5',
    taskType: 'score',
    category: 'core',
    title: '80%+ On 5 Quizzes',
    description: 'Score 80% or higher on 5 quizzes',
    icon: '🎯',
    priority: 8,
    requirement: { type: 'score', target: 5, minScore: 80 },
    rewards: { gems: 50, xp: 35 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'score-90-plus-3': {
    id: 'score-90-plus-3',
    taskType: 'score',
    category: 'core',
    title: '90%+ On 3 Quizzes',
    description: 'Score 90% or higher on 3 quizzes',
    icon: '⭐',
    priority: 10,
    requirement: { type: 'score', target: 3, minScore: 90 },
    rewards: { gems: 70, xp: 45 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // ===== STREAK TASKS =====
  'streak-3': {
    id: 'streak-3',
    taskType: 'streak',
    category: 'streak',
    title: '3-Day Streak Milestone',
    description: 'Login for 3 consecutive days',
    icon: '🔥',
    priority: 1,
    requirement: { type: 'consecutive', target: 3 },
    rewards: { gems: 25, xp: 50, badge: 'Consistent' },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'streak-7': {
    id: 'streak-7',
    taskType: 'streak',
    category: 'streak',
    title: '7-Day Streak Milestone',
    description: 'Login for 7 consecutive days',
    icon: '🔥',
    priority: 1,
    requirement: { type: 'consecutive', target: 7 },
    rewards: { gems: 75, xp: 150, badge: 'Dedicated' },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'streak-14': {
    id: 'streak-14',
    taskType: 'streak',
    category: 'streak',
    title: '14-Day Streak Milestone',
    description: 'Login for 14 consecutive days',
    icon: '🔥',
    priority: 1,
    requirement: { type: 'consecutive', target: 14 },
    rewards: { gems: 150, xp: 300, badge: 'Committed' },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
  
  'streak-30': {
    id: 'streak-30',
    taskType: 'streak',
    category: 'streak',
    title: '30-Day Streak Milestone',
    description: 'Login for 30 consecutive days',
    icon: '🔥',
    priority: 1,
    requirement: { type: 'consecutive', target: 30 },
    rewards: { gems: 500, xp: 1000, badge: 'Legend' },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  // ===== COMMUNITY BONUS TASKS =====
  'community-post-1': {
    id: 'community-post-1',
    taskType: 'community-post',
    category: 'bonus',
    title: 'Share Your Knowledge',
    description: 'Create 1 post in the community feed',
    icon: '📝',
    priority: 1,
    requirement: { type: 'count', target: 1 },
    rewards: { gems: 20, xp: 15 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'community-replies-3': {
    id: 'community-replies-3',
    taskType: 'community-reply',
    category: 'bonus',
    title: 'Help Others',
    description: 'Reply to 3 community posts',
    icon: '💬',
    priority: 2,
    requirement: { type: 'count', target: 3 },
    rewards: { gems: 30, xp: 20 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'community-join-group': {
    id: 'community-join-group',
    taskType: 'community-join',
    category: 'bonus',
    title: 'Join a Study Group',
    description: 'Join 1 study group in the community',
    icon: '👥',
    priority: 3,
    requirement: { type: 'count', target: 1 },
    rewards: { gems: 25, xp: 18 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'community-invite-friend': {
    id: 'community-invite-friend',
    taskType: 'community-invite',
    category: 'bonus',
    title: 'Invite a Friend',
    description: 'Invite 1 friend to join the app',
    icon: '📲',
    priority: 4,
    requirement: { type: 'count', target: 1 },
    rewards: { gems: 50, xp: 30 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'community-likes-5': {
    id: 'community-likes-5',
    taskType: 'community-like',
    category: 'bonus',
    title: 'Show Appreciation',
    description: 'Like 5 community posts',
    icon: '❤️',
    priority: 5,
    requirement: { type: 'count', target: 5 },
    rewards: { gems: 15, xp: 10 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'community-post-ecg': {
    id: 'community-post-ecg',
    taskType: 'community-post',
    category: 'bonus',
    title: 'Share an ECG',
    description: 'Post 1 ECG image in the community',
    icon: '📊',
    priority: 6,
    requirement: { type: 'count', target: 1, context: 'ecg-image' },
    rewards: { gems: 35, xp: 25 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },

  'community-replies-helpful': {
    id: 'community-replies-helpful',
    taskType: 'community-reply',
    category: 'bonus',
    title: 'Helpful Responses',
    description: 'Reply to 5 posts with helpful answers',
    icon: '🤝',
    priority: 7,
    requirement: { type: 'count', target: 5 },
    rewards: { gems: 40, xp: 30 },
    progress: 0,
    completed: false,
    createdAt: now(),
    expiresAt: getEndOfDay(),
    isActive: true
  },
};

// ============================================
// TASK SELECTION HELPERS
// ============================================

export function getTasksByCategory(category: 'quick' | 'core' | 'challenge' | 'streak' | 'bonus') {
  return Object.values(DAILY_TASK_TEMPLATES).filter(task => task.category === category);
}

export function getTasksByType(taskType: DailyTaskDefinition['taskType']) {
  return Object.values(DAILY_TASK_TEMPLATES).filter(task => task.taskType === taskType);
}

export function getTasksByMode(mode: string) {
  return Object.values(DAILY_TASK_TEMPLATES).filter(
    task => task.requirement.context === mode
  );
}

export function selectDailyTasks(seed: number, userStreak: number): DailyTaskDefinition[] {
  const selected: DailyTaskDefinition[] = [];
  
  // 1. ALWAYS: Login + Event
  selected.push(DAILY_TASK_TEMPLATES['daily-login']);
  selected.push(DAILY_TASK_TEMPLATES['event-participate']);
  
  // 2. ALWAYS: Lesson & Algorithm (guaranteed daily appearance)
  const lessonTasks = getTasksByType('lesson').filter(t => !selected.includes(t));
  selected.push(...selectRandom(lessonTasks, 1, seed + 50));
  
  const algoTasks = getTasksByType('algorithm').filter(t => !selected.includes(t));
  selected.push(...selectRandom(algoTasks, 1, seed + 75));
  
  // 3. QUICK WINS: Select 2
  const quickWins = getTasksByCategory('quick').filter(t => !selected.includes(t));
  selected.push(...selectRandom(quickWins, 2, seed));
  
  // 4. CORE ACTIVITIES: Select 3 (reduced to make room for bonus)
  const coreActivities = getTasksByCategory('core').filter(t => !selected.includes(t));
  selected.push(...selectRandom(coreActivities, 3, seed + 100));
  
  // 5. CHALLENGES: Select 2 (reduced to make room for bonus)
  const challenges = getTasksByCategory('challenge');
  selected.push(...selectRandom(challenges, 2, seed + 200));
  
  // 6. COMMUNITY BONUS TASKS: Select 2
  const bonusTasks = getTasksByCategory('bonus');
  selected.push(...selectRandom(bonusTasks, 2, seed + 300));
  
  // 7. STREAK: Add active streak milestone
  if (userStreak >= 30) {
    selected.push(DAILY_TASK_TEMPLATES['streak-30']);
  } else if (userStreak >= 14) {
    selected.push(DAILY_TASK_TEMPLATES['streak-14']);
  } else if (userStreak >= 7) {
    selected.push(DAILY_TASK_TEMPLATES['streak-7']);
  } else if (userStreak >= 3) {
    selected.push(DAILY_TASK_TEMPLATES['streak-3']);
  }
  
  return selected.slice(0, 15);
}

function selectRandom<T>(items: T[], count: number, seed: number): T[] {
  const shuffled = [...items].sort((a, b) => {
    const hashA = (seed + JSON.stringify(a).charCodeAt(0)) % 1000;
    const hashB = (seed + JSON.stringify(b).charCodeAt(0)) % 1000;
    return hashA - hashB;
  });
  
  return shuffled.slice(0, Math.min(count, items.length));
}
