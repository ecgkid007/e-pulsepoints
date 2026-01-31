# 🧪 Test Enhanced Push Notifications
# This script helps you test the server-side notification system

Write-Host "🔔 Enhanced Push Notification Testing" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "📋 Prerequisites:" -ForegroundColor Yellow
Write-Host "  1. Deploy Cloud Function: .\deploy-enhanced-notifications.ps1" -ForegroundColor White
Write-Host "  2. Get your FCM token from Android app logs" -ForegroundColor White
Write-Host "  3. Get your Firebase Server Key from Firebase Console" -ForegroundColor White
Write-Host ""

Write-Host "📱 Testing Methods:" -ForegroundColor Yellow
Write-Host ""

Write-Host "Method 1: Firebase Console (Easiest)" -ForegroundColor Green
Write-Host "  1. Go to Firebase Console > Cloud Messaging" -ForegroundColor White
Write-Host "  2. Click 'Send test message'" -ForegroundColor White
Write-Host "  3. Enter your FCM token" -ForegroundColor White
Write-Host "  4. Add custom data fields:" -ForegroundColor White
Write-Host "     - type: achievement" -ForegroundColor Gray
Write-Host "     - actionUrl: /profile?tab=achievements" -ForegroundColor Gray
Write-Host "     - imageUrl: https://via.placeholder.com/400" -ForegroundColor Gray
Write-Host "  5. Send notification" -ForegroundColor White
Write-Host ""

Write-Host "Method 2: Node.js Script (Recommended)" -ForegroundColor Green
Write-Host "  1. Edit send-test-notification.js" -ForegroundColor White
Write-Host "  2. Set SERVER_KEY and FCM_TOKEN" -ForegroundColor White
Write-Host "  3. Run: node send-test-notification.js [type]" -ForegroundColor White
Write-Host "  4. Available types:" -ForegroundColor White
Write-Host "     - achievement" -ForegroundColor Gray
Write-Host "     - streak" -ForegroundColor Gray
Write-Host "     - reminder" -ForegroundColor Gray
Write-Host "     - lesson" -ForegroundColor Gray
Write-Host "     - richMedia" -ForegroundColor Gray
Write-Host "     - dataOnly" -ForegroundColor Gray
Write-Host ""

Write-Host "Method 3: From Your App (Production)" -ForegroundColor Green
Write-Host "  Your app automatically uses the Cloud Function" -ForegroundColor White
Write-Host "  when calling createNotification():" -ForegroundColor White
Write-Host ""
Write-Host "  import { createNotification } from '@/services/notificationService';" -ForegroundColor Gray
Write-Host "" -ForegroundColor Gray
Write-Host "  await createNotification({" -ForegroundColor Gray
Write-Host "    userId: currentUser.uid," -ForegroundColor Gray
Write-Host "    title: '🏆 Achievement Unlocked!'," -ForegroundColor Gray
Write-Host "    body: 'You earned ECG Master badge!'," -ForegroundColor Gray
Write-Host "    type: 'achievement'," -ForegroundColor Gray
Write-Host "    priority: 'high'," -ForegroundColor Gray
Write-Host "    actionUrl: '/profile?tab=achievements'," -ForegroundColor Gray
Write-Host "    imageUrl: 'https://your-cdn.com/badge.jpg'" -ForegroundColor Gray
Write-Host "  });" -ForegroundColor Gray
Write-Host ""

Write-Host "🔍 Debugging:" -ForegroundColor Yellow
Write-Host "  View Cloud Function logs:" -ForegroundColor White
Write-Host "    firebase functions:log" -ForegroundColor Gray
Write-Host ""
Write-Host "  Check Android logs for FCM token:" -ForegroundColor White
Write-Host "    adb logcat | Select-String 'FCMService'" -ForegroundColor Gray
Write-Host ""

Write-Host "📊 What to Verify:" -ForegroundColor Yellow
Write-Host "  ✅ Notification appears on Android device" -ForegroundColor White
Write-Host "  ✅ Custom icon shows (ECG heartbeat)" -ForegroundColor White
Write-Host "  ✅ Image displays in notification (if provided)" -ForegroundColor White
Write-Host "  ✅ Clicking opens correct section of app" -ForegroundColor White
Write-Host "  ✅ Different types use different channels" -ForegroundColor White
Write-Host "  ✅ High priority notifications show immediately" -ForegroundColor White
Write-Host ""

$continue = Read-Host "Would you like to open send-test-notification.js for editing? (y/n)"
if ($continue -eq 'y' -or $continue -eq 'Y') {
    code send-test-notification.js
}
