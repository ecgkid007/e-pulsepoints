import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Diamond, Zap, Settings } from 'lucide-react';

interface LessonHeroHeaderProps {
  gems: number;
  hearts: number;
  pulsePoints: number;
  xp: number;
  maxXp: number;
  userName?: string;
  userAvatar?: string;
  onSettingsClick?: () => void;
  className?: string;
}

/**
 * LessonHeroHeader - Compact hero with gradient header
 * Shows circular XP meter on left, mascot on right, and key KPIs
 * Mobile-first design with responsive layout
 */
export const LessonHeroHeader: React.FC<LessonHeroHeaderProps> = ({
  gems,
  hearts,
  pulsePoints,
  xp,
  maxXp,
  userName = 'Student',
  userAvatar,
  onSettingsClick,
  className = '',
}) => {
  // Calculate XP percentage for circular progress
  const xpPercentage = Math.min((xp / maxXp) * 100, 100);
  const circumference = 2 * Math.PI * 45; // radius = 45
  const strokeDashoffset = circumference - (xpPercentage / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl shadow-xl backdrop-blur-sm border border-white/10 p-4 md:p-6 ${className}`}
    >
      <div className="flex items-center justify-between gap-4">
        {/* Left: XP Circular Progress */}
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
          className="relative"
        >
          <svg className="w-20 h-20 md:w-24 md:h-24 transform -rotate-90">
            {/* Background circle */}
            <circle
              cx="50%"
              cy="50%"
              r="45"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="6"
              fill="none"
            />
            {/* Progress circle */}
            <motion.circle
              cx="50%"
              cy="50%"
              r="45"
              stroke="url(#xpGradient)"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
            {/* Gradient definition */}
            <defs>
              <linearGradient id="xpGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
          </svg>
          {/* XP Text in center */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-white font-bold text-lg md:text-xl">{xp}</span>
            <span className="text-white/80 text-xs">XP</span>
          </div>
        </motion.div>

        {/* Center: KPI Cards */}
        <div className="flex-1 grid grid-cols-3 gap-2 md:gap-3">
          {/* Gems */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/20 backdrop-blur-sm rounded-2xl p-2 md:p-3 border border-white/30 shadow-lg"
          >
            <div className="flex flex-col items-center gap-1">
              <Diamond className="w-5 h-5 md:w-6 md:h-6 text-cyan-200" fill="currentColor" />
              <span className="text-white font-bold text-sm md:text-base">{gems}</span>
              <span className="text-white/70 text-xs hidden md:block">Gems</span>
            </div>
          </motion.div>

          {/* Hearts */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white/20 backdrop-blur-sm rounded-2xl p-2 md:p-3 border border-white/30 shadow-lg"
          >
            <div className="flex flex-col items-center gap-1">
              <Heart className="w-5 h-5 md:w-6 md:h-6 text-red-300" fill="currentColor" />
              <span className="text-white font-bold text-sm md:text-base">{hearts}</span>
              <span className="text-white/70 text-xs hidden md:block">Hearts</span>
            </div>
          </motion.div>

          {/* PulsePoints */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/20 backdrop-blur-sm rounded-2xl p-2 md:p-3 border border-white/30 shadow-lg"
          >
            <div className="flex flex-col items-center gap-1">
              <Zap className="w-5 h-5 md:w-6 md:h-6 text-yellow-300" fill="currentColor" />
              <span className="text-white font-bold text-sm md:text-base">{pulsePoints}</span>
              <span className="text-white/70 text-xs hidden md:block">PP</span>
            </div>
          </motion.div>
        </div>

        {/* Right: Mascot & Settings */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
          className="flex items-center gap-2"
        >
          {/* Mascot/Avatar */}
          <div className="relative">
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-white/30 backdrop-blur-sm border-2 border-white/50 shadow-lg overflow-hidden">
              {userAvatar ? (
                <img
                  src={userAvatar}
                  alt={userName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src="/images/mascot/dr-pulse-happy.png"
                  alt="Dr. Pulse"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback to initials
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              )}
              {!userAvatar && (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-indigo-400 to-purple-500 text-white font-bold text-lg">
                  {userName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          </div>

          {/* Settings Icon */}
          {onSettingsClick && (
            <button
              onClick={onSettingsClick}
              className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center hover:bg-white/30 transition-all active:scale-95"
              aria-label="Settings"
            >
              <Settings className="w-4 h-4 md:w-5 md:h-5 text-white" />
            </button>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default LessonHeroHeader;
