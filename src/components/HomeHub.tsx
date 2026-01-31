import React from 'react';
import {
  Activity,
  BookOpen,
  Trophy,
  Target,
  Zap,
  Heart,
  TrendingUp,
  Calendar,
  Sparkles,
  Award,
  Brain,
  Flame,
  CheckCircle,
  Clock,
  Users,
  Shield,
  ChevronRight,
  Star,
  Package,
  Gift,
  LogIn
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface HomeHubProps {
  gameState?: any;
  onNavigate?: (tab: string) => void;
  onShowLogin?: () => void;
}

const HomeHub: React.FC<HomeHubProps> = ({ gameState, onNavigate, onShowLogin }) => {
  // Check if user is authenticated
  const isAuthenticated = gameState?.isAuthenticated ?? false;
  
  // Stats from gameState.user or defaults
  const stats = {
    hearts: gameState?.user?.hearts ?? 5,
    maxHearts: gameState?.user?.maxHearts ?? 5,
    gems: gameState?.user?.gems ?? 0, // Read from user.gems
    xp: gameState?.user?.xp ?? 0, // Read from user.xp
    level: gameState?.user?.learningLevel ?? 1, // Read from user.learningLevel
    rank: gameState?.user?.rank ?? 'Beginner', // Read from user.rank
    dailyTasksCompleted: 0,
    totalTasks: 3,
    achievements: gameState?.user?.achievements?.length ?? 0,
  };

  // Calculate progress to next level (example: 100 XP per level)
  const xpForNextLevel = stats.level * 100;
  const xpProgress = ((stats.xp % xpForNextLevel) / xpForNextLevel) * 100;

  const handleNavigation = (tab: string) => {
    if (onNavigate) {
      onNavigate(tab);
    }
  };

  // Main feature cards
  const features = [
    {
      id: 'daily-tasks',
      title: 'Daily Challenges',
      description: 'Complete today\'s tasks',
      icon: Target,
      gradient: 'from-orange-500 via-red-500 to-pink-600',
      stats: `${stats.dailyTasksCompleted}/${stats.totalTasks} tasks`,
      action: () => handleNavigation('daily-tasks')
    },
    {
      id: 'ecg-simulator',
      title: 'ECG Simulator',
      description: 'Practice with real cases',
      icon: Activity,
      gradient: 'from-green-500 via-emerald-500 to-teal-600',
      stats: 'Interactive practice',
      action: () => handleNavigation('ecg-simulator')
    },
    {
      id: 'events',
      title: 'Medical Events',
      description: 'Compete & earn rewards',
      icon: Trophy,
      gradient: 'from-yellow-500 via-amber-500 to-orange-600',
      stats: 'Live competitions',
      action: () => handleNavigation('events')
    },
  ];

  // Quick action tiles
  const quickActions = [
    {
      id: 'progress',
      title: 'Progress',
      icon: TrendingUp,
      color: 'bg-blue-500',
      action: () => handleNavigation('progress')
    },
    {
      id: 'store',
      title: 'Store',
      icon: Package,
      color: 'bg-purple-500',
      action: () => handleNavigation('store')
    }
  ];

  // Trusted medical sources
  const medicalSources = [
    { name: 'AHA', full: 'American Heart Association', color: 'bg-red-600' },
    { name: 'ACLS', full: 'Advanced Cardiovascular Life Support', color: 'bg-blue-600' },
    { name: 'BLS', full: 'Basic Life Support', color: 'bg-green-600' },
    { name: 'ACC', full: 'American College of Cardiology', color: 'bg-indigo-600' },
  ];

  return (
    <div className="w-full bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Hero Section with Stats */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 text-white">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }} />
        </div>

        <div className="relative px-6 py-8">
          {/* Welcome Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
              <Heart className="w-8 h-8 animate-pulse" />
              ECG Pulsepoints
            </h1>
            <p className="text-blue-100 text-lg">Master ECG interpretation with confidence</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Hearts */}
            <Card className="bg-white/10 backdrop-blur-lg border-white/20 text-white">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium opacity-90">Hearts</span>
                  <Heart className="w-5 h-5 text-red-300" />
                </div>
                <div className="flex items-center gap-2">
                  {Array.from({ length: stats.maxHearts }).map((_, i) => (
                    <Heart
                      key={i}
                      className={cn(
                        "w-6 h-6",
                        i < stats.hearts ? "fill-red-400 text-red-400" : "text-white/30"
                      )}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* XP */}
            <Card className="bg-white/10 backdrop-blur-lg border-white/20 text-white">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium opacity-90">XP</span>
                  <Zap className="w-5 h-5 text-yellow-300" />
                </div>
                {isAuthenticated ? (
                  <div className="flex items-center gap-2">
                    <span className="text-3xl font-bold">{stats.xp}</span>
                    <span className="text-sm opacity-75">pts</span>
                  </div>
                ) : (
                  <div 
                    className="flex items-center gap-2 text-sm opacity-75 cursor-pointer hover:opacity-100"
                    onClick={() => {
                      console.log('🔐 HomeHub: Sign in clicked');
                      onShowLogin?.();
                    }}
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Sign in to see</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Gems */}
            <Card className="bg-white/10 backdrop-blur-lg border-white/20 text-white">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium opacity-90">Gems</span>
                  <Sparkles className="w-5 h-5 text-purple-300" />
                </div>
                {isAuthenticated ? (
                  <div className="flex items-center gap-2">
                    <span className="text-3xl font-bold">{stats.gems}</span>
                    <span className="text-sm opacity-75">💎</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm opacity-75">
                    <LogIn className="w-4 h-4" />
                    <span>Sign in to see</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Rank */}
            <Card className="bg-white/10 backdrop-blur-lg border-white/20 text-white">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium opacity-90">Rank</span>
                  <Trophy className="w-5 h-5 text-yellow-300" />
                </div>
                {isAuthenticated ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold">{stats.rank}</span>
                    <div className="flex-1">
                      <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
                        <div 
                          className="bg-yellow-400 h-full rounded-full transition-all duration-500"
                          style={{ width: `${xpProgress}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-xs opacity-75">Lvl {stats.level}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm opacity-75">
                    <LogIn className="w-4 h-4" />
                    <span>Sign in to see</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Progress/Achievement Badge */}
          <Card 
            className="bg-gradient-to-r from-yellow-400/20 to-orange-500/20 backdrop-blur-lg border-yellow-300/30 cursor-pointer hover:border-yellow-300/50 transition-all"
            onClick={() => handleNavigation('progress')}
          >
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-400/30 rounded-full">
                  <Award className="w-6 h-6 text-yellow-200" />
                </div>
                <div>
                  <p className="font-semibold text-white">
                    {isAuthenticated ? 'Your Progress' : 'Track Your Journey'}
                  </p>
                  <p className="text-sm text-blue-100">
                    {isAuthenticated 
                      ? `${stats.achievements} achievements earned - View details`
                      : 'Sign in to track achievements and progress'}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-white/70" />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 py-6 pb-24 space-y-6">
        {/* Feature Cards Grid */}
        <div>
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Brain className="w-6 h-6 text-indigo-600" />
            Learning & Practice
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.id}
                  className={cn(
                    "group cursor-pointer hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] rounded-xl overflow-hidden bg-gradient-to-br",
                    feature.gradient
                  )}
                  onClick={feature.action}
                >
                  <div className="p-6 text-white">
                    <div className="flex items-start justify-between mb-4">
                      <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl border border-white/30">
                        <Icon className="w-8 h-8" />
                      </div>
                      <ChevronRight className="w-6 h-6 opacity-70 group-hover:translate-x-1 transition-transform" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">{feature.title}</h3>
                    <p className="text-white/90 mb-3">{feature.description}</p>
                    <div className="inline-block px-3 py-1 bg-white/20 backdrop-blur-sm text-white border border-white/30 rounded-full text-sm font-medium">
                      {feature.stats}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Zap className="w-6 h-6 text-yellow-600" />
            Quick Access
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  onClick={action.action}
                  className="group"
                >
                  <Card className="border-2 hover:border-indigo-300 transition-all hover:shadow-lg">
                    <CardContent className="p-4 text-center">
                      <div className={cn(
                        "w-12 h-12 mx-auto mb-2 rounded-xl flex items-center justify-center text-white group-hover:scale-110 transition-transform",
                        action.color
                      )}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <p className="text-xs font-medium text-gray-700">{action.title}</p>
                    </CardContent>
                  </Card>
                </button>
              );
            })}
          </div>
        </div>

        {/* Trusted Medical Sources */}
        <Card className="border-2 border-blue-100 bg-gradient-to-br from-white to-blue-50/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Shield className="w-5 h-5 text-blue-600" />
              Trusted Medical Standards
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              All content aligned with leading medical organizations and guidelines
            </p>
            <div className="grid grid-cols-2 gap-3">
              {medicalSources.map((source) => (
                <div
                  key={source.name}
                  className="group relative overflow-hidden rounded-xl border-2 border-gray-200 bg-white hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="p-4">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm group-hover:scale-110 transition-transform",
                        source.color
                      )}>
                        {source.name.substring(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-800 text-sm">{source.name}</p>
                        <p className="text-xs text-gray-500 truncate">{source.full}</p>
                      </div>
                    </div>
                  </div>
                  <div className={cn(
                    "absolute bottom-0 left-0 right-0 h-1 group-hover:h-2 transition-all",
                    source.color
                  )} />
                </div>
              ))}
            </div>
            
            {/* Certification Badge */}
            <div className="mt-4 p-4 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-xl border border-blue-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-800">Evidence-Based Learning</p>
                  <p className="text-xs text-gray-600">Updated with latest AHA/ACC guidelines</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Today's Progress Summary */}
        <Card className="border-2 border-purple-100 bg-gradient-to-br from-white to-purple-50/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="w-5 h-5 text-purple-600" />
              Today's Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Target className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">Daily Tasks</p>
                    <p className="text-xs text-gray-500">Earn bonus points</p>
                  </div>
                </div>
                <Badge className="bg-green-500 text-white">{stats.dailyTasksCompleted}/{stats.totalTasks}</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Activity className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">ECG Practice</p>
                    <p className="text-xs text-gray-500">Simulator & Cases</p>
                  </div>
                </div>
                <Badge className="bg-purple-500 text-white">Ready</Badge>
              </div>

              <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <Clock className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">Study Time</p>
                    <p className="text-xs text-gray-500">Total today</p>
                  </div>
                </div>
                <Badge className="bg-orange-500 text-white">0 min</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Motivational Banner */}
        <Card className="border-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white overflow-hidden">
          <CardContent className="p-6 relative">
            <div className="absolute top-0 right-0 opacity-20">
              <Sparkles className="w-32 h-32" />
            </div>
            <div className="relative">
              <h3 className="text-2xl font-bold mb-2">Ready to Master ECG? 💪</h3>
              <p className="text-white/90 mb-4">
                Start your journey with interactive simulations and daily challenges!
              </p>
              <Button 
                className="bg-white text-indigo-600 hover:bg-blue-50 font-semibold"
                onClick={() => handleNavigation('daily-tasks')}
              >
                Start Daily Challenge
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HomeHub;
