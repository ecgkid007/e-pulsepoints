# Deep Link Deployment Script
# Run this to deploy the app with proper deep link support

Write-Host "🔗 ECGKid Deep Link Deployment" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Verify assetlinks.json exists
Write-Host "📋 Step 1: Verifying assetlinks.json..." -ForegroundColor Yellow
if (Test-Path "public\.well-known\assetlinks.json") {
    Write-Host "✅ assetlinks.json found" -ForegroundColor Green
    Get-Content "public\.well-known\assetlinks.json" | Write-Host -ForegroundColor Gray
} else {
    Write-Host "❌ assetlinks.json NOT found!" -ForegroundColor Red
    Write-Host "Expected location: public\.well-known\assetlinks.json" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 2: Build the app
Write-Host "🏗️  Step 2: Building the app..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed!" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Build successful" -ForegroundColor Green
Write-Host ""

# Step 3: Verify .well-known in dist
Write-Host "🔍 Step 3: Verifying .well-known in dist..." -ForegroundColor Yellow
if (Test-Path "dist\.well-known\assetlinks.json") {
    Write-Host "✅ assetlinks.json copied to dist" -ForegroundColor Green
} else {
    Write-Host "⚠️  assetlinks.json NOT in dist - copying manually..." -ForegroundColor Yellow
    if (!(Test-Path "dist\.well-known")) {
        New-Item -ItemType Directory -Path "dist\.well-known" -Force | Out-Null
    }
    Copy-Item "public\.well-known\assetlinks.json" "dist\.well-known\assetlinks.json"
    Write-Host "✅ Manually copied assetlinks.json" -ForegroundColor Green
}
Write-Host ""

# Step 4: Deploy to Firebase
Write-Host "🚀 Step 4: Deploying to Firebase Hosting..." -ForegroundColor Yellow
Write-Host "Run this command manually:" -ForegroundColor Cyan
Write-Host "firebase deploy --only hosting" -ForegroundColor White
Write-Host ""

# Step 5: Verification instructions
Write-Host "🧪 Step 5: After deployment, verify:" -ForegroundColor Yellow
Write-Host "1. Test URL accessibility:" -ForegroundColor White
Write-Host "   curl https://links.ecgkid.com/.well-known/assetlinks.json" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Check App Links status on device:" -ForegroundColor White
Write-Host "   adb shell pm get-app-links com.ecgkid.pulsepoints" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Test deep link:" -ForegroundColor White
Write-Host "   adb shell am start -a android.intent.action.VIEW -d 'ecgkid://app/reel/001'" -ForegroundColor Gray
Write-Host ""

# Step 6: Next actions
Write-Host "📱 Step 6: Next actions:" -ForegroundColor Yellow
Write-Host "1. Build Android release APK with matching keystore" -ForegroundColor White
Write-Host "2. Install on test device" -ForegroundColor White
Write-Host "3. Test notification deep links" -ForegroundColor White
Write-Host "4. Test shared reel links" -ForegroundColor White
Write-Host ""

Write-Host "✅ Pre-deployment checks complete!" -ForegroundColor Green
Write-Host "📖 See DEEP_LINK_DEPLOYMENT_GUIDE.md for detailed instructions" -ForegroundColor Cyan
