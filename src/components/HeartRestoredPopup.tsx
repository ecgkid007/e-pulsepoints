import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, X } from 'lucide-react';

interface HeartRestoredPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const HeartRestoredPopup: React.FC<HeartRestoredPopupProps> = ({ isOpen, onClose }) => {
  const [confetti, setConfetti] = useState<Array<{ id: number; x: number; delay: number }>>([]);

  useEffect(() => {
    if (isOpen) {
      // Prevent body scrolling when popup is open
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = '0px'; // Prevent scrollbar shift
      
      // Generate confetti pieces
      const pieces = Array.from({ length: 30 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 0.5
      }));
      setConfetti(pieces);

      // Play success sound (optional - if you have one)
      const audio = new Audio('/sounds/effects/reward.mp3');
      audio.volume = 0.3;
      audio.play().catch(() => {
        // Ignore if audio fails to play
      });
    } else {
      // Re-enable body scrolling when popup closes
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }

    return () => {
      // Cleanup on unmount
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    };
  }, [isOpen]);

  const popupContent = (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Overlay - Full screen with blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998]"
            style={{
              paddingTop: 'env(safe-area-inset-top)',
              paddingBottom: 'env(safe-area-inset-bottom)',
            }}
            onClick={onClose}
          />

          {/* Confetti Animation - Constrained to safe area */}
          <div 
            className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden"
            style={{
              paddingTop: 'env(safe-area-inset-top)',
              paddingBottom: 'env(safe-area-inset-bottom)',
            }}
          >
            {confetti.map((piece) => (
              <motion.div
                key={piece.id}
                initial={{ y: -20, x: `${piece.x}vw`, opacity: 1 }}
                animate={{
                  y: '110vh',
                  opacity: [1, 1, 0],
                  rotate: [0, 360, 720]
                }}
                transition={{
                  duration: 3,
                  delay: piece.delay,
                  ease: 'easeIn'
                }}
                className="absolute"
              >
                <Heart
                  className="w-4 h-4"
                  fill="rgb(239, 68, 68)"
                  color="rgb(239, 68, 68)"
                />
              </motion.div>
            ))}
          </div>

          {/* Main Popup Container - Centered with Flexbox */}
          <div 
            className="fixed inset-0 z-[10000] flex items-center justify-center p-4"
            style={{
              paddingTop: `calc(1rem + env(safe-area-inset-top))`,
              paddingBottom: `calc(1rem + env(safe-area-inset-bottom))`,
            }}
            onClick={onClose}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-[360px] max-h-[70vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
              style={{
                WebkitOverflowScrolling: 'touch', // Smooth scrolling on iOS
              }}
            >
              <div className="bg-gradient-to-br from-red-50 via-pink-50 to-purple-50 rounded-3xl shadow-2xl border-4 border-red-400 overflow-hidden relative">
                {/* Close Button */}
                <button
                  onClick={onClose}
                  className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/90 hover:bg-white shadow-lg transition-all hover:scale-110 active:scale-95"
                  aria-label="Close"
                >
                  <X className="w-5 h-5 text-gray-700" />
                </button>

                {/* Content */}
                <div className="p-6 sm:p-8 text-center">
                  {/* Mascot Image with Animation */}
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{
                      type: 'spring',
                      stiffness: 260,
                      damping: 20,
                      delay: 0.1
                    }}
                    className="mb-6 flex justify-center"
                  >
                    <img
                      src="/images/mascots/heart-restored.png"
                      alt="Hearts Restored Mascot"
                      className="w-32 h-32 sm:w-40 sm:h-40 object-contain drop-shadow-2xl"
                    />
                  </motion.div>

                  {/* Title with Pulse Animation */}
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.25 }}
                    className="mb-4"
                  >
                    <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-red-600 via-pink-600 to-purple-600 bg-clip-text text-transparent mb-2">
                      Hearts Restored!
                    </h2>
                    
                    {/* Heart Icons */}
                    <div className="flex justify-center gap-2 mb-4">
                      {[...Array(5)].map((_, i) => (
                        <motion.div
                          key={i}
                          initial={{ scale: 0, y: 20 }}
                          animate={{ scale: 1, y: 0 }}
                          transition={{
                            delay: 0.3 + i * 0.08,
                            type: 'spring',
                            stiffness: 400,
                            damping: 10
                          }}
                        >
                          <Heart
                            className="w-6 h-6 sm:w-7 sm:h-7"
                            fill="rgb(239, 68, 68)"
                            color="rgb(239, 68, 68)"
                          />
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>

                  {/* Description */}
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="text-gray-700 text-sm sm:text-base mb-6 font-medium px-2"
                  >
                    All 5 hearts have been restored! You're ready to continue your ECG learning journey.
                  </motion.p>

                  {/* Continue Button */}
                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    onClick={onClose}
                    className="w-full bg-gradient-to-r from-red-500 via-pink-500 to-purple-500 hover:from-red-600 hover:via-pink-600 hover:to-purple-600 active:scale-[0.98] text-white font-bold py-3 sm:py-4 px-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 text-sm sm:text-base"
                  >
                    Continue Learning! 🎉
                  </motion.button>

                  {/* Extra Info */}
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                    className="text-xs sm:text-sm text-gray-500 mt-4"
                  >
                    Hearts regenerate every 24 hours at midnight
                  </motion.p>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );

  // Render at root level using portal
  return typeof document !== 'undefined' 
    ? createPortal(popupContent, document.body)
    : null;
};

export default HeartRestoredPopup;
