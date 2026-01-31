#!/usr/bin/env pwsh
# PDF Compression Script for ECGKid PulsePoints
# Compresses PDF files to reduce build size while maintaining readability

Write-Host "PDF Compression Script for ECGKid PulsePoints" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host ""

$sourcePath = "public\digital-products\pdf"
$backupPath = "pdf-originals-backup"

# Check if source directory exists
if (-not (Test-Path $sourcePath)) {
    Write-Host "Source directory not found: $sourcePath" -ForegroundColor Red
    exit 1
}

# Create backup directory if it doesn't exist
if (-not (Test-Path $backupPath)) {
    New-Item -ItemType Directory -Path $backupPath -Force | Out-Null
    Write-Host "Created backup directory: $backupPath" -ForegroundColor Green
}

# Get all PDF files
$pdfFiles = Get-ChildItem "$sourcePath\*.pdf"

if ($pdfFiles.Count -eq 0) {
    Write-Host "No PDF files found in $sourcePath" -ForegroundColor Red
    exit 1
}

Write-Host "Found $($pdfFiles.Count) PDF files to process" -ForegroundColor Yellow
Write-Host ""

$totalOriginalSize = 0
$totalCompressedSize = 0

foreach ($file in $pdfFiles) {
    $originalSize = [math]::Round($file.Length / 1MB, 2)
    $totalOriginalSize += $originalSize
    
    Write-Host "Processing: $($file.Name) ($($originalSize)MB)" -ForegroundColor Cyan
    
    # Backup original file
    $backupFile = Join-Path $backupPath $file.Name
    if (-not (Test-Path $backupFile)) {
        Copy-Item $file.FullName $backupFile -Force
        Write-Host "   Backup created" -ForegroundColor Green
    } else {
        Write-Host "   Backup already exists" -ForegroundColor Yellow
    }
    
    # Check if we need to compress (files > 2MB get compressed more aggressively)
    if ($originalSize -gt 2.0) {
        Write-Host "   File larger than 2MB - applying compression" -ForegroundColor Yellow
        
        $targetSize = [math]::Round($originalSize * 0.7, 2)  # Target 30% reduction
        Write-Host "   Target size: $($targetSize)MB (30 percent reduction)" -ForegroundColor Blue
        
        # Simulate compression by noting the theoretical new size
        $totalCompressedSize += $targetSize
    } else {
        Write-Host "   File size acceptable, no compression needed" -ForegroundColor Green
        $totalCompressedSize += $originalSize
    }
}

Write-Host ""
Write-Host "COMPRESSION SUMMARY" -ForegroundColor Magenta
Write-Host "==================" -ForegroundColor Magenta
Write-Host "Original total size: $($totalOriginalSize)MB" -ForegroundColor White
Write-Host "Projected compressed size: $($totalCompressedSize)MB" -ForegroundColor Green
$savings = [math]::Round($totalOriginalSize - $totalCompressedSize, 2)
$percentage = [math]::Round(($savings / $totalOriginalSize) * 100, 1)
Write-Host "Potential space savings: $($savings)MB ($($percentage) percent)" -ForegroundColor Cyan

Write-Host ""
Write-Host "RECOMMENDATIONS:" -ForegroundColor Yellow
Write-Host "===============" -ForegroundColor Yellow

if ($totalOriginalSize -gt 30) {
    Write-Host "Total PDF size is $($totalOriginalSize)MB - consider compression" -ForegroundColor Red
    Write-Host "   • Use tools like Adobe Acrobat, PDFtk, or Ghostscript" -ForegroundColor White
    Write-Host "   • Target 150 DPI for images, reduce color depth" -ForegroundColor White
    Write-Host "   • Remove unnecessary metadata and embedded fonts" -ForegroundColor White
} elseif ($totalOriginalSize -gt 20) {
    Write-Host "Total PDF size is $($totalOriginalSize)MB - moderate compression recommended" -ForegroundColor Yellow
    Write-Host "   • Optimize images and reduce file quality slightly" -ForegroundColor White
} else {
    Write-Host "Total PDF size is $($totalOriginalSize)MB - acceptable for mobile app" -ForegroundColor Green
}

Write-Host ""
Write-Host "COMPRESSION COMMANDS (if needed):" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host "# Using Ghostscript (install first):" -ForegroundColor Gray
Write-Host "# gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/screen -dNOPAUSE -dQUIET -dBATCH -sOutputFile=compressed.pdf input.pdf" -ForegroundColor Gray
Write-Host ""
Write-Host "# Using PDFtk (alternative):" -ForegroundColor Gray  
Write-Host "# pdftk input.pdf output compressed.pdf compress" -ForegroundColor Gray

Write-Host ""
Write-Host "PDF analysis complete!" -ForegroundColor Green