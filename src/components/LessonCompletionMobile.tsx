import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Trophy, Star, Heart, Zap, Gift, Sparkles, Crown, Target, Award, X, Share2, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';
import StarRating from '@/components/StarRating';
import Confetti from 'react-confetti';

interface LessonCompletionProps {
  lessonTitle: string;
  totalXP: number;
  totalGems: number;
  score: number;
  timeSpent: number; // in seconds
  tasksCompleted: number;
  totalTasks: number;
  onContinue: () => void;
  showAnimation?: boolean;
  streak?: number;
  onShare?: () => void;
}

export const LessonCompletion: React.FC<LessonCompletionProps> = ({
  lessonTitle,
  totalXP,
  totalGems,
  score,
  timeSpent,
  tasksCompleted,
  totalTasks,
  onContinue,
  showAnimation = true,
  streak = 0,
  onShare
}) => {
  const navigate = useNavigate();
  const [timeRemaining, setTimeRemaining] = useState(10);
  
  // Lesson rating calculation
  const lessonRating = score >= 95 ? 4.8 : 
                       score >= 90 ? 4.6 : 
                       score >= 80 ? 4.3 : 
                       score >= 70 ? 4.0 : 3.5;
  const isPerfect = score >= 95;
  const isNearPerfect = score >= 90;
  const [showConfetti, setShowConfetti] = useState(false);
  const [showElements, setShowElements] = useState(false);
  const [starRating, setStarRating] = useState(0);

  useEffect(() => {
    if (showAnimation) {
      // Start confetti animation
      setShowConfetti(true);
      
      // Show elements with delay
      setTimeout(() => setShowElements(true), 500);
      
      // Remove confetti after animation
      setTimeout(() => setShowConfetti(false), 3000);
    } else {
      setShowElements(true);
    }

    // Auto-close timer
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onContinue();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [showAnimation, onContinue]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getPerformanceMessage = () => {
    if (score >= 95) return "PERFECT! 🌟";
    if (score >= 90) return "EXCELLENT! 🎯";
    if (score >= 80) return "GREAT JOB! 👏";
    if (score >= 70) return "WELL DONE! 💪";
    return "GOOD EFFORT! 🔥";
  };

  const getScoreColor = () => {
    if (score >= 95) return "text-yellow-600";
    if (score >= 90) return "text-green-600";
    if (score >= 80) return "text-blue-600";
    if (score >= 70) return "text-blue-600";
    return "text-purple-600";
  };

  // Get mascot based on score
  const getMascotImage = () => {
    if (score >= 95) return '/images/mascots/heart-mascot-celebrating.png';
    if (score >= 80) return '/images/mascots/heart_mascot.png';
    return '/images/mascots/heart-mascot-thinking.png';
  };

  // Share to community handler
  const handleShareToCommunity = () => {
    const shareText = `🎉 Just completed "${lessonTitle}"!\n\n` +
      `📊 Score: ${score}%\n` +
      `⚡ XP Earned: +${totalXP}\n` +
      `💎 Gems: +${totalGems}\n` +
      (isPerfect ? `🌟 Perfect Score!\n` : '') +
      `🔥 Current Streak: ${streak} days\n\n` +
      `#ECGMaster #MedicalEducation #LearningJourney`;
    
    if (onShare) {
      onShare();
    } else {
      navigate('/community', { state: { prefilledPost: shareText } });
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-indigo-600/90 via-purple-600/90 to-pink-600/90 backdrop-blur-md p-2 sm:p-4 overflow-y-auto"
      >
        {/* Real Confetti */}
        {showConfetti && (
          <Confetti
            width={window.innerWidth}
            height={window.innerHeight}
            recycle={false}
            numberOfPieces={300}
            gravity={0.3}
          />
        )}

        <motion.div
          initial={{ scale: 0.8, y: 100 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.8, y: 100 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          className="relative w-full max-w-md mx-auto my-auto max-h-[95vh] sm:max-h-[85vh] overflow-y-auto bg-white rounded-2xl sm:rounded-3xl shadow-2xl"
        >
          {/* Close Button */}
          <button
            onClick={onContinue}
            className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/80 hover:bg-white flex items-center justify-center shadow-lg transition-all"
          >
            <X className="w-5 h-5 text-gray-700" />
          </button>

          {/* Auto-close Timer */}
          <div className="absolute top-3 left-3 z-20 bg-gray-800/80 text-white text-xs px-2 py-1 rounded-full shadow-lg">
            Auto-close in {timeRemaining}s
          </div>

          {/* Header with Gradient Background */}
          <div className="bg-gradient-to-br from-yellow-400 via-orange-400 to-pink-500 p-4 sm:p-6 relative overflow-hidden">
            {/* Animated Background Elements */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
              className="absolute bottom-0 left-0 w-40 h-40 bg-white/10 rounded-full blur-2xl"
            />

            {/* Dr. Pulse Mascot - Animated */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
              className="relative z-10 mb-4"
            >
              <motion.img
                src={getMascotImage()}
                alt="Dr. Pulse Celebrating"
                className="w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 mx-auto drop-shadow-2xl"
                animate={{
                  y: [0, -10, 0],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut'
                }}
              />
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-xl sm:text-2xl md:text-3xl font-black text-white text-center mb-2 drop-shadow-lg"
              style={{ fontFamily: '"DM Sans", "Nunito", sans-serif' }}
            >
              {getPerformanceMessage()}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-white/90 text-center font-semibold"
            >
              {lessonTitle}
            </motion.p>
          </div>

          {/* Stats Section - Duolingo Style */}
          <div className="p-3 sm:p-4 md:p-6 space-y-3 sm:space-y-4">
            {/* Score Circle - Big and Bold */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.5 }}
              className="flex flex-col items-center mb-6"
            >
              <div className="relative">
                {/* Score Circle */}
                <svg className="w-32 h-32 sm:w-36 sm:h-36 md:w-40 md:h-40 transform -rotate-90">
                  {/* Background circle */}
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    stroke="#e5e7eb"
                    strokeWidth="12"
                    fill="none"
                  />
                  {/* Progress circle */}
                  <motion.circle
                    cx="80"
                    cy="80"
                    r="70"
                    stroke="url(#scoreGradient)"
                    strokeWidth="12"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 70}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 70 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 70 - (score / 100) * 2 * Math.PI * 70 }}
                    transition={{ duration: 1.5, ease: 'easeOut', delay: 0.6 }}
                  />
                  <defs>
                    <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={score >= 95 ? "#fbbf24" : score >= 80 ? "#10b981" : "#8b5cf6"} />
                      <stop offset="100%" stopColor={score >= 95 ? "#f59e0b" : score >= 80 ? "#059669" : "#7c3aed"} />
                    </linearGradient>
                  </defs>
                </svg>
                {/* Score Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1 }}
                    className="text-center"
                  >
                    <div className={`text-3xl sm:text-4xl md:text-5xl font-black ${getScoreColor()}`}>{score}%</div>
                    <div className="text-xs sm:text-sm text-gray-500 font-semibold">Accuracy</div>
                  </motion.div>
                </div>
              </div>
            </motion.div>

            {/* Reward Cards - Fun & Bouncy */}
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {/* XP Card */}
              <motion.div
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.7, type: 'spring' }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl sm:rounded-2xl p-3 sm:p-4 text-white shadow-lg"
              >
                <Zap className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 mb-1 sm:mb-2" fill="white" />
                <div className="text-2xl sm:text-2xl md:text-3xl font-black">+{totalXP}</div>
                <div className="text-xs sm:text-sm font-semibold opacity-90">XP</div>
              </motion.div>

              {/* Gems Card */}
              <motion.div
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.8, type: 'spring' }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-br from-cyan-400 to-blue-500 rounded-xl sm:rounded-2xl p-3 sm:p-4 text-white shadow-lg"
              >
                <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 mb-1 sm:mb-2" />
                <div className="text-2xl sm:text-2xl md:text-3xl font-black">+{totalGems}</div>
                <div className="text-xs sm:text-sm font-semibold opacity-90">Gems</div>
              </motion.div>

              {/* Tasks Card */}
              <motion.div
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.9, type: 'spring' }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl sm:rounded-2xl p-3 sm:p-4 text-white shadow-lg"
              >
                <Target className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 mb-1 sm:mb-2" />
                <div className="text-3xl font-black">{tasksCompleted}/{totalTasks}</div>
                <div className="text-sm font-semibold opacity-90">Completed</div>
              </motion.div>

              {/* Time Card */}
              <motion.div
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 1, type: 'spring' }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-br from-pink-400 to-rose-500 rounded-2xl p-4 text-white shadow-lg"
              >
                <Award className="w-8 h-8 mb-2" />
                <div className="text-3xl font-black">{formatTime(timeSpent)}</div>
                <div className="text-sm font-semibold opacity-90">Time</div>
              </motion.div>
            </div>
          </div>

          {/* Heart Restoration Banner */}
          {/* Star Rating Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="mx-6 mb-6"
          >
            <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-4 border-2 border-yellow-300">
              <h3 className="text-center font-bold text-gray-800 mb-3">How was this lesson?</h3>
              <div className="flex justify-center mb-2">
                <StarRating 
                  rating={starRating} 
                  setRating={setStarRating}
                  size="lg" 
                />
              </div>
              <AnimatePresence>
                {starRating > 0 && (
                  <motion.p
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="text-center text-green-600 font-semibold text-sm"
                  >
                    Thanks for the {starRating}-star feedback! 🌟
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Share to Community Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="px-6 pb-4"
          >
            <div className="bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 rounded-2xl p-4 border-2 border-indigo-300">
              <div className="flex items-center gap-2 mb-3">
                <Share2 className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-gray-800">Share Your Achievement</h3>
              </div>

              {/* Stats Grid - 2x2 */}
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="bg-white/80 rounded-lg p-2 flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-yellow-500" />
                  <div className="text-xs font-bold text-gray-800">+{totalXP} XP</div>
                </div>
                <div className="bg-white/80 rounded-lg p-2 flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <div className="text-xs font-bold text-gray-800">★ {lessonRating.toFixed(1)}</div>
                </div>
                <div className="bg-white/80 rounded-lg p-2 flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-orange-500" />
                  <div className="text-xs font-bold text-gray-800">{streak} day</div>
                </div>
                <div className="bg-white/80 rounded-lg p-2 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-purple-500" />
                  <div className="text-xs font-bold text-gray-800">
                    {isPerfect ? 'Perfect!' : isNearPerfect ? 'Near Perfect' : 'Great!'}
                  </div>
                </div>
              </div>

              {/* Share Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleShareToCommunity}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-2.5 rounded-xl text-sm shadow-lg flex items-center justify-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                Share Achievement → Community
              </motion.button>
            </div>
          </motion.div>

          {/* Continue Button - Big & Bold */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3 }}
            className="px-6 pb-6"
          >
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onContinue}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-black py-4 rounded-2xl text-lg shadow-xl transform transition-all"
              style={{ fontFamily: '"DM Sans", "Nunito", sans-serif' }}
            >
              CONTINUE 🚀
            </motion.button>
          </motion.div>

          {/* Motivational Quote */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4 }}
            className="pb-6 px-6"
          >
            <p className="text-center text-gray-500 text-sm italic">
              "Every heartbeat is a step forward in your learning journey!"
            </p>
          </motion.div>

        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default LessonCompletion;
