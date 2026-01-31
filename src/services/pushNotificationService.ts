/**
 * 🔔 ECGKid PulsePoints Push Notification Service
 * 
 * Clean, robust push notification system for web and mobile
 * Features:
 * - FCM token management
 * - Web push notifications (foreground)
 * - Mobile push via Capacitor
 * - Rate limiting (max 5 notifications/day per user)
 * - Smart deduplication (24h window)
 * - Offline support with queue
 * 
 * @version 2.0.0
 * @author ECGKid Team
 */

import { Capacitor } from '@capacitor/core';
import { PushNotifications, Token, ActionPerformed, PushNotificationSchema } from '@capacitor/push-notifications';
import { LocalNotifications } from '@capacitor/local-notifications';
import { getMessaging, getToken, onMessage, Messaging } from 'firebase/messaging';
import { doc, setDoc, getDoc, collection, query, where, getDocs, Timestamp, orderBy, limit } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { db, auth } from '@/firebase';
import { toast } from '@/components/ui/use-toast';

// ==================== TYPES ====================

export type NotificationType = 
  | 'achievement'     // Badges unlocked, milestones
  | 'lesson'          // Lesson completed, new content
  | 'reminder'        // Daily practice reminders
  | 'streak'          // Streak milestones
  | 'reward'          // XP, gems, hearts earned
  | 'system'          // App updates, announcements
  | 'leaderboard'     // Rank changes
  | 'hearts';         // Hearts refilled

export interface PushNotificationPayload {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, any>;
  priority?: 'high' | 'normal';
  badge?: number;
  sound?: string;
  imageUrl?: string;
  actionUrl?: string;
}

export interface NotificationPreferences {
  enabled: boolean;
  achievements: boolean;
  lessons: boolean;
  reminders: boolean;
  streaks: boolean;
  rewards: boolean;
  system: boolean;
  leaderboard: boolean;
  hearts: boolean;
  quietHoursStart?: string;  // e.g., "22:00"
  quietHoursEnd?: string;    // e.g., "08:00"
}

interface FCMTokenData {
  token: string;
  platform: 'web' | 'android' | 'ios';
  userId: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastUsed?: Timestamp;
}

interface NotificationRecord {
  id?: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  timestamp: Timestamp;
  read: boolean;
  delivered: boolean;
  clicked?: boolean;
  data?: Record<string, any>;
}

// ==================== CONSTANTS ====================

const MAX_NOTIFICATIONS_PER_DAY = 5;
const DEDUPLICATION_WINDOW_HOURS = 24;
const FCM_VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY || '';

// ==================== CLASS ====================

class PushNotificationService {
  private messaging: Messaging | null = null;
  private isInitialized = false;
  private fcmToken: string | null = null;
  private notificationQueue: PushNotificationPayload[] = [];
  private recentNotifications = new Map<string, number>(); // type -> timestamp
  private dailyCount = 0;
  private lastResetDate = new Date().toDateString();

  // ==================== INITIALIZATION ====================

  /**
   * Initialize the push notification service
   */
  async initialize(): Promise<boolean> {
    if (this.isInitialized) {
      console.log('✅ Push notification service already initialized');
      return true;
    }

    try {
      console.log('🚀 Initializing push notification service...');

      // Check if user is authenticated
      if (!auth.currentUser) {
        console.warn('⚠️ No authenticated user, skipping notification setup');
        return false;
      }

      // Initialize based on platform
      if (Capacitor.isNativePlatform()) {
        await this.initializeMobile();
      } else {
        await this.initializeWeb();
      }

      // Load user preferences
      await this.loadPreferences();

      this.isInitialized = true;
      console.log('✅ Push notification service initialized successfully');
      return true;

    } catch (error) {
      console.error('❌ Failed to initialize push notification service:', error);
      return false;
    }
  }

  /**
   * Initialize web push notifications (FCM)
   */
  private async initializeWeb(): Promise<void> {
    try {
      const { getMessaging } = await import('firebase/messaging');
      this.messaging = getMessaging();

      // Request notification permission
      const permission = await Notification.requestPermission();
      
      if (permission === 'granted') {
        console.log('✅ Web notification permission granted');
        
        // Get FCM token
        await this.requestFCMToken();

        // Listen for foreground messages
        this.setupForegroundListener();

      } else if (permission === 'denied') {
        console.warn('⚠️ Notification permission denied');
        toast({
          title: "Notifications Blocked",
          description: "Enable notifications in your browser settings to receive updates.",
          variant: "destructive"
        });
      }

    } catch (error) {
      console.error('❌ Web push initialization failed:', error);
      throw error;
    }
  }

  /**
   * Initialize mobile push notifications (Capacitor)
   */
  private async initializeMobile(): Promise<void> {
    try {
      console.log('📱 Initializing mobile push notifications...');

      // Check permissions
      let permStatus = await PushNotifications.checkPermissions();

      if (permStatus.receive === 'prompt') {
        permStatus = await PushNotifications.requestPermissions();
      }

      if (permStatus.receive !== 'granted') {
        console.warn('⚠️ Mobile notification permission denied');
        return;
      }

      // Register with FCM
      await PushNotifications.register();

      // Setup listeners
      this.setupMobileListeners();

      console.log('✅ Mobile push notifications initialized');

    } catch (error) {
      console.error('❌ Mobile push initialization failed:', error);
      throw error;
    }
  }

  /**
   * Request FCM token (web only)
   */
  private async requestFCMToken(): Promise<string | null> {
    if (!this.messaging) {
      console.warn('⚠️ Messaging not initialized');
      return null;
    }

    try {
      const token = await getToken(this.messaging, { vapidKey: FCM_VAPID_KEY });
      
      if (token) {
        console.log('🔑 FCM Token received:', token.substring(0, 20) + '...');
        this.fcmToken = token;
        
        // Save token to Firestore
        await this.saveFCMToken(token, 'web');
        
        return token;
      } else {
        console.warn('⚠️ No FCM token available');
        return null;
      }

    } catch (error) {
      console.error('❌ Failed to get FCM token:', error);
      return null;
    }
  }

  /**
   * Save FCM token to Firestore
   */
  private async saveFCMToken(token: string, platform: 'web' | 'android' | 'ios'): Promise<void> {
    if (!auth.currentUser) return;

    try {
      const tokenRef = doc(db, 'fcmTokens', `${auth.currentUser.uid}_${platform}`);
      
      const tokenData: FCMTokenData = {
        token,
        platform,
        userId: auth.currentUser.uid,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        lastUsed: Timestamp.now()
      };

      await setDoc(tokenRef, tokenData, { merge: true });
      console.log('✅ FCM token saved to Firestore');

    } catch (error) {
      console.error('❌ Failed to save FCM token:', error);
    }
  }

  // ==================== LISTENERS ====================

  /**
   * Setup foreground message listener (web)
   */
  private setupForegroundListener(): void {
    if (!this.messaging) return;

    onMessage(this.messaging, (payload) => {
      console.log('📬 Foreground message received:', payload);

      const { notification, data } = payload;

      if (notification) {
        const notifType = (data?.type as NotificationType) || 'system';
        
        // Show toast notification
        toast({
          title: notification.title || 'Notification',
          description: notification.body || '',
          duration: 5000
        });

        // Play type-specific notification sound
        this.playNotificationSound(notifType);

        // Record notification
        this.recordNotification({
          userId: auth.currentUser?.uid || '',
          type: (data?.type as NotificationType) || 'system',
          title: notification.title || '',
          body: notification.body || '',
          timestamp: Timestamp.now(),
          read: false,
          delivered: true,
          data: data as Record<string, any>
        });
      }
    });
  }

  /**
   * Setup mobile push notification listeners
   */
  private setupMobileListeners(): void {
    // Token registration
    PushNotifications.addListener('registration', async (token: Token) => {
      console.log('🔑 Push registration success, token:', token.value.substring(0, 20) + '...');
      this.fcmToken = token.value;
      
      const platform = Capacitor.getPlatform() as 'android' | 'ios';
      await this.saveFCMToken(token.value, platform);
    });

    // Registration error
    PushNotifications.addListener('registrationError', (error: any) => {
      console.error('❌ Push registration error:', error);
    });

    // Notification received (foreground)
    PushNotifications.addListener('pushNotificationReceived', (notification: PushNotificationSchema) => {
      console.log('📬 Push notification received:', notification);

      // Show local notification
      toast({
        title: notification.title || 'Notification',
        description: notification.body || '',
        duration: 5000
      });

      this.playNotificationSound();
    });

    // Notification tapped
    PushNotifications.addListener('pushNotificationActionPerformed', (action: ActionPerformed) => {
      console.log('👆 Push notification action:', action);
      console.log('📦 Notification data:', JSON.stringify(action.notification.data, null, 2));

      const data = action.notification.data;
      
      // CRITICAL FIX: Use unified deep link system instead of window.location
      // This ensures proper app opening and navigation
      if (data?.actionUrl || data?.click_action) {
        const targetUrl = data.actionUrl || data.click_action;
        console.log('🔗 Deep link from notification:', targetUrl);
        
        // Dispatch custom event that useUnifiedDeepLinkHandler listens for
        // This is the SAME system used by MainActivity.java for consistency
        setTimeout(() => {
          console.log('🚀 Dispatching notification deep link event');
          const event = new CustomEvent('notificationDeepLink', {
            detail: { url: targetUrl, source: 'pushNotification' }
          });
          window.dispatchEvent(event);
          console.log('✅ Event dispatched, useUnifiedDeepLinkHandler will handle routing');
        }, 100);
      } else {
        console.warn('⚠️ No actionUrl or click_action in notification data');
      }

      // Mark as clicked
      this.markNotificationClicked(data?.notificationId);
    });
  }

  // ==================== NOTIFICATION MANAGEMENT ====================

  /**
   * Send a push notification (via Cloud Function)
   */
  async sendNotification(payload: PushNotificationPayload): Promise<boolean> {
    try {
      // Check authentication
      if (!auth.currentUser) {
        console.error('❌ Cannot send notification: User not authenticated');
        throw new Error('User must be signed in to send notifications');
      }

      console.log('👤 Sending notification as user:', auth.currentUser.uid);

      // Check rate limiting
      if (!this.canSendNotification(payload.type)) {
        console.warn('⚠️ Rate limit exceeded, notification queued');
        this.notificationQueue.push(payload);
        return false;
      }

      // Check user preferences
      const preferences = await this.getPreferences();
      if (!this.shouldSendNotification(payload.type, preferences)) {
        console.log('🔕 Notification blocked by user preferences');
        return false;
      }

      // Check quiet hours
      if (this.isQuietHours(preferences)) {
        console.log('🌙 Quiet hours active, notification queued');
        this.notificationQueue.push(payload);
        return false;
      }

      // Call Cloud Function to send notification
      const functions = getFunctions();
      const sendPushNotificationFn = httpsCallable(functions, 'sendPushNotification');
      
      console.log('📤 Calling Cloud Function with payload:', {
        userId: payload.userId,
        type: payload.type,
        title: payload.title
      });
      
      const result = await sendPushNotificationFn(payload);
      const data = result.data as any;
      
      if (data && data.success) {
        console.log('✅ Notification sent successfully:', {
          success: data.successCount,
          failures: data.failureCount
        });
        this.recordNotificationSent(payload.type);
        return true;
      } else if (data && !data.success) {
        console.warn('⚠️ Notification not sent:', data.reason || 'Unknown reason');
        return false;
      } else {
        console.error('❌ Failed to send notification - invalid response');
        return false;
      }

    } catch (error: any) {
      // Log error only if it's not a validation error
      if (error?.message?.includes('Title and body') || error?.code === 'permission-denied') {
        console.warn('⚠️ Notification validation failed:', error?.message);
      } else {
        console.error('❌ Error sending notification:', {
          code: error?.code,
          message: error?.message,
          details: error?.details
        });
      }
      throw error; // Re-throw so caller can see the error
    }
  }

  /**
   * Check if notification can be sent (rate limiting)
   */
  private canSendNotification(type: NotificationType): boolean {
    // Reset daily count if new day
    const today = new Date().toDateString();
    if (today !== this.lastResetDate) {
      this.dailyCount = 0;
      this.lastResetDate = today;
    }

    // Check daily limit
    if (this.dailyCount >= MAX_NOTIFICATIONS_PER_DAY) {
      return false;
    }

    // Check deduplication window
    const lastSent = this.recentNotifications.get(type);
    if (lastSent) {
      const hoursSince = (Date.now() - lastSent) / (1000 * 60 * 60);
      if (hoursSince < DEDUPLICATION_WINDOW_HOURS) {
        return false;
      }
    }

    return true;
  }

  /**
   * Record notification sent
   */
  private recordNotificationSent(type: NotificationType): void {
    this.dailyCount++;
    this.recentNotifications.set(type, Date.now());
  }

  /**
   * Check if notification should be sent based on preferences
   */
  private shouldSendNotification(type: NotificationType, preferences: NotificationPreferences): boolean {
    if (!preferences.enabled) return false;

    switch (type) {
      case 'achievement': return preferences.achievements;
      case 'lesson': return preferences.lessons;
      case 'reminder': return preferences.reminders;
      case 'streak': return preferences.streaks;
      case 'reward': return preferences.rewards;
      case 'system': return preferences.system;
      case 'leaderboard': return preferences.leaderboard;
      case 'hearts': return preferences.hearts;
      default: return true;
    }
  }

  /**
   * Check if currently in quiet hours
   */
  private isQuietHours(preferences: NotificationPreferences): boolean {
    if (!preferences.quietHoursStart || !preferences.quietHoursEnd) {
      return false;
    }

    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const start = preferences.quietHoursStart;
    const end = preferences.quietHoursEnd;

    // Handle overnight quiet hours (e.g., 22:00 - 08:00)
    if (start > end) {
      return currentTime >= start || currentTime <= end;
    }

    // Handle same-day quiet hours (e.g., 12:00 - 14:00)
    return currentTime >= start && currentTime <= end;
  }

  /**
   * Record notification to Firestore
   */
  private async recordNotification(record: NotificationRecord): Promise<void> {
    if (!auth.currentUser) return;

    try {
      const notificationRef = doc(collection(db, 'userNotifications'));
      await setDoc(notificationRef, {
        ...record,
        timestamp: Timestamp.now()
      });
    } catch (error) {
      console.error('❌ Failed to record notification:', error);
    }
  }

  /**
   * Mark notification as clicked
   */
  private async markNotificationClicked(notificationId?: string): Promise<void> {
    if (!notificationId || !auth.currentUser) return;

    try {
      const notificationRef = doc(db, 'userNotifications', notificationId);
      await setDoc(notificationRef, { clicked: true }, { merge: true });
    } catch (error) {
      console.error('❌ Failed to mark notification clicked:', error);
    }
  }

  /**
   * Play notification sound based on type
   */
  private playNotificationSound(type?: NotificationType): void {
    try {
      const soundMap: Record<NotificationType, string> = {
        achievement: '/sounds/effects/achievement.mp3',
        lesson: '/sounds/effects/success.mp3',
        streak: '/sounds/effects/reward.mp3',
        reward: '/sounds/effects/reward.mp3',
        hearts: '/sounds/effects/unlock.mp3',
        reminder: '/sounds/effects/notification.mp3',
        system: '/sounds/effects/notification.mp3',
        leaderboard: '/sounds/effects/achievement.mp3'
      };
      
      const soundFile = type ? soundMap[type] : '/sounds/effects/notification.mp3';
      const audio = new Audio(soundFile);
      audio.volume = 0.5;
      audio.play().catch(err => console.warn('⚠️ Could not play notification sound:', err));
    } catch (error) {
      console.warn('⚠️ Notification sound not available');
    }
  }

  // ==================== PREFERENCES ====================

  /**
   * Load user notification preferences
   */
  private async loadPreferences(): Promise<void> {
    if (!auth.currentUser) return;

    try {
      const prefRef = doc(db, 'notificationPreferences', auth.currentUser.uid);
      const prefDoc = await getDoc(prefRef);

      if (!prefDoc.exists()) {
        // Set default preferences
        await this.setPreferences(this.getDefaultPreferences());
      }

    } catch (error) {
      console.error('❌ Failed to load preferences:', error);
    }
  }

  /**
   * Get user notification preferences
   */
  async getPreferences(): Promise<NotificationPreferences> {
    if (!auth.currentUser) return this.getDefaultPreferences();

    try {
      const prefRef = doc(db, 'notificationPreferences', auth.currentUser.uid);
      const prefDoc = await getDoc(prefRef);

      if (prefDoc.exists()) {
        return prefDoc.data() as NotificationPreferences;
      }

      return this.getDefaultPreferences();

    } catch (error) {
      console.error('❌ Failed to get preferences:', error);
      return this.getDefaultPreferences();
    }
  }

  /**
   * Set user notification preferences
   */
  async setPreferences(preferences: NotificationPreferences): Promise<void> {
    if (!auth.currentUser) return;

    try {
      const prefRef = doc(db, 'notificationPreferences', auth.currentUser.uid);
      await setDoc(prefRef, preferences, { merge: true });
      console.log('✅ Notification preferences saved');

    } catch (error) {
      console.error('❌ Failed to set preferences:', error);
    }
  }

  /**
   * Get default notification preferences
   */
  private getDefaultPreferences(): NotificationPreferences {
    return {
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
    };
  }

  // ==================== UTILITY ====================

  /**
   * Get FCM token
   */
  getFCMToken(): string | null {
    return this.fcmToken;
  }

  /**
   * Clear notification queue
   */
  clearQueue(): void {
    this.notificationQueue = [];
  }

  /**
   * Process queued notifications
   */
  async processQueue(): Promise<void> {
    if (this.notificationQueue.length === 0) return;

    console.log(`📤 Processing ${this.notificationQueue.length} queued notifications...`);

    while (this.notificationQueue.length > 0) {
      const notification = this.notificationQueue.shift();
      if (notification) {
        await this.sendNotification(notification);
        // Wait 1 second between notifications
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  }

  /**
   * Get notification statistics
   */
  async getStatistics(): Promise<{ daily: number; total: number; unread: number }> {
    if (!auth.currentUser) return { daily: 0, total: 0, unread: 0 };

    try {
      const notificationsRef = collection(db, 'userNotifications');
      
      // Get today's notifications
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const dailyQuery = query(
        notificationsRef,
        where('userId', '==', auth.currentUser.uid),
        where('timestamp', '>=', Timestamp.fromDate(today))
      );
      const dailySnapshot = await getDocs(dailyQuery);

      // Get total notifications
      const totalQuery = query(
        notificationsRef,
        where('userId', '==', auth.currentUser.uid)
      );
      const totalSnapshot = await getDocs(totalQuery);

      // Get unread notifications
      const unreadQuery = query(
        notificationsRef,
        where('userId', '==', auth.currentUser.uid),
        where('read', '==', false)
      );
      const unreadSnapshot = await getDocs(unreadQuery);

      return {
        daily: dailySnapshot.size,
        total: totalSnapshot.size,
        unread: unreadSnapshot.size
      };

    } catch (error) {
      console.error('❌ Failed to get notification statistics:', error);
      return { daily: 0, total: 0, unread: 0 };
    }
  }
}

// ==================== SINGLETON EXPORT ====================

export const pushNotificationService = new PushNotificationService();
