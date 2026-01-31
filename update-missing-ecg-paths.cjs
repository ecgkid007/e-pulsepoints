const fs = require('fs');
const path = require('path');

console.log('🔄 Updating MISSING ECG image paths with Firebase URLs...\n');

// Files to update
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

// Additional mappings extracted from ECGSimulator.tsx
// These were in ECGSimulator but had different names in the original mapping
const mapping = {
  "/ecg/medical_accurate/first_degree_av_block_60bpm_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237073316_first_degree_av_block_60bpm_1.png?alt=media&token=cd0ac0c0-84ea-4be2-bbb0-889503e5789b",
  "/ecg/medical_accurate/first_degree_av_block_70bpm_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237075551_first_degree_av_block_70bpm_2.png?alt=media&token=9535d749-9331-44c9-b2df-8a8a53188c0b",
  "/ecg/medical_accurate/first_degree_av_block_80bpm_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237077735_first_degree_av_block_80bpm_3.png?alt=media&token=d3fb397f-580d-4434-8803-4430cd499a14",
  "/ecg/medical_accurate/supraventricular_tachycardia_160bpm_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237066631_supraventricular_tachycardia_160bpm_1.png?alt=media&token=bf9efb10-c310-474c-8d4d-e48fa1af65d2",
  "/ecg/medical_accurate/supraventricular_tachycardia_200bpm_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237071165_supraventricular_tachycardia_200bpm_3.png?alt=media&token=3800612c-2689-4273-a26b-afbabb10a61c"
};

let totalReplacements = 0;
const filesUpdated = [];

// Process each file
filesToUpdate.forEach(filePath => {
  const fullPath = path.join(__dirname, filePath);
  
  // Check if file exists
  if (!fs.existsSync(fullPath)) {
    console.log(`⚠️  Skipping ${filePath} - file not found`);
    return;
  }

  console.log(`\n📝 Processing ${filePath}...`);
  
  // Read file content
  let content = fs.readFileSync(fullPath, 'utf8');
  let fileReplacements = 0;
  
  // Replace each local path with Firebase URL
  Object.entries(mapping).forEach(([oldPath, firebaseUrl]) => {
    const escapedOldPath = oldPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    
    // Try different quote styles
    const patterns = [
      new RegExp(`'${escapedOldPath}'`, 'g'),
      new RegExp(`"${escapedOldPath}"`, 'g'),
      new RegExp(`\`${escapedOldPath}\``, 'g')
    ];
    
    patterns.forEach(pattern => {
      const matches = content.match(pattern);
      if (matches) {
        const quote = pattern.source.charAt(0);
        content = content.replace(pattern, `${quote}${firebaseUrl}${quote}`);
        fileReplacements += matches.length;
      }
    });
  });
  
  if (fileReplacements > 0) {
    // Write updated content back to file
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`✅ Updated ${filePath} - ${fileReplacements} replacements`);
    filesUpdated.push(filePath);
    totalReplacements += fileReplacements;
  } else {
    console.log(`ℹ️  No changes needed in ${filePath}`);
  }
});

console.log('\n' + '='.repeat(60));
console.log('📊 Update Summary:');
console.log('='.repeat(60));
console.log(`Total files processed: ${filesToUpdate.length}`);
console.log(`Files updated: ${filesUpdated.length}`);
console.log(`Total replacements: ${totalReplacements}`);
console.log('\n✅ Missing paths migration complete!');

if (filesUpdated.length > 0) {
  console.log('\n📂 Updated files:');
  filesUpdated.forEach(file => console.log(`   - ${file}`));
}
