/**
 * Profile Badge Display - Shows user's top badges in profile
 * 
 * Features:
 * - Top 3 badges by rarity
 * - Badge progress stats
 * - Link to full badge gallery
 * - Beautiful animations
 */

import React from 'react';
import { motion } from 'framer-motion';
import {
  Trophy,
  GraduationCap,
  Heart,
  Activity,
  Zap,
  Award,
  Video,
  Flame,
  Star,
  Crown,
  ChevronRight
} from 'lucide-react';
import { Badge, RARITY_COLORS } from '@/data/badges';

const ICON_MAP: Record<string, React.FC<any>> = {
  GraduationCap,
  Trophy,
  Heart,
  Activity,
  Zap,
  Award,
  Video,
  Flame,
  Star,
  Crown
};

interface ProfileBadgeDisplayProps {
  badges: Badge[];
  badgeStats: {
    unlocked: number;
    total: number;
    percentage: number;
  };
  onViewAll?: () => void;
}

export const ProfileBadgeDisplay: React.FC<ProfileBadgeDisplayProps> = ({
  badges,
  badgeStats,
  onViewAll
}) => {
  if (badges.length === 0) {
    return (
      <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-[20px] shadow-lg border-2 border-amber-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold bg-gradient-to-r from-amber-600 to-yellow-600 bg-clip-text text-transparent flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-600" />
            Achievements
          </h3>
          {onViewAll && (
            <button
              onClick={onViewAll}
              className="text-sm text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
            >
              View All
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="text-center py-8">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Trophy className="w-8 h-8 text-amber-500" />
          </div>
          <p className="text-gray-700 text-sm font-medium">
            Complete lessons and quizzes to unlock badges!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-[20px] shadow-lg border-2 border-amber-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold bg-gradient-to-r from-amber-600 to-yellow-600 bg-clip-text text-transparent flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-600" />
            Achievements
          </h3>
          <p className="text-xs text-gray-600 mt-1 font-medium">
            {badgeStats.unlocked} of {badgeStats.total} unlocked ({badgeStats.percentage}%)
          </p>
        </div>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-sm text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 transition-colors"
          >
            View All
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden mb-6">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${badgeStats.percentage}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"
        />
      </div>

      {/* Badge Display */}
      <div className="grid grid-cols-3 gap-4">
        {badges.map((badge, index) => {
          const IconComponent = ICON_MAP[badge.icon] || Trophy;
          const rarityStyle = RARITY_COLORS[badge.rarity];

          return (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              {/* Badge Icon */}
              <div
                className={`
                  aspect-square rounded-2xl flex items-center justify-center
                  bg-gradient-to-br ${badge.color} ${rarityStyle.glow} shadow-lg
                  cursor-pointer hover:scale-105 transition-transform
                `}
                title={badge.name}
              >
                <IconComponent className="w-1/2 h-1/2 text-white" strokeWidth={2.5} />
              </div>

              {/* Badge Name (truncated) */}
              <p className="text-xs font-semibold text-gray-900 text-center mt-2 line-clamp-1">
                {badge.name}
              </p>

              {/* Rarity Badge */}
              <div className="flex justify-center mt-1">
                <span
                  className={`
                    text-xs px-2 py-0.5 rounded-full font-bold uppercase
                    ${rarityStyle.text} ${rarityStyle.border}
                  `}
                  style={{
                    background: `linear-gradient(to right, var(--tw-gradient-stops))`
                  }}
                >
                  {badge.rarity}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Empty slots if less than 3 badges */}
      {badges.length < 3 && (
        <div className="grid grid-cols-3 gap-4 mt-4">
          {Array.from({ length: 3 - badges.length }).map((_, index) => (
            <div key={`empty-${index}`} className="text-center">
              <div className="aspect-square rounded-2xl bg-gray-100 flex items-center justify-center">
                <Trophy className="w-1/3 h-1/3 text-gray-300" />
              </div>
              <p className="text-xs text-gray-400 mt-2">Locked</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProfileBadgeDisplay;
