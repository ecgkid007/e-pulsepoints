/**
 * AdMob Service
 * Centralized ad management for ECGKid PulsePoints
 * 
 * Revenue Strategy:
 * - Reels: Interstitial every 5th reel + Rewarded for extra content
 * - Algorithms: Interstitial after quiz + Rewarded for hearts
 * - Community: Banner ads + Native ads in feed
 */

import { AdMob, BannerAdOptions, BannerAdSize, BannerAdPosition, RewardAdOptions, AdMobRewardItem, AdOptions } from '@capacitor-community/admob';
import { Capacitor } from '@capacitor/core';

// ==================== AD UNIT IDs ====================
// ✅ PRODUCTION IDs - Publisher: pub-8771007845211506
// Last Updated: January 7, 2026

const AD_UNITS = {
  // Interstitial Ads (Full-screen after actions)
  REEL_INTERSTITIAL: 'ca-app-pub-8771007845211506/1892095699', // ✅ Reels Interstitial
  ALGORITHM_INTERSTITIAL: 'ca-app-pub-8771007845211506/2031696493', // ✅ Quiz Interstitial
  COMMUNITY_INTERSTITIAL: 'ca-app-pub-8771007845211506/3180787324', // ✅ Community Interstitial
  LESSON_INTERSTITIAL: 'ca-app-pub-8771007845211506/3999044979', // ✅ Lesson Ads (after each unit)
  
  // Rewarded Video Ads (User chooses to watch)
  REEL_REWARDED: 'ca-app-pub-8771007845211506/5504037646', // ✅ Reels Bonus (reward setting: reels)
  HEART_REWARDED: 'ca-app-pub-8771007845211506/8377273684', // ✅ Heart Reward (reward setting: heart)
  
  // Banner Ads (Small persistent ads)
  REEL_BANNER: 'ca-app-pub-8771007845211506/6325825418', // ✅ Community Banner (optional for reels)
  COMMUNITY_BANNER: 'ca-app-pub-8771007845211506/6325825418', // ✅ Community Banner
  
  // Native Ads (Blend with UI) - ✅ IDs provided, UI implementation pending
  LESSON_NATIVE: 'ca-app-pub-8771007845211506/9813219504', // ✅ Native ad for lesson completion
  DAILY_TASKS_NATIVE: 'ca-app-pub-8771007845211506/5146552836', // ✅ Native ad for daily tasks screen
};

// ==================== AD FREQUENCY CONTROL ====================
// Prevents ad fatigue by limiting how often ads appear

const AD_FREQUENCY = {
  REEL_INTERSTITIAL: 5, // Show after every 5th reel
  ALGORITHM_INTERSTITIAL: 3, // Show after every 3rd quiz completion
  COMMUNITY_INTERSTITIAL: 5, // Show before every 5th post creation
  MIN_TIME_BETWEEN_ADS: 60000, // 60 seconds minimum between interstitial ads
};

// ==================== STATE MANAGEMENT ====================

let isAdMobInitialized = false;
let lastReelAdCount = 0;
let lastAlgorithmAdCount = 0;
let lastCommunityAdCount = 0;
let lastAdTimestamp = 0;

// ==================== ADMOB SERVICE CLASS ====================

export class AdMobService {
  /**
   * Initialize AdMob SDK
   * Call this once when app starts (preferably in App.tsx or main layout)
   */
  static async initialize(): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      console.log('⚠️ AdMob not available on web platform');
      return;
    }

    if (isAdMobInitialized) {
      console.log('✅ AdMob already initialized');
      return;
    }

    try {
      await AdMob.initialize({
        initializeForTesting: false, // ✅ Production mode - real ads enabled
        testingDevices: [], // ✅ No test devices in production
      });
      
      isAdMobInitialized = true;
      console.log('✅ AdMob initialized successfully (Production Mode)');
    } catch (error) {
      console.error('❌ AdMob initialization failed:', error);
      throw error;
    }
  }

  /**
   * Show banner ad at top or bottom of screen
   * Use for Reels (top) and Community (bottom)
   * 
   * @param position - 'top' or 'bottom'
   * @param adUnitId - Ad unit ID from AdMob dashboard
   */
  static async showBannerAd(position: 'top' | 'bottom' = 'top', adUnitId: string): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      console.log('⚠️ Banner ad skipped (web platform)');
      return;
    }

    try {
      const options: BannerAdOptions = {
        adId: adUnitId,
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: position === 'top' ? BannerAdPosition.TOP_CENTER : BannerAdPosition.BOTTOM_CENTER,
        margin: 0,
      };

      await AdMob.showBanner(options);
      console.log(`✅ Banner ad shown at ${position}`);
    } catch (error) {
      console.error('❌ Failed to show banner ad:', error);
    }
  }

  /**
   * Hide currently displayed banner ad
   */
  static async hideBannerAd(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;

    try {
      await AdMob.hideBanner();
      console.log('✅ Banner ad hidden');
    } catch (error) {
      console.error('❌ Failed to hide banner ad:', error);
    }
  }

  /**
   * Show full-screen interstitial ad
   * Automatically handles frequency capping to prevent ad fatigue
   * 
   * @param type - 'reel' | 'algorithm' | 'community' | 'lesson'
   * @returns true if ad was shown, false if skipped
   */
  static async showInterstitialAd(type: 'reel' | 'algorithm' | 'community' | 'lesson'): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) {
      console.log('⚠️ Interstitial ad skipped (web platform)');
      return false;
    }

    // Time-based rate limiting: Don't show ads more than once per minute
    const now = Date.now();
    if (now - lastAdTimestamp < AD_FREQUENCY.MIN_TIME_BETWEEN_ADS) {
      console.log(`⏭️ Skipping ad (too soon - ${Math.round((now - lastAdTimestamp) / 1000)}s since last ad)`);
      return false;
    }

    // Frequency control: Show ads every Nth action
    if (type === 'reel') {
      lastReelAdCount++;
      if (lastReelAdCount < AD_FREQUENCY.REEL_INTERSTITIAL) {
        console.log(`⏭️ Skipping reel ad (${lastReelAdCount}/${AD_FREQUENCY.REEL_INTERSTITIAL})`);
        return false;
      }
      lastReelAdCount = 0;
    } else if (type === 'algorithm') {
      lastAlgorithmAdCount++;
      if (lastAlgorithmAdCount < AD_FREQUENCY.ALGORITHM_INTERSTITIAL) {
        console.log(`⏭️ Skipping algorithm ad (${lastAlgorithmAdCount}/${AD_FREQUENCY.ALGORITHM_INTERSTITIAL})`);
        return false;
      }
      lastAlgorithmAdCount = 0;
    } else if (type === 'community') {
      lastCommunityAdCount++;
      if (lastCommunityAdCount < AD_FREQUENCY.COMMUNITY_INTERSTITIAL) {
        console.log(`⏭️ Skipping community ad (${lastCommunityAdCount}/${AD_FREQUENCY.COMMUNITY_INTERSTITIAL})`);
        return false;
      }
      lastCommunityAdCount = 0;
    } else if (type === 'lesson') {
      // Lesson ads are controlled per-lesson in the component (max 2 per lesson)
      // No frequency control here - handled by localStorage in EnhancedDuolingoLesson
      console.log('📚 Showing lesson ad (frequency controlled in component)');
    }

    const adUnitId = type === 'reel' 
      ? AD_UNITS.REEL_INTERSTITIAL 
      : type === 'algorithm' 
      ? AD_UNITS.ALGORITHM_INTERSTITIAL 
      : type === 'community'
      ? AD_UNITS.COMMUNITY_INTERSTITIAL
      : AD_UNITS.LESSON_INTERSTITIAL;

    try {
      const options: AdOptions = {
        adId: adUnitId,
      };

      console.log(`🎬 Preparing ${type} interstitial ad...`);
      await AdMob.prepareInterstitial(options);
      
      console.log(`📺 Showing ${type} interstitial ad (Android Activity transition)...`);
      await AdMob.showInterstitial();
      
      lastAdTimestamp = Date.now();
      console.log(`✅ ${type} interstitial ad shown and dismissed`);
      return true;
    } catch (error) {
      console.error(`❌ Failed to show ${type} interstitial ad:`, error);
      return false;
    }
  }

  /**
   * Show rewarded video ad (user watches for reward)
   * Use for extra reels or hearts
   * 
   * @param type - 'reel' (5 more reels) | 'heart' (1 heart)
   * @returns { watched: boolean, reward?: AdMobRewardItem }
   */
  static async showRewardedAd(type: 'reel' | 'heart'): Promise<{ watched: boolean; reward?: AdMobRewardItem }> {
    if (!Capacitor.isNativePlatform()) {
      console.log('⚠️ Rewarded ad skipped (web platform)');
      return { watched: false };
    }

    const adUnitId = type === 'reel' ? AD_UNITS.REEL_REWARDED : AD_UNITS.HEART_REWARDED;

    try {
      const options: RewardAdOptions = {
        adId: adUnitId,
      };

      await AdMob.prepareRewardVideoAd(options);
      const result = await AdMob.showRewardVideoAd();
      
      console.log(`✅ ${type} rewarded ad completed, reward:`, result);
      return { watched: true, reward: result };
    } catch (error) {
      console.error(`❌ Failed to show ${type} rewarded ad:`, error);
      return { watched: false };
    }
  }

  /**
   * Reset ad frequency counters (useful for testing)
   */
  static resetFrequencyCounters(): void {
    lastReelAdCount = 0;
    lastAlgorithmAdCount = 0;
    lastCommunityAdCount = 0;
    lastAdTimestamp = 0;
    console.log('🔄 Ad frequency counters reset');
  }

  /**
   * Get current ad frequency status (for debugging)
   */
  static getAdStatus(): {
    reelCount: number;
    algorithmCount: number;
    communityCount: number;
    timeSinceLastAd: number;
  } {
    return {
      reelCount: lastReelAdCount,
      algorithmCount: lastAlgorithmAdCount,
      communityCount: lastCommunityAdCount,
      timeSinceLastAd: Date.now() - lastAdTimestamp,
    };
  }
}

// ==================== AUTO-INITIALIZATION ====================
// ⚠️ Auto-initialization DISABLED to prevent conflicts
// AdMob is initialized in MainActivity.java onCreate() method
// This ensures native SDK is ready before any ad requests

// if (Capacitor.isNativePlatform()) {
//   AdMobService.initialize().catch(err => {
//     console.error('❌ Auto-init AdMob failed:', err);
//   });\n// }

// ==================== EXPORTS ====================

export { AD_UNITS, AD_FREQUENCY };
export default AdMobService;
