# Notification System Deployment Script (PowerShell)
# This script deploys all the notification system changes

Write-Host "`n🔔 ECGkid Notification System Deployment" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Check if we're in the right directory
if (-not (Test-Path "firebase.json")) {
    Write-Host "❌ Error: firebase.json not found. Please run this script from the project root." -ForegroundColor Red
    exit 1
}

# Step 1: Install Cloud Functions dependencies
Write-Host "📦 Step 1: Installing Cloud Functions dependencies..." -ForegroundColor Yellow
Set-Location functions
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Dependencies installed" -ForegroundColor Green
Write-Host ""

# Step 2: Build TypeScript
Write-Host "🔨 Step 2: Building TypeScript..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ TypeScript build failed" -ForegroundColor Red
    exit 1
}
Write-Host "✅ TypeScript built successfully" -ForegroundColor Green
Write-Host ""
Set-Location ..

# Step 3: Deploy Firestore Rules
Write-Host "🔐 Step 3: Deploying Firestore security rules..." -ForegroundColor Yellow
firebase deploy --only firestore:rules
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to deploy Firestore rules" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Firestore rules deployed" -ForegroundColor Green
Write-Host ""

# Step 4: Deploy Cloud Functions
Write-Host "☁️  Step 4: Deploying Cloud Functions..." -ForegroundColor Yellow
firebase deploy --only functions
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to deploy Cloud Functions" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Cloud Functions deployed" -ForegroundColor Green
Write-Host ""

# Step 5: Summary
Write-Host "🎉 Deployment Complete!" -ForegroundColor Green
Write-Host "=======================" -ForegroundColor Green
Write-Host ""
Write-Host "✅ Firestore rules updated (client-side creation blocked)" -ForegroundColor White
Write-Host "✅ Cloud Functions deployed:" -ForegroundColor White
Write-Host "   - createNotification (HTTPS callable)" -ForegroundColor White
Write-Host "   - sendDailyReminders (scheduled hourly)" -ForegroundColor White
Write-Host "   - cleanupOldNotifications (scheduled daily)" -ForegroundColor White
Write-Host ""
Write-Host "📋 Next Steps:" -ForegroundColor Cyan
Write-Host "1. Test notification creation from your app" -ForegroundColor White
Write-Host "2. Update NotificationSettings to verify Firestore sync" -ForegroundColor White
Write-Host "3. Monitor function logs: firebase functions:log" -ForegroundColor White
Write-Host "4. Check Firebase billing dashboard" -ForegroundColor White
Write-Host ""
Write-Host "📚 Documentation:" -ForegroundColor Cyan
Write-Host "   - NOTIFICATION_MIGRATION_GUIDE.md" -ForegroundColor White
Write-Host "   - functions/README.md" -ForegroundColor White
Write-Host ""
