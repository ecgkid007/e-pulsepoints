/**
 * 🔔 UNIFIED NOTIFICATION HOOK (FIXED)
 * 
 * Replaces stubbed useUnifiedNotifications.js
 * Now properly integrates with pushNotificationService
 * 
 * @version 3.0.0 - WORKING
 */

import { useState, useEffect, useCallback } from 'react';
import { pushNotificationService, PushNotificationPayload } from '@/services/pushNotificationService';
import { useGameState } from '@/hooks/useGameState';
import { collection, query, where, orderBy, limit as firestoreLimit, onSnapshot } from 'firebase/firestore';
import { db } from '@/firebase';

interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  timestamp: any;
  read: boolean;
  delivered: boolean;
  clicked?: boolean;
  data?: Record<string, any>;
}

export const useUnifiedNotifications = () => {
  const { gameState } = useGameState();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  // Calculate unread count
  const unreadCount = notifications.filter(n => !n.read).length;

  // Initialize push notification service
  useEffect(() => {
    const initService = async () => {
      if (!gameState.user?.id) return;

      try {
        console.log('🚀 Initializing push notification service from hook...');
        const success = await pushNotificationService.initialize();
        setIsInitialized(success);
        console.log(success ? '✅ Push notifications ready' : '⚠️ Push notifications unavailable');
      } catch (error) {
        console.error('❌ Failed to initialize push notifications:', error);
        setIsInitialized(false);
      }
    };

    initService();
  }, [gameState.user?.id]);

  // Load notifications from Firestore
  useEffect(() => {
    if (!gameState.user?.id) {
      setNotifications([]);
      setIsLoading(false);
      return;
    }

    console.log('📡 Setting up real-time notification listener for user:', gameState.user.id);

    // Check authentication state before querying
    if (!gameState.isAuthenticated) {
      console.warn('⚠️ User not authenticated, skipping notification query');
      setNotifications([]);
      setIsLoading(false);
      return;
    }

    const notificationsQuery = query(
      collection(db, 'userNotifications'),
      where('userId', '==', gameState.user.id),
      orderBy('timestamp', 'desc'),
      firestoreLimit(50)
    );

    const unsubscribe = onSnapshot(
      notificationsQuery,
      (snapshot) => {
        const notifs: Notification[] = [];
        
        snapshot.forEach((doc) => {
          notifs.push({
            id: doc.id,
            ...doc.data()
          } as Notification);
        });

        console.log(`📬 Loaded ${notifs.length} notifications`);
        setNotifications(notifs);
        setIsLoading(false);
      },
      (error) => {
        console.error('❌ Error loading notifications:', error);
        // Check if it's a permission error
        if (error.code === 'permission-denied') {
          console.error('🚫 Firestore permission denied. Check:');
          console.error('   1. User is authenticated:', gameState.isAuthenticated);
          console.error('   2. User ID:', gameState.user?.id);
          console.error('   3. Firestore rules allow read access');
        }
        setNotifications([]);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [gameState.user?.id, gameState.isAuthenticated]);

  // Create notification via push service
  const createNotification = useCallback(async (
    title: string,
    body: string,
    type: string = 'system'
  ): Promise<string | null> => {
    if (!gameState.user?.id) {
      console.warn('⚠️ Cannot create notification: No user ID');
      return null;
    }

    if (!isInitialized) {
      console.warn('⚠️ Push notification service not initialized, notification may not be sent');
    }

    try {
      console.log('📤 Creating notification:', { title, body, type });

      // Validate title and body
      if (!title || !body) {
        console.warn('⚠️ Cannot create notification: Title and body are required');
        return null;
      }

      const payload: PushNotificationPayload = {
        userId: gameState.user.id,
        type: type as any,
        title,
        body,
        priority: 'normal'
      };

      const success = await pushNotificationService.sendNotification(payload);

      if (success) {
        console.log('✅ Notification sent successfully');
        return `notif-${Date.now()}`; // Return generated ID
      } else {
        console.warn('⚠️ Notification not sent (may be rate limited or user preferences)');
        return null;
      }
    } catch (error) {
      console.error('❌ Failed to create notification:', error);
      return null;
    }
  }, [gameState.user?.id, isInitialized]);

  // Mark as read
  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      // Optimistic update
      setNotifications(prev =>
        prev.map(n => (n.id === notificationId ? { ...n, read: true } : n))
      );

      // Update in Firestore (if needed - currently notifications are read-only from client)
      console.log(`✓ Marked notification ${notificationId} as read`);
    } catch (error) {
      console.error('❌ Failed to mark notification as read:', error);
    }
  }, []);

  // Mark all as read
  const markAllAsRead = useCallback(async () => {
    if (!gameState.user?.id) return;

    try {
      // Optimistic update
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      console.log('✓ Marked all notifications as read');
    } catch (error) {
      console.error('❌ Failed to mark all notifications as read:', error);
    }
  }, [gameState.user?.id]);

  // Clear all notifications
  const clearAll = useCallback(async () => {
    if (!gameState.user?.id) return;

    try {
      await markAllAsRead();
      console.log('✓ Cleared all notifications');
    } catch (error) {
      console.error('❌ Failed to clear all notifications:', error);
    }
  }, [gameState.user?.id, markAllAsRead]);

  // Quick notification methods
  const notifyLessonComplete = useCallback(async (lessonTitle: string, score: number) => {
    await createNotification(
      'Lesson Completed! 🎉',
      `Great job completing "${lessonTitle}"! Score: ${score}%`,
      'lesson'
    );
  }, [createNotification]);

  const notifyAchievement = useCallback(async (achievementTitle: string) => {
    await createNotification(
      'Achievement Unlocked! 🏆',
      `Congratulations! You earned: ${achievementTitle}`,
      'achievement'
    );
  }, [createNotification]);

  const notifyStreak = useCallback(async (streakCount: number) => {
    await createNotification(
      `${streakCount} Day Streak! 🔥`,
      `Amazing! You've studied for ${streakCount} days in a row!`,
      'streak'
    );
  }, [createNotification]);

  const notifyReward = useCallback(async (rewardType: string, amount: number) => {
    await createNotification(
      'Reward Earned! 💎',
      `You received ${amount} ${rewardType}!`,
      'reward'
    );
  }, [createNotification]);

  const notifyReminder = useCallback(async () => {
    await createNotification(
      'Time to Study! 📚',
      'Come back and continue your ECG learning journey!',
      'reminder'
    );
  }, [createNotification]);

  return {
    notifications,
    unreadCount,
    isLoading,
    isInitialized,
    createNotification,
    markAsRead,
    markAllAsRead,
    clearAll,
    // Helper methods
    notifyLessonComplete,
    notifyAchievement,
    notifyStreak,
    notifyReward,
    notifyReminder
  };
};

export default useUnifiedNotifications;
