import React, { useState, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/components/ui/use-toast';
import { useGameState } from '@/hooks/useGameState';
import { useAuth } from '@/hooks/useAuth';
import { useUserStats } from '@/hooks/useUserStats';
import OnboardingErrorBoundary from './OnboardingErrorBoundary';
import { CompactProfileBadge } from './ProfileBadgeDisplay';
import { useUnifiedNotifications } from '@/hooks/useUnifiedNotifications';
import { useDailyTasks } from '@/hooks/useDailyTasks';
import { useRewardStore } from '@/stores/rewardStore';
import { communityService } from '@/services/communityService';
import HeartShop from './HeartShop';
import HeartRestoredPopup from './HeartRestoredPopup';
import AdminOrderDashboard from './AdminOrderDashboard';
import RewardPopup from './RewardPopup';
import AppSettings from './AppSettings';
import ICUModeScreen from './ICUModeScreen';
import ICUProcedureViewer from './ICUProcedureViewer';
import { TASK_COMPLETED_EVENT, type TaskCompletedDetail } from '@/hooks/useTaskProgress';
import { cn } from '@/lib/utils';
import { 
  BarChart3,
  User,
  Trophy,
  Heart,
  Flame,
  Diamond,
  Star,
  Target,
  Settings,
  Bell,
  Menu,
  X,
  Download,
  BookOpen,
  Calendar,
  TrendingUp,
  Award,
  Zap,
  Crown,
  Play,
  Stethoscope,
  BookMarked,
  HeartPulse,
  Wrench,
  Newspaper,
  Camera,
  GraduationCap,
  Sliders,
  Shield,
  UserCircle,
  HelpCircle,
  LogOut,
  Home as HomeIcon,
  FileText,
  Package2,
  Activity,
  ShoppingBag,
  ShoppingCart,
  Users,
  AlertTriangle,
  Video
} from 'lucide-react';

// Import Heroicons for filled/solid variants in bottom navigation
import { 
  HomeIcon as HomeIconSolid,
  BookOpenIcon as BookOpenIconSolid,
  HeartIcon as HeartIconSolid,
  BeakerIcon as BeakerIconSolid,
  UserGroupIcon as UserGroupIconSolid
} from '@heroicons/react/24/solid';

// Import existing components
import { DailyTasksScreen } from './daily-tasks/DailyTasksScreen';
import { PremiumExamHub } from './PremiumExam/PremiumExamHub';
// import EAnalyzer from './EAnalyzer'; // Removed - feature not available in this version
import Community from './Community';
// import UserProfile from './UserProfile';  // Commented out - using new Profile component instead

import EPulsepointsHome from './EPulsepointsHome';
import DownloadsComponent from './DownloadsComponent';
import ResourcesModal from './ResourcesModal';
import LoginForm from './LoginForm';
import AlgorithmsDashboard from './Algorithms/AlgorithmsDashboard';
import ECGSimulator from './ECGSimulator';
import Profile from './Profile';
import ECGMasterHub from './ECGMasterHub';
import ReelsFeed from './reels/ReelsFeed';
import AdminReelsUpload from './admin/AdminReelsUpload';
// import MusicIntegration from './MusicIntegration';
// import DuolingoSoundManager from './DuolingoSoundManager';
import { ShopModal } from './ShopModal';
import NotificationCenterModal from './NotificationCenterModal';
import { NotificationSettings } from './NotificationSettings';
import FloatingStatsBadge from './FloatingStatsBadge';
import { androidRecoveryManager } from '@/utils/AndroidRecoveryManager';
import ComboBanner from './ComboBanner';
import TaskCompletionNotification from './TaskCompletionNotification';
import SecondaryDrawer from './SecondaryDrawer';
import FAQPage from './FAQPage';
import { useLocation } from 'react-router-dom';
import { DeepLinkService } from '@/services/deepLinkService';
// import UserProfile from './UserProfile';

type ActiveTab = 'home' | 'daily-tasks' | 'learn' | 'algorithms' | 'ecg-simulator' | 'ecg-analyzer' | 'e-analyzer' | 'icu-mode' | 'admin-panel' | 'downloads' | 'faq' | 'community' | 'reels';

const MainDuolingoLayout: React.FC = () => {
  // Get location state for deep link handling
  const location = useLocation();
  const deepLinkState = location.state as { tab?: string; reelId?: string } | null;
  
  // All useState hooks first
  const [activeTab, setActiveTab] = useState<ActiveTab>(
    deepLinkState?.tab === 'reels' ? 'reels' : 'home'
  );
  
  // Handle deep link URL parameters on mount and after login
  useEffect(() => {
    const handleDeepLinkParams = () => {
      const params = DeepLinkService.parseCurrentURL();
      console.log('🔗 Checking URL parameters:', params);
      
      // Handle tab parameter
      if (params.tab) {
        console.log('📍 Setting tab from URL:', params.tab);
        setActiveTab(params.tab as ActiveTab);
      }
      
      // Handle lesson parameter
      if (params.lesson) {
        const lessonNum = parseInt(params.lesson);
        if (DeepLinkService.isValidLessonNumber(lessonNum)) {
          console.log('📚 Opening lesson from deep link:', lessonNum);
          setActiveTab('learn');
          // Trigger lesson open after a short delay to ensure tab is set
          setTimeout(() => {
            const event = new CustomEvent('openLesson', { detail: { lessonNumber: lessonNum } });
            window.dispatchEvent(event);
          }, 100);
        }
      }
      
      // Handle module parameter
      if (params.module) {
        console.log('📖 Opening module from deep link:', params.module);
        setActiveTab('learn');
        setTimeout(() => {
          const event = new CustomEvent('openModule', { detail: { moduleId: params.module } });
          window.dispatchEvent(event);
        }, 100);
      }
      
      // Handle algorithm parameter
      if (params.algorithm) {
        console.log('🔄 Opening algorithm from deep link:', params.algorithm);
        setActiveTab('algorithms');
        setTimeout(() => {
          const event = new CustomEvent('openAlgorithm', { detail: { algorithmName: params.algorithm } });
          window.dispatchEvent(event);
        }, 100);
      }
      
      // Handle quiz parameter
      if (params.quiz) {
        console.log('📝 Opening quiz from deep link:', params.quiz);
        setActiveTab('ecg-simulator');
        setTimeout(() => {
          const event = new CustomEvent('openQuiz', { detail: { quizId: params.quiz } });
          window.dispatchEvent(event);
        }, 100);
      }
      
      // Handle shop parameter
      if (params.shop === 'true' || params.product || params.combo) {
        console.log('🛒 Opening shop from deep link');
        setShowShopModal(true);
      }
      
      // Handle referral code
      if (params.referral) {
        console.log('🎁 Referral code detected:', params.referral);
        // Store referral code for later processing
        localStorage.setItem('pendingReferral', params.referral);
      }
    };
    
    // Check URL params on mount
    handleDeepLinkParams();
  }, []); // Run once on mount
  
  // 🔔 NOTIFICATION NAVIGATION - Listen for Android custom events
  useEffect(() => {
    const handleNavigationEvent = (event: Event) => {
      const customEvent = event as CustomEvent<{ target: string; data?: any }>;
      const { target, data } = customEvent.detail;
      
      console.log('📱 Navigation event received from Android:', { target, data });
      
      // Map notification targets to tabs
      const tabMapping: Record<string, ActiveTab> = {
        'learn': 'learn',
        'home': 'home',
        'daily-tasks': 'daily-tasks',
        'tasks': 'daily-tasks',
        'shop': 'home', // Shop is a modal, navigate to home and open it
        'profile': 'home', // Profile is a modal
        'algorithms': 'algorithms',
        'ecg-simulator': 'ecg-simulator',
        'simulator': 'ecg-simulator',
        'community': 'community',
        'reels': 'reels',
        'downloads': 'downloads',
        'faq': 'faq'
      };
      
      const mappedTab = tabMapping[target.toLowerCase()];
      if (mappedTab) {
        console.log('✅ Navigating to tab:', mappedTab);
        setActiveTab(mappedTab);
        
        // Handle special cases (modals)
        if (target === 'shop') {
          setShowShopModal(true);
        } else if (target === 'profile') {
          setShowProfile(true);
        }
      } else {
        console.warn('⚠️ Unknown navigation target:', target);
      }
    };
    
    window.addEventListener('appNavigate', handleNavigationEvent);
    return () => window.removeEventListener('appNavigate', handleNavigationEvent);
  }, []);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showSecondaryDrawer, setShowSecondaryDrawer] = useState(false);
  const [showResourcesModal, setShowResourcesModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isInAlgorithmInteractiveView, setIsInAlgorithmInteractiveView] = useState(false);
  const [isInLessonView, setIsInLessonView] = useState(false); // Track full-screen lesson state
  const [isInModuleView, setIsInModuleView] = useState(false); // Track algorithm module view state
  const [showOnboarding, setShowOnboarding] = useState(() => {
    // Check if user has seen onboarding before
    return !localStorage.getItem('ecg-onboarding-completed');
  });
  const [showOnboardingAssessment, setShowOnboardingAssessment] = useState(false);
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  const [showNotificationSettings, setShowNotificationSettings] = useState(false);
  const [showAppSettings, setShowAppSettings] = useState(false);
  const [showOrderDashboard, setShowOrderDashboard] = useState(false);
  const [showShopModal, setShowShopModal] = useState(false);
  
  // ICU Mode state
  const [showProcedureViewer, setShowProcedureViewer] = useState(false);
  const [selectedProcedureId, setSelectedProcedureId] = useState<number | null>(null);
  const [showPremiumExam, setShowPremiumExam] = useState(false);
  const [communityPostCount, setCommunityPostCount] = useState<number>(0);
  const [taskCompletionNotif, setTaskCompletionNotif] = useState<{ show: boolean; taskTitle?: string; taskIcon?: string; gems: number; xp: number }>({
    show: false,
    taskTitle: '',
    taskIcon: '✅',
    gems: 0,
    xp: 0
  });
  
  // Direct access mode for ECGMasterHub navigation
  const [directAccessMode, setDirectAccessMode] = useState<'active-module' | 'browse-modules' | null>(null);

  // Subscribe to community post count
  useEffect(() => {
    const unsubscribe = communityService.subscribeToPostCount((count) => {
      setCommunityPostCount(count);
    });

    return () => unsubscribe();
  }, []);

  // Handle deep link navigation to reels from shared links
  useEffect(() => {
    if (deepLinkState?.tab === 'reels') {
      console.log('📱 Opening reels from deep link, reelId:', deepLinkState.reelId);
      setActiveTab('reels');
    }
  }, [deepLinkState]);

  // Custom hooks after all useState calls
  const { user: authUser, loading: authLoading } = useAuth();
  const { 
    gameState, 
    login, 
    logout, // Add logout function
    skipLogin, 
    completeTask, 
    refreshUserStatsImmediately,
    refreshDailyTasks,
    completeLearningLesson,
    loseHeart,
    loadLearningProgress,
    updateUserOnboardingData, // Add onboarding data function
    // Heart shop functions
    showHeartShop,
    hideHeartShop,
    handleHeartPurchaseSuccess,
    handleShopPurchase,
    // Heart restored popup
    showHeartRestoredPopup,
    hideHeartRestoredPopup,
    // Pulsepoints
    usePulsepoint
  } = useGameState();
  
  const { notifications, unreadCount: unreadNotifications } = useUnifiedNotifications();

  // Use new daily tasks system
  const { tasks: dailyTasksList, progress: taskProgress } = useDailyTasks();
  
  // Global reward popup management
  const currentReward = useRewardStore(state => state.currentReward);
  const clearCurrentReward = useRewardStore(state => state.clearCurrentReward);

  // Listen for task completion notifications
  useEffect(() => {
    const handleTaskCompleted = (event: CustomEvent<TaskCompletedDetail>) => {
      console.log('📬 Task completion event received:', event.detail);
      
      // Map task type to icon
      const iconMap: Record<string, string> = {
        quiz: '📝',
        'boost-mode': '🚀',
        'learn-mode': '📚',
        lesson: '📖',
        algorithm: '🔄',
        'digital-product': '🛒',
        event: '🎉',
        streak: '🔥',
        default: '✅'
      };
      
      const taskIcon = iconMap[event.detail.taskType || 'default'] || iconMap.default;
      
      setTaskCompletionNotif({
        show: true,
        taskTitle: event.detail.taskName || 'Task Completed',
        taskIcon: taskIcon,
        gems: event.detail.gems || 0,
        xp: event.detail.xp || 0
      });
    };

    const handleShowLoginForm = () => {
      console.log('🔐 Show login form event received from reels');
      setShowLoginForm(true);
    };

    console.log('👂 Registering task completion and login form event listeners');
    window.addEventListener(TASK_COMPLETED_EVENT as any, handleTaskCompleted);
    window.addEventListener('show-login-form', handleShowLoginForm);
    return () => {
      console.log('🔇 Removing task completion and login form event listeners');
      window.removeEventListener(TASK_COMPLETED_EVENT as any, handleTaskCompleted);
      window.removeEventListener('show-login-form', handleShowLoginForm);
    };
  }, []);

  // Use centralized user stats for consistency across all components
  const userStats = useUserStats(gameState.user);

  // Fallback stats if user is not available
  const defaultStats = {
    id: 'demo-user',
    name: 'ECG Learner',
    level: 1,
    xp: 0,
    xpToNextLevel: 250,
    xpProgress: 0,
    gems: 0,
    gemsProgress: 0,
    rank: 'ECGKid Intern',
    rankProgress: 0,
    currentStreak: 0,
    longestStreak: 0,
    hearts: 5,
    totalTasksCompleted: 0,
    nextLevelXpRequired: 250,
    progressToNextLevel: 0,
  };

  const stats = userStats || defaultStats;

  // Navigation items for bottom tabs - Updated with Community instead of Events
  // Using both outline (lucide) and solid (heroicons) variants for active state
  const navItems = [
    { id: 'home', label: 'Home', icon: HomeIcon, iconSolid: HomeIconSolid },
    { id: 'learn', label: 'Learn', icon: BookOpen, iconSolid: BookOpenIconSolid },
    { id: 'reels', label: 'Watch', icon: Play, iconSolid: Play, isNew: true, isSpecial: true },
    { id: 'ecg-simulator', label: 'Simulator', icon: HeartPulse, iconSolid: HeartIconSolid, isHot: true },
    { id: 'icu-mode', label: 'ICU Mode', icon: Stethoscope, iconSolid: Stethoscope },
  ];

  // ICU Mode available via side menu for admin users
  const icuModeNavItem = { id: 'icu-mode', label: 'ICU Mode', icon: Stethoscope, iconSolid: Stethoscope };

  // Check admin status
  useEffect(() => {
    // Initialize Google Auth for native platforms
    const initAuth = async () => {
      try {
        const { initializeGoogleAuth } = await import('@/services/authService');
        await initializeGoogleAuth();
      } catch (error) {
        console.error('Failed to initialize Google Auth:', error);
      }
    };
    
    initAuth();
    
    if (gameState.isAuthenticated && gameState.user?.id) {
      const checkAdminStatus = async () => {
        try {
          // Use announcement service to check admin status
          const { announcementService } = await import('@/services/announcementService');
          const { auth } = await import('@/firebase');
          
          if (!auth.currentUser) {
            console.log('⚠️ Skipping admin check - user not authenticated with Firebase');
            return;
          }
          
          const userEmail = auth.currentUser.email || gameState.user?.email || '';
          const userId = auth.currentUser.uid || gameState.user?.id || '';
          
          const isAdminUser = announcementService.isAdminUser(userId, userEmail);
          console.log('🔐 Admin check:', { userId, userEmail, isAdmin: isAdminUser });
          
          setIsAdmin(isAdminUser);
        } catch (error) {
          console.error('Error checking admin status:', error);
        }
      };
      checkAdminStatus();
    }
  }, [gameState.isAuthenticated, gameState.user?.id]);

  // CRITICAL FIX: Reset all fullscreen states when activeTab changes
  // This ensures header and bottom nav reappear when navigating back to normal tabs
  useEffect(() => {
    console.log('🔄 Tab changed to:', activeTab, '- Resetting fullscreen states');
    
    // Only reset states if NOT in special fullscreen tabs
    if (activeTab !== 'ecg-simulator' && activeTab !== 'community') {
      if (isInLessonView) {
        console.log('✅ Resetting isInLessonView to false');
        setIsInLessonView(false);
      }
      if (isInModuleView) {
        console.log('✅ Resetting isInModuleView to false');
        setIsInModuleView(false);
      }
      if (isInAlgorithmInteractiveView) {
        console.log('✅ Resetting isInAlgorithmInteractiveView to false');
        setIsInAlgorithmInteractiveView(false);
      }
    }
  }, [activeTab]);

  // Handle task completion with Duolingo-style feedback
  const handleCompleteTask = async (taskId: string, isCorrect: boolean) => {
    try {
      await completeTask(taskId, isCorrect);
      
      if (isCorrect) {
        // Duolingo-style success feedback
        toast({
          title: "Brilliant! ✨",
          description: "Perfect answer! You're making great progress!",
          duration: 3000,
        });
        
        // Show additional motivation for streaks
        if (stats.currentStreak > 0 && stats.currentStreak % 5 === 0) {
          setTimeout(() => {
            toast({
              title: `${stats.currentStreak} Day Streak! 🔥`,
              description: "You're on fire! Keep the momentum going!",
              duration: 4000,
            });
          }, 1500);
        }
      } else {
        // Heart deduction is now handled by EnhancedDuolingoLesson component
        // via onHeartLost callback - no need to call loseHeart() here
        // This prevents duplicate heart deduction
        
        // Just show encouraging feedback
        const remainingHearts = Math.max(0, (gameState.user?.hearts ?? 0));
        
        if (remainingHearts <= 1) {
          toast({
            title: "💔 Low on Hearts!",
            description: "Be careful - hearts regenerate every 24 hours!",
            variant: "destructive",
            duration: 5000,
          });
        } else {
          toast({
            title: "Keep Trying!",
            description: "Don't worry - every mistake is a step toward mastery!",
            variant: "destructive",
            duration: 3000,
          });
        }
      }
    } catch (error) {
      console.error('Error completing task:', error);
      toast({
        title: "Connection Issue",
        description: "Please check your internet and try again.",
        variant: "destructive"
      });
    }
  };

  // Check if authenticated user needs onboarding assessment
  useEffect(() => {
    console.log('🔍 MainDuolingo: Checking onboarding state:', {
      isAuthenticated: gameState.isAuthenticated,
      userId: gameState.user?.id,
      onboardingCompleted: gameState.user?.onboardingCompleted,
      currentShowOnboardingAssessment: showOnboardingAssessment
    });
    
    if (gameState.isAuthenticated && gameState.user?.id && !gameState.user.onboardingCompleted && !showOnboardingAssessment) {
      console.log('🎯 MainDuolingo: Setting showOnboardingAssessment to true');
      setShowOnboardingAssessment(true);
    } else if (gameState.user?.onboardingCompleted && showOnboardingAssessment) {
      console.log('🎯 MainDuolingo: Onboarding completed, setting showOnboardingAssessment to false');
      setShowOnboardingAssessment(false);
    }
  }, [gameState.isAuthenticated, gameState.user?.id, gameState.user?.onboardingCompleted]);

  // Debug: Monitor showPremiumExam state changes
  useEffect(() => {
    console.log('👀 showPremiumExam state changed:', showPremiumExam);
    if (showPremiumExam) {
      console.log('✅ Premium Exam should now be visible!');
    }
  }, [showPremiumExam]);

  // Reset directAccessMode when activeTab changes (except for learn tab)
  useEffect(() => {
    if (activeTab !== 'learn') {
      setDirectAccessMode(null);
    }
  }, [activeTab]);

  // Handle hardware back button for internal navigation ONLY
  // Global handler in App.tsx handles app exit on home tab
  useEffect(() => {
    let backButtonListener: any;

    const setupInternalBackHandler = async () => {
      if (Capacitor.isNativePlatform()) {
        backButtonListener = await CapacitorApp.addListener('backButton', () => {
          console.log('🔙 [MainLayout] Back button - states:', {
            isInLessonView,
            isInModuleView,
            isInAlgorithmInteractiveView,
            activeTab
          });
          
          // INTERNAL NAVIGATION PRIORITY (handles deep states first)
          // These states consume the back event and prevent propagation to App.tsx
          if (isInLessonView) {
            console.log('🔙 Exiting lesson view → home');
            setIsInLessonView(false);
            setActiveTab('home');
            // Event consumed - App.tsx handler won't fire
            return;
          }
          
          if (isInModuleView) {
            console.log('🔙 Exiting algorithm module → algorithms tab');
            setIsInModuleView(false);
            setActiveTab('algorithms');
            return;
          }
          
          if (isInAlgorithmInteractiveView) {
            console.log('🔙 Exiting algorithm interactive → algorithms tab');
            setIsInAlgorithmInteractiveView(false);
            setActiveTab('algorithms');
            return;
          }
          
          if (activeTab === 'ecg-simulator') {
            console.log('🔙 Exiting ECG simulator → home');
            setActiveTab('home');
            return;
          }
          
          if (activeTab !== 'home') {
            console.log('🔙 Going back to home tab from:', activeTab);
            setActiveTab('home');
            return;
          }
          
          // If already on home tab AND no deep state active,
          // let the event propagate to App.tsx for double-back-to-exit logic
          console.log('🔙 On home tab - letting App.tsx handle exit logic');
        });
      }
    };

    setupInternalBackHandler();

    return () => {
      if (backButtonListener) {
        backButtonListener.remove();
      }
    };
  }, [isInLessonView, isInModuleView, isInAlgorithmInteractiveView, activeTab]);

  // Show onboarding if user is new or hasn't completed professional onboarding
  // Removed AdvancedOnboarding component - skip onboarding for now
  if (!gameState.isAuthenticated && !gameState.isGuestUser && showOnboarding) {
    setShowOnboarding(false);
    setShowLoginForm(true);
  }

  // Removed AdvancedOnboarding assessment - skip for authenticated users
  if (gameState.isAuthenticated && showOnboardingAssessment && gameState.user?.id) {
    setShowOnboardingAssessment(false);
  }

  // Show login form after onboarding or if returning user hasn't authenticated OR if explicitly requested
  // But wait for auth to initialize to prevent flash
  if (authLoading) {
    // Show loading state while Firebase auth initializes
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }
  
  if ((!gameState.isAuthenticated && !gameState.isGuestUser && (showLoginForm || !showOnboarding)) || 
      (gameState.isGuestUser && showLoginForm)) {
    console.log('🔐 MainDuolingoLayout - Showing login form');
    console.log('🔐 Auth status:', gameState.isAuthenticated);
    console.log('🔐 Guest status:', gameState.isGuestUser);
    console.log('🔐 Show login form:', showLoginForm);
    
    // Store current URL for post-login redirect
    if (showLoginForm && window.location.search) {
      DeepLinkService.storeDeepLinkDestination(window.location.href);
    }
    
    return <LoginForm 
      onLogin={async (username, email) => {
        console.log('🔐 Login form - onLogin called');
        await login(username, email);
        
        // Apply stored onboarding data after successful login
        const storedOnboardingData = localStorage.getItem('ecg-onboarding-data');
        if (storedOnboardingData && updateUserOnboardingData) {
          try {
            const onboardingData = JSON.parse(storedOnboardingData);
            await updateUserOnboardingData(onboardingData);
            localStorage.removeItem('ecg-onboarding-data'); // Clean up
          } catch (error) {
            console.error('Error applying stored onboarding data:', error);
          }
        }
        
        // Check for pending deep link and redirect
        const pendingUrl = DeepLinkService.retrieveDeepLinkDestination();
        if (pendingUrl) {
          console.log('✅ Redirecting to deep link destination:', pendingUrl);
          // Extract and apply URL parameters
          const params = DeepLinkService.parseCurrentURL();
          if (params.tab) setActiveTab(params.tab as ActiveTab);
          if (params.lesson) {
            const lessonNum = parseInt(params.lesson);
            setActiveTab('learn');
            setTimeout(() => {
              const event = new CustomEvent('openLesson', { detail: { lessonNumber: lessonNum } });
              window.dispatchEvent(event);
            }, 100);
          }
          if (params.algorithm) {
            setActiveTab('algorithms');
            setTimeout(() => {
              const event = new CustomEvent('openAlgorithm', { detail: { algorithmName: params.algorithm } });
              window.dispatchEvent(event);
            }, 100);
          }
        }
        
        setShowLoginForm(false); // Hide login form after successful login
      }} 
      onSkipLogin={() => {
        console.log('🔐 Login form - onSkipLogin called');
        setShowLoginForm(false);
        skipLogin();
      }}
    />;
  }

  // Handle notification clicks with navigation
  const handleNotificationClick = (notification: any) => {
    console.log('🔔 Notification clicked in layout:', notification);
    
    if (notification.actionUrl) {
      let targetUrl = notification.actionUrl;
      
      // Parse /dashboard URLs to extract tab parameter
      if (targetUrl.includes('/dashboard')) {
        const urlParams = new URLSearchParams(targetUrl.split('?')[1] || '');
        const tab = urlParams.get('tab');
        if (tab) {
          console.log('📍 Navigating to tab from dashboard URL:', tab);
          setActiveTab(tab as any);
          return;
        }
      }
      
      // Handle direct path navigation
      switch (targetUrl) {
        case '/learn':
          setActiveTab('learn');
          break;
        case '/profile':
          setShowProfile(true);
          break;
        case '/daily-tasks':
          setActiveTab('daily-tasks');
          break;
        case '/shop':
          setShowShopModal(true);
          break;
        case '/algorithms':
          setActiveTab('algorithms');
          break;
        case '/ecg-simulator':
          setActiveTab('ecg-simulator');
          break;
        case '/community':
          setActiveTab('community');
          break;
        default:
          // Handle external URLs
          if (targetUrl.startsWith('http')) {
            window.open(targetUrl, '_blank');
          } else {
            // Try to match tab name from URL path
            const tabMatch = targetUrl.match(/\/([^/?]+)/);
            if (tabMatch && tabMatch[1]) {
              const tabName = tabMatch[1];
              const validTabs = ['home', 'learn', 'progress', 'daily-tasks', 'shop', 'algorithms', 'ecg-simulator', 'community'];
              if (validTabs.includes(tabName)) {
                console.log('📍 Navigating to tab from path:', tabName);
                setActiveTab(tabName as any);
              } else {
                console.warn('⚠️ Invalid tab name:', tabName);
              }
            }
          }
          break;
      }
    }
  };

  // Main content based on active tab
  const renderMainContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom duration-500">
            <EPulsepointsHome 
              gameState={gameState}
              totalModules={10}
              onOpenShop={() => setShowShopModal(true)}
              onShowLogin={() => setShowLoginForm(true)}
              onNavigate={(view) => {
                if (view === 'roadmap') {
                  // Direct navigation to active module
                  console.log('🎯 Setting directAccessMode to active-module for roadmap navigation');
                  setDirectAccessMode('active-module');
                  setActiveTab('learn');
                } else if (view === 'reels') {
                  setActiveTab('reels');
                } else if (view === 'practice') {
                  setActiveTab('ecg-simulator');
                } else if (view === 'algorithms') {
                  setActiveTab('algorithms');
                } else if (view === 'community') {
                  setActiveTab('community');
                } else if (view === 'events') {
                  // Events not implemented yet - navigate to community
                  setActiveTab('community');
                } else if (view === 'e-analyzer') {
                  setActiveTab('ecg-analyzer'); // Changed from 'e-analyzer' to 'ecg-analyzer' which exists in type
                } else if (view === 'premium-exam') {
                  setShowPremiumExam(true);
                } else if (view === 'icu-mode') {
                  setActiveTab('icu-mode');
                }
              }}
              onBack={() => setActiveTab('home')}
            />
          </div>
        );
      case 'learn':
        return (
          <div className="animate-in fade-in slide-in-from-bottom duration-500">
            <ECGMasterHub 
              onLessonComplete={completeLearningLesson}
              onHeartLost={loseHeart}
              onBack={() => {
                setActiveTab('home');
                setDirectAccessMode(null); // Reset direct access mode
              }}
              onLessonViewChange={setIsInLessonView}
              onOpenShop={showHeartShop}
              directAccessMode={!!directAccessMode}
            />
          </div>
        );

      case 'daily-tasks':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom duration-500">
            <DailyTasksScreen 
              onNavigate={(target) => {
                // Remove leading slash and convert to ActiveTab
                const cleanTarget = target.startsWith('/') ? target.slice(1) : target;
                console.log(`🎯 MainDuolingoLayout navigation: ${target} → ${cleanTarget}`);
                setActiveTab(cleanTarget as ActiveTab);
              }} 
              onShowLogin={() => setShowLoginForm(true)}
            />
          </div>
        );

      case 'faq':
        return (
          <div className="animate-in fade-in slide-in-from-bottom duration-500">
            <FAQPage onBack={() => setActiveTab('home')} />
          </div>
        );

      case 'algorithms':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom duration-500">
            <AlgorithmsDashboard 
              onShowLogin={() => setShowLoginForm(true)}
              onBack={() => setActiveTab('home')}
              onInteractiveViewChange={setIsInAlgorithmInteractiveView}
            />
          </div>
        );

      case 'ecg-simulator':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom duration-500">
            <ECGSimulator 
              onBack={() => setActiveTab('home')}
              onOpenShop={() => setShowShopModal(true)}
              onNavigatePremiumExam={() => setShowPremiumExam(true)}
            />
          </div>
        );

      case 'ecg-analyzer':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom duration-500">
            {/* <EAnalyzer /> - Feature removed for this version */}
            <div className="p-8 text-center text-gray-500">
              <h3 className="text-lg font-semibold mb-2">E-Analyzer Coming Soon!</h3>
              <p>This feature will be available in the next version.</p>
            </div>
          </div>
        );

      case 'community':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom duration-500">
            <Community onBack={() => setActiveTab('home')} />
          </div>
        );

      case 'icu-mode':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom duration-500">
            {showProcedureViewer ? (
              <ICUProcedureViewer
                procedureId={selectedProcedureId!}
                onBack={() => setShowProcedureViewer(false)}
                onComplete={() => {
                  setShowProcedureViewer(false);
                  // Add reward using the reward store
                  const { addReward } = useRewardStore.getState();
                  addReward('xp', 200, 'lesson', gameState.user?.xp || 0);
                }}
              />
            ) : (
              <ICUModeScreen
                onBack={() => setActiveTab('home')}
                onNavigate={(tab) => setActiveTab(tab as ActiveTab)}
                onOpenProcedure={(procedureId) => {
                  setSelectedProcedureId(procedureId);
                  setShowProcedureViewer(true);
                }}
              />
            )}
          </div>
        );

      case 'reels':
        return (
          <div className="h-screen w-full overflow-hidden">
            <ReelsFeed onNavigate={(tab) => setActiveTab(tab as any)} />
          </div>
        );

      case 'downloads':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom duration-500">
            <DownloadsComponent 
              onBack={() => setActiveTab('home')} 
              onOpenShop={() => setShowShopModal(true)}
            />
          </div>
        );

      case 'admin-panel':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom duration-500">
            <AdminOrderDashboard />
          </div>
        );

      default:
        return <div>Tab content not found</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Floating Stats Badge - Hidden on reels to prevent overlap */}
      <FloatingStatsBadge hideOnReels={activeTab === 'reels'} />
      {/* Mobile Header */}
      {/* Header - Hidden during lesson view, community, ECG simulator, reels, and algorithm module view */}
      {!isInLessonView && !isInModuleView && activeTab !== 'community' && activeTab !== 'ecg-simulator' && activeTab !== 'reels' && !isInAlgorithmInteractiveView && (
        <header className="bg-white/95 backdrop-blur-md shadow-sm border-b sticky top-0 z-40">
          <div className="px-4 py-2.5 md:px-6 md:py-3">
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2 md:gap-3">
                {/* Sliders Menu Button - Left Side */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSecondaryDrawer(true)}
                  className="p-1.5 md:p-2 hover:bg-purple-50 rounded-lg transition-colors"
                >
                  <Sliders className="w-4 h-4 md:w-5 md:h-5 text-purple-600" />
                </Button>
                
                {/* App Name/Logo - Clickable */}
                <button 
                  onClick={() => setShowSecondaryDrawer(true)}
                  className="flex items-center gap-1.5 group flex-shrink-0 hover:opacity-80 transition-opacity"
                >
                  <div className="relative">
                    <img 
                      src="/logo.png" 
                      alt="E-Pulsepoints" 
                      className="w-8 h-8 md:w-10 md:h-10 object-contain drop-shadow-lg transition-transform group-hover:scale-110"
                    />
                  </div>
                  <span className="text-sm md:text-base font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent hidden xs:block">
                    E-pulsepoints
                  </span>
                </button>
                
                {stats.currentStreak > 0 && (
                  <div className="hidden sm:flex items-center gap-1 bg-gradient-to-r from-orange-100 to-amber-100 px-2 py-1 md:px-3 md:py-1.5 rounded-full border border-orange-200">
                    <Flame className="w-3 h-3 md:w-4 md:h-4 text-orange-500" />
                    <span className="text-xs md:text-sm font-bold text-orange-700">{stats.currentStreak}</span>
                  </div>
                )}
              </div>
              
              <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2.5 flex-shrink-0">
                {/* Community Button - Header Right */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveTab('community')}
                  className="flex items-center gap-1.5 py-1.5 px-2 md:px-3 rounded-lg transition-all text-gray-600 hover:text-purple-700 hover:bg-purple-50"
                >
                  <Users className="w-4 h-4" />
                  <span className="text-sm font-medium hidden sm:block">Community</span>
                  {communityPostCount > 0 && (
                    <Badge className="h-5 px-1.5 text-xs bg-purple-600 text-white hover:bg-purple-600">
                      {communityPostCount > 9 ? '9+' : communityPostCount}
                    </Badge>
                  )}
                </Button>

                {/* Algorithms Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveTab('algorithms')}
                  className={cn(
                    "relative group p-1.5 sm:p-2 md:p-2.5 h-auto rounded-xl transition-all flex-shrink-0",
                    activeTab === 'algorithms' 
                      ? "bg-gradient-to-br from-indigo-50 to-blue-50"
                      : "hover:bg-indigo-50"
                  )}
                >
                  <div className="flex items-center gap-0.5 sm:gap-1">
                    <Stethoscope className={cn(
                      "w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7",
                      activeTab === 'algorithms' ? "text-indigo-600" : "text-indigo-500"
                    )} />
                  </div>
                </Button>
                
                {/* Daily Tasks Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveTab('daily-tasks')}
                  className={cn(
                    "relative group p-1.5 sm:p-2 md:p-2.5 h-auto rounded-xl transition-all flex-shrink-0",
                    activeTab === 'daily-tasks' 
                      ? "bg-gradient-to-br from-orange-50 to-amber-50"
                      : "hover:bg-orange-50"
                  )}
                >
                  <div className="relative">
                    <Target className={cn(
                      "w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7",
                      activeTab === 'daily-tasks' ? "text-orange-600" : "text-orange-500"
                    )} />
                    {/* Task completion count badge - using new task system */}
                    {(() => {
                      const completed = taskProgress?.tasksCompleted || 0;
                      const total = dailyTasksList?.length || 5;
                      const remaining = total - completed;
                      
                      // Only show badge if there are remaining tasks
                      if (remaining > 0) {
                        return (
                          <div className="absolute -top-2 -right-2 min-w-[28px] h-5 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                            <span className="text-[9px] font-bold text-white px-1.5">{remaining}/{total}</span>
                          </div>
                        );
                      }
                      return null; // Hide badge when all tasks completed
                    })()}
                  </div>
                </Button>


                {/* Premium ECG Exam Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    console.log('🎓 Premium Exam header button clicked!');
                    console.log('📊 showPremiumExam before:', showPremiumExam);
                    setShowPremiumExam(true);
                    console.log('📊 setShowPremiumExam(true) called');
                  }}
                  className="relative group p-1.5 sm:p-2 md:p-2.5 h-auto bg-gradient-to-r from-purple-500/10 to-blue-500/10 hover:from-purple-500/20 hover:to-blue-500/20 border border-purple-200 rounded-xl transition-all flex-shrink-0"
                >
                  <div className="relative">
                    <Crown className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-purple-600" />
                    {/* Live Badge */}
                    <div className="absolute -top-1 -right-1">
                      <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                    </div>
                  </div>
                </Button>

                {/* Shop Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowShopModal(true)}
                  className="relative group hover:bg-purple-50 p-1.5 sm:p-2 md:p-2.5 h-auto rounded-xl transition-all flex-shrink-0"
                >
                  <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-purple-600" />
                </Button>

                {/* Mobile Menu Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowMobileMenu(true)}
                  className="lg:hidden p-1.5 sm:p-2 h-auto rounded-xl"
                >
                  <Menu className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-gray-700" />
                </Button>
              </div>
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className={`${
        isInLessonView || isInModuleView || activeTab === 'ecg-simulator' || activeTab === 'reels' || isInAlgorithmInteractiveView
          ? '' 
          : 'pb-20 md:pb-4'
      }`}>
        <div className="w-full">
          {renderMainContent()}
        </div>
      </main>

      {/* Bottom Navigation - Hidden during lesson view, ECG simulator, reels, and algorithm interactive view */}
      {!isInLessonView && !isInModuleView && activeTab !== 'ecg-simulator' && activeTab !== 'reels' && !isInAlgorithmInteractiveView && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-gray-200/80 z-30 shadow-lg">
          <div className="px-2">
            <div className="flex items-center justify-around py-2">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                const isCommunity = item.id === 'community';
                const isSimulator = item.id === 'ecg-simulator';
                const isWatch = item.id === 'reels';
                // Use solid icon variant when active, outline when inactive
                const Icon = isActive && item.iconSolid ? item.iconSolid : item.icon;
                
                return (
                  <Button
                    key={item.id}
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      console.log('🎯 Bottom nav clicked:', item.id);
                      // Reset all fullscreen states when navigating via bottom nav
                      setIsInLessonView(false);
                      setIsInModuleView(false);
                      setIsInAlgorithmInteractiveView(false);
                      
                      // Handle Learn tab with browse-modules mode
                      if (item.id === 'learn') {
                        console.log('🎯 Setting directAccessMode to browse-modules for Learn tab');
                        setDirectAccessMode('browse-modules');
                      } else {
                        setDirectAccessMode(null);
                      }
                      
                      setActiveTab(item.id as ActiveTab);
                    }}
                    className={cn(
                      "flex-1 flex flex-col items-center gap-1 py-3 px-1 rounded-xl relative min-h-[60px] transition-all duration-200 ease-out",
                      isActive
                        ? "text-green-600 bg-gradient-to-br from-green-50 to-emerald-50"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-50/80"
                    )}
                  >
                    <div className="relative">
                      <div className={cn(
                        "p-1.5 rounded-full transition-all duration-200 ease-out",
                        isActive 
                          ? "bg-gradient-to-br from-green-100 to-emerald-100" 
                          : ""
                      )}>
                        <Icon className="w-6 h-6 md:w-7 md:h-7 transition-all duration-200 ease-out" />
                      </div>
                      
                      {/* Fire overlay for Simulator (hot item) */}
                      {isSimulator && (
                        <div className="absolute -top-0.5 -right-0.5">
                          <Flame className="w-4 h-4 text-orange-500 animate-pulse" />
                        </div>
                      )}
                      
                      {/* Community post count badge */}
                      {isCommunity && communityPostCount > 0 && (
                        <div className="absolute -top-2 -right-2">
                          <div className="relative">
                            <div className="bg-gradient-to-br from-purple-500 to-pink-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center shadow-lg animate-pulse">
                              {communityPostCount > 10 ? '10+' : communityPostCount}
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* LIVE indicator for Reels (red dot only) */}
                      {isWatch && (
                        <div className="absolute -top-0.5 -right-0.5">
                          <div className="w-2.5 h-2.5 bg-red-600 rounded-full shadow-lg animate-pulse" />
                        </div>
                      )}
                    </div>
                    <span className={cn(
                      "text-xs font-medium leading-tight",
                      isActive ? "font-bold" : ""
                    )}>{item.label}</span>
                    
                    {/* Active indicator */}
                    {isActive && (
                      <div className={cn(
                        "absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 h-1 rounded-t-full",
                        isWatch
                          ? "bg-white/60"
                          : "bg-gradient-to-r from-green-500 to-emerald-500"
                      )} />
                    )}
                  </Button>
                );
              })}
            </div>
          </div>
        </nav>
      )}

      {/* Mobile Menu Overlay */}
      {showMobileMenu && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            onClick={() => setShowMobileMenu(false)} 
          />
          <div className="absolute top-0 right-0 w-80 h-full bg-white shadow-2xl flex flex-col">
            {/* Header */}
            <div className="p-3 border-b border-gray-200 bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-600 text-white">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold">Menu</h3>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowMobileMenu(false)} 
                  className="text-white hover:bg-white/20 p-1"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* User Profile Section */}
              <div className="mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30">
                    <User className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-1 mb-0.5">
                      <h3 className="font-bold text-base">{stats.name}</h3>
                      <CompactProfileBadge userRank={(stats.rank as any) || 'ECGKid Intern'} className="scale-75" />
                    </div>
                    <p className="text-blue-100 text-sm">Level {stats.level} • {stats.xp} XP</p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs text-blue-100 mb-1">
                  <span>Progress to Level {stats.level + 1}</span>
                  <span>{Math.round((stats.xp % stats.xpToNextLevel) / stats.xpToNextLevel * 100)}%</span>
                </div>
                <div className="w-full bg-white/20 backdrop-blur-sm rounded-full h-1.5 border border-white/30">
                  <div 
                    className="bg-gradient-to-r from-white to-blue-100 h-1.5 rounded-full"
                    style={{ width: `${(stats.xp % stats.xpToNextLevel) / stats.xpToNextLevel * 100}%` }}
                  />
                </div>
              </div>

              {/* Quick Stats Grid */}
              <div className="grid grid-cols-5 gap-1">
                {[
                  { icon: Heart, value: gameState.user?.hearts ?? 5, color: 'red', label: 'Hearts' },
                  { icon: Diamond, value: stats.gems, color: 'blue', label: 'Gems' },
                  { icon: Zap, value: Math.max(0, gameState.user?.pulsepoints ?? 0), color: 'purple', label: 'PulsePoints' },
                  { icon: Flame, value: stats.currentStreak, color: 'orange', label: 'Streak' },
                  { icon: Star, value: stats.level, color: 'yellow', label: 'Level' }
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div 
                      key={stat.label}
                      className="flex items-center justify-center bg-white/15 backdrop-blur-sm p-1.5 rounded-lg border border-white/20"
                    >
                      <div className="text-center">
                        <Icon className={`w-3 h-3 mx-auto mb-0.5 text-${stat.color}-300`} />
                        <div className="text-xs font-bold">{stat.value}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Menu Content */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-3 space-y-4">
                
                {/* Main Navigation */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-1 flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                    Main
                  </h4>
                  <div className="space-y-2">
                    <Button
                      variant="ghost"
                      className={`w-full justify-start gap-3 py-3.5 h-auto rounded-xl transition-all ${activeTab === 'home' ? 'bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-700 shadow-sm' : 'hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100'}`}
                      onClick={() => { setActiveTab('home'); setShowMobileMenu(false); }}
                    >
                      <HomeIcon className={`w-6 h-6 ${activeTab === 'home' ? 'text-blue-600' : 'text-gray-600'}`} />
                      <span className="flex-1 text-left text-base font-medium">Home</span>
                    </Button>
                    
                    <Button
                      variant="ghost"
                      className={`w-full justify-start gap-3 py-3.5 h-auto rounded-xl transition-all ${activeTab === 'learn' ? 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 shadow-sm' : 'hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100'}`}
                      onClick={() => { setActiveTab('learn'); setShowMobileMenu(false); }}
                    >
                      <BookOpen className={`w-6 h-6 ${activeTab === 'learn' ? 'text-blue-600' : 'text-gray-600'}`} />
                      <span className="flex-1 text-left text-base font-medium">Learn</span>
                      <Badge className="text-xs px-1.5 py-0 bg-blue-100 text-blue-700 border-0">
                        8 Modules
                      </Badge>
                    </Button>
                    
                    <Button
                      variant="ghost"
                      className={`w-full justify-start gap-3 py-3.5 h-auto rounded-xl transition-all ${activeTab === 'daily-tasks' ? 'bg-gradient-to-r from-orange-50 to-amber-50 text-orange-700 shadow-sm' : 'hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100'}`}
                      onClick={() => { setActiveTab('daily-tasks'); setShowMobileMenu(false); }}
                    >
                      <Target className={`w-6 h-6 ${activeTab === 'daily-tasks' ? 'text-orange-600' : 'text-gray-600'}`} />
                      <span className="flex-1 text-left text-base font-medium">Daily Tasks</span>
                      <Badge className="text-xs px-1.5 py-0 bg-orange-100 text-orange-700 border-0">
                        {taskProgress?.tasksCompleted || 0}/{dailyTasksList?.length || 5}
                      </Badge>
                    </Button>
                  </div>
                </div>

                {/* Practice & Tools */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-1 flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                    Practice & Tools
                  </h4>
                  <div className="space-y-2">
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 border-2 border-purple-300 hover:from-purple-200 hover:to-blue-200 hover:shadow-md transition-all transform hover:scale-[1.02]"
                      onClick={() => {
                        console.log('🎓 Premium Exam mobile button clicked!');
                        console.log('📊 showPremiumExam before:', showPremiumExam);
                        console.log('📊 showMobileMenu before:', showMobileMenu);
                        setShowPremiumExam(true);
                        setShowMobileMenu(false);
                        console.log('📊 State updates called');
                      }}
                    >
                      <Crown className="w-6 h-6 text-purple-600" />
                      <span className="flex-1 text-left text-base font-bold">Premium ECG Exam</span>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                        <Badge className="text-xs px-1.5 py-0 bg-gradient-to-r from-purple-500 to-blue-500 text-white border-0">
                          LIVE
                        </Badge>
                      </div>
                    </Button>
                    
                    <Button
                      variant="ghost"
                      className={`w-full justify-start gap-3 py-3.5 h-auto rounded-xl transition-all ${activeTab === 'ecg-simulator' ? 'bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 shadow-sm' : 'hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100'}`}
                      onClick={() => { setActiveTab('ecg-simulator'); setShowMobileMenu(false); }}
                    >
                      <Activity className={`w-6 h-6 ${activeTab === 'ecg-simulator' ? 'text-green-600' : 'text-gray-600'}`} />
                      <span className="flex-1 text-left text-base font-medium">ECG Simulator</span>
                      <Badge className="text-xs px-1.5 py-0 bg-green-100 text-green-700 border-0">
                        Practice
                      </Badge>
                    </Button>
                    
                    <Button
                      variant="ghost"
                      className={`w-full justify-start gap-3 py-3.5 h-auto rounded-xl transition-all ${activeTab === 'algorithms' ? 'bg-gradient-to-r from-indigo-50 to-blue-50 text-indigo-700 shadow-sm' : 'hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100'}`}
                      onClick={() => { setActiveTab('algorithms'); setShowMobileMenu(false); }}
                    >
                      <HeartPulse className={`w-6 h-6 ${activeTab === 'algorithms' ? 'text-indigo-600' : 'text-gray-600'}`} />
                      <span className="flex-1 text-left text-base font-medium">ACLS Algorithms</span>
                      <Badge className="text-xs px-1.5 py-0 bg-indigo-100 text-indigo-700 border-0">
                        New
                      </Badge>
                    </Button>
                  </div>
                </div>

                {/* Community & Events */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-1 flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                    ICU Mode
                  </h4>
                  <div className="space-y-2">
                    <Button
                      variant="ghost"
                      className={`w-full justify-start gap-3 py-3.5 h-auto rounded-xl transition-all ${activeTab === 'community' ? 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 shadow-sm' : 'hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100'}`}
                      onClick={() => { setActiveTab('community'); setShowMobileMenu(false); }}
                    >
                      <Stethoscope className={`w-6 h-6 ${activeTab === 'community' ? 'text-blue-600' : 'text-gray-600'}`} />
                      <span className="flex-1 text-left text-base font-medium">ICU Procedures</span>
                      <Badge className="text-xs px-1.5 py-0 bg-blue-100 text-blue-700 border-0">
                        Critical
                      </Badge>
                    </Button>
                    
                    {/* Admin: Create Announcement */}
                    {isAdmin && (
                      <Button
                        variant="ghost"
                        className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl transition-all bg-gradient-to-r from-purple-50 to-indigo-50 hover:from-purple-100 hover:to-indigo-100 border border-purple-200"
                        onClick={() => { 
                          window.location.href = '/admin/announcements';
                          setShowMobileMenu(false); 
                        }}
                      >
                        <Bell className="w-6 h-6 text-purple-600" />
                        <span className="flex-1 text-left text-base font-medium text-purple-700">Create Announcement</span>
                        <Badge className="text-xs px-1.5 py-0 bg-purple-100 text-purple-700 border-0">
                          Admin
                        </Badge>
                      </Button>
                    )}
                    
                    {/* Admin: Procedure Videos */}
                    {isAdmin && (
                      <Button
                        variant="ghost"
                        className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl transition-all bg-gradient-to-r from-blue-50 to-cyan-50 hover:from-blue-100 hover:to-cyan-100 border border-blue-200"
                        onClick={() => { 
                          window.location.href = '/admin/procedure-videos';
                          setShowMobileMenu(false); 
                        }}
                      >
                        <Video className="w-6 h-6 text-blue-600" />
                        <span className="flex-1 text-left text-base font-medium text-blue-700">Procedure Videos</span>
                        <Badge className="text-xs px-1.5 py-0 bg-blue-100 text-blue-700 border-0">
                          Admin
                        </Badge>
                      </Button>
                    )}

                    {/* Community Feed */}
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl transition-all bg-gradient-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 border border-purple-200"
                      onClick={() => { 
                        setActiveTab('community'); 
                        setShowMobileMenu(false); 
                      }}
                    >
                      <Users className="w-6 h-6 text-purple-600" />
                      <span className="flex-1 text-left text-base font-medium text-purple-700">Community</span>
                      <Badge className="text-xs px-1.5 py-0 bg-purple-100 text-purple-700 border-0">
                        Social
                      </Badge>
                    </Button>
                    
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl hover:bg-gradient-to-r hover:from-pink-50 hover:to-purple-50 transition-all"
                      onClick={() => { setShowProfile(true); setShowMobileMenu(false); }}
                    >
                      <UserCircle className="w-6 h-6 text-gray-600" />
                      <span className="flex-1 text-left text-base font-medium">My Profile</span>
                      <Badge className="text-xs px-1.5 py-0 bg-pink-100 text-pink-700 border-0">
                        You
                      </Badge>
                    </Button>
                    
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl hover:bg-gradient-to-r hover:from-yellow-50 hover:to-orange-50 transition-all"
                      onClick={() => { setShowProfile(true); setShowMobileMenu(false); }}
                    >
                      <Trophy className="w-6 h-6 text-yellow-600" />
                      <span className="flex-1 text-left text-base font-medium">Achievements</span>
                      <Badge className="text-xs px-1.5 py-0 bg-yellow-100 text-yellow-700 border-0">
                        {gameState.user?.achievements?.length || 0}
                      </Badge>
                    </Button>
                  </div>
                </div>

                {/* Shop */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-1 flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>
                    Store
                  </h4>
                  <div className="space-y-2">
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 transition-all"
                      onClick={() => { setShowShopModal(true); setShowMobileMenu(false); }}
                    >
                      <ShoppingBag className="w-6 h-6 text-purple-600" />
                      <span className="flex-1 text-left text-base font-medium">Shop</span>
                      <div className="flex items-center gap-1">
                        <Heart className="w-4 h-4 text-red-500" />
                        <Diamond className="w-4 h-4 text-blue-500" />
                      </div>
                    </Button>
                    
                    <Button
                      variant="ghost"
                      className={`w-full justify-start gap-3 py-3.5 h-auto rounded-xl transition-all ${activeTab === 'downloads' ? 'bg-gradient-to-r from-purple-50 to-indigo-50 text-purple-700 shadow-sm' : 'hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100'}`}
                      onClick={() => { setActiveTab('downloads'); setShowMobileMenu(false); }}
                    >
                      <Download className={`w-6 h-6 ${activeTab === 'downloads' ? 'text-purple-600' : 'text-gray-600'}`} />
                      <span className="flex-1 text-left text-base font-medium">My Downloads</span>
                      <Badge className="text-xs px-1.5 py-0 bg-purple-100 text-purple-700 border-0">
                        Library
                      </Badge>
                    </Button>
                  </div>
                </div>

                {/* Divider */}
                <div className="border-t border-gray-200"></div>

                {/* Account & Settings */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-1 flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-gray-500 rounded-full"></div>
                    Account
                  </h4>
                  <div className="space-y-2">
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 transition-all"
                      onClick={() => { setShowProfile(true); setShowMobileMenu(false); }}
                    >
                      <UserCircle className="w-6 h-6 text-gray-600" />
                      <span className="flex-1 text-left text-base">Profile Settings</span>
                    </Button>
                    
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-cyan-50 transition-all"
                      onClick={() => { setShowNotificationCenter(true); setShowMobileMenu(false); }}
                    >
                      <Bell className="w-6 h-6 text-gray-600" />
                      <span className="flex-1 text-left text-base">Notifications</span>
                      {unreadNotifications > 0 && (
                        <span className="text-xs px-1.5 py-0.5 rounded-full bg-red-500 text-white font-medium">
                          {unreadNotifications}
                        </span>
                      )}
                    </Button>
                    
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 transition-all"
                      onClick={() => { setShowNotificationSettings(true); setShowMobileMenu(false); }}
                    >
                      <Settings className="w-6 h-6 text-gray-600" />
                      <span className="flex-1 text-left text-base">Notification Settings</span>
                    </Button>
                    
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 transition-all"
                      onClick={() => { setShowAppSettings(true); setShowMobileMenu(false); }}
                    >
                      <Settings className="w-6 h-6 text-gray-600" />
                      <span className="flex-1 text-left text-base">App Settings</span>
                    </Button>
                    
                    {isAdmin && (
                      <>
                        <Button
                          variant="ghost"
                          className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-300 text-blue-700 hover:from-blue-100 hover:to-purple-100 hover:shadow-md transition-all transform hover:scale-[1.02]"
                          onClick={() => {
                            window.location.href = '/admin/announcements';
                            setShowMobileMenu(false);
                          }}
                        >
                          <Bell className="w-6 h-6 text-blue-600" />
                          <span className="flex-1 text-left text-base font-medium">Announcement Manager</span>
                          <Badge className="text-xs px-1.5 py-0 bg-blue-600 text-white border-0">
                            Admin
                          </Badge>
                        </Button>

                        <Button
                          variant="ghost"
                          className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 text-green-700 hover:from-green-100 hover:to-emerald-100 hover:shadow-md transition-all transform hover:scale-[1.02]"
                          onClick={() => {
                            setShowOrderDashboard(true);
                            setShowMobileMenu(false);
                          }}
                        >
                          <Package2 className="w-6 h-6 text-green-600" />
                          <span className="flex-1 text-left text-base font-medium">Order Management</span>
                          <Badge className="text-xs px-1.5 py-0 bg-green-600 text-white border-0">
                            Admin
                          </Badge>
                        </Button>

                        <Button
                          variant="ghost"
                          className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl bg-gradient-to-r from-pink-50 to-rose-50 border-2 border-pink-300 text-pink-700 hover:from-pink-100 hover:to-rose-100 hover:shadow-md transition-all transform hover:scale-[1.02]"
                          onClick={() => {
                            setShowMobileMenu(false);
                            window.location.href = '/admin/reels-upload';
                          }}
                        >
                          <Camera className="w-6 h-6 text-pink-600" />
                          <span className="flex-1 text-left text-base font-medium">Reels Upload</span>
                          <Badge className="text-xs px-1.5 py-0 bg-pink-600 text-white border-0">
                            Admin
                          </Badge>
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {/* Help & Legal */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-1 flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                    Help & Legal
                  </h4>
                  <div className="space-y-2">
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 transition-all"
                      onClick={() => {
                        setShowMobileMenu(false);
                        window.location.href = '/help-support.html';
                      }}
                    >
                      <HelpCircle className="w-6 h-6 text-gray-600" />
                      <span className="flex-1 text-left text-base">Help & Support</span>
                    </Button>
                    
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-cyan-50 transition-all"
                      onClick={() => {
                        setShowMobileMenu(false);
                        window.location.href = '/privacy-policy.html';
                      }}
                    >
                      <Shield className="w-6 h-6 text-gray-600" />
                      <span className="flex-1 text-left text-base">Privacy Policy</span>
                    </Button>
                    
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 transition-all"
                      onClick={() => {
                        setShowMobileMenu(false);
                        window.location.href = '/terms-of-service.html';
                      }}
                    >
                      <FileText className="w-6 h-6 text-gray-600" />
                      <span className="flex-1 text-left text-base">Terms of Service</span>
                    </Button>
                    
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl hover:bg-gradient-to-r hover:from-amber-50 hover:to-orange-50 transition-all"
                      onClick={() => {
                        setShowMobileMenu(false);
                        window.location.href = '/medical-disclaimer.html';
                      }}
                    >
                      <AlertTriangle className="w-6 h-6 text-amber-600" />
                      <span className="flex-1 text-left text-base">Medical Disclaimer</span>
                    </Button>
                  </div>
                </div>

                {/* Logout */}
                <div className="pt-2">
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-3 py-3.5 h-auto rounded-xl text-red-600 hover:text-red-700 hover:bg-gradient-to-r hover:from-red-50 hover:to-pink-50 border-2 border-red-200 transition-all transform hover:scale-[1.02]"
                    onClick={async () => {
                      if (confirm('Are you sure you want to logout?')) {
                        try {
                          await logout();
                          setShowMobileMenu(false);
                        } catch (error) {
                          console.error('Logout error:', error);
                          toast({
                            title: "Logout Failed",
                            description: "An error occurred during logout. Please try again.",
                            variant: "destructive",
                          });
                        }
                      }
                    }}
                  >
                    <LogOut className="w-6 h-6" />
                    <span className="flex-1 text-left text-base font-medium">Logout</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full-screen Profile */}
      {showProfile && (
        <div className="fixed inset-0 z-50 bg-white">
          <Profile 
            onClose={() => setShowProfile(false)} 
            onNavigate={(path) => {
              setShowProfile(false);
              setActiveTab(path as any);
            }}
          />
        </div>
      )}

      {/* Notification Center Modal */}
      {showNotificationCenter && (
        <NotificationCenterModal 
          isOpen={showNotificationCenter}
          onClose={() => setShowNotificationCenter(false)}
          userId={gameState.user?.id}
        />
      )}

      {/* Notification Settings Modal */}
      {showNotificationSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowNotificationSettings(false)} />
          <div className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="h-full flex flex-col">
              <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-bold text-gray-900">Notification Settings</h3>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowNotificationSettings(false)}
                  className="hover:bg-gray-100 p-1"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <div className="flex-1 overflow-auto p-4">
                <NotificationSettings />
              </div>
            </div>
          </div>
        </div>
      )}



      {/* Resources Modal */}
      <ResourcesModal 
        isOpen={showResourcesModal}
        onClose={() => setShowResourcesModal(false)}
      />

      {/* Heart Shop Modal */}
      <HeartShop
        isOpen={gameState.showHeartShop || false}
        onClose={hideHeartShop}
        onPurchaseSuccess={handleHeartPurchaseSuccess}
      />

      {/* Premium ECG Exam Hub */}
      {showPremiumExam && (
        <PremiumExamHub 
          onClose={() => setShowPremiumExam(false)} 
          onShowLogin={() => setShowLoginForm(true)}
        />
      )}

      {/* Heart Restored Popup */}
      <HeartRestoredPopup
        isOpen={showHeartRestoredPopup || false}
        onClose={hideHeartRestoredPopup}
      />

      {/* Admin Order Dashboard Modal */}
      {showOrderDashboard && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
            <AdminOrderDashboard 
              isAdmin={isAdmin}
              onClose={() => {
                console.log('❌ Closing AdminOrderDashboard');
                setShowOrderDashboard(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Shop Modal */}
      {showShopModal && gameState.user && (
        <ShopModal
          isOpen={showShopModal}
          onClose={() => setShowShopModal(false)}
          userId={gameState.user.id}
          userStats={{
            gems: gameState.user.gems || 0,
            xp: gameState.user.xp || 0,
            hearts: gameState.user.hearts ?? 0,
            pulsepoints: gameState.user.pulsepoints || 0
          }}
          onPurchase={async (itemId, currency, cost, reward) => {
            if (handleShopPurchase) {
              await handleShopPurchase(itemId, currency, cost, reward);
              await refreshUserStatsImmediately();
            }
          }}
          onUsePulsepoint={async () => {
            if (usePulsepoint) {
              await usePulsepoint();
              await refreshUserStatsImmediately();
            }
          }}
        />
      )}

      {/* Global Reward Popup - Shows rewards from any activity */}
      {currentReward && (
        <RewardPopup
          reward={currentReward}
          onComplete={clearCurrentReward}
          currentXP={gameState.user?.xp}
          currentGems={gameState.user?.gems}
          currentHearts={gameState.user?.hearts}
          currentPulsePoints={gameState.user?.pulsepoints}
        />
      )}

      {/* ECG Simulator doesn't show bottom nav or floating stats */}
      <FloatingStatsBadge hideOnReels={activeTab === 'reels'} />
      
      {/* App Settings Modal */}
      <AppSettings
        isOpen={showAppSettings}
        onClose={() => setShowAppSettings(false)}
      />

      {/* Task Completion Notification - Sliding animation from right */}
      <TaskCompletionNotification
        show={taskCompletionNotif.show}
        taskTitle={taskCompletionNotif.taskTitle}
        taskIcon={taskCompletionNotif.taskIcon}
        gems={taskCompletionNotif.gems}
        xp={taskCompletionNotif.xp}
        onClose={() => setTaskCompletionNotif({ show: false, taskTitle: '', taskIcon: '✅', gems: 0, xp: 0 })}
        onClick={() => {
          console.log('🎯 Task notification clicked - navigating to daily-tasks');
          setActiveTab('daily-tasks');
        }}
      />

      {/* Secondary Drawer Menu */}
      <SecondaryDrawer
        isOpen={showSecondaryDrawer}
        onClose={() => setShowSecondaryDrawer(false)}
        onNavigateToProfile={() => {
          setShowProfile(true);
          setShowSecondaryDrawer(false);
        }}
        onDeleteAccount={async () => {
          const confirmDelete = window.confirm(
            'Are you sure you want to delete your account? This action cannot be undone and will permanently delete all your progress, achievements, and data.'
          );
          if (confirmDelete) {
            try {
              const { auth, db } = await import('@/firebase');
              const { deleteUser } = await import('firebase/auth');
              const { doc, deleteDoc } = await import('firebase/firestore');
              
              const user = auth.currentUser;
              if (user) {
                await deleteDoc(doc(db, 'users', user.uid));
                await deleteUser(user);
                
                logout();
                toast({
                  title: 'Account Deleted',
                  description: 'Your account has been permanently deleted.',
                  duration: 5000
                });
                
                setShowSecondaryDrawer(false);
                setActiveTab('home');
              }
            } catch (error) {
              console.error('Error deleting account:', error);
              toast({
                title: 'Error',
                description: 'Failed to delete account. Please try again or contact support.',
                variant: 'destructive'
              });
            }
          }
        }}
        onNavigateToFAQ={() => {
          setActiveTab('faq');
          setShowSecondaryDrawer(false);
        }}
        userName={gameState.user?.displayName || gameState.user?.username || 'Doctor'}
        userEmail={gameState.user?.email}
      />

    </div>
  );
};

export default MainDuolingoLayout;
