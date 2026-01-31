#!/usr/bin/env pwsh

Write-Host "🚀 Deploying Delete Account Functionality to Firebase..." -ForegroundColor Green

# Build the functions
Write-Host "📦 Building Cloud Functions..." -ForegroundColor Yellow
Set-Location functions
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed. Please fix compilation errors." -ForegroundColor Red
    exit 1
}

# Deploy only the deleteUserAccount function
Write-Host "🌐 Deploying deleteUserAccount function..." -ForegroundColor Yellow
firebase deploy --only functions:deleteUserAccount

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Delete Account Cloud Function deployed successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📋 Next steps:" -ForegroundColor Cyan
    Write-Host "1. Test the function with: firebase functions:shell"
    Write-Host "2. Update Firebase security rules if needed"
    Write-Host "3. Test the delete account flow in the app"
    Write-Host "4. Update Play Console with the delete account URL:"
    Write-Host "   https://ecgkid-pulsepoint.web.app/delete-account" -ForegroundColor Yellow
} else {
    Write-Host "❌ Deployment failed. Check the error messages above." -ForegroundColor Red
    exit 1
}

Set-Location ..