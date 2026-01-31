/**
 * Firebase Push Notification Testing Utility
 * 
 * Use this to test your enhanced push notification system
 * 
 * Prerequisites:
 * 1. Get your Server Key from Firebase Console:
 *    - Go to Firebase Console > Project Settings > Cloud Messaging
 *    - Copy the "Server key" (legacy)
 * 
 * 2. Get the FCM token from your app:
 *    - Open app in Android device/emulator
 *    - Check logs for "New FCM token: ..."
 * 
 * How to use:
 * 1. Replace SERVER_KEY with your Firebase Server Key
 * 2. Replace FCM_TOKEN with the device token
 * 3. Run: node send-test-notification.js
 */

const https = require('https');

// ⚠️ REPLACE THESE VALUES
const SERVER_KEY = 'YOUR_FIREBASE_SERVER_KEY_HERE';
const FCM_TOKEN = 'YOUR_DEVICE_FCM_TOKEN_HERE';

// Test notification payloads for different types
const testNotifications = {
  achievement: {
    to: FCM_TOKEN,
    notification: {
      title: '🏆 Achievement Unlocked!',
      body: 'You earned "ECG Master" badge! Great work!',
      sound: 'default',
      badge: '1'
    },
    data: {
      type: 'achievement',
      actionUrl: '/profile?tab=achievements',
      imageUrl: 'https://via.placeholder.com/400x200/4CAF50/FFFFFF?text=Achievement'
    },
    priority: 'high'
  },
  
  streak: {
    to: FCM_TOKEN,
    notification: {
      title: '🔥 7-Day Streak!',
      body: 'Amazing! You\'ve learned for 7 days straight. Keep it up!',
      sound: 'default',
      badge: '1'
    },
    data: {
      type: 'streak',
      actionUrl: '/dashboard?tab=progress',
      streakCount: '7'
    },
    priority: 'high'
  },
  
  reminder: {
    to: FCM_TOKEN,
    notification: {
      title: '📚 Time to Learn!',
      body: 'You haven\'t practiced today. Just 5 minutes can help!',
      sound: 'default',
      badge: '1'
    },
    data: {
      type: 'reminder',
      actionUrl: '/learn'
    },
    priority: 'normal'
  },
  
  lesson: {
    to: FCM_TOKEN,
    notification: {
      title: '✅ Lesson Complete!',
      body: 'Great job completing "Atrial Fibrillation"! Score: 95%',
      sound: 'default',
      badge: '1'
    },
    data: {
      type: 'lesson',
      actionUrl: '/learn',
      lessonId: 'atrial-fibrillation',
      score: '95'
    },
    priority: 'normal'
  },
  
  richMedia: {
    to: FCM_TOKEN,
    notification: {
      title: '🎉 New Content Available!',
      body: 'Check out the new ECG case studies with real patient data',
      sound: 'default',
      badge: '1',
      image: 'https://via.placeholder.com/600x400/2196F3/FFFFFF?text=New+ECG+Cases'
    },
    data: {
      type: 'lesson',
      actionUrl: '/learn/case-studies',
      imageUrl: 'https://via.placeholder.com/600x400/2196F3/FFFFFF?text=New+ECG+Cases'
    },
    priority: 'high'
  },
  
  dataOnly: {
    // No notification payload - will be handled by data payload
    to: FCM_TOKEN,
    data: {
      type: 'achievement',
      title: '💎 Silent Notification Test',
      body: 'This is a data-only notification (no sound/vibration by default)',
      actionUrl: '/profile',
      silent: 'true'
    },
    priority: 'normal'
  }
};

/**
 * Send FCM notification via HTTP request
 */
function sendNotification(notificationType = 'achievement') {
  const payload = testNotifications[notificationType];
  
  if (!payload) {
    console.error('❌ Unknown notification type:', notificationType);
    console.log('Available types:', Object.keys(testNotifications).join(', '));
    return;
  }
  
  if (SERVER_KEY === 'YOUR_FIREBASE_SERVER_KEY_HERE') {
    console.error('❌ Please set your Firebase Server Key first!');
    console.log('Get it from: Firebase Console > Project Settings > Cloud Messaging');
    return;
  }
  
  if (FCM_TOKEN === 'YOUR_DEVICE_FCM_TOKEN_HERE') {
    console.error('❌ Please set your device FCM token first!');
    console.log('Check Android logs for "New FCM token" when you launch the app');
    return;
  }
  
  const postData = JSON.stringify(payload);
  
  const options = {
    hostname: 'fcm.googleapis.com',
    port: 443,
    path: '/fcm/send',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `key=${SERVER_KEY}`,
      'Content-Length': Buffer.byteLength(postData)
    }
  };
  
  console.log(`📤 Sending ${notificationType} notification...`);
  
  const req = https.request(options, (res) => {
    let data = '';
    
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      const response = JSON.parse(data);
      if (response.success === 1) {
        console.log('✅ Notification sent successfully!');
        console.log('Message ID:', response.results[0].message_id);
      } else {
        console.error('❌ Failed to send notification');
        console.error('Error:', response.results[0].error);
      }
    });
  });
  
  req.on('error', (error) => {
    console.error('❌ Request failed:', error.message);
  });
  
  req.write(postData);
  req.end();
}

// Parse command line argument
const notificationType = process.argv[2] || 'achievement';

console.log('🔔 Firebase Push Notification Tester');
console.log('=====================================\n');
console.log('Available notification types:');
Object.keys(testNotifications).forEach(type => {
  console.log(`  - ${type}`);
});
console.log('\nUsage: node send-test-notification.js [type]\n');

sendNotification(notificationType);
