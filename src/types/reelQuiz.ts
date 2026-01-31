/**
 * Reel Quiz Types
 * 
 * Interactive quizzes integrated into the reel feed.
 * Shows after every 3 reels to reinforce learning.
 */

import { Timestamp } from 'firebase/firestore';
import { Reel } from './reels';

export interface ReelQuiz {
  id?: string;
  series: string; // 'heart-anatomy', 'stemi', 'nstemi', etc.
  question: string;
  options: string[]; // Array of 4 options
  correctAnswer: number; // Index of correct option (0-3)
  explanation: string; // Shown after answer
  xpReward: number; // XP awarded for correct answer (default: 50)
  gemsReward?: number; // Gems awarded for correct answer (default: 10)
  difficulty: 'easy' | 'medium' | 'hard';
  imageUrl?: string; // Optional ECG/anatomy image
  order: number; // Quiz sequence within series
  createdAt: Timestamp;
  updatedAt?: Timestamp;
}

export interface UserReelQuizResponse {
  id?: string;
  userId: string;
  quizId: string;
  series: string;
  selectedAnswer: number;
  isCorrect: boolean;
  xpEarned: number;
  gemsEarned?: number;
  timestamp: Timestamp;
}

export interface UserQuizStats {
  totalQuizzes: number;
  correctAnswers: number;
  accuracy: number; // Percentage (0-100)
  totalXpEarned: number;
  seriesStats: Record<string, {
    attempted: number;
    correct: number;
    accuracy: number;
  }>;
}

// Union type for feed items (can be reel or quiz)
export type ReelFeedItem = Reel | ReelQuiz;

/**
 * Type guard to check if item is a quiz
 */
export function isQuiz(item: ReelFeedItem | undefined | null): item is ReelQuiz {
  return item != null && typeof item === 'object' && 'question' in item && 'options' in item && 'correctAnswer' in item;
}

/**
 * Type guard to check if item is a reel
 */
export function isReel(item: ReelFeedItem | undefined | null): item is Reel {
  return item != null && typeof item === 'object' && 'videoUrl' in item && !('question' in item);
}

// Constants
export const QUIZ_INTERVAL = 3; // Show quiz after every 3 reels
export const DEFAULT_QUIZ_XP = 50;
export const DEFAULT_QUIZ_GEMS = 10;
export const QUIZ_DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
