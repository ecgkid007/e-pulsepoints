# 🚀 AdMob Quick Setup Script
# Run this to install AdMob plugin and update configurations

Write-Host "🎯 ECGKid PulsePoints - AdMob Integration Setup" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check if npm is available
Write-Host "Step 1: Checking npm installation..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version
    Write-Host "✅ npm version $npmVersion found" -ForegroundColor Green
} catch {
    Write-Host "❌ npm not found. Please install Node.js first." -ForegroundColor Red
    exit 1
}

# Step 2: Install AdMob Capacitor plugin
Write-Host ""
Write-Host "Step 2: Installing @capacitor-community/admob plugin..." -ForegroundColor Yellow
npm install @capacitor-community/admob

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ AdMob plugin installed successfully" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to install AdMob plugin" -ForegroundColor Red
    exit 1
}

# Step 3: Sync with Android
Write-Host ""
Write-Host "Step 3: Syncing with Android project..." -ForegroundColor Yellow
npx cap sync android

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Android sync completed" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to sync Android" -ForegroundColor Red
    exit 1
}

# Step 4: Display next steps
Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "✅ AdMob Plugin Installation Complete!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📋 NEXT STEPS:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Create AdMob Account:" -ForegroundColor White
Write-Host "   https://admob.google.com" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Register Your App:" -ForegroundColor White
Write-Host "   - App ID: com.ecgkid.pulsepoints" -ForegroundColor Gray
Write-Host "   - Platform: Android" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Create Ad Units:" -ForegroundColor White
Write-Host "   - Reel Interstitial Ad" -ForegroundColor Gray
Write-Host "   - Algorithm Interstitial Ad" -ForegroundColor Gray
Write-Host "   - Community Interstitial Ad" -ForegroundColor Gray
Write-Host "   - Reel Rewarded Video Ad" -ForegroundColor Gray
Write-Host "   - Heart Rewarded Video Ad" -ForegroundColor Gray
Write-Host "   - Banner Ads (Reels + Community)" -ForegroundColor Gray
Write-Host ""
Write-Host "4. Update Files with Your Ad Unit IDs:" -ForegroundColor White
Write-Host "   File: src/services/admob.service.ts" -ForegroundColor Gray
Write-Host "   Replace 'ca-app-pub-3940256099942544/...' with your real IDs" -ForegroundColor Gray
Write-Host ""
Write-Host "5. Update AndroidManifest.xml:" -ForegroundColor White
Write-Host "   File: android/app/src/main/AndroidManifest.xml" -ForegroundColor Gray
Write-Host "   Add AdMob App ID meta-data tag (see ADMOB_INTEGRATION_GUIDE.md)" -ForegroundColor Gray
Write-Host ""
Write-Host "6. Update capacitor.config.ts:" -ForegroundColor White
Write-Host "   Add AdMob plugin configuration (see ADMOB_INTEGRATION_GUIDE.md)" -ForegroundColor Gray
Write-Host ""
Write-Host "7. Test with Test Ads:" -ForegroundColor White
Write-Host "   Current test IDs are safe to use during development" -ForegroundColor Gray
Write-Host ""
Write-Host "8. Build and Test:" -ForegroundColor White
Write-Host "   npm run build && npx cap sync android" -ForegroundColor Gray
Write-Host "   Open in Android Studio and test on device" -ForegroundColor Gray
Write-Host ""
Write-Host "📚 Full Documentation: ADMOB_INTEGRATION_GUIDE.md" -ForegroundColor Cyan
Write-Host ""
Write-Host "💰 Estimated Revenue (at 1,000 DAU): $70/day = $2,100/month" -ForegroundColor Green
Write-Host "💰 Estimated Revenue (at 10,000 DAU): $700/day = $21,000/month" -ForegroundColor Green
Write-Host ""
Write-Host "Press any key to exit..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
