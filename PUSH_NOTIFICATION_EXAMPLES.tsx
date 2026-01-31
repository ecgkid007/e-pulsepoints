/**
 * 🔔 Push Notification Integration Example
 * 
 * This file shows how to integrate the new push notification system
 * into various parts of your ECGKid PulsePoints app.
 * 
 * Copy and adapt these examples to your existing components.
 */

import React, { useEffect } from 'react';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { useGameState } from '@/hooks/useGameState';

// ==================== EXAMPLE 1: Initialize in App Root ====================

export function AppWithNotifications({ children }) {
  const { isInitialized, fcmToken } = usePushNotifications();

  useEffect(() => {
    if (isInitialized) {
      console.log('✅ Push notifications initialized');
      console.log('🔑 FCM Token:', fcmToken);
    }
  }, [isInitialized, fcmToken]);

  return <>{children}</>;
}

// ==================== EXAMPLE 2: Lesson Completion ====================

export function LessonCompleteHandler() {
  const { sendLessonNotification } = usePushNotifications();
  const { addXP } = useGameState();

  const handleLessonComplete = async (lessonNumber: number) => {
    const xpEarned = 200;
    
    // Add XP to user
    await addXP(xpEarned);
    
    // Send notification
    await sendLessonNotification(lessonNumber, xpEarned);
  };

  return (
    <button onClick={() => handleLessonComplete(1)}>
      Complete Lesson 1
    </button>
  );
}

// ==================== EXAMPLE 3: Achievement Unlock ====================

export function AchievementUnlockHandler() {
  const { sendAchievementNotification } = usePushNotifications();

  const handleBadgeUnlock = async (badgeName: string) => {
    await sendAchievementNotification(
      `🏆 New Badge Unlocked!`,
      `Congratulations! You earned the "${badgeName}" badge!`,
      { badgeName, timestamp: Date.now() }
    );
  };

  return (
    <button onClick={() => handleBadgeUnlock('ECG Master')}>
      Unlock Badge
    </button>
  );
}

// ==================== EXAMPLE 4: Streak Milestone ====================

export function StreakMilestoneHandler() {
  const { sendStreakNotification } = usePushNotifications();
  const { gameState } = useGameState();

  useEffect(() => {
    const checkStreakMilestone = async () => {
      const streak = gameState.user?.streakDays || 0;
      
      // Send notification on milestone days
      if (streak > 0 && (streak % 7 === 0 || streak === 1 || streak === 3)) {
        await sendStreakNotification(streak);
      }
    };

    checkStreakMilestone();
  }, [gameState.user?.streakDays]);

  return null;
}

// ==================== EXAMPLE 5: Hearts Refill ====================

export function HeartsRefillHandler() {
  const { sendHeartsRefilledNotification } = usePushNotifications();

  const handleHeartsRefill = async () => {
    // Logic to refill hearts
    // ...

    // Notify user
    await sendHeartsRefilledNotification();
  };

  return (
    <button onClick={handleHeartsRefill}>
      Refill Hearts
    </button>
  );
}

// ==================== EXAMPLE 6: Leaderboard Rank Change ====================

export function LeaderboardRankHandler() {
  const { sendLeaderboardNotification } = usePushNotifications();

  const handleRankChange = async (newRank: number, previousRank: number) => {
    // Only notify if rank changed significantly (e.g., 5+ positions)
    if (Math.abs(newRank - previousRank) >= 5) {
      await sendLeaderboardNotification(newRank, previousRank);
    }
  };

  return (
    <button onClick={() => handleRankChange(15, 25)}>
      Simulate Rank Change
    </button>
  );
}

// ==================== EXAMPLE 7: Reward Earned ====================

export function RewardEarnedHandler() {
  const { sendRewardNotification } = usePushNotifications();

  const handleXPEarned = async (amount: number) => {
    await sendRewardNotification('xp', amount);
  };

  const handleGemsEarned = async (amount: number) => {
    await sendRewardNotification('gems', amount);
  };

  const handleHeartsEarned = async (amount: number) => {
    await sendRewardNotification('hearts', amount);
  };

  return (
    <div>
      <button onClick={() => handleXPEarned(100)}>
        Earn 100 XP
      </button>
      <button onClick={() => handleGemsEarned(50)}>
        Earn 50 Gems
      </button>
      <button onClick={() => handleHeartsEarned(5)}>
        Earn 5 Hearts
      </button>
    </div>
  );
}

// ==================== EXAMPLE 8: Custom Notification ====================

export function CustomNotificationHandler() {
  const { sendNotification } = usePushNotifications();
  const { gameState } = useGameState();

  const sendCustomNotification = async () => {
    await sendNotification({
      userId: gameState.user?.id || '',
      type: 'system',
      title: '🎉 Special Event!',
      body: 'A new ECG challenge is now available!',
      data: {
        eventId: 'challenge-123',
        startTime: Date.now()
      },
      priority: 'high',
      imageUrl: 'https://example.com/event-banner.png',
      actionUrl: '/events/challenge-123'
    });
  };

  return (
    <button onClick={sendCustomNotification}>
      Send Custom Notification
    </button>
  );
}

// ==================== EXAMPLE 9: Settings Integration ====================

import { NotificationSettings } from '@/components/NotificationSettings';

export function SettingsPage() {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Notification Settings</h1>
      <NotificationSettings />
    </div>
  );
}

// ==================== EXAMPLE 10: Show Statistics ====================

export function NotificationStats() {
  const { stats, refreshStats } = usePushNotifications();

  return (
    <div className="p-4 bg-gray-100 rounded-lg">
      <h3 className="text-lg font-semibold mb-2">Notifications</h3>
      <div className="grid grid-cols-3 gap-2">
        <div>
          <div className="text-2xl font-bold">{stats.daily}</div>
          <div className="text-sm text-gray-600">Today</div>
        </div>
        <div>
          <div className="text-2xl font-bold">{stats.total}</div>
          <div className="text-sm text-gray-600">Total</div>
        </div>
        <div>
          <div className="text-2xl font-bold">{stats.unread}</div>
          <div className="text-sm text-gray-600">Unread</div>
        </div>
      </div>
      <button 
        onClick={refreshStats}
        className="mt-2 text-sm text-blue-500"
      >
        Refresh
      </button>
    </div>
  );
}

// ==================== EXAMPLE 11: Profile Integration ====================

export function ProfileWithNotifications() {
  const { preferences, updatePreferences } = usePushNotifications();

  const toggleNotifications = async () => {
    if (preferences) {
      await updatePreferences({
        enabled: !preferences.enabled
      });
    }
  };

  return (
    <div className="profile-section">
      <h3>Notification Preferences</h3>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={preferences?.enabled}
          onChange={toggleNotifications}
        />
        Enable Push Notifications
      </label>
    </div>
  );
}

// ==================== EXAMPLE 12: Integration in useGameState ====================

/**
 * Add to your existing useGameState.ts hook:
 */
export function useGameStateWithNotifications() {
  const { sendStreakNotification, sendRewardNotification } = usePushNotifications();

  // In your addXP function:
  const addXP = async (amount: number) => {
    // ... existing XP logic
    
    // Send notification for significant XP gains
    if (amount >= 100) {
      await sendRewardNotification('xp', amount);
    }
  };

  // In your updateStreak function:
  const updateStreak = async () => {
    // ... existing streak logic
    
    const newStreak = gameState.user?.streakDays || 0;
    
    // Send notification on milestones
    if (newStreak % 7 === 0) {
      await sendStreakNotification(newStreak);
    }
  };

  return { addXP, updateStreak, /* ... other functions */ };
}

// ==================== EXAMPLE 13: Quiet Hours Check ====================

export function QuietHoursExample() {
  const { preferences } = usePushNotifications();

  const isCurrentlyQuietHours = () => {
    if (!preferences?.quietHoursStart || !preferences?.quietHoursEnd) {
      return false;
    }

    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const start = preferences.quietHoursStart;
    const end = preferences.quietHoursEnd;

    // Handle overnight quiet hours
    if (start > end) {
      return currentTime >= start || currentTime <= end;
    }

    return currentTime >= start && currentTime <= end;
  };

  return (
    <div>
      {isCurrentlyQuietHours() ? (
        <span className="text-gray-500">🌙 Quiet hours active</span>
      ) : (
        <span className="text-green-500">🔔 Notifications active</span>
      )}
    </div>
  );
}

// ==================== EXAMPLE 14: Process Queued Notifications ====================

export function ProcessQueueButton() {
  const { processQueue } = usePushNotifications();

  return (
    <button 
      onClick={processQueue}
      className="btn btn-secondary"
    >
      Send Queued Notifications
    </button>
  );
}

// ==================== USAGE IN MAIN APP ====================

/**
 * Add to your main App.tsx or index.tsx:
 */
import { usePushNotifications } from '@/hooks/usePushNotifications';

export default function App() {
  const { isInitialized } = usePushNotifications();

  useEffect(() => {
    // Initialize notifications on app start
    console.log('Push notifications ready:', isInitialized);
  }, [isInitialized]);

  return (
    <div className="app">
      {/* Your app components */}
      <StreakMilestoneHandler />
    </div>
  );
}
