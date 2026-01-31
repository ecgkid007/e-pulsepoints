// Firebase messaging service worker for background notifications
// Version 2.0.0 - Clean push notification system

// Import Firebase libraries (v9.15.0)
importScripts('https://www.gstatic.com/firebasejs/9.15.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.15.0/firebase-messaging-compat.js');

console.log('🚀 ECGKid PulsePoints Service Worker Started (v2.0.0)');

// Initialize Firebase in the service worker
const firebaseConfig = {
  apiKey: "AIzaSyDA_jAATsA4_W98bkoACjaWDNI3Lupyb4I",
  authDomain: "ecgkid-pulsepoint.firebaseapp.com",
  projectId: "ecgkid-pulsepoint",
  storageBucket: "ecgkid-pulsepoint.firebasestorage.app",
  messagingSenderId: "951967187678",
  appId: "1:951967187678:web:2982df3b09e6a64845f84f"
};

firebase.initializeApp(firebaseConfig);

// Retrieve an instance of Firebase Messaging
const messaging = firebase.messaging();

// Notification icon mapping by type
const NOTIFICATION_ICONS = {
  achievement: { icon: '🏆', color: '#F59E0B', image: '/images/notifications/algorithm-hero.png' },
  lesson: { icon: '📚', color: '#3B82F6', image: '/images/notifications/algorithm-hero.png' },
  reminder: { icon: '⏰', color: '#8B5CF6', image: '/images/notifications/daily-tasks-gems.png' },
  streak: { icon: '🔥', color: '#EF4444', image: '/images/notifications/events-celebration.png' },
  reward: { icon: '🎁', color: '#10B981', image: '/images/notifications/daily-tasks-gems.png' },
  system: { icon: '📢', color: '#6366F1', image: '/images/notifications/events-celebration.png' },
  leaderboard: { icon: '👑', color: '#FBBF24', image: '/images/notifications/events-celebration.png' },
  hearts: { icon: '❤️', color: '#EC4899', image: '/images/notifications/events-celebration.png' },
  default: { icon: '🔔', color: '#3B82F6', image: '/images/notifications/algorithm-hero.png' }
};

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('📬 Background notification received:', payload);

  const { notification, data } = payload;
  const notificationType = data?.type || 'default';
  const iconData = NOTIFICATION_ICONS[notificationType] || NOTIFICATION_ICONS.default;
  
  // Build notification options
  const notificationTitle = notification?.title || data?.title || 'ECGKid Notification';
  const notificationOptions = {
    body: notification?.body || data?.body || '',
    icon: '/notification-assets/notification-icon.png',
    badge: '/notification-assets/notification-badge.png',
    image: notification?.image || data?.imageUrl || iconData.image,
    tag: notificationType,
    requireInteraction: data?.priority === 'high',
    vibrate: [200, 100, 200],
    data: {
      url: data?.actionUrl || '/',
      notificationId: data?.notificationId,
      type: notificationType,
      timestamp: Date.now()
    },
    actions: []
  };

  // Add action buttons based on type
  if (notificationType === 'achievement') {
    notificationOptions.actions.push({
      action: 'view',
      title: '🏆 View Achievement'
    });
  } else if (notificationType === 'lesson') {
    notificationOptions.actions.push({
      action: 'continue',
      title: '📚 Continue Learning'
    });
  } else if (notificationType === 'reminder') {
    notificationOptions.actions.push({
      action: 'practice',
      title: '✓ Practice Now'
    });
  } else if (notificationType === 'streak') {
    notificationOptions.actions.push({
      action: 'maintain',
      title: '🔥 Keep Streak'
    });
  } else if (notificationType === 'hearts') {
    notificationOptions.actions.push({
      action: 'play',
      title: '❤️ Use Hearts'
    });
  }

  // Always add dismiss action
  notificationOptions.actions.push({
    action: 'dismiss',
    title: 'Dismiss'
  });

  // Show the notification
  return self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('👆 Notification clicked:', event.action);

  event.notification.close();

  const data = event.notification.data;
  let targetUrl = data.url || '/';

  // Handle action button clicks
  if (event.action === 'view' || event.action === 'continue' || event.action === 'practice' || event.action === 'maintain' || event.action === 'play') {
    // Navigate to specific URL based on notification type
    if (data.type === 'achievement') {
      targetUrl = '/achievements';
    } else if (data.type === 'lesson') {
      targetUrl = '/learn';
    } else if (data.type === 'reminder') {
      targetUrl = '/learn';
    } else if (data.type === 'streak') {
      targetUrl = '/profile';
    } else if (data.type === 'hearts') {
      targetUrl = '/learn';
    } else if (data.type === 'leaderboard') {
      targetUrl = '/leaderboard';
    }
  } else if (event.action === 'dismiss') {
    // Just close, don't navigate
    return;
  }

  // Open the app
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Check if app is already open
      for (const client of clientList) {
        if (client.url.includes(targetUrl) && 'focus' in client) {
          return client.focus();
        }
      }

      // Open new window if app not open
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});

console.log('✅ Service Worker fully initialized');
