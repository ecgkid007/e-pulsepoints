# Deploy Cloud Functions - Enhanced Notifications
# This script deploys the updated createNotification function to Firebase

Write-Host "Firebase Cloud Functions Deployment" -ForegroundColor Cyan
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host ""

# Check if Firebase CLI is installed
Write-Host "Checking Firebase CLI..." -ForegroundColor Yellow
$firebaseInstalled = Get-Command firebase -ErrorAction SilentlyContinue
if (-not $firebaseInstalled) {
    Write-Host "[INFO] Using npx firebase instead..." -ForegroundColor Yellow
    $firebaseCmd = "npx firebase"
} else {
    $firebaseCmd = "firebase"
}
Write-Host "[OK] Firebase CLI ready" -ForegroundColor Green

# Navigate to functions directory
Write-Host ""
Write-Host "Navigating to functions directory..." -ForegroundColor Yellow
Set-Location -Path "functions"

# Install dependencies
Write-Host ""
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Failed to install dependencies" -ForegroundColor Red
    Set-Location ..
    exit 1
}
Write-Host "[OK] Dependencies installed" -ForegroundColor Green

# Build TypeScript
Write-Host ""
Write-Host "Building TypeScript..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Build failed" -ForegroundColor Red
    Set-Location ..
    exit 1
}
Write-Host "[OK] Build successful" -ForegroundColor Green

# Navigate back
Set-Location ..

# Deploy to Firebase
Write-Host ""
Write-Host "Deploying to Firebase..." -ForegroundColor Yellow
Write-Host "This will deploy the enhanced createNotification function" -ForegroundColor Cyan
Write-Host ""

if ($firebaseCmd -eq "npx firebase") {
    npx firebase deploy --only functions:createNotification
} else {
    firebase deploy --only functions:createNotification
}

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "DEPLOYMENT SUCCESSFUL!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Your enhanced notification system is now live!" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Features enabled:" -ForegroundColor Yellow
    Write-Host "  [OK] Android notification channels" -ForegroundColor White
    Write-Host "  [OK] Rich media (images in notifications)" -ForegroundColor White
    Write-Host "  [OK] Deep linking to app sections" -ForegroundColor White
    Write-Host "  [OK] iOS APNS support" -ForegroundColor White
    Write-Host "  [OK] Priority levels per notification type" -ForegroundColor White
    Write-Host ""
    Write-Host "Test your notifications with:" -ForegroundColor Yellow
    Write-Host "  node send-test-notification.js achievement" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "DEPLOYMENT FAILED!" -ForegroundColor Red
    Write-Host "Check the errors above and try again" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Common issues:" -ForegroundColor Yellow
    Write-Host "  - Make sure you are logged in: firebase login" -ForegroundColor White
    Write-Host "  - Check Firebase project: firebase use" -ForegroundColor White
    Write-Host "  - Verify Blaze plan is active" -ForegroundColor White
    Write-Host ""
}
