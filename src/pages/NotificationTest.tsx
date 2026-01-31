import React, { useState, useEffect } from 'react';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bell, Trophy, BookOpen, Flame, Gift, Heart, Calendar, Users, AlertCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import QuickNotificationTest from '@/components/QuickNotificationTest';
import { toast } from '@/components/ui/use-toast';
import { Capacitor } from '@capacitor/core';

/**
 * NotificationTest - Comprehensive test page for all notification types
 * Tests custom Heart Mascot images, type-specific sounds, and action URLs
 */
const NotificationTest: React.FC = () => {
  const { user } = useAuth();
  const {
    isInitialized,
    sendAchievementNotification,
    sendLessonNotification,
    sendStreakNotification,
    sendRewardNotification,
    sendNotification
  } = usePushNotifications();

  const [hasPermission, setHasPermission] = useState(false);

  // Check notification permission and user status on mount
  useEffect(() => {
    console.log('🔐 User authentication status:', user ? `Signed in as ${user.uid}` : 'NOT SIGNED IN');
    if ('Notification' in window) {
      setHasPermission(Notification.permission === 'granted');
    }
  }, [user]);

  const requestPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      setHasPermission(permission === 'granted');
    }
  };

  const [loading, setLoading] = useState<string | null>(null);
  const [results, setResults] = useState<Array<{ type: string; success: boolean; message: string }>>([]);

  const addResult = (type: string, success: boolean, message: string) => {
    setResults(prev => [{ type, success, message, timestamp: Date.now() } as any, ...prev.slice(0, 9)]);
  };

  const testNotification = async (type: string, title: string, body: string, testFn: () => Promise<boolean>) => {
    setLoading(type);
    try {
      console.log(`🧪 Testing ${type} notification...`);
      
      // On web without push permission, use toast as fallback
      if (!Capacitor.isNativePlatform() && !isInitialized) {
        toast({
          title: `[TEST] ${title}`,
          description: body,
          duration: 5000,
        });
        addResult(type, true, 'Shown as toast (web fallback)');
        console.log(`✅ ${type} notification shown as toast`);
        return;
      }
      
      const success = await testFn();
      const message = success ? 'Sent successfully!' : 'Failed to send (check console for details)';
      addResult(type, success, message);
      if (!success) {
        console.error(`❌ ${type} notification failed`);
      }
    } catch (error) {
      console.error(`❌ ${type} notification error:`, error);
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      addResult(type, false, `Error: ${errorMsg}`);
    } finally {
      setLoading(null);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="max-w-md border-2 border-yellow-300 bg-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800">
              <AlertCircle className="w-5 h-5 text-yellow-500" />
              Sign In Required
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-yellow-700 font-medium">
              ⚠️ You must be signed in to test push notifications.
            </p>
            <p className="text-yellow-600 text-sm">
              Push notifications are sent via Cloud Functions which require authentication for security.
            </p>
            <Button 
              onClick={() => window.location.href = '/'} 
              className="w-full bg-yellow-500 hover:bg-yellow-600"
            >
              Go to Home & Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <Card className="border-2 border-purple-200 bg-white/90 backdrop-blur">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-3xl font-bold flex items-center gap-3">
                  <Bell className="w-8 h-8 text-purple-500" />
                  Notification Test Center
                </CardTitle>
                <CardDescription className="mt-2 text-base">
                  Test all notification types with custom Heart Mascot images and sounds
                </CardDescription>
              </div>
              <div className="flex flex-col gap-2">
                <Badge variant={isInitialized ? "default" : "secondary"} className="text-sm">
                  {isInitialized ? '✓ Initialized' : '⏳ Loading...'}
                </Badge>
                <Badge variant={hasPermission ? "default" : "destructive"} className="text-sm">
                  {hasPermission ? '✓ Permitted' : '✗ No Permission'}
                </Badge>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Web Fallback Info */}
        {!Capacitor.isNativePlatform() && !isInitialized && (
          <Card className="border-blue-300 bg-blue-50">
            <CardHeader>
              <CardTitle className="text-blue-800 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Web Testing Mode
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-blue-700">
                <strong>ℹ️ Testing on web browser:</strong> Notifications will appear as toast messages instead of system notifications.
              </p>
              <p className="text-blue-600 text-sm">
                For full push notification testing with FCM, Android/iOS, and Cloud Functions, test on a mobile device using <code className="bg-blue-100 px-1 rounded">npm run android:dev</code>
              </p>
            </CardContent>
          </Card>
        )}

        {/* Permission Request */}
        {!hasPermission && Capacitor.isNativePlatform() && (
          <Card className="border-yellow-300 bg-yellow-50">
            <CardHeader>
              <CardTitle className="text-yellow-800">Enable Notifications</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-yellow-700 mb-4">
                Grant notification permission to test push notifications with custom Heart Mascot branding.
              </p>
              <Button onClick={requestPermission} className="bg-yellow-500 hover:bg-yellow-600">
                <Bell className="w-4 h-4 mr-2" />
                Grant Permission
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Notification Type Tests */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Achievement Notification */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-yellow-600">
                <Trophy className="w-5 h-5" />
                Achievement
              </CardTitle>
              <CardDescription>
                Image: <code className="text-xs bg-gray-100 px-1 rounded">algorithm-hero.png</code><br />
                Sound: <code className="text-xs bg-gray-100 px-1 rounded">achievement.mp3</code><br />
                Action: <code className="text-xs bg-gray-100 px-1 rounded">/progress</code>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => testNotification(
                  'achievement',
                  '🏆 Achievement Unlocked!',
                  'You completed 10 lessons! Keep up the great work!',
                  () => sendAchievementNotification(
                    '🏆 Achievement Unlocked!',
                    'You completed 10 lessons! Keep up the great work!'
                  )
                )}
                disabled={loading === 'achievement'}
                className="w-full bg-yellow-500 hover:bg-yellow-600"
              >
                {loading === 'achievement' ? '⏳ Sending...' : 'Test Achievement'}
              </Button>
            </CardContent>
          </Card>

          {/* Lesson Notification */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-600">
                <BookOpen className="w-5 h-5" />
                Lesson Completion
              </CardTitle>
              <CardDescription>
                Image: <code className="text-xs bg-gray-100 px-1 rounded">algorithm-hero.png</code><br />
                Sound: <code className="text-xs bg-gray-100 px-1 rounded">success.mp3</code><br />
                Action: <code className="text-xs bg-gray-100 px-1 rounded">/learn</code>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => testNotification(
                  'lesson',
                  '🎉 Lesson Completed!',
                  'You earned 200 XP from Lesson 42. Keep it up!',
                  () => sendLessonNotification(42, 200)
                )}
                disabled={loading === 'lesson'}
                className="w-full bg-blue-500 hover:bg-blue-600"
              >
                {loading === 'lesson' ? '⏳ Sending...' : 'Test Lesson'}
              </Button>
            </CardContent>
          </Card>

          {/* Streak Notification */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600">
                <Flame className="w-5 h-5" />
                Streak Milestone
              </CardTitle>
              <CardDescription>
                Image: <code className="text-xs bg-gray-100 px-1 rounded">events-celebration.png</code><br />
                Sound: <code className="text-xs bg-gray-100 px-1 rounded">reward.mp3</code><br />
                Action: <code className="text-xs bg-gray-100 px-1 rounded">/progress</code>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => testNotification(
                  'streak',
                  '🔥 7-Day Streak!',
                  "Amazing! You've maintained your streak for 7 days. Don't break it now!",
                  () => sendStreakNotification(7)
                )}
                disabled={loading === 'streak'}
                className="w-full bg-red-500 hover:bg-red-600"
              >
                {loading === 'streak' ? '⏳ Sending...' : 'Test Streak'}
              </Button>
            </CardContent>
          </Card>

          {/* Reward Notification */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-purple-600">
                <Gift className="w-5 h-5" />
                Reward (Gems)
              </CardTitle>
              <CardDescription>
                Image: <code className="text-xs bg-gray-100 px-1 rounded">daily-tasks-gems.png</code><br />
                Sound: <code className="text-xs bg-gray-100 px-1 rounded">notification.mp3</code><br />
                Action: <code className="text-xs bg-gray-100 px-1 rounded">/shop</code>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => testNotification(
                  'reward',
                  '💎 Reward Earned!',
                  'You earned 50 Gems!',
                  () => sendRewardNotification('gems', 50)
                )}
                disabled={loading === 'reward'}
                className="w-full bg-purple-500 hover:bg-purple-600"
              >
                {loading === 'reward' ? '⏳ Sending...' : 'Test Reward'}
              </Button>
            </CardContent>
          </Card>

          {/* Hearts Notification */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-pink-600">
                <Heart className="w-5 h-5" />
                Hearts Refilled
              </CardTitle>
              <CardDescription>
                Image: <code className="text-xs bg-gray-100 px-1 rounded">events-celebration.png</code><br />
                Sound: <code className="text-xs bg-gray-100 px-1 rounded">unlock.mp3</code><br />
                Action: <code className="text-xs bg-gray-100 px-1 rounded">/learn</code>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => testNotification(
                  'hearts',
                  '❤️ Hearts Refilled!',
                  'Your hearts are full again. Time to learn!',
                  () => sendNotification({
                    userId: user.uid,
                    type: 'hearts',
                    title: '❤️ Hearts Refilled!',
                    body: 'Your hearts are full again. Time to learn!',
                    data: {
                      imageUrl: '/images/notifications/events-celebration.png',
                      actionUrl: '/learn'
                    },
                    priority: 'normal'
                  })
                )}
                disabled={loading === 'hearts'}
                className="w-full bg-pink-500 hover:bg-pink-600"
              >
                {loading === 'hearts' ? '⏳ Sending...' : 'Test Hearts'}
              </Button>
            </CardContent>
          </Card>

          {/* Reminder Notification */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-indigo-600">
                <Calendar className="w-5 h-5" />
                Daily Reminder
              </CardTitle>
              <CardDescription>
                Image: <code className="text-xs bg-gray-100 px-1 rounded">daily-tasks-gems.png</code><br />
                Sound: <code className="text-xs bg-gray-100 px-1 rounded">notification.mp3</code><br />
                Action: <code className="text-xs bg-gray-100 px-1 rounded">/daily-tasks</code>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => testNotification(
                  'reminder',
                  '⏰ Daily Learning Time!',
                  'Complete your daily tasks and maintain your streak!',
                  () => sendNotification({
                    userId: user.uid,
                    type: 'reminder',
                    title: '⏰ Daily Learning Time!',
                    body: 'Complete your daily tasks and maintain your streak!',
                    data: {
                      imageUrl: '/images/notifications/daily-tasks-gems.png',
                      actionUrl: '/daily-tasks'
                    },
                    priority: 'normal'
                  })
                )}
                disabled={loading === 'reminder'}
                className="w-full bg-indigo-500 hover:bg-indigo-600"
              >
                {loading === 'reminder' ? '⏳ Sending...' : 'Test Reminder'}
              </Button>
            </CardContent>
          </Card>

          {/* Leaderboard Notification */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-600">
                <Users className="w-5 h-5" />
                Leaderboard Update
              </CardTitle>
              <CardDescription>
                Image: <code className="text-xs bg-gray-100 px-1 rounded">events-celebration.png</code><br />
                Sound: <code className="text-xs bg-gray-100 px-1 rounded">notification.mp3</code><br />
                Action: <code className="text-xs bg-gray-100 px-1 rounded">/leaderboard</code>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => testNotification(
                  'leaderboard',
                  '🏅 Leaderboard Update!',
                  "You've moved up to rank #5! Keep climbing!",
                  () => sendNotification({
                    userId: user.uid,
                    type: 'leaderboard',
                    title: '🏅 Leaderboard Update!',
                    body: "You've moved up to rank #5! Keep climbing!",
                    data: {
                      imageUrl: '/images/notifications/events-celebration.png',
                      actionUrl: '/leaderboard'
                    },
                    priority: 'normal'
                  })
                )}
                disabled={loading === 'leaderboard'}
                className="w-full bg-green-500 hover:bg-green-600"
              >
                {loading === 'leaderboard' ? '⏳ Sending...' : 'Test Leaderboard'}
              </Button>
            </CardContent>
          </Card>

          {/* System Notification */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-gray-600">
                <AlertCircle className="w-5 h-5" />
                System Message
              </CardTitle>
              <CardDescription>
                Image: <code className="text-xs bg-gray-100 px-1 rounded">algorithm-hero.png</code><br />
                Sound: <code className="text-xs bg-gray-100 px-1 rounded">notification.mp3</code><br />
                Action: <code className="text-xs bg-gray-100 px-1 rounded">/settings</code>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => testNotification(
                  'system',
                  'ℹ️ System Update',
                  'New features available! Check them out.',
                  () => sendNotification({
                    userId: user.uid,
                    type: 'system',
                    title: 'ℹ️ System Update',
                    body: 'New features available! Check them out.',
                    data: {
                      imageUrl: '/images/notifications/algorithm-hero.png',
                      actionUrl: '/settings'
                    },
                    priority: 'normal'
                  })
                )}
                disabled={loading === 'system'}
                className="w-full bg-gray-500 hover:bg-gray-600"
              >
                {loading === 'system' ? '⏳ Sending...' : 'Test System'}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Results Log */}
        {results.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                📋 Test Results Log
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {results.map((result, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg border ${
                      result.success
                        ? 'bg-green-50 border-green-200'
                        : 'bg-red-50 border-red-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium capitalize">{result.type}</span>
                      <Badge variant={result.success ? 'default' : 'destructive'}>
                        {result.success ? '✓ Success' : '✗ Failed'}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{result.message}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Android Test Component */}
        <QuickNotificationTest />

        {/* Instructions */}
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-800">Testing Instructions</CardTitle>
          </CardHeader>
          <CardContent className="text-blue-700 space-y-2">
            <p>✅ Each notification includes custom Heart Mascot images</p>
            <p>✅ Type-specific sounds play automatically (achievement, success, reward, unlock, etc.)</p>
            <p>✅ Click notifications to navigate to action URLs (/learn, /progress, /shop, etc.)</p>
            <p>✅ Check browser notification center to verify images display correctly</p>
            <p>✅ Listen for different sounds when testing each type</p>
            <p>⚠️ Make sure browser notifications are enabled and sound is not muted</p>
            <p className="font-bold mt-4">📱 Android Testing:</p>
            <p>• Use "Notification Test" card above for quick testing</p>
            <p>• Or run in console: <code className="bg-blue-100 px-2 py-0.5 rounded">window.testAndroidNotifications()</code></p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default NotificationTest;
