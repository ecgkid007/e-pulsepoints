# Upload lesson JSON files to Firebase Storage using Firebase CLI

Write-Host "=== Firebase Storage Upload Script ===" -ForegroundColor Cyan
Write-Host ""

# Check if Firebase CLI is installed
try {
    $firebaseVersion = firebase --version 2>$null
    Write-Host "✅ Firebase CLI installed: $firebaseVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Firebase CLI not installed!" -ForegroundColor Red
    Write-Host "Install it with: npm install -g firebase-tools" -ForegroundColor Yellow
    exit 1
}

# Check if logged in
$authCheck = firebase login:list 2>&1
if ($authCheck -match "No authorized accounts") {
    Write-Host "❌ Not logged into Firebase!" -ForegroundColor Red
    Write-Host "Run: firebase login" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Firebase authentication verified" -ForegroundColor Green
Write-Host ""

# Get all lesson JSON files
$jsonFiles = Get-ChildItem "public\data\json\optimized-lesson-*.json"
$totalFiles = $jsonFiles.Count

Write-Host "📁 Found $totalFiles lesson files to upload" -ForegroundColor Cyan
Write-Host ""

# Upload each file
$uploaded = 0
$failed = 0

foreach ($file in $jsonFiles) {
    $fileName = $file.Name
    $sourcePath = $file.FullName
    $destPath = "gs://ecgkid-pulsepoint.appspot.com/lesson-data/$fileName"
    
    Write-Host "Uploading $fileName..." -NoNewline
    
    try {
        # Use gsutil (comes with Firebase CLI) to upload
        $result = gsutil -m cp -r $sourcePath $destPath 2>&1
        
        if ($LASTEXITCODE -eq 0) {
            # Make file public
            gsutil acl ch -u AllUsers:R $destPath 2>&1 | Out-Null
            
            $fileSize = [math]::Round($file.Length / 1KB, 2)
            Write-Host " ✅ ($fileSize KB)" -ForegroundColor Green
            $uploaded++
        } else {
            Write-Host " ❌ Failed" -ForegroundColor Red
            $failed++
        }
    } catch {
        Write-Host " ❌ Error: $($_.Exception.Message)" -ForegroundColor Red
        $failed++
    }
}

Write-Host ""
Write-Host "=== Upload Summary ===" -ForegroundColor Cyan
Write-Host "✅ Uploaded: $uploaded" -ForegroundColor Green
Write-Host "❌ Failed: $failed" -ForegroundColor Red
Write-Host "📁 Total: $totalFiles" -ForegroundColor Yellow
Write-Host ""
Write-Host "🔗 Files accessible at:" -ForegroundColor Cyan
Write-Host "   https://storage.googleapis.com/ecgkid-pulsepoint.appspot.com/lesson-data/optimized-lesson-[NUMBER].json"
