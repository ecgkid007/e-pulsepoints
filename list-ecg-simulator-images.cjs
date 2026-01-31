const fs = require('fs');
const path = require('path');

console.log('🔍 Analyzing ECG Simulator Image Usage...\n');

// Read ECGSimulator.tsx to extract ECG_IMAGE_LIBRARY
const simulatorPath = path.join(__dirname, 'src/components/ECGSimulator.tsx');
const simulatorContent = fs.readFileSync(simulatorPath, 'utf-8');

// Extract ECG_IMAGE_LIBRARY object
const libraryMatch = simulatorContent.match(/export const ECG_IMAGE_LIBRARY = \{([\s\S]*?)\n\};/);
if (!libraryMatch) {
  console.error('❌ Could not find ECG_IMAGE_LIBRARY in ECGSimulator.tsx');
  process.exit(1);
}

const libraryContent = libraryMatch[1];

// Extract all image paths
const imagePathRegex = /'(\/ecg\/[^']+)'/g;
const imagePaths = [];
let match;

while ((match = imagePathRegex.exec(libraryContent)) !== null) {
  imagePaths.push(match[1]);
}

console.log(`✅ Found ${imagePaths.length} unique image paths in ECG_IMAGE_LIBRARY\n`);

// Categorize by folder
const byFolder = {};
imagePaths.forEach(imagePath => {
  const parts = imagePath.split('/');
  // /ecg/medical_accurate/... or /ecg/MI_ecg_database/Anterior_wall_MI/...
  const folder = parts.slice(0, 3).join('/'); // /ecg/medical_accurate or /ecg/MI_ecg_database
  if (!byFolder[folder]) {
    byFolder[folder] = [];
  }
  byFolder[folder].push(imagePath);
});

// Display categorized results
console.log('📁 Images by Folder:\n');
Object.keys(byFolder).sort().forEach(folder => {
  console.log(`${folder}/ (${byFolder[folder].length} images)`);
});

console.log('\n📊 Detailed Breakdown:\n');

// Medical Accurate folder
const medicalAccurate = imagePaths.filter(p => p.includes('/medical_accurate/'));
console.log(`1️⃣  /ecg/medical_accurate/ - ${medicalAccurate.length} images`);
console.log('   Used for: Normal rhythms, bradycardia, tachycardia, AFib, VTach, bundle branch blocks, etc.\n');

// MI Database
const miDatabase = imagePaths.filter(p => p.includes('/MI_ecg_database/'));
console.log(`2️⃣  /ecg/MI_ecg_database/ - ${miDatabase.length} images`);

// Break down MI by subfolder
const miBySubfolder = {};
miDatabase.forEach(imagePath => {
  const parts = imagePath.split('/');
  const subfolder = parts[3]; // Anterior_wall_MI, etc.
  if (!miBySubfolder[subfolder]) {
    miBySubfolder[subfolder] = [];
  }
  miBySubfolder[subfolder].push(imagePath);
});

Object.keys(miBySubfolder).sort().forEach(subfolder => {
  console.log(`   - ${subfolder}/ (${miBySubfolder[subfolder].length} images)`);
});

console.log('\n');

// Check for any other folders
const otherFolders = imagePaths.filter(p => !p.includes('/medical_accurate/') && !p.includes('/MI_ecg_database/'));
if (otherFolders.length > 0) {
  console.log(`3️⃣  Other folders - ${otherFolders.length} images:`);
  otherFolders.forEach(p => console.log(`   - ${p}`));
  console.log('\n');
}

// Save complete list to file
const outputData = {
  totalImages: imagePaths.length,
  folders: {
    medical_accurate: medicalAccurate,
    mi_database: miDatabase,
    other: otherFolders
  },
  allPaths: imagePaths
};

const outputPath = path.join(__dirname, 'ecg-simulator-images.json');
fs.writeFileSync(outputPath, JSON.stringify(outputData, null, 2));
console.log(`💾 Saved complete image list to: ${outputPath}\n`);

// Generate summary for Firebase migration
console.log('🔥 Firebase Migration Summary:\n');
console.log(`Total ECG images to migrate: ${imagePaths.length}`);
console.log(`Storage categories needed:`);
console.log(`  - ecg-images/medical-accurate/ (${medicalAccurate.length} images)`);
console.log(`  - ecg-images/mi-database/ (${miDatabase.length} images)`);
if (otherFolders.length > 0) {
  console.log(`  - ecg-images/other/ (${otherFolders.length} images)`);
}

console.log('\n📋 All Image Paths:');
console.log('=====================================');
imagePaths.forEach((imgPath, idx) => {
  console.log(`${(idx + 1).toString().padStart(3, '0')}. ${imgPath}`);
});

console.log('\n✅ Analysis complete!');
