/**
 * Firebase ECG Quiz Service
 * Fetches quizzes from Firebase Firestore with caching and offline support
 */

import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  query, 
  where,
  orderBy,
  limit,
  QueryConstraint
} from 'firebase/firestore';
import { db } from '../firebase';

// Quiz interface
export interface ECGQuiz {
  id: string;
  question: string;
  imageUrl: string;
  correctAnswer: string;
  options: string[];
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category?: string;
  tags?: string[];
  heartRate?: number;
  medicalContext?: {
    mechanism?: string;
    clinical_significance?: string;
    management?: string;
  };
  index?: number;
  firebase_id?: string;
  uploaded_at?: string;
}

export interface QuizMetadata {
  total_quizzes: number;
  last_updated: string;
  version: string;
  batches: {
    basic_rhythms: number;
    extended_rhythms: number;
    mi_focused: number;
    flash_mode: number;
  };
  categories: string[];
  game_modes: string[];
}

// In-memory cache for quizzes
class QuizCache {
  private cache: Map<string, ECGQuiz[]> = new Map();
  private metadata: QuizMetadata | null = null;
  private lastFetch: number = 0;
  private CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

  set(key: string, quizzes: ECGQuiz[]) {
    this.cache.set(key, quizzes);
    this.lastFetch = Date.now();
  }

  get(key: string): ECGQuiz[] | null {
    if (Date.now() - this.lastFetch > this.CACHE_DURATION) {
      this.clear();
      return null;
    }
    return this.cache.get(key) || null;
  }

  setMetadata(meta: QuizMetadata) {
    this.metadata = meta;
  }

  getMetadata(): QuizMetadata | null {
    return this.metadata;
  }

  clear() {
    this.cache.clear();
    this.metadata = null;
    this.lastFetch = 0;
  }

  has(key: string): boolean {
    return this.cache.has(key) && Date.now() - this.lastFetch < this.CACHE_DURATION;
  }
}

const quizCache = new QuizCache();

/**
 * Fetch quiz metadata from Firebase
 */
export async function getQuizMetadata(): Promise<QuizMetadata> {
  try {
    // Check cache first
    const cached = quizCache.getMetadata();
    if (cached) {
      console.log('📦 Using cached metadata');
      return cached;
    }

    console.log('🔥 Fetching metadata from Firebase...');
    const metaRef = doc(db, 'ecg-quizzes-meta', 'info');
    const metaSnap = await getDoc(metaRef);

    if (metaSnap.exists()) {
      const metadata = metaSnap.data() as QuizMetadata;
      quizCache.setMetadata(metadata);
      console.log(`✅ Metadata loaded: ${metadata.total_quizzes} quizzes available`);
      return metadata;
    } else {
      throw new Error('Quiz metadata not found in Firebase');
    }
  } catch (error) {
    console.error('❌ Error fetching metadata:', error);
    throw error;
  }
}

/**
 * Fetch all quizzes from Firebase
 */
export async function getAllQuizzes(): Promise<ECGQuiz[]> {
  try {
    // Check cache first
    const cacheKey = 'all_quizzes';
    const cached = quizCache.get(cacheKey);
    if (cached) {
      console.log(`📦 Using cached quizzes: ${cached.length} quizzes`);
      return cached;
    }

    console.log('🔥 Fetching all quizzes from Firebase...');
    const quizzesRef = collection(db, 'ecg-quizzes');
    const snapshot = await getDocs(quizzesRef);

    const quizzes: ECGQuiz[] = [];
    snapshot.forEach(doc => {
      quizzes.push(doc.data() as ECGQuiz);
    });

    // Sort by index
    quizzes.sort((a, b) => (a.index || 0) - (b.index || 0));

    quizCache.set(cacheKey, quizzes);
    console.log(`✅ Loaded ${quizzes.length} quizzes from Firebase`);

    return quizzes;
  } catch (error) {
    console.error('❌ Error fetching quizzes:', error);
    throw error;
  }
}

/**
 * Fetch quizzes by category
 */
export async function getQuizzesByCategory(category: string): Promise<ECGQuiz[]> {
  try {
    const cacheKey = `category_${category}`;
    const cached = quizCache.get(cacheKey);
    if (cached) {
      console.log(`📦 Using cached ${category} quizzes: ${cached.length}`);
      return cached;
    }

    console.log(`🔥 Fetching ${category} quizzes from Firebase...`);
    const quizzesRef = collection(db, 'ecg-quizzes');
    const q = query(quizzesRef, where('category', '==', category));
    const snapshot = await getDocs(q);

    const quizzes: ECGQuiz[] = [];
    snapshot.forEach(doc => {
      quizzes.push(doc.data() as ECGQuiz);
    });

    quizCache.set(cacheKey, quizzes);
    console.log(`✅ Loaded ${quizzes.length} ${category} quizzes`);

    return quizzes;
  } catch (error) {
    console.error(`❌ Error fetching ${category} quizzes:`, error);
    throw error;
  }
}

/**
 * Fetch quizzes by difficulty
 */
export async function getQuizzesByDifficulty(difficulty: 'easy' | 'medium' | 'hard'): Promise<ECGQuiz[]> {
  try {
    const cacheKey = `difficulty_${difficulty}`;
    const cached = quizCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const quizzesRef = collection(db, 'ecg-quizzes');
    const q = query(quizzesRef, where('difficulty', '==', difficulty));
    const snapshot = await getDocs(q);

    const quizzes: ECGQuiz[] = [];
    snapshot.forEach(doc => {
      quizzes.push(doc.data() as ECGQuiz);
    });

    quizCache.set(cacheKey, quizzes);
    return quizzes;
  } catch (error) {
    console.error(`❌ Error fetching ${difficulty} quizzes:`, error);
    throw error;
  }
}

/**
 * Fetch flash mode quizzes (30-second timer quizzes)
 */
export async function getFlashModeQuizzes(): Promise<ECGQuiz[]> {
  try {
    const cacheKey = 'flash_mode';
    const cached = quizCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    console.log('🔥 Fetching flash mode quizzes...');
    const quizzesRef = collection(db, 'ecg-quizzes');
    const q = query(quizzesRef, where('id', '>=', 'flash_'), where('id', '<', 'flash_\uf8ff'));
    const snapshot = await getDocs(q);

    const quizzes: ECGQuiz[] = [];
    snapshot.forEach(doc => {
      quizzes.push(doc.data() as ECGQuiz);
    });

    quizCache.set(cacheKey, quizzes);
    console.log(`✅ Loaded ${quizzes.length} flash mode quizzes`);

    return quizzes;
  } catch (error) {
    console.error('❌ Error fetching flash mode quizzes:', error);
    throw error;
  }
}

/**
 * Fetch MI-focused quizzes
 */
export async function getMIQuizzes(): Promise<ECGQuiz[]> {
  try {
    const cacheKey = 'mi_quizzes';
    const cached = quizCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const quizzesRef = collection(db, 'ecg-quizzes');
    const q = query(quizzesRef, where('id', '>=', 'quiz_mi_'), where('id', '<', 'quiz_mi_\uf8ff'));
    const snapshot = await getDocs(q);

    const quizzes: ECGQuiz[] = [];
    snapshot.forEach(doc => {
      quizzes.push(doc.data() as ECGQuiz);
    });

    quizCache.set(cacheKey, quizzes);
    return quizzes;
  } catch (error) {
    console.error('❌ Error fetching MI quizzes:', error);
    throw error;
  }
}

/**
 * Get random quizzes for practice mode
 */
export async function getRandomQuizzes(count: number = 10): Promise<ECGQuiz[]> {
  try {
    const allQuizzes = await getAllQuizzes();
    
    // Shuffle and return random quizzes
    const shuffled = [...allQuizzes].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  } catch (error) {
    console.error('❌ Error getting random quizzes:', error);
    throw error;
  }
}

/**
 * Clear quiz cache (useful for refresh)
 */
export function clearQuizCache() {
  quizCache.clear();
  console.log('🧹 Quiz cache cleared');
}

/**
 * Preload all quizzes for offline use
 */
export async function preloadQuizzes(): Promise<void> {
  try {
    console.log('📥 Preloading quizzes for offline use...');
    await getAllQuizzes();
    await getQuizMetadata();
    console.log('✅ Quizzes preloaded successfully');
  } catch (error) {
    console.error('❌ Error preloading quizzes:', error);
    throw error;
  }
}

export default {
  getQuizMetadata,
  getAllQuizzes,
  getQuizzesByCategory,
  getQuizzesByDifficulty,
  getFlashModeQuizzes,
  getMIQuizzes,
  getRandomQuizzes,
  clearQuizCache,
  preloadQuizzes
};
