/**
 * ECG Badge System - Professional Achievement Badges
 * 
 * Beautiful badges with unlock criteria, celebration popups, and social sharing
 * 
 * Badge Categories:
 * - Learning Progress (lesson completion)
 * - Quiz Master (quiz milestones)
 * - Algorithm Expert (algorithm completion)
 * - Reel Enthusiast (reel watching)
 * - Dedication (streaks, consistency)
 */

export interface Badge {
  id: string;
  name: string;
  description: string;
  category: 'learning' | 'quiz' | 'algorithm' | 'reels' | 'dedication' | 'special';
  icon: string; // Lucide icon name
  color: string; // Gradient colors
  rarity: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  criteria: BadgeCriteria;
  reward: {
    xp: number;
    gems: number;
    title?: string; // Special title for profile
  };
  shareMessage: string; // Template for social sharing
}

export interface BadgeCriteria {
  type: 'lessons' | 'quizzes' | 'algorithms' | 'reels' | 'streak' | 'perfect_score' | 'special';
  requirement: number;
  description: string;
}

export interface UnlockedBadge extends Badge {
  unlockedAt: string;
  progress?: number; // For multi-step badges
}

/**
 * 10 Core Badges with Beautiful Icons and Professional Design
 */
export const CORE_BADGES: Badge[] = [
  // 1. LEARNING PROGRESS - First Module Completion (3 lessons)
  {
    id: 'ecg-fundamentals-master',
    name: 'Rhythm Rookie',
    description: 'Completed your first module - the journey begins! 🎯',
    category: 'learning',
    icon: 'GraduationCap', // 🎓
    color: 'from-blue-400 to-cyan-500',
    rarity: 'bronze',
    criteria: {
      type: 'lessons',
      requirement: 3,
      description: 'Complete 3 lessons in a single module'
    },
    reward: {
      xp: 200,
      gems: 50
    },
    shareMessage: 'Just earned Rhythm Rookie badge! 🎓 My ECG journey has begun! #RhythmRookie #ECGKid'
  },

  // 2. QUIZ MASTER - 10 Quiz Milestone
  {
    id: 'quiz-champion',
    name: 'Quiz Conqueror',
    description: 'Dominated 10 quiz challenges like a boss! 💪',
    category: 'quiz',
    icon: 'Trophy', // 🏆
    color: 'from-amber-400 to-orange-500',
    rarity: 'silver',
    criteria: {
      type: 'quizzes',
      requirement: 10,
      description: 'Complete 10 quizzes with passing scores'
    },
    reward: {
      xp: 300,
      gems: 75
    },
    shareMessage: 'Quiz Conqueror unlocked! 🏆 10 challenges crushed! #QuizConqueror #ECGMaster'
  },

  // 3. ALGORITHM EXPERT - First Algorithm
  {
    id: 'lifesaver-initiate',
    name: 'First Responder',
    description: 'Mastered your first life-saving algorithm! 🚑',
    category: 'algorithm',
    icon: 'Heart', // ❤️
    color: 'from-red-400 to-pink-500',
    rarity: 'bronze',
    criteria: {
      type: 'algorithms',
      requirement: 1,
      description: 'Complete 1 algorithm module'
    },
    reward: {
      xp: 250,
      gems: 60
    },
    shareMessage: 'First Responder badge earned! ❤️ Ready to save lives! #FirstResponder #ECGKid'
  },

  // 4. ALGORITHM EXPERT - 3rd Algorithm
  {
    id: 'algorithm-specialist',
    name: 'Code Blue Hero',
    description: '3 critical algorithms conquered - lifesaver mode activated! 🦸',
    category: 'algorithm',
    icon: 'Activity', // 📈
    color: 'from-purple-400 to-indigo-500',
    rarity: 'silver',
    criteria: {
      type: 'algorithms',
      requirement: 3,
      description: 'Complete 3 algorithm modules'
    },
    reward: {
      xp: 400,
      gems: 100,
      title: 'Code Blue Hero'
    },
    shareMessage: 'Code Blue Hero certified! 📈 3 life-saving protocols mastered! #CodeBlueHero #ECGKid'
  },

  // 5. ALGORITHM EXPERT - 5th Algorithm
  {
    id: 'emergency-response-pro',
    name: 'ER Champion',
    description: '5 emergency algorithms mastered - unstoppable force! ⚡',
    category: 'algorithm',
    icon: 'Zap', // ⚡
    color: 'from-yellow-400 to-amber-500',
    rarity: 'gold',
    criteria: {
      type: 'algorithms',
      requirement: 5,
      description: 'Complete 5 algorithm modules'
    },
    reward: {
      xp: 600,
      gems: 150,
      title: 'ER Champion'
    },
    shareMessage: 'ER Champion unlocked! ⚡ 5 algorithms conquered! #ERChampion #EmergencyMedicine'
  },

  // 6. ALGORITHM EXPERT - 10th Algorithm
  {
    id: 'resuscitation-expert',
    name: 'Resus Legend',
    description: '10 algorithms mastered - legendary status achieved! 🏥',
    category: 'algorithm',
    icon: 'Award', // 🎖️
    color: 'from-emerald-400 to-teal-500',
    rarity: 'platinum',
    criteria: {
      type: 'algorithms',
      requirement: 10,
      description: 'Complete 10 algorithm modules'
    },
    reward: {
      xp: 1000,
      gems: 250,
      title: 'Resus Legend'
    },
    shareMessage: 'Resus Legend certified! 🎖️ 10 algorithms mastered! #ResusLegend #ECGKid'
  },

  // 7. REEL ENTHUSIAST - 25 Reels Watched
  {
    id: 'cardio-scholar',
    name: 'Reel Fanatic',
    description: '25 reels devoured - learning addiction confirmed! 📱',
    category: 'reels',
    icon: 'Video', // 🎥
    color: 'from-pink-400 to-rose-500',
    rarity: 'silver',
    criteria: {
      type: 'reels',
      requirement: 25,
      description: 'Watch 25 educational reels'
    },
    reward: {
      xp: 350,
      gems: 80
    },
    shareMessage: 'Reel Fanatic badge unlocked! 🎥 25 videos watched! #ReelFanatic #AlwaysLearning'
  },

  // 8. DEDICATION - 7 Day Streak
  {
    id: 'rhythm-keeper',
    name: 'Streak Master',
    description: '7-day streak maintained - consistency is your superpower! 🔥',
    category: 'dedication',
    icon: 'Flame', // 🔥
    color: 'from-orange-400 to-red-500',
    rarity: 'gold',
    criteria: {
      type: 'streak',
      requirement: 7,
      description: 'Maintain 7-day streak'
    },
    reward: {
      xp: 500,
      gems: 120,
      title: 'Streak Master'
    },
    shareMessage: 'Streak Master unlocked! 🔥 7 days straight! #StreakMaster #DailyGrind'
  },

  // 9. SPECIAL - Perfect Score
  {
    id: 'perfectionist',
    name: 'Flawless Finisher',
    description: '100% quiz score - absolute perfection! ✨',
    category: 'special',
    icon: 'Star', // ⭐
    color: 'from-yellow-300 to-yellow-500',
    rarity: 'diamond',
    criteria: {
      type: 'perfect_score',
      requirement: 1,
      description: 'Score 100% on any quiz'
    },
    reward: {
      xp: 800,
      gems: 200,
      title: 'Flawless Finisher'
    },
    shareMessage: 'Flawless Finisher achieved! ⭐ Perfect score! #FlawlessFinisher #Perfection'
  },

  // 10. ULTIMATE - Complete 20 Algorithms
  {
    id: 'cardiac-legend',
    name: 'ECG Master',
    description: '20 algorithms conquered - you are a master! 👑',
    category: 'algorithm',
    icon: 'Crown', // 👑
    color: 'from-purple-500 via-pink-500 to-yellow-500',
    rarity: 'diamond',
    criteria: {
      type: 'algorithms',
      requirement: 20,
      description: 'Complete 20 algorithm modules'
    },
    reward: {
      xp: 2000,
      gems: 500,
      title: '👑 ECG Master'
    },
    shareMessage: 'ECG MASTER STATUS UNLOCKED! 👑 20 algorithms conquered! #ECGMaster #Ultimate'
  }
];

/**
 * Badge rarity colors for UI
 */
export const RARITY_COLORS = {
  bronze: {
    bg: 'from-amber-700 to-amber-900',
    text: 'text-amber-100',
    glow: 'shadow-amber-500/50',
    border: 'border-amber-600'
  },
  silver: {
    bg: 'from-gray-400 to-gray-600',
    text: 'text-gray-100',
    glow: 'shadow-gray-500/50',
    border: 'border-gray-500'
  },
  gold: {
    bg: 'from-yellow-400 to-yellow-600',
    text: 'text-yellow-50',
    glow: 'shadow-yellow-500/50',
    border: 'border-yellow-500'
  },
  platinum: {
    bg: 'from-cyan-300 to-cyan-600',
    text: 'text-cyan-50',
    glow: 'shadow-cyan-500/50',
    border: 'border-cyan-400'
  },
  diamond: {
    bg: 'from-purple-400 via-pink-500 to-blue-500',
    text: 'text-white',
    glow: 'shadow-purple-500/50',
    border: 'border-purple-400'
  }
};

/**
 * Get badge by ID
 */
export const getBadgeById = (badgeId: string): Badge | undefined => {
  return CORE_BADGES.find(badge => badge.id === badgeId);
};

/**
 * Get all badges for a category
 */
export const getBadgesByCategory = (category: Badge['category']): Badge[] => {
  return CORE_BADGES.filter(badge => badge.category === category);
};

/**
 * Check if user meets badge criteria
 */
export const checkBadgeCriteria = (badge: Badge, userProgress: {
  lessonsCompleted: number;
  quizzesCompleted: number;
  algorithmsCompleted: number;
  reelsWatched: number;
  currentStreak: number;
  perfectScores: number;
}): boolean => {
  switch (badge.criteria.type) {
    case 'lessons':
      return userProgress.lessonsCompleted >= badge.criteria.requirement;
    case 'quizzes':
      return userProgress.quizzesCompleted >= badge.criteria.requirement;
    case 'algorithms':
      return userProgress.algorithmsCompleted >= badge.criteria.requirement;
    case 'reels':
      return userProgress.reelsWatched >= badge.criteria.requirement;
    case 'streak':
      return userProgress.currentStreak >= badge.criteria.requirement;
    case 'perfect_score':
      return userProgress.perfectScores >= badge.criteria.requirement;
    default:
      return false;
  }
};

/**
 * Get unlockable badges based on current progress
 */
export const getUnlockableBadges = (
  unlockedBadges: string[],
  userProgress: {
    lessonsCompleted: number;
    quizzesCompleted: number;
    algorithmsCompleted: number;
    reelsWatched: number;
    currentStreak: number;
    perfectScores: number;
  }
): Badge[] => {
  return CORE_BADGES.filter(badge => {
    // Skip already unlocked badges
    if (unlockedBadges.includes(badge.id)) return false;
    
    // Check if criteria met
    return checkBadgeCriteria(badge, userProgress);
  });
};

export default CORE_BADGES;
