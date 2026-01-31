# Deploy Onboarding Notification System
# Run this script to deploy the new Cloud Functions

Write-Host "`n🔔 Deploying Onboarding Notification System" -ForegroundColor Cyan
Write-Host "===========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Build functions
Write-Host "🔨 Step 1: Building Cloud Functions..." -ForegroundColor Yellow
Set-Location functions
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed" -ForegroundColor Red
    Set-Location ..
    exit 1
}
Write-Host "✅ Build successful" -ForegroundColor Green
Write-Host ""
Set-Location ..

# Step 2: Deploy functions
Write-Host "☁️  Step 2: Deploying to Firebase..." -ForegroundColor Yellow
firebase deploy --only functions:scheduleOnboardingNotifications,functions:sendScheduledOnboardingNotifications,functions:testOnboardingNotifications
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Deployment failed" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Functions deployed" -ForegroundColor Green
Write-Host ""

# Step 3: Verify deployment
Write-Host "✅ Step 3: Verifying deployment..." -ForegroundColor Yellow
firebase functions:list
Write-Host ""

# Summary
Write-Host "🎉 Deployment Complete!" -ForegroundColor Green
Write-Host "=======================" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Deployed Functions:" -ForegroundColor White
Write-Host "  ✅ scheduleOnboardingNotifications (auth trigger)" -ForegroundColor White
Write-Host "  ✅ sendScheduledOnboardingNotifications (every 15 min)" -ForegroundColor White
Write-Host "  ✅ testOnboardingNotifications (HTTP callable)" -ForegroundColor White
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "  1. Create notification images in public/images/notifications/" -ForegroundColor Yellow
Write-Host "  2. Test with new user signup or call testOnboardingNotifications()" -ForegroundColor Yellow
Write-Host "  3. Monitor Firebase Console > Functions > Logs" -ForegroundColor Yellow
Write-Host ""
Write-Host "Full guide: ONBOARDING_NOTIFICATIONS_GUIDE.md" -ForegroundColor Cyan
