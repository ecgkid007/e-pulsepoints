# Complete Lesson Analysis - Firebase Hosting
Write-Host "=== COMPREHENSIVE FIREBASE LESSON ANALYSIS ===" -ForegroundColor Cyan
Write-Host "Fetching all 84 lessons from Firebase Hosting...`n" -ForegroundColor Yellow

$results = @()
$errors = @()

# Fetch all lessons
1..84 | ForEach-Object {
    $num = $_
    try {
        $url = "https://ecgkid-pulsepoint.web.app/data/json/optimized-lesson-$num.json"
        $lesson = Invoke-RestMethod -Uri $url -ErrorAction Stop
        
        # Count units (slides with id like 'unit*-intro')
        $unitIntros = $lesson.content.slides | Where-Object { $_.id -like 'unit*-intro' }
        $unitCount = ($unitIntros | Measure-Object).Count
        
        # Count content types
        $slides = $lesson.content.slides
        $flashcards = ($slides | Where-Object { $_.type -eq 'flashcard' } | Measure-Object).Count
        $quizzes = ($slides | Where-Object { $_.type -eq 'quiz' } | Measure-Object).Count
        $accordions = ($slides | Where-Object { $_.type -eq 'accordion' } | Measure-Object).Count
        $tabs = ($slides | Where-Object { $_.type -eq 'tabs' } | Measure-Object).Count
        $youtube = ($slides | Where-Object { $_.type -eq 'youtube' } | Measure-Object).Count
        $audio = ($slides | Where-Object { $_.type -eq 'audio' } | Measure-Object).Count
        
        $results += [PSCustomObject]@{
            Lesson = $num
            Title = $lesson.title.Substring(0, [Math]::Min(50, $lesson.title.Length))
            Units = $unitCount
            TotalSlides = $slides.Count
            Flashcards = $flashcards
            Quizzes = $quizzes
            Accordions = $accordions
            Tabs = $tabs
            YouTube = $youtube
            Audio = $audio
            Has6Units = ($unitCount -eq 6)
            IsOptimized = ($unitCount -eq 6 -and $flashcards -gt 0)
        }
        
        Write-Host "✓ Lesson $num" -ForegroundColor Green -NoNewline
        Write-Host " - Units: $unitCount, Slides: $($slides.Count), Flashcards: $flashcards"
    }
    catch {
        $errors += $num
        Write-Host "✗ Lesson $num - Error" -ForegroundColor Red
    }
}

Write-Host "`n=== SUMMARY STATISTICS ===" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray

$total = $results.Count
$with6Units = ($results | Where-Object { $_.Has6Units }).Count
$withFlashcards = ($results | Where-Object { $_.Flashcards -gt 0 }).Count
$withQuizzes = ($results | Where-Object { $_.Quizzes -gt 0 }).Count
$withAccordions = ($results | Where-Object { $_.Accordions -gt 0 }).Count
$withTabs = ($results | Where-Object { $_.Tabs -gt 0 }).Count
$withYouTube = ($results | Where-Object { $_.YouTube -gt 0 }).Count
$withAudio = ($results | Where-Object { $_.Audio -gt 0 }).Count
$fullyOptimized = ($results | Where-Object { $_.IsOptimized }).Count

Write-Host "📊 Total Lessons Fetched: " -NoNewline -ForegroundColor White
Write-Host "$total/84" -ForegroundColor Green

Write-Host "`n--- STRUCTURE:" -ForegroundColor Yellow
Write-Host "   6-Unit Structure: $with6Units ($([Math]::Round($with6Units/$total*100, 1))` pct)" -ForegroundColor Cyan

Write-Host "`n--- INTERACTIVE CONTENT:" -ForegroundColor Yellow  
Write-Host "   Flashcards: $withFlashcards ($([Math]::Round($withFlashcards/$total*100, 1))` pct)" -ForegroundColor Magenta
Write-Host "   Quizzes: $withQuizzes ($([Math]::Round($withQuizzes/$total*100, 1))` pct)" -ForegroundColor Magenta
Write-Host "   Accordions: $withAccordions ($([Math]::Round($withAccordions/$total*100, 1))` pct)" -ForegroundColor Magenta
Write-Host "   Tabs: $withTabs ($([Math]::Round($withTabs/$total*100, 1))` pct)" -ForegroundColor Magenta

Write-Host "`n--- MULTIMEDIA:" -ForegroundColor Yellow
Write-Host "   YouTube Videos: $withYouTube ($([Math]::Round($withYouTube/$total*100, 1))` pct)" -ForegroundColor Green
Write-Host "   Audio Narration: $withAudio ($([Math]::Round($withAudio/$total*100, 1))` pct)" -ForegroundColor Green

Write-Host "`n--- FULLY OPTIMIZED:" -ForegroundColor Yellow
Write-Host "   6-Unit + Flashcards: $fullyOptimized ($([Math]::Round($fullyOptimized/$total*100, 1))` pct)" -ForegroundColor Green

Write-Host "`n=== DETAILED LESSON TABLE ===" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
$results | Format-Table -Property Lesson, Units, TotalSlides, Flashcards, Quizzes, Accordions, Tabs, YouTube, Audio -AutoSize

Write-Host "`n=== OPTIMIZATION STATUS ===" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray

Write-Host "`nFULLY OPTIMIZED LESSONS (6-Unit Structure WITH Flashcards):" -ForegroundColor Green
$optimizedLessons = $results | Where-Object { $_.IsOptimized } | Select-Object -ExpandProperty Lesson
if ($optimizedLessons.Count -gt 0) {
    Write-Host "   Lessons: $($optimizedLessons -join ', ')" -ForegroundColor Cyan
} else {
    Write-Host "   None" -ForegroundColor Red
}

Write-Host "`n6-UNIT STRUCTURE BUT NO FLASHCARDS:" -ForegroundColor Yellow
$sixUnitNoFlash = $results | Where-Object { $_.Has6Units -and $_.Flashcards -eq 0 } | Select-Object -ExpandProperty Lesson
if ($sixUnitNoFlash.Count -gt 0) {
    Write-Host "   Lessons: $($sixUnitNoFlash -join ', ')" -ForegroundColor Yellow
} else {
    Write-Host "   None" -ForegroundColor Green
}

Write-Host "`nBASIC LESSONS (No 6-Unit Structure):" -ForegroundColor Red
$basicLessons = $results | Where-Object { -not $_.Has6Units } | Select-Object -ExpandProperty Lesson
if ($basicLessons.Count -gt 0) {
    Write-Host "   Count: $($basicLessons.Count) lessons"
    Write-Host "   Lessons: $($basicLessons -join ', ')" -ForegroundColor DarkGray
} else {
    Write-Host "   None - All lessons optimized!" -ForegroundColor Green
}

Write-Host "`n=== SLIDE COUNT ANALYSIS ===" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray

$avgSlides = [Math]::Round(($results | Measure-Object -Property TotalSlides -Average).Average, 1)
$maxSlides = ($results | Measure-Object -Property TotalSlides -Maximum).Maximum
$minSlides = ($results | Measure-Object -Property TotalSlides -Minimum).Minimum

Write-Host "   • Average Slides per Lesson: " -NoNewline
Write-Host "$avgSlides" -ForegroundColor Cyan
Write-Host "   • Maximum Slides: " -NoNewline
Write-Host "$maxSlides" -ForegroundColor Green
Write-Host "   • Minimum Slides: " -NoNewline
Write-Host "$minSlides" -ForegroundColor Red

Write-Host "`n=== CONTENT RICHNESS BREAKDOWN ===" -ForegroundColor Cyan
Write-Host "----------------------------------------------" -ForegroundColor DarkGray

$rich = ($results | Where-Object { $_.Flashcards -gt 0 -and $_.Quizzes -gt 0 -and $_.Accordions -gt 0 }).Count
$moderate = ($results | Where-Object { ($_.Flashcards -gt 0 -or $_.Quizzes -gt 0) -and $_.TotalSlides -ge 20 }).Count
$basic = ($results | Where-Object { $_.Flashcards -eq 0 -and $_.Quizzes -eq 0 -and $_.TotalSlides -lt 20 }).Count

Write-Host "   Rich Content (Flashcards + Quizzes + Accordions): $rich lessons" -ForegroundColor Green
Write-Host "   Moderate Content (Some interactive + 20+ slides): $moderate lessons" -ForegroundColor Yellow
Write-Host "   Basic Content (<20 slides, no interactivity): $basic lessons" -ForegroundColor Red

if ($errors.Count -gt 0) {
    Write-Host "`n⚠️  Failed to fetch: " -NoNewline -ForegroundColor Red
    Write-Host ($errors -join ', ') -ForegroundColor DarkGray
}

Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host "Analysis Complete! ✨" -ForegroundColor Green
