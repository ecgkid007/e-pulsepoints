/**
 * Type definitions for the 24 Life-Saving Algorithms module system
 */

export type AlgorithmCategory = 'BLS' | 'ACLS' | 'Airway' | 'Pulmonary' | 'Procedures' | 'Toxicology';

/**
 * Represents a single step in the algorithm flowchart
 */
export interface FlowchartStep {
  id: string | number;
  type?: 'assessment' | 'action' | 'decision' | 'critical' | 'medication' | 'procedure';
  title: string;
  description: string;
  content?: string; // Deprecated, use title instead
  details?: string; // Deprecated, use description instead
  nextSteps?: (string | number)[]; // Array of step IDs for navigation
}

/**
 * Represents an option in a scenario step
 */
export interface ScenarioOption {
  label: string;
  nextStep: number;
  isCorrect?: boolean;
  feedback?: string;
}

/**
 * Represents a single step in the interactive scenario flow
 */
export interface ScenarioStep {
  id: number;
  title: string;
  description: string;
  animation?: string; // Lottie animation URL
  scenarioText: string;
  options: ScenarioOption[];
  isComplete?: boolean;
}

/**
 * Represents a flashcard for learning
 */
export interface Flashcard {
  id?: string | number;
  term: string;
  description: string;
  front?: string; // Deprecated, use term instead
  back?: string; // Deprecated, use description instead
  category?: string;
}

/**
 * Represents a quiz question
 */
export interface QuizQuestion {
  id?: string | number;
  question: string;
  options: string[];
  answerIndex: number; // Index of correct option (0-based)
  correctAnswer?: number; // Deprecated, use answerIndex instead
  explanation: string;
}

/**
 * Main algorithm module structure
 */
export interface AlgorithmModule {
  id: string | number;
  title: string;
  category: AlgorithmCategory;
  description: string;
  icon?: string; // Emoji or icon identifier
  youtubeLink: string;
  flowchartId: string;
  flowchartSteps: FlowchartStep[];
  scenarioSteps?: ScenarioStep[]; // Interactive scenario flow
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
  unlocked: boolean;
  completed: boolean;
  score: number | null;
  passingScore: number; // Default: 60
}

/**
 * User's progress for a specific algorithm module
 */
export interface AlgorithmProgress {
  moduleId: string;
  userId: string;
  unlocked: boolean;
  completed: boolean;
  score: number | null;
  attempts: number;
  lastAttemptDate: string | null;
  completedDate: string | null;
  flashcardsViewed: boolean;
  flowchartViewed: boolean;
  rewardsAwarded?: boolean; // Track if XP/Gems were already given for first completion
}

/**
 * Heart system for quiz attempts
 */
export interface HeartSystem {
  userId: string;
  currentHearts: number; // Max 5
  maxHearts: number; // Default: 5
  lastRegenerationTime: string; // ISO timestamp
  nextRegenerationTime: string; // ISO timestamp (24 hours from last)
  totalHeartsPurchased: number;
  lastPurchaseDate: string | null;
}

/**
 * Purchase record for hearts
 */
export interface HeartPurchase {
  userId: string;
  purchaseId: string;
  hearts: number; // Always 5 for ₹49
  price: number; // In rupees
  currency: string; // 'INR'
  purchaseDate: string; // ISO timestamp
  playStoreOrderId?: string;
}

/**
 * User's overall algorithm progress summary
 */
export interface UserAlgorithmStats {
  userId: string;
  totalModulesCompleted: number;
  totalModulesUnlocked: number;
  averageScore: number;
  totalQuizAttempts: number;
  categoriesCompleted: {
    BLS: number;
    ACLS: number;
    Airway: number;
    Pulmonary: number;
    Procedures: number;
    Toxicology: number;
  };
  lastActivityDate: string | null;
}

/**
 * Module unlock result
 */
export interface UnlockResult {
  success: boolean;
  message: string;
  moduleId?: string;
  requirementsType?: 'score' | 'hearts' | 'prerequisite';
}

/**
 * Quiz submission and result
 */
export interface QuizSubmission {
  moduleId: string;
  userId: string;
  answers: number[]; // Array of selected option indices
  score: number; // Percentage (0-100)
  passed: boolean; // score >= passingScore
  heartLost: boolean; // true if score < passingScore
  attemptDate: string; // ISO timestamp
}

/**
 * Quiz result details
 */
export interface QuizResult {
  submission: QuizSubmission;
  moduleUnlocked?: string; // ID of next module if unlocked
  heartsRemaining: number;
  canRetry: boolean;
  nextRegenerationTime?: string; // If hearts = 0
  shouldAwardRewards: boolean; // True only if this is the first time passing
}
