// Android Notification Channel Setup for Announcements
// This file configures Android notification channels for Capacitor Push Notifications

import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';

export interface NotificationChannel {
  id: string;
  name: string;
  description: string;
  importance: number; // 1-5 (Android importance level)
  sound?: string;
  vibration?: boolean;
  lights?: boolean;
  lightColor?: string;
}

/**
 * Initialize Android notification channels for announcements
 * Must be called on app startup for Android
 */
export async function initializeAnnouncementChannels(): Promise<void> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
    console.log('⏭️ Not Android, skipping channel initialization');
    return;
  }

  try {
    console.log('📱 Initializing Android notification channels...');

    // Create announcement notification channel
    await PushNotifications.createChannel({
      id: 'announcements',
      name: 'Community Announcements',
      description: 'Important updates and announcements from ECG Pulsepoints',
      importance: 5, // IMPORTANCE_HIGH - shows on top, makes noise
      sound: 'announcement_sound.mp3', // Custom sound (optional)
      vibration: true,
      visibility: 1, // VISIBILITY_PUBLIC
      lights: true,
      lightColor: '#387AFF' // Blue light
    });

    console.log('✅ Announcement channel created');

    // Create high-priority announcement channel (for urgent announcements)
    await PushNotifications.createChannel({
      id: 'announcements_urgent',
      name: 'Urgent Announcements',
      description: 'Time-sensitive and critical announcements',
      importance: 5,
      sound: 'urgent_announcement.mp3',
      vibration: true,
      visibility: 1,
      lights: true,
      lightColor: '#EF4444' // Red light
    });

    console.log('✅ Urgent announcement channel created');

    // List all channels (for debugging)
    const channels = await PushNotifications.listChannels();
    console.log('📋 Active notification channels:', channels.channels);

  } catch (error) {
    console.error('❌ Error creating notification channels:', error);
  }
}

/**
 * Handle announcement notification click on Android
 * Routes user to Community tab and highlights the announcement
 */
export function setupAnnouncementNotificationHandlers(
  navigate: (path: string, options?: any) => void
): void {
  if (!Capacitor.isNativePlatform()) {
    console.log('⏭️ Not a native platform, skipping notification handlers');
    return;
  }

  // Handle notification click when app is in background or closed
  PushNotifications.addListener('pushNotificationActionPerformed', (notification) => {
    console.log('📱 Notification clicked:', notification);

    const data = notification.notification.data;

    // Check if it's an announcement notification
    if (data.type === 'community_announcement') {
      const announcementId = data.announcementId;
      const actionType = data.actionType;
      const targetId = data.targetId;

      console.log('📢 Announcement notification clicked:', {
        announcementId,
        actionType,
        targetId
      });

      // Route based on action type
      switch (actionType) {
        case 'premium-exam':
          navigate('/premium-exam');
          break;
        
        case 'event':
          navigate(targetId ? `/events/${targetId}` : '/events');
          break;
        
        case 'lesson':
          navigate('/ecg-master-hub', { 
            state: { selectedLesson: parseInt(targetId || '1') } 
          });
          break;
        
        case 'algorithm':
          navigate(targetId ? `/algorithm/${targetId}` : '/algorithm');
          break;
        
        case 'shop':
          navigate('/shop');
          break;
        
        case 'community':
        case 'none':
        default:
          // Navigate to community tab
          navigate('/community', { 
            state: { highlightAnnouncement: announcementId } 
          });
          break;
      }
    }
  });

  // Handle notification received while app is in foreground
  PushNotifications.addListener('pushNotificationReceived', (notification) => {
    console.log('📱 Notification received (foreground):', notification);

    const data = notification.data;

    if (data.type === 'community_announcement') {
      // Show in-app notification banner or toast
      console.log('📢 New announcement received:', data.announcementId);
      
      // You can trigger a toast or banner here
      // The announcement will automatically appear in the Community feed via real-time listener
    }
  });
}

/**
 * Request notification permissions for Android
 * More streamlined for Android (no manual permission prompt needed)
 */
export async function requestAnnouncementNotificationPermissions(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) {
    console.log('⏭️ Web platform, using FCM');
    return true; // Web FCM handled separately
  }

  try {
    console.log('📱 Requesting push notification permissions...');

    // Check current permission status
    const permStatus = await PushNotifications.checkPermissions();
    console.log('🔐 Current permission status:', permStatus.receive);

    if (permStatus.receive === 'granted') {
      console.log('✅ Permissions already granted');
      return true;
    }

    if (permStatus.receive === 'denied') {
      console.log('⚠️ Permissions denied, prompting user...');
      // On Android, this will show system permission dialog
      const result = await PushNotifications.requestPermissions();
      return result.receive === 'granted';
    }

    // Request permissions
    const result = await PushNotifications.requestPermissions();
    console.log('🔐 Permission result:', result.receive);

    if (result.receive === 'granted') {
      // Register with FCM
      await PushNotifications.register();
      console.log('✅ Registered for push notifications');
      return true;
    }

    return false;
  } catch (error) {
    console.error('❌ Error requesting permissions:', error);
    return false;
  }
}

/**
 * Save FCM token to Firestore for announcement notifications
 */
export async function saveAnnouncementNotificationToken(
  userId: string,
  token: string
): Promise<void> {
  try {
    const { db } = await import('@/firebase');
    const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');

    await setDoc(doc(db, 'fcmTokens', `${userId}_android`), {
      userId,
      token,
      platform: 'android',
      deviceType: 'mobile',
      updatedAt: serverTimestamp(),
      notificationTypes: ['announcements', 'reminders', 'lessons']
    }, { merge: true });

    console.log('✅ Announcement notification token saved');
  } catch (error) {
    console.error('❌ Error saving notification token:', error);
  }
}

/**
 * Setup complete announcement notification system for Android
 * Call this on app initialization
 */
export async function initializeAnnouncementNotifications(
  userId: string,
  navigate: (path: string, options?: any) => void
): Promise<void> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
    console.log('⏭️ Not Android, skipping initialization');
    return;
  }

  try {
    console.log('🚀 Initializing announcement notifications for Android...');

    // 1. Create notification channels
    await initializeAnnouncementChannels();

    // 2. Request permissions
    const granted = await requestAnnouncementNotificationPermissions();

    if (!granted) {
      console.log('⚠️ Notification permissions not granted');
      return;
    }

    // 3. Setup notification handlers
    setupAnnouncementNotificationHandlers(navigate);

    // 4. Listen for token registration
    PushNotifications.addListener('registration', async (token) => {
      console.log('📱 FCM Token received:', token.value);
      await saveAnnouncementNotificationToken(userId, token.value);
    });

    // 5. Handle registration errors
    PushNotifications.addListener('registrationError', (error) => {
      console.error('❌ FCM Registration error:', error);
    });

    console.log('✅ Announcement notifications initialized successfully');
  } catch (error) {
    console.error('❌ Error initializing announcement notifications:', error);
  }
}
