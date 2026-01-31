import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, X, Flag, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { PremiumExamService } from '@/services/premiumExamService';
import { ExamQuestion, ExamSession } from '@/types/examTypes';
import { QuestionCard } from './QuestionCard';
import { MascotLoading } from './MascotLoading';
import { ExamCompletionPopup } from './ExamCompletionPopup';
import { toast } from 'sonner';

interface FullscreenExamProps {
  examId: string;
  onComplete: (score: number) => void;
  onExit: () => void;
}

export const FullscreenExam: React.FC<FullscreenExamProps> = ({
  examId,
  onComplete,
  onExit
}) => {
  const { user } = useAuth();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60); // 1 minute per question
  const [isLoading, setIsLoading] = useState(true);
  const [showMascotLoading, setShowMascotLoading] = useState(false);
  const [answers, setAnswers] = useState<number[]>([]);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [examCompleted, setExamCompleted] = useState(false);
  const [finalScore, setFinalScore] = useState(0);

  // Initialize exam session
  useEffect(() => {
    if (!user?.uid) return;
    
    initializeExam();
  }, [user?.uid, examId]);

  // Question timer
  useEffect(() => {
    if (timeLeft <= 0) {
      handleTimeUp();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  // Handle exit confirmation
  const handleExit = () => {
    if (window.confirm('Are you sure you want to exit the exam? Your progress will be lost.')) {
      onExit();
    }
  };

  const initializeExam = async () => {
    try {
      const { sessionId: newSessionId, questions: examQuestions } = 
        await PremiumExamService.startExamSession(user!.uid, examId);
      
      setSessionId(newSessionId);
      setQuestions(examQuestions);
      setQuestionStartTime(Date.now());
      setIsLoading(false);
      
      toast.success('Exam started! Good luck! 🍀');
    } catch (error) {
      console.error('Failed to initialize exam:', error);
      toast.error('Failed to start exam');
      onExit();
    }
  };

  const handleAnswerSelect = useCallback(async (optionIndex: number) => {
    if (!sessionId || currentQuestionIndex >= questions.length) return;
    
    const currentQuestion = questions[currentQuestionIndex];
    const timeTaken = Math.floor((Date.now() - questionStartTime) / 1000);
    
    try {
      // Submit answer to Firebase
      await PremiumExamService.submitAnswer(
        sessionId,
        currentQuestion.id,
        optionIndex,
        timeTaken,
        currentQuestion.correctAnswer
      );
      
      // Update local state
      const newAnswers = [...answers];
      newAnswers[currentQuestionIndex] = optionIndex;
      setAnswers(newAnswers);
      
      // Check if this is the last question
      if (currentQuestionIndex === questions.length - 1) {
        await completeExam(newAnswers);
      } else {
        // Show mascot loading for 5 seconds
        setShowMascotLoading(true);
        setTimeout(() => {
          setShowMascotLoading(false);
          setCurrentQuestionIndex(prev => prev + 1);
          setTimeLeft(60); // Reset timer for next question
          setQuestionStartTime(Date.now());
        }, 5000);
      }
    } catch (error) {
      console.error('Failed to submit answer:', error);
      toast.error('Failed to save answer. Please try again.');
    }
  }, [sessionId, currentQuestionIndex, questions, answers, questionStartTime]);

  const handleTimeUp = useCallback(() => {
    // Auto-submit with no selection (-1)
    handleAnswerSelect(-1);
  }, [handleAnswerSelect]);

  const completeExam = async (finalAnswers: number[]) => {
    if (!sessionId || !user?.uid) return;
    
    try {
      const result = await PremiumExamService.completeExam(
        sessionId,
        user.uid,
        examId
      );
      
      setFinalScore(result.score);
      setExamCompleted(true);
      
      toast.success(`Exam completed! Score: ${result.score}/100`);
    } catch (error) {
      console.error('Failed to complete exam:', error);
      toast.error('Failed to submit exam');
    }
  };

  const handleExitClick = () => {
    if (window.confirm('Are you sure you want to exit? Your progress will be lost.')) {
      onExit();
    }
  };

  if (isLoading) {
    return (
      <div className="w-full min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center text-white"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-white border-t-transparent rounded-full mx-auto mb-4"
          />
          <h2 className="text-xl font-bold mb-2">Preparing Your Exam</h2>
          <p className="text-white/80">Loading questions...</p>
        </motion.div>
      </div>
    );
  }

  if (examCompleted) {
    return (
      <ExamCompletionPopup
        score={finalScore}
        totalQuestions={questions.length}
        onViewLeaderboard={() => onComplete(finalScore)}
        onClose={() => onComplete(finalScore)}
      />
    );
  }

  if (showMascotLoading) {
    return (
      <MascotLoading
        questionNumber={currentQuestionIndex + 1}
        totalQuestions={questions.length}
        isCorrect={
          answers[currentQuestionIndex] === questions[currentQuestionIndex]?.correctAnswer
        }
      />
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="fixed inset-0 w-full h-full flex flex-col bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 overflow-hidden">
      {/* Header - Fixed at top */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10 px-2 sm:px-4 py-2 sm:py-3 flex-shrink-0 z-10" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 0.5rem)' }}>
        <div className="flex items-center justify-between max-w-4xl mx-auto gap-2">
          {/* Progress */}
          <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
            <div className="text-white/80 text-xs sm:text-sm font-medium whitespace-nowrap">
              <span className="hidden sm:inline">Question {currentQuestionIndex + 1} of {questions.length}</span>
              <span className="sm:hidden">{currentQuestionIndex + 1}/{questions.length}</span>
            </div>
            <div className="hidden sm:block w-32 h-2 bg-white/20 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
                className="h-full bg-gradient-to-r from-green-400 to-blue-500"
              />
            </div>
          </div>

          {/* Timer & Exit */}
          <div className="flex items-center gap-1.5 sm:gap-4 flex-shrink-0">
            <motion.div
              animate={{
                scale: timeLeft <= 10 ? [1, 1.1, 1] : 1,
                color: timeLeft <= 10 ? '#ef4444' : '#ffffff'
              }}
              transition={{ duration: 0.5, repeat: timeLeft <= 10 ? Infinity : 0 }}
              className="flex items-center gap-1 sm:gap-2 bg-black/30 px-2 sm:px-4 py-1.5 sm:py-2 rounded-full"
            >
              <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="font-bold text-sm sm:text-lg">
                {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
              </span>
            </motion.div>

            {/* Exit Button */}
            <Button
              onClick={handleExitClick}
              variant="ghost"
              size="sm"
              className="text-white hover:bg-red-500/20 active:bg-red-500/30 flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 h-auto flex-shrink-0 rounded-full"
            >
              <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="text-xs sm:text-sm">Exit</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Question Content - Scrollable middle section */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-hide" style={{ WebkitOverflowScrolling: 'touch' }}>
        <div className="p-2 sm:p-4">
          <div className="max-w-3xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestionIndex}
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.3 }}
              >
                <QuestionCard
                  question={currentQuestion}
                  questionNumber={currentQuestionIndex + 1}
                  onAnswerSelect={handleAnswerSelect}
                  timeLeft={timeLeft}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Bottom Progress Bar - Fixed at bottom */}
      <div className="bg-black/20 backdrop-blur-sm border-t border-white/10 px-4 pt-3 pb-4 safe-bottom flex-shrink-0">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between text-white/60 text-sm mb-2">
            <span>Progress</span>
            <span>{currentQuestionIndex + 1} / {questions.length}</span>
          </div>
          <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
              className="h-full bg-gradient-to-r from-green-400 to-blue-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
};