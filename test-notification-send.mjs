/**
 * Test notification system by sending a real notification
 * Run: node test-notification-send.mjs YOUR_USER_ID
 */

import admin from 'firebase-admin';
import { readFileSync } from 'fs';

// Initialize Firebase Admin
const serviceAccount = JSON.parse(
  readFileSync('./service-account-key.json', 'utf8')
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// Get user ID from command line
const userId = process.argv[2];

if (!userId) {
  console.error('❌ Usage: node test-notification-send.mjs YOUR_USER_ID');
  console.log('\n💡 To get your user ID:');
  console.log('   1. Open Firebase Console → Authentication → Users');
  console.log('   2. Copy the User UID');
  console.log('   3. Run: node test-notification-send.mjs <USER_UID>\n');
  process.exit(1);
}

console.log('🧪 Testing notification system...');
console.log('📤 Sending notification to user:', userId);

// Create test notification
const notification = {
  userId: userId,
  type: 'system',
  title: '🧪 Test Notification from Terminal',
  body: 'This notification was sent directly from the terminal to verify the notification system is working!',
  timestamp: admin.firestore.Timestamp.now(),
  read: false,
  delivered: true,
  data: {
    source: 'terminal_test',
    testId: Date.now(),
    testDate: new Date().toISOString()
  }
};

try {
  // Add notification to Firestore
  const docRef = await db.collection('userNotifications').add(notification);
  
  console.log('✅ SUCCESS: Notification created!');
  console.log('📝 Notification ID:', docRef.id);
  console.log('👤 User ID:', userId);
  console.log('📱 Title:', notification.title);
  console.log('💬 Body:', notification.body);
  console.log('\n🎯 NEXT STEPS:');
  console.log('   1. Open your app (logged in as this user)');
  console.log('   2. Notification should appear immediately (within 1 second)');
  console.log('   3. Check notification bell icon for unread count');
  console.log('\n   If notification appears → ✅ System works perfectly!');
  console.log('   If not → Check notification permissions & FCM token\n');
  
  process.exit(0);
} catch (error) {
  console.error('❌ FAILED: Could not create notification');
  console.error('Error:', error.message);
  console.error('\n🔍 Possible causes:');
  console.error('   - Invalid user ID');
  console.error('   - Firestore rules blocking write');
  console.error('   - service-account-key.json missing or invalid');
  console.error('   - Network connection issue\n');
  process.exit(1);
}
