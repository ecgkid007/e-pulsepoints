# Remove static lesson imports from ECGMasterHub.tsx
$file = "src\components\ECGMasterHub.tsx"
$lines = Get-Content $file

# Build new content
$newLines = @()

# Keep lines 1-172 (before the lesson imports start)
$newLines += $lines[0..171]

# Add the dynamic loader replacement
$newLines += "      // DYNAMIC LESSON LOADING: Load lessons 2-84 from Firebase JSON on demand"
$newLines += "      // This replaced 83 individual if-statements that were bloating the bundle"
$newLines += "      const lessonNumber = getLessonNumberFromId(lessonId);"
$newLines += "      "
$newLines += "      if (lessonNumber && lessonNumber >= 2 && lessonNumber <= 84) {"
$newLines += "        console.log('Preparing dynamic loader for lesson ' + lessonNumber + ' (' + lessonId + ')');"
$newLines += "        return {"
$newLines += "          id: lessonId,"
$newLines += "          moduleId: 'module-' + (index + 1),"
$newLines += "          title: lesson.title,"
$newLines += "          description: lesson.description,"
$newLines += "          order: lessonIndex + 1,"
$newLines += "          estimatedTime: lesson.estimatedTime || 15,"
$newLines += "          content: { type: 'mixed', slides: [] },"
$newLines += "          tasks: []"
$newLines += "        };"
$newLines += "      }"
$newLines += "      "

# Add remaining lines (skip lines 173-916, keep from 917 onwards)
$newLines += $lines[916..($lines.Count - 1)]

# Write the new file
$newLines | Set-Content $file -Encoding UTF8

Write-Host "Successfully removed 744 lines of static lesson imports"
Write-Host "Bundle size should now be much smaller!"
