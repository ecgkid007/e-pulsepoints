/**
 * 🔔 Simple Local Notification Service
 * 
 * Client-side notification system for heart restoration reminders
 * Uses Capacitor Local Notifications for mobile
 * 
 * @version 1.0.0
 */

import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { toast } from '@/components/ui/use-toast';

interface HeartNotificationConfig {
  title: string;
  body: string;
  scheduledTime: Date;
  badge?: number;
}

class SimpleNotificationService {
  private isInitialized = false;
  private hasPermission = false;

  /**
   * Initialize notification service
   */
  async initialize(): Promise<boolean> {
    if (this.isInitialized) {
      return this.hasPermission;
    }

    try {
      if (Capacitor.isNativePlatform()) {
        // Request permission for local notifications
        const permission = await LocalNotifications.requestPermissions();
        this.hasPermission = permission.display === 'granted';

        if (this.hasPermission) {
          console.log('✅ Local notification permission granted');
          
          // Setup notification listeners
          this.setupListeners();
        } else {
          console.warn('⚠️ Local notification permission denied');
        }
      } else {
        // Web: Use browser Notification API
        if ('Notification' in window) {
          const permission = await Notification.requestPermission();
          this.hasPermission = permission === 'granted';
          
          if (this.hasPermission) {
            console.log('✅ Web notification permission granted');
          }
        }
      }

      this.isInitialized = true;
      return this.hasPermission;

    } catch (error) {
      console.error('❌ Failed to initialize notifications:', error);
      this.isInitialized = true;
      return false;
    }
  }

  /**
   * Setup notification listeners (mobile)
   */
  private setupListeners(): void {
    if (!Capacitor.isNativePlatform()) return;

    // When notification is tapped
    LocalNotifications.addListener('localNotificationActionPerformed', (notification) => {
      console.log('📱 Notification tapped:', notification);
      
      // Show toast when user taps notification
      toast({
        title: "❤️ Hearts Restored!",
        description: "All 5 hearts are ready. Continue your learning journey!",
        duration: 5000
      });
    });
  }

  /**
   * Schedule heart restoration notification
   * @param hoursFromNow - Hours until hearts restore (default 24)
   */
  async scheduleHeartRestoration(hoursFromNow: number = 24): Promise<boolean> {
    try {
      await this.initialize();

      if (!this.hasPermission) {
        console.warn('⚠️ No notification permission');
        return false;
      }

      const scheduledTime = new Date();
      scheduledTime.setHours(scheduledTime.getHours() + hoursFromNow);

      const config: HeartNotificationConfig = {
        title: '❤️ Hearts Restored!',
        body: 'All 5 hearts are back! Continue your ECG learning journey.',
        scheduledTime,
        badge: 5
      };

      if (Capacitor.isNativePlatform()) {
        await this.scheduleMobileNotification(config);
      } else {
        await this.scheduleWebNotification(config);
      }

      console.log(`✅ Heart restoration notification scheduled for ${scheduledTime.toLocaleString()}`);
      return true;

    } catch (error) {
      console.error('❌ Failed to schedule heart notification:', error);
      return false;
    }
  }

  /**
   * Schedule notification on mobile
   */
  private async scheduleMobileNotification(config: HeartNotificationConfig): Promise<void> {
    try {
      // Cancel any existing heart notifications
      await LocalNotifications.cancel({ notifications: [{ id: 1 }] });

      // Schedule new notification
      await LocalNotifications.schedule({
        notifications: [
          {
            title: config.title,
            body: config.body,
            id: 1,
            schedule: { at: config.scheduledTime },
            sound: 'default',
            actionTypeId: 'HEART_RESTORE',
            extra: {
              type: 'hearts_restored',
              hearts: 5
            },
            smallIcon: 'ic_stat_icon_config_sample',
            largeIcon: 'res://drawable/dr_pulse_mascot',
            iconColor: '#EF4444'
          }
        ]
      });

      console.log('✅ Mobile notification scheduled');

    } catch (error) {
      console.error('❌ Failed to schedule mobile notification:', error);
      throw error;
    }
  }

  /**
   * Schedule notification on web (using setTimeout)
   */
  private async scheduleWebNotification(config: HeartNotificationConfig): Promise<void> {
    const delay = config.scheduledTime.getTime() - Date.now();

    if (delay <= 0) {
      console.warn('⚠️ Scheduled time is in the past');
      return;
    }

    setTimeout(() => {
      if (this.hasPermission && 'Notification' in window) {
        new Notification(config.title, {
          body: config.body,
          icon: '/images/dr-pulse-mascot.png',
          badge: '/images/heart-icon.png',
          tag: 'heart-restore',
          requireInteraction: true
        });
      }
    }, delay);

    console.log('✅ Web notification scheduled');
  }

  /**
   * Send immediate heart restoration notification
   */
  async sendHeartRestoredNow(): Promise<void> {
    try {
      await this.initialize();

      if (!this.hasPermission) {
        // Fallback to toast if no permission
        toast({
          title: "❤️ Hearts Restored!",
          description: "All 5 hearts are back! Continue learning.",
          duration: 5000
        });
        return;
      }

      if (Capacitor.isNativePlatform()) {
        await LocalNotifications.schedule({
          notifications: [
            {
              title: '❤️ Hearts Restored!',
              body: 'All 5 hearts are back! Continue your ECG learning journey.',
              id: Date.now(),
              schedule: { at: new Date(Date.now() + 1000) }, // 1 second from now
              sound: 'default',
              smallIcon: 'ic_stat_icon_config_sample',
              largeIcon: 'res://drawable/dr_pulse_mascot',
              iconColor: '#EF4444'
            }
          ]
        });
      } else if ('Notification' in window) {
        new Notification('❤️ Hearts Restored!', {
          body: 'All 5 hearts are back! Continue your ECG learning journey.',
          icon: '/images/dr-pulse-mascot.png',
          badge: '/images/heart-icon.png',
          tag: 'heart-restore-now',
          requireInteraction: false
        });
      }

      console.log('✅ Immediate heart notification sent');

    } catch (error) {
      console.error('❌ Failed to send immediate notification:', error);
    }
  }

  /**
   * Cancel all heart notifications
   */
  async cancelAllHeartNotifications(): Promise<void> {
    try {
      if (Capacitor.isNativePlatform()) {
        await LocalNotifications.cancel({ notifications: [{ id: 1 }] });
        console.log('✅ Heart notifications cancelled');
      }
    } catch (error) {
      console.error('❌ Failed to cancel notifications:', error);
    }
  }

  /**
   * Check if service has permission
   */
  hasNotificationPermission(): boolean {
    return this.hasPermission;
  }

  /**
   * Schedule daily reminder notification at 8 PM
   * Rotates between: lesson, algorithm, event, daily task
   */
  async scheduleDailyReminder(): Promise<boolean> {
    try {
      await this.initialize();

      if (!this.hasPermission) {
        console.warn('⚠️ No notification permission for daily reminder');
        return false;
      }

      // Determine which reminder to show (rotate daily)
      const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
      const reminderType = dayOfYear % 4; // Rotate through 4 types

      const reminders = [
        {
          title: '📚 Lesson Time!',
          body: "Don't miss today's ECG lesson! Keep your streak alive.",
          icon: '📚'
        },
        {
          title: '🧠 Algorithm Challenge',
          body: 'Master a new ECG algorithm today. Your brain will thank you!',
          icon: '🧠'
        },
        {
          title: '🎯 Join Today\'s Event',
          body: 'Special event happening now! Join and earn bonus rewards.',
          icon: '🎯'
        },
        {
          title: '✅ Daily Task Reminder',
          body: 'Complete your daily tasks before midnight. You got this!',
          icon: '✅'
        }
      ];

      const reminder = reminders[reminderType];

      // Calculate time until 8 PM today (or tomorrow if past 8 PM)
      const now = new Date();
      const scheduledTime = new Date();
      scheduledTime.setHours(20, 0, 0, 0); // 8 PM

      if (now.getTime() >= scheduledTime.getTime()) {
        // If already past 8 PM today, schedule for tomorrow
        scheduledTime.setDate(scheduledTime.getDate() + 1);
      }

      if (Capacitor.isNativePlatform()) {
        // Cancel existing daily reminder
        await LocalNotifications.cancel({ notifications: [{ id: 2 }] });

        // Schedule new daily reminder
        await LocalNotifications.schedule({
          notifications: [
            {
              title: reminder.title,
              body: reminder.body,
              id: 2,
              schedule: {
                at: scheduledTime,
                every: 'day'
              },
              sound: 'default',
              actionTypeId: 'DAILY_REMINDER',
              extra: {
                type: 'daily_reminder',
                reminderType: reminderType
              },
              smallIcon: 'ic_stat_icon_config_sample',
              largeIcon: 'res://drawable/dr_pulse_mascot',
              iconColor: '#3B82F6'
            }
          ]
        });

        console.log(`✅ Daily reminder scheduled for 8 PM (Type: ${reminder.title})`);
      } else {
        // Web: Schedule recurring notification
        const scheduleWebReminder = () => {
          const delay = scheduledTime.getTime() - Date.now();
          
          if (delay > 0) {
            setTimeout(() => {
              if (this.hasPermission && 'Notification' in window) {
                new Notification(reminder.title, {
                  body: reminder.body,
                  icon: '/images/dr-pulse-mascot.png',
                  badge: '/images/heart-icon.png',
                  tag: 'daily-reminder',
                  requireInteraction: false
                });
              }
              
              // Reschedule for next day
              scheduledTime.setDate(scheduledTime.getDate() + 1);
              scheduleWebReminder();
            }, delay);
          }
        };

        scheduleWebReminder();
        console.log(`✅ Daily web reminder scheduled for 8 PM`);
      }

      return true;

    } catch (error) {
      console.error('❌ Failed to schedule daily reminder:', error);
      return false;
    }
  }

  /**
   * Cancel daily reminders
   */
  async cancelDailyReminder(): Promise<void> {
    try {
      if (Capacitor.isNativePlatform()) {
        await LocalNotifications.cancel({ notifications: [{ id: 2 }] });
        console.log('✅ Daily reminder cancelled');
      }
    } catch (error) {
      console.error('❌ Failed to cancel daily reminder:', error);
    }
  }
}

// Export singleton instance
export const simpleNotificationService = new SimpleNotificationService();
