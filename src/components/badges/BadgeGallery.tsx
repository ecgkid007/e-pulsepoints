/**
 * Badge Gallery - Display All Badges (Locked & Unlocked)
 * 
 * Features:
 * - Grid layout with locked/unlocked badges
 * - Progress indicators
 * - Click to view badge details
 * - Filter by category
 * - Beautiful animations
 */

import React, { useEffect, useState } from 'react';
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
  Lock,
  CheckCircle,
  Filter
} from 'lucide-react';
import { CORE_BADGES, Badge, RARITY_COLORS } from '@/data/badges';
import { getUserBadgeProgress, UserBadgeProgress } from '@/services/badgeService';
import { useAuth } from '@/hooks/useAuth';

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

interface BadgeGalleryProps {
  onBadgeClick?: (badge: Badge, isUnlocked: boolean) => void;
}

export const BadgeGallery: React.FC<BadgeGalleryProps> = ({ onBadgeClick }) => {
  const { user } = useAuth();
  const [badgeProgress, setBadgeProgress] = useState<UserBadgeProgress | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.uid) {
      loadBadgeProgress();
    }
  }, [user?.uid]);

  const loadBadgeProgress = async () => {
    if (!user?.uid) return;

    try {
      setLoading(true);
      const progress = await getUserBadgeProgress(user.uid);
      setBadgeProgress(progress);
    } catch (error) {
      console.error('❌ Error loading badge progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { id: 'all', label: 'All Badges', icon: Trophy },
    { id: 'learning', label: 'Learning', icon: GraduationCap },
    { id: 'quiz', label: 'Quizzes', icon: Star },
    { id: 'algorithm', label: 'Algorithms', icon: Activity },
    { id: 'reels', label: 'Reels', icon: Video },
    { id: 'dedication', label: 'Dedication', icon: Flame }
  ];

  const filteredBadges = selectedCategory === 'all'
    ? CORE_BADGES
    : CORE_BADGES.filter(badge => badge.category === selectedCategory);

  const unlockedCount = badgeProgress?.unlockedBadges.length || 0;
  const totalCount = CORE_BADGES.length;
  const completionPercentage = Math.round((unlockedCount / totalCount) * 100);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-600">Loading badges...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      {/* Header */}
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Title & Progress */}
        <div className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2"
          >
            <h1 className="text-4xl font-bold text-gray-900">
              🏆 Badge Collection
            </h1>
            <p className="text-gray-600">
              Unlock badges by completing lessons, quizzes, and algorithms
            </p>
          </motion.div>

          {/* Progress Stats */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-block bg-white rounded-2xl shadow-lg p-6 space-y-4"
          >
            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">{unlockedCount}</div>
                <div className="text-sm text-gray-600">Unlocked</div>
              </div>
              <div className="w-px h-12 bg-gray-300" />
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-400">{totalCount - unlockedCount}</div>
                <div className="text-sm text-gray-600">Locked</div>
              </div>
              <div className="w-px h-12 bg-gray-300" />
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">{completionPercentage}%</div>
                <div className="text-sm text-gray-600">Complete</div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${completionPercentage}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"
              />
            </div>
          </motion.div>
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {categories.map(category => {
            const CategoryIcon = category.icon;
            const isActive = selectedCategory === category.id;

            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-xl font-semibold whitespace-nowrap transition-all
                  ${isActive
                    ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:bg-gray-50 shadow'
                  }
                `}
              >
                <CategoryIcon className="w-4 h-4" />
                <span>{category.label}</span>
              </button>
            );
          })}
        </div>

        {/* Badge Grid */}
        <motion.div
          layout
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
        >
          {filteredBadges.map((badge, index) => {
            const isUnlocked = badgeProgress?.unlockedBadges.includes(badge.id) || false;
            const IconComponent = ICON_MAP[badge.icon] || Trophy;
            const rarityStyle = RARITY_COLORS[badge.rarity];

            return (
              <motion.div
                key={badge.id}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => onBadgeClick?.(badge, isUnlocked)}
                className={`
                  relative bg-white rounded-2xl p-6 cursor-pointer transition-all
                  ${isUnlocked
                    ? 'shadow-lg hover:shadow-xl hover:scale-105'
                    : 'shadow opacity-60 hover:opacity-80'
                  }
                `}
              >
                {/* Locked/Unlocked Indicator */}
                <div className={`absolute top-3 right-3 ${isUnlocked ? 'text-green-500' : 'text-gray-400'}`}>
                  {isUnlocked ? (
                    <CheckCircle className="w-6 h-6" />
                  ) : (
                    <Lock className="w-6 h-6" />
                  )}
                </div>

                {/* Badge Icon */}
                <div className="flex justify-center mb-4">
                  <div className={`
                    relative w-20 h-20 rounded-full flex items-center justify-center
                    ${isUnlocked
                      ? `bg-gradient-to-br ${badge.color} ${rarityStyle.glow} shadow-xl`
                      : 'bg-gray-200'
                    }
                  `}>
                    <IconComponent 
                      className={`w-10 h-10 ${isUnlocked ? 'text-white' : 'text-gray-400'}`}
                      strokeWidth={2.5}
                    />
                  </div>
                </div>

                {/* Badge Name */}
                <h3 className={`text-center font-bold text-sm mb-1 ${isUnlocked ? 'text-gray-900' : 'text-gray-500'}`}>
                  {badge.name}
                </h3>

                {/* Rarity */}
                <div className="text-center">
                  <span className={`
                    inline-block px-2 py-0.5 rounded-full text-xs font-semibold uppercase
                    ${isUnlocked ? rarityStyle.text : 'text-gray-400'}
                  `}
                  style={{
                    background: isUnlocked ? `linear-gradient(to right, var(--tw-gradient-stops))` : '#e5e7eb'
                  }}
                  >
                    {badge.rarity}
                  </span>
                </div>

                {/* Description (truncated) */}
                <p className="text-xs text-gray-600 text-center mt-2 line-clamp-2">
                  {badge.description}
                </p>

                {/* Rewards (if unlocked) */}
                {isUnlocked && (
                  <div className="flex items-center justify-center gap-2 mt-3 pt-3 border-t border-gray-200">
                    {badge.reward.xp > 0 && (
                      <div className="text-xs font-semibold text-yellow-600">
                        +{badge.reward.xp} XP
                      </div>
                    )}
                    {badge.reward.gems > 0 && (
                      <div className="text-xs font-semibold text-blue-600">
                        +{badge.reward.gems} 💎
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}
        </motion.div>

        {/* Empty State */}
        {filteredBadges.length === 0 && (
          <div className="text-center py-12">
            <Filter className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No badges in this category yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BadgeGallery;
