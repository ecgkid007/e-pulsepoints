# Script to remove static lesson imports from ECGMasterHub.tsx

$file = "c:\Users\rajka\Desktop\My App\ecgkid-pulsepoints-fresh\src\components\ECGMasterHub.tsx"
$content = Get-Content $file -Raw

# Remove all the individual if (lessonId === 'module-X-lesson-Y') blocks
# and replace with a single dynamic loader call

# Pattern to match: from line 173 to line 917 - all the lesson-specific checks
# We'll replace this entire section with a single function call

$pattern = @'
      // Use enhanced lesson for module-1-lesson-2(.*?)// For other lessons, create a complete lesson with default properties
'@

$replacement = @'
      // Load all lessons dynamically from Firebase JSON
      // Extract lesson number from lesson ID
      const lessonNumber = getLessonNumberFromId(lessonId);
      
      if (lessonNumber && lessonNumber >= 2 && lessonNumber <= 84) {
        try {
          // Load from Firebase asynchronously - this will be called on-demand
          console.log(`🔄 Will load lesson ${lessonNumber} from Firebase for ${lessonId}`);
          // Return a placeholder that will trigger dynamic loading when accessed
          return {
            id: lessonId,
            moduleId: `module-${index + 1}`,
            title: lesson.title,
            description: lesson.description,
            order: lessonIndex + 1,
            estimatedTime: lesson.estimatedTime || 15,
            content: { type: 'mixed', slides: [] },
            tasks: [],
            _needsLoad: true, // Flag to indicate this needs dynamic loading
            _lessonNumber: lessonNumber
          } as Lesson;
        } catch (error) {
          console.warn(`Error preparing lesson ${lessonNumber}:`, error);
        }
      }
      
      // For other lessons, create a complete lesson with default properties
'@

$newContent = $content -replace $pattern, $replacement, 'Singleline'

# Save the modified content
Set-Content -Path $file -Value $newContent -NoNewline

Write-Host "✅ Removed static lesson imports from ECGMasterHub.tsx"
Write-Host "File has been updated to use dynamic loading"
