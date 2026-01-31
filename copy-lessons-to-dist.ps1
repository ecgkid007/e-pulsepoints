# Copy JSON lesson files to dist folder for deployment

Write-Host "📁 Copying lesson JSON files to dist folder..." -ForegroundColor Cyan

# Ensure dist/data/json directory exists
$destDir = "dist\data\json"
if (-not (Test-Path $destDir)) {
    New-Item -ItemType Directory -Path $destDir -Force | Out-Null
    Write-Host "✅ Created directory: $destDir" -ForegroundColor Green
}

# Copy all lesson JSON files
$sourceFiles = Get-ChildItem "public\data\json\optimized-lesson-*.json"
$copied = 0

foreach ($file in $sourceFiles) {
    Copy-Item $file.FullName -Destination $destDir -Force
    $copied++
}

Write-Host "✅ Copied $copied lesson files to dist folder" -ForegroundColor Green
Write-Host "📍 Files will be accessible at: /data/json/optimized-lesson-[NUMBER].json" -ForegroundColor Cyan
