# 🚀 Build and Test Android Notification Fix

Write-Host "🔧 ECGKid PulsePoints - Android Notification Fix Build" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════`n" -ForegroundColor Cyan

# Step 1: Clean build
Write-Host "🧹 Step 1: Cleaning previous build..." -ForegroundColor Yellow
if (Test-Path "dist") {
    Remove-Item -Recurse -Force dist
    Write-Host "   ✅ Cleaned dist/" -ForegroundColor Green
}

# Step 2: Build React app
Write-Host "`n📦 Step 2: Building React app..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "   ❌ Build failed!" -ForegroundColor Red
    exit 1
}
Write-Host "   ✅ React app built successfully" -ForegroundColor Green

# Step 3: Sync Capacitor
Write-Host "`n🔄 Step 3: Syncing Capacitor..." -ForegroundColor Yellow
npx cap sync android
if ($LASTEXITCODE -ne 0) {
    Write-Host "   ❌ Capacitor sync failed!" -ForegroundColor Red
    exit 1
}
Write-Host "   ✅ Capacitor synced" -ForegroundColor Green

# Step 4: Copy updated Java files
Write-Host "`n📋 Step 4: Verifying Java files..." -ForegroundColor Yellow
$mainActivity = "android\app\src\main\java\com\ecgkid\pulsepoints\MainActivity.java"
$fcmService = "android\app\src\main\java\com\ecgkid\pulsepoints\MyFirebaseMessagingService.java"

if (Test-Path $mainActivity) {
    Write-Host "   ✅ MainActivity.java found" -ForegroundColor Green
} else {
    Write-Host "   ❌ MainActivity.java missing!" -ForegroundColor Red
}

if (Test-Path $fcmService) {
    Write-Host "   ✅ MyFirebaseMessagingService.java found" -ForegroundColor Green
} else {
    Write-Host "   ❌ MyFirebaseMessagingService.java missing!" -ForegroundColor Red
}

# Step 5: Open Android Studio
Write-Host "`n🎨 Step 5: Opening Android Studio..." -ForegroundColor Yellow
Write-Host "   Once Android Studio opens:" -ForegroundColor Cyan
Write-Host "   1. Wait for Gradle sync to complete" -ForegroundColor White
Write-Host "   2. Check Build Variants → debug or release" -ForegroundColor White
Write-Host "   3. Connect your Android device via USB" -ForegroundColor White
Write-Host "   4. Click Run (▶️) to install and test`n" -ForegroundColor White

npx cap open android

# Step 6: Test instructions
Write-Host "`n🧪 Step 6: Testing Instructions" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════`n" -ForegroundColor Cyan

Write-Host "📱 After app installs on device:" -ForegroundColor White
Write-Host "   1. Open terminal and run: adb logcat | findstr /i `"ECGKid FCMService MainActivity`"" -ForegroundColor Gray
Write-Host "   2. Send test notification using: node test-android-notifications.cjs" -ForegroundColor Gray
Write-Host "   3. Check notification appears with image (if testing image scenario)" -ForegroundColor Gray
Write-Host "   4. TAP the notification" -ForegroundColor Gray
Write-Host "   5. Verify app navigates to correct screen (doesn't go blank)" -ForegroundColor Gray

Write-Host "`n📊 Expected Logs (if working correctly):" -ForegroundColor White
Write-Host "   MainActivity: 📱 ✅ Notification clicked! Target: /reels?id=123" -ForegroundColor Gray
Write-Host "   MainActivity: ✅ Navigation script executed" -ForegroundColor Gray
Write-Host "   WebView Console: 🚀 Android notification navigation to: /reels?id=123" -ForegroundColor Gray
Write-Host "   React: 🔔 Push notification tapped" -ForegroundColor Gray
Write-Host "   React: 🎯 Navigating to notification target: /reels?id=123" -ForegroundColor Gray

Write-Host "`n📋 Test Scenarios:" -ForegroundColor White
Write-Host "   ✓ Notification without image → tap → navigate" -ForegroundColor Gray
Write-Host "   ✓ Notification WITH image → tap → navigate (CRITICAL FIX)" -ForegroundColor Gray
Write-Host "   ✓ App closed → notification → tap → opens app + navigate" -ForegroundColor Gray
Write-Host "   ✓ App background → notification → tap → brings to front + navigate" -ForegroundColor Gray
Write-Host "   ✓ App foreground → notification arrives → toast shown" -ForegroundColor Gray

Write-Host "`n🐛 If Issues Occur:" -ForegroundColor Yellow
Write-Host "   1. Check logs for 'Intent too large' errors → Fixed in MyFirebaseMessagingService" -ForegroundColor Gray
Write-Host "   2. Check for 'WebView is null' → Fixed in MainActivity with retry logic" -ForegroundColor Gray
Write-Host "   3. Check for React Router errors → Fixed in App.tsx DeepLinkHandler" -ForegroundColor Gray
Write-Host "   4. Ensure actionUrl is in notification data payload" -ForegroundColor Gray

Write-Host "`n✅ Build script complete!" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════`n" -ForegroundColor Cyan

Write-Host "📖 Read ANDROID_NOTIFICATION_FIX.md for full details`n" -ForegroundColor Cyan
