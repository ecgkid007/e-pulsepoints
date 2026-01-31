# Comprehensive Lesson Analysis Script

Write-Host "=== COMPREHENSIVE MODULE 1 LESSON ANALYSIS ===" -ForegroundColor Cyan
Write-Host ""

$summary = @()

1..10 | ForEach-Object {
    $num = $_
    $json = Get-Content "public\data\json\optimized-lesson-$num.json" -Raw | ConvertFrom-Json
    
    Write-Host "--- LESSON $num - $($json.title) ---" -ForegroundColor Yellow
    
    # Check units
    $units = $json.content.slides | Where-Object { $_.id -like 'unit*-intro' }
    Write-Host "Units: $($units.Count)"
    
    # Get content types
    $slideTypes = $json.content.slides | Group-Object type | Sort-Object Name
    Write-Host "Content Types:"
    $slideTypes | ForEach-Object { 
        Write-Host "  $($_.Name): $($_.Count)" 
    }
    
    # Check required elements
    $hasFlashcard = ($json.content.slides | Where-Object { $_.type -eq 'flashcard' }).Count -gt 0
    $hasAccordion = ($json.content.slides | Where-Object { $_.type -eq 'accordion' }).Count -gt 0
    $hasQuiz = ($json.content.slides | Where-Object { $_.type -eq 'quiz' }).Count -gt 0
    $hasTabs = ($json.content.slides | Where-Object { $_.type -eq 'tabs' }).Count -gt 0
    $hasSteps = ($json.content.slides | Where-Object { $_.type -eq 'steps' }).Count -gt 0
    $hasYoutube = ($json.content.slides | Where-Object { $_.type -eq 'youtube' }).Count -gt 0
    $hasAudio = ($json.content.slides | Where-Object { $_.type -eq 'audio' }).Count -gt 0
    
    Write-Host "Required Elements Check:" -ForegroundColor White
    Write-Host "  6-Unit Structure: $(if ($units.Count -eq 6) { '[YES]' } else { '[NO] (' + $units.Count + ' units)' })"
    Write-Host "  Flashcards: $(if ($hasFlashcard) { '[YES]' } else { '[NO]' })"
    Write-Host "  Accordion: $(if ($hasAccordion) { '[YES]' } else { '[NO]' })"
    Write-Host "  Quiz: $(if ($hasQuiz) { '[YES]' } else { '[NO]' })"
    Write-Host "  Tabs: $(if ($hasTabs) { '[YES]' } else { '[NO]' })"
    Write-Host "  Steps: $(if ($hasSteps) { '[YES]' } else { '[NO]' })"
    Write-Host "  YouTube: $(if ($hasYoutube) { '[YES]' } else { '[NO]' })"
    Write-Host "  Audio: $(if ($hasAudio) { '[YES]' } else { '[NO]' })"
    Write-Host ""
    
    # Add to summary
    $summary += [PSCustomObject]@{
        Lesson = $num
        Title = $json.title
        Units = $units.Count
        Slides = $json.content.slides.Count
        Has6Units = $units.Count -eq 6
        HasFlashcard = $hasFlashcard
        HasAccordion = $hasAccordion
        HasQuiz = $hasQuiz
        HasTabs = $hasTabs
        HasSteps = $hasSteps
        HasYoutube = $hasYoutube
        HasAudio = $hasAudio
    }
}

Write-Host "=== SUMMARY TABLE ===" -ForegroundColor Cyan
Write-Host ""
$summary | Format-Table -Property Lesson, Units, Slides, Has6Units, HasFlashcard, HasAccordion, HasQuiz, HasTabs, HasSteps, HasYoutube, HasAudio -AutoSize

# Count lessons with all elements
$with6Units = ($summary | Where-Object { $_.Has6Units }).Count
$withFlashcard = ($summary | Where-Object { $_.HasFlashcard }).Count
$withAccordion = ($summary | Where-Object { $_.HasAccordion }).Count
$withQuiz = ($summary | Where-Object { $_.HasQuiz }).Count
$withTabs = ($summary | Where-Object { $_.HasTabs }).Count
$withSteps = ($summary | Where-Object { $_.HasSteps }).Count
$withYoutube = ($summary | Where-Object { $_.HasYoutube }).Count
$withAudio = ($summary | Where-Object { $_.HasAudio }).Count

Write-Host "=== COVERAGE STATISTICS ===" -ForegroundColor Cyan
Write-Host "Lessons with 6-Unit Structure: $with6Units/10"
Write-Host "Lessons with Flashcards: $withFlashcard/10"
Write-Host "Lessons with Accordion: $withAccordion/10"
Write-Host "Lessons with Quiz: $withQuiz/10"
Write-Host "Lessons with Tabs: $withTabs/10"
Write-Host "Lessons with Steps: $withSteps/10"
Write-Host "Lessons with YouTube: $withYoutube/10"
Write-Host "Lessons with Audio: $withAudio/10"
