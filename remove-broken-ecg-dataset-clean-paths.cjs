const fs = require('fs');
const path = require('path');

/**
 * Remove all references to non-existent /ecg/ecg_dataset_clean/ folder
 * This folder doesn't exist and causes 404 errors
 */

const filesToUpdate = [
  'src/data/simpleEventsData.ts',
  'src/data/simpleEventsData.js',
  'src/data/ecg-flash-mode-quizzes.ts',
  'src/data/ecg-quizzes-25.json',
  'src/data/ecg-quizzes-25.ts',
  'src/data/ecg-quizzes-26-50.json',
  'src/data/ecg-quizzes-26-50.ts',
  'src/data/localEventsData.ts',
  'src/data/videoQuizModules.ts'
];

function removeBrokenPaths() {
  console.log('🔍 Scanning for broken /ecg/ecg_dataset_clean/ references...\n');
  
  let totalFilesUpdated = 0;
  let totalLinesRemoved = 0;
  
  filesToUpdate.forEach(relativeFilePath => {
    const filePath = path.join(__dirname, relativeFilePath);
    
    if (!fs.existsSync(filePath)) {
      console.log(`⏭️  Skipping (not found): ${relativeFilePath}`);
      return;
    }
    
    let content = fs.readFileSync(filePath, 'utf8');
    const originalContent = content;
    
    // Count how many lines contain the broken path
    const brokenLines = content.split('\n').filter(line => 
      line.includes('/ecg/ecg_dataset_clean/')
    );
    
    if (brokenLines.length === 0) {
      console.log(`✅ Clean: ${relativeFilePath} (no broken paths)`);
      return;
    }
    
    console.log(`\n📝 Processing: ${relativeFilePath}`);
    console.log(`   Found ${brokenLines.length} lines with broken paths`);
    
    // Remove lines containing /ecg/ecg_dataset_clean/
    // We need to be smart about this - remove the entire line including commas
    const lines = content.split('\n');
    const updatedLines = [];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // If line contains broken path, skip it
      if (line.includes('/ecg/ecg_dataset_clean/')) {
        totalLinesRemoved++;
        console.log(`   ❌ Removing: ${line.trim().substring(0, 80)}...`);
        continue;
      }
      
      updatedLines.push(line);
    }
    
    content = updatedLines.join('\n');
    
    // Clean up any resulting issues from line removal
    // Fix double commas
    content = content.replace(/,\s*,/g, ',');
    // Fix trailing commas before closing brackets in arrays
    content = content.replace(/,(\s*)\]/g, '$1]');
    // Fix empty lines in arrays
    content = content.replace(/\[\s*,/g, '[');
    
    if (content !== originalContent) {
      fs.writeFileSync(filePath, content, 'utf8');
      totalFilesUpdated++;
      console.log(`   ✅ Updated successfully`);
    }
  });
  
  console.log('\n' + '='.repeat(60));
  console.log(`✨ Cleanup Complete!`);
  console.log(`📊 Files updated: ${totalFilesUpdated}`);
  console.log(`🗑️  Lines removed: ${totalLinesRemoved}`);
  console.log('='.repeat(60));
  console.log('\n⚠️  IMPORTANT: The /ecg/ecg_dataset_clean/ folder does not exist!');
  console.log('Available ECG folders are:');
  console.log('  - /ecg/clean_rhythm_ecg/');
  console.log('  - /ecg/medical_accurate/ (many migrated to Firebase)');
  console.log('  - /ecg/MI_ecg_database/ (many migrated to Firebase)');
  console.log('  - /ecg/ptbxl_12lead/');
  console.log('  - /ecg/teaching/');
}

removeBrokenPaths();
