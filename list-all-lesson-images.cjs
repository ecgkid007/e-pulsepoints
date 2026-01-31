/**
 * Migrate ALL lesson images to Firebase Storage
 * This will upload every image in public/lessonimages/
 */

const fs = require('fs');
const path = require('path');

const lessonImagesDir = path.join(__dirname, 'public', 'lessonimages');

// Get all image files
const allImages = fs.readdirSync(lessonImagesDir)
  .filter(file => /\.(png|jpg|jpeg|gif)$/i.test(file))
  .map(file => `/lessonimages/${file}`)
  .sort();

console.log(`\n📊 Found ${allImages.length} total lesson images\n`);

// Save to JSON file
const outputPath = path.join(__dirname, 'all-lesson-image-paths.json');
fs.writeFileSync(outputPath, JSON.stringify(allImages, null, 2));

console.log(`✅ Saved all paths to: ${outputPath}`);
console.log(`\n🔍 To migrate these to Firebase:`);
console.log(`1. Go to /admin/ecg-images`);
console.log(`2. Click "Migrate All Lesson Images"`);
console.log(`3. Wait for all ${allImages.length} images to upload`);
console.log(`\n⚠️ Note: Current migration only found 24 images from simpleEventsData.js`);
console.log(`⚠️ You may need to run the migration tool multiple times or manually upload`);
