# Simple test - Create notification directly in Firestore via REST API

$projectId = "ecgkid-pulsepoint"
$userId = "252T0ZFXx3Q4AE21Qw5jr4pDgCw1"

Write-Host ""
Write-Host "🧪 Creating Test Notification via Firestore REST API" -ForegroundColor Cyan
Write-Host "════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""
Write-Host "📋 Config:" -ForegroundColor Yellow
Write-Host "   Project: $projectId"
Write-Host "   User: $userId"
Write-Host "   Email: support@ecgkid.com (Raj kalale)"
Write-Host ""

# Get access token from gcloud
Write-Host "🔑 Getting access token..." -ForegroundColor Yellow

try {
    $accessToken = (gcloud auth application-default print-access-token 2>$null)
    
    if (-not $accessToken) {
        throw "No token"
    }
    
    Write-Host "✅ Access token obtained" -ForegroundColor Green
    
} catch {
    Write-Host "⚠️  No gcloud credentials found" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Gray
    Write-Host "💡 MANUAL METHOD (Easiest - Takes 30 seconds):" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Gray
    Write-Host ""
    Write-Host "1. Open Firebase Console:" -ForegroundColor White
    Write-Host "   https://console.firebase.google.com/project/ecgkid-pulsepoint/firestore" -ForegroundColor Blue
    Write-Host ""
    Write-Host "2. Click: userNotifications collection" -ForegroundColor White
    Write-Host ""
    Write-Host "3. Click: [Add document] button" -ForegroundColor White
    Write-Host ""
    Write-Host "4. Set Document ID: [Auto-ID]" -ForegroundColor White
    Write-Host ""
    Write-Host "5. Add these fields:" -ForegroundColor White
    Write-Host "   ┌────────────┬─────────────────────────────────────────┐" -ForegroundColor Gray
    Write-Host "   │ Field      │ Value                                   │" -ForegroundColor Gray
    Write-Host "   ├────────────┼─────────────────────────────────────────┤" -ForegroundColor Gray
    Write-Host "   │ userId     │ 252T0ZFXx3Q4AE21Qw5jr4pDgCw1            │" -ForegroundColor Gray
    Write-Host "   │ type       │ system                                  │" -ForegroundColor Gray
    Write-Host "   │ title      │ Test Notification                       │" -ForegroundColor Gray
    Write-Host "   │ body       │ Testing notifications                   │" -ForegroundColor Gray
    Write-Host "   │ timestamp  │ [Click 'Timestamp' button]              │" -ForegroundColor Gray
    Write-Host "   │ read       │ false                                   │" -ForegroundColor Gray
    Write-Host "   │ delivered  │ true                                    │" -ForegroundColor Gray
    Write-Host "   └────────────┴─────────────────────────────────────────┘" -ForegroundColor Gray
    Write-Host ""
    Write-Host "6. Click: [Save]" -ForegroundColor White
    Write-Host ""
    Write-Host "✅ Result: Notification appears in app within 1 second!" -ForegroundColor Green
    Write-Host ""
    Write-Host "════════════════════════════════════════════════════" -ForegroundColor Gray
    Write-Host ""
    exit 0
}

Write-Host ""
Write-Host "📤 Creating notification document..." -ForegroundColor Yellow

# Create notification payload
$timestamp = [DateTimeOffset]::Now.ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
$notification = @{
    fields = @{
        userId = @{ stringValue = $userId }
        type = @{ stringValue = "system" }
        title = @{ stringValue = "🧪 Test from PowerShell" }
        body = @{ stringValue = "This notification was sent from PowerShell terminal to test the system!" }
        timestamp = @{ timestampValue = $timestamp }
        read = @{ booleanValue = $false }
        delivered = @{ booleanValue = $true }
    }
} | ConvertTo-Json -Depth 10

$url = "https://firestore.googleapis.com/v1/projects/$projectId/databases/(default)/documents/userNotifications"

try {
    $response = Invoke-RestMethod `
        -Uri $url `
        -Method Post `
        -Headers @{
            "Authorization" = "Bearer $accessToken"
            "Content-Type" = "application/json"
        } `
        -Body $notification

    Write-Host "✅ SUCCESS! Notification created" -ForegroundColor Green
    Write-Host "════════════════════════════════════════════════════" -ForegroundColor Gray
    Write-Host ""
    Write-Host "📝 Notification ID: $($response.name.Split('/')[-1])" -ForegroundColor Cyan
    Write-Host "👤 User: support@ecgkid.com (Raj kalale)" -ForegroundColor Cyan
    Write-Host "📱 Title: Test from PowerShell" -ForegroundColor Cyan
    Write-Host "⏰ Time: $(Get-Date -Format 'HH:mm:ss')" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "════════════════════════════════════════════════════" -ForegroundColor Gray
    Write-Host "🎯 VERIFICATION:" -ForegroundColor Yellow
    Write-Host "════════════════════════════════════════════════════" -ForegroundColor Gray
    Write-Host ""
    Write-Host "1. Open your app (web or Android)" -ForegroundColor White
    Write-Host "2. Log in as: support@ecgkid.com" -ForegroundColor White
    Write-Host "3. Look at notification bell icon (top right)" -ForegroundColor White
    Write-Host "4. Notification should appear immediately!" -ForegroundColor White
    Write-Host ""
    Write-Host "✅ If notification appears → System works perfectly!" -ForegroundColor Green
    Write-Host "❌ If not → Check notification permissions" -ForegroundColor Red
    Write-Host ""
    
} catch {
    Write-Host "❌ FAILED: Could not create notification" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "Use manual method above instead" -ForegroundColor Yellow
    Write-Host ""
}
