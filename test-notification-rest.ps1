# Test notification by calling Cloud Function via REST API

Write-Host "🧪 Testing Notification System via Cloud Function" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

# Configuration
$projectId = "ecgkid-pulsepoint"
$userId = "252T0ZFXx3Q4AE21Qw5jr4pDgCw1"  # support@ecgkid.com
$region = "us-central1"
$functionName = "sendPushNotification"

Write-Host "📋 Configuration:" -ForegroundColor Yellow
Write-Host "   Project: $projectId"
Write-Host "   User: $userId (support@ecgkid.com)"
Write-Host "   Function: $functionName"
Write-Host ""

# Get Firebase auth token
Write-Host "🔑 Getting Firebase auth token..." -ForegroundColor Yellow
try {
    $tokenOutput = firebase auth:export --format=JSON users-temp.json 2>&1
    Remove-Item users-temp.json -ErrorAction SilentlyContinue
    
    # Alternative: Use firebase login token
    $token = (firebase login:ci --no-localhost 2>&1 | Select-String -Pattern "1//\w+").Matches.Value
    
    if (-not $token) {
        Write-Host "⚠️  Could not get token automatically" -ForegroundColor Yellow
        Write-Host "   Trying alternative method..." -ForegroundColor Gray
        
        # Get ID token from Firebase CLI
        $idToken = & firebase login:ci 2>&1 | Out-Null
        
        Write-Host ""
        Write-Host "❌ Unable to get auth token automatically" -ForegroundColor Red
        Write-Host "   This method requires manual Firebase authentication" -ForegroundColor Gray
        Write-Host ""
        Write-Host "💡 ALTERNATIVE: Create notification directly in Firestore Console" -ForegroundColor Cyan
        Write-Host "   1. Open: https://console.firebase.google.com/project/ecgkid-pulsepoint/firestore" -ForegroundColor White
        Write-Host "   2. Click: userNotifications → Add document" -ForegroundColor White
        Write-Host "   3. Add fields:" -ForegroundColor White
        Write-Host "      userId: $userId" -ForegroundColor Gray
        Write-Host "      type: 'system'" -ForegroundColor Gray
        Write-Host "      title: 'Test Notification'" -ForegroundColor Gray
        Write-Host "      body: 'Testing from console'" -ForegroundColor Gray
        Write-Host "      timestamp: [Click Timestamp button]" -ForegroundColor Gray
        Write-Host "      read: false" -ForegroundColor Gray
        Write-Host "      delivered: true" -ForegroundColor Gray
        Write-Host "   4. Save" -ForegroundColor White
        Write-Host ""
        Write-Host "✅ Notification will appear in app immediately!" -ForegroundColor Green
        Write-Host ""
        exit 1
    }
} catch {
    Write-Host "❌ Error getting token: $_" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Token obtained" -ForegroundColor Green
Write-Host ""

# Prepare notification payload
$payload = @{
    data = @{
        userId = $userId
        type = "system"
        title = "🧪 Test from Terminal"
        body = "This notification was sent via PowerShell script to test the system!"
        priority = "high"
        data = @{
            source = "powershell_test"
            testId = [DateTimeOffset]::Now.ToUnixTimeMilliseconds()
        }
    }
} | ConvertTo-Json -Depth 10

Write-Host "📤 Calling Cloud Function..." -ForegroundColor Yellow
Write-Host "   Endpoint: https://$region-$projectId.cloudfunctions.net/$functionName" -ForegroundColor Gray
Write-Host ""

# Call Cloud Function
try {
    $response = Invoke-RestMethod `
        -Uri "https://$region-$projectId.cloudfunctions.net/$functionName" `
        -Method Post `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -Body $payload

    Write-Host "✅ SUCCESS! Notification sent" -ForegroundColor Green
    Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Gray
    Write-Host ""
    Write-Host "📊 Response:" -ForegroundColor Cyan
    $response | ConvertTo-Json | Write-Host
    Write-Host ""
    Write-Host "🎯 VERIFICATION:" -ForegroundColor Yellow
    Write-Host "   1. Open your app" -ForegroundColor White
    Write-Host "   2. Log in as: support@ecgkid.com" -ForegroundColor White
    Write-Host "   3. Check notification bell icon" -ForegroundColor White
    Write-Host "   4. Notification should appear within 1 second!" -ForegroundColor White
    Write-Host ""
    Write-Host "✅ If notification appears → System works!" -ForegroundColor Green
    Write-Host ""
    
} catch {
    Write-Host "❌ FAILED: Could not call Cloud Function" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "🔍 Possible causes:" -ForegroundColor Yellow
    Write-Host "   • Cloud Function not deployed" -ForegroundColor Gray
    Write-Host "   • Authentication issue" -ForegroundColor Gray
    Write-Host "   • Function requires authenticated user" -ForegroundColor Gray
    Write-Host ""
    Write-Host "💡 Use Firestore Console method instead (see above)" -ForegroundColor Cyan
    Write-Host ""
    exit 1
}
