import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Trophy, Target, Zap, RefreshCw, Calendar, TrendingUp, Star, Clock, Search, FastForward, Gift, User, Heart, Diamond, Crown } from 'lucide-react';
import { useDailyTasks } from '@/hooks/useDailyTasks';
import { useTaskProgress } from '@/hooks/useTaskProgress';
import { TaskCard, TaskCardCompact } from './TaskCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/use-toast';
import RewardPopup from '@/components/RewardPopup';
import type { RewardNotification } from '@/stores/rewardStore';

interface DailyTasksScreenProps {
  onNavigate?: (target: string) => void;
  onShowLogin?: () => void;
}

/**
 * Custom hook for countdown timer to midnight
 */
function useCountdownToMidnight() {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setHours(24, 0, 0, 0); // Next midnight
      
      const diff = tomorrow.getTime() - now.getTime();
      
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
    };

    updateTimer(); // Initial update
    const interval = setInterval(updateTimer, 1000); // Update every second

    return () => clearInterval(interval);
  }, []);

  return timeLeft;
}

export function DailyTasksScreen({ onNavigate, onShowLogin }: DailyTasksScreenProps = {}) {
  const {
    tasks,
    progress,
    summary,
    loading,
    error,
    isGuestUser,
    refreshTasks,
    claimReward,
    getCompletedTasks,
    getIncompleteTasks,
    getTasksByCategory
  } = useDailyTasks();

  const { trackLogin } = useTaskProgress();
  const [currentReward, setCurrentReward] = useState<RewardNotification | null>(null);
  const [hiddenTasks, setHiddenTasks] = useState<Set<string>>(new Set());
  const timeUntilRefresh = useCountdownToMidnight();

  // Navigation handler - maps task targets to actual routes
  const handleNavigate = (target: string) => {
    const routeMap: Record<string, string> = {
      'ecg-simulator': 'ecg-simulator',
      'learn': 'learn',
      'ecg-lessons': 'learn',
      'algorithms': 'algorithms',
      'events': 'events',
      'community': 'community',
      'shop': 'shop',
      'downloads': 'downloads',
      'progress': 'progress',
      'home': 'home'
    };

    const route = routeMap[target] || 'home';
    console.log(`🎯 DailyTasksScreen navigating: ${target} → ${route}`);
    
    if (onNavigate) {
      onNavigate(route);
    } else {
      // Fallback for standalone usage
      window.location.href = `/${route}`;
    }
  };

  // Hide claimed task
  const hideTask = (taskId: string) => {
    setHiddenTasks(prev => new Set(prev).add(taskId));
  };

  // Get navigation target based on task type
  const getTaskTarget = (task: any): string => {
    switch (task.taskType) {
      case 'quiz':
      case 'score':
      case 'boost-mode':
        return 'ecg-simulator';
      case 'lesson':
      case 'learn-mode':
      case 'video':
      case 'flashcard':
      case 'case':
      case 'ecg-lesson':
        return 'learn';
      case 'algorithm':
        return 'algorithms';
      case 'event':
        return 'events';
      case 'community':
        return 'community';
      case 'shop':
      case 'purchase':
      case 'digital-product':
        return 'downloads';
      default:
        return 'home';
    }
  };

  // Track login on mount
  useEffect(() => {
    trackLogin();
  }, [trackLogin]);

  // Handle claim reward with popup (gems only)
  const handleClaimReward = async (task: any) => {
    const result = await claimReward(task.id);
    
    if (result.success && result.rewards) {
      // Show gems popup only
      if (result.rewards.gems > 0) {
        setCurrentReward({
          id: `gems-${Date.now()}`,
          type: 'gems',
          amount: result.rewards.gems,
          source: task.id,
          timestamp: Date.now()
        });
      }
      
      // Note: Task will automatically update to show "Claimed" state
      // Users can manually dismiss tasks using the X button
    }
  };

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (error) {
    return (
      <div className="container mx-auto p-4">
        <Card className="border-red-500/50 bg-red-500/10">
          <CardContent className="p-6 text-center">
            <p className="text-red-600 mb-4">Failed to load daily tasks</p>
            <Button onClick={refreshTasks} variant="outline">
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Get all completed tasks for counting (don't filter hidden ones)
  const allCompletedTasks = getCompletedTasks();
  // Get visible completed tasks for display
  const visibleCompletedTasks = allCompletedTasks.filter(task => !hiddenTasks.has(task.id));
  const incompleteTasks = getIncompleteTasks();
  const completionPercentage = summary ? summary.completionRate : 0;

  const quickWins = getTasksByCategory('quick');
  const coreActivities = getTasksByCategory('core');
  const challenges = getTasksByCategory('challenge');
  const streaks = getTasksByCategory('streak');
  const bonusTasks = getTasksByCategory('bonus');

  return (
    <div className="container mx-auto p-4 pb-20 space-y-6">
      {/* 🎨 New Duolingo-Inspired Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-500 to-purple-600 p-4 sm:p-6 shadow-xl"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-white/5" />
        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {/* Dr. Pulse waving icon */}
              <div className="bg-white/20 backdrop-blur-lg p-2 rounded-2xl shadow-lg">
                <div className="relative">
                  <Target className="h-6 w-6 sm:h-8 sm:w-8 text-white drop-shadow-lg" />
                </div>
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white flex items-center gap-2 drop-shadow-lg">
                  🎯 Daily Tasks
                </h1>
                <p className="text-white/90 text-sm sm:text-base drop-shadow">
                  {new Date().toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>
            
            {/* Dr. Pulse waving on right */}
            <div className="hidden sm:flex items-center gap-4">
              <div className="bg-white/15 backdrop-blur-lg p-3 rounded-2xl">
                <User className="h-6 w-6 text-white" />
                <div className="absolute -top-1 -right-1 text-xs">👋</div>
              </div>
              
              {/* Small circular refresh button */}
              <Button 
                onClick={refreshTasks} 
                variant="ghost" 
                size="sm"
                className="bg-white/20 hover:bg-white/30 text-white border-white/30 rounded-full h-10 w-10 p-0"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Timer chip - soft pastel style */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-4 flex items-center justify-center sm:justify-start"
          >
            <div className="bg-white/15 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-white/80" />
                <span className="text-white/90 text-sm font-medium">
                  New tasks in:
                </span>
                <span className="bg-pink-100/90 text-[#0A2142] px-2 py-1 rounded-full text-xs font-bold">
                  {timeUntilRefresh}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Guest User Sign-In Banner */}
      {isGuestUser && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-2 border-yellow-500/50 bg-gradient-to-r from-yellow-50 via-amber-50 to-orange-50 dark:from-yellow-950/20 dark:via-amber-950/20 dark:to-orange-950/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-yellow-500/20 flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-yellow-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-base text-yellow-900 dark:text-yellow-100">
                    Sign In to Earn Rewards! 💎
                  </h3>
                  <p className="text-sm text-yellow-800/80 dark:text-yellow-200/80 mt-0.5">
                    Gems and XP are only awarded to authenticated users. Sign in to start earning!
                  </p>
                </div>
                <Button
                  onClick={() => onShowLogin?.()}
                  size="sm"
                  className="flex-shrink-0 bg-yellow-600 hover:bg-yellow-700 text-white"
                >
                  Sign In
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* ⭐ Task Summary Row - Duolingo Style Chips */}
      <div className="block md:hidden">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {/* Progress Chip */}
            <div className="bg-white rounded-full px-3 py-2 shadow-sm border border-gray-100 flex items-center gap-2 flex-shrink-0">
              <span className="text-lg">🔥</span>
              <div className="flex flex-col">
                <span className="font-bold text-sm text-gray-800">{allCompletedTasks.length}/{tasks.length}</span>
                <span className="text-xs text-gray-500">Progress</span>
              </div>
            </div>

            {/* Gems Chip */}
            <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-full px-3 py-2 shadow-sm border border-yellow-200 flex items-center gap-2 flex-shrink-0">
              <Diamond className="w-4 h-4 text-yellow-600" />
              <div className="flex flex-col">
                <span className="font-bold text-sm text-yellow-700">{progress?.totalGemsEarned || 0}</span>
                <span className="text-xs text-yellow-600">Gems</span>
              </div>
            </div>

            {/* XP Chip */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-full px-3 py-2 shadow-sm border border-blue-200 flex items-center gap-2 flex-shrink-0">
              <Star className="w-4 h-4 text-blue-600" />
              <div className="flex flex-col">
                <span className="font-bold text-sm text-blue-700">{progress?.totalXPEarned || 0}</span>
                <span className="text-xs text-blue-600">XP</span>
              </div>
            </div>

            {/* Streak Chip */}
            <div className={`rounded-full px-3 py-2 shadow-sm border flex items-center gap-2 flex-shrink-0 ${
              (progress?.currentStreak || 0) > 0 
                ? 'bg-gradient-to-br from-orange-50 to-red-50 border-orange-200' 
                : 'bg-gray-50 border-gray-200 opacity-60'
            }`}>
              <Flame className={`w-4 h-4 ${
                (progress?.currentStreak || 0) > 0 ? 'text-orange-600' : 'text-gray-400'
              }`} />
              <div className="flex flex-col">
                <span className={`font-bold text-sm ${
                  (progress?.currentStreak || 0) > 0 ? 'text-orange-700' : 'text-gray-500'
                }`}>{progress?.currentStreak || 0}</span>
                <span className={`text-xs ${
                  (progress?.currentStreak || 0) > 0 ? 'text-orange-600' : 'text-gray-400'
                }`}>Streak</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Desktop: Duolingo-style Grid Layout */}
      <div className="hidden md:grid md:grid-cols-4 gap-4">
        {/* Progress Card */}
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-blue-50 to-indigo-50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-600 flex items-center gap-2">
                <Target className="w-4 h-4 text-blue-600" />
                Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-blue-600">{allCompletedTasks.length}</span>
                  <span className="text-lg text-gray-500">/ {tasks.length}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-blue-400 to-blue-600 h-2 rounded-full transition-all duration-500 ease-out" 
                    style={{ width: `${(allCompletedTasks.length / tasks.length) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500">
                  {Math.round((allCompletedTasks.length / tasks.length) * 100)}% completed
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Gems Card */}
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
          <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-yellow-50 to-amber-50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-600 flex items-center gap-2">
                <Diamond className="w-4 h-4 text-yellow-600" />
                Gems Today
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-3xl font-bold text-yellow-600">{progress?.totalGemsEarned || 0}</span>
                <Diamond className="w-5 h-5 text-yellow-500" />
              </div>
              <p className="text-xs text-gray-500">
                {summary
                  ? tasks.reduce((sum, t) => sum + t.rewards.gems, 0) - (progress?.totalGemsEarned || 0)
                  : 0}{' '}
                gems available
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* XP Card */}
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
          <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-blue-50 to-indigo-50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-600 flex items-center gap-2">
                <Star className="w-4 h-4 text-blue-600" />
                XP Today
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-3xl font-bold text-blue-600">{progress?.totalXPEarned || 0}</span>
                <Star className="w-5 h-5 text-blue-500" />
              </div>
              <p className="text-xs text-gray-500">
                {summary
                  ? tasks.reduce((sum, t) => sum + t.rewards.xp, 0) - (progress?.totalXPEarned || 0)
                  : 0}{' '}
                XP available
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Streak Card */}
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
          <Card className={`border-0 shadow-lg hover:shadow-xl transition-all duration-300 ${
            (progress?.currentStreak || 0) > 0 
              ? 'bg-gradient-to-br from-orange-50 to-red-50' 
              : 'bg-gradient-to-br from-gray-50 to-slate-50 opacity-60'
          }`}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-600 flex items-center gap-2">
                <Flame className={`w-4 h-4 ${
                  (progress?.currentStreak || 0) > 0 ? 'text-orange-600' : 'text-gray-400'
                }`} />
                Current Streak
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2 mb-2">
                <span className={`text-3xl font-bold ${
                  (progress?.currentStreak || 0) > 0 ? 'text-orange-600' : 'text-gray-400'
                }`}>{progress?.currentStreak || 0}</span>
                <span className="text-lg">🔥</span>
              </div>
              <p className="text-xs text-gray-500">
                {(progress?.currentStreak || 0) > 0 ? 'Keep it up!' : 'Start your streak today!'}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* 📌 Category Filters Row - Duolingo Pills */}
      <Tabs defaultValue="all" className="space-y-6">
        <TabsList className="flex flex-wrap gap-2 p-1 bg-gray-50 rounded-2xl h-auto">
          <TabsTrigger 
            value="all" 
            className="rounded-full px-4 py-2 text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-gray-900 flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            All
            <Badge className="ml-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs px-2 py-0.5 rounded-full">
              {tasks.length}
            </Badge>
          </TabsTrigger>
          
          <TabsTrigger 
            value="quick" 
            className="rounded-full px-4 py-2 text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-gray-900 data-[state=active]:border-2 data-[state=active]:border-green-200 flex items-center gap-2"
          >
            <FastForward className="w-4 h-4" />
            Quick
          </TabsTrigger>
          
          <TabsTrigger 
            value="core" 
            className="rounded-full px-4 py-2 text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-gray-900 data-[state=active]:border-2 data-[state=active]:border-blue-200 flex items-center gap-2"
          >
            <Target className="w-4 h-4" />
            Core
          </TabsTrigger>
          
          <TabsTrigger 
            value="challenge" 
            className="rounded-full px-4 py-2 text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-gray-900 data-[state=active]:border-2 data-[state=active]:border-orange-200 flex items-center gap-2"
          >
            <Zap className="w-4 h-4" />
            Challenge
          </TabsTrigger>
          
          <TabsTrigger 
            value="streak" 
            className="rounded-full px-4 py-2 text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-gray-900 data-[state=active]:border-2 data-[state=active]:border-red-200 flex items-center gap-2"
          >
            <Flame className="w-4 h-4" />
            Streak
          </TabsTrigger>
          
          <TabsTrigger 
            value="bonus" 
            className="rounded-full px-4 py-2 text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-gray-900 data-[state=active]:border-2 data-[state=active]:border-purple-200 flex items-center gap-2"
          >
            <Gift className="w-4 h-4" />
            Bonus
          </TabsTrigger>
        </TabsList>

        {/* 🟩 Completed Section - Duolingo Green Success Cards */}
        <TabsContent value="all" className="space-y-4">
          {allCompletedTasks.length > 0 && (
            <div>
              <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                <div className="w-1 h-6 bg-gradient-to-b from-green-400 to-emerald-500 rounded-full" />
                Completed ({allCompletedTasks.length})
              </h3>
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {visibleCompletedTasks.map((task, index) => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      {/* Green Success Card */}
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-4 border border-green-200 shadow-sm hover:shadow-md transition-all">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3 flex-1">
                            <div className="bg-green-100 rounded-full p-2 mt-1">
                              <Target className="w-4 h-4 text-green-600" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-green-600 font-semibold">✓</span>
                                <h4 className="font-bold text-gray-800 text-sm">{task.title}</h4>
                              </div>
                              <p className="text-gray-600 text-sm mb-2">{task.description}</p>
                              
                              {/* Reward badges */}
                              <div className="flex items-center gap-2">
                                {task.rewards.gems > 0 && (
                                  <div className="bg-yellow-100 border border-yellow-200 rounded-full px-2 py-1 flex items-center gap-1">
                                    <Diamond className="w-3 h-3 text-yellow-600" />
                                    <span className="text-xs font-semibold text-yellow-700">{task.rewards.gems}</span>
                                  </div>
                                )}
                                {task.rewards.xp > 0 && (
                                  <div className="bg-blue-100 border border-blue-200 rounded-full px-2 py-1 flex items-center gap-1">
                                    <Star className="w-3 h-3 text-blue-600" />
                                    <span className="text-xs font-semibold text-blue-700">{task.rewards.xp}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          {/* Action buttons */}
                          <div className="flex items-center gap-2 shrink-0">
                            {!task.rewardClaimed ? (
                              <Button
                                onClick={() => handleClaimReward(task)}
                                size="sm"
                                className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold rounded-full px-4"
                              >
                                <Trophy className="w-3 h-3 mr-1" />
                                Claim
                              </Button>
                            ) : (
                              <div className="bg-green-100 border border-green-200 rounded-full px-3 py-1">
                                <span className="text-xs font-semibold text-green-700">✓ Claimed</span>
                              </div>
                            )}
                            <Button
                              onClick={() => hideTask(task.id)}
                              variant="ghost"
                              size="sm"
                              className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full h-8 w-8 p-0"
                            >
                              ✕
                            </Button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}

          {/* 🟦 Active Tasks - Duolingo Style Cards */}
          {incompleteTasks.length > 0 && (
            <div>
              <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                <div className="w-1 h-6 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full" />
                Active Tasks ({incompleteTasks.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AnimatePresence mode="popLayout">
                  {incompleteTasks.map((task, index) => {
                    // Get card variant color based on category
                    const getCardStyle = (category: string) => {
                      switch (category) {
                        case 'quick':
                          return 'from-green-50 to-emerald-50 border-green-200';
                        case 'core':
                          return 'from-blue-50 to-indigo-50 border-blue-200';
                        case 'challenge':
                          return 'from-orange-50 to-pink-50 border-orange-200';
                        case 'streak':
                          return 'from-yellow-50 to-amber-50 border-yellow-200';
                        case 'bonus':
                          return 'from-purple-50 to-indigo-50 border-purple-200';
                        default:
                          return 'from-gray-50 to-slate-50 border-gray-200';
                      }
                    };
                    
                    const getCategoryIcon = (category: string) => {
                      switch (category) {
                        case 'quick': return <FastForward className="w-4 h-4 text-green-600" />;
                        case 'core': return <Target className="w-4 h-4 text-blue-600" />;
                        case 'challenge': return <Zap className="w-4 h-4 text-orange-600" />;
                        case 'streak': return <Flame className="w-4 h-4 text-yellow-600" />;
                        case 'bonus': return <Gift className="w-4 h-4 text-purple-600" />;
                        default: return <Target className="w-4 h-4 text-gray-600" />;
                      }
                    };

                    return (
                      <motion.div
                        key={task.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <div className={`bg-white ${getCardStyle(task.category)} rounded-xl p-5 border-2 border-gray-200 shadow-sm hover:shadow-md hover:border-blue-400 transition-all duration-300 hover:-translate-y-0.5 relative`}>
                          {/* Corner tag */}
                          <div className="absolute top-4 right-4">
                            <div className="bg-blue-50 rounded-lg px-2.5 py-1 border border-blue-200">
                              <span className="text-xs font-semibold text-blue-700">{task.category}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-start gap-4 mb-4">
                            <div className="bg-blue-50 rounded-lg p-2.5 mt-0.5 border border-blue-100">
                              {getCategoryIcon(task.category)}
                            </div>
                            <div className="flex-1 pr-20">
                              <h4 className="font-bold text-gray-900 text-base mb-1.5 leading-tight">{task.title}</h4>
                              <p className="text-gray-600 text-sm leading-relaxed">{task.description}</p>
                            </div>
                          </div>
                          
                          {/* Progress bar */}
                          <div className="mb-4 bg-gray-50 rounded-lg p-3 border border-gray-100">
                            <div className="flex items-center justify-between text-sm mb-2">
                              <span className="text-gray-700 font-semibold">Progress</span>
                              <span className="font-bold text-gray-900">
                                {task.progress || 0}/{task.requirement.target}
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                              <div 
                                className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2.5 rounded-full transition-all duration-500 ease-out" 
                                style={{ 
                                  width: `${Math.min(((task.progress || 0) / task.requirement.target) * 100, 100)}%` 
                                }}
                              />
                            </div>
                          </div>
                          
                          {/* Rewards and button */}
                          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            <div className="flex items-center gap-2">
                              {task.rewards.gems > 0 && (
                                <div className="bg-yellow-50 border-2 border-yellow-400 rounded-lg px-3 py-1.5 flex items-center gap-1.5">
                                  <Diamond className="w-4 h-4 text-yellow-600" />
                                  <span className="text-sm font-bold text-yellow-700">{task.rewards.gems}</span>
                                </div>
                              )}
                              {task.rewards.xp > 0 && (
                                <div className="bg-blue-50 border-2 border-blue-400 rounded-lg px-3 py-1.5 flex items-center gap-1.5">
                                  <Star className="w-4 h-4 text-blue-600" />
                                  <span className="text-sm font-bold text-blue-700">{task.rewards.xp}</span>
                                </div>
                              )}
                            </div>
                            
                            <Button
                              onClick={() => handleNavigate(getTaskTarget(task))}
                              size="sm"
                              className="bg-blue-600 hover:bg-blue-700 text-white border-0 rounded-lg px-5 py-2 text-sm font-bold shadow-sm hover:shadow-md transition-all"
                            >
                              Start →
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          )}
        </TabsContent>

        {/* 🟢 Quick Tasks Tab */}
        <TabsContent value="quick" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {tasks.filter(task => task.category === 'quick').map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <div className="bg-white rounded-xl p-5 border-2 border-green-300 shadow-sm hover:shadow-md hover:border-green-400 transition-all duration-300 hover:-translate-y-0.5 relative">
                    {/* Green quick badge */}
                    <div className="absolute top-4 right-4">
                      <div className="bg-green-50 border-2 border-green-400 rounded-lg px-2.5 py-1 flex items-center gap-1">
                        <FastForward className="w-3.5 h-3.5 text-green-600" />
                        <span className="text-xs font-bold text-green-700">Quick</span>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-4 mb-4">
                      <div className="bg-green-50 border border-green-200 rounded-lg p-2.5 mt-0.5">
                        <FastForward className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex-1 pr-20">
                        <h4 className="font-bold text-gray-900 text-base mb-1.5 leading-tight">{task.title}</h4>
                        <p className="text-gray-600 text-sm leading-relaxed">{task.description}</p>
                        <div className="mt-2 flex items-center gap-1.5 text-xs text-green-700 font-semibold bg-green-50 rounded-lg px-2 py-1 inline-flex border border-green-200">
                          <Zap className="w-3 h-3" />
                          Quick completion (~5 mins)
                        </div>
                      </div>
                    </div>
                    
                    {/* Progress bar */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-600 font-medium">Progress</span>
                        <span className="font-bold text-gray-700">
                          {task.progress || 0}/{task.requirement.target || 1}
                        </span>
                      </div>
                      <div className="w-full bg-white/60 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-green-400 to-emerald-500 h-2 rounded-full transition-all duration-500 ease-out" 
                          style={{ width: `${Math.min(((task.progress || 0) / (task.requirement.target || 1)) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                    
                    {/* Footer */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {task.rewards.gems > 0 && (
                          <div className="bg-white/70 border border-yellow-300 rounded-full px-2 py-1 flex items-center gap-1">
                            <Diamond className="w-3 h-3 text-yellow-600" />
                            <span className="text-xs font-bold text-yellow-700">{task.rewards.gems}</span>
                          </div>
                        )}
                        {task.rewards.xp > 0 && (
                          <div className="bg-white/70 border border-green-300 rounded-full px-2 py-1 flex items-center gap-1">
                            <Star className="w-3 h-3 text-green-600" />
                            <span className="text-xs font-bold text-green-700">{task.rewards.xp}</span>
                          </div>
                        )}
                      </div>
                      
                      {task.completed ? (
                        <Button
                          onClick={() => handleClaimReward(task)}
                          size="sm"
                          className="bg-green-500 hover:bg-green-600 text-white border-0 rounded-full px-4 py-1 text-xs font-semibold shadow-sm"
                        >
                          Claim 🎉
                        </Button>
                      ) : (
                        <Button
                          onClick={() => handleNavigate(getTaskTarget(task))}
                          size="sm"
                          className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 rounded-full px-4 py-1 text-xs font-semibold"
                        >
                          Start →
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </TabsContent>

        {/* 🟦 Core Tasks Tab */}
        <TabsContent value="core" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {tasks.filter(task => task.category === 'core').map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4 border border-blue-200 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 relative">
                    <div className="absolute top-3 right-3">
                      <div className="bg-blue-100 border border-blue-300 rounded-full px-2 py-1">
                        <Target className="w-3 h-3 text-blue-600" />
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3 mb-4">
                      <div className="bg-blue-100 rounded-xl p-2 mt-1">
                        <Target className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="flex-1 pr-12">
                        <h4 className="font-bold text-gray-800 text-base mb-1">{task.title}</h4>
                        <p className="text-gray-600 text-sm leading-relaxed">{task.description}</p>
                        <div className="mt-2 text-xs text-blue-600 font-medium">🎯 Essential learning</div>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-600 font-medium">Progress</span>
                        <span className="font-bold text-gray-700">
                          {task.progress || 0}/{task.requirement.target || 1}
                        </span>
                      </div>
                      <div className="w-full bg-white/60 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-blue-400 to-indigo-500 h-2 rounded-full transition-all duration-500 ease-out" 
                          style={{ width: `${Math.min(((task.progress || 0) / (task.requirement.target || 1)) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {task.rewards.gems > 0 && (
                          <div className="bg-white/70 border border-yellow-300 rounded-full px-2 py-1 flex items-center gap-1">
                            <Diamond className="w-3 h-3 text-yellow-600" />
                            <span className="text-xs font-bold text-yellow-700">{task.rewards.gems}</span>
                          </div>
                        )}
                        {task.rewards.xp > 0 && (
                          <div className="bg-white/70 border border-blue-300 rounded-full px-2 py-1 flex items-center gap-1">
                            <Star className="w-3 h-3 text-blue-600" />
                            <span className="text-xs font-bold text-blue-700">{task.rewards.xp}</span>
                          </div>
                        )}
                      </div>
                      
                      {task.completed ? (
                        <Button
                          onClick={() => handleClaimReward(task)}
                          size="sm"
                          className="bg-blue-500 hover:bg-blue-600 text-white border-0 rounded-full px-4 py-1 text-xs font-semibold shadow-sm"
                        >
                          Claim 🎉
                        </Button>
                      ) : (
                        <Button
                          onClick={() => handleNavigate(getTaskTarget(task))}
                          size="sm"
                          className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 rounded-full px-4 py-1 text-xs font-semibold"
                        >
                          Start →
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </TabsContent>

        {/* 🟠 Challenge Tasks Tab */}
        <TabsContent value="challenge" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {tasks.filter(task => task.category === 'challenge').map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <div className="bg-gradient-to-br from-orange-50 to-pink-50 rounded-2xl p-4 border border-orange-200 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 relative">
                    <div className="absolute top-3 right-3">
                      <div className="bg-orange-100 border border-orange-300 rounded-full px-2 py-1">
                        <Zap className="w-3 h-3 text-orange-600" />
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3 mb-4">
                      <div className="bg-orange-100 rounded-xl p-2 mt-1">
                        <Zap className="w-4 h-4 text-orange-600" />
                      </div>
                      <div className="flex-1 pr-12">
                        <h4 className="font-bold text-gray-800 text-base mb-1">{task.title}</h4>
                        <p className="text-gray-600 text-sm leading-relaxed">{task.description}</p>
                        <div className="mt-2 text-xs text-orange-600 font-medium">⚡ Test your skills!</div>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-600 font-medium">Progress</span>
                        <span className="font-bold text-gray-700">
                          {task.progress || 0}/{task.requirement.target || 1}
                        </span>
                      </div>
                      <div className="w-full bg-white/60 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-orange-400 to-pink-500 h-2 rounded-full transition-all duration-500 ease-out" 
                          style={{ width: `${Math.min(((task.progress || 0) / (task.requirement.target || 1)) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {task.rewards.gems > 0 && (
                          <div className="bg-white/70 border border-yellow-300 rounded-full px-2 py-1 flex items-center gap-1">
                            <Diamond className="w-3 h-3 text-yellow-600" />
                            <span className="text-xs font-bold text-yellow-700">{task.rewards.gems}</span>
                          </div>
                        )}
                        {task.rewards.xp > 0 && (
                          <div className="bg-white/70 border border-orange-300 rounded-full px-2 py-1 flex items-center gap-1">
                            <Star className="w-3 h-3 text-orange-600" />
                            <span className="text-xs font-bold text-orange-700">{task.rewards.xp}</span>
                          </div>
                        )}
                      </div>
                      
                      {task.completed ? (
                        <Button
                          onClick={() => handleClaimReward(task)}
                          size="sm"
                          className="bg-orange-500 hover:bg-orange-600 text-white border-0 rounded-full px-4 py-1 text-xs font-semibold shadow-sm"
                        >
                          Claim 🎉
                        </Button>
                      ) : (
                        <Button
                          onClick={() => handleNavigate(getTaskTarget(task))}
                          size="sm"
                          className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 rounded-full px-4 py-1 text-xs font-semibold"
                        >
                          Start →
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </TabsContent>

        {/* 🟡 Streak Tasks Tab */}
        <TabsContent value="streak" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {tasks.filter(task => task.category === 'streak').map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-2xl p-4 border border-yellow-200 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 relative">
                    <div className="absolute top-3 right-3">
                      <div className="bg-yellow-100 border border-yellow-300 rounded-full px-2 py-1">
                        <Flame className="w-3 h-3 text-yellow-600" />
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3 mb-4">
                      <div className="bg-yellow-100 rounded-xl p-2 mt-1">
                        <Flame className="w-4 h-4 text-yellow-600" />
                      </div>
                      <div className="flex-1 pr-12">
                        <h4 className="font-bold text-gray-800 text-base mb-1">{task.title}</h4>
                        <p className="text-gray-600 text-sm leading-relaxed">{task.description}</p>
                        <div className="mt-2 text-xs text-yellow-600 font-medium">🔥 Keep your streak alive!</div>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-600 font-medium">Progress</span>
                        <span className="font-bold text-gray-700">
                          {task.progress || 0}/{task.requirement.target || 1}
                        </span>
                      </div>
                      <div className="w-full bg-white/60 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-yellow-400 to-orange-500 h-2 rounded-full transition-all duration-500 ease-out" 
                          style={{ width: `${Math.min(((task.progress || 0) / (task.requirement.target || 1)) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {task.rewards.gems > 0 && (
                          <div className="bg-white/70 border border-yellow-300 rounded-full px-2 py-1 flex items-center gap-1">
                            <Diamond className="w-3 h-3 text-yellow-600" />
                            <span className="text-xs font-bold text-yellow-700">{task.rewards.gems}</span>
                          </div>
                        )}
                        {task.rewards.xp > 0 && (
                          <div className="bg-white/70 border border-yellow-300 rounded-full px-2 py-1 flex items-center gap-1">
                            <Star className="w-3 h-3 text-yellow-600" />
                            <span className="text-xs font-bold text-yellow-700">{task.rewards.xp}</span>
                          </div>
                        )}
                      </div>
                      
                      {task.completed ? (
                        <Button
                          onClick={() => handleClaimReward(task)}
                          size="sm"
                          className="bg-yellow-500 hover:bg-yellow-600 text-white border-0 rounded-full px-4 py-1 text-xs font-semibold shadow-sm"
                        >
                          Claim 🎉
                        </Button>
                      ) : (
                        <Button
                          onClick={() => handleNavigate(getTaskTarget(task))}
                          size="sm"
                          className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 rounded-full px-4 py-1 text-xs font-semibold"
                        >
                          Start →
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </TabsContent>

        {/* 🟣 Bonus Tasks Tab */}
        <TabsContent value="bonus" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {tasks.filter(task => task.category === 'bonus').map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-4 border border-purple-200 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 relative">
                    <div className="absolute top-3 right-3">
                      <div className="bg-purple-100 border border-purple-300 rounded-full px-2 py-1">
                        <Gift className="w-3 h-3 text-purple-600" />
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3 mb-4">
                      <div className="bg-purple-100 rounded-xl p-2 mt-1">
                        <Gift className="w-4 h-4 text-purple-600" />
                      </div>
                      <div className="flex-1 pr-12">
                        <h4 className="font-bold text-gray-800 text-base mb-1">{task.title}</h4>
                        <p className="text-gray-600 text-sm leading-relaxed">{task.description}</p>
                        <div className="mt-2 text-xs text-purple-600 font-medium">🎁 Extra rewards!</div>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-600 font-medium">Progress</span>
                        <span className="font-bold text-gray-700">
                          {task.progress || 0}/{task.requirement.target || 1}
                        </span>
                      </div>
                      <div className="w-full bg-white/60 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-purple-400 to-indigo-500 h-2 rounded-full transition-all duration-500 ease-out" 
                          style={{ width: `${Math.min(((task.progress || 0) / (task.requirement.target || 1)) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {task.rewards.gems > 0 && (
                          <div className="bg-white/70 border border-yellow-300 rounded-full px-2 py-1 flex items-center gap-1">
                            <Diamond className="w-3 h-3 text-yellow-600" />
                            <span className="text-xs font-bold text-yellow-700">{task.rewards.gems}</span>
                          </div>
                        )}
                        {task.rewards.xp > 0 && (
                          <div className="bg-white/70 border border-purple-300 rounded-full px-2 py-1 flex items-center gap-1">
                            <Star className="w-3 h-3 text-purple-600" />
                            <span className="text-xs font-bold text-purple-700">{task.rewards.xp}</span>
                          </div>
                        )}
                      </div>
                      
                      {task.completed ? (
                        <Button
                          onClick={() => handleClaimReward(task)}
                          size="sm"
                          className="bg-purple-500 hover:bg-purple-600 text-white border-0 rounded-full px-4 py-1 text-xs font-semibold shadow-sm"
                        >
                          Claim 🎉
                        </Button>
                      ) : (
                        <Button
                          onClick={() => handleNavigate(getTaskTarget(task))}
                          size="sm"
                          className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 rounded-full px-4 py-1 text-xs font-semibold"
                        >
                          Start →
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </TabsContent>
      </Tabs>

      {/* Reward Popup */}
      <RewardPopup
        reward={currentReward}
        onComplete={() => setCurrentReward(null)}
        currentXP={progress?.totalXPEarned || 0}
        currentGems={progress?.totalGemsEarned || 0}
        currentPulsePoints={0}
      />
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="container mx-auto p-4 space-y-6">
      {/* Loading Message */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-6"
      >
        <motion.div
          animate={{ 
            scale: [1, 1.07, 1],
            opacity: [0.7, 1, 0.7]
          }}
          transition={{ 
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 rounded-full shadow-lg"
          style={{
            boxShadow: '0 4px 20px rgba(59, 130, 246, 0.15), 0 0 40px rgba(147, 51, 234, 0.1)'
          }}
        >
          <Target className="w-5 h-5 text-blue-500 animate-pulse" />
          <span className="text-sm font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Fetching your tasks...
          </span>
        </motion.div>
      </motion.div>

      {/* Header Skeleton */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 p-6"
      >
        <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        <div className="relative">
          <div className="h-8 w-48 bg-white/20 rounded-lg mb-2 animate-pulse" />
          <div className="h-4 w-32 bg-white/20 rounded animate-pulse" />
        </div>
        <div className="h-10 w-10 bg-white/20 rounded-full animate-pulse" />
      </motion.div>

      {/* Stats Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-50 to-purple-50 p-4 shadow-sm"
          >
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
            <div className="relative space-y-3">
              <div className="h-8 w-8 bg-gradient-to-br from-blue-200 to-purple-200 rounded-lg animate-pulse" />
              <div className="h-6 bg-gradient-to-r from-blue-200 to-purple-200 rounded w-16 animate-pulse" />
              <div className="h-4 bg-gradient-to-r from-blue-200 to-purple-200 rounded w-24 animate-pulse" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Task Cards Skeleton */}
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 + (i * 0.1) }}
            className="relative overflow-hidden rounded-2xl bg-white p-4 shadow-sm border border-gray-100"
          >
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
            <div className="relative flex gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-200 to-emerald-200 rounded-xl animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-5 bg-gradient-to-r from-gray-200 to-gray-300 rounded w-3/4 animate-pulse" />
                <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded w-full animate-pulse" />
                <div className="flex gap-2 mt-2">
                  <div className="h-6 w-16 bg-gradient-to-r from-yellow-200 to-amber-200 rounded-full animate-pulse" />
                  <div className="h-6 w-16 bg-gradient-to-r from-blue-200 to-indigo-200 rounded-full animate-pulse" />
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
