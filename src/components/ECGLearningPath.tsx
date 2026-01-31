import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  CheckCircle, 
  Play, 
  Lock, 
  Star, 
  Trophy,
  Zap,
  Heart,
  Target,
  BookOpen,
  Brain,
  Activity,
  Crown,
  Diamond,
  Flame,
  Award,
  Users,
  Clock,
  TrendingUp,
  ChevronDown,
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import { LearningModule, ModuleProgress, Lesson } from '@/types/learning';
import NoHeartsDialog from './NoHeartsDialog';

interface LearningPathProps {
  modules: LearningModule[];
  moduleProgress: Record<string, ModuleProgress>;
  currentModule?: string;
  onLessonSelect: (moduleId: string, lessonId: string) => void;
  onModuleSelect: (moduleId: string) => void;
  onBack?: () => void;
  onOpenShop?: () => void;
  userStreak: number;
  userXP: number;
  userLevel: number;
  userHearts: number;
}

const ECGLearningPath: React.FC<LearningPathProps> = ({
  modules,
  moduleProgress,
  currentModule,
  onLessonSelect,
  onModuleSelect,
  onBack,
  onOpenShop,
  userStreak,
  userXP,
  userLevel,
  userHearts
}) => {
  const [selectedPath, setSelectedPath] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [showPathSelection, setShowPathSelection] = useState(false);
  const [showNoHeartsDialog, setShowNoHeartsDialog] = useState(false);

  // Debug logging
  useEffect(() => {
    console.log('🚯 ECGLearningPath: Received', modules.length, 'modules');
    console.log('🚯 ECGLearningPath: Current path:', selectedPath);
    console.log('🚯 ECGLearningPath: Modules by difficulty:');
    const byDifficulty = {
      beginner: modules.filter(m => m.difficulty === 'beginner'),
      intermediate: modules.filter(m => m.difficulty === 'intermediate'),
      advanced: modules.filter(m => m.difficulty === 'advanced')
    };
    console.log(`  Beginner: ${byDifficulty.beginner.length} modules`, byDifficulty.beginner.map(m => m.title));
    console.log(`  Intermediate: ${byDifficulty.intermediate.length} modules`, byDifficulty.intermediate.map(m => m.title));
    console.log(`  Advanced: ${byDifficulty.advanced.length} modules`, byDifficulty.advanced.map(m => m.title));
  }, [modules, selectedPath]);

  // Filter modules by difficulty/path
  const pathModules = modules.filter(module => 
    selectedPath === 'beginner' ? module.difficulty === 'beginner' :
    selectedPath === 'intermediate' ? module.difficulty === 'intermediate' :
    module.difficulty === 'advanced'
  );

  // Debug filtered modules
  useEffect(() => {
    console.log(`🎯 ECGLearningPath: Filtered to ${pathModules.length} modules for '${selectedPath}' path`);
    pathModules.forEach((mod, idx) => {
      console.log(`  ${idx + 1}. ${mod.title} - ${mod.lessons.length} lessons`);
    });
  }, [pathModules]);

  // Calculate overall progress
  const calculateOverallProgress = () => {
    const totalModules = pathModules.length;
    const completedModules = pathModules.filter(module => {
      const progress = moduleProgress[module.id];
      return progress?.status === 'completed';
    }).length;
    return totalModules > 0 ? (completedModules / totalModules) * 100 : 0;
  };

  // Get current lesson recommendation
  const getCurrentLesson = () => {
    for (const module of pathModules) {
      const progress = moduleProgress[module.id];
      if (!progress || progress.status !== 'completed') {
        const nextLessonIndex = progress?.completedLessons || 0;
        if (nextLessonIndex < module.lessons.length) {
          return {
            module,
            lesson: module.lessons[nextLessonIndex],
            isNext: true
          };
        }
      }
    }
    return null;
  };

  const currentLesson = getCurrentLesson();

  // Path selection cards
  const pathOptions = [
    {
      key: 'beginner' as const,
      title: 'ECG Fundamentals',
      description: 'Start your ECG journey with basics',
      icon: BookOpen,
      color: 'bg-gradient-to-br from-green-400 to-emerald-500',
      modules: modules.filter(m => m.difficulty === 'beginner').length
    },
    {
      key: 'intermediate' as const,
      title: 'Clinical Mastery',
      description: 'Advanced interpretation skills',
      icon: Brain,
      color: 'bg-gradient-to-br from-blue-400 to-indigo-500',
      modules: modules.filter(m => m.difficulty === 'intermediate').length
    },
    {
      key: 'advanced' as const,
      title: 'Expert Level',
      description: 'Complex cases and specialties',
      icon: Trophy,
      color: 'bg-gradient-to-br from-purple-400 to-pink-500',
      modules: modules.filter(m => m.difficulty === 'advanced').length
    }
  ];

  // Get mascot based on selected path
  const getMascotForPath = () => {
    switch (selectedPath) {
      case 'beginner':
        return '/images/mascots/heart_mascot.png';
      case 'intermediate':
        return '/images/mascots/Dr. Pulse_teaching.png';
      case 'advanced':
        return '/images/mascots/Dr. pulse_won.png';
      default:
        return '/images/mascots/heart_mascot.png';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50 p-2 sm:p-4">
      <div className="max-w-5xl mx-auto space-y-3 sm:space-y-4">
        
        {/* Header with Back Button, Mascot and Path Switcher */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white/95 backdrop-blur-xl rounded-xl sm:rounded-2xl shadow-lg p-2.5 sm:p-3"
        >
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Back Button */}
            {onBack && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onBack}
                className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 bg-gray-100 hover:bg-gray-200 rounded-lg font-semibold text-xs sm:text-sm text-gray-700 transition-all flex-shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Back</span>
              </motion.button>
            )}
            
            {/* Mascot */}
            <motion.img
              src={getMascotForPath()}
              alt="Heart Mascot"
              className="w-10 h-10 sm:w-12 sm:h-12 object-contain"
              animate={{
                y: [0, -4, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            
            {/* Path Info */}
            <div className="flex-1 min-w-0">
              <h2 className="text-sm sm:text-base font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                {pathOptions.find(p => p.key === selectedPath)?.title}
              </h2>
              <p className="text-[10px] sm:text-xs text-gray-600">
                {Math.round(calculateOverallProgress())}% • {pathModules.length} Modules
              </p>
            </div>

            {/* Switch Path Button - Duolingo Style */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowPathSelection(!showPathSelection)}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-xl font-bold text-xs sm:text-sm shadow-lg transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span className="hidden sm:inline">Switch Path</span>
              <span className="sm:hidden">Path</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showPathSelection ? 'rotate-180' : ''}`} />
            </motion.button>
          </div>
        </motion.div>

        {/* Path Selection - Modern Duolingo Style */}
        <AnimatePresence>
          {showPathSelection && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-3"
            >
              {pathOptions.map((path, index) => (
                <motion.div
                  key={path.key}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.03, y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setSelectedPath(path.key);
                    setShowPathSelection(false);
                  }}
                  className={`cursor-pointer bg-white/95 backdrop-blur-xl rounded-2xl p-4 shadow-lg transition-all ${
                    selectedPath === path.key 
                      ? 'ring-4 ring-green-400 shadow-green-200/50' 
                      : 'hover:shadow-xl'
                  }`}
                >
                  <div className={`w-14 h-14 rounded-2xl ${path.color} flex items-center justify-center mb-3 mx-auto shadow-lg`}>
                    <path.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="font-black text-center mb-2 text-sm sm:text-base text-gray-900">{path.title}</h3>
                  <p className="text-xs text-gray-600 text-center mb-3 line-clamp-2">{path.description}</p>
                  <div className="flex items-center justify-center gap-2">
                    <Badge className="bg-indigo-100 text-indigo-700 text-xs font-bold">
                      {path.modules} modules
                    </Badge>
                    {selectedPath === path.key && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"
                      >
                        <CheckCircle className="w-4 h-4 text-white" />
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Current Progress Overview - Compact */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-xl sm:rounded-2xl shadow-lg overflow-hidden"
        >
          <div className="p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-center sm:text-left flex-1">
                <div className="flex items-center gap-1.5 justify-center sm:justify-start mb-1.5">
                  <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-300" />
                  <h3 className="text-white font-black text-sm sm:text-base">Your Progress</h3>
                </div>
                <div className="flex items-baseline gap-2 justify-center sm:justify-start mb-2">
                  <span className="text-2xl sm:text-3xl font-black text-white">
                    {Math.round(calculateOverallProgress())}%
                  </span>
                  <span className="text-purple-100 text-xs sm:text-sm">complete</span>
                </div>
                <Progress 
                  value={calculateOverallProgress()} 
                  className="w-full sm:w-64 h-2 bg-white/20 mb-1.5"
                />
                <p className="text-purple-100 text-[10px] sm:text-xs">
                  {pathModules.filter(m => moduleProgress[m.id]?.status === 'completed').length} / {pathModules.length} modules mastered
                </p>
              </div>
              
              {currentLesson && (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="text-center"
                >
                  <p className="text-xs text-purple-100 mb-2">📚 Continue Learning</p>
                  <button
                    onClick={() => onLessonSelect(currentLesson.module.id, currentLesson.lesson.id)}
                    className="bg-white text-purple-600 hover:bg-purple-50 font-black py-2.5 px-4 rounded-xl shadow-lg transition-all text-sm flex items-center gap-2"
                  >
                    <Play className="w-4 h-4" />
                    <span className="max-w-[150px] truncate">{currentLesson.lesson.title}</span>
                  </button>
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Learning Path - Mobile Optimized */}
        <div className="space-y-6">
          {pathModules.map((module, moduleIndex) => {
            const progress = moduleProgress[module.id];
            const isCompleted = progress?.status === 'completed';
            const isInProgress = progress?.status === 'in-progress';
            const isLocked = !module.unlocked;
            const completionPercentage = progress ? 
              Math.round((progress.completedLessons / module.lessons.length) * 100) : 0;

            return (
              <div key={module.id} className="relative">
                {/* Module Header - Duolingo Style */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: isLocked ? 1 : 1.01 }}
                  onClick={() => !isLocked && onModuleSelect(module.id)}
                  className={`bg-white/95 backdrop-blur-xl rounded-2xl shadow-lg p-4 mb-4 cursor-pointer transition-all ${
                    isCompleted ? 'border-2 border-green-400' :
                    isInProgress ? 'border-2 border-blue-400' :
                    'border-2 border-indigo-200 hover:border-indigo-400'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Module Number/Status */}
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-lg shadow-lg flex-shrink-0 ${
                      isCompleted ? 'bg-gradient-to-br from-green-400 to-emerald-600' :
                      isInProgress ? 'bg-gradient-to-br from-blue-500 to-indigo-600' :
                      isLocked ? 'bg-gradient-to-br from-gray-300 to-gray-400' : 
                      'bg-gradient-to-br from-indigo-500 to-purple-600'
                    }`}>
                      {isCompleted ? <Trophy className="w-7 h-7" /> :
                       isLocked ? <Lock className="w-7 h-7" /> :
                       moduleIndex + 1}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="text-base sm:text-lg font-black text-gray-900 hover:text-indigo-600 transition-colors">
                          {module.title}
                        </h3>
                        {isCompleted && (
                          <Badge className="bg-green-500 text-white text-xs flex-shrink-0">
                            ✓ Mastered
                          </Badge>
                        )}
                        {isInProgress && (
                          <Badge className="bg-blue-500 text-white text-xs flex-shrink-0">
                            In Progress
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-gray-600 mb-2 line-clamp-1">{module.description}</p>
                      
                      {progress && (
                        <div className="flex items-center gap-3">
                          <Progress value={completionPercentage} className="flex-1 h-2.5 bg-gray-200" />
                          <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700 flex-shrink-0">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span>{progress.completedLessons}/{module.lessons.length}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>

                {/* Lessons - Better UI with Good Spacing */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mb-6">
                  {module.lessons.map((lesson, lessonIndex) => {
                    const lessonCompleted = progress?.completedLessons > lessonIndex;
                    // First lesson of each module is always accessible, others require hearts
                    const isFirstLesson = lessonIndex === 0;
                    const hasHearts = userHearts > 0;
                    const lessonAccessible = isFirstLesson || (lessonIndex === 0 || progress?.completedLessons >= lessonIndex);
                    const lessonCurrent = progress?.completedLessons === lessonIndex && !lessonCompleted;
                    const lessonLocked = !lessonAccessible || isLocked || (!isFirstLesson && !hasHearts);
                    const lessonRating = lessonCompleted ? 4.7 : 4.3;
                    const needsHearts = !isFirstLesson && !hasHearts && lessonAccessible;

                    // Handle lesson click with hearts check
                    const handleLessonClick = () => {
                      if (lessonLocked && needsHearts) {
                        // Show no hearts dialog
                        setShowNoHeartsDialog(true);
                      } else if (!lessonLocked) {
                        onLessonSelect(module.id, lesson.id);
                      }
                    };

                    return (
                      <motion.div
                        key={lesson.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: lessonIndex * 0.05 }}
                        whileHover={{ scale: lessonLocked ? 1 : 1.02, y: lessonLocked ? 0 : -3 }}
                        whileTap={{ scale: lessonLocked ? 1 : 0.98 }}
                        onClick={handleLessonClick}
                        className={`cursor-pointer rounded-2xl p-4 transition-all ${
                          lessonCompleted ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 shadow-md hover:shadow-lg' :
                          lessonCurrent ? 'bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-400 shadow-lg ring-2 ring-blue-200 hover:shadow-xl' :
                          lessonLocked ? 'bg-gray-50 border-2 border-gray-200 opacity-60' :
                          'bg-white border-2 border-indigo-200 hover:border-indigo-400 hover:shadow-lg'
                        }`}
                      >
                        <div className="flex items-start gap-3.5">
                          {/* Status Icon */}
                          <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center text-white font-black text-base shadow-lg flex-shrink-0 ${
                            lessonCompleted ? 'bg-gradient-to-br from-green-400 to-emerald-600' :
                            lessonCurrent ? 'bg-gradient-to-br from-blue-500 to-indigo-600' :
                            lessonLocked ? 'bg-gradient-to-br from-gray-300 to-gray-400' : 
                            'bg-gradient-to-br from-indigo-400 to-purple-500'
                          }`}>
                            {lessonCompleted ? <CheckCircle className="w-6 h-6 sm:w-7 sm:h-7" /> :
                             lessonLocked ? <Lock className="w-6 h-6 sm:w-7 sm:h-7" /> :
                             lessonCurrent ? <Play className="w-6 h-6 sm:w-7 sm:h-7" /> :
                             lessonIndex + 1}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            {/* Title and Rating */}
                            <div className="flex items-start justify-between gap-2 mb-1.5">
                              <h4 className="font-black text-gray-900 text-sm sm:text-base leading-snug">
                                {lesson.title}
                              </h4>
                              {!lessonLocked && (
                                <div className="flex items-center gap-1 bg-yellow-100 px-2 py-1 rounded-full flex-shrink-0">
                                  <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                                  <span className="text-xs font-bold text-yellow-800">
                                    {lessonRating.toFixed(1)}
                                  </span>
                                </div>
                              )}
                            </div>
                            
                            {/* Description */}
                            <p className="text-xs sm:text-sm text-gray-600 mb-3 line-clamp-2 leading-relaxed">
                              {lesson.description}
                            </p>
                            
                            {/* Meta Info */}
                            <div className="flex items-center gap-2 flex-wrap">
                              <div className="flex items-center gap-1.5 text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded-lg">
                                <Clock className="w-3.5 h-3.5 text-indigo-500" />
                                <span className="font-semibold">{lesson.estimatedTime} min</span>
                              </div>
                              
                              {lessonCompleted && (
                                <Badge className="bg-green-500 text-white text-xs px-2.5 py-1">
                                  ✓ Completed
                                </Badge>
                              )}
                              {lessonCurrent && (
                                <Badge className="bg-blue-500 text-white text-xs px-2.5 py-1 animate-pulse">
                                  ▶ Start Now
                                </Badge>
                              )}
                              {isFirstLesson && !lessonCompleted && (
                                <Badge className="bg-green-500 text-white text-xs px-2.5 py-1">
                                  🆓 Free
                                </Badge>
                              )}
                              {needsHearts && (
                                <Badge className="bg-red-500 text-white text-xs px-2.5 py-1 flex items-center gap-1">
                                  <Heart className="w-3 h-3 fill-white" />
                                  Needs Hearts
                                </Badge>
                              )}
                              {lessonLocked && !needsHearts && (
                                <Badge className="bg-gray-400 text-white text-xs px-2.5 py-1">
                                  🔒 Locked
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Path connector line */}
                {moduleIndex < pathModules.length - 1 && (
                  <div className="flex justify-center mb-8">
                    <div className="w-1 h-16 bg-gradient-to-b from-indigo-300 to-indigo-500 rounded-full"></div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Streak Achievement - Duolingo Style */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-orange-400 via-amber-500 to-yellow-400 rounded-2xl shadow-xl overflow-hidden"
        >
          <div className="p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-center sm:text-left flex-1">
                <div className="flex items-center gap-2 justify-center sm:justify-start mb-3">
                  <Flame className="w-6 h-6 text-white animate-pulse" />
                  <h3 className="text-white font-black text-lg sm:text-xl">
                    {userStreak} Day Streak! 🔥
                  </h3>
                </div>
                <p className="text-orange-100 text-xs sm:text-sm mb-4">
                  Keep it going! Complete a lesson daily to maintain your streak
                </p>
                
                {/* Weekly Streak Progress */}
                <div className="flex justify-center sm:justify-start gap-1.5">
                  {[...Array(7)].map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shadow-lg transition-all ${
                        i < (userStreak % 7) 
                          ? 'bg-white scale-110' 
                          : 'bg-orange-400/40 backdrop-blur-sm'
                      }`}
                    >
                      {i < (userStreak % 7) ? (
                        <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
                      ) : (
                        <div className="w-3 h-3 bg-white/30 rounded-full" />
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
              
              {/* Mascot */}
              <motion.img
                src="/images/mascots/heart-mascot-celebrating.png"
                alt="Celebrating"
                className="w-20 h-20 sm:w-24 sm:h-24 object-contain"
                animate={{
                  rotate: [0, 10, -10, 10, 0],
                  y: [0, -10, 0]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* No Hearts Dialog */}
      <NoHeartsDialog
        isOpen={showNoHeartsDialog}
        onClose={() => setShowNoHeartsDialog(false)}
        onGetHearts={() => {
          setShowNoHeartsDialog(false);
          if (onOpenShop) {
            onOpenShop();
          }
        }}
      />
    </div>
  );
};

export default ECGLearningPath;
                  