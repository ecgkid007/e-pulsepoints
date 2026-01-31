# Google Play Billing - Dependency Installation Script
# ECGKid PulsePoints

Write-Host ""
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host " Google Play Billing Setup - ECGKid PulsePoints" -ForegroundColor Green
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check Node.js
Write-Host "[1/6] Checking Node.js installation..." -ForegroundColor Yellow
$nodeVersion = node --version 2>$null
if ($null -eq $nodeVersion) {
    Write-Host "ERROR: Node.js not found!" -ForegroundColor Red
    Write-Host "Install from: https://nodejs.org" -ForegroundColor Gray
    exit 1
}
Write-Host "OK - Node.js $nodeVersion" -ForegroundColor Green

# Step 2: Install Cordova globally
Write-Host ""
Write-Host "[2/6] Installing Cordova CLI..." -ForegroundColor Yellow
npm install -g cordova
Write-Host "OK - Cordova installed" -ForegroundColor Green

# Step 3: Install Awesome Cordova Plugins
Write-Host ""
Write-Host "[3/6] Installing Cordova plugin wrappers..." -ForegroundColor Yellow
npm install @awesome-cordova-plugins/core --save
npm install @awesome-cordova-plugins/in-app-purchase-2 --save
Write-Host "OK - Plugin wrappers installed" -ForegroundColor Green

# Step 4: Install the actual Cordova plugin
Write-Host ""
Write-Host "[4/6] Installing cordova-plugin-purchase..." -ForegroundColor Yellow
npm install cordova-plugin-purchase --save
Write-Host "OK - Purchase plugin installed" -ForegroundColor Green

# Step 5: Install/Update Capacitor
Write-Host ""
Write-Host "[5/6] Installing Capacitor packages..." -ForegroundColor Yellow
npm install @capacitor/core @capacitor/cli @capacitor/android --save
Write-Host "OK - Capacitor installed" -ForegroundColor Green

# Step 6: Sync with Android
Write-Host ""
Write-Host "[6/6] Syncing with Android project..." -ForegroundColor Yellow
if (Test-Path "android") {
    npx cap sync android
    Write-Host "OK - Android project synced" -ForegroundColor Green
} else {
    Write-Host "WARNING: Android project not found" -ForegroundColor Yellow
    Write-Host "Run 'npx cap add android' to create it" -ForegroundColor Gray
}

Write-Host ""
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host " Installation Complete!" -ForegroundColor Green
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Installed packages:" -ForegroundColor Cyan
Write-Host "  - @awesome-cordova-plugins/core" -ForegroundColor White
Write-Host "  - @awesome-cordova-plugins/in-app-purchase-2" -ForegroundColor White
Write-Host "  - cordova-plugin-purchase" -ForegroundColor White
Write-Host "  - @capacitor/core, cli, android" -ForegroundColor White
Write-Host ""

Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. Test web version: npm run dev" -ForegroundColor White
Write-Host "  2. Create Google Play product (Product ID: com.ecgkid.pulsepoints.hearts.5)" -ForegroundColor White
Write-Host "  3. Build for Android: npm run build && npx cap sync android" -ForegroundColor White
Write-Host "  4. Open Android Studio: npx cap open android" -ForegroundColor White
Write-Host "  5. Build signed AAB and upload to Play Console" -ForegroundColor White
Write-Host ""

Write-Host "Documentation:" -ForegroundColor Yellow
Write-Host "  - IN_APP_PURCHASE_SETUP_GUIDE.md (complete guide)" -ForegroundColor White
Write-Host "  - GOOGLE_PLAY_IAP_IMPLEMENTATION.md (technical details)" -ForegroundColor White
Write-Host ""

$openGuide = Read-Host "Open setup guide now? (y/n)"
if ($openGuide -eq "y" -or $openGuide -eq "Y") {
    Start-Process "IN_APP_PURCHASE_SETUP_GUIDE.md"
}

Write-Host ""
Write-Host "Setup completed successfully!" -ForegroundColor Green
Write-Host ""
