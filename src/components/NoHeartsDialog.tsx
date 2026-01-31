import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ShoppingBag, X } from 'lucide-react';

interface NoHeartsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onGetHearts: () => void;
}

export default function NoHeartsDialog({ isOpen, onClose, onGetHearts }: NoHeartsDialogProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998]"
            onClick={onClose}
          />

          {/* Dialog */}
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', bounce: 0.3 }}
              className="bg-gradient-to-br from-red-500 via-pink-500 to-rose-500 rounded-2xl sm:rounded-3xl shadow-2xl max-w-sm w-full p-5 sm:p-6 md:p-8 border-2 border-white/20 relative"
            >
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-full hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5 text-white/60 hover:text-white" />
              </button>

              {/* Empty Heart Icon */}
              <div className="flex justify-center mb-4 sm:mb-5">
                <div className="relative">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                    <Heart className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 text-white/40" />
                  </div>
                  {/* Broken heart effect */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-1 h-20 sm:h-24 md:h-28 bg-white/60 rotate-45"></div>
                  </div>
                </div>
              </div>

              {/* Title */}
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-center text-white mb-2 sm:mb-3 px-2">
                Out of Hearts!
              </h2>

              {/* Description */}
              <p className="text-center text-white/90 mb-5 sm:mb-6 text-sm sm:text-base leading-relaxed px-2">
                You need hearts to unlock more lessons. Get hearts to continue your learning journey! 💖
              </p>

              {/* Hearts Info */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 mb-5 sm:mb-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-white/80 text-sm font-semibold">Your Hearts:</span>
                  <div className="flex items-center gap-1">
                    <Heart className="w-5 h-5 text-white/40 fill-white/40" />
                    <span className="text-2xl font-black text-white">0</span>
                    <span className="text-white/60 text-sm">/ 5</span>
                  </div>
                </div>
                <p className="text-xs text-white/70 text-center">
                  ⏰ Hearts refill over time or can be purchased instantly
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 sm:space-y-4">
                {/* Get Hearts Button */}
                <button
                  onClick={onGetHearts}
                  className="w-full py-3 sm:py-4 px-6 bg-white text-rose-600 hover:bg-rose-50 rounded-full font-bold text-sm sm:text-base shadow-lg transition-all flex items-center justify-center gap-2 hover:scale-105 transform active:scale-95 touch-manipulation min-h-[48px]"
                >
                  <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                  Get Hearts Now
                </button>

                {/* Wait Button */}
                <button
                  onClick={onClose}
                  className="w-full py-3 sm:py-4 px-6 bg-white/10 backdrop-blur-sm rounded-full font-semibold text-sm sm:text-base text-white hover:bg-white/20 transition-all active:scale-95 touch-manipulation min-h-[48px]"
                >
                  I'll Wait
                </button>
              </div>

              {/* Additional Info */}
              <div className="mt-4 sm:mt-5 text-center">
                <p className="text-xs text-white/60">
                  💡 Tip: Complete quizzes perfectly to earn bonus hearts!
                </p>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
