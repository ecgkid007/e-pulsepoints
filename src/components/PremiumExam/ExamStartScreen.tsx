import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, Trophy, Users, Zap, Star, Medal, Heart, LogIn, Gem } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useGameState } from '@/hooks/useGameState';
import { PremiumExamService } from '@/services/premiumExamService';
import { ExamEvent } from '@/types/examTypes';
import { toast } from 'sonner';
import { CurrencyWarningPopup } from '@/components/CurrencyWarningPopup';

interface ExamStartScreenProps {
  onStartExam: () => void;
  onClose: () => void;
  onShowLogin?: () => void;
}

export const ExamStartScreen: React.FC<ExamStartScreenProps> = ({
  onStartExam,
  onClose,
  onShowLogin
}) => {
  const { user } = useAuth();
  const { gameState, spendGems, showHeartShop } = useGameState();
  const [examEvent, setExamEvent] = useState<ExamEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [isStarting, setIsStarting] = useState(false);
  const [hasAttempted, setHasAttempted] = useState(false);
  const [enrollmentCount, setEnrollmentCount] = useState(0);
  const [showCurrencyWarning, setShowCurrencyWarning] = useState(false);
  const REQUIRED_GEMS = 100;
  
  const gems = gameState.user?.gems ?? 0;

  useEffect(() => {
    loadExamEvent();
    checkUserAttempt();
  }, [user]);

  const loadExamEvent = async () => {
    try {
      const event = await PremiumExamService.getCurrentExamEvent();
      setExamEvent(event);
      
      // Load enrollment count
      if (event) {
        const count = await PremiumExamService.getEnrollmentCount(event.id);
        setEnrollmentCount(count);
      }
    } catch (error) {
      console.error('Failed to load exam event:', error);
      toast.error('Failed to load exam details');
    } finally {
      setLoading(false);
    }
  };

  const checkUserAttempt = async () => {
    if (!user?.uid) {
      console.log('⚠️ No user authenticated, skipping attempt check');
      return;
    }
    
    try {
      const event = await PremiumExamService.getCurrentExamEvent();
      if (event) {
        const result = await PremiumExamService.getUserResult(event.id, user.uid);
        setHasAttempted(!!result);
      }
    } catch (error) {
      console.error('Failed to check user attempt:', error);
      // Silently fail - user can still attempt exam
    }
  };

  const handleStartExam = async () => {
    if (!examEvent || !user?.uid || hasAttempted) return;
    
    // Check gems requirement
    if (gems < REQUIRED_GEMS) {
      setShowCurrencyWarning(true);
      return;
    }
    
    setIsStarting(true);
    try {
      // Deduct gems
      const gemsDeducted = await spendGems(REQUIRED_GEMS, 'Premium ECG Exam Entry');
      if (!gemsDeducted) {
        toast.error('Failed to process gem payment. Please try again.');
        setIsStarting(false);
        return;
      }
      
      // Request fullscreen
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      
      onStartExam();
      toast.success(`Exam started! ${REQUIRED_GEMS} gems deducted. Good luck! 🍀`);
    } catch (error) {
      console.error('Failed to start exam:', error);
      toast.error('Failed to start exam. Please try again.');
      setIsStarting(false);
    }
  };

  const handleSignIn = () => {
    onClose();
    if (onShowLogin) {
      onShowLogin();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 flex items-center justify-center p-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-white border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!examEvent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 flex items-center justify-center p-4">
        <Card className="w-full max-w-md mx-auto bg-white/95 backdrop-blur-sm border-0 shadow-2xl">
          <CardContent className="p-8 text-center">
            <div className="mb-6">
              <img
                src="/images/mascots/Dr. pulse_thinking.png"
                alt="Dr. Pulse Thinking"
                className="w-24 h-24 mx-auto"
              />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-4">No Active Exam</h2>
            <p className="text-gray-600 mb-6">There's no premium exam event currently active. Check back later!</p>
            <Button
              onClick={onClose}
              className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
            >
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
    <div className="fixed inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 overflow-y-auto">
      {/* Animated Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,transparent_0%,rgba(255,255,255,0.05)_50%,transparent_100%)] animate-pulse" />
      </div>

      {/* Creative Back Button - Mobile Optimized */}
      <motion.button
        onClick={onClose}
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        whileHover={{ x: -8, scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 300 }}
        className="fixed top-4 left-0 z-50 bg-white/95 backdrop-blur-sm rounded-r-full shadow-2xl pl-4 sm:pl-8 pr-3 sm:pr-6 py-2 sm:py-3.5 flex items-center gap-2 sm:gap-3 group hover:shadow-xl border border-white/20"
        aria-label="Back to home"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600 group-hover:text-indigo-700 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span className="text-xs sm:text-sm font-bold text-indigo-600 group-hover:text-indigo-700">Back</span>
      </motion.button>

      <div className="relative z-10 h-full flex items-center justify-center px-2 sm:px-4 py-20 sm:py-24">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, type: "spring", stiffness: 100 }}
          className="w-full max-w-3xl"
        >
        <Card className="bg-white/95 backdrop-blur-xl border-2 border-white/20 shadow-2xl overflow-hidden rounded-3xl">
          {/* Premium Header with Icon - Mobile Responsive */}
          <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 px-4 sm:px-8 py-6 sm:py-10 text-center relative overflow-hidden">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 opacity-20">
              <motion.div
                animate={{ 
                  rotate: [0, 360],
                  scale: [1, 1.2, 1]
                }}
                transition={{ 
                  duration: 20,
                  repeat: Infinity,
                  ease: "linear"
                }}
                className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-yellow-300 to-orange-400 rounded-full blur-3xl"
              />
              <motion.div
                animate={{ 
                  rotate: [360, 0],
                  scale: [1, 1.3, 1]
                }}
                transition={{ 
                  duration: 25,
                  repeat: Infinity,
                  ease: "linear"
                }}
                className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-full blur-3xl"
              />
            </div>

            {/* Floating Trophy - Hidden on Mobile */}
            <motion.div
              animate={{ 
                y: [0, -15, 0],
                rotate: [0, 3, -3, 0]
              }}
              transition={{ 
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute -top-6 -right-6 opacity-30 hidden sm:block"
            >
              <Trophy className="w-40 h-40 text-yellow-300" />
            </motion.div>
            
            {/* Icon with Glow - Smaller on Mobile */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 150, damping: 15 }}
              className="relative inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 mb-3 sm:mb-4"
            >
              <div className="absolute inset-0 bg-white/30 backdrop-blur-sm rounded-2xl rotate-6" />
              <div className="absolute inset-0 bg-white/30 backdrop-blur-sm rounded-2xl -rotate-6" />
              <div className="relative bg-white/40 backdrop-blur-md rounded-2xl w-full h-full flex items-center justify-center shadow-2xl">
                <Heart className="w-8 h-8 sm:w-10 sm:h-10 text-white fill-white drop-shadow-lg" />
              </div>
            </motion.div>
            
            {/* Title with Gradient Text */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mb-2 drop-shadow-lg px-2">
                Premium ECG Exam
              </h1>
              <div className="inline-block bg-white/20 backdrop-blur-sm px-3 sm:px-4 py-1 sm:py-1.5 rounded-full border border-white/30">
                <p className="text-white/95 text-xs sm:text-sm font-semibold">
                  {examEvent.title}
                </p>
              </div>
            </motion.div>

            {/* Stats with Glass Effect - Mobile Responsive */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-4 sm:mt-6 flex items-center justify-center gap-2 sm:gap-6 flex-wrap px-2"
            >
              <div className="flex items-center gap-1.5 sm:gap-2 bg-white/15 backdrop-blur-sm px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full border border-white/20">
                <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="text-xs sm:text-sm font-medium">{Math.ceil((new Date(examEvent.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))} days left</span>
              </div>
              <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 bg-white/50 rounded-full" />
              <div className="flex items-center gap-1.5 sm:gap-2 bg-white/15 backdrop-blur-sm px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full border border-white/20">
                <Users className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="text-xs sm:text-sm font-medium">{enrollmentCount} enrolled</span>
              </div>
            </motion.div>
          </div>

          <CardContent className="p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6">
            {/* Premium Exam Stats - Mobile Responsive */}
            <div className="grid grid-cols-2 gap-3 sm:gap-5">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 }}
                whileHover={{ scale: 1.03, y: -2 }}
                className="bg-gradient-to-br from-blue-500 to-cyan-500 p-4 sm:p-6 rounded-xl sm:rounded-2xl text-center shadow-lg relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <Clock className="w-6 h-6 sm:w-8 sm:h-8 text-white mx-auto mb-2 sm:mb-3 drop-shadow-md" />
                <div className="text-[10px] sm:text-xs text-white/80 font-medium uppercase tracking-wider mb-1">Duration</div>
                <div className="text-xl sm:text-2xl font-black text-white">25 mins</div>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 }}
                whileHover={{ scale: 1.03, y: -2 }}
                className="bg-gradient-to-br from-purple-500 to-pink-500 p-4 sm:p-6 rounded-xl sm:rounded-2xl text-center shadow-lg relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <Star className="w-6 h-6 sm:w-8 sm:h-8 text-white mx-auto mb-2 sm:mb-3 drop-shadow-md" />
                <div className="text-[10px] sm:text-xs text-white/80 font-medium uppercase tracking-wider mb-1">Questions</div>
                <div className="text-xl sm:text-2xl font-black text-white">25</div>
              </motion.div>
            </div>

            {/* Premium Exam Rules - Mobile Responsive */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              className="bg-gradient-to-br from-amber-50 to-orange-50 p-4 sm:p-6 rounded-xl sm:rounded-2xl border-2 border-amber-200/50 shadow-sm"
            >
              <h3 className="font-black text-gray-800 mb-3 sm:mb-4 flex items-center gap-2 text-base sm:text-lg">
                <div className="p-1.5 sm:p-2 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg sm:rounded-xl">
                  <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </div>
                Exam Rules
              </h3>
              <div className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-gray-700">
                <div className="flex items-start gap-2 sm:gap-3 bg-white/60 p-2.5 sm:p-3 rounded-lg sm:rounded-xl">
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full mt-1 sm:mt-1.5 flex-shrink-0" />
                  <span className="font-medium">25 questions • 1 minute per question</span>
                </div>
                <div className="flex items-start gap-2 sm:gap-3 bg-white/60 p-2.5 sm:p-3 rounded-lg sm:rounded-xl">
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full mt-1 sm:mt-1.5 flex-shrink-0" />
                  <span className="font-medium">4 marks each • Total 100 marks</span>
                </div>
                <div className="flex items-start gap-2 sm:gap-3 bg-white/60 p-2.5 sm:p-3 rounded-lg sm:rounded-xl">
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full mt-1 sm:mt-1.5 flex-shrink-0" />
                  <span className="font-medium">Premium ECG images • NEET-PG level</span>
                </div>
                <div className="flex items-start gap-2 sm:gap-3 bg-red-50 p-2.5 sm:p-3 rounded-lg sm:rounded-xl border border-red-200">
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gradient-to-br from-red-500 to-pink-500 rounded-full mt-1 sm:mt-1.5 flex-shrink-0" />
                  <span className="font-bold text-red-700">⚠️ Only one attempt allowed!</span>
                </div>
              </div>
            </motion.div>

              {/* Premium Rewards - Mobile Responsive */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0 }}
                className="bg-gradient-to-br from-emerald-50 to-teal-50 p-4 sm:p-6 rounded-xl sm:rounded-2xl border-2 border-emerald-200/50 shadow-sm"
              >
                <h3 className="font-black text-gray-800 mb-3 sm:mb-4 flex items-center gap-2 text-base sm:text-lg">
                  <div className="p-1.5 sm:p-2 bg-gradient-to-br from-green-400 to-emerald-600 rounded-lg sm:rounded-xl">
                    <Medal className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  Leaderboard Rewards
                </h3>
                <div className="space-y-2 sm:space-y-3">
                  <motion.div 
                    whileHover={{ scale: 1.02, x: 4 }}
                    className="flex items-center justify-between bg-gradient-to-r from-yellow-100 to-amber-100 p-3 sm:p-4 rounded-lg sm:rounded-xl border-2 border-yellow-300/50 shadow-sm"
                  >
                    <span className="flex items-center gap-2 sm:gap-3 font-bold text-gray-800 text-sm sm:text-base">
                      <span className="text-xl sm:text-2xl">🥇</span>
                      <span>Rank 1</span>
                    </span>
                    <span className="font-black text-amber-600 text-xs sm:text-base">2000 💎 + 🏆</span>
                  </motion.div>
                  <motion.div 
                    whileHover={{ scale: 1.02, x: 4 }}
                    className="flex items-center justify-between bg-gradient-to-r from-gray-100 to-slate-100 p-3 sm:p-4 rounded-lg sm:rounded-xl border-2 border-gray-300/50"
                  >
                    <span className="flex items-center gap-2 sm:gap-3 font-bold text-gray-700 text-sm sm:text-base">
                      <span className="text-xl sm:text-2xl">🥈</span>
                      <span>Rank 2-5</span>
                    </span>
                    <span className="font-black text-gray-600 text-xs sm:text-base">1000 💎 + 🎖️</span>
                  </motion.div>
                  <motion.div 
                    whileHover={{ scale: 1.02, x: 4 }}
                    className="flex items-center justify-between bg-gradient-to-r from-orange-100 to-amber-100 p-3 sm:p-4 rounded-lg sm:rounded-xl border-2 border-orange-300/50"
                  >
                    <span className="flex items-center gap-2 sm:gap-3 font-bold text-gray-700 text-sm sm:text-base">
                      <span className="text-xl sm:text-2xl">🏅</span>
                      <span>Top 10</span>
                    </span>
                    <span className="font-black text-orange-600 text-xs sm:text-base">500 💎 + 📜</span>
                  </motion.div>
                </div>
              </motion.div>
              
            {/* Action Buttons - Mobile Responsive */}
            <div className="space-y-2 sm:space-y-3 pt-2 sm:pt-4">
              {!user ? (
                // Guest User - Show Sign In Prompt
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.1 }}
                  className="text-center"
                >
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-6 mb-4">
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="inline-block mb-3"
                    >
                      <LogIn className="w-12 h-12 text-blue-600" />
                    </motion.div>
                    <div className="text-blue-900 font-bold text-lg mb-2">Sign In Required</div>
                    <div className="text-blue-700 text-sm mb-1">
                      This is a premium exam for authenticated users only.
                    </div>
                    <div className="text-blue-600 text-xs">
                      Sign in to compete for amazing rewards! 🏆
                    </div>
                  </div>
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button 
                      onClick={handleSignIn}
                      className="w-full h-12 sm:h-14 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-base sm:text-lg shadow-xl rounded-xl sm:rounded-2xl"
                    >
                      <LogIn className="w-5 h-5 mr-2" />
                      Sign In to Continue
                    </Button>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.3 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="mt-2"
                  >
                    <Button
                      onClick={onClose}
                      variant="outline"
                      className="w-full h-10 rounded-xl border-2 font-semibold hover:bg-gray-50"
                    >
                      Maybe Later
                    </Button>
                  </motion.div>
                </motion.div>
              ) : gems < REQUIRED_GEMS ? (
                // Insufficient Gems
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.1 }}
                  className="text-center"
                >
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-6 mb-4">
                    <motion.div
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="inline-block mb-3"
                    >
                      <Gem className="w-12 h-12 text-purple-600" />
                    </motion.div>
                    <div className="text-purple-900 font-bold text-lg mb-2">Insufficient Gems</div>
                    <div className="text-purple-700 text-sm mb-1">
                      You need <span className="font-bold">{REQUIRED_GEMS} gems</span> to take this premium exam.
                    </div>
                    <div className="text-purple-600 text-xs mb-3">
                      You currently have <span className="font-bold">{gems} gems</span>
                    </div>
                    <div className="bg-white/60 rounded-lg p-3 text-xs text-gray-600">
                      💡 Complete lessons and quizzes to earn more gems!
                    </div>
                  </div>
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button 
                      onClick={onClose}
                      variant="outline"
                      className="w-full h-10 rounded-xl border-2 font-semibold hover:bg-gray-50"
                    >
                      Go Back
                    </Button>
                  </motion.div>
                </motion.div>
              ) : hasAttempted ? (
                // Already Attempted
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.1 }}
                  className="text-center"
                >
                  <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4 mb-4">
                    <div className="text-yellow-800 font-medium mb-1">Already Attempted!</div>
                    <div className="text-yellow-700 text-sm">You have already taken this exam. Check the leaderboard for results!</div>
                  </div>
                  <Button 
                    onClick={onClose}
                    variant="outline"
                    className="w-full"
                  >
                    View Leaderboard
                  </Button>
                </motion.div>
              ) : (
                // Can Start Exam
                <>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      onClick={handleStartExam}
                      disabled={isStarting}
                      className="w-full h-12 sm:h-14 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 hover:from-green-600 hover:via-emerald-600 hover:to-teal-600 text-white font-black text-base sm:text-lg shadow-xl rounded-xl sm:rounded-2xl relative overflow-hidden group"
                    >
                      <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                      {isStarting ? (
                        <div className="flex items-center gap-2 sm:gap-3">
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="w-4 h-4 sm:w-5 sm:h-5 border-3 border-white border-t-transparent rounded-full"
                          />
                          <span className="text-sm sm:text-base">Starting Exam...</span>
                        </div>
                      ) : (
                        <span className="flex items-center justify-center gap-2">
                          <span>🚀 Start Premium Exam</span>
                          <span className="text-xs sm:text-sm opacity-90">({REQUIRED_GEMS} 💎)</span>
                        </span>
                      )}
                    </Button>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.2 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      onClick={onClose}
                      variant="outline"
                      className="w-full h-12 rounded-xl border-2 font-semibold hover:bg-gray-50"
                    >
                      Maybe Later
                    </Button>
                  </motion.div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
      </div>
    </div>

    {/* Currency Warning Popup - Outside fixed container for proper z-index */}
    <CurrencyWarningPopup
      isOpen={showCurrencyWarning}
      onClose={() => setShowCurrencyWarning(false)}
      currencyType="gems"
      required={REQUIRED_GEMS}
      current={gems}
      context="Premium Exam requires gems to access"
      onNavigateToShop={() => {
        setShowCurrencyWarning(false);
        if (showHeartShop && typeof showHeartShop === 'function') {
          showHeartShop();
        } else {
          window.location.hash = '#shop-gems';
        }
      }}
      onNavigateToDailyTasks={() => {
        setShowCurrencyWarning(false);
        window.location.hash = '#daily-tasks';
      }}
    />
    </>
  );
};