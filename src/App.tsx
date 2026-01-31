import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { PushNotifications } from '@capacitor/push-notifications';
import ErrorBoundary from "@/components/ErrorBoundary";
import { NetworkStatusIndicator } from "@/hooks/useNetworkStatus";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { RevenueCatProvider } from "@/contexts/RevenueCatContext";
import verifyFirebaseSetup from "@/lib/firebase-checker";
import { autoInitializeEventsSystem } from "@/services/autoInitializeEvents";
import { toast } from "@/components/ui/use-toast";
import RateAppDialog from "@/components/RateAppDialog";
import { DeepLinkAnalyticsService } from "@/services/deepLinkAnalyticsService";
import { AdMobService } from "@/services/admob.service";

// ANDROID FIX: Direct imports instead of React.lazy() for Android WebView compatibility
import MainDuolingoLayout from "@/components/MainDuolingoLayout";
import BonusQuizPage from "@/components/BonusQuizPage";
import AdminDashboardPage from "@/pages/AdminDashboardPage";
import AdminOrderTest from "@/components/AdminOrderTest";
import AdminDebugTest from "@/components/AdminDebugTest";
import AdminReelsUpload from "@/components/admin/AdminReelsUpload";
import AdminProcedureVideoUpload from "@/components/admin/AdminProcedureVideoUpload";
import AdminQuizUpload from "@/components/admin/AdminQuizUpload";
import QuizBulkUpload from "@/components/admin/QuizBulkUpload";
import AdminSetup from "@/components/admin/AdminSetup";
import AnnouncementManager from "@/components/admin/AnnouncementManager";
import DeepLinkTestPage from "@/pages/DeepLinkTestPage";
import EnhancedLoadingScreen from "@/components/EnhancedLoadingScreen";

// Back Button Handler Component with Double-Back-to-Exit
const BackButtonHandler: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [lastBackPress, setLastBackPress] = useState<number>(0);

  useEffect(() => {
    let backButtonListener: any;
    let appStateListener: any;

    const setupBackButtonHandler = async () => {
      if (Capacitor.isNativePlatform()) {
        // BACK BUTTON HANDLER (Production-grade with double-back-to-exit)
        backButtonListener = await CapacitorApp.addListener('backButton', ({ canGoBack }) => {
          console.log('🔙 [App.tsx] Hardware back button pressed, path:', location.pathname);
          
          const currentPath = location.pathname;
          const now = Date.now();
          
          // PRIORITY 1: Check if internal navigation handler consumed the event
          // Internal handler in MainDuolingoLayout handles lesson/module/algorithm views
          // This event will propagate here ONLY IF internal handler didn't handle it
          
          // PRIORITY 2: If on home/main path, implement double-back-to-exit
          if (currentPath === '/') {
            const timeSinceLastBack = now - lastBackPress;
            
            if (timeSinceLastBack < 2000) {
              // Second back press within 2 seconds → exit app
              console.log('🚪 Exiting app (double back press)');
              CapacitorApp.exitApp();
            } else {
              // First back press → show toast and start timer
              console.log('⚠️ Press back again to exit');
              setLastBackPress(now);
              toast({
                title: "Press back again to exit",
                description: "Tap back once more to close the app",
                duration: 2000
              });
            }
          } else if (currentPath === '/bonus-quiz') {
            // Navigate back to home from bonus quiz
            navigate('/');
          } else if (canGoBack) {
            // Use browser history if available
            window.history.back();
          } else {
            // Fallback: navigate to home
            navigate('/');
          }
        });

        // APP STATE CHANGE HANDLER (Background/Resume lifecycle)
        appStateListener = await CapacitorApp.addListener('appStateChange', async (state) => {
          console.log('📱 App state changed:', state.isActive ? 'ACTIVE' : 'BACKGROUND');
          
          if (state.isActive) {
            // App resumed from background
            console.log('✅ App resumed - resetting navigation state');
            setLastBackPress(0); // Reset back press timer on resume
            
            // Heart regeneration check happens automatically in useGameState hook
            // No need to manually trigger it here
          } else {
            // App went to background
            console.log('⏸️ App paused - saving state');
          }
        });
      }
    };

    setupBackButtonHandler();

    return () => {
      if (backButtonListener) {
        backButtonListener.remove();
      }
      if (appStateListener) {
        appStateListener.remove();
      }
    };
  }, [navigate, location.pathname, lastBackPress]);

  return null;
};

// Deep Link Handler Component
const DeepLinkHandler: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    let appUrlListener: any;
    let notificationListener: any;

    const setupDeepLinkHandlers = async () => {
      console.log('🔗 Setting up deep link handlers...');

      // 1. Handle App URL Open events (custom scheme & App Links)
      if (Capacitor.isNativePlatform()) {
        appUrlListener = await CapacitorApp.addListener('appUrlOpen', (data: any) => {
          console.log('🔗 App URL Open event:', data);
          
          const url = data.url;
          if (!url) return;
          
          try {
            // Parse URL
            let path = '';
            
            if (url.includes('ecgkid://app')) {
              // Custom scheme: ecgkid://app/reel/123
              path = url.replace('ecgkid://app', '');
            } else if (url.includes('links.ecgkid.com')) {
              // App Link: https://links.ecgkid.com/reel/123
              const urlObj = new URL(url);
              path = urlObj.pathname;
            }
            
            console.log('📍 Parsed deep link path:', path);
            
            // Track deep link analytics
            const source = url.includes('links.ecgkid.com') ? 'social' : 'organic';
            DeepLinkAnalyticsService.trackDeepLink({
              path,
              source: source as any,
              userId: user?.uid,
              platform: Capacitor.getPlatform() as any,
              deviceType: 'mobile'
            }).catch(err => console.error('Analytics tracking failed:', err));
            
            // Route based on path
            if (path.startsWith('/reel/') || path.startsWith('/reels')) {
              console.log('🎬 Navigating to reels from deep link');
              navigate(path, { replace: true });
            }
            else if (path.startsWith('/lesson/')) {
              const lessonNumber = path.split('/lesson/')[1].split('?')[0];
              console.log('📚 Navigating to lesson:', lessonNumber);
              navigate(`/?tab=learn&lesson=${lessonNumber}`, { replace: true });
            }
            else if (path.startsWith('/module/')) {
              const moduleId = path.split('/module/')[1].split('?')[0];
              console.log('📖 Navigating to module:', moduleId);
              navigate(`/?tab=learn&module=${moduleId}`, { replace: true });
            }
            else if (path.startsWith('/quiz/')) {
              const quizId = path.split('/quiz/')[1].split('?')[0];
              console.log('❓ Navigating to quiz:', quizId);
              navigate(`/?tab=ecg-simulator&quiz=${quizId}`, { replace: true });
            }
            else if (path.startsWith('/algorithm/')) {
              const algorithmName = path.split('/algorithm/')[1].split('?')[0];
              console.log('🧠 Navigating to algorithm:', algorithmName);
              navigate(`/?tab=algorithms&algorithm=${algorithmName}`, { replace: true });
            }
            else if (path.startsWith('/simulator/')) {
              const mode = path.split('/simulator/')[1].split('?')[0];
              console.log('🏥 Navigating to simulator mode:', mode);
              navigate(`/?tab=ecg-simulator&mode=${mode}`, { replace: true });
            }
            else if (path.startsWith('/exam/')) {
              const examId = path.split('/exam/')[1].split('?')[0];
              console.log('📝 Navigating to premium exam:', examId);
              navigate(`/?tab=premium-exam&exam=${examId}`, { replace: true });
            }
            else if (path.startsWith('/daily-tasks')) {
              console.log('📅 Navigating to daily tasks');
              navigate('/?tab=daily-tasks', { replace: true });
            }
            else if (path.startsWith('/achievement/')) {
              const achievementId = path.split('/achievement/')[1].split('?')[0];
              console.log('🏆 Navigating to achievement:', achievementId);
              navigate(`/?tab=achievements&id=${achievementId}`, { replace: true });
            }
            else if (path.startsWith('/leaderboard')) {
              console.log('📊 Navigating to leaderboard');
              navigate('/?tab=leaderboard', { replace: true });
            }
            else if (path.startsWith('/profile/')) {
              const userId = path.split('/profile/')[1].split('?')[0];
              console.log('👤 Navigating to profile:', userId);
              navigate(`/?tab=community&profile=${userId}`, { replace: true });
            }
            else if (path.startsWith('/post/')) {
              const postId = path.split('/post/')[1].split('?')[0];
              console.log('💬 Navigating to post:', postId);
              navigate(`/?tab=community&post=${postId}`, { replace: true });
            }
            else if (path.startsWith('/announcement/')) {
              const announcementId = path.split('/announcement/')[1].split('?')[0];
              console.log('📢 Navigating to announcement:', announcementId);
              navigate(`/?tab=community&announcement=${announcementId}`, { replace: true });
            }
            else if (path.startsWith('/product/')) {
              const productId = path.split('/product/')[1].split('?')[0];
              console.log('🛒 Navigating to product:', productId);
              navigate(`/?shop=true&product=${productId}`, { replace: true });
            }
            else if (path.startsWith('/combo/')) {
              const offerId = path.split('/combo/')[1].split('?')[0];
              console.log('🎁 Navigating to combo offer:', offerId);
              navigate(`/?shop=true&combo=${offerId}`, { replace: true });
            }
            else if (path.startsWith('/shop')) {
              console.log('🏪 Navigating to shop');
              navigate('/?shop=true', { replace: true });
            }
            else if (path.startsWith('/invite/')) {
              const referralCode = path.split('/invite/')[1].split('?')[0];
              console.log('🎉 Processing referral code:', referralCode);
              navigate(`/?referral=${referralCode}`, { replace: true });
            }
            else if (path.startsWith('/community')) {
              console.log('👥 Navigating to community from deep link');
              navigate('/?tab=community', { replace: true });
            }
            else if (path && path !== '/') {
              console.log('🚀 Navigating to:', path);
              navigate(path, { replace: true });
            }
            
          } catch (error) {
            console.error('❌ Deep link parsing error:', error);
          }
        });
        
        // 2. Handle push notification taps (Android/iOS specific)
        notificationListener = await PushNotifications.addListener(
          'pushNotificationActionPerformed',
          (action: any) => {
            console.log('🔔 Push notification tapped:', action);
            
            const data = action.notification?.data;
            if (!data) return;
            
            const actionUrl = data.actionUrl || data.click_action;
            if (actionUrl) {
              console.log('📱 Notification action URL:', actionUrl);
              
              // Parse and navigate
              try {
                // Remove scheme if present
                let path = actionUrl;
                if (path.includes('ecgkid://app')) {
                  path = path.replace('ecgkid://app', '');
                } else if (path.includes('http')) {
                  const urlObj = new URL(path);
                  path = urlObj.pathname + urlObj.search;
                }
                
                console.log('🎯 Navigating to notification target:', path);
                
                // Small delay to ensure app is ready
                setTimeout(() => {
                  if (path.startsWith('/reel') || path.startsWith('/reels')) {
                    navigate(path, { replace: true });
                  } else if (path.startsWith('/community')) {
                    navigate('/community', { replace: true });
                  } else if (path && path !== '/') {
                    navigate(path, { replace: true });
                  }
                }, 500);
                
              } catch (error) {
                console.error('❌ Notification navigation error:', error);
              }
            }
          }
        );
      }
    };

    setupDeepLinkHandlers();

    return () => {
      if (appUrlListener) {
        appUrlListener.remove();
      }
      if (notificationListener) {
        notificationListener.remove();
      }
    };
  }, [navigate]);

  return null;
};

const App = () => {
  const [firebaseVerified, setFirebaseVerified] = useState(false);
  const [appReady, setAppReady] = useState(false);
  
  // Initialize AdMob SDK on native platforms
  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      console.log('📱 Initializing AdMob SDK...');
      AdMobService.initialize()
        .then(() => console.log('✅ AdMob SDK initialized from App.tsx'))
        .catch(error => console.error('❌ AdMob initialization failed:', error));
    }
  }, []);
  
  // Initialize push notifications and verify Firebase setup
  useEffect(() => {
    const initializeApp = async () => {
      try {
        await verifyFirebaseSetup();
        setFirebaseVerified(true);
        console.log('✅ Firebase verification complete');
        
        await autoInitializeEventsSystem();
        console.log('✅ Events system ready');
        
        console.log('✅ App initialization complete');
        
        // Small delay to ensure everything is ready
        await new Promise(resolve => setTimeout(resolve, 500));
        setAppReady(true);
        
      } catch (error) {
        console.error('❌ App initialization failed:', error);
        toast({
          title: "Initialization Error",
          description: "Unable to connect to Firebase services. Some features may not be available.",
          variant: "destructive"
        });
        // Still set app as ready even if Firebase fails
        setAppReady(true);
      }
    };
    
    initializeApp();
  }, []);

  // Show enhanced loading screen until app is ready
  if (!appReady) {
    return <EnhancedLoadingScreen onLoadComplete={() => setAppReady(true)} />;
  }

  return (
    <ErrorBoundary>
      <AuthProvider>
        <RevenueCatProvider 
          apiKey="goog_VSRiVqwVKgGVGjIgZItzKrVrpdN"
          appUserId={undefined}
        >
          <NetworkStatusIndicator />
          <RateAppDialog />
          <BrowserRouter>
            <BackButtonHandler />
            <DeepLinkHandler />
            <Routes>
              <Route path="/" element={<MainDuolingoLayout />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin-orders" element={<AdminOrderTest />} />
              <Route path="/admin-debug" element={<AdminDebugTest />} />
              <Route path="/admin/reels-upload" element={<AdminReelsUpload />} />
              <Route path="/admin/procedure-videos" element={<AdminProcedureVideoUpload />} />
              <Route path="/admin/quiz-upload" element={<AdminQuizUpload />} />
              <Route path="/admin/quiz-bulk-upload" element={<QuizBulkUpload />} />
              <Route path="/admin/setup" element={<AdminSetup />} />
              <Route path="/admin/announcements" element={<AnnouncementManager />} />
              <Route path="/test-deep-links" element={<DeepLinkTestPage />} />
              <Route path="/bonus-quiz" element={<BonusQuizPage onReward={() => {}} />} />
              <Route path="*" element={<MainDuolingoLayout />} />
            </Routes>
          </BrowserRouter>
        </RevenueCatProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
};

export default App;
