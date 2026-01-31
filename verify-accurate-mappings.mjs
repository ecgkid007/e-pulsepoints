// Verification script for accurate ECG quiz mappings
import fs from 'fs';

console.log('🔍 Verifying Accurate ECG Quiz Mappings');
console.log('=======================================\n');

// Read the generated quiz data
const quizData = fs.readFileSync('./src/data/localECGQuizzes.ts', 'utf8');

// Extract quiz mappings using regex
const mappingMatches = quizData.match(/"imagePath":\s*"([^"]+)"[\s\S]*?"correctAnswer":\s*"([^"]+)"/g);

if (mappingMatches) {
  console.log(`📊 Found ${mappingMatches.length} quiz mappings\n`);
  
  // Parse each mapping
  const mappings = mappingMatches.map(match => {
    const imageMatch = match.match(/"imagePath":\s*"([^"]+)"/);
    const answerMatch = match.match(/"correctAnswer":\s*"([^"]+)"/);
    
    if (imageMatch && answerMatch) {
      const imagePath = imageMatch[1];
      const filename = imagePath.split('/').pop();
      const correctAnswer = answerMatch[1];
      
      return { filename, correctAnswer };
    }
    return null;
  }).filter(Boolean);
  
  // Group by unique image-answer pairs
  const uniqueMappings = {};
  mappings.forEach(mapping => {
    if (!uniqueMappings[mapping.filename]) {
      uniqueMappings[mapping.filename] = mapping.correctAnswer;
    }
  });
  
  console.log('🎯 Image → Quiz Content Mappings:');
  console.log('================================');
  
  Object.entries(uniqueMappings).forEach(([filename, answer], index) => {
    // Check if mapping looks correct based on filename
    const isAccurate = checkMappingAccuracy(filename, answer);
    const emoji = isAccurate ? '✅' : '❌';
    
    console.log(`${emoji} ${index + 1}. ${filename}`);
    console.log(`     └── ${answer}`);
  });
  
  const accurateCount = Object.entries(uniqueMappings).filter(([filename, answer]) => 
    checkMappingAccuracy(filename, answer)
  ).length;
  
  console.log(`\n📈 Accuracy Summary:`);
  console.log(`   Total images: ${Object.keys(uniqueMappings).length}`);
  console.log(`   Accurate mappings: ${accurateCount}`);
  console.log(`   Accuracy rate: ${((accurateCount / Object.keys(uniqueMappings).length) * 100).toFixed(1)}%`);
  
  if (accurateCount === Object.keys(uniqueMappings).length) {
    console.log('\n🎉 Perfect! All image-quiz mappings are accurate!');
  } else {
    console.log('\n⚠️ Some mappings may need review.');
  }
} else {
  console.log('❌ No quiz mappings found in file');
}

// Function to check if mapping is accurate based on filename
function checkMappingAccuracy(filename, answer) {
  const fn = filename.toLowerCase();
  const ans = answer.toLowerCase();
  
  // Check common patterns
  if (fn.includes('afib') && ans.includes('atrial fibrillation')) return true;
  if (fn.includes('flutter') && ans.includes('atrial flutter')) return true;
  if (fn.includes('awmi') && ans.includes('anterior')) return true;
  if (fn.includes('tamponade') && ans.includes('tamponade')) return true;
  if (fn.includes('complete-heart-block') && ans.includes('complete')) return true;
  if (fn.includes('dcmp') && ans.includes('cardiomyopathy')) return true;
  if (fn.includes('early-repolarization') && ans.includes('repolarization')) return true;
  if (fn.includes('electrical-alterans') && ans.includes('alternans')) return true;
  if (fn.includes('rbbb') && ans.includes('right bundle')) return true;
  if (fn.includes('lateral') && ans.includes('lateral')) return true;
  if (fn.includes('lbbb') && ans.includes('left bundle')) return true;
  if (fn.includes('long_qt') && ans.includes('long qt')) return true;
  if (fn.includes('monomorphic-vt') && ans.includes('ventricular tachycardia')) return true;
  if (fn.includes('pea') && ans.includes('pea') || ans.includes('pulseless')) return true;
  if (fn.includes('posterior') && ans.includes('posterior')) return true;
  if (fn.includes('mobitz') && ans.includes('mobitz')) return true;
  if (fn.includes('svt') && ans.includes('supraventricular')) return true;
  if (fn.includes('torsades') && ans.includes('torsades')) return true;
  if (fn.includes('wap') && ans.includes('wandering')) return true;
  if (fn.includes('wpw') && ans.includes('wolff')) return true;
  
  return false;
}

console.log('\n🔧 Ready for testing in ECG Simulator!');