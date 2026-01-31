/**
 * Reel Quiz Service
 * 
 * Handles quiz fetching, response recording, and statistics.
 * Integrates with reels to provide interactive learning.
 */

import { db } from '@/firebase';
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  Timestamp,
  orderBy,
  limit,
  DocumentData,
} from 'firebase/firestore';
import { ReelQuiz, UserReelQuizResponse, UserQuizStats } from '@/types/reelQuiz';

const QUIZ_COLLECTION = 'reelQuizzes';
const RESPONSES_COLLECTION = 'userReelQuizResponses';

// Cache for quizzes (5 minute TTL)
let quizCache: Record<string, ReelQuiz[]> = {};
let quizCacheTimestamp: Record<string, number> = {};
const QUIZ_CACHE_DURATION = 5 * 60 * 1000;

// Track recently shown quizzes to avoid immediate repeats (per series)
const recentlyShownQuizzes: Record<string, Set<string>> = {};
const MAX_RECENT_QUIZZES = 3; // Remember last 3 quizzes per series

/**
 * Get random quiz for a specific series (with anti-repeat logic)
 */
export async function getQuizForSeries(series: string, userId?: string): Promise<ReelQuiz | null> {
  try {
    const now = Date.now();
    
    // Check cache first
    if (
      quizCache[series] &&
      quizCacheTimestamp[series] &&
      now - quizCacheTimestamp[series] < QUIZ_CACHE_DURATION
    ) {
      const cachedQuizzes = quizCache[series];
      if (cachedQuizzes.length > 0) {
        const selectedQuiz = selectNonRepeatingQuiz(series, cachedQuizzes);
        console.log(`📦 Returning cached quiz for ${series} (avoiding repeats)`);
        return selectedQuiz;
      }
    }

    console.log(`🔍 Fetching quizzes for series: ${series}`);
    
    const quizzesQuery = query(
      collection(db, QUIZ_COLLECTION),
      where('series', '==', series),
      orderBy('order', 'asc')
    );
    
    const snapshot = await getDocs(quizzesQuery);
    
    if (snapshot.empty) {
      console.warn(`⚠️ No quizzes found for series: ${series}`);
      quizCache[series] = [];
      quizCacheTimestamp[series] = now;
      return null;
    }
    
    const quizzes: ReelQuiz[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data() as Omit<ReelQuiz, 'id'>,
    }));
    
    // Update cache
    quizCache[series] = quizzes;
    quizCacheTimestamp[series] = now;
    
    // Select quiz with anti-repeat logic
    const selectedQuiz = selectNonRepeatingQuiz(series, quizzes);
    
    console.log(`✅ Fetched ${quizzes.length} quiz(zes) for ${series}, selected non-repeating one`);
    return selectedQuiz;
    
  } catch (error) {
    console.error('❌ Error fetching quiz:', error);
    return null;
  }
}

/**
 * Select a quiz that hasn't been shown recently
 */
function selectNonRepeatingQuiz(series: string, quizzes: ReelQuiz[]): ReelQuiz {
  if (!recentlyShownQuizzes[series]) {
    recentlyShownQuizzes[series] = new Set();
  }
  
  const recentSet = recentlyShownQuizzes[series];
  
  // Filter out recently shown quizzes
  const availableQuizzes = quizzes.filter(q => q.id && !recentSet.has(q.id));
  
  // If all quizzes have been shown recently, reset and use all
  const quizzesToChooseFrom = availableQuizzes.length > 0 ? availableQuizzes : quizzes;
  
  if (availableQuizzes.length === 0) {
    console.log(`🔄 All quizzes shown recently for ${series}, resetting...`);
    recentSet.clear();
  }
  
  // Select random quiz
  const randomIndex = Math.floor(Math.random() * quizzesToChooseFrom.length);
  const selectedQuiz = quizzesToChooseFrom[randomIndex];
  
  // Track this quiz as recently shown
  if (selectedQuiz.id) {
    recentSet.add(selectedQuiz.id);
    
    // Keep only last MAX_RECENT_QUIZZES
    if (recentSet.size > MAX_RECENT_QUIZZES) {
      const firstItem = recentSet.values().next().value;
      recentSet.delete(firstItem);
    }
  }
  
  return selectedQuiz;
}

/**
 * Get all quizzes for a series (for admin)
 */
export async function getAllQuizzesForSeries(series: string): Promise<ReelQuiz[]> {
  try {
    const quizzesQuery = query(
      collection(db, QUIZ_COLLECTION),
      where('series', '==', series),
      orderBy('order', 'asc')
    );
    
    const snapshot = await getDocs(quizzesQuery);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data() as Omit<ReelQuiz, 'id'>,
    }));
  } catch (error) {
    console.error('Error fetching all quizzes:', error);
    return [];
  }
}

/**
 * Record user's quiz response
 */
export async function recordQuizResponse(
  userId: string,
  quizId: string,
  series: string,
  selectedAnswer: number,
  correctAnswer: number,
  xpReward: number,
  gemsReward: number = 10
): Promise<{ isCorrect: boolean; xpEarned: number; gemsEarned: number }> {
  try {
    const isCorrect = selectedAnswer === correctAnswer;
    const xpEarned = isCorrect ? xpReward : 0;
    const gemsEarned = isCorrect ? gemsReward : 0;
    
    const response: Omit<UserReelQuizResponse, 'id'> = {
      userId,
      quizId,
      series,
      selectedAnswer,
      isCorrect,
      xpEarned,
      gemsEarned,
      timestamp: Timestamp.now(),
    };
    
    await addDoc(collection(db, RESPONSES_COLLECTION), response);
    
    console.log(`✅ Quiz response recorded: ${isCorrect ? 'Correct ✓' : 'Incorrect ✗'} (+${xpEarned} XP, +${gemsEarned} gems)`);
    
    return { isCorrect, xpEarned, gemsEarned };
    
  } catch (error) {
    console.error('❌ Error recording quiz response:', error);
    return { isCorrect: false, xpEarned: 0, gemsEarned: 0 };
  }
}

/**
 * Get user's quiz statistics
 */
export async function getUserQuizStats(userId: string): Promise<UserQuizStats> {
  try {
    const responsesQuery = query(
      collection(db, RESPONSES_COLLECTION),
      where('userId', '==', userId)
    );
    
    const snapshot = await getDocs(responsesQuery);
    const responses = snapshot.docs.map(doc => doc.data() as UserReelQuizResponse);
    
    const totalQuizzes = responses.length;
    const correctAnswers = responses.filter(r => r.isCorrect).length;
    const totalXpEarned = responses.reduce((sum, r) => sum + r.xpEarned, 0);
    
    // Calculate series-specific stats
    const seriesStats: Record<string, { attempted: number; correct: number; accuracy: number }> = {};
    
    responses.forEach(response => {
      if (!seriesStats[response.series]) {
        seriesStats[response.series] = { attempted: 0, correct: 0, accuracy: 0 };
      }
      
      seriesStats[response.series].attempted++;
      if (response.isCorrect) {
        seriesStats[response.series].correct++;
      }
    });
    
    // Calculate accuracy for each series
    Object.keys(seriesStats).forEach(series => {
      const stats = seriesStats[series];
      stats.accuracy = stats.attempted > 0 ? (stats.correct / stats.attempted) * 100 : 0;
    });
    
    return {
      totalQuizzes,
      correctAnswers,
      accuracy: totalQuizzes > 0 ? (correctAnswers / totalQuizzes) * 100 : 0,
      totalXpEarned,
      seriesStats,
    };
    
  } catch (error) {
    console.error('Error fetching quiz stats:', error);
    return {
      totalQuizzes: 0,
      correctAnswers: 0,
      accuracy: 0,
      totalXpEarned: 0,
      seriesStats: {},
    };
  }
}

/**
 * Create a new quiz (admin only)
 */
export async function createQuiz(quizData: Omit<ReelQuiz, 'id' | 'createdAt'>): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, QUIZ_COLLECTION), {
      ...quizData,
      createdAt: Timestamp.now(),
    });
    
    // Clear cache for this series
    delete quizCache[quizData.series];
    delete quizCacheTimestamp[quizData.series];
    
    console.log(`✅ Quiz created: ${docRef.id} for series ${quizData.series}`);
    return docRef.id;
    
  } catch (error) {
    console.error('Error creating quiz:', error);
    throw new Error('Failed to create quiz');
  }
}

/**
 * Clear quiz cache (useful for admin operations)
 */
export function clearQuizCache(series?: string): void {
  if (series) {
    delete quizCache[series];
    delete quizCacheTimestamp[series];
    console.log(`🗑️ Quiz cache cleared for series: ${series}`);
  } else {
    quizCache = {};
    quizCacheTimestamp = {};
    console.log('🗑️ All quiz cache cleared');
  }
}

/**
 * Get user's recent quiz performance (last 10 quizzes)
 */
export async function getRecentQuizPerformance(userId: string, limitCount: number = 10) {
  try {
    const responsesQuery = query(
      collection(db, RESPONSES_COLLECTION),
      where('userId', '==', userId),
      orderBy('timestamp', 'desc'),
      limit(limitCount)
    );
    
    const snapshot = await getDocs(responsesQuery);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data() as Omit<UserReelQuizResponse, 'id'>,
    }));
    
  } catch (error) {
    console.error('Error fetching recent quiz performance:', error);
    return [];
  }
}
