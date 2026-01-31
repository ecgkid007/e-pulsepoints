/**
 * 🔔 usePushNotifications Hook
 * 
 * Easy-to-use React hook for push notifications
 * Integrates with pushNotificationService
 * GUARDED: Safe against crashes, null states, failed API calls
 * 
 * @version 2.1.0 - Added crash prevention guards
 */

import { useState, useEffect, useCallback } from 'react';
import { CanonicalLinkService } from '@/services/canonicalLinkService';
import { pushNotificationService, NotificationPreferences, PushNotificationPayload } from '@/services/pushNotificationService';
import { auth } from '@/firebase';

interface NotificationStats {
  daily: number;
  total: number;
  unread: number;
}

export function usePushNotifications() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [stats, setStats] = useState<NotificationStats>({ daily: 0, total: 0, unread: 0 });
  const [fcmToken, setFcmToken] = useState<string | null>(null);

  /**
   * Initialize push notifications - GUARDED
   */
  useEffect(() => {
    const initialize = async () => {
      // GUARD: No user logged in
      if (!auth.currentUser) {
        console.log('⚠️ No user logged in, skipping notification initialization');
        setIsLoading(false);
        setIsInitialized(false);
        return;
      }

      try {
        setIsLoading(true);
        
        // GUARD: Wrap service initialization in try-catch
        const success = await pushNotificationService.initialize();
        setIsInitialized(success);

        if (success) {
          // GUARD: Load preferences with fallback
          try {
            const prefs = await pushNotificationService.getPreferences();
            setPreferences(prefs);
          } catch (prefsError) {
            console.error('❌ Failed to load preferences:', prefsError);
            // Set default preferences if load fails
            setPreferences({
              enabled: true,
              achievements: true,
              lessons: true,
              reminders: true,
              streaks: true,
              rewards: true,
              system: true,
              leaderboard: true,
              hearts: true,
              quietHoursStart: '22:00',
              quietHoursEnd: '08:00'
            });
          }

          // GUARD: Get FCM token with fallback
          try {
            const token = pushNotificationService.getFCMToken();
            setFcmToken(token);
          } catch (tokenError) {
            console.error('❌ Failed to get FCM token:', tokenError);
            setFcmToken(null);
          }

          // GUARD: Load stats with fallback
          try {
            const statistics = await pushNotificationService.getStatistics();
            setStats(statistics || { daily: 0, total: 0, unread: 0 });
          } catch (statsError) {
            console.error('❌ Failed to load statistics:', statsError);
            setStats({ daily: 0, total: 0, unread: 0 });
          }
        } else {
          console.warn('⚠️ Push notification service failed to initialize');
        }

      } catch (error) {
        console.error('❌ Critical error initializing push notifications:', error);
        // Set safe defaults on error
        setIsInitialized(false);
        setPreferences(null);
        setStats({ daily: 0, total: 0, unread: 0 });
      } finally {
        setIsLoading(false);
      }
    };

    initialize();
  }, []);

  /**
   * Send a notification - GUARDED
   */
  const sendNotification = useCallback(async (payload: PushNotificationPayload): Promise<boolean> => {
    // GUARD: Not initialized
    if (!isInitialized) {
      console.warn('⚠️ Push notification service not initialized');
      return false;
    }

    // GUARD: No user
    if (!auth.currentUser) {
      console.warn('⚠️ No user logged in, cannot send notification');
      return false;
    }

    try {
      return await pushNotificationService.sendNotification(payload);
    } catch (error) {
      console.error('❌ Error sending notification:', error);
      return false;
    }
  }, [isInitialized]);

  /**
   * Update notification preferences - GUARDED
   */
  const updatePreferences = useCallback(async (newPreferences: Partial<NotificationPreferences>): Promise<void> => {
    // GUARD: No existing preferences
    if (!preferences) {
      console.warn('⚠️ Cannot update preferences: No existing preferences loaded');
      throw new Error('No preferences loaded');
    }

    try {
      const updatedPreferences = { ...preferences, ...newPreferences };
      await pushNotificationService.setPreferences(updatedPreferences);
      setPreferences(updatedPreferences);
    } catch (error) {
      console.error('❌ Error updating preferences:', error);
      throw error; // Re-throw so UI can handle
    }
  }, [preferences]);

  /**
   * Refresh statistics - GUARDED
   */
  const refreshStats = useCallback(async (): Promise<void> => {
    if (!isInitialized) {
      console.warn('⚠️ Cannot refresh stats: Service not initialized');
      return;
    }

    try {
      const statistics = await pushNotificationService.getStatistics();
      setStats(statistics || { daily: 0, total: 0, unread: 0 });
    } catch (error) {
      console.error('❌ Error refreshing stats:', error);
      // Keep existing stats on error
    }
  }, [isInitialized]);

  /**
   * Process queued notifications - GUARDED
   */
  const processQueue = useCallback(async (): Promise<void> => {
    if (!isInitialized) {
      console.warn('⚠️ Cannot process queue: Service not initialized');
      return;
    }

    try {
      await pushNotificationService.processQueue();
    } catch (error) {
      console.error('❌ Error processing queue:', error);
      // Silent fail - queue will retry later
    }
  }, [isInitialized]);

  // ==================== HELPER FUNCTIONS ====================

  /**
   * Send achievement notification with Heart Mascot image
   */
  const sendAchievementNotification = useCallback(async (
    title: string,
    body: string,
    data?: Record<string, any>
  ): Promise<boolean> => {
    if (!auth.currentUser) return false;

    const progressUrl = CanonicalLinkService.buildDirectLink('/progress', {});
    return sendNotification({
      userId: auth.currentUser.uid,
      type: 'achievement',
      title,
      body,
      data: {
        ...data,
        imageUrl: '/images/notifications/algorithm-hero.png',
        actionUrl: progressUrl
      },
      priority: 'high',
      sound: 'achievement.mp3'
    });
  }, [sendNotification]);

  /**
   * Send lesson completion notification with Heart Mascot image
   */
  const sendLessonNotification = useCallback(async (
    lessonNumber: number,
    xpEarned: number
  ): Promise<boolean> => {
    if (!auth.currentUser) return false;

    const learnUrl = CanonicalLinkService.buildDirectLink('/learn', {});
    return sendNotification({
      userId: auth.currentUser.uid,
      type: 'lesson',
      title: '🎉 Lesson Completed!',
      body: `You earned ${xpEarned} XP from Lesson ${lessonNumber}. Keep it up!`,
      data: { 
        lessonNumber, 
        xpEarned,
        imageUrl: '/images/notifications/algorithm-hero.png',
        actionUrl: learnUrl
      },
      priority: 'normal'
    });
  }, [sendNotification]);

  /**
   * Send streak notification with Heart Mascot celebration image
   */
  const sendStreakNotification = useCallback(async (
    streakDays: number
  ): Promise<boolean> => {
    if (!auth.currentUser) return false;

    const progressUrl = CanonicalLinkService.buildDirectLink('/progress', {});
    return sendNotification({
      userId: auth.currentUser.uid,
      type: 'streak',
      title: `🔥 ${streakDays}-Day Streak!`,
      body: `Amazing! You've maintained your streak for ${streakDays} days. Don't break it now!`,
      data: { 
        streakDays,
        imageUrl: '/images/notifications/events-celebration.png',
        actionUrl: progressUrl
      },
      priority: 'high',
      badge: streakDays
    });
  }, [sendNotification]);

  /**
   * Send reward notification with Heart Mascot gems image
   */
  const sendRewardNotification = useCallback(async (
    rewardType: 'xp' | 'gems' | 'hearts',
    amount: number
  ): Promise<boolean> => {
    if (!auth.currentUser) return false;

    const emoji = rewardType === 'xp' ? '⭐' : rewardType === 'gems' ? '💎' : '❤️';
    const name = rewardType === 'xp' ? 'XP' : rewardType === 'gems' ? 'Gems' : 'Hearts';

    const shopUrl = CanonicalLinkService.buildDirectLink('/shop', {});
    return sendNotification({
      userId: auth.currentUser.uid,
      type: 'reward',
      title: `${emoji} Reward Earned!`,
      body: `You earned ${amount} ${name}!`,
      data: { 
        rewardType, 
        amount,
        imageUrl: '/images/notifications/daily-tasks-gems.png',
        actionUrl: shopUrl
      },
      priority: 'normal'
    });
  }, [sendNotification]);

  /**
   * Send hearts refilled notification
   */
  const sendHeartsRefilledNotification = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;

    const learnUrl = CanonicalLinkService.buildDirectLink('/learn', {});
    return sendNotification({
      userId: auth.currentUser.uid,
      type: 'hearts',
      title: '❤️ Hearts Refilled!',
      body: 'Your hearts have been refilled. Ready to continue learning?',
      priority: 'normal',
      actionUrl: learnUrl
    });
  }, [sendNotification]);

  /**
   * Send leaderboard notification
   */
  const sendLeaderboardNotification = useCallback(async (
    newRank: number,
    previousRank: number
  ): Promise<boolean> => {
    if (!auth.currentUser) return false;

    const improved = newRank < previousRank;
    const emoji = improved ? '📈' : '📉';
    const verb = improved ? 'climbed to' : 'dropped to';

    const leaderboardUrl = CanonicalLinkService.buildDirectLink('/leaderboard', {});
    return sendNotification({
      userId: auth.currentUser.uid,
      type: 'leaderboard',
      title: `${emoji} Leaderboard Update`,
      body: `You've ${verb} rank #${newRank}!`,
      data: { newRank, previousRank },
      priority: 'normal',
      actionUrl: leaderboardUrl
    });
  }, [sendNotification]);

  return {
    // State
    isInitialized,
    isLoading,
    preferences,
    stats,
    fcmToken,

    // Actions
    sendNotification,
    updatePreferences,
    refreshStats,
    processQueue,

    // Helper functions
    sendAchievementNotification,
    sendLessonNotification,
    sendStreakNotification,
    sendRewardNotification,
    sendHeartsRefilledNotification,
    sendLeaderboardNotification
  };
}
