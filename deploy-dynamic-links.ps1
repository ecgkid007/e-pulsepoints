#!/usr/bin/env pwsh
# Deploy Firebase Dynamic Links
# Complete deployment script for deferred deep linking

Write-Host "🚀 Firebase Dynamic Links Deployment Script" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check prerequisites
Write-Host "📋 Step 1: Checking prerequisites..." -ForegroundColor Yellow

if (-not (Get-Command firebase -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Firebase CLI not installed" -ForegroundColor Red
    Write-Host "Install with: npm install -g firebase-tools" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Firebase CLI found" -ForegroundColor Green

# Step 2: Build Cloud Functions
Write-Host ""
Write-Host "🔨 Step 2: Building Cloud Functions..." -ForegroundColor Yellow

Push-Location functions
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ npm install failed" -ForegroundColor Red
    Pop-Location
    exit 1
}

npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed" -ForegroundColor Red
    Pop-Location
    exit 1
}
Pop-Location

Write-Host "✅ Cloud Functions built successfully" -ForegroundColor Green

# Step 3: Check Firebase API key configuration
Write-Host ""
Write-Host "🔑 Step 3: Checking Firebase API key..." -ForegroundColor Yellow

$config = firebase functions:config:get 2>&1 | Out-String
if ($config -match "firebase\.api_key") {
    Write-Host "✅ Firebase API key configured" -ForegroundColor Green
} else {
    Write-Host "⚠️  Firebase API key not configured" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To configure, run:" -ForegroundColor Cyan
    Write-Host '  firebase functions:config:set firebase.api_key="YOUR_API_KEY"' -ForegroundColor White
    Write-Host ""
    Write-Host "Get your API key from:" -ForegroundColor Cyan
    Write-Host "  Firebase Console → Project Settings → Web API Key" -ForegroundColor White
    Write-Host ""
    
    $continue = Read-Host "Continue anyway? (y/N)"
    if ($continue -ne "y") {
        Write-Host "❌ Deployment cancelled" -ForegroundColor Red
        exit 1
    }
}

# Step 4: Deploy Cloud Functions
Write-Host ""
Write-Host "☁️  Step 4: Deploying Cloud Functions..." -ForegroundColor Yellow

firebase deploy --only functions:generateDynamicLink,functions:trackDynamicLinkClick

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Deployment failed" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Cloud Functions deployed successfully" -ForegroundColor Green

# Step 5: Verify deployment
Write-Host ""
Write-Host "✅ Step 5: Verifying deployment..." -ForegroundColor Yellow

Write-Host ""
Write-Host "Listing deployed functions..." -ForegroundColor Cyan
firebase functions:list | Select-String -Pattern "generateDynamicLink|trackDynamicLinkClick"

# Step 6: Success message
Write-Host ""
Write-Host "🎉 Deployment Complete!" -ForegroundColor Green
Write-Host "========================" -ForegroundColor Green
Write-Host ""
Write-Host "✅ Cloud Functions deployed:" -ForegroundColor Green
Write-Host "   - generateDynamicLink" -ForegroundColor White
Write-Host "   - trackDynamicLinkClick" -ForegroundColor White
Write-Host ""
Write-Host "📚 Next steps:" -ForegroundColor Cyan
Write-Host "   1. Update App.tsx to use useDeepLinkHandler()" -ForegroundColor White
Write-Host "   2. Test link generation in your app" -ForegroundColor White
Write-Host "   3. Test deferred deep linking (uninstall → click → install)" -ForegroundColor White
Write-Host "   4. Add ShareButton to your UI components" -ForegroundColor White
Write-Host ""
Write-Host "📖 Documentation: DEFERRED_DEEP_LINKING_GUIDE.md" -ForegroundColor Cyan
Write-Host ""

# Step 7: Test function (optional)
Write-Host "🧪 Would you like to test the function? (y/N)" -ForegroundColor Yellow
$test = Read-Host

if ($test -eq "y") {
    Write-Host ""
    Write-Host "Testing generateDynamicLink function..." -ForegroundColor Cyan
    Write-Host ""
    
    $testPayload = @{
        path = "/exam"
        queryParams = @{
            id = "test-123"
            source = "deployment_test"
        }
        socialTitle = "Deployment Test Link"
    } | ConvertTo-Json -Compress

    Write-Host "Payload:" -ForegroundColor Cyan
    Write-Host $testPayload -ForegroundColor White
    Write-Host ""
    
    Write-Host "Visit Firebase Console → Functions → generateDynamicLink → Testing" -ForegroundColor Yellow
    Write-Host "and paste the above payload to test the function." -ForegroundColor Yellow
    Write-Host ""
}

Write-Host "✅ All done!" -ForegroundColor Green
