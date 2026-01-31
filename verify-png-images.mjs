// Quick verification of PNG images in quiz data
import fs from 'fs';

console.log('🔍 Verifying PNG Images in Quiz Data');
console.log('====================================\n');

// Read the generated quiz data
const quizData = fs.readFileSync('./src/data/localECGQuizzes.ts', 'utf8');

// Extract image paths using regex
const imagePathMatches = quizData.match(/"imagePath":\s*"([^"]+)"/g);

if (imagePathMatches) {
  const uniquePaths = [...new Set(imagePathMatches.map(match => 
    match.replace(/"imagePath":\s*"([^"]+)"/, '$1')
  ))];
  
  console.log(`📊 Found ${uniquePaths.length} unique image paths in quiz data:`);
  uniquePaths.forEach((path, index) => {
    const extension = path.split('.').pop()?.toLowerCase();
    const emoji = extension === 'png' ? '✅' : '❌';
    console.log(`   ${index + 1}. ${emoji} ${path}`);
  });
  
  const pngCount = uniquePaths.filter(path => path.endsWith('.png')).length;
  const otherCount = uniquePaths.length - pngCount;
  
  console.log(`\n📈 Summary:`);
  console.log(`   PNG files: ${pngCount}`);
  console.log(`   Other formats: ${otherCount}`);
  
  if (otherCount === 0) {
    console.log('✅ All images are PNG format - Perfect!');
  } else {
    console.log('⚠️ Some images are not PNG format');
  }
} else {
  console.log('❌ No image paths found in quiz data');
}

console.log('\n🎯 Ready for testing in the app!');