/**
 * ReelsFeed Component
 * 
 * Vertical swipeable feed for short-form video reels
 * 
 * Features:
 * - Daily limit: 10 reels per day
 * - Random selection with looping
 * - 250 gems reward after 10 reels
 * - Vertical swipe navigation (touch + wheel)
 * - Autoplays active reel
 * - Preloads next reel only
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import ReelPlayer from './ReelPlayer';
import DailyLimitReached from './DailyLimitReached';
import { useReelProgress } from '@/hooks/useReelProgress';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import type { Reel } from '@/types/reels';
import { ChevronUp, ChevronDown, Loader2, ArrowLeft, Diamond, TrendingUp, Sparkles } from 'lucide-react';
import { DAILY_REEL_LIMIT } from '@/types/reels';
import { useAuth } from '@/hooks/useAuth';
import { ReelFeedItem, isQuiz, QUIZ_INTERVAL } from '@/types/reelQuiz';
import { getQuizForSeries, recordQuizResponse } from '@/services/reelQuizService';
import ReelQuizCard from '@/components/reels/ReelQuizCard';
import { useGameState } from '@/hooks/useGameState';
import { useRewardStore } from '@/stores/rewardStore';
import { useInterstitialAd } from '@/hooks/useInterstitialAd';
import { AdMobService, AD_UNITS } from '@/services/admob.service';
import { useReelDeepLinkHandler } from '@/hooks/useReelDeepLinkHandler';

const ADMIN_EMAILS = [
  'admin@ecgkid.com',
  'support@ecgkid.com',
  'epulsepoints@gmail.com',
  'ecgkidportal@gmail.com',
  'rajkalalereddy@gmail.com'
];

interface ReelsFeedProps {
  onNavigate?: (tab: string) => void;
}

export default function ReelsFeed({ onNavigate }: ReelsFeedProps = {}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showLimitPage, setShowLimitPage] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [feedItems, setFeedItems] = useState<ReelFeedItem[]>([]); // Reels + Quizzes
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { addXP } = useGameState();
  const { showAdAfterReel } = useInterstitialAd();
  const [reelsSinceLastAd, setReelsSinceLastAd] = useState(0);
  
  // FLASH FIX: Guard to prevent multiple rapid quiz answer taps
  const isAnsweringQuizRef = useRef(false);
  
  // FLASH FIX: Opacity state for smooth fade transitions (prevents unmounting flash)
  const [quizOpacity, setQuizOpacity] = useState<number>(1);
  const [reelOpacity, setReelOpacity] = useState<number>(1);
  
  // ADMOB FLASH FIX: Loading state during ad preparation/dismissal
  const [isShowingAd, setIsShowingAd] = useState(false);
  
  const {
    dailyReels,
    isLoading,
    error,
    reelsWatchedToday,
    reelsRemainingToday,
    dailyLimitReached,
    canClaimReward,
    progress,
    loadDailyReels,
    watchReel,
    claimReward
  } = useReelProgress();
  
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number>(0);
  const isSwiping = useRef(false);
  const hasTrackedFirst = useRef(false);
  const transitionTimerRef = useRef<NodeJS.Timeout | null>(null);
  const minLoadTimeRef = useRef<number>(0);  
  // Get current item and navigation state
  const currentItem = feedItems[currentIndex];
  const currentReel = (currentItem && !isQuiz(currentItem)) ? currentItem : dailyReels[0]; // Fallback for ReelPlayer
  const hasPrevious = currentIndex > 0;
  const hasNext = currentIndex < feedItems.length - 1;  
  // Check if user is admin
  const isAdmin = user?.email && ADMIN_EMAILS.includes(user.email);

  // Inject quizzes into reel feed (every 3 reels)
  const injectQuizzes = async (reels: Reel[]): Promise<ReelFeedItem[]> => {
    const items: ReelFeedItem[] = [];
    console.log(`🎯 Starting quiz injection with ${reels.length} reels...`);
    
    for (let i = 0; i < reels.length; i++) {
      items.push(reels[i]);
      
      // Insert quiz after every QUIZ_INTERVAL reels (but not at the end)
      if ((i + 1) % QUIZ_INTERVAL === 0 && i < reels.length - 1) {
        console.log(`📍 Position ${i + 1}: Time to inject quiz!`);
        
        // Determine quiz series (use most common series from last 3 reels)
        const lastThreeReels = reels.slice(Math.max(0, i - 2), i + 1);
        const seriesCount: Record<string, number> = {};
        
        lastThreeReels.forEach(reel => {
          seriesCount[reel.series] = (seriesCount[reel.series] || 0) + 1;
        });
        
        // Get most common series
        const mostCommonSeries = Object.entries(seriesCount)
          .sort((a, b) => b[1] - a[1])[0]?.[0];
        
        console.log(`📋 Last 3 reels series:`, lastThreeReels.map(r => r.series));
        console.log(`🎯 Most common series: ${mostCommonSeries}`);
        
        if (mostCommonSeries) {
          // Fetch quiz for this series
          const quiz = await getQuizForSeries(mostCommonSeries);
          
          if (quiz) {
            items.push(quiz);
            console.log(`✅ Injected ${mostCommonSeries} quiz after reel ${i + 1} - Quiz:`, quiz.question.substring(0, 50) + '...');
          } else {
            console.warn(`⚠️ No quiz found for series: ${mostCommonSeries}`);
          }
        }
      }
    }
    
    console.log(`🎯 Quiz injection complete: ${reels.length} reels → ${items.length} total items (${items.length - reels.length} quizzes)`);
    return items;
  };

  // Load daily reels and inject quizzes
  useEffect(() => {
    const loadReelsWithQuizzes = async () => {
      // Load reels first
      await loadDailyReels();
    };
    
    loadReelsWithQuizzes();
  }, []);

  // Inject quizzes when dailyReels are loaded
  useEffect(() => {
    const injectQuizzesAsync = async () => {
      if (dailyReels.length > 0 && feedItems.length === 0) {
        console.log(`🔍 Starting quiz injection for ${dailyReels.length} reels...`);
        const itemsWithQuizzes = await injectQuizzes(dailyReels);
        setFeedItems(itemsWithQuizzes);
        console.log(`✅ Feed loaded: ${dailyReels.length} reels + ${itemsWithQuizzes.length - dailyReels.length} quizzes`);
        console.log(`📊 Total feed items: ${itemsWithQuizzes.length}`);
      }
    };
    
    injectQuizzesAsync();
  }, [dailyReels.length]);

  // 🎬 Handle reel deep links (auto-scroll to specific reel)
  useReelDeepLinkHandler({
    reels: feedItems.filter(item => !isQuiz(item)), // Only actual reels, not quizzes
    onScrollToReel: (reelId) => {
      console.log('🎬 Auto-scrolling to reel:', reelId);
      const index = feedItems.findIndex(item => 
        !isQuiz(item) && item.id === reelId
      );
      if (index !== -1) {
        setCurrentIndex(index);
        searchParams.delete('reel');
        setSearchParams(searchParams, { replace: true });
        console.log('✅ Scrolled to reel at index:', index);
      } else {
        console.warn('⚠️ Reel not found:', reelId);
        console.log('📋 Available reels:', feedItems.filter(item => !isQuiz(item)).map((item: any) => item.id));
      }
    },
    onReelsReady: () => {
      console.log('✅ Reels loaded, ready for deep link navigation');
    }
  });

  // Mark first reel as watched when reels load (only once)
  useEffect(() => {
    if (!hasTrackedFirst.current && dailyReels.length > 0 && !isAdmin) {
      const firstReel = dailyReels[0];
      if (firstReel?.id && firstReel?.series) {
        hasTrackedFirst.current = true;
        handleReelWatch(firstReel);
      }
    }
  }, [dailyReels, isAdmin]);

  // Prefetch thumbnails for all daily reels (Phase 1 optimization)
  useEffect(() => {
    if (dailyReels.length > 0) {
      console.log('🖼️ Prefetching thumbnails for', dailyReels.length, 'reels');
      dailyReels.forEach(reel => {
        if (reel.thumbnailUrl) {
          const img = new Image();
          img.src = reel.thumbnailUrl;
        }
      });
    }
  }, [dailyReels]);

  // Check if daily limit reached (bypass for admin)
  useEffect(() => {
    console.log('🔍 Checking daily limit:', {
      dailyLimitReached,
      showLimitPage,
      isAdmin,
      reelsWatched: reelsWatchedToday,
      limit: 10
    });
    
    if (dailyLimitReached && !showLimitPage && !isAdmin) {
      console.log('🚨 Daily limit reached! Showing limit page in 500ms...');
      // Small delay to ensure state is fully updated
      setTimeout(() => {
        console.log('📺 Setting showLimitPage to true');
        setShowLimitPage(true);
      }, 500);
    }
  }, [dailyLimitReached, isAdmin, reelsWatchedToday, showLimitPage]);

  // Initialize banner ad on component mount (native only)
  useEffect(() => {
    console.log('📺 ReelsFeed: Initializing banner ad...');
    AdMobService.showBannerAd('top', AD_UNITS.REEL_BANNER)
      .then(() => console.log('✅ Reel banner ad displayed'))
      .catch(err => console.error('❌ Failed to show reel banner:', err));
    
    // Cleanup: Hide banner when component unmounts
    return () => {
      console.log('🧹 ReelsFeed: Hiding banner ad');
      AdMobService.hideBannerAd()
        .catch(err => console.error('❌ Failed to hide banner:', err));
    };
  }, []);

  // Mark reel as watched when viewing (skip for admin)
  const handleReelWatch = useCallback(async (reel: Reel) => {
    if (!reel.id || !reel.series || isAdmin) return;
    
    try {
      await watchReel(reel.id, reel.series);
      console.log('✅ Marked reel as watched:', reel.id);
    } catch (error) {
      console.error('❌ Error marking reel as watched:', error);
    }
  }, [watchReel, isAdmin]);

  // Handle quiz answer
  const handleQuizAnswer = async (
    quizId: string, 
    series: string, 
    selectedAnswer: number, 
    correctAnswer: number, 
    xpReward: number, 
    gemsReward: number,
    isCorrect: boolean
  ) => {
    // FLASH FIX: Guard against multiple rapid answer taps
    if (isAnsweringQuizRef.current) {
      console.log('⚠️ Quiz answer already in progress, ignoring tap');
      return;
    }
    isAnsweringQuizRef.current = true;
    
    if (!user?.uid) {
      console.log('⚠️ Guest user - quiz not recorded');
      isAnsweringQuizRef.current = false;
      return;
    }
    
    try {
      // Record response in Firestore
      const result = await recordQuizResponse(
        user.uid,
        quizId,
        series,
        selectedAnswer,
        correctAnswer,
        xpReward,
        gemsReward
      );
      
      // FLASH FIX: Defer ALL rewards until AFTER quiz fades out (prevents flash)
      // Store reward info to be processed in goToNext after fade
      if (result.isCorrect) {
        // Schedule rewards to trigger AFTER fade completes (in goToNext)
        setTimeout(() => {
          // Add XP
          addXP(result.xpEarned);
          
          // Add gems via game state
          const { addGems } = useGameState.getState();
          addGems(result.gemsEarned);
          
          // Show reward popups (XP first, then gems)
          useRewardStore.getState().addReward('xp', result.xpEarned, 'quiz');
          setTimeout(() => {
            useRewardStore.getState().addReward('gems', result.gemsEarned, 'quiz');
          }, 300); // Delay gems popup slightly
        }, 800); // Wait for quiz fade-out + buffer
      }
      
      console.log(`✅ Quiz answered: ${result.isCorrect ? 'Correct' : 'Incorrect'} (+${result.xpEarned} XP, +${result.gemsEarned} gems)`);
    } catch (error) {
      console.error('❌ Error handling quiz answer:', error);
    } finally {
      // FLASH FIX: Reset guard after processing
      isAnsweringQuizRef.current = false;
    }
  };

  // Navigate to next reel
  const goToNext = useCallback(async () => {
    if (currentIndex < feedItems.length - 1 && !isTransitioning) {
      setIsTransitioning(true);
      
      // FLASH FIX: Check if current item is a quiz - if so, fade it out first
      const currentItem = feedItems[currentIndex];
      const isCurrentQuiz = currentItem && isQuiz(currentItem);
      
      if (isCurrentQuiz) {
        // FLASH FIX: Fade out quiz overlay (500ms - longer to let rewards settle)
        setQuizOpacity(0);
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
      // Mark current reel as watched before transitioning (only for reels, not quizzes)
      if (currentItem && !isQuiz(currentItem) && !isAdmin) {
        await handleReelWatch(currentItem);
      }
      
      // Track reels for ad frequency
      const newReelCount = reelsSinceLastAd + 1;
      setReelsSinceLastAd(newReelCount);
      
      // FLASH FIX: Add render buffer delay after quiz fade-out before ad
      if (isCurrentQuiz) {
        await new Promise(resolve => setTimeout(resolve, 200));
      }
      
      // Show ad after every 5th reel
      if (newReelCount >= 5) {
        console.log('📺 Showing ad after 5 reels');
        try {
          // ADMOB FLASH FIX Step 1: Fade reel to black BEFORE ad (prevent white flash)
          console.log('🎬 Fading reel to black before ad...');
          setReelOpacity(0);
          await new Promise(resolve => setTimeout(resolve, 400));
          
          // ADMOB FLASH FIX Step 2: Show loading overlay
          setIsShowingAd(true);
          
          // ADMOB FLASH FIX Step 3: Wait for video surface to stabilize
          await new Promise(resolve => setTimeout(resolve, 300));
          
          // ADMOB FLASH FIX Step 4: Show ad (Android creates new Activity here)
          console.log('📺 Displaying AdMob interstitial...');
          await showAdAfterReel();
          setReelsSinceLastAd(0); // Reset counter
          
          // ADMOB FLASH FIX Step 5: Extended buffer after ad dismissal (Android activity cleanup)
          console.log('⏳ Ad dismissed, recovering video surface...');
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // ADMOB FLASH FIX Step 6: Hide loading overlay
          setIsShowingAd(false);
          
          // ADMOB FLASH FIX Step 7: Restore reel opacity
          setReelOpacity(1);
        } catch (error) {
          console.error('❌ Ad display error:', error);
          setReelsSinceLastAd(0); // Reset even on error to prevent stuck state
          setReelOpacity(1); // Ensure opacity restored on error
          setIsShowingAd(false); // Hide loading overlay on error
        }
      }
      
      // Transition to next item
      setCurrentIndex(currentIndex + 1);
      
      // FLASH FIX: Reset quiz opacity for next quiz
      setQuizOpacity(1);
      
      // Small delay for smooth transition
      setTimeout(() => {
        setIsTransitioning(false);
      }, 200);
    }
  }, [currentIndex, feedItems, handleReelWatch, isTransitioning, isAdmin, reelsSinceLastAd, showAdAfterReel]);

  // Navigate to previous reel
  const goToPrevious = useCallback(() => {
    if (currentIndex > 0 && !isTransitioning) {
      setIsTransitioning(true);
      
      // Small delay to show loading, then transition
      setTimeout(() => {
        setCurrentIndex(currentIndex - 1);
        setIsTransitioning(false);
      }, 300); // 300ms loading indicator (optimized for speed)
    }
  }, [currentIndex, isTransitioning]);

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    isSwiping.current = true;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isSwiping.current) return;

    const touchEndY = e.touches[0].clientY;
    const diff = touchStartY.current - touchEndY;

    // Swipe threshold: 50px
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goToNext();
      } else {
        goToPrevious();
      }
      isSwiping.current = false;
    }
  };

  const handleTouchEnd = () => {
    isSwiping.current = false;
  };

  // Wheel handler for desktop
  const handleWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault();
      
      if (e.deltaY > 0) {
        goToNext();
      } else if (e.deltaY < 0) {
        goToPrevious();
      }
    },
    [goToNext, goToPrevious]
  );

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') goToNext();
      if (e.key === 'ArrowUp') goToPrevious();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToNext, goToPrevious]);

  // Attach wheel listener
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheel);
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, [handleWheel]);

  // Show limit reached page
  if (showLimitPage) {
    return (
      <DailyLimitReached
        reelsWatched={reelsWatchedToday}
        onClaimReward={claimReward}
        rewardClaimed={progress?.today.rewardClaimed || false}
        totalGemsEarned={progress?.totalGemsEarned || 0}
        onClose={() => {
          setShowLimitPage(false);
          onNavigate?.('home');
        }}
      />
    );
  }

  // Loading state - Premium YouTube Shorts-style
  if (isLoading) {
    return (
      <div className="w-full h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black">
        {/* Animated background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent" />
        </div>
        
        <div className="relative h-full flex flex-col justify-center items-center p-6">
          {/* Loading spinner with glow */}
          <div className="relative mb-8">
            <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full" />
            <div className="relative w-20 h-20 rounded-full border-4 border-gray-700 border-t-blue-500 animate-spin" />
            <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-blue-400 animate-pulse" />
          </div>
          
          {/* Text with gradient */}
          <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Loading Your Reels
          </h2>
          <p className="text-gray-400 text-sm mb-8">Preparing amazing content...</p>
          
          {/* Skeleton content preview */}
          <div className="w-full max-w-sm space-y-4">
            <div className="h-2 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 rounded-full animate-pulse" />
            <div className="h-2 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 rounded-full w-3/4 animate-pulse" style={{ animationDelay: '0.1s' }} />
            <div className="h-2 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 rounded-full w-1/2 animate-pulse" style={{ animationDelay: '0.2s' }} />
          </div>
        </div>
      </div>
    );
  }

  // Error state - Show loading skeleton instead of retry button
  if (error || feedItems.length === 0) {
    return (
      <div className="w-full h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black">
        <div className="absolute inset-0 animate-pulse">
          {/* Shimmer effect */}
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent" />
          
          <div className="h-full flex flex-col justify-center items-center p-6">
            {/* Loading animation */}
            <div className="relative mb-8">
              <div className="w-20 h-20 rounded-full border-4 border-gray-700 border-t-blue-500 animate-spin" />
              <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-blue-400 animate-pulse" />
            </div>
            
            <div className="text-center text-white space-y-4">
              <div className="h-8 bg-gray-800 rounded-lg w-64 mx-auto animate-pulse" />
              <div className="h-6 bg-gray-800 rounded-lg w-48 mx-auto animate-pulse" />
              <div className="flex gap-2 justify-center mt-6">
                <div className="h-2 w-16 bg-gray-700 rounded-full animate-pulse" />
                <div className="h-2 w-20 bg-gray-700 rounded-full animate-pulse" />
                <div className="h-2 w-16 bg-gray-700 rounded-full animate-pulse" />
              </div>
            </div>
            
            {/* Auto-retry message */}
            {error && (
              <button
                onClick={loadDailyReels}
                className="mt-8 px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all backdrop-blur-sm border border-white/10"
              >
                Tap to Retry
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 w-full h-screen overflow-hidden"
      style={{ 
        backgroundColor: '#000000',  // FLASH FIX: Explicit black to prevent white surface
        willChange: 'opacity'  // FLASH FIX: Changed from 'contents' to reduce repaints
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* FLASH FIX: Permanent black backdrop - always stays mounted */}
      <div 
        className="absolute inset-0" 
        style={{ 
          backgroundColor: '#000000',
          zIndex: -1
        }} 
      />
      
      {/* Loading Overlay During Transition */}
      {isTransitioning && (
        <div className="absolute inset-0 z-30 bg-black flex items-center justify-center">
          <div className="text-center">
            {/* Spinner */}
            <div className="relative mb-6">
              <div className="w-16 h-16 rounded-full border-4 border-gray-700 border-t-blue-500 animate-spin mx-auto" />
              <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-blue-400 animate-pulse" />
            </div>
            
            {/* Loading Text */}
            <h3 className="text-xl font-bold text-white mb-2">Loading Next Reel</h3>
            <p className="text-gray-400 text-sm">Preparing your content...</p>
            
            {/* Progress Dots */}
            <div className="flex gap-2 justify-center mt-6">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        </div>
      )}

      {/* Back Button - Top Left - Premium Design */}
      <button
        onClick={() => onNavigate?.('home')}
        className="absolute top-2 left-2 md:top-3 md:left-3 z-20 p-2.5 md:p-3 rounded-full bg-black/70 backdrop-blur-md text-white hover:bg-black/90 transition-all border border-white/10 shadow-xl hover:scale-110"
        aria-label="Go back"
      >
        <ArrowLeft size={18} className="md:w-5 md:h-5" />
      </button>

      {/* Guest User Sign-In Banner */}
      {!user && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 w-11/12 max-w-md">
          <div className="bg-gradient-to-r from-blue-600/95 via-purple-600/95 to-pink-600/95 backdrop-blur-md border border-white/20 rounded-2xl p-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 p-2 bg-white/20 rounded-full">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="text-white font-bold text-sm mb-1">Sign in to unlock rewards!</h4>
                <p className="text-white/90 text-xs">Track progress, earn gems, and get personalized content</p>
              </div>
              <button
                onClick={() => {
                  // Navigate to home first, then show login
                  onNavigate?.('home');
                  // Delay to ensure navigation completes
                  setTimeout(() => {
                    window.dispatchEvent(new CustomEvent('show-login-form'));
                  }, 100);
                }}
                className="flex-shrink-0 px-4 py-2 bg-white text-purple-600 rounded-full text-xs font-bold hover:bg-white/90 transition-all hover:scale-105 shadow-lg"
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Current Item (Reel or Quiz) - FLASH FIX: Both always mounted, use opacity to show/hide */}
      <div className="absolute inset-0" style={{ willChange: 'opacity' }}>
        {/* FLASH FIX: Reel layer - always present to prevent video controller recreation */}
        {currentItem && !isQuiz(currentItem) && (
          <div 
            className="absolute inset-0 transition-opacity duration-300"
            style={{ 
              opacity: reelOpacity,
              willChange: 'opacity',
              pointerEvents: reelOpacity === 0 ? 'none' : 'auto'
            }}
          >
            <ReelPlayer
              reel={currentItem}
              isActive={true}
              shouldPreload={true}
              onEnded={goToNext}
              onNavigate={onNavigate}
            />
          </div>
        )}
        
        {/* FLASH FIX: Quiz overlay - fade in/out instead of mount/unmount */}
        {currentItem && isQuiz(currentItem) && (
          <div 
            className="absolute inset-0 transition-opacity duration-300"
            style={{ 
              opacity: quizOpacity,
              willChange: 'opacity',
              pointerEvents: quizOpacity === 0 ? 'none' : 'auto'
            }}
          >
            <ReelQuizCard
              quiz={currentItem}
              onAnswer={(selectedAnswer, isCorrect) => 
                handleQuizAnswer(
                  currentItem.id || '',
                  currentItem.series,
                  selectedAnswer,
                  currentItem.correctAnswer,
                  currentItem.xpReward,
                  currentItem.gemsReward || 10,
                  isCorrect
                )
              }
              onContinue={goToNext}
            />
          </div>
        )}
      </div>

      {/* Preload Next Reel (hidden) */}
      {hasNext && feedItems[currentIndex + 1] && !isQuiz(feedItems[currentIndex + 1]) && (
        <div className="absolute top-full w-full h-screen pointer-events-none">
          <ReelPlayer
            reel={feedItems[currentIndex + 1] as Reel}
            isActive={false}
            shouldPreload={true}
          />
        </div>
      )}

      {/* Preload Next+1 Reel (second ahead, hidden) */}
      {currentIndex + 2 < feedItems.length && feedItems[currentIndex + 2] && !isQuiz(feedItems[currentIndex + 2]) && (
        <div className="absolute top-full w-full h-screen pointer-events-none">
          <ReelPlayer
            reel={feedItems[currentIndex + 2] as Reel}
            isActive={false}
            shouldPreload={true}
          />
        </div>
      )}

      {/* Navigation Hints (Desktop) - Premium Design */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 hidden md:flex flex-col gap-4">
        {hasPrevious && (
          <button
            onClick={goToPrevious}
            className="p-3 rounded-full bg-black/50 backdrop-blur-md hover:bg-black/70 transition-all border border-white/10 shadow-xl hover:scale-110 group"
            aria-label="Previous reel"
          >
            <ChevronUp className="text-white group-hover:text-blue-400 transition-colors" size={24} />
          </button>
        )}
        {hasNext && (
          <button
            onClick={goToNext}
            className="p-3 rounded-full bg-black/50 backdrop-blur-md hover:bg-black/70 transition-all border border-white/10 shadow-xl hover:scale-110 group"
            aria-label="Next reel"
          >
            <ChevronDown className="text-white group-hover:text-blue-400 transition-colors" size={24} />
          </button>
        )}
      </div>

      {/* Progress Indicator - Premium Design (Only shows reels, not quizzes) */}
      <div className="absolute top-2 md:top-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10 bg-black/30 backdrop-blur-md px-3 py-2 rounded-full border border-white/10">
        {feedItems.filter(item => !isQuiz(item)).map((_, index) => {
          // Calculate which reel index we're at (ignoring quizzes)
          const reelsBeforeCurrent = feedItems.slice(0, currentIndex).filter(item => !isQuiz(item)).length;
          
          return (
            <div
              key={index}
              className={`h-1 md:h-1.5 rounded-full transition-all duration-300 shadow-lg ${
                index === reelsBeforeCurrent
                  ? 'w-8 md:w-10 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400'
                  : index < reelsBeforeCurrent
                  ? 'w-1 md:w-1.5 bg-green-400 shadow-green-400/50'
                  : 'w-1 md:w-1.5 bg-white/30'
              }`}
            />
          );
        })}
      </div>

      {/* Gems Indicator - Bottom Right - Premium Design (Only for authenticated users) */}
      {user && reelsRemainingToday <= 3 && reelsRemainingToday > 0 && (
        <div className="absolute bottom-20 right-4 z-20">
          <Badge className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white px-4 py-2.5 animate-pulse shadow-2xl border border-white/20 backdrop-blur-sm">
            <Diamond className="w-4 h-4 mr-2 animate-bounce" />
            <span className="font-bold">{reelsRemainingToday}</span>
            <span className="mx-1">more for</span>
            <span className="font-bold">250</span>
            <Diamond className="w-3 h-3 ml-1 inline" />
          </Badge>
        </div>
      )}

      {/* ADMOB FLASH FIX: Loading overlay during ad preparation/dismissal */}
      {isShowingAd && (
        <div 
          className="absolute inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: '#000000' }}
        >
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-12 h-12 text-blue-400 animate-spin" />
            <p className="text-white text-sm font-medium">Loading ad...</p>
          </div>
        </div>
      )}
    </div>
  );
}
