# 🔄 Update BillingService to Use Real Cordova Plugin
# This script switches from mock mode to production mode

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  🔄 Updating BillingService for Production" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

$billingServicePath = "src/services/BillingService.ts"

if (-not (Test-Path $billingServicePath)) {
    Write-Host "❌ BillingService.ts not found!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Found BillingService.ts" -ForegroundColor Green
Write-Host ""

# Create a backup
$backupPath = "src/services/BillingService.backup.ts"
Copy-Item $billingServicePath $backupPath -Force
Write-Host "💾 Backup created: $backupPath" -ForegroundColor Cyan
Write-Host ""

# Read the current content
$content = Get-Content $billingServicePath -Raw

# Check if it's using mock or real plugin
if ($content -match "@awesome-cordova-plugins/in-app-purchase-2") {
    Write-Host "✅ Already using real Cordova plugin!" -ForegroundColor Green
    Write-Host ""
    Write-Host "No changes needed. BillingService is production-ready." -ForegroundColor White
    exit 0
}

Write-Host "🔄 Switching from mock mode to production mode..." -ForegroundColor Yellow
Write-Host ""

# Replace mock implementation with real import
$newContent = $content -replace "// Mock InAppPurchase2 for web development[\s\S]*?(?=export interface HeartPack)", @"
// Import real Cordova plugin
// Uncomment this when building for production:
import { InAppPurchase2 } from '@awesome-cordova-plugins/in-app-purchase-2';

// For web development, the plugin will gracefully fail
// The service checks (window as any).cordova to determine platform

"@

# Write the updated content
Set-Content $billingServicePath $newContent -NoNewline

Write-Host "✅ BillingService updated!" -ForegroundColor Green
Write-Host ""
Write-Host "Changes made:" -ForegroundColor Cyan
Write-Host "  • Enabled real Cordova plugin import" -ForegroundColor White
Write-Host "  • Removed mock implementation" -ForegroundColor White
Write-Host "  • Service will auto-detect platform (web vs. native)" -ForegroundColor White
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  ⚠️  Important Notes" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

Write-Host "Web Development (npm run dev):" -ForegroundColor White
Write-Host "  • Will show: 'In-app purchases only available in mobile app'" -ForegroundColor Gray
Write-Host "  • This is expected behavior" -ForegroundColor Gray
Write-Host "  • Shop will still display the ₹49 option" -ForegroundColor Gray
Write-Host ""

Write-Host "Production Build (Android):" -ForegroundColor White
Write-Host "  • Plugin will connect to Google Play" -ForegroundColor Gray
Write-Host "  • Real purchases will work" -ForegroundColor Gray
Write-Host "  • Must be installed via Play Store link" -ForegroundColor Gray
Write-Host ""

Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "  1. Test web version: npm run dev" -ForegroundColor White
Write-Host "  2. Build for Android: npm run build" -ForegroundColor White
Write-Host "  3. Sync: npx cap sync android" -ForegroundColor White
Write-Host "  4. Open in Android Studio: npx cap open android" -ForegroundColor White
Write-Host "  5. Build signed AAB and upload to Play Console" -ForegroundColor White
Write-Host ""

Write-Host "✅ Update complete!" -ForegroundColor Green
Write-Host ""
