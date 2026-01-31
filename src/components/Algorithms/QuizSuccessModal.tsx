/**
 * QuizSuccessModal Component
 * Smooth success modal for quiz completion without jarring alerts
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Gem, Zap, ArrowRight, X } from 'lucide-react';

interface QuizSuccessModalProps {
  isOpen: boolean;
  score: number;
  shouldAwardRewards: boolean;
  moduleUnlocked: boolean;
  onClose: () => void;
}

const QuizSuccessModal: React.FC<QuizSuccessModalProps> = ({
  isOpen,
  score,
  shouldAwardRewards,
  moduleUnlocked,
  onClose
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.8, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.8, y: 50 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Success Animation */}
            <div className="text-center mb-6">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full mb-4 mx-auto"
              >
                <Trophy className="w-12 h-12 text-white" />
              </motion.div>
              
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-3xl font-bold text-gray-900 mb-2"
              >
                Quiz Completed! 🎉
              </motion.h2>
              
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-xl font-semibold text-green-600 mb-2"
              >
                Score: {score}%
              </motion.p>
              
              {shouldAwardRewards && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="bg-gradient-to-r from-yellow-50 to-amber-50 rounded-xl p-4 mb-4"
                >
                  <p className="text-sm font-semibold text-gray-700 mb-3">🎁 Rewards Earned!</p>
                  <div className="flex items-center justify-center gap-4">
                    <div className="flex items-center gap-2">
                      <Zap className="w-5 h-5 text-yellow-500" />
                      <span className="font-bold text-gray-900">+200 XP</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Gem className="w-5 h-5 text-blue-500" />
                      <span className="font-bold text-gray-900">+50 Gems</span>
                    </div>
                  </div>
                </motion.div>
              )}
              
              {!shouldAwardRewards && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-sm text-gray-600 mb-4"
                >
                  Great practice! Rewards already claimed.
                </motion.p>
              )}
              
              {moduleUnlocked && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 }}
                  className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 mb-4"
                >
                  <div className="flex items-center justify-center gap-2">
                    <Star className="w-5 h-5 text-purple-500" />
                    <span className="font-semibold text-gray-900">✨ Next Module Unlocked!</span>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Action Button */}
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              onClick={onClose}
              className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold rounded-xl transition-all transform hover:scale-105 flex items-center justify-center gap-2"
            >
              <span>Continue to Algorithms</span>
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default QuizSuccessModal;
