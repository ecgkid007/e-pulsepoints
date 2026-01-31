// Premium ECG Exam System Types
export interface ExamQuestion {
  id: string;
  image: string; // Path to ECG image in /best-ecg-images/
  question: string;
  options: string[];
  correctAnswer: number; // Index of correct option (0-3)
  difficulty: 'NEET-PG';
  explanation?: string;
  created: Date;
}

export interface ExamAnswer {
  questionId: string;
  selectedOption: number;
  isCorrect: boolean;
  timeTakenSec: number;
  timestamp: Date;
}

export interface ExamResult {
  id?: string; // Firestore document ID
  uid: string;
  examId: string;
  score: number; // Out of 100
  totalCorrect: number; // Out of 20
  totalQuestions: number; // Always 20
  completedAt: Date;
  answers: ExamAnswer[];
  rank?: number; // Assigned after event end
  rewardGenerated: boolean;
  rewardClaimed: boolean;
}

export interface ExamReward {
  uid: string;
  examId: string;
  rank: number;
  reward: {
    gems: number;
    certificateUnlocked: boolean;
    badgeId?: string;
  };
  claimableAfter: Date; // Event end timestamp
  claimed: boolean;
  claimedAt?: Date;
}

export interface ExamEvent {
  id: string;
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  duration: number; // Days
  isActive: boolean;
  questionCount: number; // Always 20
  timePerQuestion: number; // Always 60 seconds
  maxScore: number; // Always 100
}

export interface ExamSession {
  id?: string; // Firestore document ID
  uid: string;
  examId: string;
  currentQuestion: number;
  startedAt: Date;
  isFullscreen: boolean;
  answers: ExamAnswer[];
  status: 'in-progress' | 'completed' | 'abandoned';
}