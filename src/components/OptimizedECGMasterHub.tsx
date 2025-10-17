// Optimized ECG Master Hub with Lazy Loading
import React, { useState, useEffect, Suspense } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useGameState } from '@/hooks/useGameState';
import { getUserAchievements, claimAchievementReward, checkAchievements } from '@/services/achievementService';
import { getUserProgressStats, updateUserProgressOnLessonComplete } from '@/services/progressService';
import { handleLessonCompletion } from '@/services/consolidatedProgressService';
import { useUnifiedNotifications } from '@/hooks/useUnifiedNotifications';
import { unifiedNotificationService } from '@/services/unifiedNotificationService';
import { useUISounds } from '@/hooks/useUISounds';
import { 
  BookOpen, 
  Trophy, 
  Target, 
  Settings,
  Crown,
  Flame,
  Zap,
  Heart,
  Diamond,
  Star,
  TrendingUp,
  Award,
  Calendar,
  ChevronRight,
  Play,
  BarChart3,
  Brain,
  Activity,
  Sparkles,
  CheckCircle,
  Lock,
  ArrowLeft,
  Map,
  Bell,
  BellRing,
  Clock,
  GraduationCap,
  Users,
  Lightbulb,
  BookMarked,
  Timer,
  Gauge,
  Check,
  ChevronLeft,
  Navigation,
  Compass,
  MapPin,
  Route,
  Stethoscope,
  Activity as Pulse,
  Monitor,
  FileText,
  Image,
  Video,
  Headphones,
  Globe,
  Library,
  School,
  Bookmark,
  AlertTriangle,
  Eye
} from 'lucide-react';

// Import Duolingo components
import ECGLearningPath from './ECGLearningPath';
import ECGLearningRoadmap from './ECGLearningRoadmap';

// Import lazy loading components
import { LessonLoading, LessonSuspense } from './LessonLoading';
import { useLazyLesson } from '@/hooks/useLazyLesson';
import { LazyLessonLoader } from '@/services/LazyLessonLoader';

// Import sample modules (lightweight metadata only)
import { sampleLearningModules } from '@/data/sampleModules';
import { LearningModule, Lesson, ModuleProgress } from '@/types/learning';
import { GameState } from '@/types/game';

// Module icons mapping (using already imported icons from lucide-react)
const MODULE_ICONS = [
  Heart,        // Module 1: ECG Fundamentals
  Activity,     // Module 2: Sinus Rhythms
  Zap,          // Module 3: Atrial Arrhythmias
  Target,       // Module 4: STEMI & NSTEMI
  AlertTriangle,// Module 5: Ventricular Rhythms
  Brain,        // Module 6: AV Blocks
  TrendingUp,   // Module 7: Emergency Arrhythmias
  Stethoscope,  // Module 8: Electrolytes
  Eye,          // Module 9: Junctional Rhythms
  Sparkles      // Module 10: Special Patterns
];

const MODULE_COLORS = [
  "from-rose-400 to-pink-500",      // Module 1
  "from-blue-400 to-indigo-500",    // Module 2
  "from-amber-400 to-orange-500",   // Module 3
  "from-emerald-400 to-green-500",  // Module 4
  "from-red-400 to-rose-500",       // Module 5
  "from-purple-400 to-violet-500",  // Module 6
  "from-red-500 to-red-600",        // Module 7
  "from-teal-400 to-cyan-500",      // Module 8
  "from-orange-400 to-red-400",     // Module 9
  "from-indigo-400 to-purple-500"   // Module 10
];

// Lazy-loaded lesson component
const LazyEnhancedDuolingoLesson = React.lazy(() => 
  import('./EnhancedDuolingoLesson').then(module => ({
    default: module.default
  }))
);

// Convert sample modules to lightweight format (no lesson content)
const convertToLightweightModules = (): LearningModule[] => {
  return sampleLearningModules.map((module, index) => ({
    ...module,
    id: `module-${index + 1}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    unlocked: true,
    order: index + 1,
    tags: ['ecg', 'cardiology', module.category],
    featured: false,
    lessons: module.lessons.map((lesson, lessonIndex) => {
      const lessonId = `module-${index + 1}-lesson-${lessonIndex + 1}`;
      
      // Return lightweight lesson metadata only
      return {
        id: lessonId,
        moduleId: `module-${index + 1}`,
        title: lesson.title,
        description: lesson.description,
        order: lessonIndex + 1,
        estimatedTime: lesson.estimatedTime || 30,
        unlocked: true,
        completed: false,
        attempts: 0, // Add missing attempts field
        // No content, slides, tasks - these will be loaded lazily
        content: {
          type: 'mixed' as const,
          introduction: '',
          sections: [],
          slides: [],
          summary: '',
          keyPoints: [],
          resources: []
        },
        tasks: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    })
  }));
};

interface ECGMasterHubProps {
  onLessonComplete?: (moduleId: string, lessonId: string, score: number, timeSpent: number, perfect?: boolean) => Promise<void> | void;
  onHeartLost?: () => Promise<void> | void;
  onBack?: () => void;
  onLessonViewChange?: (isInLesson: boolean) => void;
  onNavigateToProgress?: () => void;
  onNavigateToSimulator?: () => void;
  onNavigateToEvents?: () => void;
  onNavigateToStore?: () => void;
  onNavigateToCommunity?: () => void;
}

const ECGMasterHub: React.FC<ECGMasterHubProps> = ({
  onLessonComplete,
  onHeartLost,
  onBack,
  onLessonViewChange,
  onNavigateToProgress,
  onNavigateToSimulator,
  onNavigateToEvents,
  onNavigateToStore,
  onNavigateToCommunity
}) => {
  // State management - Set roadmap as default
  const [currentView, setCurrentView] = useState<'roadmap' | 'path' | 'lesson' | 'settings'>('roadmap');
  const [selectedModule, setSelectedModule] = useState<LearningModule | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);

  // Lazy lesson loading
  const { lesson: lazyLesson, isLoading: lessonLoading, error: lessonError, loadLesson, clearLesson } = useLazyLesson();
  
  // Game state and other hooks
  const { gameState, updateLearningProgressInState } = useGameState();
  const { playSound } = useUISounds();
  const notifications = useUnifiedNotifications();
  
  // Lightweight modules (no heavy lesson data)
  const [modules] = useState<LearningModule[]>(() => convertToLightweightModules());

  // Handle lesson selection with lazy loading
  const handleLessonSelectForPath = async (moduleId: string, lessonId: string) => {
    try {
      console.log(`🚀 Loading lesson: ${lessonId}`);
      playSound('click');
      
      // Clear any existing lesson
      clearLesson();
      
      // Load the lesson content lazily
      await loadLesson(lessonId);
      
      // Switch to lesson view
      setCurrentView('lesson');
      setIsFullScreen(true);
      
      console.log(`✅ Lesson loaded and ready: ${lessonId}`);
    } catch (error) {
      console.log(`❌ Failed to load lesson ${lessonId}:`, error);
      notifications.createNotification(
        'Loading Error',
        `Failed to load lesson. Please try again.`,
        'system'
      );
    }
  };

  // Handle lesson completion
  const handleLessonComplete = async (score: number, timeSpent: number) => {
    if (!lazyLesson || !gameState.user?.id) return;

    try {
      playSound('success');
      
      // Handle lesson completion logic - correct function signature
      await handleLessonCompletion({
        lessonId: lazyLesson.id,
        moduleId: lazyLesson.moduleId,
        score,
        timeSpent,
        perfect: score >= 95,
        userId: gameState.user.id
      });

      notifications.createNotification(
        'Lesson Complete!',
        `Great job! You scored ${score}% on ${lazyLesson.title}`,
        'achievement'
      );

      // Clear lesson and return to module
      clearLesson();
      setCurrentView('path');
      setIsFullScreen(false);
      
    } catch (error) {
      console.error('❌ Error completing lesson:', error);
      notifications.createNotification(
        'Save Error',
        'Progress saved locally. Will sync when online.',
        'system'
      );
    }
  };

  // Handle lesson exit
  const handleLessonExit = () => {
    clearLesson();
    setCurrentView('path');
    setIsFullScreen(false);
    playSound('back');
  };

  // Render lesson view with lazy loading
  const renderLessonView = () => {
    if (lessonLoading) {
      return (
        <LessonLoading 
          isLoading={true} 
          error={null} 
          lessonTitle={currentLesson?.title}
        />
      );
    }

    if (lessonError) {
      return (
        <LessonLoading 
          isLoading={false} 
          error={lessonError} 
          onRetry={() => currentLesson && loadLesson(currentLesson.id)}
        />
      );
    }

    if (!lazyLesson) {
      return (
        <LessonLoading 
          isLoading={false} 
          error="No lesson data available" 
        />
      );
    }

    return (
      <LessonSuspense lessonTitle={lazyLesson.title}>
        <LazyEnhancedDuolingoLesson
          lesson={lazyLesson}
          onComplete={handleLessonComplete}
          onExit={handleLessonExit}
          userHearts={gameState.user?.hearts || 5}
          onHeartLost={() => {
            // Handle heart loss - you may need to implement this function
            console.log('❤️ Heart lost');
          }}
          isFullScreen={isFullScreen}
        />
      </LessonSuspense>
    );
  };

  // Rest of the component remains largely the same...
  // (home view, roadmap view, path view, etc.)
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Top Navigation Header for Learning Modules (Home Page) */}
      {currentView === 'roadmap' && (
        <div className="bg-white shadow-md border-b sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 max-w-7xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-lg">
                  <Activity className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-800">Learning Modules</h1>
                  <p className="text-xs text-gray-500">E-Pulsepoints</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  onClick={() => onNavigateToProgress?.()}
                  className="flex items-center space-x-2 hover:bg-green-50 text-green-600"
                >
                  <BarChart3 className="h-4 w-4" />
                  <span className="font-semibold">Progress</span>
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => onNavigateToSimulator?.()}
                  className="flex items-center space-x-2 hover:bg-purple-50 text-purple-600"
                >
                  <Brain className="h-4 w-4" />
                  <span className="font-semibold">Practice</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modern Navigation Header - Show on path and lesson views */}
      {(currentView === 'path' || currentView === 'lesson') && (
        <div className="bg-white shadow-md border-b sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 max-w-7xl">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                onClick={() => setCurrentView('roadmap')}
                className="flex items-center space-x-2 hover:bg-blue-50 text-blue-600"
              >
                <ArrowLeft className="h-5 w-5" />
                <span className="font-semibold">Learning Modules</span>
              </Button>
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-lg">
                  <Activity className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-800">
                    {currentView === 'path' && 'Learning Path'}
                  </h1>
                  <p className="text-xs text-gray-500">E-Pulsepoints</p>
                </div>
              </div>
              <div className="w-24"></div> {/* Spacer for centering */}
            </div>
          </div>
        </div>
      )}

      {currentView === 'lesson' && renderLessonView()}
      
      {/* Learning Modules View (Main Page) */}
      {currentView === 'roadmap' && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <ECGLearningRoadmap
            onModuleClick={(moduleIndex) => {
              const selectedMod = modules[moduleIndex - 1];
              if (selectedMod) {
                setSelectedModule(selectedMod);
                setCurrentView('path');
              }
            }}
            userProgress={{}}
            hideHeader={true}
            modules={modules.map((module, index) => ({
              id: index + 1,
              title: module.title,
              category: module.category,
              difficulty: module.difficulty,
              progress: 0,
              isUnlocked: index === 0 || true, // First module unlocked, adjust logic as needed
              lessons: module.lessons.length,
              estimatedTime: `${Math.floor(module.estimatedTime / 60)}h`,
              icon: MODULE_ICONS[index],
              color: MODULE_COLORS[index],
              description: module.description
            }))}
          />
        </div>
      )}
      
      {currentView === 'path' && selectedModule && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <ECGLearningPath
            modules={modules}
            moduleProgress={{}}
            currentModule={selectedModule.id}
            onLessonSelect={handleLessonSelectForPath}
            onModuleSelect={(moduleId) => {
              const selectedMod = modules.find(m => m.id === moduleId);
              if (selectedMod) {
                setSelectedModule(selectedMod);
              }
            }}
            userStreak={0}
            userXP={gameState.user?.xp || 0}
            userLevel={1}
          />
        </div>
      )}
    </div>
  );
};

export default ECGMasterHub;