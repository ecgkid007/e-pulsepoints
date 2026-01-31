/**
 * Update simpleEventsData.js with Firebase Storage URLs
 * 
 * This script replaces all /lessonimages/ paths with Firebase Storage URLs
 */

const fs = require('fs');
const path = require('path');

const LESSON_IMAGES_MAPPING = {
  "/lessonimages/rate-calculation-methods.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232556039_rate-calculation-methods.png?alt=media&token=2df8b166-7269-4014-b527-cfa7ef8111cf",
  "/lessonimages/300-rule-demonstration.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232561260_300-rule-demonstration.png?alt=media&token=251b9886-ea97-4a37-af64-14e57690f474",
  "/lessonimages/regular-rhythm-intervals.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232565430_regular-rhythm-intervals.png?alt=media&token=543a976d-077b-4b3b-b7c4-9ce596f56fc6",
  "/lessonimages/p-wave-systematic-analysis.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232568509_p-wave-systematic-analysis.png?alt=media&token=5ff60f7a-40b3-4ea3-be09-b663f99e5dd6",
  "/lessonimages/p-qrs-t-wave-sequence.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232572748_p-qrs-t-wave-sequence.png?alt=media&token=614abb72-2e35-41a0-b8d7-04eb72306060",
  "/lessonimages/p-wave-characteristics-nsr.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232575644_p-wave-characteristics-nsr.png?alt=media&token=4e916274-efc5-4c7b-b1f7-d0856e953247",
  "/lessonimages/bazett-formula-calculation.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232578281_bazett-formula-calculation.png?alt=media&token=99007c02-a2e3-4165-8a33-03f4107a8ab4",
  "/lessonimages/pr-interval-measurement-nsr.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232580780_pr-interval-measurement-nsr.png?alt=media&token=99bffc05-7c85-43b1-b24e-5c00377e7461",
  "/lessonimages/athlete-vs-elderly-bradycardia.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232583456_athlete-vs-elderly-bradycardia.png?alt=media&token=2e062964-6d82-40b1-9f76-66d256cbc899",
  "/lessonimages/normal-ecg-variations-overview.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232586124_normal-ecg-variations-overview.png?alt=media&token=fa81b3d7-5df2-4a8a-a380-73f3cf56fdd5",
  "/lessonimages/athletic-bradycardia-question.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232588709_athletic-bradycardia-question.png?alt=media&token=65791edd-8475-46e1-8b5c-3f60c368218a",
  "/lessonimages/early-repolarization-vs-stemi.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232591102_early-repolarization-vs-stemi.png?alt=media&token=0242fba3-9366-49e6-9446-48f8e74b7f86",
  "/lessonimages/athletic-heart-syndrome.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232593981_athletic-heart-syndrome.png?alt=media&token=71d3e495-12d8-4db1-97bf-d03c02229220",
  "/lessonimages/normal-p-wave-detailed.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232596793_normal-p-wave-detailed.png?alt=media&token=384f1fba-cc5e-4d4c-b624-2dc13e0e9d9a",
  "/lessonimages/p-wave-analysis-overview.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232600711_p-wave-analysis-overview.png?alt=media&token=70841de9-76c7-404e-a404-04fb7996ca7f",
  "/lessonimages/junctional-vs-ventricular-escape-comparison.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232603393_junctional-vs-ventricular-escape-comparison.jpg?alt=media&token=d85c6be8-684d-417c-97ac-19c20b0cebcd",
  "/lessonimages/symptomatic-vs-asymptomatic-bradycardia.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232605980_symptomatic-vs-asymptomatic-bradycardia.png?alt=media&token=c3ba3fa1-2e86-49d5-996d-fbc68ef1fd7d",
  "/lessonimages/junctional-escape-rhythm.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232608442_junctional-escape-rhythm.jpg?alt=media&token=eb61cfed-e3b6-4d13-b7af-28712609cf16",
  "/lessonimages/escape-rhythms-intro.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232611029_escape-rhythms-intro.jpg?alt=media&token=0c2161d1-7954-4e15-8d4a-3342665ba886",
  "/lessonimages/sinus-bradycardia-overview.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232612274_sinus-bradycardia-overview.png?alt=media&token=9186119b-ae71-4f09-856f-c71236587deb",
  "/lessonimages/inferior-mi.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232615078_inferior-mi.png?alt=media&token=196dd3ba-4c35-41a4-af89-2f45c989a4fd",
  "/lessonimages/hyperkalemia.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232617561_hyperkalemia.png?alt=media&token=8dd199a6-a77e-4daa-b779-299c8b606c86",
  "/lessonimages/long-qt-torsades.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232620011_long-qt-torsades.png?alt=media&token=b880b88c-75dc-41eb-aff9-1b6f27ba6037",
  "/lessonimages/artifact-vs-real-rhythm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232622459_artifact-vs-real-rhythm.png?alt=media&token=18dfd7ed-cbee-4274-a6d4-3451d9073aad"
};

const filePath = path.join(__dirname, 'src', 'data', 'simpleEventsData.js');

console.log('📖 Reading simpleEventsData.js...');
let content = fs.readFileSync(filePath, 'utf-8');

let replacementCount = 0;

// Replace each old path with Firebase URL
for (const [oldPath, firebaseUrl] of Object.entries(LESSON_IMAGES_MAPPING)) {
  const regex = new RegExp(`'${oldPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}'`, 'g');
  const matches = content.match(regex);
  
  if (matches) {
    content = content.replace(regex, `'${firebaseUrl}'`);
    replacementCount += matches.length;
    console.log(`✅ Replaced ${matches.length}x: ${oldPath}`);
  }
}

// Create backup
const backupPath = filePath + '.backup';
fs.writeFileSync(backupPath, fs.readFileSync(filePath, 'utf-8'));
console.log(`\n💾 Backup created: ${backupPath}`);

// Write updated content
fs.writeFileSync(filePath, content);

console.log(`\n✅ Successfully updated simpleEventsData.js!`);
console.log(`📊 Total replacements: ${replacementCount}`);
console.log(`\n🔍 Verify the changes and test your app.`);
console.log(`📝 If everything works, you can delete: ${backupPath}`);
