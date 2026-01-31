/**
 * Update Quiz Database - Add gems reward to all quizzes
 */

const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'data', 'quizDatabase.ts');

console.log('📝 Reading quiz database...');
let content = fs.readFileSync(filePath, 'utf8');

// Count existing xpReward occurrences
const xpCount = (content.match(/xpReward:/g) || []).length;
console.log(`Found ${xpCount} quizzes with xpReward`);

// Add gemsReward: 10 after each xpReward line
content = content.replace(/(\s+xpReward: \d+,)/g, '$1\n    gemsReward: 10,');

// Count new gemsReward occurrences
const gemsCount = (content.match(/gemsReward:/g) || []).length;

if (gemsCount === xpCount) {
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`✅ Successfully added gemsReward to ${gemsCount} quizzes`);
} else {
  console.error(`❌ Error: Added ${gemsCount} gems but expected ${xpCount}`);
  process.exit(1);
}
