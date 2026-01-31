#!/usr/bin/env pwsh
# Deploy Canonical Deep Links System
# Uses verified App Links: https://links.ecgkid.com

Write-Host @"

╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║     📱 CANONICAL DEEP LINKS DEPLOYMENT                         ║
║     Domain: https://links.ecgkid.com (verified)                ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

# Step 1: Prerequisites
Write-Host "📋 Step 1: Checking prerequisites..." -ForegroundColor Yellow
Write-Host ""

if (-not (Get-Command firebase -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Firebase CLI not installed" -ForegroundColor Red
    Write-Host "   Install: npm install -g firebase-tools" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Firebase CLI found" -ForegroundColor Green

# Step 2: Build Cloud Functions
Write-Host ""
Write-Host "🔨 Step 2: Building Cloud Functions..." -ForegroundColor Yellow
Write-Host ""

Push-Location functions

Write-Host "   Installing dependencies..." -ForegroundColor Cyan
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ npm install failed" -ForegroundColor Red
    Pop-Location
    exit 1
}

Write-Host "   Building TypeScript..." -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed" -ForegroundColor Red
    Pop-Location
    exit 1
}

Pop-Location
Write-Host "✅ Cloud Functions built" -ForegroundColor Green

# Step 3: Check Firebase API Key
Write-Host ""
Write-Host "🔑 Step 3: Checking Firebase API key configuration..." -ForegroundColor Yellow
Write-Host ""

$config = firebase functions:config:get 2>&1 | Out-String

if ($config -match "firebase\.api_key") {
    Write-Host "✅ Firebase API key is configured" -ForegroundColor Green
} else {
    Write-Host "⚠️  Firebase API key NOT configured" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "The wrapCanonicalLink function requires a Firebase API key." -ForegroundColor Cyan
    Write-Host ""
    Write-Host "To configure:" -ForegroundColor Yellow
    Write-Host '  1. Go to Firebase Console → Project Settings' -ForegroundColor White
    Write-Host '  2. Copy "Web API Key" (starts with AIzaSy...)' -ForegroundColor White
    Write-Host '  3. Run: firebase functions:config:set firebase.api_key="YOUR_KEY"' -ForegroundColor White
    Write-Host ""
    
    $continue = Read-Host "Continue anyway? (y/N)"
    if ($continue -ne "y") {
        Write-Host "❌ Deployment cancelled" -ForegroundColor Red
        Write-Host ""
        Write-Host "Run this command first:" -ForegroundColor Yellow
        Write-Host '  firebase functions:config:set firebase.api_key="YOUR_API_KEY"' -ForegroundColor White
        exit 1
    }
}

# Step 4: Deploy Cloud Function
Write-Host ""
Write-Host "☁️  Step 4: Deploying wrapCanonicalLink function..." -ForegroundColor Yellow
Write-Host ""

firebase deploy --only functions:wrapCanonicalLink

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "❌ Deployment failed" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✅ Cloud Function deployed successfully" -ForegroundColor Green

# Step 5: Verify deployment
Write-Host ""
Write-Host "✅ Step 5: Verifying deployment..." -ForegroundColor Yellow
Write-Host ""

Write-Host "Checking deployed functions..." -ForegroundColor Cyan
$functions = firebase functions:list 2>&1 | Out-String

if ($functions -match "wrapCanonicalLink") {
    Write-Host "✅ wrapCanonicalLink function is live" -ForegroundColor Green
} else {
    Write-Host "⚠️  Could not verify function deployment" -ForegroundColor Yellow
}

# Success!
Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                                                                ║" -ForegroundColor Green
Write-Host "║                 🎉 DEPLOYMENT SUCCESSFUL!                      ║" -ForegroundColor Green
Write-Host "║                                                                ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""

Write-Host "✅ Cloud Function deployed:" -ForegroundColor Green
Write-Host "   - wrapCanonicalLink" -ForegroundColor White
Write-Host ""

Write-Host "📚 Next Steps:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Update App.tsx:" -ForegroundColor Yellow
Write-Host "   - Import: useUnifiedDeepLinkHandler" -ForegroundColor White
Write-Host "   - Replace DeepLinkHandler component" -ForegroundColor White
Write-Host ""

Write-Host "2. Add share buttons:" -ForegroundColor Yellow
Write-Host "   - Exam results (shareExam)" -ForegroundColor White
Write-Host "   - Achievement popups (shareAchievement)" -ForegroundColor White
Write-Host "   - Reel player (shareReel)" -ForegroundColor White
Write-Host "   - Community posts (shareCommunityPost)" -ForegroundColor White
Write-Host ""

Write-Host "3. Implement reel auto-scroll:" -ForegroundColor Yellow
Write-Host "   - Add useReelDeepLinkHandler in ReelsFeed.tsx" -ForegroundColor White
Write-Host ""

Write-Host "4. Test deferred deep link:" -ForegroundColor Yellow
Write-Host "   - Uninstall app" -ForegroundColor White
Write-Host "   - Click shared link" -ForegroundColor White
Write-Host "   - Install from Play Store" -ForegroundColor White
Write-Host "   - Verify app opens to correct screen" -ForegroundColor White
Write-Host ""

Write-Host "📖 Documentation:" -ForegroundColor Cyan
Write-Host "   CANONICAL_DEEP_LINKS_GUIDE.md" -ForegroundColor White
Write-Host ""

Write-Host "🧪 Test the function:" -ForegroundColor Cyan
Write-Host '   Firebase Console → Functions → wrapCanonicalLink → Testing' -ForegroundColor White
Write-Host ""
Write-Host "   Test payload:" -ForegroundColor Cyan
Write-Host '   {' -ForegroundColor White
Write-Host '     "canonicalUrl": "https://links.ecgkid.com/exam?id=123",' -ForegroundColor White
Write-Host '     "socialTitle": "Test Exam Link"' -ForegroundColor White
Write-Host '   }' -ForegroundColor White
Write-Host ""

Write-Host "✅ Ready to integrate!" -ForegroundColor Green
Write-Host ""
