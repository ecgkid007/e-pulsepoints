/**
 * Reel Quiz Card
 * 
 * Interactive quiz component displayed between reels.
 * Matches TikTok-style vertical layout with gamified learning.
 */

import React, { useState, useEffect } from 'react';
import { ReelQuiz } from '@/types/reelQuiz';
import { Check, X, Sparkles, ArrowRight, Brain, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

interface ReelQuizCardProps {
  quiz: ReelQuiz;
  onAnswer: (selectedAnswer: number, isCorrect: boolean) => void;
  onContinue: () => void;
}

export default function ReelQuizCard({ quiz, onAnswer, onContinue }: ReelQuizCardProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  // FLASH FIX: Guard to prevent multiple rapid taps during answer processing
  const [isProcessing, setIsProcessing] = useState(false);

  // Play sound effect
  const playSound = (soundPath: string) => {
    try {
      const audio = new Audio(soundPath);
      audio.volume = 0.5;
      audio.play().catch(err => console.log('Sound play failed:', err));
    } catch (err) {
      console.log('Sound error:', err);
    }
  };

  // Confetti celebration
  const triggerConfetti = () => {
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
      });
    }, 250);
  };

  const handleAnswer = (answerIndex: number) => {
    // FLASH FIX: Guard against multiple rapid taps
    if (selectedAnswer !== null || isProcessing) return;
    
    setIsProcessing(true);
    setSelectedAnswer(answerIndex);
    const correct = answerIndex === quiz.correctAnswer;
    setIsCorrect(correct);
    setShowResult(true);
    
    // FLASH FIX: Play only immediate feedback sound (defer heavy animations)
    if (correct) {
      playSound('/sounds/effects/success.mp3');
      // Defer confetti and achievement sound until after fade-out
      // (triggered by parent component after quiz fades)
    } else {
      playSound('/sounds/effects/error.mp3');
    }
    
    // Record response (parent will handle rewards AFTER fade-out)
    onAnswer(answerIndex, correct);
    
    // FLASH FIX: Reset processing guard after animation completes
    setTimeout(() => {
      setIsProcessing(false);
    }, 500);
  };

  // Format series name for display
  const formatSeriesName = (series: string) => {
    return series
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  // Get difficulty color
  const getDifficultyColor = () => {
    switch (quiz.difficulty) {
      case 'easy': return 'text-green-400 bg-green-500/20 border-green-400/50';
      case 'medium': return 'text-yellow-400 bg-yellow-500/20 border-yellow-400/50';
      case 'hard': return 'text-red-400 bg-red-500/20 border-red-400/50';
      default: return 'text-gray-400 bg-gray-500/20 border-gray-400/50';
    }
  };

  return (
    <div 
      className="absolute inset-0 overflow-hidden" 
      style={{ 
        backgroundColor: '#000000',  // FLASH FIX: Explicit black background
        willChange: 'opacity'
      }}
    >
      {/* FLASH FIX: Black base layer always present to prevent white flash during transitions */}
      <div 
        className="absolute inset-0" 
        style={{ backgroundColor: '#000000' }} 
      />
      {/* Gradient overlay on top of black base */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900" />
      {/* Animated Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(255,255,255,0.15)_1px,_transparent_1px)] bg-[size:30px_30px]" />
      </div>

      {/* Floating Particles - FLASH FIX: Static during answer processing */}
      {!isProcessing && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-white/20 rounded-full"
              initial={{
                x: Math.random() * window.innerWidth,
                y: window.innerHeight + 20,
              }}
              animate={{
                y: -20,
                x: Math.random() * window.innerWidth,
              }}
              transition={{
                duration: 4 + Math.random() * 2,
                repeat: Infinity,
                delay: i * 0.5,
              }}
            />
          ))}
        </div>
      )}

      <div className="relative h-full flex flex-col justify-start sm:justify-center items-center p-3 sm:p-4 md:p-6 text-white overflow-y-auto safe-area-inset">
        {/* Top Section: Badges */}
        <div className="w-full max-w-lg mb-3 sm:mb-4 md:mb-6 space-y-2 sm:space-y-3 mt-12 sm:mt-0">
          {/* Quiz Time Badge */}
          <motion.div
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', bounce: 0.5 }}
            className="mx-auto w-fit px-4 sm:px-5 md:px-6 py-2 sm:py-2.5 md:py-3 bg-white/20 backdrop-blur-xl rounded-xl sm:rounded-2xl border-2 border-yellow-400/80 shadow-[0_0_25px_rgba(250,204,21,0.6)] hover:shadow-[0_0_35px_rgba(250,204,21,0.8)] transition-all duration-300"
          >
            <div className="flex items-center gap-2 sm:gap-3">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              >
                <Brain className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-300" />
              </motion.div>
              <span className="text-base sm:text-lg font-black tracking-wide">Quick Quiz!</span>
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-300 animate-pulse" />
            </div>
          </motion.div>

          {/* Series & Difficulty Badges */}
          <div className="flex justify-center items-center gap-2 flex-wrap px-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="px-3 sm:px-4 py-1 sm:py-1.5 bg-purple-500/30 backdrop-blur-sm rounded-full text-xs font-bold uppercase border border-purple-400/50"
            >
              {formatSeriesName(quiz.series)}
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`px-3 sm:px-4 py-1 sm:py-1.5 backdrop-blur-sm rounded-full text-xs font-bold uppercase border ${getDifficultyColor()}`}
            >
              {quiz.difficulty}
            </motion.div>
          </div>
        </div>

        {/* Question */}
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-center mb-4 sm:mb-5 md:mb-6 max-w-2xl leading-tight px-3 sm:px-4 mx-auto text-shadow-glow"
        >
          {quiz.question}
        </motion.h2>

        {/* Thinking Mascot */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="flex justify-center mb-6 sm:mb-8 md:mb-10"
        >
          <img 
            src="/images/mascots/Dr. pulse_thinking.png" 
            alt="Think about it!" 
            className="w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36 object-contain"
          />
        </motion.div>

        {/* Optional Image */}
        {quiz.imageUrl && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-4 sm:mb-5 md:mb-6 w-full max-w-md px-3"
          >
            <img
              src={quiz.imageUrl}
              alt="Quiz visual"
              className="w-full h-40 sm:h-48 md:h-56 object-cover rounded-xl sm:rounded-2xl shadow-2xl border-2 border-white/20"
            />
          </motion.div>
        )}

        {/* Options */}
        <div className="w-full max-w-lg space-y-2 sm:space-y-3 mb-4 sm:mb-5 md:mb-6 px-3 mx-auto">
          {quiz.options.map((option, index) => {
            const isSelected = selectedAnswer === index;
            const isCorrectOption = index === quiz.correctAnswer;
            const showCorrect = showResult && isCorrectOption;
            const showWrong = showResult && isSelected && !isCorrect;

            return (
              <motion.button
                key={index}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                onClick={() => handleAnswer(index)}
                disabled={selectedAnswer !== null}
                whileHover={selectedAnswer === null ? { scale: 1.02, x: 5 } : {}}
                whileTap={selectedAnswer === null ? { scale: 0.98 } : {}}
                className={`
                  w-full p-3 sm:p-4 md:p-5 rounded-lg sm:rounded-xl md:rounded-2xl font-semibold text-left transition-all duration-300 min-h-[48px] touch-manipulation
                  ${selectedAnswer === null ? 'cursor-pointer active:scale-95 hover:shadow-[0_0_20px_rgba(250,204,21,0.5)]' : 'cursor-default'}
                  ${!showResult ? 'bg-white/10 backdrop-blur-md border-2 border-yellow-400/40 hover:bg-white/20 hover:border-yellow-400/70 shadow-[0_0_15px_rgba(250,204,21,0.3)]' : ''}
                  ${showCorrect ? 'bg-green-500/30 border-2 border-green-400 shadow-lg shadow-green-500/50' : ''}
                  ${showWrong ? 'bg-red-500/30 border-2 border-red-400 shadow-lg shadow-red-500/50' : ''}
                  ${showResult && !isSelected && !isCorrectOption ? 'opacity-40 scale-95' : ''}
                `}
              >
                <div className="flex items-center justify-between gap-2 sm:gap-3">
                  <span className="text-sm sm:text-base leading-snug">{option}</span>
                  <AnimatePresence>
                    {showCorrect && (
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        className="flex-shrink-0"
                      >
                        <Check className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-green-400" />
                      </motion.div>
                    )}
                    {showWrong && (
                      <motion.div
                        initial={{ scale: 0, rotate: 180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        className="flex-shrink-0"
                      >
                        <X className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-red-400" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Result & Explanation */}
        <AnimatePresence>
          {showResult && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-lg mb-4 sm:mb-5 md:mb-6 space-y-3 sm:space-y-4 px-3"
            >
              {/* Result Badge */}
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', bounce: 0.5 }}
                className={`
                  p-4 sm:p-5 md:p-6 rounded-xl sm:rounded-2xl backdrop-blur-xl text-center border-2 shadow-2xl
                  ${isCorrect 
                    ? 'bg-green-500/30 border-green-400 shadow-green-500/50' 
                    : 'bg-red-500/30 border-red-400 shadow-red-500/50'
                  }
                `}
              >
                <div className="flex items-center justify-center gap-2 sm:gap-3 mb-2">
                  {isCorrect ? (
                    <>
                      <Check className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-green-400" />
                      <span className="text-xl sm:text-2xl md:text-3xl font-black text-green-400">Perfect!</span>
                    </>
                  ) : (
                    <>
                      <X className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-red-400" />
                      <span className="text-xl sm:text-2xl md:text-3xl font-black text-red-400">Not Quite</span>
                    </>
                  )}
                </div>
                {isCorrect && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring', bounce: 0.6 }}
                    className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap"
                  >
                    <div className="flex items-center gap-1 sm:gap-1.5">
                      <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-300" />
                      <span className="text-lg sm:text-xl md:text-2xl font-black text-yellow-300">+{quiz.xpReward} XP</span>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-1.5">
                      <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-blue-300 animate-pulse" />
                      <span className="text-lg sm:text-xl md:text-2xl font-black text-blue-300">+{quiz.gemsReward || 10} Gems</span>
                    </div>
                  </motion.div>
                )}
              </motion.div>

              {/* Explanation */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="p-4 sm:p-5 md:p-6 bg-white/10 backdrop-blur-xl rounded-xl sm:rounded-2xl border border-white/30 shadow-xl"
              >
                <div className="flex items-start gap-2 sm:gap-3">
                  <Brain className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-blue-300 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-blue-300 mb-1.5 sm:mb-2 text-xs sm:text-sm md:text-base">Explanation</h3>
                    <p className="text-xs sm:text-sm md:text-base leading-relaxed text-white/90">{quiz.explanation}</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Continue Button */}
        <AnimatePresence>
          {showResult && (
            <motion.button
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: 0.5, type: 'spring', bounce: 0.3 }}
              onClick={onContinue}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-6 sm:px-8 md:px-10 py-3 sm:py-4 md:py-5 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full font-bold text-sm sm:text-base md:text-lg shadow-2xl hover:shadow-purple-500/50 transition-all flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6 touch-manipulation min-h-[48px]"
            >
              Continue to Next Reel
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* XP Badge (floating) */}
        {!showResult && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6, type: 'spring', bounce: 0.5 }}
            className="absolute bottom-16 sm:bottom-20 md:bottom-24 right-3 sm:right-4 md:right-6 px-3 sm:px-4 py-1.5 sm:py-2 bg-gradient-to-r from-yellow-400/30 to-orange-400/30 backdrop-blur-md rounded-full border-2 border-yellow-400/60 text-xs sm:text-sm font-bold text-yellow-300 shadow-lg"
          >
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Zap className="w-3 h-3 sm:w-4 sm:h-4" />
              {quiz.xpReward} XP
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
