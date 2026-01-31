/**
 * Android Notification Test Utility
 * 
 * Comprehensive testing for push notifications on Android devices
 * Run in browser console: window.testAndroidNotifications()
 */

import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { LocalNotifications } from '@capacitor/local-notifications';
import { pushNotificationService } from '@/services/pushNotificationService';
import { auth } from '@/firebase';
import { toast } from '@/components/ui/use-toast';

interface TestResult {
  test: string;
  status: 'pass' | 'fail' | 'warning';
  message: string;
  details?: any;
}

class AndroidNotificationTester {
  private results: TestResult[] = [];

  /**
   * Run all notification tests
   */
  async runAllTests(): Promise<void> {
    console.log('🧪 Starting Android Notification Tests...\n');
    this.results = [];

    try {
      await this.testPlatform();
      await this.testPermissions();
      await this.testFCMToken();
      await this.testLocalNotification();
      await this.testPushNotificationService();
      await this.testFirebaseConnection();
      
      this.printResults();
    } catch (error) {
      console.error('❌ Test suite failed:', error);
    }
  }

  /**
   * Test 1: Platform Detection
   */
  private async testPlatform(): Promise<void> {
    console.log('📱 Test 1: Platform Detection');
    
    const platform = Capacitor.getPlatform();
    const isNative = Capacitor.isNativePlatform();
    
    if (platform === 'android' && isNative) {
      this.addResult('Platform Detection', 'pass', `Running on Android`, { platform, isNative });
    } else if (platform === 'web') {
      this.addResult('Platform Detection', 'warning', `Running on web - some tests will be skipped`, { platform });
    } else {
      this.addResult('Platform Detection', 'warning', `Running on ${platform}`, { platform, isNative });
    }
  }

  /**
   * Test 2: Push Notification Permissions
   */
  private async testPermissions(): Promise<void> {
    console.log('🔐 Test 2: Push Notification Permissions');

    if (!Capacitor.isNativePlatform()) {
      this.addResult('Push Permissions', 'warning', 'Skipped - web platform');
      return;
    }

    try {
      const permStatus = await PushNotifications.checkPermissions();
      
      if (permStatus.receive === 'granted') {
        this.addResult('Push Permissions', 'pass', 'Push notifications authorized', permStatus);
      } else if (permStatus.receive === 'denied') {
        this.addResult('Push Permissions', 'fail', 'Push notifications denied - enable in Android settings', permStatus);
      } else {
        // Try to request permission
        const requested = await PushNotifications.requestPermissions();
        if (requested.receive === 'granted') {
          this.addResult('Push Permissions', 'pass', 'Permission granted after request', requested);
        } else {
          this.addResult('Push Permissions', 'fail', 'Permission request denied', requested);
        }
      }
    } catch (error) {
      this.addResult('Push Permissions', 'fail', 'Error checking permissions', error);
    }
  }

  /**
   * Test 3: FCM Token Registration
   */
  private async testFCMToken(): Promise<void> {
    console.log('🔑 Test 3: FCM Token Registration');

    if (!Capacitor.isNativePlatform()) {
      this.addResult('FCM Token', 'warning', 'Skipped - web platform');
      return;
    }

    try {
      // Try to register
      await PushNotifications.register();
      
      // Wait for token (with timeout)
      const token = await this.waitForToken(5000);
      
      if (token) {
        this.addResult('FCM Token', 'pass', `Token received: ${token.substring(0, 30)}...`, { tokenLength: token.length });
      } else {
        this.addResult('FCM Token', 'fail', 'No FCM token received within 5 seconds');
      }
    } catch (error) {
      this.addResult('FCM Token', 'fail', 'Failed to register for push notifications', error);
    }
  }

  /**
   * Wait for FCM token with timeout
   */
  private async waitForToken(timeout: number): Promise<string | null> {
    return new Promise(async (resolve) => {
      let resolved = false;

      const listener = await PushNotifications.addListener('registration', (token) => {
        if (!resolved) {
          resolved = true;
          resolve(token.value);
        }
      });

      setTimeout(async () => {
        if (!resolved) {
          resolved = true;
          await listener.remove();
          resolve(null);
        }
      }, timeout);
    });
  }

  /**
   * Test 4: Local Notification
   */
  private async testLocalNotification(): Promise<void> {
    console.log('📣 Test 4: Local Notification');

    try {
      const permStatus = await LocalNotifications.checkPermissions();
      
      if (permStatus.display !== 'granted') {
        const requested = await LocalNotifications.requestPermissions();
        if (requested.display !== 'granted') {
          this.addResult('Local Notifications', 'fail', 'Local notification permission denied');
          return;
        }
      }

      // Schedule a test local notification
      await LocalNotifications.schedule({
        notifications: [
          {
            id: 99999,
            title: '🧪 Test Notification',
            body: 'If you see this, local notifications work!',
            schedule: { at: new Date(Date.now() + 2000) }, // 2 seconds from now
            sound: 'default',
            smallIcon: 'ic_stat_icon_config_sample'
          }
        ]
      });

      this.addResult('Local Notifications', 'pass', 'Local notification scheduled - check in 2 seconds');

      // Toast notification
      toast({
        title: '✅ Local Notification Test',
        description: 'Check your notification tray in 2 seconds',
        duration: 3000
      });
    } catch (error) {
      this.addResult('Local Notifications', 'fail', 'Failed to schedule local notification', error);
    }
  }

  /**
   * Test 5: Push Notification Service
   */
  private async testPushNotificationService(): Promise<void> {
    console.log('🔔 Test 5: Push Notification Service');

    try {
      // Check if user is authenticated
      if (!auth.currentUser) {
        this.addResult('Push Service', 'fail', 'User not authenticated - sign in first');
        return;
      }

      // Try to initialize the service
      const initialized = await pushNotificationService.initialize();
      
      if (initialized) {
        this.addResult('Push Service', 'pass', 'Push notification service initialized successfully');
      } else {
        this.addResult('Push Service', 'warning', 'Service initialized but may have warnings - check console');
      }
    } catch (error) {
      this.addResult('Push Service', 'fail', 'Failed to initialize push service', error);
    }
  }

  /**
   * Test 6: Firebase Connection
   */
  private async testFirebaseConnection(): Promise<void> {
    console.log('🔥 Test 6: Firebase Connection');

    try {
      if (!auth.currentUser) {
        this.addResult('Firebase Connection', 'fail', 'User not authenticated');
        return;
      }

      // Try to send a test notification via Cloud Function
      const testPayload = {
        userId: auth.currentUser.uid,
        type: 'system' as const,
        title: '🧪 Test Notification',
        body: 'This is a test notification from the Android test suite',
        priority: 'high' as const
      };

      const sent = await pushNotificationService.sendNotification(testPayload);
      
      if (sent) {
        this.addResult('Firebase Connection', 'pass', 'Test notification sent successfully via Cloud Function');
        toast({
          title: '✅ Notification Sent',
          description: 'Check your device for the test notification',
          duration: 5000
        });
      } else {
        this.addResult('Firebase Connection', 'warning', 'Notification blocked by rate limiting or preferences');
      }
    } catch (error: any) {
      this.addResult('Firebase Connection', 'fail', `Cloud Function error: ${error.message}`, error);
    }
  }

  /**
   * Add test result
   */
  private addResult(test: string, status: 'pass' | 'fail' | 'warning', message: string, details?: any): void {
    this.results.push({ test, status, message, details });
    
    const icon = status === 'pass' ? '✅' : status === 'fail' ? '❌' : '⚠️';
    console.log(`${icon} ${test}: ${message}`);
    
    if (details) {
      console.log('   Details:', details);
    }
  }

  /**
   * Print summary of all results
   */
  private printResults(): void {
    console.log('\n' + '='.repeat(60));
    console.log('📊 TEST RESULTS SUMMARY');
    console.log('='.repeat(60));

    const passed = this.results.filter(r => r.status === 'pass').length;
    const failed = this.results.filter(r => r.status === 'fail').length;
    const warnings = this.results.filter(r => r.status === 'warning').length;
    const total = this.results.length;

    console.log(`\n✅ Passed: ${passed}/${total}`);
    console.log(`❌ Failed: ${failed}/${total}`);
    console.log(`⚠️  Warnings: ${warnings}/${total}`);

    if (failed > 0) {
      console.log('\n🔴 FAILED TESTS:');
      this.results.filter(r => r.status === 'fail').forEach(r => {
        console.log(`   ❌ ${r.test}: ${r.message}`);
      });
    }

    if (warnings > 0) {
      console.log('\n🟡 WARNINGS:');
      this.results.filter(r => r.status === 'warning').forEach(r => {
        console.log(`   ⚠️  ${r.test}: ${r.message}`);
      });
    }

    console.log('\n' + '='.repeat(60));
    
    if (failed === 0) {
      console.log('🎉 ALL CRITICAL TESTS PASSED!');
      console.log('Your Android notifications are properly configured.');
    } else {
      console.log('⚠️  SOME TESTS FAILED');
      console.log('Please fix the issues above before deploying to Android.');
    }
    
    console.log('='.repeat(60) + '\n');
  }

  /**
   * Get test results
   */
  getResults(): TestResult[] {
    return this.results;
  }
}

// Export singleton instance
export const androidNotificationTester = new AndroidNotificationTester();

// Make globally available for console testing
if (typeof window !== 'undefined') {
  (window as any).testAndroidNotifications = () => androidNotificationTester.runAllTests();
  console.log('💡 Run notification tests: window.testAndroidNotifications()');
}
