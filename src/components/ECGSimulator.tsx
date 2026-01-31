import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, Play, RotateCcw, Award, Clock, Zap, Target, Heart, Activity, Pause, BookOpen, Brain, Trophy, Stethoscope, Waves, AlertTriangle, Shuffle, TrendingUp, AlertCircle, Check, X, CheckCircle, Rocket, GitBranch, Video, ChevronDown, Crown, Gem, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/components/ui/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { useUISounds } from '@/hooks/useUISounds';
import MedicalAnimation from '@/components/MedicalAnimation';
import { useTaskProgress } from '@/hooks/useTaskProgress';
import { useGameState } from '@/hooks/useGameState';
import HeartShop from './HeartShop';
import HeartRestoredPopup from './HeartRestoredPopup';
import ComboBanner from './ComboBanner';
import PremiumExamCTA from './PremiumExamCTA';
import ECGImageZoomViewer from './ECGImageZoomViewer';
import { useInterstitialAd } from '@/hooks/useInterstitialAd';

// Import Firebase quiz service
import firebaseQuizService from '@/services/firebaseQuizService';
// Import video-quiz modules
import VIDEO_QUIZ_MODULES, { VideoQuizModule } from '@/data/videoQuizModules';
// Import ECG image mapping for Firebase Storage URLs
import { getECGImageUrl } from '@/utils/ecgImageMapping';
// Import local quiz data for first 50 questions in Flash/Boost modes
import { LOCAL_ECG_QUIZZES, LocalECGQuiz, getLocalQuizzesByMode, hasLocalQuizzesRemaining } from '@/data/localECGQuizzes';
// Import image path utilities
import { getECGImagePath, createFallbackImageUrl } from '@/utils/imagePathUtils';

interface ECGSimulatorProps {
  onBack: () => void;
  onOpenShop?: () => void;
  onNavigatePremiumExam?: () => void;
}

// ECG question interface - Enhanced to match comprehensive quiz structure
interface ECGQuestion {
  id: string;
  question: string;              // Quiz question text (required)
  imageUrl?: string;             // Static ECG image path (Firebase)
  imagePath?: string;            // Local image path (for local quizzes)
  correctAnswer: string;
  options: string[];
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'intermediate' | 'advanced'; // Extended difficulty levels
  category?: string;             // Optional for compatibility
  tags?: string[];               // Additional tags for categorization
  heartRate?: number;            // Heart rate for the ECG
  medicalContext?: {             // Medical context information
    mechanism?: string;
    clinical_significance?: string;
    management?: string;
  } | string;                    // Support both object and string formats
  timeLimit?: number;            // Time limit for the question
  points?: number;               // Points awarded for correct answer
  source?: string;               // Source of the quiz (local or firebase)
  mode?: string;                 // Quiz mode (flash, boost, etc.)
}

// Game modes - Enhanced with unlimited challenge mode using static medical images
const GAME_MODES = {
  learn: {
    name: 'Learn Mode',
    icon: BookOpen,
    color: 'bg-gradient-to-r from-blue-400 to-blue-600',
    description: 'Study ECG patterns by category with detailed explanations',
    features: ['Category-based learning', 'Detailed explanations', 'No time pressure'],
    timeLimit: null
  },
  practice: {
    name: 'Practice Mode', 
    icon: Brain,
    color: 'bg-gradient-to-r from-green-400 to-green-600',
    description: 'Unlimited random ECG challenges from medical image library',
    features: ['Random medical ECGs', '73+ authentic images', 'Unlimited variety'],
    timeLimit: null
  },
  challenge: {
    name: 'Challenge Mode',
    icon: Zap,
    color: 'bg-gradient-to-r from-orange-400 to-orange-600',
    description: 'Timed challenges with medically accurate ECGs',
    features: ['Medical-grade images', 'Progressive difficulty', '2 minutes per question'],
    timeLimit: 120
  },
  boost: {
    name: 'Boost Mode',
    icon: Rocket,
    color: 'bg-gradient-to-r from-purple-500 via-pink-500 to-red-500',
    description: 'NEET PG style MCQs with comprehensive ECG database',
    features: ['3-option MCQs', 'All diagnosis types', 'Flash animations', 'Medical exam style'],
    timeLimit: 90
  },
  flash: {
    name: 'Flash Mode',
    icon: Zap,
    color: 'bg-gradient-to-r from-red-500 via-yellow-500 to-orange-500',
    description: 'Rapid ECG analysis - 30 seconds per strip!',
    features: ['30-second timer', 'Pure ECG analysis', 'Medical accuracy', 'Lightning fast'],
    timeLimit: 30
  }
};

// Firebase quiz cache - will be populated on component mount
let COMPREHENSIVE_QUIZ_DATABASE: ECGQuestion[] = [];

// Question counters for Flash and Boost modes
let flashModeQuestionCount = 0;
let boostModeQuestionCount = 0;

// Shuffled local quiz arrays (randomized on each mode start)
let shuffledFlashQuizzes: any[] = [];
let shuffledBoostQuizzes: any[] = [];

// Fisher-Yates shuffle algorithm for randomizing quiz order
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

// ECG Categories
// Category interface for better typing
interface ECGCategory {
  name: string;
  description: string;
  icon: any;
  questions: ECGQuestion[];
  // New educational content
  educational: {
    mechanism: string;
    pathophysiology: string;
    ecgChanges: string[];
    clinicalSignificance: string;
    management: string[];
    images: string[];
  };
  // Optional video content for Learn Mode
  video?: {
    videoId: string;
    title: string;
    description: string;
    duration: number;
  };
}

// Type guard to check if category has video
const hasVideo = (category: any): category is ECGCategory & { video: NonNullable<ECGCategory['video']> } => {
  return category && typeof category === 'object' && 'video' in category && category.video !== undefined;
};

// Available ECG images for random selection - Using only verified paths
const ECG_IMAGE_LIBRARY = {
  // Removed PTB-XL references to prevent path issues and placeholder images
  normal_sinus: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236885674_normal_75bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236889157_normal_sinus_60bpm_1.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236891824_normal_sinus_75bpm_2.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236894776_normal_sinus_85bpm_3.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236898429_normal_sinus_95bpm_4.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236901176_normal_sinus_100bpm_5.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236903840_normal_60bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236906074_normal_70bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236908290_normal_80bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236910557_normal_90bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236913057_normal_100bpm.png?alt=media'
  ],
  bradycardia: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236915919_bradycardia_35bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236918491_bradycardia_35bpm_1.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236921135_bradycardia_40bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236923591_bradycardia_42bpm_2.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236926022_bradycardia_45bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236928326_bradycardia_48bpm_3.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236930771_bradycardia_50bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236933038_bradycardia_52bpm_4.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236935314_bradycardia_55bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236937622_bradycardia_55bpm_5.png?alt=media'
  ],
  tachycardia: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236939858_tachycardia_105bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236942060_tachycardia_105bpm_1.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236944641_tachycardia_110bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236946793_tachycardia_115bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236949626_tachycardia_115bpm_2.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236951842_tachycardia_125bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236954061_tachycardia_125bpm_3.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236956325_tachycardia_130bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236958594_tachycardia_135bpm_4.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236960860_tachycardia_140bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236963163_tachycardia_145bpm_5.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236965364_tachycardia_150bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236967646_tachycardia_155bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236969924_tachycardia_155bpm_6.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236972164_tachycardia_165bpm_7.png?alt=media'
  ],
  atrial_fibrillation: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236975116_atrial_fibrillation_70bpm_1.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236977377_atrial_fibrillation_85bpm_2.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236979575_atrial_fibrillation_95bpm_3.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236981812_atrial_fibrillation_110bpm_4.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236984077_atrial_fibrillation_120bpm_5.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236986251_atrial_fibrillation_130bpm_6.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236988556_atrial_fibrillation_140bpm_7.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236990763_atrial_fibrillation_150bpm_8.png?alt=media'
  ],
  ventricular_tachycardia: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236993023_ventricular_tachycardia_150bpm_1.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236995263_ventricular_tachycardia_165bpm_2.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236997578_ventricular_tachycardia_180bpm_3.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236999812_ventricular_tachycardia_195bpm_4.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237002031_ventricular_tachycardia_210bpm_5.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237004279_ventricular_tachycardia_225bpm_6.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237006522_vtach_150bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237008765_vtach_160bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237010968_vtach_170bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237013763_vtach_180bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237016030_vtach_190bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237018237_vtach_200bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237020511_vtach_210bpm.png?alt=media'
  ],
  bundle_branch_blocks: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237022733_rbbb_70bpm_1.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237024976_rbbb_75bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237027146_rbbb_80bpm_2.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237029332_rbbb_90bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237032216_rbbb_90bpm_3.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237034435_rbbb_95bpm_4.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237036614_lbbb_65bpm_1.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237038898_lbbb_70bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237041135_lbbb_75bpm_2.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237043317_lbbb_85bpm.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237045561_lbbb_85bpm_3.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237047865_lbbb_90bpm_4.png?alt=media'
  ],
  other_rhythms: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237050116_pvc_70bpm_1.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237052427_pvc_78bpm_2.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237054651_pvc_85bpm_3.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237056861_atrial_flutter_75bpm_1.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237059969_atrial_flutter_100bpm_2.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237062115_atrial_flutter_150bpm_3.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237064405_atrial_flutter_2to1.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237066631_supraventricular_tachycardia_160bpm_1.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237068817_supraventricular_tachycardia_180bpm_2.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237071165_supraventricular_tachycardia_200bpm_3.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237073316_first_degree_av_block_60bpm_1.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237075551_first_degree_av_block_70bpm_2.png?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237077735_first_degree_av_block_80bpm_3.png?alt=media'
  ],
  
  // MI ECG Database - Comprehensive Myocardial Infarction patterns
  mi_anterior: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237079998_ami%20(2).jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237082396_ami%20(3).jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237084726_AMI(7).jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237087239_AMI.jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237090536_AMI3.jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237093014_AMI5.jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237096075_AMI6.jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237098944_AMI8.jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237101306_AMI9%20(2).jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237104442_AMI9.jpg?alt=media'
  ],
  mi_anterolateral: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237106940_anerolateral.jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237109462_ANTEROLATERAL.jpg?alt=media'
  ],
  mi_inferior: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237111893_imi%20(2).jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237114657_imi%20(3).jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237117208_imi%20(4).jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237119705_imi%20(5).jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237122187_imi%20(6).jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237124753_IMI(2).jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237127125_IMI.jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237129505_IMI4.jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237132006_imi5.jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237134358_imi6.jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237136757_imi8.jpg?alt=media'
  ],
  mi_lateral: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237139120_lmi%20(2).jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237141339_lmi%20(3).jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237143625_LMI.jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237146458_lmi.png?alt=media'
  ],
  mi_posterior: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237148646_PMI.jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237151059_PMI2.jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237154127_pmi3.jpg?alt=media'
  ],
  mi_evolved: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237156620_Post_AWMI%20(2).jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237159459_post_awmi%20(3).jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237161963_Post_AWMI.jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237164510_Post_IWMI.jpg?alt=media',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237167440_Post_LWMI.jpg?alt=media'
  ]
};

// NEET PG Style ECG Database - Will be replaced with Firebase quizzes
// Temporary placeholder - removed non-existent image references

// Generate NEET PG style ECG question for Boost Mode using comprehensive database
// Generate Boost Mode question - Local images first (50 questions), then Firebase  
const generateBoostModeQuestion = (id: string): ECGQuestion => {
  console.log('🚀 BOOST MODE: generateBoostModeQuestion called with ID:', id);
  console.log('🚀 BOOST MODE: Current question count:', boostModeQuestionCount);
  
  // First 50 questions: Use local images from best_ecg_images
  if (hasLocalQuizzesRemaining('boost', boostModeQuestionCount)) {
    console.log('📁 BOOST MODE: Using LOCAL best_ecg_images (question', boostModeQuestionCount + 1, 'of 50)');
    
    // Initialize shuffled quizzes on first question
    if (boostModeQuestionCount === 0) {
      const localQuizzes = getLocalQuizzesByMode('boost');
      shuffledBoostQuizzes = shuffleArray(localQuizzes);
      console.log('🎲 BOOST MODE: Shuffled', shuffledBoostQuizzes.length, 'local quizzes');
    }
    
    const localQuiz = shuffledBoostQuizzes[boostModeQuestionCount];
    
    if (localQuiz) {
      boostModeQuestionCount++;
      console.log('📁 BOOST MODE: Generated local quiz:', localQuiz.id, 'with image:', localQuiz.imagePath);
      
      return {
        id: id || localQuiz.id,
        question: localQuiz.question,
        imagePath: localQuiz.imagePath,
        imageUrl: localQuiz.imagePath, // Ensure compatibility with existing code
        correctAnswer: localQuiz.correctAnswer,
        options: localQuiz.options,
        explanation: localQuiz.explanation,
        difficulty: localQuiz.difficulty as 'easy' | 'medium' | 'hard',
        category: localQuiz.category,
        timeLimit: localQuiz.timeLimit,
        points: localQuiz.points,
        source: localQuiz.source,
        medicalContext: localQuiz.medicalContext
      };
    }
  }
  
  // After 50 questions: Use Firebase quizzes
  console.log('🔥 BOOST MODE: Switching to FIREBASE quizzes (question', boostModeQuestionCount + 1, ')');
  console.log('🚀 BOOST MODE: Total quizzes in database:', COMPREHENSIVE_QUIZ_DATABASE.length);
  
  const boostQuizzes = COMPREHENSIVE_QUIZ_DATABASE.filter(quiz => 
    (quiz as any).mode === 'boost'
  );
  
  console.log(`🚀 BOOST MODE: Found ${boostQuizzes.length} firebase boost quizzes`);
  
  if (boostQuizzes.length > 0) {
    // Try to find a quiz that hasn't been used yet
    // Note: usedQuizIds will be checked in the component when quiz is answered
    const randomQuiz = boostQuizzes[Math.floor(Math.random() * boostQuizzes.length)];
    console.log('🚀 BOOST MODE: Using Firebase quiz:', randomQuiz.id);
    boostModeQuestionCount++;
    return {
      ...randomQuiz,
      id: id || randomQuiz.id
    };
  }
  
  console.log('⚠️ No Boost quizzes found, using fallback');
  boostModeQuestionCount++;
  
  // Fallback question
  return {
    id,
    question: 'What is the most likely ECG diagnosis?',
    imageUrl: '/ecg/best_ecg_images/afib-rvr.png',
    correctAnswer: 'Atrial Fibrillation',
    options: ['Atrial Fibrillation', 'Normal Sinus Rhythm', 'Sinus Tachycardia', 'Ventricular Tachycardia'],
    explanation: 'This ECG shows irregular rhythm characteristic of atrial fibrillation.',
    difficulty: 'medium',
    category: 'arrhythmia'
  };
};

// Generate quiz from local images for first 50 questions
// Note: This function is currently unused - local quiz generation handled differently
/* const generateLocalImageQuiz = (mode: 'flash' | 'boost', questionNumber: number): ECGQuestion => {
  console.log(`📁 LOCAL: Generating ${mode} mode quiz #${questionNumber} from local images`);
  
  const images = mode === 'flash' ? BEST_ECG_IMAGES : MI_ECG_DATABASE;
  const imageIndex = questionNumber % images.length;
  const selectedImage = images[imageIndex];
  
  console.log(`📁 LOCAL: Selected image: ${selectedImage}`);
  
  if (mode === 'flash') {
    // Flash mode questions - quick recognition
    const flashQuestions = [
      {
        question: "What is the heart rate?",
        options: ["60-80 bpm", "80-100 bpm", "100-120 bpm", ">120 bpm"],
        correctAnswer: "60-80 bpm",
        explanation: "Normal sinus rhythm typically ranges 60-100 bpm."
      },
      {
        question: "Identify the rhythm:",
        options: ["Normal Sinus", "Atrial Fib", "V-Tach", "Heart Block"],
        correctAnswer: "Normal Sinus",
        explanation: "Regular P waves with consistent PR intervals indicate normal sinus rhythm."
      },
      {
        question: "QRS duration assessment:",
        options: ["Normal (<120ms)", "Wide (>120ms)", "Cannot assess", "Variable"],
        correctAnswer: "Normal (<120ms)",
        explanation: "Normal QRS duration is less than 120 milliseconds."
      },
      {
        question: "Is immediate intervention needed?",
        options: ["No - stable rhythm", "Yes - unstable", "Monitor closely", "Unclear"],
        correctAnswer: "No - stable rhythm",
        explanation: "Stable rhythms require monitoring but no immediate intervention."
      },
      {
        question: "Primary ECG finding:",
        options: ["Normal ECG", "ST elevation", "ST depression", "T wave inversion"],
        correctAnswer: "Normal ECG",
        explanation: "This ECG shows normal findings without acute changes."
      }
    ];
    
    const questionTemplate = flashQuestions[questionNumber % flashQuestions.length];
    
    return {
      id: `local_flash_${questionNumber}`,
      question: questionTemplate.question,
      imageUrl: selectedImage,
      options: questionTemplate.options,
      correctAnswer: questionTemplate.correctAnswer,
      explanation: questionTemplate.explanation,
      difficulty: 'medium' as const,
      category: 'flash_local',
      tags: ['flash', 'local', 'rapid_analysis'],
      medicalContext: {
        mechanism: 'Rapid ECG pattern recognition using local optimized images',
        clinical_significance: 'Quick decision making in emergency settings',
        management: 'Immediate assessment and triage'
      }
    };
  } else {
    // Boost mode questions - comprehensive analysis
    const boostQuestions = [
      {
        question: "Comprehensive MI Analysis: What type of myocardial infarction is shown and what is the most appropriate immediate management?",
        options: [
          "Anterior STEMI → Emergency PCI within 90 minutes",
          "Inferior STEMI → Thrombolysis if PCI unavailable", 
          "NSTEMI → Medical management and risk stratification",
          "Unstable angina → Observation and stress testing"
        ],
        correctAnswer: "Anterior STEMI → Emergency PCI within 90 minutes",
        explanation: "ST elevation in anterior leads indicates STEMI requiring immediate reperfusion therapy."
      },
      {
        question: "Advanced ECG Interpretation: Analyze the lead pattern and predict the culprit vessel and potential complications:",
        options: [
          "LAD occlusion → Risk of cardiogenic shock and arrhythmias",
          "RCA occlusion → Risk of bradycardia and heart blocks",
          "LCX occlusion → Risk of mitral regurgitation",
          "Multi-vessel disease → Risk of complete heart failure"
        ],
        correctAnswer: "LAD occlusion → Risk of cardiogenic shock and arrhythmias",
        explanation: "Anterior MI typically involves LAD and carries higher risk of mechanical complications."
      },
      {
        question: "Clinical Integration: Given this ECG pattern, what additional diagnostic workup is most appropriate?",
        options: [
          "Serial troponins + Echo + Chest X-ray",
          "Stress test + Holter monitor",
          "CT angiography + D-dimer",
          "Basic metabolic panel only"
        ],
        correctAnswer: "Serial troponins + Echo + Chest X-ray",
        explanation: "Acute MI requires troponin confirmation, echo for wall motion, and CXR for complications."
      },
      {
        question: "Treatment Strategy: What is the optimal pharmacological approach for this presentation?",
        options: [
          "Dual antiplatelet + Statin + ACE inhibitor + Beta-blocker",
          "Anticoagulation + Nitrates only",
          "Calcium channel blocker + Diuretic",
          "Observation without medication"
        ],
        correctAnswer: "Dual antiplatelet + Statin + ACE inhibitor + Beta-blocker",
        explanation: "STEMI requires comprehensive medical therapy in addition to reperfusion."
      },
      {
        question: "Prognosis Assessment: What factors determine long-term outcomes in this case?",
        options: [
          "Time to reperfusion + LV function + Completeness of revascularization",
          "Age + Gender only",
          "Blood pressure control only",
          "Cholesterol levels only"
        ],
        correctAnswer: "Time to reperfusion + LV function + Completeness of revascularization",
        explanation: "Multiple factors influence MI outcomes, with reperfusion timing being critical."
      }
    ];
    
    const questionTemplate = boostQuestions[questionNumber % boostQuestions.length];
    
    return {
      id: `local_boost_${questionNumber}`,
      question: questionTemplate.question,
      imageUrl: selectedImage,
      options: questionTemplate.options,
      correctAnswer: questionTemplate.correctAnswer,
      explanation: questionTemplate.explanation,
      difficulty: 'hard' as const,
      category: 'boost_local',
      tags: ['boost', 'local', 'comprehensive_analysis'],
      medicalContext: {
        mechanism: 'Comprehensive ECG analysis with clinical integration using local MI database',
        clinical_significance: 'Advanced clinical reasoning and decision making',
        management: 'Systematic approach considering multiple clinical factors'
      }
    };
  }
}; */

// Enhanced Flash Mode question generator - Local images first (50 questions), then Firebase
const generateFlashModeQuestion = (id: string): ECGQuestion => {
  console.log('⚡ FLASH MODE: generateFlashModeQuestion called with ID:', id);
  console.log('⚡ FLASH MODE: Current question count:', flashModeQuestionCount);
  
  // First 50 questions: Use local images from best_ecg_images
  if (hasLocalQuizzesRemaining('flash', flashModeQuestionCount)) {
    console.log('📁 FLASH MODE: Using LOCAL best_ecg_images (question', flashModeQuestionCount + 1, 'of 50)');
    
    // Initialize shuffled quizzes on first question
    if (flashModeQuestionCount === 0) {
      const localQuizzes = getLocalQuizzesByMode('flash');
      shuffledFlashQuizzes = shuffleArray(localQuizzes);
      console.log('🎲 FLASH MODE: Shuffled', shuffledFlashQuizzes.length, 'local quizzes');
    }
    
    const localQuiz = shuffledFlashQuizzes[flashModeQuestionCount];
    
    if (localQuiz) {
      flashModeQuestionCount++;
      console.log('📁 FLASH MODE: Generated local quiz:', localQuiz.id, 'with image:', localQuiz.imagePath);
      
      return {
        id: id || localQuiz.id,
        question: localQuiz.question,
        imagePath: localQuiz.imagePath,
        imageUrl: localQuiz.imagePath, // Ensure compatibility with existing code
        correctAnswer: localQuiz.correctAnswer,
        options: localQuiz.options,
        explanation: localQuiz.explanation,
        difficulty: localQuiz.difficulty as 'easy' | 'medium' | 'hard',
        category: localQuiz.category,
        timeLimit: localQuiz.timeLimit,
        points: localQuiz.points,
        source: localQuiz.source,
        medicalContext: localQuiz.medicalContext
      };
    }
  }
  
  // After 50 questions: Use Firebase quizzes
  console.log('🔥 FLASH MODE: Switching to FIREBASE quizzes (question', flashModeQuestionCount + 1, ')');
  console.log('⚡ FLASH MODE: Total quizzes in database:', COMPREHENSIVE_QUIZ_DATABASE.length);
  
  // Use Flash Mode quizzes from Firebase (filter by flash tag)
  const flashQuizzes = COMPREHENSIVE_QUIZ_DATABASE.filter(quiz => 
    (quiz as any).mode === 'flash' || quiz.tags?.includes('flash') || quiz.category === 'flash'
  );
  
  console.log(`⚡ Found ${flashQuizzes.length} Flash Mode quizzes in database`);
  
  if (flashQuizzes.length > 0) {
    // Try to find a quiz that hasn't been used yet
    // Note: usedQuizIds will be checked in the component when quiz is answered
    const randomQuiz = flashQuizzes[Math.floor(Math.random() * flashQuizzes.length)];
    console.log('⚡ Using Firebase Flash quiz:', randomQuiz.id, '- Image:', randomQuiz.imageUrl?.substring(0, 80));
    flashModeQuestionCount++;
    return {
      id: id || randomQuiz.id,
      question: randomQuiz.question,
      imageUrl: randomQuiz.imageUrl,
      correctAnswer: randomQuiz.correctAnswer,
      options: randomQuiz.options,
      explanation: randomQuiz.explanation,
      difficulty: randomQuiz.difficulty,
      category: randomQuiz.category,
      tags: randomQuiz.tags,
      medicalContext: randomQuiz.medicalContext
    };
  }
  
  console.log('⚠️ No Flash quizzes found, using fallback');
  flashModeQuestionCount++;
  
  // Fallback question
  return {
    id,
    question: 'What is the most likely interpretation of this ECG?',
    imageUrl: '/ecg/best_ecg_images/afib-rvr.png',
    correctAnswer: 'Normal Sinus Rhythm',
    options: ['Normal Sinus Rhythm', 'Sinus Bradycardia', 'Sinus Tachycardia', 'Atrial Fibrillation'],
    explanation: 'This ECG demonstrates normal sinus rhythm with regular P waves and QRS complexes.',
    difficulty: 'easy',
    category: 'rhythm-interpretation'
  };
};

// Get Practice mode questions from Firebase - Lesson-based educational quizzes
const getPracticeQuizFromFirebase = (): ECGQuestion | null => {
  console.log('🔥 PRACTICE MODE: getPracticeQuizFromFirebase() called');
  console.log('📊 COMPREHENSIVE_QUIZ_DATABASE length:', COMPREHENSIVE_QUIZ_DATABASE.length);
  
  // Filter Firebase quizzes for practice mode only
  const practiceQuizzes = COMPREHENSIVE_QUIZ_DATABASE.filter(quiz => 
    (quiz as any).mode === 'practice_only' || 
    (quiz as any).lesson_image === true ||
    (quiz as any).created_for === 'ECG Simulator Practice Mode'
  );
  
  console.log('🎯 PRACTICE MODE: Found practice quizzes:', practiceQuizzes.length);
  
  if (practiceQuizzes.length > 0) {
    console.log('📚 PRACTICE MODE: Sample practice quiz IDs:', 
      practiceQuizzes.slice(0, 3).map(q => q.id)
    );
  }
  
  if (practiceQuizzes.length === 0) {
    console.warn('⚠️ PRACTICE MODE: No practice mode quizzes found in Firebase database!');
    console.warn('⚠️ PRACTICE MODE: Total quizzes in database:', COMPREHENSIVE_QUIZ_DATABASE.length);
    console.warn('⚠️ PRACTICE MODE: Falling back to generated questions');
    
    // Check what's actually in the database
    if (COMPREHENSIVE_QUIZ_DATABASE.length > 0) {
      const sampleQuiz = COMPREHENSIVE_QUIZ_DATABASE[0] as any;
      console.log('📋 PRACTICE MODE: Sample quiz structure:', {
        id: sampleQuiz.id,
        mode: sampleQuiz.mode,
        lesson_image: sampleQuiz.lesson_image,
        created_for: sampleQuiz.created_for,
        hasMode: 'mode' in sampleQuiz,
        hasLessonImage: 'lesson_image' in sampleQuiz
      });
    }
    
    return generateFallbackPracticeQuestion();
  }
  
  // Select random practice quiz
  // Note: usedQuizIds will be checked in the component when quiz is answered
  const randomIndex = Math.floor(Math.random() * practiceQuizzes.length);
  const selectedQuiz = practiceQuizzes[randomIndex];
  
  console.log('✅ PRACTICE MODE: Selected Firebase practice quiz:', {
    id: selectedQuiz.id,
    theme: (selectedQuiz as any).theme,
    category: selectedQuiz.category,
    hasLessonImage: !!(selectedQuiz as any).lesson_image,
    mode: (selectedQuiz as any).mode,
    imageUrl: selectedQuiz.imageUrl?.substring(0, 50) + '...'
  });
  
  return selectedQuiz;
};

// Fallback function if no practice quizzes are found
const generateFallbackPracticeQuestion = (): ECGQuestion => {
  // Use only medical_accurate and MI database categories (exclude PTB-XL)
  const medicalCategories = Object.keys(ECG_IMAGE_LIBRARY).filter(key => 
    !key.startsWith('ptbxl_') // Exclude PTB-XL categories
  );
  
  // Select random category from verified medical databases
  const selectedCategory = medicalCategories[Math.floor(Math.random() * medicalCategories.length)];
  const categoryImages = ECG_IMAGE_LIBRARY[selectedCategory as keyof typeof ECG_IMAGE_LIBRARY];
  const selectedImage = categoryImages[Math.floor(Math.random() * categoryImages.length)];
  
  // Create diagnostic options based on medical_accurate and MI database categories
  const diagnosticLabels = {
    'normal_sinus': 'Normal Sinus Rhythm',
    'bradycardia': 'Sinus Bradycardia',
    'tachycardia': 'Sinus Tachycardia',
    'atrial_fibrillation': 'Atrial Fibrillation',
    'ventricular_tachycardia': 'Ventricular Tachycardia',
    'bundle_branch_blocks': 'Bundle Branch Block',
    'other_rhythms': 'Atrial Flutter',
    // MI Database Categories - Verified image paths
    'mi_anterior': 'Anterior Wall STEMI',
    'mi_anterolateral': 'Anterolateral STEMI',
    'mi_inferior': 'Inferior Wall STEMI',
    'mi_lateral': 'Lateral Wall STEMI',
    'mi_posterior': 'Posterior Wall STEMI',
    'mi_evolved': 'Post-MI Changes'
  };
  
  const correctAnswer = diagnosticLabels[selectedCategory as keyof typeof diagnosticLabels];
  
  // Create answer options (3 incorrect + 1 correct)
  const allLabels = Object.values(diagnosticLabels);
  const incorrectAnswers = allLabels.filter(label => label !== correctAnswer);
  const shuffledIncorrect = incorrectAnswers.sort(() => 0.5 - Math.random()).slice(0, 3);
  const options = [correctAnswer, ...shuffledIncorrect].sort(() => 0.5 - Math.random());
  
  return {
    id: `fallback_practice_${Date.now()}`,
    imageUrl: selectedImage,
    question: 'What diagnosis does this 12-lead ECG show?',
    correctAnswer,
    options,
    explanation: `This ECG demonstrates ${correctAnswer}. Study the characteristic patterns and morphology.`,
    difficulty: 'medium',
    category: selectedCategory,
    tags: ['practice', 'fallback', 'medical-grade']
  };
};

// Generate comprehensive ECG questions using our quiz database
const generateRandomECGQuestion = (id: string): ECGQuestion => {
  // Use comprehensive quiz database for Challenge mode and other modes
  if (COMPREHENSIVE_QUIZ_DATABASE.length > 0) {
    const randomIndex = Math.floor(Math.random() * COMPREHENSIVE_QUIZ_DATABASE.length);
    const randomQuiz = COMPREHENSIVE_QUIZ_DATABASE[randomIndex];
    
    console.log('🎲 Generated Quiz:', {
      id: randomQuiz.id, // Use original quiz ID for tracking
      quizId: randomQuiz.id,
      question: randomQuiz.question,
      category: randomQuiz.category,
      difficulty: randomQuiz.difficulty,
      selectedFromTotal: `${randomIndex + 1}/${COMPREHENSIVE_QUIZ_DATABASE.length}`
    });
    
    return {
      ...randomQuiz
      // KEEP ORIGINAL ID - Do not overwrite, otherwise quiz tracking breaks!
    };
  }
  
  // Enhanced fallback using verified image library (medical_accurate + MI database)
  console.warn('⚠️ Fallback: Quiz database is empty, using verified image library');
  const verifiedCategories = Object.keys(ECG_IMAGE_LIBRARY).filter(key => 
    !key.startsWith('ptbxl_') // Use only verified image paths
  );
  
  const selectedCategory = verifiedCategories[Math.floor(Math.random() * verifiedCategories.length)];
  const categoryImages = ECG_IMAGE_LIBRARY[selectedCategory as keyof typeof ECG_IMAGE_LIBRARY];
  const selectedImage = categoryImages[Math.floor(Math.random() * categoryImages.length)];
  
  // Enhanced diagnostic options using verified categories
  const diagnosticLabels = {
    'normal_sinus': 'Normal Sinus Rhythm',
    'bradycardia': 'Sinus Bradycardia',
    'tachycardia': 'Sinus Tachycardia',
    'atrial_fibrillation': 'Atrial Fibrillation',
    'ventricular_tachycardia': 'Ventricular Tachycardia',
    'bundle_branch_blocks': 'Bundle Branch Block',
    'other_rhythms': 'Atrial Flutter',
    'mi_anterior': 'Anterior Wall STEMI',
    'mi_anterolateral': 'Anterolateral STEMI',
    'mi_inferior': 'Inferior Wall STEMI',
    'mi_lateral': 'Lateral Wall STEMI',
    'mi_posterior': 'Posterior Wall STEMI',
    'mi_evolved': 'Post-MI Changes'
  };
  
  const correctAnswer = diagnosticLabels[selectedCategory as keyof typeof diagnosticLabels] || 'Abnormal ECG';
  
  // Create realistic answer options
  const allOptions = Object.values(diagnosticLabels);
  const incorrectOptions = allOptions.filter(option => option !== correctAnswer);
  const shuffledIncorrect = incorrectOptions.sort(() => Math.random() - 0.5).slice(0, 3);
  const options = [correctAnswer, ...shuffledIncorrect].sort(() => Math.random() - 0.5);
  
  // Generate unique ID based on category and timestamp for fallback tracking
  const fallbackId = `verified_${selectedCategory}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  return {
    id: fallbackId,
    imageUrl: selectedImage,
    question: 'What is the most likely diagnosis?',
    correctAnswer,
    options,
    explanation: `This ECG demonstrates ${correctAnswer}. Fallback question using verified medical database.`,
    difficulty: 'medium',
    category: selectedCategory,
    tags: ['fallback', 'medical-accurate']
  };
};

// Generate quiz questions by difficulty level for progressive challenges
const generateQuestionByDifficulty = (difficulty: 'easy' | 'medium' | 'hard'): ECGQuestion => {
  const filteredQuizzes = COMPREHENSIVE_QUIZ_DATABASE.filter(quiz => quiz.difficulty === difficulty);
  
  if (filteredQuizzes.length > 0) {
    const randomQuiz = filteredQuizzes[Math.floor(Math.random() * filteredQuizzes.length)];
    return {
      ...randomQuiz,
      id: `${difficulty}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
  }
  
  // Fallback to any available quiz if no quizzes of requested difficulty
  return generateRandomECGQuestion(`fallback_${difficulty}_${Date.now()}`);
};

// Generate quiz questions by category
const generateQuestionByCategory = (category: string): ECGQuestion => {
  const filteredQuizzes = COMPREHENSIVE_QUIZ_DATABASE.filter(quiz => 
    quiz.category === category || quiz.tags?.includes(category)
  );
  
  if (filteredQuizzes.length > 0) {
    const randomQuiz = filteredQuizzes[Math.floor(Math.random() * filteredQuizzes.length)];
    return {
      ...randomQuiz,
      id: `${category}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
  }
  
  // Fallback to any available quiz if no quizzes of requested category
  return generateRandomECGQuestion(`fallback_${category}_${Date.now()}`);
};

// Comprehensive ECG categories for Learn Mode - Expanded with all medical rhythms
const ECG_CATEGORIES = {
  basic: {
    name: 'Normal Sinus Rhythm',
    description: 'Normal cardiac electrical conduction and rhythm patterns',
    icon: Heart,
    video: {
      videoId: 'e37rJqP6-aM',
      title: '3D Heart Anatomy Visualization',
      description: 'Understanding heart structure and normal electrical conduction through 3D animation',
      duration: 600
    },
    educational: {
      mechanism: 'Normal sinus rhythm originates from the sinoatrial (SA) node, the heart\'s natural pacemaker. The electrical impulse travels through the atria, causing atrial depolarization, then through the atrioventricular (AV) node, bundle of His, bundle branches, and Purkinje fibers to depolarize the ventricles.',
      pathophysiology: 'In normal sinus rhythm, the SA node fires at 60-100 beats per minute. The electrical conduction system functions properly, allowing coordinated atrial and ventricular contractions. The autonomic nervous system regulates heart rate through sympathetic and parasympathetic inputs.',
      ecgChanges: [
        'Regular P waves before each QRS complex',
        'PR interval 120-200 ms (3-5 small squares)',
        'QRS duration <120 ms (3 small squares)',
        'Heart rate 60-100 bpm',
        'Regular R-R intervals'
      ],
      clinicalSignificance: 'Normal sinus rhythm indicates proper cardiac electrical function and adequate cardiac output. It\'s the baseline rhythm against which all other rhythms are compared.',
      management: [
        'No intervention required',
        'Monitor for changes during illness or stress',
        'Maintain electrolyte balance',
        'Regular cardiac health maintenance'
      ],
      images: [
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236885674_normal_75bpm.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236889157_normal_sinus_60bpm_1.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236891824_normal_sinus_75bpm_2.png?alt=media'
      ]
    },
    questions: [
      {
        id: '1',
        imageUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236885674_normal_75bpm.png?alt=media',
        correctAnswer: 'Normal Sinus Rhythm',
        options: ['Normal Sinus Rhythm', 'Sinus Bradycardia', 'Sinus Tachycardia', 'Atrial Fibrillation'],
        explanation: 'This shows normal sinus rhythm with regular P waves, normal PR interval, and regular QRS complexes.',
        difficulty: 'easy',
        category: 'basic'
      }
    ]
  },
  anterior_mi: {
    name: 'Anterior Wall MI (AWMI)',
    description: 'Anterior ST-elevation myocardial infarction with authentic ECG patterns',
    icon: AlertTriangle,
    educational: {
      mechanism: 'Anterior STEMI occurs due to occlusion of the left anterior descending (LAD) coronary artery. This leads to ischemia and necrosis of the anterior wall of the left ventricle, causing characteristic ECG changes in the anterior leads (V1-V6).',
      pathophysiology: 'LAD occlusion causes transmural ischemia of the anterior myocardium. The lack of oxygen leads to cellular injury, membrane depolarization, and eventually cell death. This manifests as ST elevation due to injury current and later Q wave development due to necrosis.',
      ecgChanges: [
        'ST elevation in leads V1-V6 (anterior/septal leads)',
        'Reciprocal ST depression in inferior leads (II, III, aVF)', 
        'Development of pathological Q waves in anterior leads',
        'Loss of R wave progression in precordial leads',
        'T wave inversion in anterior leads (evolutionary change)',
        'Poor R wave progression indicates extensive anterior damage'
      ],
      clinicalSignificance: 'Anterior STEMI is a medical emergency requiring immediate reperfusion therapy. It carries significant morbidity and mortality, often affecting a large portion of the left ventricle and potentially causing cardiogenic shock.',
      management: [
        'Immediate primary PCI (percutaneous coronary intervention) within 90 minutes',
        'Dual antiplatelet therapy (aspirin + P2Y12 inhibitor)',
        'Anticoagulation (heparin or bivalirudin)',
        'Beta-blockers, ACE inhibitors, and statins',
        'Emergency cardiac catheterization and revascularization'
      ],
      images: [
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237087239_AMI.jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237090536_AMI3.jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237093014_AMI5.jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237096075_AMI6.jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237098944_AMI8.jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237104442_AMI9.jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237079998_ami%20(2).jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237082396_ami%20(3).jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237084726_AMI(7).jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237101306_AMI9%20(2).jpg?alt=media',
        '/ecg/teaching/massive-anterior-mi.jpg',
        '/ecg/teaching/anteroseptal-mi-with-reciprocal-changes.jpg'
      ]
    },
    questions: [
      {
        id: 'ami_q1',
        question: 'Which leads typically show ST elevation in anterior wall MI?',
        imageUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237087239_AMI.jpg?alt=media',
        correctAnswer: 'V1-V6 (anterior/precordial leads)',
        options: ['II, III, aVF', 'V1-V6 (anterior/precordial leads)', 'I, aVL, V5-V6', 'V7-V9'],
        explanation: 'Anterior wall MI typically shows ST elevation in the precordial leads V1-V6, representing the anterior and septal walls of the left ventricle supplied by the LAD.',
        difficulty: 'medium',
        category: 'anterior_mi'
      },
      {
        id: 'ami_q2',
        question: 'What artery is typically occluded in anterior wall MI?',
        imageUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237090536_AMI3.jpg?alt=media',
        correctAnswer: 'Left Anterior Descending (LAD)',
        options: ['Right Coronary Artery (RCA)', 'Left Anterior Descending (LAD)', 'Left Circumflex (LCX)', 'Posterior Descending Artery (PDA)'],
        explanation: 'The LAD supplies the anterior wall and septum of the left ventricle. Its occlusion causes anterior wall MI with characteristic changes in V1-V6.',
        difficulty: 'medium', 
        category: 'anterior_mi'
      }
    ]
  },
  inferior_mi: {
    name: 'Inferior Wall MI (IWMI)', 
    description: 'Inferior ST-elevation myocardial infarction with authentic ECG patterns',
    icon: AlertTriangle,
    educational: {
      mechanism: 'Inferior STEMI results from occlusion of the right coronary artery (RCA) or left circumflex artery (LCX). This causes ischemia and necrosis of the inferior wall of the left ventricle, showing characteristic changes in the inferior leads (II, III, aVF).',
      pathophysiology: 'RCA or LCX occlusion leads to inferior wall ischemia. The RCA supplies the inferior wall, posterior wall, and often the right ventricle. LCX occlusion affects the inferior-lateral wall. Transmural ischemia causes ST elevation and eventual Q wave formation.',
      ecgChanges: [
        'ST elevation in leads II, III, aVF (inferior leads)',
        'Reciprocal ST depression in leads I, aVL',
        'Development of pathological Q waves in II, III, aVF',
        'T wave inversion in inferior leads (evolutionary change)',
        'May have right ventricular involvement (V4R changes)',
        'Lead III often shows more prominent changes than lead II'
      ],
      clinicalSignificance: 'Inferior STEMI may be associated with bradyarrhythmias due to RCA supplying the SA and AV nodes. Right ventricular involvement can cause hemodynamic compromise and requires specific management considerations.',
      management: [
        'Primary PCI within 90 minutes (door-to-balloon time)',
        'Dual antiplatelet therapy and anticoagulation',
        'Monitor for bradyarrhythmias and AV blocks',
        'Right heart catheterization if RV involvement suspected',
        'Avoid nitroglycerin if RV infarction present'
      ],
      images: [
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237127125_IMI.jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237129505_IMI4.jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237132006_imi5.jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237134358_imi6.jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237136757_imi8.jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237111893_imi%20(2).jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237114657_imi%20(3).jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237117208_imi%20(4).jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237119705_imi%20(5).jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237122187_imi%20(6).jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237124753_IMI(2).jpg?alt=media',
        '/ecg/teaching/acute-inferior-mi.jpg',
        '/ecg/teaching/inferior-mi-reciprocal-changes.jpg',
        '/ecg/teaching/inferior-wall-mi.jpg'
      ]
    },
    questions: [
      {
        id: 'imi_q1',
        question: 'Which leads show ST elevation in inferior wall MI?',
        imageUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237127125_IMI.jpg?alt=media',
        correctAnswer: 'II, III, aVF',
        options: ['V1-V4', 'II, III, aVF', 'I, aVL, V5-V6', 'V7-V9'],
        explanation: 'Inferior wall MI shows ST elevation in the inferior leads II, III, and aVF, which look at the inferior (diaphragmatic) surface of the left ventricle.',
        difficulty: 'medium',
        category: 'inferior_mi'
      },
      {
        id: 'imi_q2',
        question: 'What reciprocal changes are seen in inferior MI?',
        imageUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237129505_IMI4.jpg?alt=media',
        correctAnswer: 'ST depression in leads I and aVL',
        options: ['ST elevation in V1-V4', 'ST depression in leads I and aVL', 'Q waves in lateral leads', 'T wave inversion in V5-V6'],
        explanation: 'Reciprocal changes in inferior MI include ST depression in the high lateral leads I and aVL, which are electrically opposite to the inferior leads.',
        difficulty: 'hard',
        category: 'inferior_mi'
      }
    ]
  },
  lateral_mi: {
    name: 'Lateral Wall MI (LWMI)',
    description: 'Lateral ST-elevation myocardial infarction with authentic ECG patterns',
    icon: AlertTriangle,
    educational: {
      mechanism: 'Lateral STEMI results from occlusion of the left circumflex artery (LCX) or diagonal branches of the LAD. This causes ischemia and necrosis of the lateral wall of the left ventricle, showing characteristic changes in the lateral leads (I, aVL, V5, V6).',
      pathophysiology: 'LCX occlusion affects the lateral wall of the left ventricle. The circumflex artery supplies the lateral and posterior walls, and in some patients, the inferior wall. Transmural ischemia leads to ST elevation and eventual Q wave formation in lateral leads.',
      ecgChanges: [
        'ST elevation in leads I, aVL, V5, V6 (lateral leads)',
        'Reciprocal ST depression in inferior leads (II, III, aVF)',
        'Development of pathological Q waves in lateral leads',
        'T wave inversion in lateral leads (evolutionary change)',
        'May extend to posterior wall (V7-V9 changes)'
      ],
      clinicalSignificance: 'Lateral MI often presents with less dramatic symptoms than anterior MI but still requires urgent reperfusion. It may be associated with posterior wall involvement, requiring posterior lead assessment.',
      management: [
        'Immediate primary PCI within 90 minutes',
        'Dual antiplatelet therapy and anticoagulation',
        'Obtain posterior leads (V7-V9) to assess extent',
        'Standard post-MI medications (beta-blockers, ACE inhibitors, statins)',
        'Monitor for extension to posterior territory'
      ],
      images: [
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237143625_LMI.jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237146458_lmi.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237139120_lmi%20(2).jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237141339_lmi%20(3).jpg?alt=media'
      ]
    },
    questions: [
      {
        id: 'lmi_q1',
        question: 'Which leads show ST elevation in lateral wall MI?',
        imageUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237143625_LMI.jpg?alt=media',
        correctAnswer: 'I, aVL, V5, V6',
        options: ['II, III, aVF', 'V1-V4', 'I, aVL, V5, V6', 'V7-V9'],
        explanation: 'Lateral wall MI shows ST elevation in the high lateral leads (I, aVL) and lateral precordial leads (V5, V6).',
        difficulty: 'medium',
        category: 'lateral_mi'
      }
    ]
  },
  posterior_mi: {
    name: 'Posterior Wall MI (PWMI)',
    description: 'Posterior myocardial infarction with authentic ECG patterns',
    icon: AlertTriangle,
    educational: {
      mechanism: 'Posterior MI results from occlusion of the posterior descending artery (PDA) or posterolateral branches, usually arising from a dominant RCA or LCX. This causes ischemia of the posterior wall of the left ventricle.',
      pathophysiology: 'Posterior wall MI is often missed on standard 12-lead ECG because there are no posterior leads in the standard configuration. The diagnosis relies on reciprocal changes in anterior leads and requires posterior leads (V7-V9) for confirmation.',
      ecgChanges: [
        'Reciprocal changes in V1-V3: tall R waves, ST depression',
        'Prominent R waves in V1-V2 (mirror image of Q waves)',
        'ST depression in V1-V3 (reciprocal to posterior ST elevation)',
        'Upright T waves in V1-V2 (reciprocal to posterior T inversion)',
        'ST elevation in posterior leads V7-V9 (when obtained)'
      ],
      clinicalSignificance: 'Posterior MI is frequently missed because it does not show typical ST elevation on standard 12-lead ECG. High index of suspicion and posterior lead placement are essential for diagnosis.',
      management: [
        'Obtain posterior leads (V7-V9) for confirmation',
        'Primary PCI if confirmed posterior STEMI',
        'Standard STEMI treatment protocols apply',
        'Monitor for extension to inferior/lateral walls',
        'Echocardiogram to assess posterior wall motion'
      ],
      images: [
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237148646_PMI.jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237151059_PMI2.jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237154127_pmi3.jpg?alt=media'
      ]
    },
    questions: [
      {
        id: 'pmi_q1',
        question: 'What are the typical reciprocal changes seen in posterior MI?',
        imageUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237148646_PMI.jpg?alt=media',
        correctAnswer: 'Tall R waves and ST depression in V1-V3',
        options: ['ST elevation in II, III, aVF', 'Tall R waves and ST depression in V1-V3', 'Q waves in V4-V6', 'ST elevation in I, aVL'],
        explanation: 'Posterior MI shows reciprocal changes in the anterior leads V1-V3, including tall R waves (mirror image of Q waves) and ST depression (reciprocal to posterior ST elevation).',
        difficulty: 'hard',
        category: 'posterior_mi'
      }
    ]
  },
  anterolateral_mi: {
    name: 'Anterolateral MI',
    description: 'Combined anterior and lateral wall myocardial infarction',
    icon: AlertTriangle,
    educational: {
      mechanism: 'Anterolateral MI involves both anterior and lateral walls, typically due to proximal LAD occlusion affecting both the anterior territory and diagonal branches, or combined LAD and LCX involvement.',
      pathophysiology: 'Large territory MI affecting significant portions of the left ventricle. The extensive area of ischemia can lead to significant hemodynamic compromise and increased risk of complications including cardiogenic shock.',
      ecgChanges: [
        'ST elevation in V1-V6 (extensive anterior leads)',
        'ST elevation in leads I, aVL (lateral leads)',
        'Reciprocal ST depression in inferior leads',
        'Development of Q waves in anterior and lateral leads',
        'Loss of R wave progression across precordial leads'
      ],
      clinicalSignificance: 'Anterolateral MI represents a large territory infarction with high risk of complications. Urgent reperfusion is critical due to the extensive myocardium at risk.',
      management: [
        'Emergent primary PCI - high priority case',
        'Hemodynamic monitoring for cardiogenic shock',
        'Dual antiplatelet therapy and anticoagulation',
        'Consider mechanical circulatory support if needed',
        'Aggressive post-MI medical therapy'
      ],
      images: [
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237109462_ANTEROLATERAL.jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237106940_anerolateral.jpg?alt=media'
      ]
    },
    questions: [
      {
        id: 'almi_q1',
        question: 'Which leads show ST elevation in anterolateral MI?',
        imageUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237109462_ANTEROLATERAL.jpg?alt=media',
        correctAnswer: 'V1-V6, I, aVL',
        options: ['II, III, aVF only', 'V1-V6, I, aVL', 'V7-V9 only', 'I, aVL, V5-V6 only'],
        explanation: 'Anterolateral MI shows extensive ST elevation involving both anterior leads (V1-V6) and lateral leads (I, aVL), representing a large territory infarction.',
        difficulty: 'hard',
        category: 'anterolateral_mi'
      }
    ]
  },
  post_mi_evolved: {
    name: 'Post-MI Evolved Changes',
    description: 'Chronic ECG changes following myocardial infarction',
    icon: Clock,
    educational: {
      mechanism: 'After acute MI, the ECG evolves over days to weeks. ST elevation resolves, T waves invert and may normalize, but pathological Q waves typically persist, representing areas of myocardial scar tissue.',
      pathophysiology: 'Necrotic myocardium is replaced by fibrous scar tissue over time. This scar tissue cannot conduct electrical impulses normally, leading to persistent Q waves. The evolutionary changes reflect healing and remodeling processes.',
      ecgChanges: [
        'Pathological Q waves persist (>0.04s width, >25% of R wave)',
        'ST segments return to baseline',
        'T waves may normalize or remain inverted',
        'Loss of R wave progression in affected leads',
        'Regional wall motion abnormalities on echo'
      ],
      clinicalSignificance: 'Evolved Q waves indicate previous MI and myocardial scar. These changes help identify patients with ischemic cardiomyopathy and guide long-term management and risk stratification.',
      management: [
        'Long-term post-MI medications (beta-blockers, ACE inhibitors, statins)',
        'Assess for residual ischemia with stress testing',
        'Echocardiogram to evaluate left ventricular function',
        'ICD evaluation if significant LV dysfunction',
        'Cardiac rehabilitation and lifestyle modifications'
      ],
      images: [
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237161963_Post_AWMI.jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237164510_Post_IWMI.jpg?alt=media', 
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237167440_Post_LWMI.jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237156620_Post_AWMI%20(2).jpg?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237159459_post_awmi%20(3).jpg?alt=media'
      ]
    },
    questions: [
      {
        id: 'post_mi_q1',
        question: 'What is the most persistent ECG finding after MI?',
        imageUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmi-database%2F1762237161963_Post_AWMI.jpg?alt=media',
        correctAnswer: 'Pathological Q waves',
        options: ['ST elevation', 'T wave inversion', 'Pathological Q waves', 'ST depression'],
        explanation: 'Pathological Q waves are the most persistent finding after MI, representing areas of myocardial scar tissue that cannot conduct electrical impulses normally.',
        difficulty: 'medium',
        category: 'post_mi_evolved'
      }
    ]
  },
  lbbb: {
    name: 'Left Bundle Branch Block',
    description: 'Complete left bundle branch conduction block',
    icon: Zap,
    educational: {
      mechanism: 'Left bundle branch block occurs when there is a delay or complete block in the left bundle branch of the cardiac conduction system. This forces the left ventricle to be activated via the right bundle branch and transseptal conduction, causing delayed and abnormal left ventricular activation.',
      pathophysiology: 'LBBB can result from coronary artery disease, hypertensive heart disease, cardiomyopathy, or degenerative conduction system disease. The block prevents normal simultaneous ventricular activation, leading to dyssynchronous contraction and potential reduction in cardiac efficiency.',
      ecgChanges: [
        'QRS duration ≥120 ms (≥3 small squares)',
        'Broad monophasic R waves in leads I, aVL, V5, V6',
        'Absence of septal Q waves in I, aVL, V5, V6',
        'Secondary ST-T wave changes (discordant to QRS)',
        'Poor R wave progression in precordial leads'
      ],
      clinicalSignificance: 'LBBB often indicates underlying structural heart disease and is associated with increased cardiovascular morbidity and mortality. New LBBB in the setting of chest pain may indicate acute MI and requires urgent evaluation.',
      management: [
        'Evaluate for underlying structural heart disease',
        'Echocardiogram to assess left ventricular function',
        'Consider cardiac catheterization if new LBBB',
        'Cardiac resynchronization therapy (CRT) if heart failure',
        'Treat underlying conditions (hypertension, CAD)'
      ],
      images: [
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237036614_lbbb_65bpm_1.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237038898_lbbb_70bpm.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237041135_lbbb_75bpm_2.png?alt=media'
      ]
    },
    questions: []
  },
  rbbb: {
    name: 'Right Bundle Branch Block',
    description: 'Complete right bundle branch conduction block',
    icon: Zap,
    educational: {
      mechanism: 'Right bundle branch block occurs when there is a delay or complete block in the right bundle branch. The right ventricle is then activated via the left bundle branch and transseptal conduction, causing delayed right ventricular activation and characteristic ECG morphology.',
      pathophysiology: 'RBBB can be congenital or acquired due to coronary artery disease, pulmonary embolism, pulmonary hypertension, or degenerative changes. Unlike LBBB, isolated RBBB in young individuals may be a normal variant and doesn\'t necessarily indicate structural heart disease.',
      ecgChanges: [
        'QRS duration ≥120 ms (≥3 small squares)',
        'RSR\' pattern in leads V1-V2 (M-shaped QRS)',
        'Wide S waves in leads I, aVL, V5, V6',
        'Secondary ST-T wave changes in right precordial leads',
        'Normal septal Q waves still present'
      ],
      clinicalSignificance: 'RBBB is often benign in young patients but may indicate pulmonary pathology, right heart strain, or coronary disease in older patients. It can mask signs of anterior MI and make ECG interpretation more challenging.',
      management: [
        'Investigate for underlying pulmonary or cardiac disease',
        'Echocardiogram to assess right ventricular function',
        'Consider pulmonary embolism if acute onset',
        'Monitor for progression to complete heart block',
        'Generally no specific treatment required for isolated RBBB'
      ],
      images: [
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237022733_rbbb_70bpm_1.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237024976_rbbb_75bpm.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237027146_rbbb_80bpm_2.png?alt=media'
      ]
    },
    questions: []
  },
  first_degree_avb: {
    name: 'First Degree AV Block',
    description: 'Prolonged atrioventricular conduction delay',
    icon: Clock,
    educational: {
      mechanism: 'First degree AV block represents a delay in atrioventricular conduction, typically at the level of the AV node. Every atrial impulse is conducted to the ventricles, but with a prolonged PR interval due to slowed conduction through the AV node.',
      pathophysiology: 'The delay can result from increased parasympathetic tone, medications (beta-blockers, calcium channel blockers, digoxin), electrolyte imbalances, ischemia, or degenerative changes in the conduction system. The AV node conducts more slowly but remains functional.',
      ecgChanges: [
        'PR interval >200 ms (>5 small squares) consistently',
        'Every P wave is followed by a QRS complex',
        'Regular rhythm with constant PR interval',
        'Normal QRS morphology (unless concurrent BBB)',
        'P wave morphology remains normal'
      ],
      clinicalSignificance: 'First degree AV block is usually asymptomatic and benign. However, it may progress to higher degrees of AV block, especially in the setting of acute MI or degenerative conduction system disease.',
      management: [
        'Usually no treatment required',
        'Monitor for progression to higher degree AV block',
        'Review medications that may prolong AV conduction',
        'Correct electrolyte abnormalities if present',
        'Consider pacemaker only if symptomatic bradycardia develops'
      ],
      images: [
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237073316_first_degree_av_block_60bpm_1.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237075551_first_degree_av_block_70bpm_2.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237077735_first_degree_av_block_80bpm_3.png?alt=media'
      ]
    },
    questions: []
  },
  second_degree_avb: {
    name: 'Second Degree AV Block',
    description: 'Intermittent failure of atrioventricular conduction',
    icon: AlertCircle,
    educational: {
      mechanism: 'Second degree AV block involves intermittent failure of AV conduction, where some P waves are not followed by QRS complexes. This can occur at the AV node (Mobitz I/Wenckebach) or below the AV node in the His-Purkinje system (Mobitz II).',
      pathophysiology: 'Mobitz I typically occurs at the AV node with progressive conduction delay until a beat is dropped. Mobitz II occurs below the AV node with sudden conduction failure without preceding delay. The location determines the clinical significance and prognosis.',
      ecgChanges: [
        'Mobitz I: Progressive PR prolongation before dropped beat',
        'Mobitz II: Constant PR interval with sudden dropped beats',
        'P waves more numerous than QRS complexes',
        '2:1, 3:1, or variable AV conduction ratios',
        'QRS may be narrow (nodal) or wide (infranodal)'
      ],
      clinicalSignificance: 'Mobitz I is usually benign and may be physiological. Mobitz II is more serious, often progresses to complete heart block, and typically requires pacemaker implantation due to risk of sudden cardiac death.',
      management: [
        'Mobitz I: Observation unless symptomatic',
        'Mobitz II: Permanent pacemaker indicated',
        'Atropine for acute symptomatic bradycardia',
        'Temporary pacing if hemodynamically unstable',
        'Evaluate for reversible causes (medications, ischemia)'
      ],
      images: [
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236915919_bradycardia_35bpm.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236921135_bradycardia_40bpm.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236926022_bradycardia_45bpm.png?alt=media'
      ]
    },
    questions: []
  },
  third_degree_avb: {
    name: 'Complete Heart Block',
    description: 'Complete dissociation of atrial and ventricular activity',
    icon: AlertTriangle,
    educational: {
      mechanism: 'Third degree (complete) AV block represents complete failure of AV conduction. The atria and ventricles beat independently, with atrial activity controlled by the SA node and ventricular activity by an escape pacemaker (junctional or ventricular).',
      pathophysiology: 'Complete heart block can result from congenital abnormalities, degenerative disease, ischemia, infection, or medications. The ventricles are driven by escape rhythms that are inherently slower and less reliable than normal sinus rhythm.',
      ecgChanges: [
        'Complete AV dissociation (P waves and QRS independent)',
        'P waves march through at their own rate',
        'Escape rhythm rate 40-60 bpm (junctional) or 20-40 bpm (ventricular)',
        'QRS may be narrow (junctional escape) or wide (ventricular escape)',
        'Regular ventricular rate despite irregular P-QRS relationship'
      ],
      clinicalSignificance: 'Complete heart block is a medical emergency that can cause syncope, heart failure, or sudden cardiac death. The slow ventricular rate often cannot maintain adequate cardiac output, especially during stress or exercise.',
      management: [
        'Emergency temporary pacing if symptomatic',
        'Permanent pacemaker implantation indicated',
        'Atropine may be tried but often ineffective',
        'Transcutaneous pacing as bridge to permanent device',
        'Treat underlying causes when possible'
      ],
      images: [
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236915919_bradycardia_35bpm.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236923591_bradycardia_42bpm_2.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236930771_bradycardia_50bpm.png?alt=media'
      ]
    },
    questions: []
  },
  lvh: {
    name: 'Left Ventricular Hypertrophy',
    description: 'Increased left ventricular muscle mass and wall thickness',
    icon: Activity,
    educational: {
      mechanism: 'Left ventricular hypertrophy develops as a compensatory response to chronic pressure or volume overload. The increased muscle mass helps maintain cardiac output but eventually leads to diastolic dysfunction and increased oxygen demand.',
      pathophysiology: 'Chronic conditions like hypertension, aortic stenosis, or hypertrophic cardiomyopathy cause LVH. The hypertrophied muscle generates higher electrical voltages, creates strain patterns, and may develop ischemia due to increased oxygen demand exceeding supply.',
      ecgChanges: [
        'Increased QRS voltage (Cornell criteria: R in aVL + S in V3 >28mm men, >20mm women)',
        'Sokolow-Lyon criteria: S in V1 + R in V5/V6 >35mm',
        'Left axis deviation',
        'ST depression and T wave inversion in lateral leads (strain pattern)',
        'Prolonged QRS duration'
      ],
      clinicalSignificance: 'LVH increases risk of arrhythmias, sudden cardiac death, heart failure, and stroke. It\'s an independent cardiovascular risk factor and indicates target organ damage from hypertension or other cardiac conditions.',
      management: [
        'Aggressive blood pressure control (<130/80 mmHg)',
        'ACE inhibitors or ARBs preferred for regression',
        'Treat underlying causes (aortic stenosis, hypertension)',
        'Echocardiogram to assess structure and function',
        'Lifestyle modifications (weight loss, exercise, sodium restriction)'
      ],
      images: [
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236951842_tachycardia_125bpm.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236958594_tachycardia_135bpm_4.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236963163_tachycardia_145bpm_5.png?alt=media'
      ]
    },
    questions: []
  },
  rvh: {
    name: 'Right Ventricular Hypertrophy',
    description: 'Increased right ventricular muscle mass due to pressure overload',
    icon: Activity,
    educational: {
      mechanism: 'Right ventricular hypertrophy develops in response to chronic pressure overload from pulmonary hypertension, congenital heart disease, or chronic lung disease. The right ventricle thickens to maintain adequate pulmonary circulation.',
      pathophysiology: 'Conditions like pulmonary stenosis, pulmonary hypertension, tetralogy of Fallot, or chronic pulmonary disease cause RVH. The hypertrophied right ventricle generates increased electrical forces that overcome the normally dominant left ventricular forces.',
      ecgChanges: [
        'Right axis deviation (QRS axis >+90°)',
        'Tall R waves in right precordial leads (V1-V3)',
        'Deep S waves in left precordial leads (V5-V6)',
        'R/S ratio >1 in V1',
        'ST depression and T wave inversion in V1-V3 (strain pattern)'
      ],
      clinicalSignificance: 'RVH indicates significant pulmonary or right heart pathology. It\'s associated with increased morbidity and mortality, especially in the setting of pulmonary hypertension or congenital heart disease.',
      management: [
        'Treat underlying pulmonary or cardiac disease',
        'Pulmonary vasodilators for pulmonary hypertension',
        'Oxygen therapy for hypoxemic patients',
        'Diuretics for right heart failure',
        'Surgical correction of congenital lesions when appropriate'
      ],
      images: [
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236967646_tachycardia_155bpm.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236972164_tachycardia_165bpm_7.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237006522_vtach_150bpm.png?alt=media'
      ]
    },
    questions: []
  },
  wpw: {
    name: 'Wolf-Parkinson-White Syndrome',
    description: 'Ventricular pre-excitation via accessory pathway',
    icon: Zap,
    educational: {
      mechanism: 'WPW syndrome involves an accessory pathway (bundle of Kent) that bypasses the normal AV node conduction. This allows early ventricular activation, creating pre-excitation with characteristic delta waves and predisposing to reentrant tachyarrhythmias.',
      pathophysiology: 'The accessory pathway conducts faster than the AV node, causing early ventricular depolarization. This creates a fusion complex combining normal AV conduction and pre-excited conduction. Reentrant circuits can form using the normal and accessory pathways.',
      ecgChanges: [
        'Short PR interval (<120 ms)',
        'Delta wave (slurred upstroke of QRS)',
        'Wide QRS complex (>120 ms)',
        'Secondary ST-T wave changes',
        'Location of pathway determines delta wave polarity'
      ],
      clinicalSignificance: 'WPW predisposes to supraventricular tachycardia and, rarely, atrial fibrillation with rapid ventricular response that can degenerate to ventricular fibrillation. Sudden cardiac death, though rare, can occur.',
      management: [
        'Asymptomatic WPW: Risk stratification with electrophysiology study',
        'Symptomatic WPW: Radiofrequency catheter ablation',
        'Avoid AV nodal blocking agents in atrial fibrillation',
        'Emergency cardioversion for hemodynamically unstable tachycardia',
        'Procainamide for stable atrial fibrillation with WPW'
      ],
      images: [
        '/ecg/ecg_dataset_clean/WPW_Wolf-Parkinson-White_syndrome/clean_02145_Wolf-Parkinson-White%20syndrome.png',
        '/ecg/ecg_dataset_clean/WPW_Wolf-Parkinson-White_syndrome/clean_04279_Wolf-Parkinson-White%20syndrome.png',
        '/ecg/ecg_dataset_clean/WPW_Wolf-Parkinson-White_syndrome/clean_04658_Wolf-Parkinson-White%20syndrome.png'
      ]
    },
    questions: []
  },
  lafb: {
    name: 'Left Anterior Fascicular Block',
    description: 'Block in left anterior fascicle of left bundle branch',
    icon: GitBranch,
    educational: {
      mechanism: 'Left anterior fascicular block occurs when there is a block in the anterior fascicle of the left bundle branch. This causes altered ventricular activation with the impulse traveling down the posterior fascicle first, then spreading to the anterior wall.',
      pathophysiology: 'LAFB can result from coronary artery disease affecting the septal perforators, degenerative conduction system disease, or acute MI. It represents a more localized conduction abnormality than complete bundle branch blocks.',
      ecgChanges: [
        'Left axis deviation (-30° to -90°)',
        'Small Q waves in leads I and aVL',
        'Small R waves in leads II, III, aVF',
        'QRS duration usually <120 ms',
        'No other cause of left axis deviation'
      ],
      clinicalSignificance: 'Isolated LAFB is usually benign but may indicate underlying coronary disease. When combined with RBBB (bifascicular block), it indicates extensive conduction system disease and increased risk of complete heart block.',
      management: [
        'Isolated LAFB: Usually no specific treatment',
        'Evaluate for underlying coronary artery disease',
        'Monitor for progression to bifascicular or trifascicular block',
        'Pacemaker consideration if symptomatic bradycardia',
        'Bifascicular block may require closer monitoring'
      ],
      images: [
        '/ecg/ecg_dataset_clean/LAFB_left_anterior_fascicular_block/clean_00041_left%20anterior%20fascicular%20block.png',
        '/ecg/ecg_dataset_clean/LAFB_left_anterior_fascicular_block/clean_00103_left%20anterior%20fascicular%20block.png',
        '/ecg/ecg_dataset_clean/LAFB_left_anterior_fascicular_block/clean_00157_left%20anterior%20fascicular%20block.png'
      ]
    },
    questions: []
  },
  long_qt: {
    name: 'Long QT Syndrome',
    description: 'Prolonged ventricular repolarization predisposing to arrhythmias',
    icon: Clock,
    educational: {
      mechanism: 'Long QT syndrome involves abnormal ventricular repolarization due to mutations in ion channels (congenital) or acquired causes (medications, electrolytes). Prolonged repolarization creates electrical instability and predisposes to torsades de pointes.',
      pathophysiology: 'Abnormal potassium or sodium channel function prolongs the action potential duration. This creates early afterdepolarizations that can trigger polymorphic ventricular tachycardia (torsades de pointes), which can degenerate to ventricular fibrillation.',
      ecgChanges: [
        'Prolonged QT interval (>440 ms in men, >460 ms in women)',
        'QTc (corrected QT) >450 ms in men, >470 ms in women',
        'T wave morphology abnormalities',
        'U waves may be prominent',
        'T wave alternans (beat-to-beat variation)'
      ],
      clinicalSignificance: 'Long QT syndrome increases risk of syncope, seizures, and sudden cardiac death due to torsades de pointes. Risk is higher with longer QT intervals and certain triggers (exercise, emotions, medications).',
      management: [
        'Beta-blockers (particularly nadolol or propranolol)',
        'Avoid QT-prolonging medications',
        'Correct electrolyte abnormalities (K+, Mg2+)',
        'ICD implantation for high-risk patients',
        'Lifestyle modifications (avoid triggers, swimming restrictions)'
      ],
      images: [
        '/ecg/ecg_dataset_clean/LNGQT_long_QT-interval/clean_00039_long%20QT-interval.png',
        '/ecg/ecg_dataset_clean/LNGQT_long_QT-interval/clean_00260_long%20QT-interval.png',
        '/ecg/ecg_dataset_clean/LNGQT_long_QT-interval/clean_00320_long%20QT-interval.png'
      ]
    },
    questions: []
  },
  // New video-enhanced categories
  atrial_fibrillation: {
    name: 'Atrial Fibrillation',
    description: 'Chaotic atrial electrical activity with irregular ventricular response',
    icon: Waves,
    video: {
      videoId: 'Xa-YkT3gJWU',
      title: 'What is Atrial Fibrillation?',
      description: 'Understanding atrial fibrillation mechanisms, causes, and ECG recognition',
      duration: 480
    },
    educational: {
      mechanism: 'Atrial fibrillation results from multiple reentrant circuits in the atria, often originating from pulmonary veins. Chaotic atrial activity leads to irregular AV conduction and loss of organized atrial contraction.',
      pathophysiology: 'AF involves electrical and structural remodeling of atrial tissue. Risk factors include age, hypertension, heart failure, and structural heart disease. Loss of atrial kick reduces cardiac output by 15-20%.',
      ecgChanges: [
        'Irregularly irregular ventricular rhythm',
        'No discernible P waves',
        'Fibrillatory (f) waves in baseline',
        'Variable ventricular rate (usually 100-180 bpm if uncontrolled)',
        'QRS complexes typically narrow unless aberrancy'
      ],
      clinicalSignificance: 'AF is the most common sustained arrhythmia. Major complications include stroke due to thromboembolism, heart failure, and reduced quality of life. Stroke risk requires anticoagulation assessment.',
      management: [
        'Rate control (beta-blockers, calcium channel blockers, digoxin)',
        'Rhythm control (cardioversion, antiarrhythmics, ablation)',
        'Anticoagulation based on CHA2DS2-VASc score',
        'Address underlying causes and risk factors',
        'Lifestyle modifications and comorbidity management'
      ],
      images: [
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236981812_atrial_fibrillation_110bpm_4.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236986251_atrial_fibrillation_130bpm_6.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236990763_atrial_fibrillation_150bpm_8.png?alt=media',
        '/ecg/teaching/atrial-fibrillation.jpg'
      ]
    },
    questions: VIDEO_QUIZ_MODULES.find(m => m.category === 'atrial_fibrillation')?.questions || []
  },
  ventricular_tachycardia: {
    name: 'Ventricular Tachycardia',
    description: 'Life-threatening wide complex tachycardia from ventricular origin',
    icon: AlertTriangle,
    video: {
      videoId: 'prcxfvoE4C4',
      title: 'Ventricular Fibrillation - Terminal Rhythm',
      description: 'Understanding life-threatening ventricular arrhythmias and emergency management',
      duration: 480
    },
    educational: {
      mechanism: 'Ventricular tachycardia originates in ventricular tissue, bypassing the normal conduction system. It can result from reentry circuits, abnormal automaticity, or triggered activity in diseased myocardium.',
      pathophysiology: 'VT often occurs in the setting of structural heart disease, ischemia, or cardiomyopathy. The abnormal ventricular activation leads to wide QRS complexes and hemodynamic compromise due to reduced filling time.',
      ecgChanges: [
        'Wide QRS complexes (>120 ms, usually >140 ms)',
        'Ventricular rate typically 150-250 bpm',
        'Regular or slightly irregular rhythm',
        'AV dissociation (when visible)',
        'Capture beats or fusion beats (pathognomonic)'
      ],
      clinicalSignificance: 'VT is a life-threatening arrhythmia that can cause hemodynamic collapse and degenerate to ventricular fibrillation. It requires immediate recognition and treatment.',
      management: [
        'Unstable VT: Immediate synchronized cardioversion',
        'Stable VT: IV antiarrhythmics (amiodarone, lidocaine)',
        'Hemodynamically stable: Consider procainamide',
        'ICD implantation for secondary prevention',
        'Treat underlying coronary disease and heart failure'
      ],
      images: [
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236997578_ventricular_tachycardia_180bpm_3.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237013763_vtach_180bpm.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237002031_ventricular_tachycardia_210bpm_5.png?alt=media',
        '/ecg/teaching/premature-ventricular-contractions.jpg',
        '/ecg/teaching/single-pvcs.jpg'
      ]
    },
    questions: VIDEO_QUIZ_MODULES.find(m => m.category === 'ventricular_tachycardia')?.questions || []
  },
  // Enhanced teaching categories with real clinical images
  clinical_mi_patterns: {
    name: 'Clinical MI Patterns',
    description: 'Real-world myocardial infarction cases with teaching analysis',
    icon: AlertTriangle,
    educational: {
      mechanism: 'Clinical MI patterns demonstrate the evolution and variation of myocardial infarction presentations. These real cases show how MI patterns can vary based on vessel involvement, timing, and patient factors.',
      pathophysiology: 'MI results from coronary artery occlusion leading to myocardial necrosis. Different territories show characteristic ECG changes based on the culprit vessel and collateral circulation.',
      ecgChanges: [
        'ST elevation in territory-specific leads',
        'Reciprocal ST depression in opposite leads',
        'Development of pathological Q waves over time',
        'T wave inversion as evolutionary change',
        'Loss of R wave progression in affected areas'
      ],
      clinicalSignificance: 'Rapid recognition of MI patterns is crucial for timely reperfusion therapy. Different MI territories have varying prognosis and complications.',
      management: [
        'Immediate reperfusion therapy (PCI or thrombolytics)',
        'Dual antiplatelet therapy and anticoagulation',
        'Beta-blockers, ACE inhibitors, statins',
        'Monitoring for complications (arrhythmias, heart failure)',
        'Risk stratification and secondary prevention'
      ],
      images: [
        '/ecg/teaching/acute-inferior-mi.jpg',
        '/ecg/teaching/massive-anterior-mi.jpg',
        '/ecg/teaching/anteroseptal-mi-with-reciprocal-changes.jpg',
        '/ecg/teaching/inferior-mi-reciprocal-changes.jpg',
        '/ecg/teaching/inferior-wall-mi.jpg',
        '/ecg/teaching/old-inferior-mi-q-waves.jpg',
        '/ecg/teaching/old-mi-pathological-q-waves.jpg'
      ]
    },
    questions: [
      {
        id: 'clinical_mi_1',
        question: 'Identify the type of myocardial infarction shown:',
        imageUrl: '/ecg/teaching/acute-inferior-mi.jpg',
        correctAnswer: 'Acute Inferior MI',
        options: ['Acute Inferior MI', 'Anterior MI', 'Lateral MI', 'Posterior MI'],
        explanation: 'This ECG shows acute inferior MI with ST elevation in leads II, III, and aVF, indicating RCA or PDA occlusion.',
        difficulty: 'medium',
        category: 'clinical_mi_patterns'
      },
      {
        id: 'clinical_mi_2',
        question: 'What does this ECG pattern indicate?',
        imageUrl: '/ecg/teaching/massive-anterior-mi.jpg',
        correctAnswer: 'Massive Anterior MI',
        options: ['Massive Anterior MI', 'Inferior MI', 'LBBB', 'Normal Sinus Rhythm'],
        explanation: 'This shows extensive anterior MI with ST elevation across precordial leads V1-V6, indicating LAD occlusion with large territory involvement.',
        difficulty: 'medium',
        category: 'clinical_mi_patterns'
      }
    ]
  },
  arrhythmia_teaching: {
    name: 'Arrhythmia Recognition',
    description: 'Clinical arrhythmia patterns with detailed teaching examples',
    icon: Activity,
    educational: {
      mechanism: 'Arrhythmias result from disorders of impulse formation, conduction, or both. Understanding the underlying mechanisms helps in recognition and treatment selection.',
      pathophysiology: 'Different arrhythmias arise from various mechanisms including automaticity, reentry, and triggered activity. Clinical context and patient factors influence arrhythmia significance.',
      ecgChanges: [
        'Rate variations from normal sinus rhythm',
        'Irregular rhythm patterns',
        'Abnormal P wave morphology or absence',
        'Wide or narrow QRS complexes',
        'AV dissociation patterns'
      ],
      clinicalSignificance: 'Rapid arrhythmia recognition is essential for appropriate treatment. Some arrhythmias are life-threatening while others are benign.',
      management: [
        'Assess hemodynamic stability first',
        'Rate vs rhythm control strategies',
        'Acute vs chronic management approaches',
        'Anticoagulation considerations',
        'Device therapy when indicated'
      ],
      images: [
        '/ecg/teaching/atrial-fibrillation.jpg',
        '/ecg/teaching/supraventricular-tachycardia.jpg',
        '/ecg/teaching/svt-differential-diagnosis.jpg',
        '/ecg/teaching/sinus-tachycardia.jpg',
        '/ecg/teaching/premature-ventricular-contractions.jpg',
        '/ecg/teaching/single-pvcs.jpg'
      ]
    },
    questions: [
      {
        id: 'arrhythmia_1',
        question: 'Identify this arrhythmia pattern:',
        imageUrl: '/ecg/teaching/atrial-fibrillation.jpg',
        correctAnswer: 'Atrial Fibrillation',
        options: ['Atrial Fibrillation', 'Atrial Flutter', 'SVT', 'Multifocal Atrial Tachycardia'],
        explanation: 'This ECG shows atrial fibrillation with irregularly irregular rhythm, absence of P waves, and fibrillatory baseline activity.',
        difficulty: 'easy',
        category: 'arrhythmia_teaching'
      },
      {
        id: 'arrhythmia_2',
        question: 'What type of tachycardia is demonstrated?',
        imageUrl: '/ecg/teaching/supraventricular-tachycardia.jpg',
        correctAnswer: 'Supraventricular Tachycardia',
        options: ['Supraventricular Tachycardia', 'Ventricular Tachycardia', 'Sinus Tachycardia', 'Atrial Flutter'],
        explanation: 'This shows supraventricular tachycardia with narrow QRS complexes and regular rapid rhythm, likely AVNRT or AVRT.',
        difficulty: 'medium',
        category: 'arrhythmia_teaching'
      }
    ]
  },
  conduction_abnormalities: {
    name: 'Conduction Disorders',
    description: 'Bundle branch blocks and conduction system abnormalities',
    icon: GitBranch,
    educational: {
      mechanism: 'Conduction disorders result from damage or dysfunction in the specialized conduction system. Bundle branch blocks affect ventricular depolarization patterns.',
      pathophysiology: 'Conduction blocks can be caused by ischemia, fibrosis, drugs, or degenerative disease. They alter the sequence of ventricular activation.',
      ecgChanges: [
        'QRS widening >120 ms in bundle branch blocks',
        'Characteristic morphology patterns',
        'Axis deviations in fascicular blocks',
        'Secondary ST-T wave changes',
        'Loss of septal Q waves in some leads'
      ],
      clinicalSignificance: 'New bundle branch blocks may indicate acute coronary syndromes. Some blocks are associated with increased mortality and may require pacing.',
      management: [
        'Identify and treat underlying causes',
        'Monitor for progression to higher-degree blocks',
        'Pacemaker therapy when indicated',
        'Consider cardiac resynchronization therapy',
        'Avoid bradycardia-inducing medications'
      ],
      images: [
        '/ecg/teaching/left-bundle-branch-block.jpg',
        '/ecg/teaching/lbbb-classic-pattern.jpg',
        '/ecg/teaching/lbbb-dilated-cardiomyopathy.jpg'
      ]
    },
    questions: [
      {
        id: 'conduction_1',
        question: 'Identify this conduction abnormality:',
        imageUrl: '/ecg/teaching/left-bundle-branch-block.jpg',
        correctAnswer: 'Left Bundle Branch Block',
        options: ['Left Bundle Branch Block', 'Right Bundle Branch Block', 'Bifascicular Block', 'Normal Conduction'],
        explanation: 'This ECG shows LBBB with wide QRS >120ms, loss of septal Q waves, and broad R waves in lateral leads.',
        difficulty: 'medium',
        category: 'conduction_abnormalities'
      }
    ]
  },
  emergency_patterns: {
    name: 'Emergency ECG Patterns',
    description: 'Life-threatening conditions requiring immediate recognition',
    icon: AlertTriangle,
    educational: {
      mechanism: 'Emergency ECG patterns represent conditions that can cause immediate hemodynamic collapse or death. Rapid recognition and treatment are critical.',
      pathophysiology: 'These patterns may result from complete electrical failure, severe metabolic disturbances, or terminal cardiac events.',
      ecgChanges: [
        'Absence of organized electrical activity',
        'Severe electrolyte-induced changes',
        'Terminal rhythm patterns',
        'Agonal rhythms with poor perfusion',
        'Cardiac arrest rhythms'
      ],
      clinicalSignificance: 'These patterns require immediate intervention including CPR, defibrillation, or advanced cardiac life support measures.',
      management: [
        'Immediate CPR and ACLS protocols',
        'Defibrillation for shockable rhythms',
        'Treat underlying causes (electrolytes, drugs)',
        'Advanced airway and circulatory support',
        'Post-resuscitation care'
      ],
      images: [
        '/ecg/teaching/pulseless-electrical-activity.jpg',
        '/ecg/teaching/pea-cardiac-arrest.jpg',
        '/ecg/teaching/hyperkalemia.jpg'
      ]
    },
    questions: [
      {
        id: 'emergency_1',
        question: 'This ECG pattern represents:',
        imageUrl: '/ecg/teaching/pulseless-electrical-activity.jpg',
        correctAnswer: 'Pulseless Electrical Activity (PEA)',
        options: ['Pulseless Electrical Activity (PEA)', 'Normal Sinus Rhythm', 'Atrial Fibrillation', 'Ventricular Tachycardia'],
        explanation: 'This shows PEA - organized electrical activity on ECG but no detectable pulse or blood pressure, requiring immediate CPR.',
        difficulty: 'hard',
        category: 'emergency_patterns'
      }
    ]
  },
  diagnostic_challenges: {
    name: 'Diagnostic Challenges',
    description: 'Complex ECG patterns requiring careful analysis',
    icon: Brain,
    educational: {
      mechanism: 'Some ECG patterns can mimic other conditions or present with subtle findings that require careful analysis and clinical correlation.',
      pathophysiology: 'Diagnostic challenges arise from overlapping patterns, early disease states, or conditions that can be easily confused with more serious pathology.',
      ecgChanges: [
        'Subtle ST-T wave abnormalities',
        'Benign vs pathological patterns',
        'Early repolarization variants',
        'Low voltage complexes',
        'Borderline interval measurements'
      ],
      clinicalSignificance: 'Proper interpretation prevents unnecessary interventions for benign findings while ensuring serious conditions are not missed.',
      management: [
        'Careful clinical correlation required',
        'Serial ECGs for comparison',
        'Consider patient demographics and risk factors',
        'Additional testing when indicated',
        'Specialty consultation for complex cases'
      ],
      images: [
        '/ecg/teaching/benign-early-repolarization.jpg',
        '/ecg/teaching/global-t-inversion-long-qt.jpg',
        '/ecg/teaching/global-t-inversion-lvh-cardiomyopathy.jpg',
        '/ecg/teaching/t-wave-inversion-lateral-leads.jpg',
        '/ecg/teaching/t-wave-inversion-low-voltage.jpg',
        '/ecg/teaching/deep-q-waves-inferior-leads.jpg',
        '/ecg/teaching/complex-ecg-analysis.jpg'
      ]
    },
    questions: [
      {
        id: 'diagnostic_1',
        question: 'This ST elevation pattern likely represents:',
        imageUrl: '/ecg/teaching/benign-early-repolarization.jpg',
        correctAnswer: 'Benign Early Repolarization',
        options: ['Benign Early Repolarization', 'Acute STEMI', 'Pericarditis', 'Hyperkalemia'],
        explanation: 'This shows benign early repolarization with concave ST elevation, notching, and no reciprocal changes - not acute MI.',
        difficulty: 'hard',
        category: 'diagnostic_challenges'
      }
    ]
  },
  bradycardia: {
    name: 'Bradycardia',
    description: 'Slow heart rate with potential hemodynamic compromise',
    icon: Clock,
    video: {
      videoId: 'U3926ZrAosM',
      title: 'Adult Bradycardia Algorithm (ACLS)',
      description: 'ACLS approach to bradycardia management and treatment protocols',
      duration: 600
    },
    educational: {
      mechanism: 'Bradycardia can result from decreased SA node automaticity, increased parasympathetic tone, or conduction blocks. It may be physiologic (athletes) or pathologic (medications, ischemia, aging).',
      pathophysiology: 'Slow heart rates can compromise cardiac output, especially in patients with fixed stroke volumes. Symptoms occur when cardiac output cannot meet metabolic demands.',
      ecgChanges: [
        'Heart rate <60 bpm',
        'Regular or irregular rhythm depending on cause',
        'Normal P-QRS relationship in sinus bradycardia',
        'May have prolonged PR intervals',
        'QRS usually narrow unless conduction disease'
      ],
      clinicalSignificance: 'Symptomatic bradycardia can cause dizziness, syncope, fatigue, and heart failure. Asymptomatic bradycardia in athletes is usually benign.',
      management: [
        'Asymptomatic: Observation and monitoring',
        'Symptomatic: Atropine 0.5-1 mg IV',
        'Transcutaneous pacing if atropine ineffective',
        'Permanent pacemaker for persistent symptomatic bradycardia',
        'Address reversible causes (medications, electrolytes)'
      ],
      images: [
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236926022_bradycardia_45bpm.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236915919_bradycardia_35bpm.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236933038_bradycardia_52bpm_4.png?alt=media'
      ]
    },
    questions: VIDEO_QUIZ_MODULES.find(m => m.category === 'bradycardia')?.questions || []
  },
  tachycardia: {
    name: 'Supraventricular Tachycardia',
    description: 'Fast heart rate originating above the ventricles',
    icon: TrendingUp,
    video: {
      videoId: 'bDyZ76QzA9s',
      title: 'Types and ECG Features of Supraventricular Tachycardia (SVT)',
      description: 'Understanding different types of SVT and their ECG characteristics',
      duration: 600
    },
    educational: {
      mechanism: 'SVT includes various tachyarrhythmias originating above the ventricles: AVNRT, AVRT, atrial tachycardia, and atrial flutter. Reentrant circuits are the most common mechanism.',
      pathophysiology: 'SVT typically involves reentry circuits using the AV node and/or accessory pathways. Fast rates can compromise ventricular filling and cardiac output, especially in patients with structural heart disease.',
      ecgChanges: [
        'Narrow QRS complexes (<120 ms) unless aberrancy',
        'Heart rate typically 150-220 bpm',
        'Regular rhythm (usually)',
        'P waves may be hidden, inverted, or abnormal',
        'Abrupt onset and termination'
      ],
      clinicalSignificance: 'SVT can cause palpitations, chest pain, dyspnea, and syncope. While rarely life-threatening, it can trigger ischemia or heart failure in vulnerable patients.',
      management: [
        'Stable SVT: Vagal maneuvers (Valsalva, carotid massage)',
        'Adenosine 6 mg IV rapid push, then 12 mg if needed',
        'Calcium channel blockers or beta-blockers',
        'Synchronized cardioversion if hemodynamically unstable',
        'Catheter ablation for recurrent SVT'
      ],
      images: [
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762237068817_supraventricular_tachycardia_180bpm_2.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236963163_tachycardia_145bpm_5.png?alt=media',
        'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236954061_tachycardia_125bpm_3.png?alt=media'
      ]
    },
    questions: VIDEO_QUIZ_MODULES.find(m => m.category === 'tachycardia')?.questions || []
  }
};

const ECGSimulator: React.FC<ECGSimulatorProps> = ({ onBack, onOpenShop, onNavigatePremiumExam }) => {
  // Sound effects hooks
  const { playCorrectSound, playErrorSound, playRewardSound, playPageTurnSound } = useUISounds() || {};
  
  // Daily task tracking
  const { trackQuizCompletion } = useTaskProgress();
  
  // Game state with heart system and XP tracking
  const { gameState, loseHeart, showHeartShop, hideHeartShop, addXP, addGems, showHeartRestoredPopup, hideHeartRestoredPopup } = useGameState();
  
  // AdMob hook for monetization
  const { showAdAfterQuiz } = useInterstitialAd();
  
  // Track questions answered for ad frequency control
  const [questionsSinceLastAd, setQuestionsSinceLastAd] = useState(0);
  
  // Educational module completion tracking
  const [completedEducationalModules, setCompletedEducationalModules] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ecg-simulator-completed-modules');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  
  // Save completed modules to localStorage whenever it changes
  React.useEffect(() => {
    localStorage.setItem('ecg-simulator-completed-modules', JSON.stringify(completedEducationalModules));
  }, [completedEducationalModules]);

  // Quiz tracking - persist completed quiz IDs to prevent repetition
  const [usedQuizIds, setUsedQuizIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('ecg-simulator-used-quiz-ids-v2');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  // Save used quiz IDs to localStorage whenever it changes
  React.useEffect(() => {
    localStorage.setItem('ecg-simulator-used-quiz-ids-v2', JSON.stringify([...usedQuizIds]));
  }, [usedQuizIds]);

  // Function to mark a quiz as used
  const markQuizAsUsed = (quizId: string) => {
    if (quizId && !usedQuizIds.has(quizId)) {
      setUsedQuizIds(prev => new Set([...prev, quizId]));
      console.log('📝 Quiz marked as used:', quizId, '| Total used:', usedQuizIds.size + 1);
    }
  };

  // Function to reset quiz tracking (for admin/testing)
  const resetQuizTracking = () => {
    setUsedQuizIds(new Set());
    localStorage.removeItem('ecg-simulator-used-quiz-ids-v2');
    console.log('🔄 Quiz tracking reset - all quizzes available again');
    toast({
      title: "Quiz Tracking Reset",
      description: "All quizzes are now available again.",
      variant: "default"
    });
  };

  // Helper function to check if a quiz has been used
  const isQuizUsed = (quizId: string): boolean => {
    return usedQuizIds.has(quizId);
  };

  // Helper function to get an unused quiz from the pool with retries (sync version)
  const getUnusedQuiz = (generateFn: () => ECGQuestion, maxRetries: number = 10): ECGQuestion => {
    let attempts = 0;
    let quiz = generateFn();
    
    // Try to find an unused quiz
    while (attempts < maxRetries && quiz.id && isQuizUsed(quiz.id)) {
      console.log(`🔄 Quiz ${quiz.id} already used, generating new one (attempt ${attempts + 1}/${maxRetries})`);
      quiz = generateFn();
      attempts++;
    }
    
    // If all attempts exhausted and quiz is still used, we've cycled through all quizzes
    if (quiz.id && isQuizUsed(quiz.id)) {
      console.warn('⚠️ All quizzes in pool have been completed');
    }
    
    return quiz;
  };

  // Helper function to get an unused quiz (async version for generateRandomECGQuestion)
  const getUnusedQuizAsync = async (generateFn: () => Promise<ECGQuestion>, maxRetries: number = 10): Promise<ECGQuestion> => {
    let attempts = 0;
    let quiz = await generateFn();
    
    // Try to find an unused quiz
    while (attempts < maxRetries && quiz.id && isQuizUsed(quiz.id)) {
      console.log(`🔄 Quiz ${quiz.id} already used, generating new one (attempt ${attempts + 1}/${maxRetries})`);
      quiz = await generateFn();
      attempts++;
    }
    
    // If all attempts exhausted and quiz is still used, we've cycled through all quizzes
    if (quiz.id && isQuizUsed(quiz.id)) {
      console.warn('⚠️ All quizzes in pool have been completed');
      toast({
        title: "Quiz Pool Complete",
        description: "Great progress! You've completed all available quizzes in this mode.",
        variant: "default"
      });
    }
    
    return quiz;
  };
  
  // Function to mark a module as completed
  const markModuleAsCompleted = (moduleId: string) => {
    if (!completedEducationalModules.includes(moduleId)) {
      setCompletedEducationalModules(prev => [...prev, moduleId]);
      
      // Show completion toast
      toast({
        title: "✅ Module Completed!",
        description: "Great job! You've completed this educational module.",
        variant: "default"
      });
    }
  };

  // Safe function wrappers to prevent errors
  const safePlayPageTurnSound = () => {
    try {
      if (typeof playPageTurnSound === 'function') {
        playPageTurnSound();
      } else {
        console.warn('playPageTurnSound not available');
      }
    } catch (error) {
      console.warn('Error playing page turn sound:', error);
    }
  };

  // Core game state
  const [currentView, setCurrentView] = useState<'menu' | 'categories' | 'game' | 'results' | 'educational'>('menu');
  const [selectedMode, setSelectedMode] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [currentQuestion, setCurrentQuestion] = useState<ECGQuestion | null>(null);
  const [userAnswer, setUserAnswer] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [currentChunk, setCurrentChunk] = useState(0);
  
  // Answer feedback popup state
  const [showAnswerFeedback, setShowAnswerFeedback] = useState(false);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState(false);
  const [xpAwarded, setXpAwarded] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  
  // Educational mode state
  const [selectedEducationalCategory, setSelectedEducationalCategory] = useState<string>('');
  const [currentEducationalSlide, setCurrentEducationalSlide] = useState(0);
  
  // Video quiz state
  const [isVideoQuizActive, setIsVideoQuizActive] = useState(false);
  const [currentVideoQuizIndex, setCurrentVideoQuizIndex] = useState(0);
  const [videoQuizScore, setVideoQuizScore] = useState(0);
  const [videoQuizAnswered, setVideoQuizAnswered] = useState<(string | null)[]>([]);
  
  // Touch/Swipe handling for mobile
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  
  // Minimum distance required to trigger a swipe
  const minSwipeDistance = 50;
  
  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };
  
  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };
  
  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    
    if (isLeftSwipe && currentView === 'educational') {
      // Swipe left - next slide
      // Calculate total slides dynamically based on available content
      const categoryData = ECG_CATEGORIES[selectedEducationalCategory as keyof typeof ECG_CATEGORIES];
      let totalSlides = 5; // Default: overview, pathophysiology, ECG features, clinical impact, treatment
      
      // Add video slide if available
      if (hasVideo(categoryData)) {
        totalSlides += 1;
      }
      
      // Add video quiz slide if available
      if (hasVideo(categoryData)) {
        const videoQuizModule = VIDEO_QUIZ_MODULES.find(m => m.category === selectedEducationalCategory);
        if (videoQuizModule && videoQuizModule.questions.length > 0) {
          totalSlides += 1;
        }
      }
      
      safePlayPageTurnSound();
      setCurrentEducationalSlide(Math.min(totalSlides - 1, currentEducationalSlide + 1));
    }
    
    if (isRightSwipe && currentView === 'educational') {
      // Swipe right - previous slide  
      safePlayPageTurnSound();
      setCurrentEducationalSlide(Math.max(0, currentEducationalSlide - 1));
    }
  };
  
  // Game progress
  const [score, setScore] = useState(0);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [questionCounter, setQuestionCounter] = useState(0); // Debug counter
  const [streak, setStreak] = useState(0);
  const [gameActive, setGameActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  
  // Loading optimization states
  const [isLoadingNextQuestion, setIsLoadingNextQuestion] = useState(false);
  const [loadingCountdown, setLoadingCountdown] = useState(0);
  
  // Difficulty and animations
  const [difficultyLevel, setDifficultyLevel] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationProgress, setAnimationProgress] = useState(0);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  
  // Image zoom states (Premium Exam-style)
  const [isImageZoomed, setIsImageZoomed] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const touchStartDistance = useRef<number>(0);
  
  // Firebase loading state
  const [quizzesLoading, setQuizzesLoading] = useState(true);
  const [quizzesError, setQuizzesError] = useState<string | null>(null);

  // Load quizzes from Firebase on component mount
  useEffect(() => {
    const loadFirebaseQuizzes = async () => {
      try {
        setQuizzesLoading(true);
        setQuizzesError(null);
        console.log('🔥 Loading quizzes from Firebase...');
        
        const quizzes = await firebaseQuizService.getAllQuizzes();
        COMPREHENSIVE_QUIZ_DATABASE = quizzes;
        console.log('✅ Firebase quiz database loaded:', quizzes.length, 'quizzes');
        
        // Log quiz distribution by mode
        const flashQuizzes = quizzes.filter(q => (q as any).mode === 'flash');
        const boostQuizzes = quizzes.filter(q => (q as any).mode === 'boost');
        console.log(`📊 Flash Mode quizzes: ${flashQuizzes.length}`);
        console.log(`🚀 Boost Mode quizzes: ${boostQuizzes.length}`);
        
        if (flashQuizzes.length > 0) {
          console.log('⚡ Sample Flash quiz:', flashQuizzes[0]);
        }
        if (boostQuizzes.length > 0) {
          console.log('🚀 Sample Boost quiz:', boostQuizzes[0]);
        }
        
        // Debug: Check for practice mode quizzes
        const practiceQuizzes = quizzes.filter(quiz => 
          (quiz as any).mode === 'practice_only' || 
          (quiz as any).lesson_image === true ||
          (quiz as any).created_for === 'ECG Simulator Practice Mode'
        );
        
        console.log('✅ Firebase quizzes loaded:', quizzes.length);
        console.log('🎯 Practice mode quizzes found:', practiceQuizzes.length);
        if (practiceQuizzes.length > 0) {
          console.log('📚 Sample practice quiz:', {
            id: practiceQuizzes[0].id,
            theme: (practiceQuizzes[0] as any).theme,
            hasLessonImage: !!(practiceQuizzes[0] as any).lesson_image,
            imageUrl: practiceQuizzes[0].imageUrl?.substring(0, 80) + '...'
          });
        }
        setQuizzesLoading(false);
        
        toast({
          title: '✅ Quizzes Loaded',
          description: `${quizzes.length} ECG quizzes loaded from cloud`,
          duration: 2000,
        });
      } catch (error) {
        console.error('❌ Failed to load Firebase quizzes:', error);
        setQuizzesError(error instanceof Error ? error.message : 'Failed to load quizzes');
        setQuizzesLoading(false);
        
        toast({
          title: '❌ Loading Failed',
          description: 'Could not load quizzes from Firebase. Please check your connection.',
          variant: 'destructive',
          duration: 4000,
        });
      }
    };

    loadFirebaseQuizzes();
  }, []);

  // Generate static questions using verified image library (no more placeholder issues)
  const generateRandomQuestion = (): ECGQuestion => {
    // Use verified image library instead of ECG_CATEGORIES to prevent placeholder images
    const verifiedCategories = Object.keys(ECG_IMAGE_LIBRARY).filter(key => 
      !key.startsWith('ptbxl_') // Exclude PTB-XL to prevent path issues
    );
    
    if (verifiedCategories.length === 0) {
      // Enhanced fallback using known working image path
      console.warn('⚠️ No verified categories available, using medical accurate fallback');
      return {
        id: 'verified_fallback',
        question: 'What rhythm is shown in this ECG?',
        imageUrl: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/ecg-images%2Fmedical-accurate%2F1762236885674_normal_75bpm.png?alt=media',
        correctAnswer: 'Normal Sinus Rhythm',
        options: ['Normal Sinus Rhythm', 'Sinus Bradycardia', 'Sinus Tachycardia', 'Atrial Fibrillation'],
        explanation: 'This is a normal sinus rhythm showing regular P waves followed by QRS complexes at a normal rate.',
        difficulty: 'easy',
        category: 'verified-fallback',
        tags: ['verified', 'medical-accurate', 'fallback']
      };
    }
    
    // Select random verified category and image
    const selectedCategory = verifiedCategories[Math.floor(Math.random() * verifiedCategories.length)];
    const categoryImages = ECG_IMAGE_LIBRARY[selectedCategory as keyof typeof ECG_IMAGE_LIBRARY];
    const selectedImage = categoryImages[Math.floor(Math.random() * categoryImages.length)];
    
    // Enhanced diagnostic labels using verified categories
    const diagnosticLabels = {
      'normal_sinus': 'Normal Sinus Rhythm',
      'bradycardia': 'Sinus Bradycardia', 
      'tachycardia': 'Sinus Tachycardia',
      'atrial_fibrillation': 'Atrial Fibrillation',
      'ventricular_tachycardia': 'Ventricular Tachycardia',
      'bundle_branch_blocks': 'Bundle Branch Block',
      'other_rhythms': 'Atrial Flutter',
      'mi_anterior': 'Anterior Wall STEMI',
      'mi_anterolateral': 'Anterolateral STEMI',
      'mi_inferior': 'Inferior Wall STEMI',
      'mi_lateral': 'Lateral Wall STEMI',
      'mi_posterior': 'Posterior Wall STEMI',
      'mi_evolved': 'Post-MI Changes'
    };
    
    const correctAnswer = diagnosticLabels[selectedCategory as keyof typeof diagnosticLabels] || 'Abnormal ECG';
    
    // Create realistic answer options
    const allOptions = Object.values(diagnosticLabels);
    const incorrectOptions = allOptions.filter(option => option !== correctAnswer);
    const shuffledIncorrect = incorrectOptions.sort(() => Math.random() - 0.5).slice(0, 3);
    const options = [correctAnswer, ...shuffledIncorrect].sort(() => Math.random() - 0.5);
    
    return {
      id: `verified_${selectedCategory}_${Date.now()}`,
      question: 'What is the most likely diagnosis?',
      imageUrl: selectedImage,
      correctAnswer,
      options,
      explanation: `This ECG demonstrates ${correctAnswer}. Generated using verified medical database images.`,
      difficulty: 'medium',
      category: selectedCategory,
      tags: ['verified', 'medical-accurate', 'no-placeholder']
    };
  };

  const generateQuestion = (category: string): ECGQuestion => {
    // First try ECG_CATEGORIES for backwards compatibility
    const categoryData = ECG_CATEGORIES[category as keyof typeof ECG_CATEGORIES];
    
    if (categoryData && categoryData.questions.length > 0) {
      // Validate that questions have proper image paths, no placeholders
      const validQuestions = categoryData.questions.filter(q => 
        q.imageUrl && 
        !q.imageUrl.includes('placeholder') && 
        !q.imageUrl.includes('404') &&
        !q.imageUrl.startsWith('/ecg/ptbxl_12lead/') // Exclude PTB-XL paths
      );
      
      if (validQuestions.length > 0) {
        const questions = validQuestions.map(q => ({
          ...q,
          difficulty: q.difficulty as 'easy' | 'medium' | 'hard'
        }));
        return questions[Math.floor(Math.random() * questions.length)];
      }
    }
    
    // Fallback to verified image library generator
    console.warn(`⚠️ Category "${category}" has no valid questions, using verified fallback`);
    return generateRandomQuestion();
  };

  // Game flow functions - Updated to use static image library
  const startRandomGame = async (mode: string) => {
    setSelectedCategory('mixed');
    setSelectedMode(mode);
    setCurrentView('game');
    setScore(0);
    setQuestionsAnswered(0);
    setQuestionCounter(1); // Reset debug counter
    setStreak(0);
    setGameActive(true);
    setQuestionsSinceLastAd(0); // Reset ad counter
    
    const modeData = GAME_MODES[mode as keyof typeof GAME_MODES];
    setTimeLeft(modeData.timeLimit);
    
    // Generate first question using appropriate generator with unused quiz filtering
    let question: ECGQuestion;
    if (mode === 'boost') {
      question = getUnusedQuiz(() => generateBoostModeQuestion(`${mode}_${Date.now()}`));
    } else if (mode === 'flash') {
      question = getUnusedQuiz(() => generateFlashModeQuestion(`${mode}_${Date.now()}`));
    } else {
      question = getUnusedQuiz(() => generateRandomECGQuestion(`${mode}_${Date.now()}`));
    }
    setCurrentQuestion(question);
    
    // Reset image states for new question
    setImageLoading(true);
    setImageError(false);
    
    setShowAnswer(false);
    setUserAnswer(null);
  };

  const startGame = async (category: string, mode: string) => {
    // Reset question counters for Flash and Boost modes
    if (mode === 'flash') {
      flashModeQuestionCount = 0;
      shuffledFlashQuizzes = []; // Clear shuffled array for new randomization
      console.log('⚡ FLASH MODE: Reset question counter and shuffled quizzes');
    } else if (mode === 'boost') {
      boostModeQuestionCount = 0;
      shuffledBoostQuizzes = []; // Clear shuffled array for new randomization
      console.log('🚀 BOOST MODE: Reset question counter and shuffled quizzes');
    }
    
    // Reset ad counter
    setQuestionsSinceLastAd(0);
    
    // Check if this is learn mode - show categories
    if (mode === 'learn') {
      setCurrentView('categories');
      setSelectedMode('learn');
      return;
    }
    
    // Check if user has hearts before starting game (only for challenge, boost, flash modes)
    const heartRequiredModes = ['challenge', 'boost', 'flash'];
    if (heartRequiredModes.includes(mode)) {
      // CRITICAL: Use ?? 0 NOT || 5 to avoid regenerating hearts
      const currentHearts = gameState.user?.hearts ?? 0;
      console.log('💖 startGame: Checking hearts before start:', currentHearts);
      if (currentHearts <= 0) {
        console.log('🚨 No hearts remaining - cannot start game in', mode, 'mode');
        if (showHeartShop) {
          console.log('❤️ Showing heart shop (game start blocked)...');
          showHeartShop();
        }
        return;
      }
    }
    
    setSelectedCategory(category);
    setSelectedMode(mode);
    setCurrentView('game');
    setScore(0);
    setQuestionsAnswered(0);
    setStreak(0);
    setGameActive(true);
    
    const modeData = GAME_MODES[mode as keyof typeof GAME_MODES];
    setTimeLeft(modeData.timeLimit);
    
    // Generate first question based on mode with unused quiz filtering
    if (mode === 'practice' || mode === 'challenge' || mode === 'boost' || mode === 'flash') {
      try {
        let question;
        if ((mode as string) === 'boost') {
          console.log('🚀 GAME START: Calling generateBoostModeQuestion');
          question = getUnusedQuiz(() => generateBoostModeQuestion(`${mode}_${Date.now()}`));
        } else if ((mode as string) === 'flash') {
          console.log('⚡ GAME START: Calling generateFlashModeQuestion');
          question = getUnusedQuiz(() => generateFlashModeQuestion(`${mode}_${Date.now()}`));
        } else if ((mode as string) === 'practice') {
          const practiceQuiz = getPracticeQuizFromFirebase();
          question = practiceQuiz ? (isQuizUsed(practiceQuiz.id) ? getUnusedQuiz(() => getPracticeQuizFromFirebase() || generateQuestion(category)) : practiceQuiz) : generateQuestion(category);
        } else {
          question = getUnusedQuiz(() => generateRandomECGQuestion(difficultyLevel));
        }
        
        if (question) {
          setCurrentQuestion(question);
        } else {
          const fallbackQuestion = generateQuestion(category);
          setCurrentQuestion(fallbackQuestion);
        }
      } catch (error) {
        const question = generateQuestion(category);
        setCurrentQuestion(question);
      }
    } else {
      const question = generateQuestion(category);
      setCurrentQuestion(question);
    }
    
    setShowAnswer(false);
    setUserAnswer(null);
  };

  // Start educational mode for specific category
  const startEducationalMode = (category: string) => {
    setSelectedEducationalCategory(category);
    setCurrentEducationalSlide(0);
    setCurrentView('educational');
  };

  const nextQuestion = async () => {
    console.log('🔍 nextQuestion called - checking selectedCategory:', selectedCategory);
    
    if (!selectedCategory) {
      console.error('❌ nextQuestion BLOCKED: selectedCategory is', selectedCategory);
      return;
    }
    
    // Check if user has hearts before generating next question (only for challenge, boost, flash modes)
    const heartRequiredModes = ['challenge', 'boost', 'flash'];
    if (heartRequiredModes.includes(selectedMode || '')) {
      // CRITICAL: Use ?? 0 NOT || 5 to avoid regenerating hearts
      const currentHearts = gameState.user?.hearts ?? 0;
      console.log('💖 nextQuestion: Checking hearts before next question:', currentHearts);
      if (currentHearts <= 0) {
        console.log('🚨 No hearts remaining - stopping quiz in', selectedMode, 'mode');
        setGameActive(false);
        if (showHeartShop) {
          console.log('❤️ Showing heart shop (next question blocked)...');
          showHeartShop();
        }
        return;
      }
    }
    
    console.log('➡️ Next Question Called:', {
      selectedMode,
      selectedCategory,
      questionsAnswered,
      currentScore: score
    });
    
    // Play page turn sound for navigation
    safePlayPageTurnSound();
    
    let question: ECGQuestion;
    
    // Generate next question using appropriate generator for unlimited challenges
    if (selectedCategory === 'mixed' || selectedMode === 'practice' || selectedMode === 'challenge' || selectedMode === 'boost' || selectedMode === 'flash') {
      if (selectedMode === 'practice') {
        const practiceQuestion = getPracticeQuizFromFirebase();
        question = practiceQuestion || generateQuestion(selectedCategory);
        // Try to get unused quiz if possible
        if (question && question.id && isQuizUsed(question.id)) {
          question = getUnusedQuiz(() => getPracticeQuizFromFirebase() || generateQuestion(selectedCategory));
        }
      } else {
        if (selectedMode === 'boost') {
          console.log('🚀 NEXT QUESTION: Calling generateBoostModeQuestion');
          question = getUnusedQuiz(() => generateBoostModeQuestion(`${selectedMode}_${Date.now()}`));
        } else if (selectedMode === 'flash') {
          console.log('⚡ NEXT QUESTION: Calling generateFlashModeQuestion');
          question = getUnusedQuiz(() => generateFlashModeQuestion(`${selectedMode}_${Date.now()}`));
        } else {
          console.log('🔄 NEXT QUESTION: Calling generateRandomECGQuestion for mode:', selectedMode);
          question = getUnusedQuiz(() => generateRandomECGQuestion(`${selectedMode}_${Date.now()}`));
        }
      }
    } else {
      question = generateQuestion(selectedCategory);
    }
    
    console.log('✅ Question Generated:', {
      questionId: question.id,
      hasQuestion: !!question.question,
      hasImageUrl: !!question.imageUrl,
      optionsCount: question.options.length
    });
    
    console.log('🎯 Setting new question:', question);
    setCurrentQuestion(question);
    setQuestionCounter(prev => prev + 1); // Increment debug counter
    setShowAnswer(false);
    setUserAnswer(null);
    setShowHint(false);
    
    // Enhanced image loading with preloading
    setImageLoading(true);
    setImageError(false);
    
    // Image ready for display
    if (question.imageUrl) {
      console.log('🖼️ Image ready for display:', question.imageUrl);
      setImageLoading(false);
    }
    
    // Reset timer for timed modes
    const mode = GAME_MODES[selectedMode as keyof typeof GAME_MODES];
    if (mode.timeLimit) {
      setTimeLeft(mode.timeLimit);
    }
    
    console.log('✅ nextQuestion completed successfully with preloading');
  };

  const startVideoQuiz = (videoQuizIndex: number) => {
    setCurrentVideoQuizIndex(videoQuizIndex);
    setIsVideoQuizActive(true);
    setVideoQuizAnswered([]);
    setVideoQuizScore(0);
  };

  const handleAnswer = async (answer: string) => {
    if (!currentQuestion || userAnswer) return;
    
    // Mark this quiz as used to prevent repetition
    if (currentQuestion.id) {
      markQuizAsUsed(currentQuestion.id);
    }
    
    console.log('🎯 Answer Submitted:', {
      userAnswer: answer,
      correctAnswer: currentQuestion.correctAnswer,
      isCorrect: answer === currentQuestion.correctAnswer,
      questionId: currentQuestion.id
    });
    
    setUserAnswer(answer);
    const isCorrect = answer === currentQuestion.correctAnswer;
    setIsAnswerCorrect(isCorrect);
    
    if (isCorrect) {
      // Play success sound
      if (typeof playCorrectSound === 'function') {
        playCorrectSound();
      }
      
      // Award XP and save to Firebase
      const xpAmount = selectedMode === 'boost' || selectedMode === 'challenge' ? 15 : 
                       selectedMode === 'flash' ? 10 : 5;
      
      if (xpAmount > 0) {
        setXpAwarded(xpAmount);
        
        // Save XP to Firebase
        if (addXP) {
          addXP(xpAmount, `ECG Simulator - ${selectedMode} mode`).catch(err => {
            console.error('Failed to save XP:', err);
          });
        }
        
        // Play reward sound for achievement
        if (typeof playRewardSound === 'function') {
          playRewardSound();
        }
      } else {
        setXpAwarded(0);
      }
      
      setScore(score + 10 + streak);
      const newStreak = streak + 1;
      setStreak(newStreak);
      
      // Award gems for high streaks
      if (newStreak > 0 && newStreak % 5 === 0 && addGems) {
        const gemsReward = newStreak === 5 ? 3 : newStreak === 10 ? 5 : 10;
        addGems(gemsReward, `${newStreak} question streak!`).catch(err => {
          console.error('Failed to award gems:', err);
        });
      }
    } else {
      // Play error sound
      if (typeof playErrorSound === 'function') {
        playErrorSound();
      }
      setXpAwarded(0);
      setStreak(0);
      
      // Heart deduction only applies to challenge, boost, flash modes (not practice mode)
      const heartRequiredModes = ['challenge', 'boost', 'flash'];
      if (heartRequiredModes.includes(selectedMode || '')) {
        // CRITICAL: Check hearts BEFORE deduction (use ?? 0 NOT || 5)
        const currentHearts = gameState.user?.hearts ?? 0;
        console.log('💔 handleAnswer: Current hearts BEFORE loss:', currentHearts);
        
        // If already at 0, stop immediately and show shop
        if (currentHearts <= 0) {
          console.log('🚨 Already at 0 hearts - cannot lose more');
          setGameActive(false);
          if (showHeartShop) {
            console.log('❤️ Showing heart shop (already at 0)...');
            showHeartShop();
          }
          return;
        }
        
        // Deduct heart for wrong answer
        if (loseHeart) {
          console.log('💔 Losing 1 heart...');
          await loseHeart();
        }
        
        // Check if this was the LAST heart (will be 0 after loss)
        const heartsAfterLoss = currentHearts - 1;
        console.log('💔 Hearts after loss:', heartsAfterLoss);
        
        if (heartsAfterLoss <= 0) {
          console.log('🚨 Last heart lost - stopping game in', selectedMode, 'mode');
          setGameActive(false);
          // Show heart shop immediately
          if (showHeartShop) {
            console.log('❤️ Triggering heart shop after last heart...');
            showHeartShop();
          } else {
            console.error('❌ showHeartShop function not available!');
          }
          return; // Don't continue the game
        }
      }
    }
    
    setQuestionsAnswered(questionsAnswered + 1);
    
    // Show answer feedback popup instead of inline answer
    setShowAnswerFeedback(true);
    
    // Track quiz completion for daily tasks
    try {
      const modeMapping: Record<string, string> = {
        'flash': 'flash-mode',
        'practice': 'practice-mode',
        'challenge': 'challenge-mode',
        'boost': 'timed-mode',
        'learn': 'learning-mode'
      };
      
      const scorePercentage = isCorrect ? 100 : 0;
      const mode = selectedMode ? modeMapping[selectedMode] || 'practice-mode' : 'practice-mode';
      
      await trackQuizCompletion(mode, scorePercentage);
      console.log('✅ Daily task tracking updated:', mode, scorePercentage);
    } catch (error) {
      console.error('❌ Failed to track quiz for daily tasks:', error);
    }
  };

  // Continue to next question from feedback popup - Enhanced with loading optimization
  const continueToNextQuestion = async () => {
    console.log('🔄 Continue to Next Question clicked');
    console.log('🔍 Current state before continue:', {
      showAnswerFeedback,
      selectedCategory,
      selectedMode,
      currentQuestionId: currentQuestion?.id
    });
    
    // Check if user has hearts before continuing (only for challenge, boost, flash modes)
    const heartRequiredModes = ['challenge', 'boost', 'flash'];
    if (heartRequiredModes.includes(selectedMode || '')) {
      // CRITICAL: Use ?? 0 NOT || 5 to avoid regenerating hearts
      const currentHearts = gameState.user?.hearts ?? 0;
      console.log('❤️ Heart check before continue:', currentHearts, 'hearts remaining');
      if (currentHearts <= 0) {
        console.log('🚨 No hearts remaining - stopping game in', selectedMode, 'mode');
        setShowAnswerFeedback(false);
        setGameActive(false);
        if (showHeartShop) {
          console.log('❤️ Triggering heart shop from continue...');
          showHeartShop();
        } else {
          console.error('❌ showHeartShop function not available in continue!');
        }
        return;
      }
    }
    
    setShowAnswerFeedback(false);
    setUserAnswer(null);
    setXpAwarded(0);
    setIsAnswerCorrect(false);
    setShowExplanation(false);
    
    // Track questions for ad frequency
    const newQuestionCount = questionsSinceLastAd + 1;
    setQuestionsSinceLastAd(newQuestionCount);
    
    console.log('📊 ECG Simulator Ad Tracking:', {
      questionsAnswered: newQuestionCount,
      threshold: 5,
      shouldShowAd: newQuestionCount >= 5,
      mode: selectedMode
    });
    
    // Show interstitial ad after every 5 questions (all modes)
    if (newQuestionCount >= 5) {
      console.log('📺 [AD TRIGGER] Showing ad after 5 questions in', selectedMode, 'mode');
      try {
        console.log('📺 Calling showAdAfterQuiz()...');
        await showAdAfterQuiz();
        console.log('✅ showAdAfterQuiz() completed successfully');
        setQuestionsSinceLastAd(0); // Reset counter
        console.log('✅ Ad counter reset to 0');
      } catch (error) {
        console.error('❌ Quiz ad display error:', error);
        console.error('❌ Error details:', error instanceof Error ? error.message : 'Unknown error');
        console.error('❌ Error stack:', error instanceof Error ? error.stack : 'No stack');
        setQuestionsSinceLastAd(0); // Reset even on error
      }
    } else {
      console.log(`⏭️ Skipping ad - only ${newQuestionCount} questions answered (need 5)`);
    }
    
    // Show loading screen
    setIsLoadingNextQuestion(true);
    setImageLoading(true);
    setImageError(false);
    
    // Loading duration based on mode
    const loadingDuration = selectedMode === 'flash' ? 4000 : 6000; // Flash mode: 4s, Others: 6s
    const countdownSeconds = Math.ceil(loadingDuration / 1000);
    
    console.log(`⏱️ Starting ${countdownSeconds}s loading timer for ${selectedMode} mode...`);
    
    // Visual countdown
    setLoadingCountdown(countdownSeconds);
    const countdownInterval = setInterval(() => {
      setLoadingCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    // Sleep timer for proper loading
    await new Promise(resolve => setTimeout(resolve, loadingDuration));
    
    try {
      // Generate next question
      await nextQuestion();
      
      // Additional image preloading after question is set
      if (currentQuestion?.imageUrl) {
        const mappedImageUrl = currentQuestion.imagePath 
          ? getECGImagePath(currentQuestion.imagePath)
          : getECGImageUrl(currentQuestion.imageUrl);
        console.log('🖼️ ECG image ready:', mappedImageUrl);
        setImageLoading(false);
      }
    } catch (error) {
      console.error('❌ Error in nextQuestion:', error);
      toast({
        title: "❌ Loading Error",
        description: "Please try again",
        duration: 2000,
      });
    } finally {
      // Hide loading screen
      setIsLoadingNextQuestion(false);
      setLoadingCountdown(0);
      clearInterval(countdownInterval);
    }
    
    console.log('✅ nextQuestion() completed with optimization');
  };

  // Auto-progress removed - let users read the explanations at their own pace
  // Users must click "Continue to Next Question" manually

  const resetGame = () => {
    setCurrentView('menu');
    setSelectedMode(null);
    setSelectedCategory('');
    setCurrentQuestion(null);
    setUserAnswer(null);
    setShowAnswer(false);
    setShowAnswerFeedback(false);
    setIsAnswerCorrect(false);
    setXpAwarded(0);
    setShowExplanation(false);
    setScore(0);
    setQuestionsAnswered(0);
    setStreak(0);
    setGameActive(false);
    setTimeLeft(null);
  };

  // Timer effect
  useEffect(() => {
    if (gameActive && timeLeft !== null && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      handleAnswer(''); // Time's up, wrong answer
    }
  }, [gameActive, timeLeft]);

  // Animation effect
  useEffect(() => {
    if (isAnimating) {
      const interval = setInterval(() => {
        setAnimationProgress((prev) => (prev >= 100 ? 0 : prev + 2));
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isAnimating]);

  // Mobile back button handler - preserves app state
  useEffect(() => {
    const handleMobileBack = (event: PopStateEvent) => {
      event.preventDefault();
      
      // Internal navigation logic - prevent leaving app
      if (currentView === 'game') {
        // From game view, go back to categories or menu
        if (selectedMode === 'learn') {
          setCurrentView('categories');
        } else {
          setCurrentView('menu');
        }
        setGameActive(false);
        setTimeLeft(null);
      } else if (currentView === 'categories') {
        // From categories, go back to menu
        setCurrentView('menu');
        setSelectedCategory('');
      } else if (currentView === 'educational') {
        // From educational view, go back to categories
        setCurrentView('categories');
        setCurrentEducationalSlide(0);
      } else if (currentView === 'results') {
        // From results, go back to menu
        setCurrentView('menu');
        setScore(0);
        setQuestionsAnswered(0);
        setStreak(0);
      } else {
        // Only call onBack (leave app) if we're at the main menu
        onBack();
      }
    };

    // Add mobile back button state management
    const setupMobileNavigation = () => {
      // Push a state for internal navigation
      window.history.pushState({ page: 'ecg-simulator', view: currentView }, '', window.location.href);
    };

    // Set up mobile navigation
    setupMobileNavigation();
    
    // Listen for back button
    window.addEventListener('popstate', handleMobileBack);
    
    return () => {
      window.removeEventListener('popstate', handleMobileBack);
    };
  }, [currentView, selectedMode, onBack]);

  // Update browser history when view changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.history.replaceState(
        { page: 'ecg-simulator', view: currentView }, 
        '', 
        window.location.href
      );
    }
  }, [currentView]);

  // Mobile navigation helper functions
  const goBackToMenu = () => {
    setCurrentView('menu');
    setSelectedMode(null);
    setSelectedCategory('');
    setGameActive(false);
    setTimeLeft(null);
  };

  const goBackToCategories = () => {
    setCurrentView('categories');
    setCurrentQuestion(null);
    setUserAnswer(null);
    setShowAnswer(false);
    setGameActive(false);
    setTimeLeft(null);
  };

  const goBackFromEducational = () => {
    setCurrentView('categories');
    setCurrentEducationalSlide(0);
  };

  const handleInternalBack = () => {
    if (currentView === 'game') {
      if (selectedMode === 'learn') {
        goBackToCategories();
      } else {
        goBackToMenu();
      }
    } else if (currentView === 'categories') {
      goBackToMenu();
    } else if (currentView === 'educational') {
      goBackFromEducational();
    } else if (currentView === 'results') {
      goBackToMenu();
    }
  };

  // Show loading screen while quizzes are being loaded from Firebase
  if (quizzesLoading) {
    return (
      <div className="w-full min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4 bg-white/10 backdrop-blur-lg border-white/20">
          <CardContent className="p-8 text-center space-y-4">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto"></div>
            <h2 className="text-2xl font-bold text-white">Loading ECG Quizzes</h2>
            <p className="text-white/80">Fetching {COMPREHENSIVE_QUIZ_DATABASE.length || '183'} quizzes from Firebase...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show error screen if Firebase loading failed
  if (quizzesError) {
    return (
      <div className="w-full min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4 bg-white/10 backdrop-blur-lg border-white/20">
          <CardContent className="p-8 text-center space-y-4">
            <AlertTriangle className="h-16 w-16 text-red-500 mx-auto" />
            <h2 className="text-2xl font-bold text-white">Loading Failed</h2>
            <p className="text-white/80">{quizzesError}</p>
            <Button onClick={() => window.location.reload()} className="w-full">
              Retry Loading
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Mode selection screen - Compact Android-style
  if (currentView === 'menu') {
    return (
      <div className="w-full min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-purple-900 relative overflow-hidden">
        {/* Simple header */}
        <div className="flex items-center justify-between p-4">
          <button 
            onClick={() => {
              // Show confirmation dialog before leaving app from main menu
              if (window.confirm('Exit ECG Master? Your progress will be saved.')) {
                onBack();
              }
            }}
            className="p-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg hover:bg-white/20 transition-all duration-300 text-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          
          <h1 className="text-lg font-bold text-white flex items-center gap-2">
            ECG Master
            <MedicalAnimation
              type="heartbeat"
              size="small"
              loop={true}
              autoplay={true}
              className="inline-block"
            />
          </h1>
          
          <div className="w-8"></div> {/* Spacer */}
        </div>

        <div className="p-4 space-y-4">
          {/* Combo Offer Promotion Banner */}
          <ComboBanner 
            variant="compact" 
            onShopClick={() => {
              if (onOpenShop) {
                onOpenShop();
              }
            }}
          />

          {/* Compact Game Mode Cards */}
          {Object.entries(GAME_MODES).map(([key, mode]) => {
            const IconComponent = mode.icon;
            return (
              <button
                key={key}
                onClick={() => key === 'learn' ? setCurrentView('categories') : startRandomGame(key)}
                className="w-full group relative overflow-hidden"
              >
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 hover:bg-white/20 transition-all duration-300">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${mode.color} p-2.5 flex items-center justify-center`}>
                      <IconComponent className="h-full w-full text-white" />
                    </div>
                    
                    <div className="flex-1 text-left">
                      <h3 className="text-base font-semibold text-white mb-1">
                        {mode.name}
                      </h3>
                      <p className="text-sm text-blue-200 line-clamp-1">
                        {mode.description}
                      </p>
                      {mode.timeLimit && (
                        <div className="flex items-center gap-1 mt-1">
                          <Clock className="h-3 w-3 text-amber-300" />
                          <span className="text-xs text-amber-300">{mode.timeLimit}s</span>
                        </div>
                      )}
                    </div>
                    
                    <ArrowLeft className="h-4 w-4 text-white/60 rotate-180 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </button>
            );
          })}

          {/* Premium Exam CTA - Positioned at Bottom */}
          {onNavigatePremiumExam && (
            <PremiumExamCTA 
              onNavigate={onNavigatePremiumExam}
              variant="compact"
            />
          )}
        </div>
      </div>
    );
  }

  // Game view
  if (currentView === 'game' && currentQuestion) {
    const isBoostMode = selectedMode === 'boost';
    const isFlashMode = selectedMode === 'flash';
    const isChallengeMode = selectedMode === 'challenge';
    const currentHearts = gameState.user?.hearts ?? 0;
    const isOutOfHearts = currentHearts <= 0;
    const isHeartRequiredMode = isBoostMode || isFlashMode || isChallengeMode;
    
    return (
      <div className={`ecg-simulator w-full min-h-screen relative overflow-hidden ${
        isBoostMode 
          ? 'bg-gradient-to-br from-purple-900 via-pink-900 to-red-900 boost-mode' 
          : isFlashMode
            ? 'bg-gradient-to-br from-cyan-900 via-blue-900 to-purple-900 flash-mode'
            : 'bg-gradient-to-br from-slate-900 via-blue-900 to-purple-900'
      }`}>
        {/* Persistent Out of Hearts Banner - Bottom position, only for Boost/Flash/Challenge modes */}
        {!gameState.isGuestUser && isOutOfHearts && isHeartRequiredMode && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-gradient-to-r from-red-600 via-pink-600 to-red-600 text-white shadow-2xl"
          >
            <div className="max-w-7xl mx-auto px-4 py-3">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <motion.div
                    animate={{ 
                      scale: [1, 1.2, 1],
                      rotate: [0, -10, 10, 0]
                    }}
                    transition={{ 
                      duration: 1.5, 
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="p-2 bg-white/20 backdrop-blur-md rounded-full"
                  >
                    <Heart className="h-6 w-6" fill="currentColor" />
                  </motion.div>
                  <div>
                    <p className="font-bold text-lg">Out of Hearts!</p>
                    <p className="text-sm text-white/90">Get more hearts to continue playing {selectedMode} mode</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    console.log('🛒 Persistent banner: Navigating to heart shop');
                    // Navigate to shop modal for buying hearts
                    onBack(); // Go back to main app
                    setTimeout(() => {
                      // Trigger shop modal with hearts tab
                      window.location.hash = '#shop-hearts';
                    }, 100);
                  }}
                  className="flex items-center gap-2 px-6 py-2.5 bg-white text-red-600 rounded-xl font-bold hover:scale-105 hover:shadow-xl transition-all duration-200 whitespace-nowrap"
                >
                  <Heart className="h-5 w-5" fill="currentColor" />
                  <span>Get Hearts</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Enhanced animated background elements for Special Modes */}
        <div className="absolute inset-0 overflow-hidden">
          {isBoostMode ? (
            <>
              <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse"></div>
              <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-r from-red-400 to-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-bounce"></div>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-r from-yellow-400 to-red-400 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-spin-slow"></div>
              {/* Flash animation overlay for boost mode */}
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-transparent to-pink-500/10 animate-shimmer"></div>
            </>
          ) : isFlashMode ? (
            <>
              <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse"></div>
              <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-bounce"></div>
              <div className="absolute top-1/3 left-1/3 w-80 h-80 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full mix-blend-multiply filter blur-2xl opacity-25 animate-ping"></div>
              <div className="absolute bottom-1/3 right-1/3 w-60 h-60 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
              {/* Lightning flash overlay for flash mode */}
              <motion.div 
                className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-transparent to-purple-500/5"
                animate={{ opacity: [0.1, 0.3, 0.1] }}
                transition={{ duration: 0.8, repeat: Infinity }}
              />
            </>
          ) : (
            <>
              <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
              <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
              <div className="absolute top-40 left-40 w-80 h-80 bg-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
            </>
          )}
        </div>

        <div className={`max-w-4xl mx-auto p-4 sm:p-6 relative z-10 ${
          !gameState.isGuestUser && isOutOfHearts && isHeartRequiredMode ? 'pb-20 sm:pb-24' : ''
        }`}>
          {/* Modern Header with glassmorphism */}
          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <div className="flex items-center gap-3">
              <button 
                onClick={resetGame} 
                className="group flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl hover:bg-white/20 transition-all duration-300 text-white"
              >
                <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                <span className="hidden sm:inline">Exit Game</span>
                <span className="sm:hidden">Exit</span>
              </button>
              
              {/* Flash Mode Indicator - App Style Gradient */}
              {selectedMode === 'flash' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="relative overflow-hidden"
                >
                  {/* Animated background gradient - App Style */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 opacity-30 blur-sm"
                    animate={{ 
                      backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                    }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  />
                  
                  <div className="relative flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-cyan-500/20 via-blue-500/20 to-purple-500/20 backdrop-blur-md border-2 border-cyan-400/40 rounded-xl shadow-lg shadow-cyan-500/20">
                    {/* Rotating Lightning Icon */}
                    <motion.div
                      className="relative"
                      animate={{ 
                        rotate: [0, 15, -15, 0],
                        scale: [1, 1.1, 1]
                      }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <Zap className="h-5 w-5 text-cyan-400 filter drop-shadow-lg" fill="currentColor" />
                      <motion.div
                        className="absolute inset-0 bg-cyan-400 rounded-full blur-md opacity-50"
                        animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0.2, 0.5] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      />
                    </motion.div>
                    
                    {/* Flash Mode Text */}
                    <span className="text-cyan-300 font-black text-sm tracking-wider uppercase drop-shadow-lg">
                      Flash Mode
                    </span>
                    
                    {/* Lightning Animation */}
                    <div className="flex items-center gap-0.5">
                      {[0, 1, 2].map((i) => (
                        <motion.span
                          key={i}
                          className="text-cyan-400 text-base filter drop-shadow-lg"
                          animate={{ 
                            opacity: [0.3, 1, 0.3],
                            scale: [0.8, 1.2, 0.8],
                            y: [0, -2, 0]
                          }}
                          transition={{ 
                            duration: 0.8, 
                            repeat: Infinity, 
                            delay: i * 0.15,
                            ease: "easeInOut"
                          }}
                        >
                          ⚡
                        </motion.span>
                      ))}
                    </div>
                    
                    {/* Speed Lines Effect */}
                    <motion.div
                      className="absolute right-0 top-1/2 -translate-y-1/2 w-12 h-0.5 bg-gradient-to-r from-cyan-400 to-transparent"
                      animate={{ 
                        x: [-20, 40],
                        opacity: [0, 1, 0]
                      }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                    />
                  </div>
                </motion.div>
              )}
            </div>
            
            {/* Advanced Stats Display */}
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-2">
              {/* Hearts Display */}
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-gradient-to-r from-red-500 to-pink-500 rounded-lg">
                  <Heart className="h-4 w-4 text-white" fill="currentColor" />
                </div>
                <span className="text-white font-bold">{gameState.user?.hearts ?? 0}</span>
                <span className="text-blue-200 text-sm hidden sm:inline">hearts</span>
              </div>
              
              <div className="w-px h-6 bg-white/20"></div>
              
              {/* Gems Display */}
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg">
                  <Gem className="h-4 w-4 text-white" />
                </div>
                <span className="text-white font-bold">{gameState.user?.gems ?? 0}</span>
                <span className="text-blue-200 text-sm hidden sm:inline">gems</span>
              </div>
              
              <div className="w-px h-6 bg-white/20"></div>
              
              {/* PulsePoints Display */}
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                  <Crown className="h-4 w-4 text-white" />
                </div>
                <span className="text-white font-bold">{gameState.user?.pulsepoints !== undefined ? gameState.user.pulsepoints : 1}</span>
                <span className="text-blue-200 text-sm hidden sm:inline">PP</span>
              </div>
              
              <div className="w-px h-6 bg-white/20"></div>
              
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg">
                  <Trophy className="h-4 w-4 text-white" />
                </div>
                <span className="text-white font-bold">{score}</span>
                <span className="text-blue-200 text-sm hidden sm:inline">points</span>
              </div>
              
              <div className="w-px h-6 bg-white/20"></div>
              
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg">
                  <CheckCircle className="h-4 w-4 text-white" />
                </div>
                <span className="text-white">{questionsAnswered}</span>
                <span className="text-blue-200 text-sm hidden sm:inline">answered</span>
                <span className="text-yellow-300 text-xs ml-1">(Q#{questionCounter})</span>
              </div>
              
              {timeLeft !== null && (selectedMode === 'flash' || timeLeft < 30) && (
                <>
                  <div className="w-px h-6 bg-white/20"></div>
                  <div className="flex items-center gap-2">
                    {/* Flash Mode Special Timer */}
                    {selectedMode === 'flash' && (
                      <motion.div 
                        className="relative"
                        animate={{ 
                          scale: timeLeft <= 5 ? [1, 1.15, 1] : timeLeft <= 10 ? [1, 1.05, 1] : 1,
                          rotate: timeLeft <= 5 ? [0, 5, -5, 0] : 0
                        }}
                        transition={{ 
                          duration: timeLeft <= 5 ? 0.3 : 0.5, 
                          repeat: timeLeft <= 10 ? Infinity : 0 
                        }}
                      >
                        <MedicalAnimation
                          type="loading-medical"
                          size="small"
                          loop={true}
                          autoplay={true}
                          className="w-7 h-7"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Zap className={`w-4 h-4 ${
                            timeLeft <= 3 ? 'text-red-500 animate-bounce' : 
                            timeLeft <= 10 ? 'text-orange-400 animate-pulse' : 
                            'text-yellow-400'
                          }`} />
                        </div>
                        
                        {/* Pulsing Ring Effect for Critical Time */}
                        {timeLeft <= 5 && (
                          <motion.div
                            className="absolute inset-0 border-2 border-red-400 rounded-full"
                            animate={{ scale: [1, 1.5], opacity: [1, 0] }}
                            transition={{ duration: 0.8, repeat: Infinity }}
                          />
                        )}
                      </motion.div>
                    )}
                    
                    {/* Regular Timer for Other Modes */}
                    {selectedMode !== 'flash' && (
                      <div className={`p-1.5 rounded-lg ${timeLeft < 10 ? 'bg-gradient-to-r from-red-500 to-pink-500 animate-pulse' : 'bg-gradient-to-r from-orange-500 to-red-500'}`}>
                        <Clock className="h-4 w-4 text-white" />
                      </div>
                    )}
                    
                    {selectedMode === 'flash' ? (
                      <motion.div 
                        className="flex items-center gap-1"
                        animate={{ 
                          scale: timeLeft <= 3 ? [1, 1.2, 1] : 1 
                        }}
                        transition={{ 
                          duration: 0.4, 
                          repeat: timeLeft <= 3 ? Infinity : 0 
                        }}
                      >
                        <span className={`font-black tracking-wider ${
                          timeLeft <= 3 ? 'text-red-500 text-xl animate-pulse drop-shadow-lg' : 
                          timeLeft <= 10 ? 'text-orange-400 text-lg animate-pulse' : 
                          'text-yellow-400 text-lg'
                        }`}>
                          {timeLeft}s
                        </span>
                        
                        {/* Lightning bolts animation */}
                        <div className="flex gap-0.5">
                          <motion.span 
                            className="text-yellow-400 text-sm"
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 0.6, repeat: Infinity }}
                          >
                            ⚡
                          </motion.span>
                          <motion.span 
                            className="text-yellow-400 text-xs"
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }}
                          >
                            ⚡
                          </motion.span>
                        </div>
                      </motion.div>
                    ) : (
                      <span className={`font-bold ${
                        timeLeft < 10 ? 'text-red-300 animate-pulse' : 'text-orange-300'
                      }`}>
                        {timeLeft}s
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* ECG Display with advanced styling */}
          <div className="relative mb-6 sm:mb-8">
            {/* Card background with glassmorphism - Enhanced for Boost Mode */}
            <div className={`absolute inset-0 backdrop-blur-lg border rounded-3xl ${
              isBoostMode 
                ? 'bg-gradient-to-br from-purple-500/20 to-pink-500/10 border-purple-400/30 neet-question-card animate-glow' 
                : 'bg-gradient-to-br from-white/20 to-white/5 border-white/20'
            }`}></div>
            
            {/* ECG Content */}
            <div className={`relative overflow-hidden rounded-3xl ${isBoostMode ? 'boost-mode' : ''}`}>
              <div className={`relative w-full h-48 sm:h-64 md:h-72 lg:h-80 p-1 sm:p-2 ${
                isBoostMode 
                  ? 'bg-gradient-to-br from-purple-900/30 via-pink-900/20 to-red-900/30' 
                  : 'bg-gradient-to-br from-emerald-900/20 via-teal-900/20 to-cyan-900/20'
              }`}>
                <div className={`w-full h-full transition-all duration-500 ${
                  isAnimating 
                    ? isBoostMode 
                      ? 'animate-boost-pulse scale-105' 
                      : 'animate-pulse scale-105' 
                    : ''
                }`}>
                  {/* Loading State */}
                  {imageLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl">
                      <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${
                        isBoostMode ? 'border-purple-400' : 'border-cyan-400'
                      }`}></div>
                    </div>
                  )}
                  
                  {/* Error State with Refresh Button */}
                  {imageError && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-red-900/50 to-red-800/50 rounded-2xl text-center p-4">
                      <div className="text-red-300 text-lg mb-2">⚠️ Image Loading Failed</div>
                      <div className="text-red-200 text-sm mb-4">ECG image could not be loaded</div>
                      <Button
                        onClick={() => {
                          setImageError(false);
                          setImageLoading(true);
                          // Force image reload by adding timestamp to mapped URL
                          const imageSource = currentQuestion.imagePath || currentQuestion.imageUrl;
                          const mappedUrl = currentQuestion.imagePath ? imageSource : getECGImageUrl(currentQuestion.imageUrl);
                          const separator = mappedUrl.includes('?') ? '&' : '?';
                          const newUrl = `${mappedUrl}${separator}t=${Date.now()}`;
                          if (currentQuestion.imagePath) {
                            setCurrentQuestion(prev => prev ? { ...prev, imagePath: newUrl } : prev);
                          } else {
                            setCurrentQuestion(prev => prev ? { ...prev, imageUrl: newUrl } : prev);
                          }
                        }}
                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                      >
                        <RotateCcw className="h-4 w-4" />
                        Retry Loading Image
                      </Button>
                    </div>
                  )}
                  
                  <ECGImageZoomViewer
                    src={currentQuestion.imagePath 
                      ? getECGImagePath(currentQuestion.imagePath)
                      : getECGImageUrl(currentQuestion.imageUrl)}
                    alt="ECG Strip for Analysis"
                    className="rounded-xl"
                    containerClassName="w-full h-full"
                    onLoad={() => {
                      console.log('✅ ECG image loaded successfully:', currentQuestion.imagePath || currentQuestion.imageUrl);
                      setImageLoading(false);
                      setImageError(false);
                    }}
                    onError={() => {
                      const imageSrc = currentQuestion.imagePath || currentQuestion.imageUrl;
                      console.error('❌ Failed to load ECG image:', imageSrc);
                      console.error('❌ Full URL attempted:', currentQuestion.imagePath 
                        ? getECGImagePath(currentQuestion.imagePath)
                        : getECGImageUrl(currentQuestion.imageUrl));
                      
                      // For development mode, provide more detailed error info
                      if (import.meta.env.DEV) {
                        console.error('🔧 Dev Mode Debug Info:');
                        console.error('  - Original path:', imageSrc);
                        console.error('  - Resolved path:', currentQuestion.imagePath ? getECGImagePath(currentQuestion.imagePath) : getECGImageUrl(currentQuestion.imageUrl));
                        console.error('  - Base URL:', window.location.origin);
                        console.error('  - Consider checking if images are in public/ecg/best_ecg_images/');
                      }
                      
                      setImageLoading(false);
                      setImageError(true);
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Question Card with advanced styling - Enhanced for Boost Mode */}
          <div className="relative">
            {/* Background with glassmorphism - Enhanced for Boost Mode */}
            <div className={`absolute inset-0 backdrop-blur-lg border rounded-3xl ${
              isBoostMode 
                ? 'bg-gradient-to-br from-purple-500/15 to-pink-500/10 border-purple-400/30' 
                : 'bg-gradient-to-br from-white/15 to-white/5 border-white/20'
            }`}></div>
            
            {/* Question Content */}
            <div className="relative p-6 sm:p-8">
              {/* Debug: Quiz Source Indicator (only in practice mode) */}
              {selectedMode === 'practice' && (
                <div className="mb-2 text-center">
                  <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                    currentQuestion.id?.startsWith('practice_quiz_') 
                      ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                      : currentQuestion.id?.startsWith('fallback_practice_')
                        ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                        : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                  }`}>
                    {currentQuestion.id?.startsWith('practice_quiz_') 
                      ? `🎓 Firebase Practice Quiz (${(currentQuestion as any)?.theme || 'Lesson'})`
                      : currentQuestion.id?.startsWith('fallback_practice_')
                        ? '⚡ Fallback Practice Quiz'
                        : '📚 Standard Quiz'
                    }
                  </span>
                </div>
              )}
              
              <h2 className={`text-xl sm:text-2xl font-bold mb-6 sm:mb-8 ${
                isBoostMode 
                  ? 'text-white text-center bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent animate-flash' 
                  : 'text-white'
              }`}>
                {currentQuestion.question || (isBoostMode ? 'What is the most likely ECG diagnosis?' : 'What rhythm is shown in this ECG?')}
              </h2>
              
              <div className="grid grid-cols-1 gap-3 sm:gap-4">
                {currentQuestion.options.map((option, index) => {
                  const isSelected = userAnswer === option;
                  const isCorrect = option === currentQuestion.correctAnswer;
                  const showAsCorrect = showAnswer && isCorrect;
                  const showAsIncorrect = showAnswer && isSelected && !isCorrect;
                  
                  return (
                    <button
                      key={index}
                      onClick={() => handleAnswer(option)}
                      disabled={!!userAnswer}
                      className={`group relative p-4 sm:p-6 text-left transition-all duration-300 transform hover:scale-[1.02] rounded-2xl ${
                        isBoostMode ? 'neet-option-button' : ''
                      } ${
                        showAsCorrect
                          ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg shadow-green-500/25'
                          : showAsIncorrect
                          ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg shadow-red-500/25'
                          : isSelected
                          ? isBoostMode 
                            ? 'neet-option-button selected animate-glow' 
                            : 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/25'
                          : 'bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20'
                      } ${!!userAnswer ? 'cursor-default' : 'cursor-pointer hover:-translate-y-1'}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm ${
                          showAsCorrect || showAsIncorrect || isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-white/10 text-blue-300'
                        }`}>
                          {String.fromCharCode(65 + index)}
                        </div>
                        <span className="font-medium text-sm sm:text-base">{option}</span>
                        
                        {/* Status icons */}
                        {showAsCorrect && (
                          <div className="ml-auto p-1 bg-white/20 rounded-lg">
                            <Check className="h-4 w-4 text-white" />
                          </div>
                        )}
                        {showAsIncorrect && (
                          <div className="ml-auto p-1 bg-white/20 rounded-lg">
                            <X className="h-4 w-4 text-white" />
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Remove old answer sections and replace with popup */}
        </div>

        {/* Answer Feedback Popup - Mobile Optimized (80% screen) */}
        <AnimatePresence>
          {showAnswerFeedback && currentQuestion && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.8, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.8, y: 50 }}
                className="w-[90%] sm:w-full sm:max-w-lg mx-auto max-h-[85vh] sm:max-h-[90vh] overflow-y-auto"
              >
                <Card className={`${
                  isAnswerCorrect 
                    ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200' 
                    : 'bg-gradient-to-br from-red-50 to-pink-50 border-red-200'
                } shadow-2xl`}>
                  <CardContent className="p-4 sm:p-6 text-center">
                    {/* Result Icon with Lottie Animation - Mobile Optimized */}
                    <motion.div
                      className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 flex items-center justify-center"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ 
                        delay: 0.2, 
                        type: "spring", 
                        stiffness: 150 
                      }}
                    >
                      {isAnswerCorrect ? (
                        <MedicalAnimation
                          type="success-check"
                          size="medium"
                          loop={false}
                          autoplay={true}
                          className="drop-shadow-lg"
                        />
                      ) : (
                        <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center bg-gradient-to-r from-red-500 to-pink-500">
                          <X className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                        </div>
                      )}
                    </motion.div>

                    {/* Result Title - Mobile Optimized */}
                    <motion.h2 
                      className={`text-2xl sm:text-3xl font-extrabold mb-2 sm:mb-3 ${
                        isAnswerCorrect ? 'text-green-700' : 'text-red-700'
                      }`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                    >
                      {isAnswerCorrect ? '🎉 Correct!' : '😔 Incorrect!'}
                    </motion.h2>

                    {/* XP Reward for Correct Answers - Mobile Optimized */}
                    {isAnswerCorrect && xpAwarded > 0 && (
                      <motion.div 
                        className="relative flex items-center justify-center gap-1 sm:gap-2 mb-2 sm:mb-3"
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.4, type: "spring" }}
                      >
                        {/* Background Celebration Animation - Smaller on mobile */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <MedicalAnimation
                            type="celebration"
                            size="large"
                            loop={false}
                            autoplay={true}
                            className="opacity-50"
                          />
                        </div>
                        
                        {/* XP Display - Mobile Optimized */}
                        <div className="relative z-10 flex items-center gap-1 sm:gap-2">
                          <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500" />
                          <span className="font-bold text-sm sm:text-base text-yellow-600 bg-yellow-100 px-2 sm:px-3 py-1 rounded-full">
                            +{xpAwarded} XP
                          </span>
                        </div>
                      </motion.div>
                    )}

                    {/* Correct Answer Display for Wrong Answers - Mobile Optimized */}
                    {!isAnswerCorrect && (
                      <motion.div
                        className="mb-3 sm:mb-4 p-3 sm:p-4 bg-green-100 border border-green-200 rounded-lg"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                      >
                        <p className="text-green-800 text-xs sm:text-sm font-medium mb-1">Correct answer:</p>
                        <p className="text-green-900 text-sm sm:text-base font-bold">{currentQuestion.correctAnswer}</p>
                      </motion.div>
                    )}

                    {/* Explanation Dropdown - Available on All Devices */}
                    <motion.div
                      className="mb-4 sm:mb-6"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                    >
                      <button
                        onClick={() => setShowExplanation(!showExplanation)}
                        className="w-full flex items-center justify-between p-3 sm:p-4 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-all duration-200"
                      >
                        <div className="flex items-center gap-2">
                          <Brain className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                          <span className="font-semibold text-sm sm:text-base text-blue-800">
                            Show Explanation
                          </span>
                        </div>
                        <ChevronDown className={`w-4 h-4 sm:w-5 sm:h-5 text-blue-600 transition-transform duration-200 ${
                          showExplanation ? 'rotate-180' : ''
                        }`} />
                      </button>
                      
                      <AnimatePresence>
                        {showExplanation && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3, ease: "easeInOut" }}
                            className="overflow-hidden"
                          >
                            <div className="p-3 sm:p-4 bg-blue-50/50 border-x border-b border-blue-200 rounded-b-lg text-left">
                              <p className="text-blue-700 text-sm sm:text-base leading-relaxed mb-3 sm:mb-4">
                                {currentQuestion.explanation}
                              </p>
                              
                              {/* Enhanced Medical Information - Now Visible on All Devices */}
                              {(currentQuestion.heartRate || currentQuestion.medicalContext || currentQuestion.tags) && (
                                <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-blue-200">
                                  {/* Heart Rate - Now Visible on Mobile */}
                                  {currentQuestion.heartRate && (
                                    <div className="flex mb-3 items-center gap-2">
                                      <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-red-500" />
                                      <span className="text-sm sm:text-base font-medium text-blue-800">
                                        Heart Rate: {currentQuestion.heartRate} BPM
                                      </span>
                                    </div>
                                  )}
                                  
                                  {/* Medical Context - Fully Expanded for All Devices */}
                                  {currentQuestion.medicalContext && typeof currentQuestion.medicalContext === 'object' && (
                                    <div className="space-y-2 sm:space-y-3">
                                      {currentQuestion.medicalContext.mechanism && (
                                        <div>
                                          <span className="text-sm font-semibold text-blue-800 uppercase tracking-wide">Mechanism:</span>
                                          <p className="text-sm text-blue-600 leading-relaxed mt-1">{currentQuestion.medicalContext.mechanism}</p>
                                        </div>
                                      )}
                                      {currentQuestion.medicalContext.clinical_significance && (
                                        <div>
                                          <span className="text-sm font-semibold text-blue-800 uppercase tracking-wide">Clinical Significance:</span>
                                          <p className="text-sm text-blue-600 leading-relaxed mt-1">{currentQuestion.medicalContext.clinical_significance}</p>
                                        </div>
                                      )}
                                      {currentQuestion.medicalContext.management && (
                                        <div>
                                          <span className="text-sm font-semibold text-blue-800 uppercase tracking-wide">Management:</span>
                                          <p className="text-sm text-blue-600 leading-relaxed mt-1">{currentQuestion.medicalContext.management}</p>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                  
                                  {/* Tags - Full Visibility on All Devices */}
                                  {currentQuestion.tags && currentQuestion.tags.length > 0 && (
                                    <div className="mt-3 sm:mt-4 flex flex-wrap gap-1 sm:gap-2">
                                      {currentQuestion.tags.map((tag, index) => (
                                        <Badge key={index} variant="secondary" className="text-xs sm:text-sm px-2 sm:px-3 py-1 bg-blue-100 text-blue-700">
                                          {tag}
                                        </Badge>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>

                    {/* Continue Button - Mobile Optimized */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 }}
                    >
                      {/* Check if heart restrictions apply to current mode */}
                      {['challenge', 'boost', 'flash'].includes(selectedMode || '') && (gameState.user?.hearts ?? 0) <= 0 ? (
                        <div className="space-y-3">
                          <div className="text-center">
                            <div className="text-red-500 font-bold mb-2">💔 No Hearts Remaining</div>
                            <p className="text-white/80 text-sm mb-3">
                              You need hearts to continue playing {selectedMode} mode. Get more hearts to keep learning!
                            </p>
                          </div>
                          <Button
                            onClick={() => {
                              if (showHeartShop) {
                                showHeartShop();
                              }
                            }}
                            className="w-full py-3 sm:py-4 text-sm sm:text-base font-bold rounded-lg sm:rounded-xl bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white shadow-lg transition-all duration-300 transform hover:scale-105"
                          >
                            <Heart className="mr-2 w-4 h-4 sm:w-5 sm:h-5" />
                            <span>Get More Hearts</span>
                          </Button>
                          <Button
                            onClick={() => {
                              setCurrentView('menu');
                              setGameActive(false);
                              setShowAnswerFeedback(false);
                            }}
                            variant="outline"
                            className="w-full py-2 text-sm border-white/30 text-white hover:bg-white/10"
                          >
                            Back to Menu
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Button
                            onClick={async () => {
                              console.log('🖱️ Continue button clicked');
                              try {
                                await continueToNextQuestion();
                              } catch (error) {
                                console.error('❌ Error in button click:', error);
                              }
                            }}
                            className={`w-full py-3 sm:py-4 text-sm sm:text-base font-bold rounded-lg sm:rounded-xl ${
                              isAnswerCorrect
                                ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600'
                                : 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600'
                            } text-white shadow-lg transition-all duration-300 transform hover:scale-105`}
                          >
                            <span className="hidden sm:inline">Continue to Next Question</span>
                            <span className="sm:hidden">Continue</span>
                            <ArrowLeft className="ml-1 sm:ml-2 w-4 h-4 sm:w-5 sm:h-5 rotate-180" />
                          </Button>
                        </div>
                      )}
                    </motion.div>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading Screen for Next Question - Full Screen Overlay */}
        <AnimatePresence>
          {isLoadingNextQuestion && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-gradient-to-br from-slate-900/95 via-blue-900/95 to-purple-900/95 backdrop-blur-md flex items-center justify-center"
            >
              <motion.div
                initial={{ scale: 0.8, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.8, y: 50 }}
                className="text-center p-8 bg-white/10 backdrop-blur-lg border border-white/20 rounded-3xl max-w-md mx-4"
              >
                {/* Loading Animation */}
                <motion.div
                  className="w-20 h-20 mx-auto mb-6 flex items-center justify-center"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  <MedicalAnimation
                    type="loading-medical"
                    size="large"
                    loop={true}
                    autoplay={true}
                    className="w-20 h-20"
                  />
                </motion.div>

                {/* Loading Title */}
                <motion.h2 
                  className="text-2xl sm:text-3xl font-bold text-white mb-4"
                  animate={{ opacity: [0.7, 1, 0.7] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  🔄 Loading Next ECG
                </motion.h2>

                {/* Loading Description */}
                <p className="text-blue-200 text-sm mb-6">
                  {selectedMode === 'flash' 
                    ? 'Preparing Flash Mode question with optimized loading...' 
                    : 'Optimizing ECG images from medical database...'}
                </p>

                {/* Countdown Timer */}
                <motion.div
                  className="flex items-center justify-center gap-3 mb-4"
                  animate={{ scale: loadingCountdown <= 2 ? [1, 1.1, 1] : 1 }}
                  transition={{ duration: 0.5, repeat: loadingCountdown <= 2 ? Infinity : 0 }}
                >
                  <Clock className={`w-6 h-6 ${loadingCountdown <= 2 ? 'text-yellow-400' : 'text-blue-400'}`} />
                  <span className={`text-2xl font-bold ${
                    loadingCountdown <= 2 ? 'text-yellow-400' : 'text-blue-400'
                  }`}>
                    {loadingCountdown}s
                  </span>
                </motion.div>

                {/* Progress Bars */}
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs text-blue-200 mb-1">
                      <span>Database Loading</span>
                      <span>{loadingCountdown > 2 ? 'Processing...' : 'Complete'}</span>
                    </div>
                    <div className="w-full bg-white/20 rounded-full h-2">
                      <motion.div 
                        className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full"
                        initial={{ width: '0%' }}
                        animate={{ width: loadingCountdown <= 2 ? '100%' : '60%' }}
                        transition={{ duration: 1 }}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-xs text-blue-200 mb-1">
                      <span>Image Optimization</span>
                      <span>{loadingCountdown > 1 ? 'Processing...' : 'Complete'}</span>
                    </div>
                    <div className="w-full bg-white/20 rounded-full h-2">
                      <motion.div 
                        className="bg-gradient-to-r from-yellow-500 to-orange-500 h-2 rounded-full"
                        initial={{ width: '0%' }}
                        animate={{ width: loadingCountdown <= 1 ? '100%' : '30%' }}
                        transition={{ duration: 1.5 }}
                      />
                    </div>
                  </div>
                </div>

                {/* Flash Mode Special Indicator */}
                {selectedMode === 'flash' && (
                  <motion.div 
                    className="mt-4 flex items-center justify-center gap-2 text-yellow-400"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                  >
                    <Zap className="w-4 h-4" />
                    <span className="text-sm font-bold">FLASH MODE OPTIMIZED</span>
                    <Zap className="w-4 h-4" />
                  </motion.div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Categories view - appears after clicking Learn Mode
  if (currentView === 'categories') {
    return (
      <div className="w-full min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-purple-900 relative overflow-hidden">
        {/* Simple header */}
        <div className="flex items-center justify-between p-4">
          <button 
            onClick={() => setCurrentView('menu')}
            className="p-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg hover:bg-white/20 transition-all duration-300 text-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          
          <h1 className="text-lg font-bold text-white">Choose Category</h1>
          
          <div className="w-8"></div> {/* Spacer */}
        </div>

        <div className="p-4 space-y-3">
          {Object.entries(ECG_CATEGORIES).map(([key, category]) => {
            const IconComponent = category.icon;
            const isCompleted = completedEducationalModules.includes(key);
            
            return (
              <button
                key={key}
                onClick={() => startEducationalMode(key)}
                className="w-full group relative overflow-hidden"
              >
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 hover:bg-white/20 transition-all duration-300">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl p-2.5 flex items-center justify-center relative">
                      <IconComponent className="h-full w-full text-white" />
                      {isCompleted && (
                        <div className="absolute -top-1 -right-1 bg-gradient-to-br from-green-400 to-green-600 rounded-full p-0.5">
                          <CheckCircle className="h-3 w-3 text-white" />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 text-left">
                      <h3 className="text-base font-semibold text-white mb-1">
                        {category.name}
                      </h3>
                      <p className="text-sm text-blue-200 line-clamp-2">
                        {category.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="w-1 h-1 bg-emerald-400 rounded-full"></div>
                        <span className="text-xs text-emerald-300">{category.questions.length} examples</span>
                        {isCompleted && (
                          <>
                            <div className="w-1 h-1 bg-green-400 rounded-full"></div>
                            <span className="text-xs text-green-300 font-medium">✓ Completed</span>
                          </>
                        )}
                      </div>
                    </div>
                    
                    <ArrowLeft className="h-4 w-4 text-white/60 rotate-180 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Educational view - Mobile-optimized swipeable with video integration
  if (currentView === 'educational' && selectedEducationalCategory) {
    const categoryData = ECG_CATEGORIES[selectedEducationalCategory as keyof typeof ECG_CATEGORIES];
    
    // Prepare content slides for mobile swiping - Include video slide first if available
    const slides = [];
    
    // Add YouTube video slide if category has video
    if (hasVideo(categoryData)) {
      slides.push({
        title: categoryData.video.title,
        subtitle: "Watch & Learn",
        videoId: categoryData.video.videoId,
        content: categoryData.video.description,
        icon: Video,
        color: "from-red-500 to-pink-500",
        isVideo: true
      });
    }
    
    // Add educational content slides
    slides.push(
      {
        title: categoryData.name,
        subtitle: "Overview",
        image: categoryData.educational.images[0],
        content: categoryData.educational.mechanism,
        icon: Heart,
        color: "from-blue-500 to-cyan-500"
      },
      {
        title: "How it Works",
        subtitle: "Pathophysiology",
        image: categoryData.educational.images[1] || categoryData.educational.images[0],
        content: categoryData.educational.pathophysiology,
        icon: Brain,
        color: "from-purple-500 to-pink-500"
      },
      {
        title: "ECG Features",
        subtitle: "What to Look For",
        image: categoryData.educational.images[2] || categoryData.educational.images[0],
        content: categoryData.educational.ecgChanges,
        icon: Activity,
        color: "from-emerald-500 to-teal-500"
      },
      {
        title: "Clinical Impact",
        subtitle: "Why it Matters",
        image: categoryData.educational.images[0],
        content: categoryData.educational.clinicalSignificance,
        icon: AlertTriangle,
        color: "from-orange-500 to-red-500"
      },
      {
        title: "Treatment",
        subtitle: "Management Approach",
        image: categoryData.educational.images[1] || categoryData.educational.images[0],
        content: categoryData.educational.management,
        icon: Stethoscope,
        color: "from-green-500 to-emerald-500"
      }
    );
    
    // Add video quiz slide if category has video
    if (hasVideo(categoryData)) {
      const videoQuizModule = VIDEO_QUIZ_MODULES.find(m => m.category === selectedEducationalCategory);
      if (videoQuizModule && videoQuizModule.questions.length > 0) {
        slides.push({
          title: "Test Your Knowledge",
          subtitle: "Video Quiz",
          content: `Ready to test what you learned from the video? Take this ${videoQuizModule.questions.length}-question quiz based on the video content.`,
          icon: Brain,
          color: "from-green-500 to-emerald-500",
          isQuiz: true,
          quizzes: videoQuizModule.questions
        });
      }
    }

    const currentSlideData = slides[currentEducationalSlide];
    const IconComponent = currentSlideData.icon;

    return (
      <div className="w-full min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-purple-900 relative overflow-hidden md:min-h-screen sm:h-full h-screen">
        {/* Animated background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        </div>

        <div className="relative z-10 h-full flex flex-col min-h-screen md:min-h-full">
          {/* Minimal Mobile Header */}
          <div className="flex items-center justify-between p-4 sm:p-6 flex-shrink-0">
            <button 
              onClick={() => setCurrentView('categories')} 
              className="flex items-center gap-2 px-3 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl hover:bg-white/20 transition-all text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="text-sm">Back</span>
            </button>
            
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-3 py-2">
              <div className={`p-1.5 bg-gradient-to-r ${currentSlideData.color} rounded-lg`}>
                <BookOpen className="h-4 w-4 text-white" />
              </div>
              <span className="text-sm font-medium text-white">Learn Mode</span>
            </div>

            <button
              onClick={() => startGame(selectedEducationalCategory, 'practice')}
              className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl text-white font-medium text-sm"
            >
              <span>Quiz</span>
              <Play className="h-4 w-4" />
            </button>
          </div>

          {/* Slide Progress Indicator - Hidden on mobile */}
          <div className="hidden sm:flex justify-center gap-2 px-4 mb-4">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  safePlayPageTurnSound();
                  setCurrentEducationalSlide(index);
                }}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === currentEducationalSlide 
                    ? 'w-8 bg-gradient-to-r ' + currentSlideData.color
                    : 'w-2 bg-white/30'
                }`}
              />
            ))}
          </div>

          {/* Mobile swipe indicator and navigation controls */}
          <div className="sm:hidden flex justify-center items-center gap-4 px-4 mb-4">
            <button
              onClick={() => {
                safePlayPageTurnSound();
                setCurrentEducationalSlide(Math.max(0, currentEducationalSlide - 1));
              }}
              disabled={currentEducationalSlide === 0}
              className={`flex items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                currentEducationalSlide === 0 
                  ? 'bg-white/5 text-white/30 cursor-not-allowed' 
                  : 'bg-white/10 hover:bg-white/20 text-white active:scale-95'
              }`}
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="text-xs">Back</span>
            </button>
            
            <div className="text-white/60 text-xs font-medium bg-white/10 px-3 py-2 rounded-lg">
              {currentEducationalSlide + 1} / {slides.length}
            </div>
            
            <button
              onClick={() => {
                safePlayPageTurnSound();
                setCurrentEducationalSlide(Math.min(slides.length - 1, currentEducationalSlide + 1));
              }}
              disabled={currentEducationalSlide === slides.length - 1}
              className={`flex items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                currentEducationalSlide === slides.length - 1
                  ? 'bg-white/5 text-white/30 cursor-not-allowed' 
                  : 'bg-white/10 hover:bg-white/20 text-white active:scale-95'
              }`}
            >
              <span className="text-xs">Next</span>
              <ArrowLeft className="h-4 w-4 rotate-180" />
            </button>
          </div>

          {/* Main Content Slide - with swipe support for mobile */}
          <div className="flex-1 px-4 sm:px-6 pb-6">
            <div 
              className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-3xl h-full overflow-hidden touch-pan-y"
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              
              {/* Header Section */}
              <div className="p-4 sm:p-6 border-b border-white/20">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`p-2 bg-gradient-to-r ${currentSlideData.color} rounded-xl`}>
                    <IconComponent className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h1 className="text-lg sm:text-xl font-bold text-white">{currentSlideData.title}</h1>
                    <p className="text-sm text-blue-200">{currentSlideData.subtitle}</p>
                  </div>
                </div>
              </div>

              {/* Dynamic Content Section */}
              <div className="p-4 sm:p-6">
                {/* Video Slide */}
                {currentSlideData.isVideo ? (
                  <div className="space-y-4">
                    <div className="bg-black rounded-2xl aspect-video relative overflow-hidden">
                      <iframe
                        className="absolute inset-0 w-full h-full"
                        src={`https://www.youtube.com/embed/${currentSlideData.videoId}?rel=0&modestbranding=1`}
                        title={currentSlideData.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                    <div className="text-blue-100 text-sm sm:text-base leading-relaxed">
                      <p>{currentSlideData.content}</p>
                    </div>
                  </div>
                ) : currentSlideData.isQuiz ? (
                  /* Quiz Slide */
                  <div className="space-y-4">
                    <div className="bg-gradient-to-br from-green-900/50 to-emerald-900/50 rounded-2xl p-6 border border-green-500/30">
                      <div className="text-center mb-6">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/20 rounded-full text-green-300 text-sm font-medium mb-4">
                          <Brain className="h-4 w-4" />
                          Video Quiz Ready
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">Test Your Knowledge</h3>
                        <p className="text-green-200 text-sm">
                          {currentSlideData.quizzes.length} questions based on the video you just watched
                        </p>
                      </div>
                      
                      <div className="flex justify-center">
                        <button
                          onClick={() => {
                            // Find the video quiz index for this category
                            const videoQuizIndex = VIDEO_QUIZ_MODULES.findIndex(
                              module => module.category === selectedEducationalCategory
                            );
                            if (videoQuizIndex >= 0) {
                              startVideoQuiz(videoQuizIndex);
                            }
                          }}
                          className="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 rounded-xl text-white font-medium transition-all duration-300 transform hover:scale-105"
                        >
                          <Play className="h-5 w-5" />
                          Start Video Quiz
                        </button>
                      </div>
                    </div>
                    
                    <div className="text-blue-100 text-sm leading-relaxed">
                      <p>{currentSlideData.content}</p>
                    </div>
                  </div>
                ) : (
                  /* Regular Educational Slide */
                  <>
                    <div className="bg-gray-900/50 rounded-2xl p-4 mb-4">
                      <ECGImageZoomViewer
                        src={currentSlideData.image}
                        alt={`${currentSlideData.title} ECG Example`}
                        containerClassName="w-full h-48 sm:h-64"
                      />
                    </div>
                    
                    {/* Content Section */}
                    <div className="text-blue-100 text-sm sm:text-base leading-relaxed">
                      {Array.isArray(currentSlideData.content) ? (
                        <div className="space-y-2">
                          {currentSlideData.content.map((item, index) => (
                            <div key={index} className="flex items-start gap-3">
                              <div className={`w-2 h-2 bg-gradient-to-r ${currentSlideData.color} rounded-full mt-2 flex-shrink-0`}></div>
                              <p>{item}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p>{currentSlideData.content}</p>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Navigation Controls - Always visible for better UX */}
              <div className="p-4 sm:p-6 border-t border-white/20">
                <div className="flex justify-between items-center">
                  <button
                    onClick={() => {
                      safePlayPageTurnSound();
                      setCurrentEducationalSlide(Math.max(0, currentEducationalSlide - 1));
                    }}
                    disabled={currentEducationalSlide === 0}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                      currentEducationalSlide === 0 
                        ? 'bg-white/5 text-white/50 cursor-not-allowed' 
                        : 'bg-white/10 hover:bg-white/20 text-white'
                    }`}
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span className="text-sm hidden sm:inline">Previous</span>
                  </button>
                  
                  <span className="text-white/70 text-sm">
                    {currentEducationalSlide + 1} of {slides.length}
                  </span>
                  
                  {currentEducationalSlide === slides.length - 1 ? (
                    <button
                      onClick={() => {
                        // Mark module as completed
                        markModuleAsCompleted(selectedEducationalCategory!);
                        startGame(selectedEducationalCategory, 'practice');
                      }}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r ${currentSlideData.color} text-white hover:scale-105 transition-all`}
                    >
                      <span className="text-sm hidden sm:inline">Start Quiz</span>
                      <span className="text-sm sm:hidden">Quiz</span>
                      <Play className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        safePlayPageTurnSound();
                        setCurrentEducationalSlide(Math.min(slides.length - 1, currentEducationalSlide + 1));
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all"
                    >
                      <span className="text-sm hidden sm:inline">Next</span>
                      <ArrowLeft className="h-4 w-4 rotate-180" />
                    </button>
                  )}
                </div>
              </div>

              {/* Mobile Action Button - Only show quiz button on last slide */}
              {currentEducationalSlide === slides.length - 1 && (
                <div className="p-4 border-t border-white/20 sm:hidden">
                  <button
                    onClick={() => {
                      // Mark module as completed
                      markModuleAsCompleted(selectedEducationalCategory!);
                      startGame(selectedEducationalCategory, 'practice');
                    }}
                    className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r ${currentSlideData.color} text-white font-medium`}
                  >
                    <span>Start Quiz</span>
                    <Play className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Video Quiz Interface
  if (isVideoQuizActive) {
    const currentVideoQuiz = VIDEO_QUIZ_MODULES[currentVideoQuizIndex];
    if (!currentVideoQuiz) {
      return null;
    }

    return (
      <div className="fixed inset-0 bg-black flex flex-col">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-purple-600 to-blue-600">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-white">{currentVideoQuiz.title}</h1>
              <p className="text-white/80 text-sm">{currentVideoQuiz.description}</p>
            </div>
            <button
              onClick={() => setIsVideoQuizActive(false)}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-3 bg-white/20 rounded-full h-2">
            <div 
              className="bg-white rounded-full h-full transition-all duration-500"
              style={{ width: `${((videoQuizAnswered.length / currentVideoQuiz.questions.length) * 100)}%` }}
            />
          </div>
          <p className="text-white/70 text-xs mt-1">
            Progress: {videoQuizAnswered.length} / {currentVideoQuiz.questions.length} questions
          </p>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4">
          {videoQuizAnswered.length === 0 && (
            <div className="bg-white/10 backdrop-blur rounded-xl p-6 mb-4">
              <h3 className="text-white text-lg font-semibold mb-3">Watch the Video First</h3>
              <div className="aspect-video bg-black rounded-xl overflow-hidden">
                <iframe
                  src={`https://www.youtube.com/embed/${currentVideoQuiz.videoId}?rel=0&modestbranding=1`}
                  className="w-full h-full"
                  allowFullScreen
                  title={currentVideoQuiz.title}
                />
              </div>
              <button
                onClick={() => setVideoQuizAnswered([null])}
                className="mt-4 w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3 px-6 rounded-xl hover:scale-105 transition-all font-medium"
              >
                Start Quiz
              </button>
            </div>
          )}

          {videoQuizAnswered.length > 0 && (
            <div className="space-y-4">
              {currentVideoQuiz.questions.map((question, index) => {
                const isAnswered = videoQuizAnswered[index] !== undefined;
                const userAnswer = videoQuizAnswered[index];
                
                if (index >= videoQuizAnswered.length) return null;
                
                return (
                  <div key={index} className="bg-white/10 backdrop-blur rounded-xl p-6">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-full p-3 flex-shrink-0">
                        <span className="text-white font-bold text-lg">{index + 1}</span>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-white text-lg font-semibold mb-2">{question.question}</h3>
                        {question.imageUrl && (
                          <div className="bg-white rounded-lg p-4 mb-4">
                            <img 
                              src={question.imageUrl} 
                              alt="ECG strip" 
                              className="w-full h-auto rounded"
                              onError={(e) => {
                                console.error('Failed to load ECG image:', question.imageUrl);
                                e.currentTarget.style.display = 'none';
                              }}
                              onLoad={() => {
                                console.log('✅ ECG image loaded:', question.imageUrl.substring(0, 80));
                              }}
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-3">
                      {question.options.map((option, optionIndex) => {
                        const isCorrect = option === question.correctAnswer;
                        const isSelected = userAnswer === option;
                        
                        let buttonClass = "p-4 rounded-xl text-left transition-all border-2 ";
                        
                        if (!isAnswered) {
                          buttonClass += "bg-white/5 border-white/20 text-white hover:bg-white/10 hover:border-white/30";
                        } else {
                          if (isCorrect) {
                            buttonClass += "bg-green-500/20 border-green-500 text-green-300";
                          } else if (isSelected && !isCorrect) {
                            buttonClass += "bg-red-500/20 border-red-500 text-red-300";
                          } else {
                            buttonClass += "bg-white/5 border-white/20 text-white/70";
                          }
                        }

                        return (
                          <button
                            key={optionIndex}
                            onClick={() => {
                              if (!isAnswered) {
                                const newAnswers = [...videoQuizAnswered];
                                newAnswers[index] = option;
                                setVideoQuizAnswered(newAnswers);
                                
                                if (isCorrect) {
                                  setVideoQuizScore(prev => prev + 1);
                                }
                                
                                // Auto-progress to next question after 2 seconds
                                setTimeout(() => {
                                  if (index < currentVideoQuiz.questions.length - 1) {
                                    const nextAnswers = [...newAnswers];
                                    nextAnswers[index + 1] = null;
                                    setVideoQuizAnswered(nextAnswers);
                                  }
                                }, 2000);
                              }
                            }}
                            disabled={isAnswered}
                            className={buttonClass}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-bold ${
                                isAnswered && isCorrect ? 'border-green-500 bg-green-500 text-white' :
                                isAnswered && isSelected ? 'border-red-500 bg-red-500 text-white' :
                                'border-current'
                              }`}>
                                {String.fromCharCode(65 + optionIndex)}
                              </div>
                              <span>{option}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div className="mt-4 p-4 bg-white/5 rounded-xl">
                        <h4 className="text-white font-semibold mb-2">Explanation:</h4>
                        <p className="text-white/80 text-sm">{question.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}

              {videoQuizAnswered.length === currentVideoQuiz.questions.length && (
                <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl p-6 text-center">
                  <h3 className="text-white text-xl font-bold mb-2">Quiz Complete!</h3>
                  <p className="text-white/80 mb-4">
                    Your Score: {videoQuizScore} / {currentVideoQuiz.questions.length}
                  </p>
                  <p className="text-white/70 text-sm mb-4">
                    {Math.round((videoQuizScore / currentVideoQuiz.questions.length) * 100) >= 80 
                      ? 'Excellent work! 🎉' 
                      : Math.round((videoQuizScore / currentVideoQuiz.questions.length) * 100) >= 60 
                        ? 'Good job! Keep learning! 📚' 
                        : 'Keep practicing! You\'re improving! 💪'}
                  </p>
                  <div className="flex gap-3 justify-center flex-wrap">
                    <button
                      onClick={() => {
                        setVideoQuizAnswered([]);
                        setVideoQuizScore(0);
                      }}
                      className="bg-white/20 hover:bg-white/30 text-white py-2 px-4 rounded-xl transition-all"
                    >
                      Retake Quiz
                    </button>
                    <button
                      onClick={() => {
                        setIsVideoQuizActive(false);
                        setVideoQuizAnswered([]);
                        setVideoQuizScore(0);
                      }}
                      className="bg-gradient-to-r from-green-500 to-green-600 text-white py-2 px-4 rounded-xl hover:scale-105 transition-all"
                    >
                      Back to Learn Mode
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* Heart Shop Modal */}
        <HeartShop
          isOpen={gameState.showHeartShop || false}
          onClose={hideHeartShop || (() => {})}
          onPurchaseSuccess={(hearts) => {
            console.log(`✅ Hearts purchased: ${hearts}`);
            if (hideHeartShop) hideHeartShop();
          }}
        />

        {/* Heart Restored Popup */}
        <HeartRestoredPopup
          isOpen={showHeartRestoredPopup || false}
          onClose={hideHeartRestoredPopup || (() => {})}
        />
      </div>
    );
  }

  return null;
};

export default ECGSimulator;
