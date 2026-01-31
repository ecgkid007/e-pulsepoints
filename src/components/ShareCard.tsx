/**
 * ShareCard Component
 * Beautiful, shareable achievement cards for social media
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Star, Flame, Target, Award, Zap, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ShareableContent } from '@/services/socialShare.service';

interface ShareCardProps {
  content: ShareableContent;
  className?: string;
}

const iconMap = {
  achievement: Trophy,
  badge: Award,
  score: Target,
  streak: Flame,
  lesson: Star,
  rank: Award,
  milestone: Zap
};

export function ShareCard({ content, className }: ShareCardProps) {
  const Icon = iconMap[content.type];
  const colors = content.colors || {
    primary: '#3b82f6',
    secondary: '#60a5fa',
    accent: '#93c5fd'
  };

  return (
    <div
      id="share-card"
      className={cn(
        'relative w-full max-w-md mx-auto rounded-3xl overflow-hidden shadow-2xl',
        className
      )}
      style={{
        background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 50%, ${colors.accent} 100%)`
      }}
    >
      {/* Decorative Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-64 h-64 rounded-full bg-white blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full bg-white blur-3xl translate-x-1/2 translate-y-1/2" />
      </div>

      {/* Content */}
      <div className="relative z-10 p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          {/* App Logo/Name */}
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" fill="white" />
            </div>
            <span className="text-white font-bold text-lg">PulsePoints</span>
          </div>

          {/* Date */}
          {content.metadata?.date && (
            <span className="text-white/80 text-sm">
              {new Date(content.metadata.date).toLocaleDateString()}
            </span>
          )}
        </div>

        {/* Main Achievement Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 10 }}
          className="flex justify-center"
        >
          <div className="w-28 h-28 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border-4 border-white/40 shadow-xl">
            <Icon className="w-16 h-16 text-white" strokeWidth={2} />
          </div>
        </motion.div>

        {/* Title & Description */}
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-white leading-tight">
            {content.title}
          </h2>
          <p className="text-white/90 text-lg">
            {content.description}
          </p>
        </div>

        {/* Stats Grid */}
        {content.stats && content.stats.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            {content.stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                className="bg-white/15 backdrop-blur-md rounded-2xl p-4 text-center border border-white/20"
              >
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div className="text-white/70 text-xs uppercase tracking-wide mb-1">
                  {stat.label}
                </div>
                <div className="text-white font-bold text-xl">
                  {stat.value}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* User Info */}
        {content.metadata && (
          <div className="flex items-center justify-center gap-6 pt-4 border-t border-white/20">
            {content.metadata.username && (
              <div className="text-center">
                <div className="text-white/70 text-xs uppercase tracking-wide">User</div>
                <div className="text-white font-semibold">{content.metadata.username}</div>
              </div>
            )}
            {content.metadata.rank && (
              <div className="text-center">
                <div className="text-white/70 text-xs uppercase tracking-wide">Rank</div>
                <div className="text-white font-semibold">{content.metadata.rank}</div>
              </div>
            )}
            {content.metadata.xp !== undefined && (
              <div className="text-center">
                <div className="text-white/70 text-xs uppercase tracking-wide">Total XP</div>
                <div className="text-white font-semibold flex items-center gap-1">
                  <Star className="w-4 h-4" />
                  {content.metadata.xp}
                </div>
              </div>
            )}
            {content.metadata.gems !== undefined && (
              <div className="text-center">
                <div className="text-white/70 text-xs uppercase tracking-wide">Gems</div>
                <div className="text-white font-semibold flex items-center gap-1">
                  💎 {content.metadata.gems}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer CTA */}
        <div className="text-center pt-4">
          <div className="text-white/80 text-sm font-medium">
            🚀 Join me on ECGKid PulsePoints
          </div>
          <div className="text-white/60 text-xs mt-1">
            pulsepoints.app
          </div>
        </div>
      </div>
    </div>
  );
}
