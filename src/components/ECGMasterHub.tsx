import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/components/ui/use-toast';
import { useGameState } from '@/hooks/useGameState';
import { getUserAchievements, claimAchievementReward, checkAchievements } from '@/services/achievementService';
import { getUserProgressStats, updateUserProgressOnLessonComplete } from '@/services/progressService';
import { handleLessonCompletion } from '@/services/consolidatedProgressService';
import { useUnifiedNotifications } from '@/hooks/useUnifiedNotifications';
import { useUISounds } from '@/hooks/useUISounds';
import { getAllModules } from '@/services/learningModules.ts'; // FORCE TypeScript version - uses sampleModules, not Firestore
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
  Home,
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
  Bookmark
} from 'lucide-react';

// Import our Duolingo components
import ECGLearningPath from './ECGLearningPath';
import EnhancedDuolingoLesson from './EnhancedDuolingoLesson';
import ECGLearningRoadmap from './ECGLearningRoadmap';
import { LearningModule, ModuleProgress } from '@/types/learning';
import { GameState } from '@/types/game';

// All lessons loaded from Firebase - no local imports needed

// Enhanced progress tracking state
interface ModuleProgressState {
  moduleId: string;
  status: 'locked' | 'available' | 'in-progress' | 'completed' | 'mastered';
  completedLessons: number;
  totalLessons: number;
  lastAccessed?: string;
  averageScore?: number;
  totalTimeSpent?: number;
  streak?: number;
  masteryLevel?: number; // 0-100
}

// Navigation breadcrumb interface
interface Breadcrumb {
  label: string;
  view: string;
  icon?: React.ReactNode;
}

// Enhanced view types
type ViewType = 'home' | 'learn' | 'lesson' | 'notifications' | 'module-detail' | 'learning-path' | 'achievements' | 'profile';

// ECG Mastery Path structure
interface MasteryPath {
  id: string;
  title: string;
  description: string;
  totalModules: number;
  estimatedWeeks: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  prerequisites?: string[];
  modules: string[];
  skillsLearned: string[];
  careerRelevance: string;
  badge?: string;
}

// Props interface for ECGMasterHub component
interface ECGMasterHubProps {
  onLessonComplete: (moduleId: string, lessonId: string, score: number, earnedXP: number, lessonData?: any) => void;
  onHeartLost?: () => void;
  onBack?: () => void;
  onLessonViewChange?: (isInLesson: boolean) => void;
  onOpenShop?: () => void;
  directAccessMode?: boolean;
}

const ECGMasterHub: React.FC<ECGMasterHubProps> = ({
  onLessonComplete,
  onHeartLost,
  onBack,
  onLessonViewChange,
  onOpenShop,
  directAccessMode
}) => {
  // Use useGameState directly to get all the necessary functions and state
  const { gameState, loadLearningProgress, completeLearningLesson } = useGameState();
  const { createNotification } = useUnifiedNotifications();
  
  // Initialize UI sounds
  const { playRewardSound, playClickSound, playSwooshSound, playBrandSound, playCorrectSound, playErrorSound } = useUISounds();
  
  const [currentView, setCurrentView] = useState<ViewType>('home');
  const [selectedLesson, setSelectedLesson] = useState<any>(null);
  const [selectedModule, setSelectedModule] = useState<string | null>(null);
  const [currentModuleId, setCurrentModuleId] = useState<number | null>(null);
  const [breadcrumbs, setBreadcrumbs] = useState<Breadcrumb[]>([
    { label: 'ECG Master', view: 'home', icon: <Home className="w-4 h-4" /> }
  ]);
  
  // New state for Firebase integration
  const [achievements, setAchievements] = useState<any[]>([]);
  const [progressStats, setProgressStats] = useState<any>(null);
  const [isLoadingData, setIsLoadingData] = useState(true);
  
  // Firebase modules state
  const [firebaseModules, setFirebaseModules] = useState<LearningModule[]>([]);
  
  // ECG Mastery Paths - structured learning routes
  const masteryPaths: MasteryPath[] = [
    {
      id: 'fundamentals',
      title: 'ECG Fundamentals Mastery',
      description: 'Master the basics of ECG interpretation from anatomy to rhythm recognition',
      totalModules: 2,
      estimatedWeeks: 4,
      difficulty: 'beginner',
      modules: ['module-1', 'module-2'],
      skillsLearned: ['Heart anatomy', 'Lead placement', 'Basic waveforms', 'Normal rhythms'],
      careerRelevance: 'Essential for nurses, EMTs, and medical students',
      badge: '🏆 ECG Foundation'
    },
    {
      id: 'clinical',
      title: 'Clinical ECG Interpretation',
      description: 'Advanced interpretation skills for real clinical scenarios',
      totalModules: 3,
      estimatedWeeks: 8,
      difficulty: 'intermediate',
      prerequisites: ['fundamentals'],
      modules: ['module-3', 'module-4', 'module-5'],
      skillsLearned: ['Arrhythmia recognition', 'Axis calculation', 'MI diagnosis', 'Clinical correlation'],
      careerRelevance: 'For healthcare professionals and residents',
      badge: '👨‍⚕️ Clinical Expert'
    },
    {
      id: 'advanced',
      title: 'Advanced ECG Mastery',
      description: 'Expert-level interpretation and complex cases',
      totalModules: 2,
      estimatedWeeks: 6,
      difficulty: 'advanced',
      prerequisites: ['clinical'],
      modules: ['module-6', 'module-7'],
      skillsLearned: ['Complex arrhythmias', 'Pacemaker rhythms', 'Drug effects', 'Electrolyte disorders'],
      careerRelevance: 'For cardiologists and critical care specialists',
      badge: '👑 ECG Master'
    }
  ];
  
  // Use gameState for user and progress data
  const user = gameState.user;
  const learningProgress = gameState.learningProgress;

  // Initialize learning progress on component mount
  useEffect(() => {
    const initializeLearningProgress = async () => {
      // Check if learning progress is empty or not loaded and user is authenticated
      if (gameState.isAuthenticated && !gameState.isGuestUser && gameState.user?.id) {
        if (!learningProgress || Object.keys(learningProgress).length === 0) {
          console.log('📚 ECG Master Hub: Loading learning progress for user:', gameState.user.id);
          
          try {
            // Call the loadLearningProgress function to initialize or load existing progress
            await loadLearningProgress();
            console.log('✅ ECG Master Hub: Learning progress loaded successfully');
          } catch (error) {
            console.error('❌ ECG Master Hub: Error loading learning progress:', error);
          }
        } else {
          console.log('✅ ECG Master Hub: Learning progress already loaded with', Object.keys(learningProgress).length, 'modules');
        }
      } else {
        console.log('⚠️ ECG Master Hub: Waiting for user authentication...');
      }
    };

    initializeLearningProgress();
  }, [gameState.isAuthenticated, gameState.user?.id, gameState.isGuestUser, loadLearningProgress, learningProgress]);

  // Load modules from Firebase on component mount
  useEffect(() => {
    const loadModules = async () => {
      setIsLoadingData(true);
      try {
        console.log('📚 ECGMasterHub: Loading modules from getAllModules()...');
        const modules = await getAllModules();
        console.log('✅ ECGMasterHub: Loaded', modules.length, 'modules');
        console.log('📊 ECGMasterHub: Module details:');
        modules.forEach((mod, idx) => {
          console.log(`  ${idx + 1}. ${mod.title} (${mod.difficulty}) - ${mod.lessons.length} lessons`);
        });
        console.log('📋 ECGMasterHub: First module:', modules[0]?.title, '- Lessons:', modules[0]?.lessons?.length);
        console.log('📊 ECGMasterHub: Difficulty distribution:');
        const beginner = modules.filter(m => m.difficulty === 'beginner').length;
        const intermediate = modules.filter(m => m.difficulty === 'intermediate').length;
        const advanced = modules.filter(m => m.difficulty === 'advanced').length;
        console.log(`  Beginner: ${beginner}, Intermediate: ${intermediate}, Advanced: ${advanced}`);
        
        // Modules from Firebase have lessons embedded, no need for separate query
        setFirebaseModules(modules);
      } catch (error) {
        console.error('❌ Error loading modules:', error);
        setFirebaseModules([]);
      } finally {
        setIsLoadingData(false);
      }
    };
    loadModules();
  }, []);

  // Check for recommended module from assessment and auto-navigate
  useEffect(() => {
    const handleRecommendedModule = async () => {
      const recommendedModule = localStorage.getItem('ecg-recommended-module');
      if (recommendedModule && gameState.isAuthenticated) {
        console.log('🎯 Auto-navigating to recommended module:', recommendedModule);
        
        // Navigate to the specific module
        const moduleId = `module-${recommendedModule}`;
        setSelectedModule(moduleId);
        setCurrentView('module-detail');
        
        // Update breadcrumbs
        setBreadcrumbs([
          { label: 'ECG Master', view: 'home', icon: <Home className="w-4 h-4" /> },
          { label: `Module ${recommendedModule}`, view: 'module-detail', icon: <BookOpen className="w-4 h-4" /> }
        ]);
        
        // Clear the stored recommendation
        localStorage.removeItem('ecg-recommended-module');
        
        // Show success notification
        if (gameState.user?.id) {
          await createNotification(
            'Assessment Complete! 🎉',
            `Welcome to Module ${recommendedModule}! This module is recommended based on your assessment performance.`,
            'system'
          );
        }
      }
    };

    handleRecommendedModule();
  }, [gameState.isAuthenticated, gameState.user?.id]);

  // Load user achievements and progress data
  useEffect(() => {
    if (gameState.isAuthenticated && !gameState.isGuestUser && gameState.user?.id) {
      loadUserData();
    }
  }, [gameState.isAuthenticated, gameState.user?.id]);

  const loadUserData = async () => {
    if (!gameState.user?.id) return;
    
    setIsLoadingData(true);
    try {
      // Load achievements and progress stats in parallel
      const [achievementsData, statsData] = await Promise.all([
        getUserAchievements(gameState.user.id),
        getUserProgressStats(gameState.user.id)
      ]);
      
      // Convert Firebase achievements to array format if needed
      let achievementsArray: any[] = [];
      if (achievementsData && achievementsData.achievements) {
        // Convert object to array format
        achievementsArray = Object.entries(achievementsData.achievements).map(([id, achievement]) => ({
          id,
          ...achievement
        }));
      }
      
      setAchievements(achievementsArray);
      setProgressStats(statsData);
      
      console.log('✅ User data loaded:', { achievementsArray, statsData });
    } catch (error) {
      console.error('❌ Failed to load user data:', error);
    } finally {
      setIsLoadingData(false);
    }
  };

  const loadUserAchievements = async () => {
    if (!gameState.user?.id) return;
    
    try {
      const achievementsData = await getUserAchievements(gameState.user.id);
      
      // Convert Firebase achievements to array format if needed
      let achievementsArray: any[] = [];
      if (achievementsData && achievementsData.achievements) {
        // Convert object to array format
        achievementsArray = Object.entries(achievementsData.achievements).map(([id, achievement]) => ({
          id,
          ...achievement
        }));
      }
      
      setAchievements(achievementsArray);
    } catch (error) {
      console.error('❌ Failed to reload achievements:', error);
    }
  };

  // Calculate user level and enhanced stats from Firebase data or defaults
  const userLevel = progressStats?.level || Math.floor((user?.xp || 0) / 1000) + 1;
  const xpToNextLevel = progressStats?.xpToNextLevel || (userLevel * 1000) - (user?.xp || 0);
  const currentStreak = progressStats?.currentStreak || user?.streakCount || 0;
  const hearts = progressStats?.hearts || user?.hearts || 5;
  const lessonsThisWeek = progressStats?.lessonsThisWeek || 3;
  
  // Calculate real progress from Firebase modules and gameState
  const totalLessonsAcrossAllModules = firebaseModules.reduce((sum, module) => sum + module.lessons.length, 0);
  const completedLessonsAcrossAllModules = Object.values(learningProgress).reduce((sum, progress) => sum + progress.completedLessons, 0);
  
  const totalLessons = progressStats?.totalLessons || user?.totalTasksCompleted || completedLessonsAcrossAllModules;
  const perfectLessons = progressStats?.perfectLessons || user?.lessonsPerfected || 0;
  
  // Weekly learning goal progress
  const weeklyGoal = 7; // lessons per week
  const weeklyProgress = (lessonsThisWeek / weeklyGoal) * 100;

  // Navigation helpers
  const navigateToView = (view: ViewType, label: string, icon?: React.ReactNode, additionalData?: any) => {
    setCurrentView(view);
    
    // Notify parent about lesson view changes
    if (onLessonViewChange) {
      onLessonViewChange(view === 'lesson');
    }
    
    // Update breadcrumbs
    const newBreadcrumbs = [...breadcrumbs];
    const existingIndex = newBreadcrumbs.findIndex(b => b.view === view);
    
    if (existingIndex >= 0) {
      // Remove all breadcrumbs after this view
      newBreadcrumbs.splice(existingIndex + 1);
    } else {
      // Add new breadcrumb
      newBreadcrumbs.push({ label, view, icon });
    }
    
    setBreadcrumbs(newBreadcrumbs);
    
    // Handle additional data
    if (additionalData?.moduleId) {
      setSelectedModule(additionalData.moduleId);
    }
  };

  const navigateBack = () => {
    console.log('🔙 NavigateBack called in ECGMasterHub');
    console.log('📊 Current breadcrumbs:', breadcrumbs);
    console.log('🎯 Current view:', currentView);
    console.log('🔢 Breadcrumbs length:', breadcrumbs.length);
    
    if (breadcrumbs.length > 1) {
      const newBreadcrumbs = [...breadcrumbs];
      newBreadcrumbs.pop();
      setBreadcrumbs(newBreadcrumbs);
      
      const previousView = newBreadcrumbs[newBreadcrumbs.length - 1];
      console.log('⬅️ Navigating back to view:', previousView.view);
      console.log('⬅️ New breadcrumbs:', newBreadcrumbs);
      setCurrentView(previousView.view as ViewType);
      
      // Notify parent about lesson view changes
      if (onLessonViewChange) {
        onLessonViewChange(previousView.view === 'lesson');
      }
    } else {
      console.log('🏠 Exiting hub entirely - no more breadcrumbs');
      // Exiting the hub entirely, not in lesson view
      if (onLessonViewChange) {
        onLessonViewChange(false);
      }
      onBack();
    }
  };

  const renderBreadcrumbs = () => (
    <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
      {breadcrumbs.map((crumb, index) => (
        <React.Fragment key={index}>
          {index > 0 && <ChevronRight className="w-4 h-4 text-gray-400" />}
          <button
            onClick={() => {
              if (index < breadcrumbs.length - 1) {
                const newBreadcrumbs = breadcrumbs.slice(0, index + 1);
                setBreadcrumbs(newBreadcrumbs);
                setCurrentView(crumb.view as ViewType);
                
                // Notify parent about lesson view changes
                if (onLessonViewChange) {
                  onLessonViewChange(crumb.view === 'lesson');
                }
              }
            }}
            className={`flex items-center gap-1 hover:text-blue-600 transition-colors ${
              index === breadcrumbs.length - 1 ? 'text-blue-600 font-medium' : 'text-gray-500'
            }`}
          >
            {crumb.icon}
            {crumb.label}
          </button>
        </React.Fragment>
      ))}
    </div>
  );

  // Use Firebase achievements or fallback to local achievements for display
  // Note: Firebase achievements loaded in state will override this if available
  const fallbackAchievements = [
    {
      id: 'first-lesson',
      title: 'ECG Apprentice',
      description: 'Complete your first ECG lesson',
      icon: <BookOpen className="w-6 h-6" />,
      progress: totalLessons > 0 ? 1 : 0,
      total: 1,
      completed: totalLessons > 0,
      rarity: 'common' as const,
      reward: { xp: 50 }
    },
    {
      id: 'fundamentals-master',
      title: 'Fundamentals Master',
      description: 'Complete the ECG Fundamentals module',
      icon: <GraduationCap className="w-6 h-6" />,
      progress: learningProgress['module-1']?.completedLessons || 0,
      total: firebaseModules[0]?.lessons.length || 9,
      completed: learningProgress['module-1']?.status === 'completed',
      rarity: 'rare' as const,
      reward: { xp: 200, gems: 50 }
    },
    {
      id: 'week-streak',
      title: 'Rhythm Master',
      description: 'Maintain a 7-day learning streak',
      icon: <Flame className="w-6 h-6" />,
      progress: Math.min(currentStreak, 7),
      total: 7,
      completed: currentStreak >= 7,
      rarity: 'rare' as const,
      reward: { xp: 100, gems: 25 }
    },
    {
      id: 'perfect-score',
      title: 'Perfect Score',
      description: 'Get a perfect score on any lesson',
      icon: <Star className="w-6 h-6" />,
      progress: perfectLessons > 0 ? 1 : 0,
      total: 1,
      completed: perfectLessons > 0,
      rarity: 'rare' as const,
      reward: { xp: 75, gems: 10 }
    },
    {
      id: 'intermediate-unlock',
      title: 'Rhythm Analyzer',
      description: 'Complete Modules 2 & 3 (Sinus Rhythm + Intervals)',
      icon: <BarChart3 className="w-6 h-6" />,
      progress: (learningProgress['module-2']?.status === 'completed' ? 1 : 0) + (learningProgress['module-3']?.status === 'completed' ? 1 : 0),
      total: 2,
      completed: learningProgress['module-2']?.status === 'completed' && learningProgress['module-3']?.status === 'completed',
      rarity: 'rare' as const,
      reward: { xp: 300, gems: 75 }
    },
    {
      id: 'arrhythmia-expert',
      title: 'Arrhythmia Expert',
      description: 'Master both Atrial & Ventricular Arrhythmias',
      icon: <Activity className="w-6 h-6" />,
      progress: (learningProgress['module-4']?.status === 'completed' ? 1 : 0) + (learningProgress['module-5']?.status === 'completed' ? 1 : 0),
      total: 2,
      completed: false,
      rarity: 'epic' as const,
      reward: { xp: 500, gems: 100 }
    },
    {
      id: 'master-title',
      title: 'ECG Master',
      description: 'Complete all 5 comprehensive modules',
      icon: <Crown className="w-6 h-6" />,
      progress: Object.values(learningProgress).filter(p => p.status === 'completed').length,
      total: 5,
      completed: false,
      rarity: 'legendary' as const,
      reward: { xp: 1000, gems: 200, title: 'ECG Master' }
    }
  ];

  // Use Firebase achievements if available, otherwise use fallback
  const displayAchievements = achievements.length > 0 ? achievements : fallbackAchievements;

  // Convert learning progress for compatibility with ECGLearningPath
  const convertToLegacyProgress = (progressData: Record<string, any>): Record<string, ModuleProgress> => {
    const converted: Record<string, ModuleProgress> = {};
    
    Object.entries(progressData).forEach(([moduleId, progress]) => {
      converted[moduleId] = {
        moduleId,
        userId: user?.id || '',
        status: progress.status === 'completed' ? 'completed' :
                progress.status === 'in-progress' ? 'in-progress' : 'not-started', // All modules available by default
        completedLessons: progress.completedLessons,
        totalLessons: progress.totalLessons,
        completedTasks: progress.completedLessons * 3, // Estimate 3 tasks per lesson
        totalTasks: progress.totalLessons * 3,
        totalPoints: progress.averageScore ? progress.averageScore * progress.completedLessons * 10 : 0,
        earnedPoints: progress.averageScore ? progress.averageScore * progress.completedLessons * 10 : 0,
        averageScore: progress.averageScore || 0,
        timeSpent: progress.totalTimeSpent || 0,
        lastAccessedAt: progress.lastAccessed || new Date().toISOString(),
        correctAnswers: progress.averageScore ? Math.round(progress.averageScore * progress.completedLessons / 10) : 0,
        totalAnswers: progress.completedLessons * 10, // Estimate 10 questions per lesson
        accuracy: progress.averageScore || 0,
        streak: 0, // Will be managed separately
        longestStreak: 0,
        reviewCount: 0,
        masteryLevel: progress.masteryLevel || 0
      };
    });
    
    return converted;
  };

  const handleLessonSelect = async (moduleId: string, lessonId: string) => {
    const module = firebaseModules.find(m => m.id === moduleId);
    const lesson = module?.lessons.find(l => l.id === lessonId);
    
    if (lesson && module) {
      // Simplified: All lessons are now accessible (no module-based unlocking)
      console.log('✅ Lesson selected:', {
        moduleId,
        lessonId,
        title: lesson.title,
        description: lesson.description,
        currentView,
        breadcrumbs: breadcrumbs.map(b => b.view)
      });

      // Check if user has hearts remaining (only for authenticated users)
      if (!gameState.isGuestUser && gameState.user?.id) {
        const { heartManager } = await import('@/services/heartManager');
        const currentHearts = heartManager.getHearts();
        const hasHearts = currentHearts > 0;
        console.log('💖 Heart check for lesson access:', { userId: gameState.user.id, currentHearts, hasHearts });
        
        if (!hasHearts) {
          console.log('❌ Blocking lesson access - no hearts available');
          toast({
            title: '💔 No Hearts Left!',
            description: 'Hearts regenerate after 24 hours. Take a break and come back later, or purchase hearts!',
            variant: 'destructive',
            duration: 5000
          });
          
          // Also create notification for reminder
          await createNotification(
            '💔 No Hearts Left!',
            'Hearts regenerate after 24 hours. Take a break and come back later, or purchase hearts!',
            'hearts'
          );
          
          // Open shop if callback available
          if (onOpenShop) {
            setTimeout(() => {
              onOpenShop();
            }, 2000);
          }
          
          return; // Block lesson access
        }
        
        console.log('✅ Hearts available - allowing lesson access');
      }

      // Load full lesson content from Firebase Hosting JSON files
      console.log('🔄 Loading full lesson content for:', lessonId);
      try {
        // Use lesson ID mapping to get correct file number
        const { getLessonFileNumber } = await import('@/utils/lessonIdMapping');
        const lessonNumber = getLessonFileNumber(lessonId);
        
        if (!lessonNumber) {
          console.error('❌ No lesson file mapping found for:', lessonId);
          toast({
            title: 'Error',
            description: 'Lesson file not found',
            variant: 'destructive'
          });
          return;
        }
        
        console.log('📥 Loading lesson JSON for lesson number:', lessonNumber, 'from lesson ID:', lessonId);
        
        // Load from Firebase Hosting
        const jsonUrl = `https://ecgkid-pulsepoint.web.app/data/json/optimized-lesson-${lessonNumber}.json`;
        const response = await fetch(jsonUrl);
        
        if (!response.ok) {
          throw new Error(`Failed to load lesson: ${response.status} ${response.statusText}`);
        }
        
        const fullLessonData = await response.json();
        console.log('✅ Loaded full lesson data:', {
          hasContent: !!fullLessonData.content,
          hasSlides: !!fullLessonData.content?.slides,
          slidesCount: fullLessonData.content?.slides?.length,
          hasTasks: !!fullLessonData.tasks,
          tasksCount: fullLessonData.tasks?.length
        });
        
        // Merge the metadata from Firebase with the full content from JSON
        const completeLesson = {
          ...lesson,
          ...fullLessonData,
          id: lessonId, // Keep the original lesson ID
          moduleId: moduleId // Keep the original module ID
        };
        
        console.log('✅ Setting selected lesson with full content');
        playClickSound(); // Play click sound when lesson is selected
        setSelectedLesson(completeLesson);
        
      } catch (error) {
        console.error('❌ Error loading full lesson content:', error);
        toast({
          title: 'Error Loading Lesson',
          description: 'Could not load lesson content. Please try again.',
          variant: 'destructive'
        });
        return;
      }
      
      // Ensure we have the proper breadcrumb trail
      // If we're not currently in module-detail view, navigate there first
      if (currentView !== 'module-detail' || selectedModule !== moduleId) {
        console.log('🔄 Setting up module context before lesson');
        setSelectedModule(moduleId);
        // Set up breadcrumbs to include module detail
        const moduleLabel = `${module.title}`;
        setBreadcrumbs([
          { label: 'ECG Master', view: 'home', icon: <Home className="w-4 h-4" /> },
          { label: moduleLabel, view: 'module-detail', icon: <BookOpen className="w-4 h-4" /> },
          { label: lesson.title, view: 'lesson', icon: <BookOpen className="w-4 h-4" /> }
        ]);
      } else {
        // We're already in module-detail, just add lesson to breadcrumbs
        navigateToView('lesson', lesson.title, <BookOpen className="w-4 h-4" />);
      }
      
      setCurrentView('lesson');
      
      // Notify parent about lesson view changes
      if (onLessonViewChange) {
        onLessonViewChange(true);
      }
      
      // Lesson start notification
      if (gameState.user?.id && !gameState.isGuestUser) {
        await createNotification(
          'Lesson Started',
          `Good luck with "${lesson.title}"! You've got this! 💪`,
          'lesson'
        );
      }
    }
  };

  // Enhanced lesson completion with progress tracking
  const handleLessonComplete = async (score: number, timeSpent: number) => {
    if (selectedLesson && gameState.user?.id) {
      const moduleId = selectedLesson.moduleId;
      const lessonId = selectedLesson.id;
      const passed = score >= 70; // Pass threshold
      const perfect = score >= 95; // Perfect score threshold
      
      // Play swoosh sound for lesson completion
      playSwooshSound();
      
      console.log('🎯 ECGMasterHub: Lesson completion starting', {
        moduleId,
        lessonId,
        score,
        timeSpent,
        passed,
        perfect
      });
      
      try {
        console.log('🎯 ECGMasterHub: Starting consolidated lesson completion');
        
        // Use the new consolidated progress service
        try {
          await handleLessonCompletion({
            userId: gameState.user.id,
            moduleId: moduleId || 'module-1',
            lessonId: lessonId || 'lesson-1',
            score,
            timeSpent,
            perfect
          });
          console.log('✅ ECGMasterHub: Consolidated progress update completed');
        } catch (consolidatedError) {
          console.error('⚠️ Consolidated progress update failed:', consolidatedError);
          // Continue with fallback methods
        }
        
        // Also call the original completeLearningLesson for state management
        try {
          await completeLearningLesson(
            moduleId || 'module-1',
            lessonId || 'lesson-1',
            score,
            timeSpent,
            perfect
          );
          console.log('✅ ECGMasterHub: State management lesson completion successful');
        } catch (stateError) {
          console.error('⚠️ State management update failed:', stateError);
          // This is more critical as it affects UI state
          throw stateError;
        }
        
        // Check for new achievements with updated stats
        try {
          const updatedStats = await getUserProgressStats(gameState.user.id);
          console.log('📊 Updated stats for achievement check:', updatedStats);
          
          const newlyCompletedAchievements = await checkAchievements(gameState.user.id, {
            totalLessons: updatedStats.totalLessons || 0,
            completedModules: updatedStats.completedModules || [],
            currentStreak: updatedStats.currentStreak || 0,
            perfectLessons: updatedStats.perfectLessons || 0,
            fastCompletions: updatedStats.fastCompletions || 0
          });
          
          // Show notifications for newly unlocked achievements
          if (newlyCompletedAchievements && newlyCompletedAchievements.length > 0) {
            for (const achievementId of newlyCompletedAchievements) {
              await createNotification(
                '🏆 Achievement Unlocked!',
                `You've earned a new achievement! Check your achievements to claim your reward.`,
                'achievement'
              );
            }
            console.log('🎉 New achievements unlocked:', newlyCompletedAchievements);
          }
          
          console.log('✅ Achievement check completed successfully');
        } catch (achievementError) {
          console.error('⚠️ Achievement check failed (non-critical):', achievementError);
          // Don't throw - achievements are nice to have but not critical
        }
        
        // Reload user data to reflect changes
        try {
          await loadUserData();
          console.log('✅ User data reloaded successfully');
        } catch (userDataError) {
          console.error('⚠️ Failed to reload user data (non-critical):', userDataError);
          // UI will update on next refresh/navigation
        }
        
        console.log('🎉 ECGMasterHub: All updates completed successfully');
        
        // Small delay to ensure all Firebase writes are complete before notifying other components
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Dispatch custom event to notify other components about progress update
        const progressUpdateEvent = new CustomEvent('progressUpdated', {
          detail: {
            userId: gameState.user.id,
            moduleId,
            lessonId,
            score,
            perfect,
            timestamp: Date.now()
          }
        });
        window.dispatchEvent(progressUpdateEvent);
        console.log('📢 ECGMasterHub: Progress update event dispatched');
        
        // Lesson completion notifications
        if (score >= 90) {
          await createNotification(
            'Perfect Score! ⭐',
            `Amazing! You scored ${score}% on "${selectedLesson.title}"`,
            'achievement'
          );
        } else if (score >= 80) {
          await createNotification(
            'Great Job! 👏',
            `Well done! You scored ${score}% on "${selectedLesson.title}"`,
            'lesson'
          );
        } else {
          await createNotification(
            'Lesson Completed! 📚',
            `You completed "${selectedLesson.title}" with ${score}%`,
            'lesson'
          );
        }
        
        // Call parent completion handler with module and lesson IDs
        onLessonComplete(
          moduleId || 'module-1',
          lessonId || `lesson-${Date.now()}`,
          score,
          timeSpent,
          perfect
        );
        
        // Force refresh of learning progress to show newly unlocked lessons
        console.log('🔄 ECGMasterHub: Refreshing learning progress...');
        try {
          await loadLearningProgress();
          console.log('🔄 ECGMasterHub: Learning progress refreshed successfully');
          console.log('📊 Current progress after refresh:', gameState.learningProgress);
        } catch (progressError) {
          console.error('⚠️ Failed to refresh learning progress:', progressError);
          // Continue anyway - user can manually refresh
        }
        
        console.log('🔄 ECGMasterHub: All completion tasks finished, navigating back');
        
        // Navigate back immediately - don't wait for additional delays
        console.log('🔄 ECGMasterHub: Navigating back to module view');
        navigateBack();
        setSelectedLesson(null);
      } catch (error) {
        console.error('❌ Failed to update lesson progress:', error);
        
        // Show specific error message
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        await createNotification(
          'Progress Save Error',
          `Failed to save progress: ${errorMessage}. Your lesson completion was recorded but some data may not be updated.`,
          'system'
        );
        
        // Still navigate back even on error - user completed the lesson
        navigateBack();
        setSelectedLesson(null);
      }
    } else {
      navigateBack();
      setSelectedLesson(null);
    }
  };

  const handleClaimReward = async (achievementId: string) => {
    if (!user?.id) {
      toast({
        title: 'Login Required',
        description: 'Please log in to claim rewards',
        variant: 'destructive'
      });
      return;
    }

    try {
      console.log('🎁 Claiming reward for achievement:', achievementId);
      
      // Use the achievement service to claim the reward
      const result = await claimAchievementReward(user.id, achievementId);
      
      // Achievement reward claim notification
      await createNotification(
        'Reward Claimed! 🎉',
        `You earned ${result.xp || 0} XP${result.gems ? ` and ${result.gems} gems` : ''}!`,
        'reward'
      );
      
      // Play reward sound for successful claim
      playRewardSound();
      
      // Refresh achievements to show updated claimed status
      loadUserAchievements();
      
    } catch (error) {
      console.error('❌ Failed to claim reward:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to claim reward. Please try again.',
        variant: 'destructive'
      });
    }
  };

  // Render Module Detail View
  const renderModuleDetail = () => {
    const module = firebaseModules.find(m => m.id === selectedModule);
    if (!module) return null;

    const progress = learningProgress[module.id];
    const progressPercentage = progress ? (progress.completedLessons / progress.totalLessons) * 100 : 0;
    
    return (
      <div className="space-y-6">
        {/* Module Header */}
        <Card className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
          <CardContent className="p-8">
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
                <Monitor className="w-10 h-10" />
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2">{module.title}</h1>
                <p className="text-blue-100 text-lg mb-4">{module.description}</p>
                <div className="flex items-center gap-4 text-sm">
                  <Badge className="bg-white/20 text-white">
                    {module.difficulty}
                  </Badge>
                  <span>⏱️ {module.estimatedTime} minutes</span>
                  <span>📚 {module.lessons.length} lessons</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">{Math.round(progressPercentage)}%</div>
                <div className="text-blue-100">Complete</div>
              </div>
            </div>
            <div className="mt-6">
              <Progress value={progressPercentage} className="h-3 bg-white/20" />
            </div>
          </CardContent>
        </Card>

        {/* Lessons List */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-green-500" />
              Module Lessons
            </h3>
            <div className="space-y-4">
              {module.lessons.map((lesson, index) => {
                const lessonOrder = lesson.order || (index + 1);
                const completedLessons = progress?.completedLessons || 0;
                
                // Use proper progression-based unlocking (matching ModuleDetail logic)
                const isCompleted = completedLessons >= lessonOrder;
                const isProgressionUnlocked = lessonOrder === 1 || completedLessons >= (lessonOrder - 1);
                const hasHearts = gameState.isGuestUser || (gameState.user?.hearts || 5) > 0;
                const isAvailable = isProgressionUnlocked && (gameState.isGuestUser || hasHearts || isCompleted);
                const isNext = completedLessons === lessonOrder - 1 && !isCompleted;

                console.log(`🎓 Lesson status for "${lesson.title}" (Order: ${lessonOrder}):`, {
                  completedLessons,
                  isAvailable,
                  isCompleted,
                  isNext,
                  isProgressionUnlocked,
                  hasHearts,
                  moduleId: module.id
                });

                const isLocked = !isAvailable;
                const isHeartLocked = isProgressionUnlocked && !gameState.isGuestUser && !hasHearts && !isCompleted;
                const isProgressLocked = !isProgressionUnlocked;

                return (
                  <Card 
                    key={lesson.id}
                    className={`transition-all duration-300 hover:shadow-md ${
                      isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                    } ${isCompleted ? 'bg-green-50 border-green-200' :
                      isNext ? 'bg-blue-50 border-blue-200 shadow-md' :
                      'bg-white border-gray-200 hover:bg-gray-50'
                    }`}
                    onClick={() => isAvailable && handleLessonSelect(module.id, lesson.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${
                          isLocked ? 'bg-gray-300' :
                          isCompleted ? 'bg-green-500' :
                          isNext ? 'bg-blue-500' :
                          'bg-gray-400'
                        }`}>
                          {isHeartLocked ? <Heart className="w-6 h-6 text-red-400" /> :
                           isProgressLocked ? <Lock className="w-6 h-6 text-gray-400" /> :
                           isCompleted ? <CheckCircle className="w-6 h-6" /> :
                           isNext ? <Play className="w-6 h-6" /> :
                           index + 1}
                        </div>
                        
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-900 mb-1">{lesson.title}</h4>
                          <p className="text-gray-600 text-sm mb-2">{lesson.description}</p>
                          <div className="flex items-center gap-3 text-xs text-gray-500">
                            <span>⏱️ {lesson.estimatedTime} min</span>
                            <span>📖 {lesson.content.sections?.length || 1} sections</span>
                            {lesson.content.slides && (
                              <span>🖼️ {lesson.content.slides.length} slides</span>
                            )}
                          </div>
                        </div>

                        <div className="text-right">
                          {isCompleted && (
                            <div className="text-green-600 font-bold">
                              ✓ Completed
                            </div>
                          )}
                          {isNext && isAvailable && (
                            <Badge className="bg-blue-500 text-white">
                              Continue
                            </Badge>
                          )}
                          {isHeartLocked && (
                            <Badge className="bg-red-100 text-red-700">
                              💔 No Hearts
                            </Badge>
                          )}
                          {isProgressLocked && (
                            <Badge className="bg-gray-100 text-gray-700">
                              🔒 Locked
                            </Badge>
                          )}
                          {!isCompleted && !isNext && isAvailable && (
                            <Badge className="bg-gray-500 text-white">
                              Available
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  // Render Learning Path Selection
  const renderLearningPaths = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Choose Your ECG Mastery Path</h2>
        <p className="text-gray-600 text-lg">Select a structured learning journey that matches your goals</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {masteryPaths.map((path) => {
          const completedModules = path.modules.filter(moduleId => 
            learningProgress[moduleId]?.status === 'completed'
          ).length;
          const progressPercentage = (completedModules / path.totalModules) * 100;
          const isUnlocked = !path.prerequisites || 
            path.prerequisites.every(prereq => {
              const prereqPath = masteryPaths.find(p => p.id === prereq);
              return prereqPath?.modules.every(modId => 
                learningProgress[modId]?.status === 'completed'
              );
            });
          
          return (
            <Card 
              key={path.id}
              className={`cursor-pointer hover:shadow-xl transition-all duration-300 hover:scale-105 ${
                isUnlocked 
                  ? 'bg-gradient-to-br from-white to-blue-50 border-blue-200' 
                  : 'bg-gray-50 border-gray-200 opacity-75'
              }`}
              onClick={() => isUnlocked && navigateToView('learn', 'Quick Learn', <BookOpen className="w-4 h-4" />)}
            >
              <CardContent className="p-6">
                <div className="text-center mb-4">
                  <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center text-white font-bold text-xl mb-3 ${
                    path.difficulty === 'beginner' ? 'bg-green-500' :
                    path.difficulty === 'intermediate' ? 'bg-blue-500' : 'bg-purple-500'
                  }`}>
                    {path.difficulty === 'beginner' ? <School className="w-8 h-8" /> :
                     path.difficulty === 'intermediate' ? <Stethoscope className="w-8 h-8" /> :
                     <Crown className="w-8 h-8" />}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{path.title}</h3>
                  <p className="text-gray-600 text-sm mb-4">{path.description}</p>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Progress</span>
                    <span className="font-medium">{completedModules}/{path.totalModules} modules</span>
                  </div>
                  <Progress value={progressPercentage} className="h-2" />
                  
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                    <div>📚 {path.totalModules} modules</div>
                    <div>⏱️ {path.estimatedWeeks} weeks</div>
                  </div>
                  
                  <div className="pt-2 border-t border-gray-200">
                    <p className="text-xs text-gray-500 mb-2">You'll learn:</p>
                    <div className="flex flex-wrap gap-1">
                      {path.skillsLearned.slice(0, 3).map((skill, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {path.skillsLearned.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{path.skillsLearned.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  {path.badge && (
                    <div className="text-center pt-2">
                      <Badge className="bg-yellow-100 text-yellow-800">
                        {path.badge}
                      </Badge>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );

  if (currentView === 'lesson' && selectedLesson) {
    return (
      <div className="fixed inset-0 bg-white z-50 flex flex-col">
        {/* Full-screen lesson content - premium scrolling experience */}
        <div className="flex-1 lesson-viewer-scroll mobile-scroll-optimized scroll-indicator">
          <EnhancedDuolingoLesson
            lesson={selectedLesson}
            onComplete={handleLessonComplete}
            onExit={navigateBack}
            userHearts={hearts}
            onHeartLost={onHeartLost}
            isFullScreen={true}
            onOpenShop={onOpenShop}
          />
        </div>
      </div>
    );
  }

  if (currentView === 'learning-path') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        {/* Navigation Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Button 
                variant="ghost" 
                onClick={navigateBack}
                className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
              <h1 className="text-xl font-bold text-gray-900">Learning Paths</h1>
              <div className="w-16"></div> {/* Spacer */}
            </div>
          </div>
        </div>
        
        <div className="max-w-6xl mx-auto p-4">
          {renderLearningPaths()}
        </div>
      </div>
    );
  }

  if (currentView === 'module-detail') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 w-full overflow-x-hidden">
        {/* Navigation Header */}
        <div className="bg-white shadow-sm border-b w-full">
          <div className="w-full max-w-none px-4 py-4 md:max-w-6xl md:mx-auto">
            <div className="flex items-center justify-between">
              <Button 
                variant="ghost" 
                onClick={navigateBack}
                className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
              <div className="text-center">
                <h1 className="text-lg sm:text-xl font-bold text-gray-900">Module Details</h1>
              </div>
              <div className="w-16"></div> {/* Spacer */}
            </div>
          </div>
        </div>
        
        <div className="w-full max-w-none px-4 py-4 md:max-w-6xl md:mx-auto">
          {renderModuleDetail()}
        </div>
      </div>
    );
  }

  if (currentView === 'learn') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 w-full overflow-x-hidden">
        {/* Navigation Header */}
        <div className="bg-white shadow-sm border-b w-full">
          <div className="w-full max-w-none px-4 py-4 md:max-w-6xl md:mx-auto">
            <div className="flex items-center justify-between">
              <Button 
                variant="ghost" 
                onClick={navigateBack}
                className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
              <h1 className="text-lg sm:text-xl font-bold text-gray-900">ECG Learning Path</h1>
              <div className="w-16"></div> {/* Spacer */}
            </div>
          </div>
        </div>
        
        <ECGLearningPath
          modules={firebaseModules}
          moduleProgress={convertToLegacyProgress(learningProgress)}
          onLessonSelect={handleLessonSelect}
          onModuleSelect={(moduleId) => {
            setSelectedModule(moduleId);
            navigateToView('module-detail', 'Module Details', <BookOpen className="w-4 h-4" />, { moduleId });
          }}
          onOpenShop={onOpenShop}
          userStreak={currentStreak}
          userXP={user?.xp || 0}
          userLevel={userLevel}
          userHearts={user?.hearts ?? 5}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 w-full overflow-x-hidden">
      {/* Main Content */}
      <div className="w-full max-w-sm mx-auto px-3 py-4 space-y-4 sm:max-w-2xl sm:px-4 sm:space-y-6 md:max-w-4xl lg:max-w-6xl">
        
        {/* Simple Welcome Section */}
        <Card className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white overflow-hidden relative w-full">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full"></div>
          <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-white/5 rounded-full"></div>
          <CardContent className="p-3 sm:p-4 md:p-6 relative z-10">
            <div className="text-center">
              <h1 className="text-base sm:text-lg md:text-2xl font-bold mb-2">
                Welcome back, {user?.username || 'Student'}! 
                <span className="inline-block animate-bounce ml-2">👋</span>
              </h1>
              <p className="text-purple-100 text-xs sm:text-sm md:text-base">Continue your ECG mastery journey</p>
            </div>
          </CardContent>
        </Card>

        {/* Quick Navigation Actions */}
        <div className="grid grid-cols-2 gap-3 w-full sm:gap-4 lg:grid-cols-4">
          <Card 
            className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105 bg-gradient-to-br from-green-400 to-emerald-600 text-white overflow-hidden relative w-full"
            onClick={() => navigateToView('learning-path', 'Learning Paths', <Route className="w-4 h-4" />)}
          >
            <div className="absolute -top-4 -right-4 w-16 h-16 sm:w-24 sm:h-24 bg-white/10 rounded-full"></div>
            <CardContent className="p-3 sm:p-4 md:p-6 text-center relative z-10">
              <Route className="w-6 h-6 sm:w-8 sm:h-8 md:w-12 md:h-12 mx-auto mb-2 sm:mb-4" />
              <h3 className="text-xs sm:text-sm md:text-lg lg:text-xl font-bold mb-1 sm:mb-2">Learning Paths</h3>
              <p className="text-green-100 text-[10px] sm:text-xs md:text-sm">Structured ECG mastery journeys</p>
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105 bg-gradient-to-br from-blue-500 to-indigo-600 text-white overflow-hidden relative w-full"
            onClick={() => navigateToView('learn', 'Quick Learn', <BookOpen className="w-4 h-4" />)}
          >
            <div className="absolute -top-4 -right-4 w-16 h-16 sm:w-20 sm:h-20 bg-white/10 rounded-full"></div>
            <CardContent className="p-3 sm:p-4 md:p-6 text-center relative z-10">
              <BookOpen className="w-6 h-6 sm:w-8 sm:h-8 md:w-12 md:h-12 mx-auto mb-2 sm:mb-4" />
              <h3 className="text-xs sm:text-sm md:text-lg lg:text-xl font-bold mb-1 sm:mb-2">Quick Learn</h3>
              <p className="text-blue-100 text-[10px] sm:text-xs md:text-sm">Jump into any module</p>
            </CardContent>
          </Card>
        </div>

        {/* ECG Learning Roadmap Section */}
        <ECGLearningRoadmap 
          onModuleClick={(moduleId) => {
            // Navigate to specific module in learning path
            setCurrentView('learning-path');
            setCurrentModuleId(moduleId);
            // You can add additional logic here to jump to specific module
          }}
          userProgress={(() => {
            // Convert ModuleProgress to percentage-based progress for roadmap
            const convertedProgress: Record<number, number> = {};
            const moduleProgress = progressStats?.moduleProgress || {};
            
            // Map module IDs to roadmap IDs and calculate percentages
            Object.entries(moduleProgress).forEach(([moduleId, progress]) => {
              const roadmapId = parseInt(moduleId.replace('module-', ''));
              if (!isNaN(roadmapId) && progress && typeof progress === 'object') {
                // Safely access properties with fallbacks and proper type checking
                const completedLessons = (progress as any).completedLessons || 0;
                const totalLessons = (progress as any).totalLessons || 1;
                const percentage = Math.round((completedLessons / totalLessons) * 100);
                convertedProgress[roadmapId] = percentage;
              }
            });
            
            return convertedProgress;
          })()}
        />
      </div>
    </div>
  );
};

export default ECGMasterHub;
