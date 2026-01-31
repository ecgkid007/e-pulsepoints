import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Gift, X } from 'lucide-react';

interface TaskCompletionNotificationProps {
  show: boolean;
  taskTitle?: string;
  taskIcon?: string;
  gems?: number;
  xp?: number;
  onClose: () => void;
  onClick?: () => void;
}

export const TaskCompletionNotification: React.FC<TaskCompletionNotificationProps> = ({
  show,
  taskTitle = 'Task Completed!',
  taskIcon = '✅',
  gems = 0,
  xp = 0,
  onClose,
  onClick
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (show) {
      setIsVisible(true);
      // Auto-dismiss after 5 seconds
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onClose, 300); // Wait for animation to complete
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  const handleClick = () => {
    if (onClick) {
      setIsVisible(false);
      setTimeout(() => {
        onClose();
        onClick();
      }, 300);
    }
  };

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsVisible(false);
    setTimeout(onClose, 300);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ 
            type: 'spring', 
            stiffness: 260, 
            damping: 20 
          }}
          className={`fixed top-20 right-2 sm:right-4 z-50 ${onClick ? 'cursor-pointer' : ''}`}
          onClick={handleClick}
        >
          {/* Main notification card - responsive width */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-400 rounded-2xl shadow-2xl p-3 sm:p-4 w-[calc(100vw-16px)] sm:min-w-[320px] max-w-[400px]">
            {/* Header with close button */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-full w-10 h-10 flex items-center justify-center shadow-lg">
                  <span className="text-2xl">{taskIcon}</span>
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 text-sm">Daily Task Complete!</h3>
                  <p className="text-xs text-green-600">{taskTitle}</p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Rewards section */}
            <div className="flex items-center gap-3 mb-3">
              {gems > 0 && (
                <div className="flex items-center gap-1.5 bg-yellow-100 border border-yellow-300 rounded-full px-3 py-1.5">
                  <Gift className="w-4 h-4 text-yellow-600" />
                  <span className="text-sm font-bold text-yellow-700">+{gems} Gems</span>
                </div>
              )}
              {xp > 0 && (
                <div className="flex items-center gap-1.5 bg-blue-100 border border-blue-300 rounded-full px-3 py-1.5">
                  <Trophy className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-bold text-blue-700">+{xp} XP</span>
                </div>
              )}
            </div>

            {/* Call to action */}
            {onClick && (
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg p-3 text-center">
                <p className="text-white font-semibold text-sm mb-1">
                  🎁 Click to claim your rewards!
                </p>
                <p className="text-green-100 text-xs">
                  Go to Daily Tasks →
                </p>
              </div>
            )}

            {!onClick && (
              <div className="bg-green-100 rounded-lg p-2 text-center">
                <p className="text-green-700 text-xs font-medium">
                  Visit Daily Tasks to claim more rewards!
                </p>
              </div>
            )}
          </div>

          {/* Animated glow effect */}
          <motion.div
            className="absolute inset-0 rounded-2xl bg-gradient-to-r from-green-400/20 to-emerald-500/20 blur-xl -z-10"
            animate={{
              scale: [1, 1.05, 1],
              opacity: [0.5, 0.8, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TaskCompletionNotification;
