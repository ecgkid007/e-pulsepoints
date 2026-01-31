# Deploy Legal Documents to Firebase Hosting
# Quick script to deploy legal pages

Write-Host "🔥 Deploying Legal Documents to Firebase Hosting..." -ForegroundColor Cyan
Write-Host ""

# Check if Firebase CLI is installed
$firebaseVersion = firebase --version 2>$null
if (-not $firebaseVersion) {
    Write-Host "❌ Firebase CLI not found!" -ForegroundColor Red
    Write-Host "📦 Installing Firebase CLI..." -ForegroundColor Yellow
    npm install -g firebase-tools
    Write-Host "✅ Firebase CLI installed!" -ForegroundColor Green
    Write-Host ""
}

# Check if logged in
Write-Host "🔑 Checking Firebase authentication..." -ForegroundColor Cyan
$loginCheck = firebase projects:list 2>&1
if ($loginCheck -like "*not logged in*" -or $LASTEXITCODE -ne 0) {
    Write-Host "🔐 Please login to Firebase..." -ForegroundColor Yellow
    firebase login
}

# Show current project
Write-Host ""
Write-Host "📋 Current Firebase Project:" -ForegroundColor Cyan
firebase use

# Deploy to hosting
Write-Host ""
Write-Host "🚀 Deploying to Firebase Hosting..." -ForegroundColor Cyan
Write-Host ""
firebase deploy --only hosting -m "Deploy legal documents (Privacy Policy, Terms of Service, Medical Disclaimer)"

# Show results
if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Deployment Successful!" -ForegroundColor Green
    Write-Host ""
    Write-Host "🔗 Your Legal Documents are now live at:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  Main Page:" -ForegroundColor White
    Write-Host "  https://ecgkid-pulsepoint.web.app/" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  Privacy Policy (for Google Play):" -ForegroundColor White
    Write-Host "  https://ecgkid-pulsepoint.web.app/privacy-policy.html" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  Terms of Service:" -ForegroundColor White
    Write-Host "  https://ecgkid-pulsepoint.web.app/terms-of-service.html" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  Medical Disclaimer:" -ForegroundColor White
    Write-Host "  https://ecgkid-pulsepoint.web.app/medical-disclaimer.html" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "📋 Next Steps:" -ForegroundColor Cyan
    Write-Host "  1. Visit the URLs above to verify" -ForegroundColor White
    Write-Host "  2. Add Privacy Policy URL to Google Play Console" -ForegroundColor White
    Write-Host "  3. Test all links work correctly" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "❌ Deployment failed!" -ForegroundColor Red
    Write-Host "Please check the error messages above" -ForegroundColor Yellow
    Write-Host ""
}
