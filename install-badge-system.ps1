# Badge System Quick Installation Script
Write-Host "🏆 Installing Badge System Dependencies..." -ForegroundColor Cyan

# Install required npm packages
npm install react-confetti html2canvas

Write-Host ""
Write-Host "✅ Dependencies installed!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next Steps:" -ForegroundColor Yellow
Write-Host "1. Update Firestore rules (add userBadges collection)" -ForegroundColor White
Write-Host "2. Deploy rules: firebase deploy --only firestore:rules" -ForegroundColor White
Write-Host "3. Integrate badge hooks in components (see BADGE_SYSTEM_IMPLEMENTATION.md)" -ForegroundColor White
Write-Host "4. Add Badge Gallery to navigation" -ForegroundColor White
Write-Host "5. Test badge unlocks" -ForegroundColor White
Write-Host ""
Write-Host "📖 Full guide: BADGE_SYSTEM_IMPLEMENTATION.md" -ForegroundColor Cyan
