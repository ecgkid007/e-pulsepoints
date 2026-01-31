import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/components/ui/use-toast';
import { useUISounds } from '@/hooks/useUISounds';
import { useGameState } from '@/hooks/useGameState';
import { useInterstitialAd } from '@/hooks/useInterstitialAd';
import { useRewardedAd } from '@/hooks/useRewardedAd';
import { EnhancedAudioPlayer } from '@/components/EnhancedAudioPlayer';
import { EnhancedYouTubePlayer } from '@/components/EnhancedYouTubePlayer';
import styles from './FlippableFlashcard.module.css';
import { Browser } from '@capacitor/browser';

// Import new Duolingo-style components
import { MascotBubble } from './lesson/MascotBubble';
import { LessonHeroHeader } from './lesson/LessonHeroHeader';
import { LessonCard } from './lesson/LessonCard';
import { FlippableFlashcard as NewFlippableFlashcard } from './lesson/FlippableFlashcard';
import { QuizOptions } from './lesson/QuizOptions';
import { YouTubePlayerCard } from './lesson/YouTubePlayerCard';
import { ImageZoomModal } from './lesson/ImageZoomModal';

// Import new interactive slide types
import { MiniQuizSlide } from './lessons/MiniQuizSlide';
import { CelebrationSlide } from './lessons/CelebrationSlide';
import { FillBlankSlide } from './lessons/FillBlankSlide';

// Import lesson styles
import '@/styles/lesson.css';
import { 
  ArrowLeft, 
  ChevronLeft,
  ChevronRight,
  CheckCircle, 
  X,
  Heart,
  Zap,
  Target,
  Brain,
  Timer,
  Star,
  Trophy,
  Flame,
  Award,
  Crown,
  Sparkles,
  ZoomIn,
  Play,
  Pause,
  Music,
  ExternalLink,
  Globe,
  Edit
} from 'lucide-react';
import { Lesson } from '@/types/learning';
import { StepData } from '@/types/learning';
import { 
  saveLessonProgress, 
  loadLessonProgress,
  completeLessonProgress,
  LessonProgressState
} from '@/services/lessonProgressService';
import { handleLessonCompletion } from '@/services/consolidatedProgressService';
import LessonCompletion from '@/components/LessonCompletionMobile';
import { ShopModal } from '@/components/ShopModal';

// Add CSS for 3D flip effect and shake animation
const flipCardStyles = `
.backface-hidden {
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
  20%, 40%, 60%, 80% { transform: translateX(5px); }
}

.animate-shake {
  animation: shake 0.5s ease-in-out;
}
`;

// Inject styles
if (typeof document !== 'undefined' && !document.getElementById('flip-card-styles')) {
  const style = document.createElement('style');
  style.id = 'flip-card-styles';
  style.textContent = flipCardStyles;
  document.head.appendChild(style);
}

interface EnhancedNativeLessonProps {
  lesson: Lesson;
  onComplete: (score: number, timeSpent: number) => void;
  onExit: () => void;
  userHearts: number;
  onHeartLost: () => void;
  isFullScreen?: boolean;
  onOpenShop?: () => void;
}

interface LessonStep {
  id: string;
  type: 'introduction' | 'content' | 'quiz' | 'audio' | 'video' | 'youtube' | 'summary' | 'flashcard' | 'accordion' | 'tabs' | 'steps' | 'highlight' | 'mini-quiz' | 'celebration' | 'fill-blank';
  title: string;
  content: string;
  subtitle?: string;
  options?: string[];
  correctAnswer?: number;
  explanation?: string;
  imageUrl?: string;
  audioUrl?: string;
  videoUrl?: string;
  youtubeId?: string;
  videoDuration?: number; // Duration in seconds for YouTube videos
  requireFullWatch?: boolean; // Require watching full video
  minimumWatchTime?: number; // Minimum watch time in seconds
  hint?: string;
  interactive?: boolean;
  // Direct flashcard properties (optimized-lesson format)
  front?: string;
  back?: string;
  flashcardFront?: string;
  flashcardBack?: string;
  // Interactive slide properties
  flashcard?: {
    icon: string;
    question: string;
    answer: string;
    hint?: string;
    imageUrl?: string;
    audioUrl?: string;
    category?: string;
    difficulty?: string;
  };
  // Mini-quiz properties
  questions?: Array<{
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
    xpReward: number;
  }>;
  // Celebration properties
  message?: string;
  stats?: {
    questionsAnswered: number;
    xpEarned: number;
    accuracy?: number;
    perfectUnits?: number;
    totalSlides?: number;
  };
  encouragement?: string[];
  nextUnitTeaser?: string;
  // Fill-blank properties
  sentence?: string;
  correctAnswers?: string[];
  feedback?: string;
  accordion?: {
    title: string;
    content: string;
  }[];
  tabs?: {
    label: string;
    content: string;
  }[];
  steps?: {
    title: string;
    content: string;
  }[];
  highlights?: {
    text: string;
    type: 'info' | 'warning' | 'success' | 'error';
  }[];
}

interface LessonState {
  currentStep: number;
  answers: { [stepId: string]: number };
  startTime: number;
  stepStartTime: number;
  // hearts: REMOVED - use HeartManager as single source of truth
  score: number;
  streak: number;
  mistakes: number;
  perfectAnswers: number;
  timeSpentPerStep: { [stepId: string]: number };
  totalQuestions: number;
  correctAnswers: number;
  earnedXP: number; // Track XP earned during lesson
}

// Enhanced Flippable Flashcard Component
const FlippableFlashcard: React.FC<{
  flashcard: {
    icon: string;
    question: string;
    answer: string;
    category?: string;
    difficulty?: string;
    imageUrl?: string;
  };
  backgroundColor?: string;
  textColor?: string;
  onFlip?: () => void;
}> = ({ flashcard, backgroundColor = '#f0f9ff', textColor = '#1e40af', onFlip }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  console.log('🔍 FlippableFlashcard rendering with:', { 
    flashcard: flashcard ? { ...flashcard } : 'null/undefined',
    hasQuestion: !!flashcard?.question,
    hasAnswer: !!flashcard?.answer 
  });

  // Fixed 3D flashcard with responsive scaling
  return (
    <div className={styles.flashcardContainer}>
      <motion.div
        className={styles.flashcardInner}
        onClick={() => {
          setIsFlipped(!isFlipped);
          if (!isFlipped && onFlip) {
            onFlip(); // Call onFlip callback when card is flipped to answer
          }
        }}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
      >
        {/* Front side (Question) */}
        <div className={`${styles.flashcardSide} ${styles.flashcardFront}`}>
          {flashcard?.icon && (
            <div className={styles.flashcardIcon}>
              {flashcard.icon}
            </div>
          )}
          <h3 className={styles.flashcardTitle}>
            {flashcard?.question || 'No question available'}
          </h3>
          <p className={styles.flashcardSubtext}>
            Tap to reveal answer
          </p>
        </div>

        {/* Back side (Answer) */}
        <div className={`${styles.flashcardSide} ${styles.flashcardBack}`}>
          {flashcard?.icon && (
            <div className={styles.flashcardIcon}>
              {flashcard.icon}
            </div>
          )}
          <h3 className={styles.flashcardTitle}>
            Answer:
          </h3>
          <p className={styles.flashcardText}>
            {flashcard?.answer || 'No answer available'}
          </p>
          <p className={styles.flashcardSubtext}>
            Tap to see question
          </p>
        </div>
      </motion.div>
    </div>
  );
};

// Enhanced Celebration Component with Confetti
const CelebrationAnimation: React.FC<{ 
  type: 'correct' | 'perfect' | 'complete' | 'streak' | 'heart-lost'; 
  onComplete: () => void;
  isFullScreen?: boolean;
}> = ({ type, onComplete, isFullScreen = false }) => {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (type === 'complete' || type === 'perfect' || type === 'streak') {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    }
    
    // Remove automatic timeout - let user control progression
    // const timer = setTimeout(onComplete, type === 'complete' ? 3000 : 1500);
    // return () => clearTimeout(timer);
  }, [type]);

  const animations = {
    correct: {
      icon: <CheckCircle className="w-16 h-16 text-green-500" />,
      bgColor: "from-green-50 to-emerald-100",
      borderColor: "border-green-200",
      textColor: "text-green-700",
      text: "Correct!",
      subText: "+10 XP"
    },
    perfect: {
      icon: <Crown className="w-16 h-16 text-yellow-500" />,
      bgColor: "from-yellow-50 to-amber-100", 
      borderColor: "border-yellow-200",
      textColor: "text-yellow-700",
      text: "Perfect!",
      subText: "+15 XP Bonus"
    },
    complete: {
      icon: <Trophy className="w-16 h-16 text-purple-500" />,
      bgColor: "from-purple-50 to-indigo-100",
      borderColor: "border-purple-200", 
      textColor: "text-purple-700",
      text: "Lesson Complete!",
      subText: "Well Done!"
    },
    streak: {
      icon: <Flame className="w-16 h-16 text-orange-500" />,
      bgColor: "from-orange-50 to-red-100",
      borderColor: "border-orange-200",
      textColor: "text-orange-700", 
      text: "Streak!",
      subText: "You're on fire!"
    },
    'heart-lost': {
      icon: <Heart className="w-16 h-16 text-red-500" />,
      bgColor: "from-red-50 to-pink-100",
      borderColor: "border-red-200",
      textColor: "text-red-700",
      text: "Heart Lost!",
      subText: "Be more careful"
    }
  };

  const anim = animations[type];

  return (
    <>
      {showConfetti && (
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          recycle={false}
          numberOfPieces={type === 'complete' ? 200 : 100}
          gravity={0.1}
        />
      )}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0, opacity: 0 }}
        className={`fixed inset-0 z-50 flex items-center justify-center ${isFullScreen ? 'bg-black/70' : 'bg-black/50'}`}
      >
        <motion.div
          initial={{ y: 50, scale: 0.8 }}
          animate={{ y: 0, scale: 1 }}
          className={`bg-gradient-to-br ${anim.bgColor} border-4 ${anim.borderColor} rounded-3xl p-8 text-center shadow-2xl mx-4 max-w-sm relative`}
        >
          {/* Close X Button */}
          <button
            onClick={onComplete}
            className={`absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 hover:bg-white ${anim.textColor} hover:scale-110 transition-all duration-200 flex items-center justify-center shadow-md`}
            aria-label="Close celebration"
          >
            <X className="w-4 h-4" />
          </button>

          <motion.div
            animate={{ 
              rotate: type === 'correct' ? [0, 10, -10, 0] : [0, -5, 5, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{ duration: 0.6, repeat: 1 }}
          >
            {anim.icon}
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className={`text-3xl font-bold ${anim.textColor} mt-4`}
          >
            {anim.text}
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className={`text-lg ${anim.textColor} mt-2 opacity-80`}
          >
            {anim.subText}
          </motion.p>

          {/* Continue Button */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            onClick={onComplete}
            className={`mt-6 px-6 py-3 bg-white ${anim.textColor} font-bold text-lg rounded-full hover:scale-105 transition-all duration-200 shadow-lg border-2 ${anim.borderColor}`}
          >
            Continue
          </motion.button>
          
          {/* Animated sparkles */}
          {(type === 'correct' || type === 'perfect' || type === 'complete') && (
            <>
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 bg-yellow-400 rounded-full"
                  style={{
                    left: `${20 + Math.random() * 60}%`,
                    top: `${20 + Math.random() * 60}%`,
                  }}
                  animate={{
                    scale: [0, 1, 0],
                    opacity: [0, 1, 0],
                    y: [-10, -30, -50]
                  }}
                  transition={{ 
                    duration: 1.5, 
                    delay: i * 0.1,
                    repeat: 2
                  }}
                />
              ))}
            </>
          )}
        </motion.div>
      </motion.div>
    </>
  );
};

// Enhanced Progress Bar with Animations - Improved Mobile Header
const LessonProgressBar: React.FC<{ 
  current: number; 
  total: number; 
  hearts: number; 
  streak: number; 
  score: number;
  earnedXP: number;
  isFullScreen?: boolean;
  onExit: () => void;
}> = ({ current, total, hearts, streak, score, earnedXP, isFullScreen = false, onExit }) => {
  const progress = ((current + 1) / total) * 100;
  
  return (
    <header className={`${isFullScreen ? 'bg-gradient-to-r from-indigo-600/90 to-purple-600/90 backdrop-blur-md border-b border-white/20' : 'bg-white shadow-md border-b-2 border-blue-200'} ${isFullScreen ? 'p-1' : 'p-2'} sticky top-0 z-[100]`}>
      <div className="w-full max-w-4xl mx-auto">
        {/* Main Header Row */}
        <div className="flex items-center justify-between gap-4">
          {/* Back Button - Enhanced */}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('🔴 IMPROVED Back button clicked!');
              console.log('🔴 Calling onExit directly without confirmation');
              onExit();
            }}
            className={`group flex items-center justify-center w-9 h-9 rounded-full transition-all duration-200 ${
              isFullScreen 
                ? 'bg-white/20 hover:bg-white/30 text-white hover:scale-105 active:scale-95' 
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700 hover:text-gray-900 hover:scale-105 active:scale-95'
            } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2`}
            aria-label="Exit lesson and return to module"
            type="button"
          >
            <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-0.5" />
          </button>
          
          {/* Progress Section - Center */}
          <div className="flex-1 max-w-md mx-4">
            {/* Progress Bar */}
            <div className={`relative w-full h-2 rounded-full overflow-hidden ${
              isFullScreen ? 'bg-white/20' : 'bg-gray-200'
            }`}>
              <motion.div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                style={{ width: `${progress}%` }}
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
              {/* Progress sparkle effect */}
              <motion.div
                className="absolute inset-y-0 right-0 w-1 bg-white/60 rounded-full"
                style={{ left: `${Math.max(0, progress - 2)}%` }}
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            </div>
            
            {/* Progress Text */}
            <div className="text-center mt-0.5">
              <span className={`text-xs font-medium ${isFullScreen ? 'text-white/90' : 'text-gray-600'}`}>
                {current + 1}/{total}
              </span>
            </div>
          </div>
          
          {/* Stats Row - Right */}
          <div className="flex items-center gap-2">
            {/* Hearts */}
            <motion.div 
              className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-white/10"
              animate={hearts <= 1 ? { scale: [1, 1.05, 1] } : {}}
              transition={{ duration: 0.5, repeat: hearts <= 1 ? Infinity : 0 }}
            >
              <Heart className={`w-3.5 h-3.5 ${hearts <= 1 ? 'text-red-400' : 'text-red-500'}`} />
              <span className={`font-bold text-xs ${isFullScreen ? 'text-white' : 'text-red-600'}`}>
                {hearts}
              </span>
            </motion.div>
            
            {/* Streak */}
            <motion.div 
              className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-white/10"
              animate={streak >= 3 ? { scale: [1, 1.05, 1] } : {}}
              transition={{ duration: 0.3 }}
            >
              <Flame className={`w-3.5 h-3.5 ${streak >= 3 ? 'text-orange-400' : 'text-gray-400'}`} />
              <span className={`font-bold text-xs ${isFullScreen ? 'text-white' : streak >= 3 ? 'text-orange-600' : 'text-gray-500'}`}>
                {streak}
              </span>
            </motion.div>
          </div>
        </div>
      </div>
    </header>
  );
};

// Bottom Navigation Component
const BottomNavigation: React.FC<{
  currentStep: number;
  totalSteps: number;
  onPrevious: () => void;
  onNext: () => void;
  canGoBack: boolean;
  canGoForward: boolean;
  isFullScreen?: boolean;
  showResult?: boolean;
  isQuizStep?: boolean;
}> = ({ currentStep, totalSteps, onPrevious, onNext, canGoBack, canGoForward, isFullScreen = false, showResult = false, isQuizStep = false }) => {
  return (
    <div className={`${isFullScreen ? 'bg-black/20 backdrop-blur-sm border-t border-white/20' : 'bg-white shadow-sm border-t-2 border-blue-200'} py-2 px-3 md:py-3 md:px-4`}>
      <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
        {/* Previous Button */}
        <Button
          onClick={onPrevious}
          disabled={!canGoBack}
          className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
            isFullScreen 
              ? 'bg-transparent hover:bg-white/10 text-white disabled:text-gray-400 border border-white/30' 
              : 'bg-transparent hover:bg-gray-100 text-gray-700 disabled:text-gray-300 border border-gray-300'
          } disabled:hover:bg-transparent disabled:cursor-not-allowed disabled:opacity-50`}
        >
          Previous
        </Button>

        {/* Step Indicator */}
        <div className="flex items-center gap-1">
          {Array.from({ length: Math.min(totalSteps, 5) }, (_, i) => {
            const stepIndex = totalSteps <= 5 ? i : 
              currentStep <= 2 ? i :
              currentStep >= totalSteps - 2 ? totalSteps - 5 + i :
              currentStep - 2 + i;
            
            return (
              <motion.div
                key={stepIndex}
                className={`w-2 h-2 md:w-2.5 md:h-2.5 rounded-full ${
                  stepIndex === currentStep 
                    ? (isFullScreen ? 'bg-white' : 'bg-blue-500')
                    : stepIndex < currentStep 
                      ? (isFullScreen ? 'bg-white/60' : 'bg-blue-300')
                      : (isFullScreen ? 'bg-white/20' : 'bg-gray-300')
                }`}
                initial={{ scale: 0.8 }}
                animate={{ scale: stepIndex === currentStep ? 1.2 : 1 }}
                transition={{ duration: 0.2 }}
              />
            );
          })}
        </div>

        {/* Next Button - Green */}
        <Button
          onClick={onNext}
          disabled={!canGoForward}
          className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
            isFullScreen
              ? 'bg-green-500 hover:bg-green-600 text-white disabled:bg-gray-500 disabled:text-gray-300'
              : 'bg-green-500 hover:bg-green-600 text-white disabled:bg-gray-300 disabled:text-gray-500'
          } disabled:cursor-not-allowed disabled:opacity-50 shadow-md hover:shadow-lg`}
        >
          {currentStep === totalSteps - 1 ? 'Finish' : 'Next'}
        </Button>
      </div>
    </div>
  );
};

const EnhancedNativeLesson: React.FC<EnhancedNativeLessonProps> = ({
  lesson,
  onComplete,
  onExit,
  userHearts,
  onHeartLost,
  isFullScreen = false,
  onOpenShop
}) => {
  // Initialize UI sounds and game state
  const { playClickSound, playCorrectSound, playErrorSound } = useUISounds();
  const { gameState } = useGameState();
  const { showAdAfterLesson } = useInterstitialAd();
  const { watchAdForHeart } = useRewardedAd();
  
  // Refs for media control
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // Helper function to get slide data by index
  const getSlideByIndex = (index: number) => {
    if (!lesson.content?.slides) return null;
    const contentSlidesCount = lesson.content.slides.length;
    // Skip intro step (index 0)
    const slideIndex = index - 1;
    if (slideIndex >= 0 && slideIndex < contentSlidesCount) {
      return lesson.content.slides[slideIndex];
    }
    return null;
  };
  
  // Core lesson state with persistence (NO hearts - use HeartManager)
  const [lessonState, setLessonState] = useState<LessonState>(() => ({
    currentStep: 0,
    answers: {},
    startTime: Date.now(),
    stepStartTime: Date.now(),
    // hearts: REMOVED - HeartManager is single source of truth
    score: 0,
    streak: 0,
    mistakes: 0,
    perfectAnswers: 0,
    timeSpentPerStep: {},
    totalQuestions: 0,
    correctAnswers: 0,
    earnedXP: 0 // Track XP earned during lesson
  }));
  
  // Subscribe to HeartManager for real-time heart count (SINGLE SOURCE OF TRUTH)
  const [currentHearts, setCurrentHearts] = useState(0);
  
  // UI state (MUST be declared BEFORE useEffect that references them)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showCelebration, setShowCelebration] = useState<'correct' | 'perfect' | 'complete' | 'streak' | 'heart-lost' | null>(null);
  const [showImageZoom, setShowImageZoom] = useState(false);
  const [zoomedImageSrc, setZoomedImageSrc] = useState('');
  const [showCompletionPopup, setShowCompletionPopup] = useState(false);
  const [showQuizResultPopup, setShowQuizResultPopup] = useState(false);
  const [quizResultType, setQuizResultType] = useState<'correct' | 'incorrect'>('correct');
  const [showLowHeartsModal, setShowLowHeartsModal] = useState(false);
  const [audioCompleted, setAudioCompleted] = useState(false);
  const [videoCompleted, setVideoCompleted] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  
  // Touch/swipe state for mobile navigation
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const [touchEnd, setTouchEnd] = useState<{ x: number; y: number } | null>(null);
  const swipeThreshold = 50;
  
  // Subscribe to HeartManager for real-time updates (AFTER state declarations)
  useEffect(() => {
    const setupHeartListener = async () => {
      const { heartManager } = await import('@/services/heartManager');
      
      // Initialize with current count
      const initialHearts = heartManager.getHearts();
      setCurrentHearts(initialHearts);
      console.log('💖 EnhancedDuolingoLesson: HeartManager initialized', { initialHearts });
      
      // Subscribe to heart updates
      const handleHeartsUpdate = (count: number) => {
        console.log('💖 EnhancedDuolingoLesson: Heart count updated', { before: currentHearts, after: count });
        setCurrentHearts(count);
        
        // Auto-close low-hearts modal when hearts restored
        if (count > 0 && showLowHeartsModal) {
          console.log('✅ Hearts restored, closing modal');
          setShowLowHeartsModal(false);
        }
        
        // Show low-hearts modal when depleted
        if (count === 0) {
          console.log('🚨 Hearts depleted, showing modal');
          setShowLowHeartsModal(true);
        }
      };
      
      heartManager.on('heartsUpdated', handleHeartsUpdate);
      
      return () => {
        heartManager.off('heartsUpdated', handleHeartsUpdate);
        console.log('🧹 EnhancedDuolingoLesson: HeartManager unsubscribed');
      };
    };
    
    setupHeartListener();
  }, [showLowHeartsModal]);

  // Debug completion popup state
  useEffect(() => {
    console.log('🎉 Completion popup state changed:', showCompletionPopup);
  }, [showCompletionPopup]);

  // Lazy step cache - only generate steps when needed
  const stepCache = useRef<Map<number, LessonStep>>(new Map());
  const totalStepsCount = useRef<number>(0);
  
  // Calculate total steps count without generating all steps
  const calculateTotalSteps = useCallback(() => {
    if (totalStepsCount.current > 0) return totalStepsCount.current;
    
    console.log('🔢 Calculating total steps for lesson:', {
      title: lesson.title,
      hasSlidesContent: !!lesson.content?.slides,
      slidesCount: lesson.content?.slides?.length || 0,
      hasTasks: !!lesson.tasks,
      tasksCount: lesson.tasks?.length || 0,
      taskTypes: lesson.tasks?.map(t => t.type) || []
    });
    
    let count = 1; // Introduction
    if (lesson.content?.slides) {
      count += lesson.content.slides.length;
      console.log(`📊 Added ${lesson.content.slides.length} slides, count now: ${count}`);
    }
    if (lesson.tasks) {
      lesson.tasks.forEach((task, idx) => {
        if (task.type === 'final-assessment' && task.content && 'questions' in task.content && task.content.questions) {
          const questionsCount = task.content.questions.length;
          count += questionsCount + 3; // content + audio + intro + questions + summary
          console.log(`📝 Task ${idx + 1} (final-assessment): +${questionsCount + 3} steps, count now: ${count}`);
        } else {
          count += 1;
          console.log(`📝 Task ${idx + 1} (${task.type}): +1 step, count now: ${count}`);
        }
      });
    }
    
    // If lesson has no content, add a placeholder "coming soon" step
    if (count === 2 && !lesson.content?.slides && !lesson.tasks) {
      count += 1; // Add one more step for "coming soon" message
      console.log(`⚠️ Lesson has no content - adding "coming soon" placeholder step`);
    }
    
    count += 1; // Summary
    console.log(`✅ Total steps calculated: ${count} (intro + ${lesson.content?.slides?.length || 0} slides + ${lesson.tasks?.length || 0} tasks + summary)`);
    totalStepsCount.current = count;
    return count;
  }, [lesson]);

  // Generate a single step on-demand
  const generateStep = useCallback((stepIndex: number): LessonStep | null => {
    // Check cache first
    if (stepCache.current.has(stepIndex)) {
      return stepCache.current.get(stepIndex)!;
    }

    console.log('⚡ Generating step', stepIndex + 1, 'on-demand');
    let step: LessonStep | null = null;
    let currentIndex = 0;

    // Introduction step
    if (stepIndex === currentIndex) {
      step = {
        id: 'intro',
        type: 'introduction',
        title: `Let's learn about ${lesson.title}`,
        content: lesson.content?.introduction || `Welcome to ${lesson.title}`
      };
      stepCache.current.set(stepIndex, step);
      return step;
    }
    currentIndex++;

    // Content slides
    if (lesson.content?.slides) {
      const slideIndex = stepIndex - currentIndex;
      if (slideIndex >= 0 && slideIndex < lesson.content.slides.length) {
        const slide = lesson.content.slides[slideIndex];
        step = {
          id: slide.id || `slide-${slideIndex}`,
          type: slide.type as any || 'content',
          title: slide.title || `Slide ${slideIndex + 1}`,
          content: Array.isArray(slide.content) ? slide.content.join('\n') : slide.content,
          imageUrl: slide.imageUrl,
          hint: slide.hint
        };

        // Add interactive content
        if (slide.type === 'flashcard' && (slide.flashcard || (slide.flashcardFront && slide.flashcardBack) || (slide.front && slide.back))) {
          step.type = 'flashcard';
          step.flashcard = slide.flashcard || {
            icon: slide.icon || '💡',
            question: slide.front || slide.flashcardFront!,
            answer: slide.back || slide.flashcardBack!,
            hint: slide.hint,
            // Only include imageUrl if it exists and is not a placeholder path
            imageUrl: slide.imageUrl && !slide.imageUrl.includes('/ecg-images/') ? slide.imageUrl : undefined,
            audioUrl: slide.audioUrl,
            category: 'general',
            difficulty: 'intermediate'
          };
        } else if (slide.type === 'accordion' && slide.accordionItems) {
          step.accordion = slide.accordionItems.map(item => ({
            title: item.title,
            content: item.content
          }));
        } else if (slide.type === 'tabs' && slide.tabs) {
          step.tabs = slide.tabs.map(tab => ({
            label: tab.title,
            content: tab.content
          }));
        } else if (slide.type === 'steps' && slide.steps) {
          step.steps = Array.isArray(slide.steps) && typeof slide.steps[0] === 'object'
            ? (slide.steps as any[]).map(stepItem => ({
                title: stepItem.title,
                content: stepItem.description
              }))
            : (slide.steps as string[]).map((stepText, idx) => ({
                title: `Step ${idx + 1}`,
                content: stepText
              }));
        } else if (slide.type === 'highlight' && slide.highlights) {
          step.highlights = slide.highlights.map(text => ({
            text: text,
            type: 'info' as const
          }));
        } else if (slide.type === 'quiz' && (slide as any).questions) {
          // Quiz slide with questions array = treat as mini-quiz
          step.type = 'mini-quiz';
          step.questions = (slide as any).questions;
          step.subtitle = (slide as any).subtitle;
        } else if (slide.type === 'quiz' && slide.question) {
          // Regular quiz with single question
          step.type = 'quiz';
          step.content = slide.question;
          step.options = slide.options;
          step.correctAnswer = slide.correctAnswer;
          step.explanation = slide.explanation;
        } else if (slide.type === 'mini-quiz' && (slide as any).questions) {
          step.type = 'mini-quiz';
          step.questions = (slide as any).questions;
          step.subtitle = (slide as any).subtitle;
        } else if (slide.type === 'celebration') {
          step.type = 'celebration';
          step.message = (slide as any).message;
          step.stats = (slide as any).stats;
          step.encouragement = (slide as any).encouragement;
          step.nextUnitTeaser = (slide as any).nextUnitTeaser;
        } else if (slide.type === 'fill-blank') {
          step.type = 'fill-blank';
          step.sentence = (slide as any).sentence;
          step.correctAnswers = (slide as any).correctAnswers;
          step.feedback = (slide as any).feedback;
        } else if (slide.audioUrl) {
          step.audioUrl = slide.audioUrl;
        } else if (slide.youtubeId || (slide as any).videoId) {
          // Support both youtubeId and videoId fields
          step.youtubeId = slide.youtubeId || (slide as any).videoId;
          step.videoDuration = (slide as any).endTime || (slide as any).watchTimeRequired;
          step.minimumWatchTime = (slide as any).watchTimeRequired;
          step.requireFullWatch = !(slide as any).skipAllowed;
        }

        stepCache.current.set(stepIndex, step);
        return step;
      }
      currentIndex += lesson.content.slides.length;
    }

    // Coming Soon placeholder if no content
    if (!lesson.content?.slides && !lesson.tasks && stepIndex === currentIndex) {
      step = {
        id: 'coming-soon',
        type: 'content',
        title: '🚧 Lesson Content Coming Soon',
        content: `📚 **${lesson.title}** is currently being developed!\n\n✨ This lesson will include:\n• Interactive slides and diagrams\n• Practice quizzes\n• ECG examples and interpretations\n• Clinical pearls and mnemonics\n\n🔔 Check back soon for the complete lesson content!\n\n💡 In the meantime, explore our completed lessons or practice with daily tasks.`
      };
      stepCache.current.set(stepIndex, step);
      return step;
    }
    if (!lesson.content?.slides && !lesson.tasks) {
      currentIndex += 1; // Account for the "coming soon" step
    }

    // Tasks
    if (lesson.tasks) {
      let taskOffset = stepIndex - currentIndex;
      for (const task of lesson.tasks) {
        if (task.type === 'final-assessment' && task.content && 'questions' in task.content) {
          const questions = task.content.questions || [];
          const taskSteps = questions.length + 3;
          
          if (taskOffset < taskSteps) {
            if (taskOffset === 0) {
              step = { id: `task-${task.id}`, type: 'content', title: 'Task 1: Final assessment', content: task.content.prerequisiteMessage || '' };
            } else if (taskOffset === 1) {
              step = { id: `task-audio-${task.id}`, type: 'audio', title: `🎧 Audio Lesson: ${task.type}`, content: '', audioUrl: task.audio?.mainNarration?.audioUrl };
            } else if (taskOffset === 2) {
              step = { id: `task-intro-${task.id}`, type: 'introduction', title: '🏆 Final Assessment', content: task.content.prerequisiteMessage || '' };
            } else if (taskOffset < 3 + questions.length) {
              const qIndex = taskOffset - 3;
              const q = questions[qIndex];
              // Safely parse correctAnswer to ensure it's a number
              let correctAnswerIndex: number;
              if (typeof q.correctAnswer === 'string') {
                correctAnswerIndex = parseInt(q.correctAnswer);
              } else if (typeof q.correctAnswer === 'number') {
                correctAnswerIndex = q.correctAnswer;
              } else {
                correctAnswerIndex = 0; // fallback to first option
              }
              step = {
                id: `task-q${qIndex}`,
                type: 'quiz',
                title: `Assessment Question ${qIndex + 1} of ${questions.length}`,
                content: q.question,
                options: q.options,
                correctAnswer: correctAnswerIndex,
                explanation: q.explanation,
                imageUrl: q.imageUrl
              };
            } else {
              step = { id: 'task-summary', type: 'summary', title: '🎉 Assessment Complete!', content: 'Great job!' };
            }
            stepCache.current.set(stepIndex, step!);
            return step;
          }
          taskOffset -= taskSteps;
        } else {
          // Handle regular tasks (quiz, video, flashcard, etc.)
          if (taskOffset === 0) {
            if (task.content && typeof task.content === 'object') {
              if ('question' in task.content) {
                // Regular Quiz task
                step = {
                  id: `${task.id}-quiz`,
                  type: 'quiz',
                  title: 'Quiz Challenge',
                  content: task.content.question,
                  options: task.content.options,
                  correctAnswer: typeof task.content.correctAnswer === 'string' ? 
                    parseInt(task.content.correctAnswer) : task.content.correctAnswer,
                  explanation: task.content.explanation,
                  imageUrl: task.content.imageUrl || task.images?.mainImage
                };
              } else if ('front' in task.content && 'back' in task.content) {
                // Flashcard task
                step = {
                  id: `${task.id}-flashcard`,
                  type: 'content',
                  title: task.content.front,
                  content: task.content.back,
                  imageUrl: task.images?.mainImage
                };
              } else if ('videoUrl' in task.content || task.type === 'video') {
                // Video task
                step = {
                  id: `${task.id}-video`,
                  type: 'video',
                  title: `🎥 ${task.content.videoTitle || task.content.title || 'Learning Video'}`,
                  content: task.content.videoDescription || task.content.description || 'Watch this educational video to learn more.',
                  videoUrl: task.content.videoUrl,
                  imageUrl: task.images?.mainImage,
                  hint: task.content.completionRequirement
                };
              } else {
                // Generic task content
                step = {
                  id: `${task.id}-content`,
                  type: 'content',
                  title: task.content.title || `Task: ${task.type}`,
                  content: task.content.description || 'Complete this task',
                  imageUrl: task.images?.mainImage
                };
              }
            } else {
              // Fallback for tasks without structured content
              step = {
                id: `${task.id}-task`,
                type: 'content',
                title: `Task: ${task.type}`,
                content: `Complete this ${task.type} task`,
                imageUrl: task.images?.mainImage
              };
            }
            stepCache.current.set(stepIndex, step!);
            return step;
          }
          taskOffset -= 1; // Regular tasks only take 1 step
        }
      }
    }

    // Summary
    if (stepIndex === calculateTotalSteps() - 1) {
      step = { id: 'summary', type: 'summary', title: 'Lesson Complete!', content: `Congratulations on completing ${lesson.title}!` };
      stepCache.current.set(stepIndex, step);
      return step;
    }

    return null;
  }, [lesson, calculateTotalSteps]);

  // Get current step data lazily
  const currentStepData = useMemo(() => {
    return generateStep(lessonState.currentStep);
  }, [lessonState.currentStep, generateStep]);

  // Calculate total steps for progress
  const totalSteps = useMemo(() => calculateTotalSteps(), [calculateTotalSteps]);

  // Load lesson progress on mount
  useEffect(() => {
    const loadProgress = async () => {
      if (gameState.user?.id) {
        const savedProgress = await loadLessonProgress(gameState.user.id, lesson.id);
        if (savedProgress && !savedProgress.completed) {
          setLessonState(prev => ({
            ...prev,
            currentStep: savedProgress.currentStep,
            answers: savedProgress.answers,
            hearts: Math.min(savedProgress.hearts, userHearts),
            score: savedProgress.score,
            streak: savedProgress.streak,
            mistakes: savedProgress.mistakes,
            perfectAnswers: savedProgress.perfectAnswers,
            timeSpentPerStep: savedProgress.timeSpentPerStep
          }));
        }
      }
    };
    loadProgress();
  }, [gameState.user?.id, lesson.id, userHearts]);

  // REMOVED: Obsolete heart sync - HeartManager handles real-time sync via subscription
  
  // Save lesson progress on state changes
  const saveProgressRef = useRef<() => void>();
  saveProgressRef.current = useCallback(async () => {
    if (gameState.user?.id) {
      await saveLessonProgress(
        gameState.user.id,
        lesson.id,
        'module-1', // You may want to pass moduleId as prop
        {
          currentStep: lessonState.currentStep,
          answers: lessonState.answers,
          // hearts: REMOVED - HeartManager is source of truth
          score: lessonState.score,
          streak: lessonState.streak,
          mistakes: lessonState.mistakes,
          perfectAnswers: lessonState.perfectAnswers,
          timeSpentPerStep: lessonState.timeSpentPerStep
        }
      );
    }
  }, [gameState.user?.id, lesson.id, lessonState]);

  useEffect(() => {
    if (saveProgressRef.current) {
      saveProgressRef.current();
    }
  }, [lessonState]);

  // Handle touch events for swipe navigation
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    setTouchStart({ x: touch.clientX, y: touch.clientY });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStart) return;
    const touch = e.touches[0];
    setTouchEnd({ x: touch.clientX, y: touch.clientY });
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const deltaX = touchStart.x - touchEnd.x;
    const deltaY = Math.abs(touchStart.y - touchEnd.y);
    
    // Only trigger swipe if horizontal movement is greater than vertical
    if (deltaY < 100) {
      if (deltaX > swipeThreshold) {
        // Swipe left - next step
        if (lessonState.currentStep < totalSteps - 1 && (!showResult || currentStepData.type !== 'quiz')) {
          handleContinue();
        }
      } else if (deltaX < -swipeThreshold) {
        // Swipe right - previous step
        if (lessonState.currentStep > 0 && !showResult) {
          handlePreviousStep();
        }
      }
    }
    
    setTouchStart(null);
    setTouchEnd(null);
  };

  const handleAnswerSelect = (answerIndex: number) => {
    playClickSound();
    setSelectedAnswer(answerIndex);
  };

  const handleSubmitAnswer = () => {
    if (selectedAnswer === null || !currentStepData) return;

    const stepTime = Date.now() - lessonState.stepStartTime;
    const correct = selectedAnswer === currentStepData.correctAnswer;
    setIsCorrect(correct);
    setShowResult(true);

    setLessonState(prev => {
      const newState = { ...prev };
      newState.answers[currentStepData.id] = selectedAnswer;
      newState.timeSpentPerStep[currentStepData.id] = stepTime;

      if (correct) {
        playCorrectSound();
        newState.score += 10;
        newState.streak += 1;
        newState.correctAnswers += 1;
        
        // Add XP for correct answers
        const questionXP = 5; // Base XP per correct answer
        newState.earnedXP += questionXP;
        
        // Track quiz completion for daily tasks
        if (gameState.user?.id) {
          (async () => {
            try {
              const { updateTaskProgress } = await import('../services/daily-tasks.service');
              await updateTaskProgress({
                userId: gameState.user.id,
                type: 'quiz_completed',
                context: {
                  mode: 'lesson-quiz', // Important: marks this as a lesson quiz
                  lessonId: lesson.id,
                  moduleId: lesson.moduleId,
                  score: 100 // Individual question scored correctly
                },
                timestamp: new Date().toISOString()
              });
              console.log('✅ Daily task updated for lesson quiz question');
            } catch (error) {
              console.error('❌ Failed to update daily task for quiz:', error);
            }
          })();
        }
        
        // Fast answer bonus
        if (stepTime < 5000) {
          newState.score += 5;
          newState.perfectAnswers += 1;
          newState.earnedXP += 3; // Bonus XP for fast answers
          setTimeout(() => setShowCelebration('perfect'), 500);
        } else if (newState.streak >= 5) {
          newState.earnedXP += 2; // Streak bonus XP
          setTimeout(() => setShowCelebration('streak'), 500);
        } else {
          setTimeout(() => setShowCelebration('correct'), 500);
        }
        
        // Show correct popup
        setQuizResultType('correct');
        setShowQuizResultPopup(true);
      } else {
        playErrorSound();
        newState.mistakes += 1;
        newState.streak = 0;
        
        // Use HeartManager to lose heart (single source of truth)
        (async () => {
          try {
            const { heartManager } = await import('@/services/heartManager');
            await heartManager.loseHeart(gameState.user?.id || '', gameState.isGuestUser);
            console.log('💔 Heart lost via HeartManager');
          } catch (error) {
            console.error('❌ Failed to lose heart:', error);
          }
        })();
        
        onHeartLost(); // Legacy callback
        
        // Show incorrect popup
        setQuizResultType('incorrect');
        setShowQuizResultPopup(true);
        
        setTimeout(() => setShowCelebration('heart-lost'), 500);
      }

      return newState;
    });
  };

  const handleContinue = () => {
    console.log('🔄 handleContinue called');
    console.log('📊 Current step:', lessonState.currentStep, '/', totalSteps - 1);
    console.log('💖 Current hearts:', currentHearts);
    
    // 🔒 STRICT HEART CHECK: Block progression if hearts = 0 (HeartManager source)
    if (currentHearts === 0) {
      console.log('❌ BLOCKED: Cannot continue - no hearts remaining');
      playErrorSound();
      setShowLowHeartsModal(true);
      return;
    }
    
    setShowResult(false);
    setSelectedAnswer(null);
    setShowCelebration(null);
    
    if (lessonState.currentStep < totalSteps - 1) {
      console.log('➡️ Moving to next step');
      setLessonState(prev => ({
        ...prev,
        currentStep: prev.currentStep + 1,
        stepStartTime: Date.now()
      }));
    } else {
      console.log('🏁 Lesson complete! Showing completion popup');
      // Lesson complete - show completion immediately
      const timeSpent = Math.round((Date.now() - lessonState.startTime) / 1000);
      const finalScore = Math.max(0, lessonState.score - (lessonState.mistakes * 5));
      
      console.log('📈 Final score:', finalScore, 'Time:', timeSpent);
      
      // Show lesson completion popup directly
      setShowCompletionPopup(true);
    }
  };

  const handlePreviousStep = () => {
    if (lessonState.currentStep > 0) {
      setShowResult(false);
      setSelectedAnswer(null);
      setLessonState(prev => ({
        ...prev,
        currentStep: prev.currentStep - 1,
        stepStartTime: Date.now()
      }));
      playClickSound();
    }
  };

  const handleNextStep = () => {
    console.log('⏭️ handleNextStep called');
    console.log('📊 Current step:', lessonState.currentStep, '/', totalSteps - 1);
    console.log('🎯 Current step type:', currentStepData?.type);
    console.log('💖 Current hearts:', currentHearts);
    
    // 🔒 STRICT HEART CHECK: Block progression if hearts = 0 (HeartManager source)
    if (currentHearts === 0) {
      console.log('❌ BLOCKED: Cannot proceed - no hearts remaining');
      playErrorSound();
      setShowLowHeartsModal(true);
      return;
    }
    
    // If we're showing a quiz result, clear it and continue to next step
    if (showResult) {
      console.log('📋 Clearing quiz result and continuing');
      handleContinue();
      return;
    }
    
    // Audio enforcement: OPTIONAL - allow skipping audio
    if (currentStepData.type === 'audio' && !audioCompleted) {
      console.log('🔊 Audio slide - user can listen or proceed');
      // Allow proceeding without completing audio - just visual feedback
    }
    
    // Video enforcement: OPTIONAL - allow skipping video  
    if ((currentStepData.type === 'video' || currentStepData.type === 'youtube') && !videoCompleted) {
      console.log('🎬 Video/YouTube slide - user can watch or proceed');
      // Allow proceeding without completing video - just visual feedback
    }
    
    // 🔒 CRITICAL: If it's a quiz but no answer selected, BLOCK and show feedback
    if (currentStepData.type === 'quiz' && selectedAnswer === null && !showResult) {
      console.log('❌ BLOCKED: Quiz step requires an answer');
      playErrorSound();
      toast({
        title: "⚠️ Answer Required",
        description: "Please select an answer before continuing.",
        variant: "destructive",
        duration: 2000,
      });
      // Trigger shake animation on options container
      const optionsContainer = document.querySelector('[data-quiz-options]');
      if (optionsContainer) {
        optionsContainer.classList.add('animate-shake');
        setTimeout(() => optionsContainer.classList.remove('animate-shake'), 500);
      }
      return;
    }
    
    // 🔒 CRITICAL: For mini-quiz and fill-blank, same enforcement
    if ((currentStepData.type === 'mini-quiz' || currentStepData.type === 'fill-blank') && selectedAnswer === null && !showResult) {
      console.log('❌ BLOCKED: Interactive quiz requires completion');
      playErrorSound();
      toast({
        title: "⚠️ Complete the Quiz",
        description: "Please answer the question before continuing.",
        variant: "destructive",
        duration: 2000,
      });
      return;
    }
    
    // If it's a quiz with selected answer, submit it
    if (currentStepData.type === 'quiz' && selectedAnswer !== null && !showResult) {
      console.log('📝 Submitting quiz answer');
      handleSubmitAnswer();
      return;
    }
    
    // For non-quiz steps, proceed normally
    if (lessonState.currentStep < totalSteps - 1) {
      console.log('➡️ Moving to next step');
      setShowResult(false);
      setSelectedAnswer(null);
      // Reset audio/video completion for next step
      setAudioCompleted(false);
      setVideoCompleted(false);
      setLessonState(prev => ({
        ...prev,
        currentStep: prev.currentStep + 1,
        stepStartTime: Date.now()
      }));
      playClickSound();
    } else {
      console.log('🏁 Last step reached - showing completion popup');
      // Last step - show completion popup instead of just calling handleContinue
      // This ensures user sees their results before returning
      setShowCompletionPopup(true);
      playCorrectSound(); // Play correct sound for lesson completion
    }
  };

  const handleCompletionContinue = async () => {
    const timeSpent = Math.round((Date.now() - lessonState.startTime) / 1000);
    const finalScore = Math.max(0, lessonState.score - (lessonState.mistakes * 5));
    
    // Mark lesson as completed
    if (gameState.user?.id) {
      try {
        console.log('🎯 Completing lesson with score:', finalScore, 'time:', timeSpent);
        
        // Use consolidated progress service for comprehensive Firebase updates
        await handleLessonCompletion({
          userId: gameState.user.id,
          moduleId: 'module-1', // You may want to pass this as a prop
          lessonId: lesson.id,
          score: finalScore,
          timeSpent: timeSpent,
          perfect: lessonState.mistakes === 0 && finalScore >= 95
        });
        
        // Also update the old lesson progress service for backward compatibility
        await completeLessonProgress(gameState.user.id, lesson.id, 'module-1', finalScore, timeSpent);
        
        console.log('✅ Lesson completion saved to Firebase with XP and rewards!');
        
        // Trigger reward popups for completion (rewards: 25 XP + 100 gems on first completion)
        const { useRewardStore } = await import('@/stores/rewardStore');
        useRewardStore.getState().addReward('gems', 100, 'lesson-completion', gameState.user.gems);
        console.log('💎 Reward popups triggered: +25 XP, +100 gems');
      } catch (error) {
        console.error('❌ Failed to save lesson completion:', error);
      }
    }
    
    // Track lesson completion for daily tasks
    if (gameState.user?.id) {
      try {
        const { updateTaskProgress } = await import('../services/daily-tasks.service');
        await updateTaskProgress({
          userId: gameState.user.id,
          type: 'lesson_completed',
          context: {
            lessonId: lesson.id,
            moduleId: lesson.moduleId,
            score: finalScore
          },
          timestamp: new Date().toISOString()
        });
        console.log('✅ Daily task updated for lesson completion');
      } catch (error) {
        console.error('❌ Failed to update daily task for lesson:', error);
      }
    }
    
    // Show interstitial ad after lesson completion (max 2 ads per lesson)
    try {
      const lessonAdKey = `lesson_ads_shown_${lesson.id}`;
      const adsShown = parseInt(localStorage.getItem(lessonAdKey) || '0', 10);
      
      if (adsShown < 2) {
        console.log(`📺 Showing lesson completion ad (${adsShown + 1}/2 for lesson ${lesson.id})`);
        try {
          const adShown = await showAdAfterLesson();
          
          if (adShown) {
            // Increment counter only if ad was shown successfully
            localStorage.setItem(lessonAdKey, String(adsShown + 1));
            console.log(`✅ Lesson ad shown successfully. Total ads for this lesson: ${adsShown + 1}/2`);
          }
        } catch (error) {
          console.error('❌ Lesson ad display error:', error);
          // Continue with completion even if ad fails
        }
      } else {
        console.log(`⏭️ Max ads reached for lesson ${lesson.id} (2/2 shown). Skipping ad.`);
      }
    } catch (error) {
      console.error('❌ Failed to show lesson ad:', error);
    }
    
    setShowCompletionPopup(false);
    onComplete(finalScore, timeSpent);
  };

  const handleExit = () => {
    console.log('🔙 Exit button clicked in lesson - Direct exit without confirmation');
    console.log('✅ Calling onExit directly');
    onExit();
  };

  const handleImageZoom = (imageSrc: string) => {
    setZoomedImageSrc(imageSrc);
    setShowImageZoom(true);
  };

  const toggleVideo = () => {
    if (videoRef.current) {
      if (videoPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setVideoPlaying(!videoPlaying);
    }
  };

  if (!currentStepData) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading lesson...</p>
        </div>
      </div>
    );
  }

  // 🌐 Web-Only Lesson Screen
  if (lesson.isWebOnly && lesson.webUrl) {
    return (
      <div className={`${isFullScreen ? 'fixed inset-0 z-50' : 'min-h-screen'} flex flex-col bg-gradient-to-br from-blue-50 to-indigo-100`}>
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={onExit}
            className="text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="w-5 h-5 mr-1" />
            Back
          </Button>
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            <Globe className="w-3 h-3 mr-1" />
            Web Only
          </Badge>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex items-center justify-center p-6">
          <Card className="max-w-lg w-full shadow-xl border-0 bg-white">
            <CardContent className="p-8 text-center">
              {/* Icon */}
              <div className="mb-6">
                <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                  <Globe className="w-10 h-10 text-white" />
                </div>
              </div>

              {/* Title */}
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                {lesson.title}
              </h2>

              {/* Description */}
              <p className="text-gray-600 mb-6">
                This lesson is optimized for our web platform with enhanced interactive features.
              </p>

              {/* Features */}
              <div className="mb-8 space-y-3">
                <div className="flex items-start text-left">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Full interactive ECG simulations</span>
                </div>
                <div className="flex items-start text-left">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Advanced multimedia content</span>
                </div>
                <div className="flex items-start text-left">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Synced progress across devices</span>
                </div>
              </div>

              {/* Open Button */}
              <Button
                onClick={async () => {
                  try {
                    await Browser.open({ url: lesson.webUrl! });
                  } catch (error) {
                    console.error('Error opening web lesson:', error);
                  }
                }}
                className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white py-6 text-lg font-semibold shadow-lg"
              >
                <ExternalLink className="w-5 h-5 mr-2" />
                Open on Web
              </Button>

              {/* URL Display */}
              <p className="text-xs text-gray-500 mt-4">
                {lesson.webUrl}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`${isFullScreen ? 'fixed inset-0 z-50' : 'min-h-screen'} flex flex-col bg-gradient-to-br from-blue-50 to-indigo-100`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Sticky Progress Bar */}
      <div className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm shadow-sm border-b border-gray-200 py-0.25 px-2 md:py-0.5 md:px-3">
        <div className="flex items-center justify-between max-w-4xl mx-auto gap-1.5 md:gap-2">
          <button
            onClick={handleExit}
            className="p-0.5 md:p-1 rounded-full hover:bg-gray-100 transition-all"
            aria-label="Exit lesson"
          >
            <X className="w-3.5 h-3.5 md:w-4 md:h-4 text-gray-700" />
          </button>

          <div className="flex-1">
            <div className="relative">
              <div className="h-1 md:h-1 bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${((lessonState.currentStep + 1) / totalSteps) * 100}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />
              </div>
              <div className="absolute -top-5 left-0 right-0 flex items-center justify-between text-[10px] md:text-xs font-semibold text-gray-600">
                <span>Step {lessonState.currentStep + 1} of {totalSteps}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 md:gap-1.5">
            <Heart className="w-4 h-4 md:w-4.5 md:h-4.5 text-red-500" fill="currentColor" />
            <span className="text-sm md:text-base font-bold text-gray-800">{currentHearts}</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-0 py-2 overflow-hidden">
        <div className="w-full h-full flex items-center">
          <AnimatePresence mode="wait">
            {!showResult ? (
              <motion.div
                key={`step-${lessonState.currentStep}`}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="w-full"
              >
                <Card className={`shadow-xl border-0 ${isFullScreen ? 'bg-white/95 backdrop-blur-sm' : 'bg-white'} ${isFullScreen ? 'h-[90vh]' : 'min-h-[85vh]'} flex flex-col w-full max-w-none`}>
                  <CardContent className="p-0 flex-1 flex flex-col overflow-y-auto scrollbar-hide px-2 sm:px-3 py-2 pb-16">
                    {/* Step Type Badge */}
                    <div className="flex items-center justify-center mb-2">
                        <Badge 
                          variant="outline" 
                          className={`px-2 py-0.5 text-xs ${
                            currentStepData.type === 'introduction' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            currentStepData.type === 'content' ? 'bg-green-50 text-green-700 border-green-200' :
                            currentStepData.type === 'quiz' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                            currentStepData.type === 'audio' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                            currentStepData.type === 'video' ? 'bg-red-50 text-red-700 border-red-200' :
                            currentStepData.type === 'flashcard' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                            currentStepData.type === 'accordion' ? 'bg-teal-50 text-teal-700 border-teal-200' :
                            currentStepData.type === 'tabs' ? 'bg-cyan-50 text-cyan-700 border-cyan-200' :
                            currentStepData.type === 'steps' ? 'bg-violet-50 text-violet-700 border-violet-200' :
                            currentStepData.type === 'highlight' ? 'bg-pink-50 text-pink-700 border-pink-200' :
                            currentStepData.type === 'mini-quiz' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                            currentStepData.type === 'celebration' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                            currentStepData.type === 'fill-blank' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                            'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {currentStepData.type === 'introduction' && <Brain className="w-3 h-3 mr-1" />}
                          {currentStepData.type === 'content' && <Zap className="w-3 h-3 mr-1" />}
                          {currentStepData.type === 'quiz' && <Target className="w-3 h-3 mr-1" />}
                          {currentStepData.type === 'audio' && <Music className="w-3 h-3 mr-1" />}
                          {currentStepData.type === 'video' && <Play className="w-3 h-3 mr-1" />}
                          {currentStepData.type === 'summary' && <Star className="w-3 h-3 mr-1" />}
                          {currentStepData.type === 'flashcard' && <Star className="w-3 h-3 mr-1" />}
                          {currentStepData.type === 'accordion' && <ChevronRight className="w-3 h-3 mr-1" />}
                          {currentStepData.type === 'tabs' && <CheckCircle className="w-3 h-3 mr-1" />}
                          {currentStepData.type === 'steps' && <Trophy className="w-3 h-3 mr-1" />}
                          {currentStepData.type === 'highlight' && <Sparkles className="w-3 h-3 mr-1" />}
                          {currentStepData.type === 'mini-quiz' && <Target className="w-3 h-3 mr-1" />}
                          {currentStepData.type === 'celebration' && <Trophy className="w-3 h-3 mr-1" />}
                          {currentStepData.type === 'fill-blank' && <Edit className="w-3 h-3 mr-1" />}
                          {currentStepData.type.charAt(0).toUpperCase() + currentStepData.type.slice(1)}
                        </Badge>
                      </div>

                      {/* Title - Hide for video/youtube, reduced size */}
                      {currentStepData.type !== 'video' && currentStepData.type !== 'youtube' && (
                        <motion.h2 
                          className="text-base font-bold text-center text-gray-900 mb-1"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 }}
                        >
                          {currentStepData.title}
                        </motion.h2>
                      )}

                      {/* Welcome Mascot for Introduction */}
                      {currentStepData.type === 'introduction' && (
                        <div className="mb-4">
                          <MascotBubble
                            message={`Welcome to ${lesson.title}! Let's learn something amazing together! 🎉`}
                            type={lessonState.currentStep === 0 ? 'teaching' : 'happy'}
                            imageUrl={currentStepData.imageUrl}
                            onImageZoom={() => currentStepData.imageUrl && handleImageZoom(currentStepData.imageUrl)}
                          />
                        </div>
                      )}

                      {/* All Content in Scrollable Area */}
                      <motion.div 
                        className="flex flex-col"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                      >
                      {/* Text Content with Mascot Bubble (includes image) */}
                      {currentStepData.type !== 'quiz' && currentStepData.type !== 'flashcard' && currentStepData.type !== 'audio' && currentStepData.type !== 'video' && currentStepData.type !== 'youtube' && currentStepData.type !== 'introduction' && currentStepData.type !== 'mini-quiz' && currentStepData.type !== 'celebration' && currentStepData.type !== 'fill-blank' && (
                        <>
                          {/* Mascot with message and image */}
                          <div className="mb-4">
                            <MascotBubble
                              message={currentStepData.content || currentStepData.hint || 'Let\'s learn this concept!'}
                              type={['thinking', 'teaching', 'happy'][lessonState.currentStep % 3] as any}
                              imageUrl={currentStepData.imageUrl}
                              onImageZoom={() => currentStepData.imageUrl && handleImageZoom(currentStepData.imageUrl)}
                            />
                          </div>
                        </>
                      )}

                      {/* Audio Content */}
                      {currentStepData.type === 'audio' && currentStepData.audioUrl && (
                        <motion.div 
                          className="mb-6"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.3 }}
                        >
                          <EnhancedAudioPlayer
                            audio={{
                              url: currentStepData.audioUrl,
                              title: currentStepData.title || 'Audio Lesson',
                              transcript: currentStepData.content
                            }}
                            onComplete={async () => {
                              setAudioCompleted(true);
                              // Track audio completion for daily tasks (counts as video)
                              if (gameState.user?.id) {
                                try {
                                  const { updateTaskProgress } = await import('../services/daily-tasks.service');
                                  await updateTaskProgress({
                                    userId: gameState.user.id,
                                    type: 'video_watched',
                                    context: {
                                      lessonId: lesson.id,
                                      moduleId: lesson.moduleId
                                    },
                                    timestamp: new Date().toISOString()
                                  });
                                  console.log('✅ Daily task updated for audio completion');
                                } catch (error) {
                                  console.error('❌ Failed to update daily task for audio:', error);
                                }
                              }
                            }}
                            showTranscript={true}
                          />
                        </motion.div>
                      )}

                      {/* Video Content */}
                      {currentStepData.type === 'video' && currentStepData.videoUrl && (
                        <>
                          {/* Mascot bubble for video */}
                          <div className="mb-4">
                            <MascotBubble
                              message="Watch this video carefully! It contains important information for your learning! 🎥📚"
                              type="teaching"
                            />
                          </div>
                          <motion.div 
                            className="mb-6 bg-gradient-to-br from-red-50 to-pink-100 p-6 rounded-xl border border-red-200"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3 }}
                          >
                            <video 
                            ref={videoRef}
                            controls 
                            className="w-full rounded-lg"
                            preload="metadata"
                            style={{ maxHeight: isFullScreen ? '50vh' : '300px' }}
                            onPlay={() => setVideoPlaying(true)}
                            onPause={() => setVideoPlaying(false)}
                            onEnded={() => {
                              setVideoPlaying(false);
                              setVideoCompleted(true);
                            }}
                          >
                            <source src={currentStepData.videoUrl} type="video/mp4" />
                            Your browser does not support the video element.
                          </video>
                          <p className="text-sm text-red-600 text-center mt-3">
                            📱 Tap to play video • Use fullscreen for better viewing
                          </p>
                          {!videoCompleted && (
                            <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                              <p className="text-sm text-yellow-800 text-center font-medium">
                                ⏸️ Watch the complete video to continue to the next slide
                              </p>
                            </div>
                          )}
                        </motion.div>
                        </>
                      )}

                      {/* YouTube Content - NEW Duolingo-style */}
                      {currentStepData.type === 'youtube' && currentStepData.youtubeId && (
                        <>
                          {/* Mascot bubble for video */}
                          <div className="mb-4">
                            <MascotBubble
                              message="Watch this video carefully! It contains important information for your learning! 🎥📚"
                              type="teaching"
                            />
                          </div>
                          <YouTubePlayerCard
                          videoId={currentStepData.youtubeId}
                          title={currentStepData.title || 'Educational Video'}
                          description={currentStepData.content}
                          videoDuration={currentStepData.videoDuration}
                          minimumWatchTime={currentStepData.minimumWatchTime}
                          requireFullWatch={currentStepData.requireFullWatch}
                          onComplete={async () => {
                            setVideoCompleted(true);
                            playClickSound();
                            // Track video watched for daily tasks
                            if (gameState.user?.id) {
                              try {
                                const { updateTaskProgress } = await import('../services/daily-tasks.service');
                                await updateTaskProgress({
                                  userId: gameState.user.id,
                                  type: 'video_watched',
                                  context: {
                                    lessonId: lesson.id,
                                    moduleId: lesson.moduleId
                                  },
                                  timestamp: new Date().toISOString()
                                });
                                console.log('✅ Daily task updated for video watched');
                              } catch (error) {
                                console.error('❌ Failed to update daily task for video:', error);
                              }
                            }
                          }}
                        />
                        </>
                      )}

                      {/* Quiz Options - NEW Duolingo-style */}
                      {currentStepData.type === 'quiz' && currentStepData.options && (
                        <>
                          {console.log('Quiz Data:', { title: currentStepData.title, content: currentStepData.content, question: currentStepData.content || currentStepData.title })}
                          <QuizOptions
                            question={currentStepData.content || currentStepData.title || ''}
                            options={currentStepData.options}
                            correctIndex={currentStepData.correctAnswer || 0}
                          explanation={currentStepData.explanation}
                          imageUrl={currentStepData.imageUrl}
                          hint={currentStepData.hint}
                          onImageZoom={() => currentStepData.imageUrl && handleImageZoom(currentStepData.imageUrl)}
                          onAnswer={(isCorrect, selectedIndex) => {
                            handleAnswerSelect(selectedIndex);
                            setTimeout(() => {
                              handleSubmitAnswer();
                            }, 100);
                          }}
                          onContinue={handleContinue}
                        />
                        </>
                      )}

                      {/* Flashcard Content - NEW Duolingo-style */}
                      {currentStepData.type === 'flashcard' && currentStepData.flashcard && (
                        <>
                          <NewFlippableFlashcard
                            flashcard={{
                              ...currentStepData.flashcard,
                              category: (currentStepData.flashcard.category as any) || 'concept',
                              difficulty: (currentStepData.flashcard.difficulty as any) || 'beginner'
                            }}
                            onFlip={async () => {
                              playClickSound();
                              // Track flashcard review for daily tasks
                              if (gameState.user?.id) {
                                try {
                                  const { updateTaskProgress } = await import('../services/daily-tasks.service');
                                  await updateTaskProgress({
                                    userId: gameState.user.id,
                                    type: 'flashcard_reviewed',
                                    context: {
                                      lessonId: lesson.id,
                                      moduleId: lesson.moduleId
                                    },
                                    timestamp: new Date().toISOString()
                                  });
                                  console.log('✅ Daily task updated for flashcard review');
                                } catch (error) {
                                  console.error('❌ Failed to update daily task for flashcard:', error);
                                }
                              }
                            }}
                            onContinue={handleContinue}
                            showContinue={true}
                          />
                        </>
                      )}

                      {/* Accordion Content - Duolingo Style */}
                      {currentStepData.type === 'accordion' && currentStepData.accordion && (
                        <motion.div 
                          className="mb-6 space-y-3"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 }}
                        >
                          {currentStepData.accordion.map((item, index) => (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.1 * index }}
                              whileHover={{ scale: 1.01, translateY: -2 }}
                              className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all"
                            >
                              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-4 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white font-bold text-sm">
                                  {index + 1}
                                </div>
                                <h4 className="font-bold text-white text-base md:text-lg flex-1">
                                  {item.title}
                                </h4>
                              </div>
                              <div className="p-4 text-gray-700 text-sm md:text-base leading-relaxed">
                                {item.content}
                              </div>
                            </motion.div>
                          ))}
                        </motion.div>
                      )}

                      {/* Tabs Content - Duolingo Style */}
                      {currentStepData.type === 'tabs' && currentStepData.tabs && (
                        <motion.div 
                          className="mb-6 space-y-3"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 }}
                        >
                          {currentStepData.tabs.map((tab, index) => (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: 0.1 * index }}
                              whileHover={{ scale: 1.01 }}
                              className="bg-white rounded-2xl shadow-lg border-2 border-blue-200 overflow-hidden hover:shadow-xl transition-all"
                            >
                              <div className="bg-gradient-to-r from-blue-500 to-cyan-500 p-3 flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center">
                                  <span className="text-white text-xs font-bold">•</span>
                                </div>
                                <h4 className="font-bold text-white text-sm md:text-base">
                                  {tab.label}
                                </h4>
                              </div>
                              <div className="p-4 text-gray-700 text-sm md:text-base leading-relaxed bg-gradient-to-br from-blue-50/50 to-cyan-50/50">
                                {tab.content}
                              </div>
                            </motion.div>
                          ))}
                        </motion.div>
                      )}

                      {/* Steps Content - Duolingo Style */}
                      {currentStepData.type === 'steps' && currentStepData.steps && (
                        <motion.div 
                          className="mb-6"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 }}
                        >
                          <div className="space-y-3">
                            {currentStepData.steps.map((step, index) => (
                              <motion.div
                                key={index}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 * index }}
                                whileHover={{ x: 4 }}
                                className="flex items-start gap-3 p-4 bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl shadow-md hover:shadow-lg transition-all"
                              >
                                <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full flex items-center justify-center text-sm font-bold shadow-md">
                                  {index + 1}
                                </div>
                                <div className="flex-1">
                                  <h4 className="font-bold text-purple-800 mb-1.5 text-sm md:text-base">{step.title}</h4>
                                  <p className="text-gray-700 text-xs md:text-sm leading-relaxed">{step.content}</p>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        </motion.div>
                      )}

                      {/* Highlights Content - Duolingo Style */}
                      {currentStepData.type === 'highlight' && currentStepData.highlights && (
                        <motion.div 
                          className="mb-6 space-y-3"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 }}
                        >
                          {currentStepData.highlights.map((highlight, index) => (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.1 * index }}
                              whileHover={{ scale: 1.02, x: 4 }}
                              className={`p-4 rounded-xl border-2 shadow-md hover:shadow-lg transition-all font-medium text-sm md:text-base ${
                                highlight.type === 'info' ? 'bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-300 text-blue-800' :
                                highlight.type === 'warning' ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-300 text-yellow-900' :
                                highlight.type === 'success' ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-300 text-green-800' :
                                highlight.type === 'error' ? 'bg-gradient-to-r from-red-50 to-pink-50 border-red-300 text-red-800' :
                                'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-300 text-gray-800'
                              }`}
                            >
                              {highlight.text}
                            </motion.div>
                          ))}
                        </motion.div>
                      )}

                      {/* Mini-Quiz Content */}
                      {currentStepData.type === 'mini-quiz' && currentStepData.questions && (
                        <MiniQuizSlide
                          id={currentStepData.id}
                          title={currentStepData.title}
                          subtitle={currentStepData.subtitle}
                          questions={currentStepData.questions}
                          onHeartLost={onHeartLost}
                          onComplete={(correctCount, totalQuestions, xpEarned) => {
                            // XP already tracked in lesson progress
                            // Auto-advance after short delay
                            setTimeout(() => {
                              handleContinue();
                            }, 1000);
                          }}
                        />
                      )}

                      {/* Celebration Content */}
                      {currentStepData.type === 'celebration' && (
                        <CelebrationSlide
                          title={currentStepData.title || '🎉 Complete!'}
                          message={currentStepData.message || 'Great job!'}
                          stats={currentStepData.stats || { questionsAnswered: 0, xpEarned: 0 }}
                          encouragement={currentStepData.encouragement || ['Keep going!']}
                          nextUnitTeaser={currentStepData.nextUnitTeaser}
                          isLessonComplete={currentStepData.id === 'lesson-complete'}
                          onContinue={() => {
                            playClickSound();
                            if (currentStepData.id === 'lesson-complete') {
                              // Trigger lesson completion popup
                              setShowCompletionPopup(true);
                            } else {
                              handleContinue();
                            }
                          }}
                        />
                      )}

                      {/* Fill-in-the-Blank Content */}
                      {currentStepData.type === 'fill-blank' && (
                        <FillBlankSlide
                          id={currentStepData.id}
                          title={currentStepData.title || 'Fill in the Blanks'}
                          sentence={currentStepData.sentence || ''}
                          correctAnswers={currentStepData.correctAnswers || []}
                          hint={currentStepData.hint}
                          feedback={currentStepData.feedback || 'Good job!'}
                          onComplete={(isCorrect) => {
                            // Advance to next slide when user clicks continue
                            handleContinue();
                          }}
                        />
                      )}
                      </motion.div>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              /* Result Card */
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="w-full"
              >
                <Card className={`shadow-xl border-0 ${isCorrect ? 'bg-green-50' : 'bg-red-50'} ${isFullScreen ? 'h-[70vh]' : 'min-h-[60vh]'} flex flex-col`}>
                  <CardContent className="p-8 text-center flex-1 flex flex-col justify-center">
                    <motion.div 
                      className={`w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center ${
                        isCorrect ? 'bg-green-500' : 'bg-red-500'
                      }`}
                      animate={{ 
                        rotate: isCorrect ? [0, 10, -10, 0] : [0, -10, 10, 0],
                        scale: [1, 1.1, 1]
                      }}
                      transition={{ duration: 0.5 }}
                    >
                      {isCorrect ? (
                        <CheckCircle className="w-10 h-10 text-white" />
                      ) : (
                        <X className="w-10 h-10 text-white" />
                      )}
                    </motion.div>

                    <motion.h2 
                      className={`text-4xl font-extrabold mb-4 ${
                        isCorrect ? 'text-green-700' : 'text-red-700'
                      }`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      {isCorrect ? '🎉 Correct!' : '😔 Oops!'}
                    </motion.h2>

                    {isCorrect && (
                      <motion.div 
                        className="flex items-center justify-center gap-2 mb-4"
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3, type: "spring" }}
                      >
                        <Zap className="w-6 h-6 text-yellow-500" />
                        <span className="font-bold text-lg text-yellow-600 bg-yellow-100 px-3 py-1 rounded-full">+10 XP</span>
                      </motion.div>
                    )}

                    <motion.p 
                      className={`text-base mb-8 font-semibold ${
                        isCorrect ? 'text-green-600' : 'text-red-600'
                      }`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      {currentStepData.explanation}
                    </motion.p>

                    {/* Result content ends here - navigation handled by bottom arrows */}
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Image Zoom Modal */}
      <ImageZoomModal
        imageUrl={zoomedImageSrc}
        isOpen={showImageZoom}
        onClose={() => setShowImageZoom(false)}
      />

      {/* Bottom Navigation */}
      {!showCompletionPopup && (
        <BottomNavigation
          currentStep={lessonState.currentStep}
          totalSteps={totalSteps}
          onPrevious={handlePreviousStep}
          onNext={handleNextStep}
          canGoBack={lessonState.currentStep > 0 && !showResult}
          canGoForward={
            showResult 
              ? true // Always allow going forward when showing quiz results
              : currentStepData.type === 'audio' 
                ? true // Always allow proceeding from audio slides
                : (currentStepData.type === 'video' || currentStepData.type === 'youtube')
                  ? true // Always allow proceeding from video slides
                  : currentStepData.type !== 'quiz' || selectedAnswer !== null
          }
          isFullScreen={isFullScreen}
          showResult={showResult}
          isQuizStep={currentStepData.type === 'quiz'}
        />
      )}

      {/* Celebration Animation */}
      <AnimatePresence>
        {showCelebration && (
          <CelebrationAnimation
            type={showCelebration}
            onComplete={() => {
              setShowCelebration(null);
              // Remove auto-advance - let user manually continue when ready
              // User must manually click Continue button to proceed
            }}
            isFullScreen={isFullScreen}
          />
        )}
      </AnimatePresence>

      {/* Lesson Completion Popup */}
      {showCompletionPopup && (
        <LessonCompletion
          lessonTitle={lesson.title || "ECG Lesson"}
          score={Math.max(0, lessonState.score - (lessonState.mistakes * 5))}
          totalXP={25}
          totalGems={5}
          timeSpent={Math.round((Date.now() - lessonState.startTime) / 1000)}
          tasksCompleted={lessonState.correctAnswers}
          totalTasks={lessonState.totalQuestions}
          onContinue={handleCompletionContinue}
          showAnimation={true}
          streak={gameState.user?.streakCount || 0}
        />
      )}

      {/* Quiz Result Popup */}
      <AnimatePresence>
        {showQuizResultPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setShowQuizResultPopup(false)}
          >
            <motion.div
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={() => setShowQuizResultPopup(false)}
                className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 hover:bg-gray-300 transition-colors"
              >
                <X className="w-5 h-5 text-gray-700" />
              </button>

              {quizResultType === 'correct' ? (
                // Correct Answer Popup
                <div className="p-8 text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                    className="mb-6"
                  >
                    <img
                      src="/images/mascots/heart-mascot-celebrating.png"
                      alt="Celebrating heart mascot"
                      className="w-32 h-32 mx-auto object-contain"
                    />
                  </motion.div>
                  
                  <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-3xl font-bold text-green-600 mb-3"
                  >
                    🎉 Perfect!
                  </motion.h2>
                  
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-gray-700 text-lg mb-6"
                  >
                    Great job! You got it right!
                  </motion.p>

                  {/* Confetti Effect */}
                  <Confetti
                    width={400}
                    height={400}
                    recycle={false}
                    numberOfPieces={200}
                    gravity={0.3}
                  />

                  <motion.button
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    onClick={() => setShowQuizResultPopup(false)}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold text-lg py-4 rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all"
                  >
                    Continue Learning
                  </motion.button>
                </div>
              ) : (
                // Incorrect Answer Popup
                <div className="p-8 text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                    className="mb-6"
                  >
                    <img
                      src="/images/mascots/heart-mascot-thinking.png"
                      alt="Sad mascot"
                      className="w-32 h-32 mx-auto object-contain"
                    />
                  </motion.div>
                  
                  <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-3xl font-bold text-red-600 mb-3"
                  >
                    😔 Not quite right
                  </motion.h2>
                  
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="flex items-center justify-center gap-2 mb-4"
                  >
                    <Heart className="w-8 h-8 text-red-500 fill-red-500" />
                    <span className="text-2xl font-bold text-red-600">-1 Heart</span>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="text-gray-700 text-lg mb-6"
                  >
                    Don't worry! Keep learning and you'll get better!
                  </motion.p>

                  <motion.button
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    onClick={() => setShowQuizResultPopup(false)}
                    className="w-full bg-gradient-to-r from-red-500 to-pink-600 text-white font-bold text-lg py-4 rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all"
                  >
                    Keep Trying
                  </motion.button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Low Hearts Modal - Mobile-First Design */}
      <AnimatePresence>
        {showLowHeartsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center"
            onClick={(e) => {
              // Close modal when clicking backdrop (not the modal content)
              if (e.target === e.currentTarget) {
                setShowLowHeartsModal(false);
              }
            }}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="relative bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-md"
              onClick={(e) => e.stopPropagation()} // Prevent backdrop click when clicking modal
            >
              {/* Close Button */}
              <button
                onClick={() => setShowLowHeartsModal(false)}
                className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>

              <div className="px-6 py-8 text-center">
                {/* Icon */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.2, 1] }}
                  transition={{ delay: 0.1, times: [0, 0.6, 1], duration: 0.5 }}
                  className="mb-4"
                >
                  <div className="w-20 h-20 mx-auto bg-red-100 rounded-full flex items-center justify-center">
                    <Heart className="w-10 h-10 text-red-500" />
                  </div>
                </motion.div>
                
                {/* Title */}
                <motion.h2
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-2xl font-bold text-gray-900 mb-2"
                >
                  Out of Hearts
                </motion.h2>
                
                {/* Description */}
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-gray-600 text-sm mb-6"
                >
                  Get hearts to continue your lesson
                </motion.p>

                {/* Action Buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="space-y-3"
                >
                  {/* Watch Ad Button - Primary */}
                  <button
                    onClick={async () => {
                      const success = await watchAdForHeart();
                      if (success) {
                        // Modal will auto-close via HeartManager event listener
                        setTimeout(() => setShowLowHeartsModal(false), 1500);
                      }
                    }}
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white font-bold text-lg py-4 rounded-2xl shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2"
                  >
                    <Play className="w-5 h-5 fill-white" />
                    Watch Ad
                  </button>

                  {/* Get Hearts Button - Secondary */}
                  <button
                    onClick={() => {
                      setShowLowHeartsModal(false);
                      // Exit lesson first, then trigger shop (proper navigation)
                      if (onOpenShop) {
                        onExit(); // Exit lesson
                        setTimeout(() => onOpenShop(), 100); // Open shop after exit
                      } else {
                        // Fallback if onOpenShop not provided
                        onExit();
                      }
                    }}
                    className="w-full bg-gradient-to-r from-red-500 to-pink-600 text-white font-semibold text-base py-3.5 rounded-2xl shadow-md active:scale-95 transition-transform flex items-center justify-center gap-2"
                  >
                    <Heart className="w-5 h-5 fill-white" />
                    Get Hearts
                  </button>
                </motion.div>

                {/* Wait Info */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-xs text-gray-500 mt-4"
                >
                  or wait for 12 hours
                </motion.p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EnhancedNativeLesson;
