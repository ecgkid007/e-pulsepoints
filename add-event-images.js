// Script to add dayImage URLs to all event days
// Run this with: node add-event-images.js

const fs = require('fs');
const path = require('path');

// Firestore lesson image URLs mapped to topics
const lessonImages = {
  'rate': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232556039_rate-calculation-methods.png?alt=media&token=2df8b166-7269-4014-b527-cfa7ef8111cf',
  '300-rule': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232561260_300-rule-demonstration.png?alt=media&token=251b9886-ea97-4a37-af64-14e57690f474',
  'regular-rhythm': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232565430_regular-rhythm-intervals.png?alt=media&token=543a976d-077b-4b3b-b7c4-9ce596f56fc6',
  'p-wave-analysis': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232568509_p-wave-systematic-analysis.png?alt=media&token=5ff60f7a-40b3-4ea3-be09-b663f99e5dd6',
  'p-qrs-t': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232572748_p-qrs-t-wave-sequence.png?alt=media&token=614abb72-2e35-41a0-b8d7-04eb72306060',
  'p-wave-nsr': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232575644_p-wave-characteristics-nsr.png?alt=media&token=4e916274-efc5-4c7b-b1f7-d0856e953247',
  'bazett': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232578281_bazett-formula-calculation.png?alt=media&token=99007c02-a2e3-4165-8a33-03f4107a8ab4',
  'pr-interval': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232580780_pr-interval-measurement-nsr.png?alt=media&token=99bffc05-7c85-43b1-b24e-5c00377e7461',
  'athlete-elderly': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232583456_athlete-vs-elderly-bradycardia.png?alt=media&token=2e062964-6d82-40b1-9f76-66d256cbc899',
  'normal-variations': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232586124_normal-ecg-variations-overview.png?alt=media&token=fa81b3d7-5df2-4a8a-a380-73f3cf56fdd5',
  'athletic-bradycardia': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232588709_athletic-bradycardia-question.png?alt=media&token=65791edd-8475-46e1-8b5c-3f60c368218a',
  'early-repolarization': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232591102_early-repolarization-vs-stemi.png?alt=media&token=0242fba3-9366-49e6-9446-48f8e74b7f86',
  'athletic-heart': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232593981_athletic-heart-syndrome.png?alt=media&token=71d3e495-12d8-4db1-97bf-d03c02229220',
  'normal-p-wave': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232596793_normal-p-wave-detailed.png?alt=media&token=384f1fba-cc5e-4d4c-b624-2dc13e0e9d9a',
  'p-wave-overview': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232600711_p-wave-analysis-overview.png?alt=media&token=70841de9-76c7-404e-a404-04fb7996ca7f',
  'junctional-escape': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232603393_junctional-vs-ventricular-escape-comparison.jpg?alt=media&token=d85c6be8-684d-417c-97ac-19c20b0cebcd',
  'symptomatic-brady': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232605980_symptomatic-vs-asymptomatic-bradycardia.png?alt=media&token=c3ba3fa1-2e86-49d5-996d-fbc68ef1fd7d',
  'junctional-rhythm': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232608442_junctional-escape-rhythm.jpg?alt=media&token=eb61cfed-e3b6-4d13-b7af-28712609cf16',
  'escape-rhythms': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232611029_escape-rhythms-intro.jpg?alt=media&token=0c2161d1-7954-4e15-8d4a-3342665ba886',
  'sinus-bradycardia': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232612274_sinus-bradycardia-overview.png?alt=media&token=9186119b-ae71-4f09-856f-c71236587deb',
  'inferior-mi': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232615078_inferior-mi.png?alt=media&token=196dd3ba-4c35-41a4-af89-2f45c989a4fd',
  'hyperkalemia': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232617561_hyperkalemia.png?alt=media&token=8dd199a6-a77e-4daa-b779-299c8b606c86',
  'long-qt': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232620011_long-qt-torsades.png?alt=media&token=b880b88c-75dc-41eb-aff9-1b6f27ba6037',
  'artifact': 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232622459_artifact-vs-real-rhythm.png?alt=media&token=18dfd7ed-cbee-4274-a6d4-3451d9073aad'
};

// Mapping of day numbers to appropriate images for CodePulse event (Days 8-30)
const codePulseImageMapping = {
  8: lessonImages['sinus-bradycardia'],
  9: lessonImages['symptomatic-brady'],
  10: lessonImages['junctional-rhythm'],
  11: lessonImages['pr-interval'],
  12: lessonImages['escape-rhythms'],
  13: lessonImages['junctional-escape'],
  14: lessonImages['athlete-elderly'],
  15: lessonImages['rate'],
  16: lessonImages['regular-rhythm'],
  17: lessonImages['300-rule'],
  18: lessonImages['rate'],
  19: lessonImages['rate'],
  20: lessonImages['rate'],
  21: lessonImages['rate'],
  22: lessonImages['p-wave-analysis'],
  23: lessonImages['p-qrs-t'],
  24: lessonImages['p-wave-nsr'],
  25: lessonImages['p-wave-overview'],
  26: lessonImages['bazett'],
  27: lessonImages['artifact'],
  28: lessonImages['early-repolarization'],
  29: lessonImages['normal-variations'],
  30: lessonImages['normal-p-wave']
};

// Mapping for ShockWave event
const shockWaveImageMapping = {
  4: lessonImages['inferior-mi'],
  5: lessonImages['inferior-mi'],
  6: lessonImages['inferior-mi'],
  7: lessonImages['artifact'],
  8: lessonImages['hyperkalemia'],
  9: lessonImages['artifact'],
  10: lessonImages['artifact'],
  11: lessonImages['long-qt'],
  12: lessonImages['long-qt'],
  13: lessonImages['long-qt'],
  14: lessonImages['hyperkalemia'],
  15: lessonImages['hyperkalemia'],
  16: lessonImages['hyperkalemia'],
  17: lessonImages['p-wave-analysis'],
  18: lessonImages['hyperkalemia'],
  19: lessonImages['escape-rhythms'],
  20: lessonImages['artifact'],
  21: lessonImages['inferior-mi'],
  22: lessonImages['p-wave-analysis'],
  23: lessonImages['artifact'],
  24: lessonImages['inferior-mi'],
  25: lessonImages['artifact'],
  26: lessonImages['hyperkalemia'],
  27: lessonImages['artifact'],
  28: lessonImages['inferior-mi'],
  29: lessonImages['artifact'],
  30: lessonImages['artifact']
};

console.log('Image mappings ready!');
console.log('CodePulse days 8-30:', Object.keys(codePulseImageMapping).length, 'images');
console.log('ShockWave days 4-30:', Object.keys(shockWaveImageMapping).length, 'images');
console.log('\nTo apply these, manually add dayImage property to each day object in simpleEventsData.ts');
