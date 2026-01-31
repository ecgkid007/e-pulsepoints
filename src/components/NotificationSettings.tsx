/**
 * 🔔 Notification Settings Component
 * 
 * UI for users to manage push notification preferences
 * GUARDED: Safe against null user state, empty lists, failed API calls
 * 
 * @version 2.1.0 - Added crash prevention guards
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/use-toast';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { Bell, BellOff, Moon, Trophy, BookOpen, Flame, Gift, Crown, Heart, Megaphone, AlertTriangle } from 'lucide-react';
import { auth } from '@/firebase';

export function NotificationSettings() {
  // GUARD: Check if user is authenticated first
  const isAuthenticated = auth.currentUser !== null;
  
  const { preferences, updatePreferences, isLoading, stats, sendNotification } = usePushNotifications();
  
  const [localPrefs, setLocalPrefs] = useState(preferences);
  const [isSaving, setIsSaving] = useState(false);
  const [testSent, setTestSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (preferences) {
      setLocalPrefs(preferences);
      setError(null); // Clear error if preferences loaded
    }
  }, [preferences]);

  // GUARD: User not authenticated
  if (!isAuthenticated) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            Authentication Required
          </CardTitle>
          <CardDescription>Please sign in to manage notification settings.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            You need to be logged in to configure push notifications.
          </p>
        </CardContent>
      </Card>
    );
  }

  // GUARD: Loading state
  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notification Settings
          </CardTitle>
          <CardDescription>Loading preferences...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // GUARD: Failed to load preferences
  if (!localPrefs || !preferences) {
    return (
      <Card className="w-full border-orange-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-700">
            <AlertTriangle className="h-5 w-5" />
            Could Not Load Settings
          </CardTitle>
          <CardDescription>Failed to load notification preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            We couldn't load your notification settings. This might be due to a connection issue or permissions problem.
          </p>
          <Button 
            onClick={() => window.location.reload()}
            variant="outline"
            className="w-full"
          >
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const handleToggle = (key: keyof typeof localPrefs) => {
    try {
      setLocalPrefs(prev => prev ? { ...prev, [key]: !prev[key] } : null);
      setError(null);
    } catch (err) {
      console.error('❌ Toggle error:', err);
      setError('Failed to update setting');
    }
  };

  const handleTimeChange = (key: 'quietHoursStart' | 'quietHoursEnd', value: string) => {
    try {
      setLocalPrefs(prev => prev ? { ...prev, [key]: value } : null);
      setError(null);
    } catch (err) {
      console.error('❌ Time change error:', err);
      setError('Failed to update time');
    }
  };

  const handleSave = async () => {
    if (!localPrefs) {
      setError('No preferences to save');
      return;
    }

    setIsSaving(true);
    setError(null);
    
    try {
      await updatePreferences(localPrefs);
      toast({
        title: "✅ Settings Saved",
        description: "Your notification preferences have been updated.",
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('❌ Failed to save preferences:', error);
      
      setError(errorMessage);
      
      toast({
        title: "❌ Error",
        description: "Failed to save notification settings. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestNotification = async () => {
    if (!auth.currentUser) {
      toast({
        title: "⚠️ Not Signed In",
        description: "You must be signed in to send test notifications.",
        variant: "destructive"
      });
      return;
    }

    try {
      setError(null);
      
      const success = await sendNotification({
        userId: auth.currentUser.uid,
        type: 'system',
        title: '🔔 Test Notification',
        body: 'This is a test notification from ECGKid PulsePoints!',
        priority: 'high'
      } as any);

      if (success) {
        setTestSent(true);
        toast({
          title: "📬 Test Sent",
          description: "Check your device for the test notification!",
        });
        setTimeout(() => setTestSent(false), 5000);
      } else {
        toast({
          title: "⚠️ Failed",
          description: "Could not send test notification. Check your connection.",
          variant: "destructive"
        });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('❌ Test notification error:', error);
      
      setError(errorMessage);
      
      toast({
        title: "❌ Error",
        description: "Failed to send test notification. Please try again.",
        variant: "destructive"
      });
    }
  };

  const hasChanges = JSON.stringify(preferences) !== JSON.stringify(localPrefs);

  // GUARD: Safely get stats with defaults
  const safeStats = stats || { daily: 0, total: 0, unread: 0 };

  return (
    <div className="space-y-6">
      {/* Error Banner */}
      {error && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-orange-900">Error</p>
                <p className="text-sm text-orange-700">{error}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setError(null)}
                className="text-orange-600 hover:text-orange-800"
              >
                Dismiss
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Settings Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {localPrefs.enabled ? (
              <Bell className="h-5 w-5 text-blue-500" />
            ) : (
              <BellOff className="h-5 w-5 text-gray-400" />
            )}
            Push Notifications
          </CardTitle>
          <CardDescription>
            Manage how and when you receive notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Master Toggle */}
          <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
            <div className="space-y-1">
              <Label htmlFor="master-toggle" className="text-base font-semibold">
                Enable Notifications
              </Label>
              <p className="text-sm text-muted-foreground">
                Turn all notifications on or off
              </p>
            </div>
            <Switch
              id="master-toggle"
              checked={localPrefs.enabled}
              onCheckedChange={() => handleToggle('enabled')}
            />
          </div>

          {/* Notification Types */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Notification Types
            </h3>

            {/* Achievement Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Trophy className="h-5 w-5 text-yellow-500" />
                <div>
                  <Label htmlFor="achievements" className="font-medium">
                    Achievements
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Badge unlocks and milestones
                  </p>
                </div>
              </div>
              <Switch
                id="achievements"
                checked={localPrefs.achievements}
                onCheckedChange={() => handleToggle('achievements')}
                disabled={!localPrefs.enabled}
              />
            </div>

            {/* Lesson Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BookOpen className="h-5 w-5 text-blue-500" />
                <div>
                  <Label htmlFor="lessons" className="font-medium">
                    Lessons
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Lesson completions and new content
                  </p>
                </div>
              </div>
              <Switch
                id="lessons"
                checked={localPrefs.lessons}
                onCheckedChange={() => handleToggle('lessons')}
                disabled={!localPrefs.enabled}
              />
            </div>

            {/* Reminder Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="h-5 w-5 text-purple-500" />
                <div>
                  <Label htmlFor="reminders" className="font-medium">
                    Daily Reminders
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Practice reminders at 6 PM
                  </p>
                </div>
              </div>
              <Switch
                id="reminders"
                checked={localPrefs.reminders}
                onCheckedChange={() => handleToggle('reminders')}
                disabled={!localPrefs.enabled}
              />
            </div>

            {/* Streak Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Flame className="h-5 w-5 text-orange-500" />
                <div>
                  <Label htmlFor="streaks" className="font-medium">
                    Streaks
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Streak milestones and warnings
                  </p>
                </div>
              </div>
              <Switch
                id="streaks"
                checked={localPrefs.streaks}
                onCheckedChange={() => handleToggle('streaks')}
                disabled={!localPrefs.enabled}
              />
            </div>

            {/* Reward Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Gift className="h-5 w-5 text-green-500" />
                <div>
                  <Label htmlFor="rewards" className="font-medium">
                    Rewards
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    XP, gems, and hearts earned
                  </p>
                </div>
              </div>
              <Switch
                id="rewards"
                checked={localPrefs.rewards}
                onCheckedChange={() => handleToggle('rewards')}
                disabled={!localPrefs.enabled}
              />
            </div>

            {/* Leaderboard Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Crown className="h-5 w-5 text-amber-500" />
                <div>
                  <Label htmlFor="leaderboard" className="font-medium">
                    Leaderboard
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Rank changes and competition updates
                  </p>
                </div>
              </div>
              <Switch
                id="leaderboard"
                checked={localPrefs.leaderboard}
                onCheckedChange={() => handleToggle('leaderboard')}
                disabled={!localPrefs.enabled}
              />
            </div>

            {/* Hearts Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Heart className="h-5 w-5 text-red-500" />
                <div>
                  <Label htmlFor="hearts" className="font-medium">
                    Hearts
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Hearts refilled notifications
                  </p>
                </div>
              </div>
              <Switch
                id="hearts"
                checked={localPrefs.hearts}
                onCheckedChange={() => handleToggle('hearts')}
                disabled={!localPrefs.enabled}
              />
            </div>

            {/* System Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Megaphone className="h-5 w-5 text-indigo-500" />
                <div>
                  <Label htmlFor="system" className="font-medium">
                    System Updates
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    App updates and announcements
                  </p>
                </div>
              </div>
              <Switch
                id="system"
                checked={localPrefs.system}
                onCheckedChange={() => handleToggle('system')}
                disabled={!localPrefs.enabled}
              />
            </div>
          </div>

          {/* Quiet Hours */}
          <div className="space-y-4 pt-4 border-t">
            <div className="flex items-center gap-2">
              <Moon className="h-5 w-5 text-indigo-500" />
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Quiet Hours
              </h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Notifications will be queued during these hours
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="quiet-start">Start Time</Label>
                <Input
                  id="quiet-start"
                  type="time"
                  value={localPrefs.quietHoursStart || '22:00'}
                  onChange={(e) => handleTimeChange('quietHoursStart', e.target.value)}
                  disabled={!localPrefs.enabled}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quiet-end">End Time</Label>
                <Input
                  id="quiet-end"
                  type="time"
                  value={localPrefs.quietHoursEnd || '08:00'}
                  onChange={(e) => handleTimeChange('quietHoursEnd', e.target.value)}
                  disabled={!localPrefs.enabled}
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleSave}
              disabled={!hasChanges || isSaving}
              className="flex-1"
            >
              {isSaving ? 'Saving...' : 'Save Settings'}
            </Button>
            <Button
              onClick={handleTestNotification}
              variant="outline"
              disabled={!localPrefs.enabled || testSent}
            >
              {testSent ? '✓ Sent' : 'Test'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Statistics Card - GUARDED against null stats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Notification Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-500">{safeStats.daily ?? 0}</div>
              <div className="text-sm text-muted-foreground">Today</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-500">{safeStats.total ?? 0}</div>
              <div className="text-sm text-muted-foreground">Total</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-500">{safeStats.unread ?? 0}</div>
              <div className="text-sm text-muted-foreground">Unread</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
