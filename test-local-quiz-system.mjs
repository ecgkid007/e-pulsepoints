// Test script to verify the local-first quiz system
import fs from 'fs';
import path from 'path';

console.log('🧪 Testing Local-First ECG Quiz System');
console.log('=====================================\n');

// Test 1: Verify local quiz data file exists
console.log('📋 Test 1: Local Quiz Data File');
const localQuizPath = './src/data/localECGQuizzes.ts';
if (fs.existsSync(localQuizPath)) {
  console.log('✅ Local quiz data file exists:', localQuizPath);
  const stats = fs.statSync(localQuizPath);
  console.log(`📄 File size: ${(stats.size / 1024).toFixed(2)} KB`);
} else {
  console.log('❌ Local quiz data file not found!');
  process.exit(1);
}

// Test 2: Verify image directory structure
console.log('\n📁 Test 2: Image Directory Structure');
const bestEcgImagesDir = './public/ecg/best_ecg_images';
if (fs.existsSync(bestEcgImagesDir)) {
  const imageFiles = fs.readdirSync(bestEcgImagesDir)
    .filter(file => file.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/i));
  console.log(`✅ Found ${imageFiles.length} images in best_ecg_images`);
  console.log('📷 Sample images:');
  imageFiles.slice(0, 5).forEach((file, index) => {
    console.log(`   ${index + 1}. ${file}`);
  });
} else {
  console.log('❌ best_ecg_images directory not found!');
}

// Test 3: Import and validate local quiz data (simulation)
console.log('\n🔍 Test 3: Local Quiz Data Structure');
try {
  // Read the TypeScript file content
  const tsContent = fs.readFileSync(localQuizPath, 'utf8');
  
  // Extract quiz counts from content
  const flashMatch = tsContent.match(/flashCount":\s*(\d+)/);
  const boostMatch = tsContent.match(/boostCount":\s*(\d+)/);
  const totalMatch = tsContent.match(/totalQuizzes":\s*(\d+)/);
  
  if (flashMatch && boostMatch && totalMatch) {
    const flashCount = parseInt(flashMatch[1]);
    const boostCount = parseInt(boostMatch[1]);
    const totalCount = parseInt(totalMatch[1]);
    
    console.log(`✅ Flash Mode quizzes: ${flashCount}`);
    console.log(`✅ Boost Mode quizzes: ${boostCount}`);
    console.log(`✅ Total quizzes: ${totalCount}`);
    
    if (flashCount === 50 && boostCount === 50 && totalCount === 100) {
      console.log('✅ Quiz distribution is correct!');
    } else {
      console.log('⚠️ Quiz distribution may need adjustment');
    }
  } else {
    console.log('❌ Could not parse quiz counts from file');
  }
  
  // Check for local quiz structure
  if (tsContent.includes('LocalECGQuiz') && 
      tsContent.includes('getLocalQuizzesByMode') && 
      tsContent.includes('hasLocalQuizzesRemaining')) {
    console.log('✅ Local quiz helper functions are defined');
  } else {
    console.log('❌ Missing local quiz helper functions');
  }
  
} catch (error) {
  console.log('❌ Error reading local quiz data:', error.message);
}

// Test 4: Verify ECGSimulator integration points
console.log('\n🔧 Test 4: ECGSimulator Integration');
const simulatorPath = './src/components/ECGSimulator.tsx';
if (fs.existsSync(simulatorPath)) {
  const simulatorContent = fs.readFileSync(simulatorPath, 'utf8');
  
  const integrationChecks = [
    {
      check: 'Import statement',
      pattern: /import.*getLocalQuizzesByMode.*hasLocalQuizzesRemaining.*from.*localECGQuizzes/,
      found: simulatorContent.match(/import.*getLocalQuizzesByMode.*hasLocalQuizzesRemaining.*from.*localECGQuizzes/)
    },
    {
      check: 'Flash mode local logic',
      pattern: /hasLocalQuizzesRemaining\('flash'/,
      found: simulatorContent.match(/hasLocalQuizzesRemaining\('flash'/)
    },
    {
      check: 'Boost mode local logic', 
      pattern: /hasLocalQuizzesRemaining\('boost'/,
      found: simulatorContent.match(/hasLocalQuizzesRemaining\('boost'/)
    },
    {
      check: 'Image path support',
      pattern: /imagePath.*imageUrl/,
      found: simulatorContent.match(/imagePath.*imageUrl/)
    }
  ];
  
  integrationChecks.forEach(({ check, found }) => {
    if (found) {
      console.log(`✅ ${check}: Found`);
    } else {
      console.log(`❌ ${check}: Missing`);
    }
  });
} else {
  console.log('❌ ECGSimulator.tsx not found!');
}

// Test 5: Simulate quiz generation flow
console.log('\n🎯 Test 5: Quiz Generation Flow Simulation');
console.log('📝 Expected behavior:');
console.log('   Flash Mode:');
console.log('   - Questions 1-50: Local images from /ecg/best_ecg_images/');
console.log('   - Questions 51+: Firebase quizzes');
console.log('   Boost Mode:');
console.log('   - Questions 1-50: Local images from /ecg/best_ecg_images/');
console.log('   - Questions 51+: Firebase quizzes');

console.log('\n🎉 Local-First ECG Quiz System Test Complete!');
console.log('\n💡 Next steps:');
console.log('   1. Start the development server: npm run dev');
console.log('   2. Test Flash Mode in ECG Simulator');
console.log('   3. Test Boost Mode in ECG Simulator');
console.log('   4. Verify local images load properly');
console.log('   5. Check console logs for quiz source tracking');