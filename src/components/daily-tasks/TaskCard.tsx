import React from 'react';
import { motion } from 'framer-motion';
import { Check, Lock, Trophy, Zap, BookOpen, Target, Heart, Star, ArrowRight, PlayCircle, Brain, Calendar } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { DailyTaskDefinition } from '@/types/daily-tasks';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: DailyTaskDefinition;
  onClaim?: () => void;
  onNavigate?: (target: string) => void;
  disabled?: boolean;
  compact?: boolean;
}

const categoryColors = {
  quick: 'bg-green-500/10 text-green-600 border-green-500/20',
  core: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  challenge: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
  streak: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
  weekly: 'bg-pink-500/10 text-pink-600 border-pink-500/20'
};

const categoryIcons = {
  quick: Zap,
  core: BookOpen,
  challenge: Target,
  streak: Heart,
  weekly: Star
};

export function TaskCard({ task, onClaim, onNavigate, disabled = false, compact = false }: TaskCardProps) {
  const progressPercentage = (task.progress / task.requirement.target) * 100;
  const CategoryIcon = categoryIcons[task.category];

  // Get action button config based on task type
  const getActionButton = () => {
    if (task.completed) return null;

    switch (task.taskType) {
      case 'quiz':
        return {
          label: 'Start Quiz',
          icon: PlayCircle,
          target: 'ecg-simulator',
          variant: 'default' as const
        };
      case 'lesson':
        return {
          label: 'Start Lesson',
          icon: BookOpen,
          target: 'learn',
          variant: 'default' as const
        };
      case 'algorithm':
        return {
          label: 'Study Algorithm',
          icon: Brain,
          target: 'algorithms',
          variant: 'default' as const
        };
      case 'event':
        return {
          label: 'Join Event',
          icon: Calendar,
          target: 'events',
          variant: 'default' as const
        };
      case 'video':
        return {
          label: 'Watch Video',
          icon: PlayCircle,
          target: 'learn',
          variant: 'outline' as const
        };
      case 'flashcard':
        return {
          label: 'Study Cards',
          icon: Zap,
          target: 'learn',
          variant: 'outline' as const
        };
      case 'case':
        return {
          label: 'Study Case',
          icon: BookOpen,
          target: 'learn',
          variant: 'outline' as const
        };
      case 'score':
        return {
          label: 'Practice Quiz',
          icon: PlayCircle,
          target: 'ecg-simulator',
          variant: 'outline' as const
        };
      default:
        return null;
    }
  };

  const actionButton = getActionButton();

  const handleActionClick = () => {
    if (actionButton && onNavigate) {
      onNavigate(actionButton.target);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      className="relative"
    >
      <Card
        className={cn(
          'relative overflow-hidden transition-all',
          task.completed && 'border-green-500/50',
          disabled && 'opacity-50 cursor-not-allowed',
          !disabled && !task.completed && 'hover:shadow-lg hover:border-blue-500/30',
          // Vibrant gradient backgrounds based on category
          !task.completed && task.category === 'quick' && 'bg-gradient-to-br from-green-500/10 via-emerald-500/5 to-teal-500/10',
          !task.completed && task.category === 'core' && 'bg-gradient-to-br from-blue-500/10 via-cyan-500/5 to-sky-500/10',
          !task.completed && task.category === 'challenge' && 'bg-gradient-to-br from-purple-500/10 via-pink-500/5 to-fuchsia-500/10',
          !task.completed && task.category === 'streak' && 'bg-gradient-to-br from-orange-500/10 via-red-500/5 to-rose-500/10'
        )}
      >
        {/* Completion overlay with green gradient */}
        {task.completed && (
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/15 via-emerald-500/10 to-teal-500/15 z-0" />
        )}

        {/* Category accent bar */}
        <div
          className={cn(
            'absolute top-0 left-0 right-0 h-1',
            task.category === 'quick' && 'bg-gradient-to-r from-green-500 to-emerald-500',
            task.category === 'core' && 'bg-gradient-to-r from-blue-500 to-cyan-500',
            task.category === 'challenge' && 'bg-gradient-to-r from-purple-500 to-pink-500',
            task.category === 'streak' && 'bg-gradient-to-r from-orange-500 to-red-500'
          )}
        />

        <CardContent className={cn('relative z-10', compact ? 'p-3' : 'p-4')}>
          <div className="flex items-start gap-3">
            {/* Icon */}
            <motion.div
              whileHover={{ rotate: task.completed ? 0 : 5, scale: 1.05 }}
              className={cn(
                'flex-shrink-0 w-10 h-10 md:w-14 md:h-14 rounded-2xl flex items-center justify-center text-xl md:text-2xl shadow-lg',
                categoryColors[task.category],
                task.completed && 'bg-green-500/20 border-green-500/30'
              )}
            >
              {task.completed ? (
                <Check className="w-7 h-7 text-green-600" />
              ) : (
                <span>{task.icon}</span>
              )}
            </motion.div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              {/* Header */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1 min-w-0">
                  <h3
                    className={cn(
                      'font-bold text-sm md:text-base',
                      task.completed ? 'text-green-600' : 'text-foreground'
                    )}
                  >
                    {task.title}
                  </h3>
                  {!compact && (
                    <p className="text-xs md:text-sm text-muted-foreground mt-1 line-clamp-2">
                      {task.description}
                    </p>
                  )}
                </div>

                {/* Category badge */}
                <Badge
                  variant="outline"
                  className={cn('flex-shrink-0 text-xs font-semibold', categoryColors[task.category])}
                >
                  <CategoryIcon className="w-3 h-3 mr-1" />
                  {task.category}
                </Badge>
              </div>

              {/* Progress bar */}
              {!task.completed && (
                <div className="space-y-2 mb-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground font-medium">
                      {task.progress} / {task.requirement.target} {task.requirement.type === 'count' ? 'completed' : ''}
                    </span>
                    <span className="font-bold text-blue-600">{Math.round(progressPercentage)}%</span>
                  </div>
                  <Progress 
                    value={progressPercentage} 
                    className={cn(
                      'h-2.5',
                      task.category === 'quick' && '[&>div]:bg-green-500',
                      task.category === 'core' && '[&>div]:bg-blue-500',
                      task.category === 'challenge' && '[&>div]:bg-purple-500',
                      task.category === 'streak' && '[&>div]:bg-orange-500'
                    )}
                  />
                </div>
              )}

              {/* Rewards & Actions */}
              <div className="flex items-center justify-between mt-2 gap-2">
                {/* Rewards */}
                <div className="flex items-center gap-2">
                  {task.rewards.gems > 0 && (
                    <motion.div 
                      whileHover={{ scale: 1.1 }}
                      className="flex items-center gap-1 bg-yellow-500/10 px-2 py-1 rounded-lg border border-yellow-500/20"
                    >
                      <span className="text-sm">💎</span>
                      <span className="font-bold text-xs">{task.rewards.gems}</span>
                    </motion.div>
                  )}
                  {task.rewards.xp > 0 && (
                    <motion.div 
                      whileHover={{ scale: 1.1 }}
                      className="flex items-center gap-1 bg-blue-500/10 px-2 py-1 rounded-lg border border-blue-500/20"
                    >
                      <Star className="w-3.5 h-3.5 text-blue-500" />
                      <span className="font-bold text-xs text-blue-600">{task.rewards.xp}</span>
                    </motion.div>
                  )}
                  {task.rewards.badge && (
                    <motion.div 
                      whileHover={{ scale: 1.1 }}
                      className="flex items-center gap-1 bg-purple-500/10 px-2 py-1 rounded-lg border border-purple-500/20"
                    >
                      <Trophy className="w-3.5 h-3.5 text-purple-500" />
                      <span className="font-bold text-xs text-purple-600">{task.rewards.badge}</span>
                    </motion.div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  {/* Claim button - only show if completed and NOT claimed */}
                  {task.completed && !task.rewardClaimed && onClaim && (
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Button
                        onClick={onClaim}
                        disabled={disabled}
                        size="sm"
                        className="bg-green-500 hover:bg-green-600 text-white font-semibold shadow-lg"
                      >
                        <Trophy className="w-4 h-4 mr-1.5" />
                        Claim Rewards
                      </Button>
                    </motion.div>
                  )}

                  {/* Show "Claimed" badge if rewards have been claimed */}
                  {task.completed && task.rewardClaimed && (
                    <div className="flex items-center gap-1.5 text-green-600 font-semibold px-3 py-1.5 bg-green-500/10 rounded-lg border border-green-500/20">
                      <Check className="w-4 h-4" />
                      Claimed
                    </div>
                  )}

                  {/* Show "Completed" badge if no claim handler provided */}
                  {task.completed && !task.rewardClaimed && !onClaim && (
                    <div className="flex items-center gap-1.5 text-green-600 font-semibold px-3 py-1.5 bg-green-500/10 rounded-lg border border-green-500/20">
                      <Check className="w-4 h-4" />
                      Completed
                    </div>
                  )}

                  {/* Go to Action button */}
                  {!task.completed && actionButton && (
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Button
                        onClick={handleActionClick}
                        variant={actionButton.variant}
                        size="sm"
                        className="font-semibold shadow-md"
                      >
                        <actionButton.icon className="w-4 h-4 mr-1.5" />
                        {actionButton.label}
                        <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                      </Button>
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/**
 * Compact version for lists
 */
export function TaskCardCompact(props: TaskCardProps) {
  return <TaskCard {...props} compact />;
}

/**
 * Locked task card (for premium or unavailable tasks)
 */
export function TaskCardLocked({ task }: { task: DailyTaskDefinition }) {
  return (
    <Card className="opacity-60 cursor-not-allowed">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
            <Lock className="w-6 h-6 text-gray-500" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-sm text-gray-600 dark:text-gray-400">
              {task.title}
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              {task.isPremium ? 'Premium task - Unlock with subscription' : 'Locked'}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
