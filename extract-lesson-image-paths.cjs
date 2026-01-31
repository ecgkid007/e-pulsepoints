/**
 * Extract all lesson image paths from simpleEventsData.js
 * This helps verify what images will be migrated to Firebase Storage
 */

const fs = require('fs');
const path = require('path');

// Read simpleEventsData.js
const simpleEventsDataPath = path.join(__dirname, 'src', 'data', 'simpleEventsData.js');
const content = fs.readFileSync(simpleEventsDataPath, 'utf-8');

// Extract all /lessonimages/ paths using regex
const imagePathRegex = /['"]\/lessonimages\/([^'"]+)['"]/g;
const paths = new Set();

let match;
while ((match = imagePathRegex.exec(content)) !== null) {
  paths.add(`/lessonimages/${match[1]}`);
}

const pathsArray = Array.from(paths).sort();

console.log(`\n📊 Found ${pathsArray.length} unique lesson image paths:\n`);
pathsArray.forEach((p, i) => {
  console.log(`${i + 1}. ${p}`);
});

// Save to file
const outputPath = path.join(__dirname, 'lesson-image-paths.json');
fs.writeFileSync(outputPath, JSON.stringify(pathsArray, null, 2));

console.log(`\n✅ Saved paths to: ${outputPath}`);
console.log(`\n📦 Total images to migrate: ${pathsArray.length}`);
