# 🚀 Google Play Billing Setup Script
# ECGKid PulsePoints - Complete Installation
# Run this script to install all dependencies and configure Cordova

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  🎯 ECGKid PulsePoints - Google Play Billing Setup  " -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "🔍 Checking prerequisites..." -ForegroundColor Yellow
$nodeVersion = node --version 2>$null
if ($null -eq $nodeVersion) {
    Write-Host "❌ Node.js is not installed!" -ForegroundColor Red
    Write-Host "   Please install Node.js from https://nodejs.org" -ForegroundColor Gray
    exit 1
}
Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green

# Check npm
$npmVersion = npm --version 2>$null
if ($null -eq $npmVersion) {
    Write-Host "❌ npm is not installed!" -ForegroundColor Red
    exit 1
}
Write-Host "✅ npm: $npmVersion" -ForegroundColor Green

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  📦 STEP 1: Installing Cordova Dependencies" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

# Install Cordova globally if not installed
Write-Host "📥 Installing Cordova CLI globally..." -ForegroundColor Yellow
npm install -g cordova 2>&1 | Out-Null
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Cordova CLI installed" -ForegroundColor Green
} else {
    Write-Host "⚠️  Cordova installation warning (may already be installed)" -ForegroundColor Yellow
}

# Install Awesome Cordova Plugins
Write-Host ""
Write-Host "📥 Installing @awesome-cordova-plugins/core..." -ForegroundColor Yellow
npm install @awesome-cordova-plugins/core --save

Write-Host ""
Write-Host "📥 Installing @awesome-cordova-plugins/in-app-purchase-2..." -ForegroundColor Yellow
npm install @awesome-cordova-plugins/in-app-purchase-2 --save

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  📦 STEP 2: Installing Cordova IAP Plugin" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

# Check if Capacitor is initialized
if (Test-Path "capacitor.config.ts") {
    Write-Host "✅ Capacitor config found" -ForegroundColor Green
    
    # Install Capacitor if needed
    Write-Host "📥 Ensuring Capacitor is installed..." -ForegroundColor Yellow
    npm install @capacitor/core @capacitor/cli @capacitor/android --save
    
    Write-Host ""
    Write-Host "📥 Installing Cordova In-App Purchase 2 plugin..." -ForegroundColor Yellow
    Write-Host "   (This is the main billing plugin)" -ForegroundColor Gray
    
    # Install the Cordova plugin via npm
    npm install cordova-plugin-purchase --save
    
    Write-Host ""
    Write-Host "🔄 Syncing with native Android project..." -ForegroundColor Yellow
    npx cap sync android
    
} else {
    Write-Host "⚠️  Capacitor not initialized. Skipping plugin installation." -ForegroundColor Yellow
    Write-Host "   Run 'npx cap init' first if you need Capacitor." -ForegroundColor Gray
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  📦 STEP 3: Updating Android Permissions" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

# Check Android manifest
$manifestPath = "android/app/src/main/AndroidManifest.xml"
if (Test-Path $manifestPath) {
    Write-Host "✅ Android manifest found" -ForegroundColor Green
    
    $manifestContent = Get-Content $manifestPath -Raw
    
    # Check if billing permission exists
    if ($manifestContent -match "com.android.vending.BILLING") {
        Write-Host "✅ Billing permission already exists" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Billing permission not found in AndroidManifest.xml" -ForegroundColor Yellow
        Write-Host "   You may need to add it manually after 'npx cap sync'" -ForegroundColor Gray
        Write-Host ""
        Write-Host "   Add this line to AndroidManifest.xml:" -ForegroundColor Gray
        Write-Host '   <uses-permission android:name="com.android.vending.BILLING" />' -ForegroundColor White
    }
} else {
    Write-Host "⚠️  Android project not found" -ForegroundColor Yellow
    Write-Host "   Run 'npx cap add android' to create it" -ForegroundColor Gray
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  📦 STEP 4: Installing Additional Dependencies" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

# Ensure all project dependencies are installed
Write-Host "📥 Installing/updating project dependencies..." -ForegroundColor Yellow
npm install

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  ✅ Installation Complete!" -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

Write-Host "📋 Installed Packages:" -ForegroundColor Cyan
Write-Host "   • @awesome-cordova-plugins/core" -ForegroundColor White
Write-Host "   • @awesome-cordova-plugins/in-app-purchase-2" -ForegroundColor White
Write-Host "   • cordova-plugin-purchase" -ForegroundColor White
Write-Host "   • @capacitor/core, @capacitor/cli, @capacitor/android" -ForegroundColor White
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  🎯 Next Steps" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

Write-Host "1️⃣  Update BillingService.ts" -ForegroundColor White
Write-Host "   Run: .\update-billing-service.ps1" -ForegroundColor Gray
Write-Host ""

Write-Host "2️⃣  Test the app in web mode" -ForegroundColor White
Write-Host "   Run: npm run dev" -ForegroundColor Gray
Write-Host "   Note: Billing will show mock mode (expected)" -ForegroundColor Gray
Write-Host ""

Write-Host "3️⃣  Create Google Play product" -ForegroundColor White
Write-Host "   • Go to: https://play.google.com/console" -ForegroundColor Gray
Write-Host "   • Product ID: com.ecgkid.pulsepoints.hearts.5" -ForegroundColor Gray
Write-Host "   • Price: ₹49" -ForegroundColor Gray
Write-Host ""

Write-Host "4️⃣  Build for Android" -ForegroundColor White
Write-Host "   Run: npm run build" -ForegroundColor Gray
Write-Host "   Then: npx cap sync android" -ForegroundColor Gray
Write-Host "   Then: npx cap open android" -ForegroundColor Gray
Write-Host ""

Write-Host "5️⃣  Upload to Google Play Internal Testing" -ForegroundColor White
Write-Host "   • Build signed AAB in Android Studio" -ForegroundColor Gray
Write-Host "   • Upload to Play Console" -ForegroundColor Gray
Write-Host "   • Add license testers" -ForegroundColor Gray
Write-Host ""

Write-Host "📚 Documentation:" -ForegroundColor Cyan
Write-Host "   • IN_APP_PURCHASE_SETUP_GUIDE.md - Complete setup guide" -ForegroundColor White
Write-Host "   • GOOGLE_PLAY_IAP_IMPLEMENTATION.md - Implementation details" -ForegroundColor White
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  🎉 Ready for Google Play Setup!" -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

# Offer to open documentation
$openDocs = Read-Host "Open setup guide? (Y/N)"
if ($openDocs -eq "Y" -or $openDocs -eq "y") {
    Start-Process "IN_APP_PURCHASE_SETUP_GUIDE.md"
}

Write-Host ""
Write-Host "[OK] Setup script completed successfully!" -ForegroundColor Green
Write-Host ""
