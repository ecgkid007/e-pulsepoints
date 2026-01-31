# Quick upload helper - Run this to upload exam questions

Write-Host "🚀 Premium ECG Exam - Question Upload" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

# Check if credentials are set
if (-not $env:FIREBASE_ADMIN_EMAIL -or -not $env:FIREBASE_ADMIN_PASSWORD) {
    Write-Host "❌ Credentials not set!" -ForegroundColor Red
    Write-Host ""
    Write-Host "📋 Quick Setup:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "1. Go to Firebase Console:" -ForegroundColor White
    Write-Host "   https://console.firebase.google.com/project/ecgkid-pulsepoint/authentication/users" -ForegroundColor Blue
    Write-Host ""
    Write-Host "2. Create a user or use existing one" -ForegroundColor White
    Write-Host ""
    Write-Host "3. Set credentials in PowerShell:" -ForegroundColor White
    Write-Host '   $env:FIREBASE_ADMIN_EMAIL="your-email@example.com"' -ForegroundColor Green
    Write-Host '   $env:FIREBASE_ADMIN_PASSWORD="your-password"' -ForegroundColor Green
    Write-Host ""
    Write-Host "4. Run this script again" -ForegroundColor White
    Write-Host ""
    exit 1
}

Write-Host "✅ Credentials found!" -ForegroundColor Green
Write-Host "   Email: $env:FIREBASE_ADMIN_EMAIL" -ForegroundColor Gray
Write-Host ""
Write-Host "📤 Starting upload..." -ForegroundColor Cyan
Write-Host ""

# Run the upload
npm run exam:upload

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "═══════════════════════════════════════════" -ForegroundColor Gray
    Write-Host "🎉 Upload Complete!" -ForegroundColor Green
    Write-Host ""
    Write-Host "🚀 Test it now:" -ForegroundColor Cyan
    Write-Host "   npm run dev" -ForegroundColor White
    Write-Host ""
    Write-Host "   Then click 'Premium ECG Exam' in mobile menu" -ForegroundColor Gray
    Write-Host "═══════════════════════════════════════════" -ForegroundColor Gray
} else {
    Write-Host ""
    Write-Host "❌ Upload failed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "💡 Common fixes:" -ForegroundColor Yellow
    Write-Host "   • Check email/password are correct" -ForegroundColor White
    Write-Host "   • Make sure user exists in Firebase Console" -ForegroundColor White
    Write-Host "   • Verify Firestore rules allow write access" -ForegroundColor White
}
