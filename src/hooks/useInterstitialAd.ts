/**
 * useInterstitialAd Hook
 * Simplifies interstitial ad usage in components
 * 
 * Usage:
 * const { showAdAfterReel, showAdAfterQuiz, showAdBeforePost } = useInterstitialAd();
 * await showAdAfterReel();
 */

import { useCallback } from 'react';
import { AdMobService } from '@/services/admob.service';

export function useInterstitialAd() {
  /**
   * Show ad after user finishes watching a reel
   * Frequency: Every 5th reel
   */
  const showAdAfterReel = useCallback(async (): Promise<boolean> => {
    console.log('🎬 Attempting to show ad after reel...');
    return await AdMobService.showInterstitialAd('reel');
  }, []);

  /**
   * Show ad after user completes an algorithm quiz
   * Frequency: Every 3rd quiz
   */
  const showAdAfterQuiz = useCallback(async (): Promise<boolean> => {
    console.log('📝 Attempting to show ad after quiz...');
    return await AdMobService.showInterstitialAd('algorithm');
  }, []);

  /**
   * Show ad before user creates a community post
   * Frequency: Every 5th post creation
   */
  const showAdBeforePost = useCallback(async (): Promise<boolean> => {
    console.log('💬 Attempting to show ad before post...');
    return await AdMobService.showInterstitialAd('community');
  }, []);

  /**
   * Show ad after user completes a lesson
   * Frequency: After every lesson completion
   */
  const showAdAfterLesson = useCallback(async (): Promise<boolean> => {
    console.log('📚 Attempting to show ad after lesson...');
    return await AdMobService.showInterstitialAd('lesson');
  }, []);

  return {
    showAdAfterReel,
    showAdAfterQuiz,
    showAdBeforePost,
    showAdAfterLesson,
  };
}
