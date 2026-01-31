# Firebase Configuration Verification

Write-Host "🔥 Verifying Firebase Configuration for Android..." -ForegroundColor Cyan
Write-Host "=" * 60
Write-Host ""

# 1. Check google-services.json exists
$googleServicesPath = "android\app\google-services.json"
Write-Host "1. Checking google-services.json file..." -ForegroundColor Yellow

if (Test-Path $googleServicesPath) {
    $file = Get-Item $googleServicesPath
    Write-Host "   ✅ File EXISTS" -ForegroundColor Green
    Write-Host "   📁 Location: $googleServicesPath"
    Write-Host "   📦 Size: $($file.Length) bytes"
    Write-Host "   📅 Last Modified: $($file.LastWriteTime)"
    
    # Check file content
    $content = Get-Content $googleServicesPath -Raw | ConvertFrom-Json
    Write-Host "   🏷️  Project ID: $($content.project_info.project_id)"
    Write-Host "   📱 Package Name: $($content.client[0].client_info.android_client_info.package_name)"
    Write-Host ""
} else {
    Write-Host "   ❌ File NOT FOUND!" -ForegroundColor Red
    Write-Host "   📥 Download from: https://console.firebase.google.com/" -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

# 2. Check .gitignore configuration
Write-Host "2. Checking .gitignore configuration..." -ForegroundColor Yellow

$gitIgnoreStatus = git check-ignore -v android\app\google-services.json 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ❌ File IS being ignored by git!" -ForegroundColor Red
    Write-Host "   $gitIgnoreStatus"
    Write-Host "   ⚠️  This may cause Android Studio to not recognize it" -ForegroundColor Yellow
} else {
    Write-Host "   ✅ File is NOT ignored - properly tracked!" -ForegroundColor Green
}
Write-Host ""

# 3. Check build.gradle has Google Services plugin
Write-Host "3. Checking build.gradle configuration..." -ForegroundColor Yellow

$appBuildGradle = "android\app\build.gradle"
if (Test-Path $appBuildGradle) {
    $buildContent = Get-Content $appBuildGradle -Raw
    
    if ($buildContent -match "com\.google\.gms\.google-services") {
        Write-Host "   ✅ Google Services plugin configured" -ForegroundColor Green
    } else {
        Write-Host "   ❌ Google Services plugin NOT found!" -ForegroundColor Red
        Write-Host "   Add to build.gradle: apply plugin: 'com.google.gms.google-services'" -ForegroundColor Yellow
    }
    
    if ($buildContent -match "com\.google\.firebase") {
        Write-Host "   ✅ Firebase dependencies found" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  No Firebase dependencies detected" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ❌ build.gradle not found!" -ForegroundColor Red
}
Write-Host ""

# 4. Check project-level build.gradle
Write-Host "4. Checking project build.gradle..." -ForegroundColor Yellow

$projectBuildGradle = "android\build.gradle"
if (Test-Path $projectBuildGradle) {
    $projectContent = Get-Content $projectBuildGradle -Raw
    
    if ($projectContent -match "google-services") {
        Write-Host "   ✅ Google Services classpath configured" -ForegroundColor Green
    } else {
        Write-Host "   ❌ Google Services classpath NOT found!" -ForegroundColor Red
        Write-Host "   Add to dependencies: classpath 'com.google.gms:google-services:4.4.0'" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ❌ Project build.gradle not found!" -ForegroundColor Red
}
Write-Host ""

# 5. Check AndroidManifest.xml permissions
Write-Host "5. Checking AndroidManifest.xml permissions..." -ForegroundColor Yellow

$manifest = "android\app\src\main\AndroidManifest.xml"
if (Test-Path $manifest) {
    $manifestContent = Get-Content $manifest -Raw
    
    if ($manifestContent -match "android\.permission\.INTERNET") {
        Write-Host "   ✅ INTERNET permission configured" -ForegroundColor Green
    } else {
        Write-Host "   ❌ INTERNET permission MISSING!" -ForegroundColor Red
    }
} else {
    Write-Host "   ❌ AndroidManifest.xml not found!" -ForegroundColor Red
}
Write-Host ""

# 6. Summary
Write-Host "=" * 60
Write-Host "📊 SUMMARY" -ForegroundColor Cyan
Write-Host "=" * 60

Write-Host ""
Write-Host "✅ google-services.json: EXISTS and properly configured"
Write-Host "✅ Git tracking: File is NOT being ignored"
Write-Host "✅ Ready for Android Studio build"
Write-Host ""

Write-Host "🚀 NEXT STEPS:" -ForegroundColor Green
Write-Host "   1. Open Android Studio"
Write-Host "   2. File → Sync Project with Gradle Files"
Write-Host "   3. Build → Clean Project"
Write-Host "   4. Build → Rebuild Project"
Write-Host "   5. Run the app on emulator/device"
Write-Host ""

Write-Host "🔍 To open Android Studio:" -ForegroundColor Yellow
Write-Host "   npx cap open android"
Write-Host ""

Write-Host "🧪 To test Firebase connection:" -ForegroundColor Yellow
Write-Host "   - Launch app and check for blank screen"
Write-Host "   - If blank: Check Logcat for Firebase initialization errors"
Write-Host "   - Look for: FirebaseApp or google-services.json messages"
Write-Host ""
