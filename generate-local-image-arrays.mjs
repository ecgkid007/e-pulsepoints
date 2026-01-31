// Generate local ECG image arrays for ECGSimulator
// This script helps create the image arrays for local loading

import fs from 'fs';
import path from 'path';

const bestEcgPath = './public/ecg/best_ecg_images';
const miEcgPath = './public/ecg/MI_ecg_database';

// Check if directories exist
if (!fs.existsSync(bestEcgPath)) {
  console.log('❌ Directory does not exist:', bestEcgPath);
  console.log('📁 Creating directory structure...');
  fs.mkdirSync(bestEcgPath, { recursive: true });
}

if (!fs.existsSync(miEcgPath)) {
  console.log('❌ Directory does not exist:', miEcgPath);
  console.log('📁 Creating directory structure...');
  fs.mkdirSync(miEcgPath, { recursive: true });
}

// Generate image arrays
let bestEcgImages = [];
let miEcgImages = [];

// Check for existing files
if (fs.existsSync(bestEcgPath)) {
  const bestFiles = fs.readdirSync(bestEcgPath)
    .filter(file => file.match(/\.(jpg|jpeg|png|gif)$/i))
    .map(file => `/ecg/best_ecg_images/${file}`);
  
  console.log(`\n📂 Found ${bestFiles.length} images in best_ecg_images:`);
  bestFiles.forEach(file => console.log(`   ${file}`));
  bestEcgImages = bestFiles;
}

if (fs.existsSync(miEcgPath)) {
  const miFiles = fs.readdirSync(miEcgPath)
    .filter(file => file.match(/\.(jpg|jpeg|png|gif)$/i))
    .map(file => `/ecg/MI_ecg_database/${file}`);
    
  console.log(`\n📂 Found ${miFiles.length} images in MI_ecg_database:`);
  miFiles.forEach(file => console.log(`   ${file}`));
  miEcgImages = miFiles;
}

// Generate TypeScript arrays
const generateTSArray = (arrayName, images) => {
  return `const ${arrayName} = [\n  '${images.join("',\n  '")}'\n];`;
};

console.log('\n🔧 TypeScript arrays for ECGSimulator.tsx:\n');

if (bestEcgImages.length > 0) {
  console.log('// Best ECG Images Array:');
  console.log(generateTSArray('BEST_ECG_IMAGES', bestEcgImages));
  console.log('');
}

if (miEcgImages.length > 0) {
  console.log('// MI ECG Database Array:');
  console.log(generateTSArray('MI_ECG_DATABASE', miEcgImages));
  console.log('');
}

// Create sample images if directories are empty
if (bestEcgImages.length === 0) {
  console.log('\n📝 Best ECG Images directory is empty. Sample array:');
  const sampleBest = Array.from({length: 50}, (_, i) => `/ecg/best_ecg_images/ecg${i+1}.jpg`);
  console.log(generateTSArray('BEST_ECG_IMAGES', sampleBest));
}

if (miEcgImages.length === 0) {
  console.log('\n📝 MI ECG Database directory is empty. Sample array:');
  const sampleMI = [
    '/ecg/MI_ecg_database/anterior_mi_1.jpg',
    '/ecg/MI_ecg_database/anterior_mi_2.jpg',
    '/ecg/MI_ecg_database/inferior_mi_1.jpg',
    '/ecg/MI_ecg_database/inferior_mi_2.jpg',
    '/ecg/MI_ecg_database/lateral_mi_1.jpg',
    '/ecg/MI_ecg_database/lateral_mi_2.jpg',
    '/ecg/MI_ecg_database/posterior_mi_1.jpg',
    '/ecg/MI_ecg_database/stemi_1.jpg',
    '/ecg/MI_ecg_database/nstemi_1.jpg',
    '/ecg/MI_ecg_database/acute_mi_1.jpg'
  ];
  console.log(generateTSArray('MI_ECG_DATABASE', sampleMI));
}

console.log('\n✅ Local image loading setup complete!');
console.log('\n📋 Implementation Summary:');
console.log('1. First 50 Flash Mode questions → use BEST_ECG_IMAGES');
console.log('2. First 50 Boost Mode questions → use MI_ECG_DATABASE');
console.log('3. After 50 questions in each mode → switch to Firebase');
console.log('4. Other modes (Practice, Challenge, etc.) → unchanged');