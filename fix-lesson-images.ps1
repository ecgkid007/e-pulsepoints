# Quick Fix: Create lesson-images folder with placeholders
# This will allow your app to work immediately while you plan proper image migration

Write-Host "🔧 Creating lesson-images folder and placeholders..." -ForegroundColor Cyan

# Create directory
$lessonImagesDir = "public\lesson-images"
New-Item -ItemType Directory -Path $lessonImagesDir -Force | Out-Null

# List of required images from optimized-lesson-1.json
$requiredImages = @(
    "heart_anatomy_overview.png",
    "heart_chambers_labeled.png",
    "heart_valves_anatomy.png",
    "coronary_arteries_detailed.png",
    "electrical_conduction_system.png",
    "12_lead_ecg_overview.png",
    "basic_ecg_waveforms.png"
)

Write-Host "📋 Required images:" -ForegroundColor Yellow
$requiredImages | ForEach-Object { Write-Host "   - $_" }

Write-Host "`n🔍 Searching for existing images to use..." -ForegroundColor Cyan

# Try to find similar images in existing directories
$searchPaths = @(
    "public\ecg\teaching",
    "public\ecg\medical_accurate",
    "public\ecgimages",
    "public\lessonimages"
)

$foundImages = @{}
foreach ($searchPath in $searchPaths) {
    if (Test-Path $searchPath) {
        Get-ChildItem -Path $searchPath -Filter "*.png" -Recurse -ErrorAction SilentlyContinue | ForEach-Object {
            $fileName = $_.Name.ToLower()
            foreach ($required in $requiredImages) {
                $requiredLower = $required.ToLower()
                # Check if filename contains keywords
                if ($fileName -like "*heart*" -and $requiredLower -like "*heart*" -and -not $foundImages.ContainsKey($required)) {
                    $foundImages[$required] = $_.FullName
                    Write-Host "   ✅ Found match for $required : $($_.Name)" -ForegroundColor Green
                }
                elseif ($fileName -like "*chamber*" -and $requiredLower -like "*chamber*" -and -not $foundImages.ContainsKey($required)) {
                    $foundImages[$required] = $_.FullName
                    Write-Host "   ✅ Found match for $required : $($_.Name)" -ForegroundColor Green
                }
                elseif ($fileName -like "*valve*" -and $requiredLower -like "*valve*" -and -not $foundImages.ContainsKey($required)) {
                    $foundImages[$required] = $_.FullName
                    Write-Host "   ✅ Found match for $required : $($_.Name)" -ForegroundColor Green
                }
                elseif ($fileName -like "*coronary*" -and $requiredLower -like "*coronary*" -and -not $foundImages.ContainsKey($required)) {
                    $foundImages[$required] = $_.FullName
                    Write-Host "   ✅ Found match for $required : $($_.Name)" -ForegroundColor Green
                }
                elseif ($fileName -like "*electrical*" -and $requiredLower -like "*electrical*" -and -not $foundImages.ContainsKey($required)) {
                    $foundImages[$required] = $_.FullName
                    Write-Host "   ✅ Found match for $required : $($_.Name)" -ForegroundColor Green
                }
                elseif ($fileName -like "*ecg*" -and $requiredLower -like "*ecg*" -and -not $foundImages.ContainsKey($required)) {
                    $foundImages[$required] = $_.FullName
                    Write-Host "   ✅ Found match for $required : $($_.Name)" -ForegroundColor Green
                }
            }
        }
    }
}

Write-Host "`n📦 Copying images..." -ForegroundColor Cyan

$copiedCount = 0
$missingCount = 0

foreach ($required in $requiredImages) {
    $destPath = Join-Path $lessonImagesDir $required
    
    if ($foundImages.ContainsKey($required)) {
        Copy-Item -Path $foundImages[$required] -Destination $destPath -Force
        Write-Host "   ✅ Copied: $required" -ForegroundColor Green
        $copiedCount++
    }
    else {
        # Use logo as placeholder
        if (Test-Path "public\ecgkid_logo.png") {
            Copy-Item -Path "public\ecgkid_logo.png" -Destination $destPath -Force
            Write-Host "   ⚠️  Placeholder: $required (using logo)" -ForegroundColor Yellow
            $missingCount++
        }
        else {
            Write-Host "   ❌ Missing: $required (no placeholder available)" -ForegroundColor Red
            $missingCount++
        }
    }
}

Write-Host "`n✨ Summary:" -ForegroundColor Cyan
Write-Host "   📁 Folder created: $lessonImagesDir" -ForegroundColor White
Write-Host "   ✅ Images copied: $copiedCount" -ForegroundColor Green
Write-Host "   ⚠️  Placeholders: $missingCount" -ForegroundColor Yellow

Write-Host "`n🎯 Next Steps:" -ForegroundColor Cyan
Write-Host "   1. Check $lessonImagesDir folder" -ForegroundColor White
Write-Host "   2. Replace placeholder images with correct medical images" -ForegroundColor White
Write-Host "   3. Consider migrating to Firebase Storage (see FIREBASE_IMAGE_MIGRATION_SOLUTION.md)" -ForegroundColor White

Write-Host "`n✅ Done! Your app should now show images (or hide broken ones gracefully)" -ForegroundColor Green
