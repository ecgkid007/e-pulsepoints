import { SimpleEvent, SimpleTask, FlashCard, CrisisScenario, CrisisDecision, CrisisOption } from '../types/simpleEventTypes';
import { eventThemes } from '../types/simpleEventTypes';

// ECG Image mappings using Firebase Storage URLs
const ECG_IMAGE_MAPPINGS = {
  // Normal Rhythms - Firebase Storage URLs
  NORMAL: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232596793_normal-p-wave-detailed.png?alt=media&token=384f1fba-cc5e-4d4c-b624-2dc13e0e9d9a',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232556039_rate-calculation-methods.png?alt=media&token=2df8b166-7269-4014-b527-cfa7ef8111cf',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232568509_p-wave-systematic-analysis.png?alt=media&token=5ff60f7a-40b3-4ea3-be09-b663f99e5dd6',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232580780_pr-interval-measurement-nsr.png?alt=media&token=99bffc05-7c85-43b1-b24e-5c00377e7461',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232586124_normal-ecg-variations-overview.png?alt=media&token=fa81b3d7-5df2-4a8a-a380-73f3cf56fdd5',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232593981_athletic-heart-syndrome.png?alt=media&token=71d3e495-12d8-4db1-97bf-d03c02229220',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232596793_normal-p-wave-detailed.png?alt=media&token=384f1fba-cc5e-4d4c-b624-2dc13e0e9d9a',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232556039_rate-calculation-methods.png?alt=media&token=2df8b166-7269-4014-b527-cfa7ef8111cf',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232565430_regular-rhythm-intervals.png?alt=media&token=543a976d-077b-4b3b-b7c4-9ce596f56fc6',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232561260_300-rule-demonstration.png?alt=media&token=251b9886-ea97-4a37-af64-14e57690f474',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232568509_p-wave-systematic-analysis.png?alt=media&token=5ff60f7a-40b3-4ea3-be09-b663f99e5dd6',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232580780_pr-interval-measurement-nsr.png?alt=media&token=99bffc05-7c85-43b1-b24e-5c00377e7461',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232586124_normal-ecg-variations-overview.png?alt=media&token=fa81b3d7-5df2-4a8a-a380-73f3cf56fdd5',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232593981_athletic-heart-syndrome.png?alt=media&token=71d3e495-12d8-4db1-97bf-d03c02229220',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232596793_normal-p-wave-detailed.png?alt=media&token=384f1fba-cc5e-4d4c-b624-2dc13e0e9d9a'
  ],
  
  // Bradycardia - Firebase Storage URLs
  BRADYCARDIA: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232612274_sinus-bradycardia-overview.png?alt=media&token=9186119b-ae71-4f09-856f-c71236587deb',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232605980_symptomatic-vs-asymptomatic-bradycardia.png?alt=media&token=c3ba3fa1-2e86-49d5-996d-fbc68ef1fd7d',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232608442_junctional-escape-rhythm.jpg?alt=media&token=eb61cfed-e3b6-4d13-b7af-28712609cf16',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232611029_escape-rhythms-intro.jpg?alt=media&token=0c2161d1-7954-4e15-8d4a-3342665ba886',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232603393_junctional-vs-ventricular-escape-comparison.jpg?alt=media&token=d85c6be8-684d-417c-97ac-19c20b0cebcd',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232583456_athlete-vs-elderly-bradycardia.png?alt=media&token=2e062964-6d82-40b1-9f76-66d256cbc899',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232556039_rate-calculation-methods.png?alt=media&token=2df8b166-7269-4014-b527-cfa7ef8111cf',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232565430_regular-rhythm-intervals.png?alt=media&token=543a976d-077b-4b3b-b7c4-9ce596f56fc6',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232561260_300-rule-demonstration.png?alt=media&token=251b9886-ea97-4a37-af64-14e57690f474',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232612274_sinus-bradycardia-overview.png?alt=media&token=9186119b-ae71-4f09-856f-c71236587deb',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232605980_symptomatic-vs-asymptomatic-bradycardia.png?alt=media&token=c3ba3fa1-2e86-49d5-996d-fbc68ef1fd7d',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232608442_junctional-escape-rhythm.jpg?alt=media&token=eb61cfed-e3b6-4d13-b7af-28712609cf16'
  ],
  
  // Tachycardia - Firebase Storage URLs
  TACHYCARDIA: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232556039_rate-calculation-methods.png?alt=media&token=2df8b166-7269-4014-b527-cfa7ef8111cf',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232565430_regular-rhythm-intervals.png?alt=media&token=543a976d-077b-4b3b-b7c4-9ce596f56fc6',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232561260_300-rule-demonstration.png?alt=media&token=251b9886-ea97-4a37-af64-14e57690f474',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232568509_p-wave-systematic-analysis.png?alt=media&token=5ff60f7a-40b3-4ea3-be09-b663f99e5dd6',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232580780_pr-interval-measurement-nsr.png?alt=media&token=99bffc05-7c85-43b1-b24e-5c00377e7461',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232586124_normal-ecg-variations-overview.png?alt=media&token=fa81b3d7-5df2-4a8a-a380-73f3cf56fdd5',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232593981_athletic-heart-syndrome.png?alt=media&token=71d3e495-12d8-4db1-97bf-d03c02229220',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232596793_normal-p-wave-detailed.png?alt=media&token=384f1fba-cc5e-4d4c-b624-2dc13e0e9d9a',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232612274_sinus-bradycardia-overview.png?alt=media&token=9186119b-ae71-4f09-856f-c71236587deb',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232605980_symptomatic-vs-asymptomatic-bradycardia.png?alt=media&token=c3ba3fa1-2e86-49d5-996d-fbc68ef1fd7d'
  ],
  
  // Atrial Fibrillation - Firebase Storage URLs
  ATRIAL_FIBRILLATION: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232608442_junctional-escape-rhythm.jpg?alt=media&token=eb61cfed-e3b6-4d13-b7af-28712609cf16',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232611029_escape-rhythms-intro.jpg?alt=media&token=0c2161d1-7954-4e15-8d4a-3342665ba886',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232603393_junctional-vs-ventricular-escape-comparison.jpg?alt=media&token=d85c6be8-684d-417c-97ac-19c20b0cebcd',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232583456_athlete-vs-elderly-bradycardia.png?alt=media&token=2e062964-6d82-40b1-9f76-66d256cbc899',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232556039_rate-calculation-methods.png?alt=media&token=2df8b166-7269-4014-b527-cfa7ef8111cf',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232565430_regular-rhythm-intervals.png?alt=media&token=543a976d-077b-4b3b-b7c4-9ce596f56fc6',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232561260_300-rule-demonstration.png?alt=media&token=251b9886-ea97-4a37-af64-14e57690f474',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232568509_p-wave-systematic-analysis.png?alt=media&token=5ff60f7a-40b3-4ea3-be09-b663f99e5dd6',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232580780_pr-interval-measurement-nsr.png?alt=media&token=99bffc05-7c85-43b1-b24e-5c00377e7461',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232586124_normal-ecg-variations-overview.png?alt=media&token=fa81b3d7-5df2-4a8a-a380-73f3cf56fdd5'
  ],
  
  // Atrial Flutter - Firebase Storage URLs
  ATRIAL_FLUTTER: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232593981_athletic-heart-syndrome.png?alt=media&token=71d3e495-12d8-4db1-97bf-d03c02229220',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232596793_normal-p-wave-detailed.png?alt=media&token=384f1fba-cc5e-4d4c-b624-2dc13e0e9d9a',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232612274_sinus-bradycardia-overview.png?alt=media&token=9186119b-ae71-4f09-856f-c71236587deb',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232605980_symptomatic-vs-asymptomatic-bradycardia.png?alt=media&token=c3ba3fa1-2e86-49d5-996d-fbc68ef1fd7d',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232608442_junctional-escape-rhythm.jpg?alt=media&token=eb61cfed-e3b6-4d13-b7af-28712609cf16',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232611029_escape-rhythms-intro.jpg?alt=media&token=0c2161d1-7954-4e15-8d4a-3342665ba886'
  ],
  
  // Ventricular Tachycardia - Firebase Storage URLs
  // Bundle Branch Blocks - Firebase Storage URLs
  BUNDLE_BRANCH_BLOCKS: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232556039_rate-calculation-methods.png?alt=media&token=2df8b166-7269-4014-b527-cfa7ef8111cf',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232565430_regular-rhythm-intervals.png?alt=media&token=543a976d-077b-4b3b-b7c4-9ce596f56fc6',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232561260_300-rule-demonstration.png?alt=media&token=251b9886-ea97-4a37-af64-14e57690f474',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232568509_p-wave-systematic-analysis.png?alt=media&token=5ff60f7a-40b3-4ea3-be09-b663f99e5dd6',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232580780_pr-interval-measurement-nsr.png?alt=media&token=99bffc05-7c85-43b1-b24e-5c00377e7461',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232586124_normal-ecg-variations-overview.png?alt=media&token=fa81b3d7-5df2-4a8a-a380-73f3cf56fdd5',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232593981_athletic-heart-syndrome.png?alt=media&token=71d3e495-12d8-4db1-97bf-d03c02229220',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232596793_normal-p-wave-detailed.png?alt=media&token=384f1fba-cc5e-4d4c-b624-2dc13e0e9d9a',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232612274_sinus-bradycardia-overview.png?alt=media&token=9186119b-ae71-4f09-856f-c71236587deb',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232605980_symptomatic-vs-asymptomatic-bradycardia.png?alt=media&token=c3ba3fa1-2e86-49d5-996d-fbc68ef1fd7d'
  ],
  
  // AV Blocks - Firebase Storage URLs
  AV_BLOCKS: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232556039_rate-calculation-methods.png?alt=media&token=2df8b166-7269-4014-b527-cfa7ef8111cf',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232565430_regular-rhythm-intervals.png?alt=media&token=543a976d-077b-4b3b-b7c4-9ce596f56fc6',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232561260_300-rule-demonstration.png?alt=media&token=251b9886-ea97-4a37-af64-14e57690f474',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232568509_p-wave-systematic-analysis.png?alt=media&token=5ff60f7a-40b3-4ea3-be09-b663f99e5dd6',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232580780_pr-interval-measurement-nsr.png?alt=media&token=99bffc05-7c85-43b1-b24e-5c00377e7461',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232586124_normal-ecg-variations-overview.png?alt=media&token=fa81b3d7-5df2-4a8a-a380-73f3cf56fdd5',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232593981_athletic-heart-syndrome.png?alt=media&token=71d3e495-12d8-4db1-97bf-d03c02229220',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232596793_normal-p-wave-detailed.png?alt=media&token=384f1fba-cc5e-4d4c-b624-2dc13e0e9d9a'
  ],
  
  // PVCs - Firebase Storage URLs
  PVC: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232556039_rate-calculation-methods.png?alt=media&token=2df8b166-7269-4014-b527-cfa7ef8111cf',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232565430_regular-rhythm-intervals.png?alt=media&token=543a976d-077b-4b3b-b7c4-9ce596f56fc6',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232561260_300-rule-demonstration.png?alt=media&token=251b9886-ea97-4a37-af64-14e57690f474',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232568509_p-wave-systematic-analysis.png?alt=media&token=5ff60f7a-40b3-4ea3-be09-b663f99e5dd6',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232580780_pr-interval-measurement-nsr.png?alt=media&token=99bffc05-7c85-43b1-b24e-5c00377e7461',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232586124_normal-ecg-variations-overview.png?alt=media&token=fa81b3d7-5df2-4a8a-a380-73f3cf56fdd5',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232593981_athletic-heart-syndrome.png?alt=media&token=71d3e495-12d8-4db1-97bf-d03c02229220',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232596793_normal-p-wave-detailed.png?alt=media&token=384f1fba-cc5e-4d4c-b624-2dc13e0e9d9a',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232612274_sinus-bradycardia-overview.png?alt=media&token=9186119b-ae71-4f09-856f-c71236587deb',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232605980_symptomatic-vs-asymptomatic-bradycardia.png?alt=media&token=c3ba3fa1-2e86-49d5-996d-fbc68ef1fd7d',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232608442_junctional-escape-rhythm.jpg?alt=media&token=eb61cfed-e3b6-4d13-b7af-28712609cf16'
  ],
  
  // SVT - Firebase Storage URLs
  SVT: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232556039_rate-calculation-methods.png?alt=media&token=2df8b166-7269-4014-b527-cfa7ef8111cf',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232565430_regular-rhythm-intervals.png?alt=media&token=543a976d-077b-4b3b-b7c4-9ce596f56fc6',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232561260_300-rule-demonstration.png?alt=media&token=251b9886-ea97-4a37-af64-14e57690f474',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232568509_p-wave-systematic-analysis.png?alt=media&token=5ff60f7a-40b3-4ea3-be09-b663f99e5dd6',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232580780_pr-interval-measurement-nsr.png?alt=media&token=99bffc05-7c85-43b1-b24e-5c00377e7461',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232586124_normal-ecg-variations-overview.png?alt=media&token=fa81b3d7-5df2-4a8a-a380-73f3cf56fdd5'
  ],

  // Additional Advanced Rhythms - Firebase Storage URLs
  PACED_RHYTHMS: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232593981_athletic-heart-syndrome.png?alt=media&token=71d3e495-12d8-4db1-97bf-d03c02229220',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232596793_normal-p-wave-detailed.png?alt=media&token=384f1fba-cc5e-4d4c-b624-2dc13e0e9d9a',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232612274_sinus-bradycardia-overview.png?alt=media&token=9186119b-ae71-4f09-856f-c71236587deb',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232605980_symptomatic-vs-asymptomatic-bradycardia.png?alt=media&token=c3ba3fa1-2e86-49d5-996d-fbc68ef1fd7d'
  ],

  ISCHEMIA: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232608442_junctional-escape-rhythm.jpg?alt=media&token=eb61cfed-e3b6-4d13-b7af-28712609cf16',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232611029_escape-rhythms-intro.jpg?alt=media&token=0c2161d1-7954-4e15-8d4a-3342665ba886',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232603393_junctional-vs-ventricular-escape-comparison.jpg?alt=media&token=d85c6be8-684d-417c-97ac-19c20b0cebcd',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232583456_athlete-vs-elderly-bradycardia.png?alt=media&token=2e062964-6d82-40b1-9f76-66d256cbc899',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232556039_rate-calculation-methods.png?alt=media&token=2df8b166-7269-4014-b527-cfa7ef8111cf'
  ],

  MIXED_ARRHYTHMIAS: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232565430_regular-rhythm-intervals.png?alt=media&token=543a976d-077b-4b3b-b7c4-9ce596f56fc6',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232561260_300-rule-demonstration.png?alt=media&token=251b9886-ea97-4a37-af64-14e57690f474',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232568509_p-wave-systematic-analysis.png?alt=media&token=5ff60f7a-40b3-4ea3-be09-b663f99e5dd6',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232580780_pr-interval-measurement-nsr.png?alt=media&token=99bffc05-7c85-43b1-b24e-5c00377e7461',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232586124_normal-ecg-variations-overview.png?alt=media&token=fa81b3d7-5df2-4a8a-a380-73f3cf56fdd5'
  ],

  // STEMI and MI ECG Images - Medical Emergency patterns
  STEMI: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232591102_early-repolarization-vs-stemi.png?alt=media&token=0242fba3-9366-49e6-9446-48f8e74b7f86',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fstemi%2Fanterior-stemi-acute.png?alt=media&token=stemi-1',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fstemi%2Finferior-stemi-acute.png?alt=media&token=stemi-2',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fstemi%2Flateral-stemi-acute.png?alt=media&token=stemi-3',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fstemi%2Fposterior-stemi-acute.png?alt=media&token=stemi-4'
  ],

  IWMI: [
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fiwmi%2Finferior-wall-mi-acute.png?alt=media&token=iwmi-1',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fiwmi%2Finferior-wall-mi-hyperacute-t.png?alt=media&token=iwmi-2',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fiwmi%2Finferior-wall-mi-q-waves.png?alt=media&token=iwmi-3',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232591102_early-repolarization-vs-stemi.png?alt=media&token=0242fba3-9366-49e6-9446-48f8e74b7f86'
  ],

  // Ventricular Tachycardia - Local images
  VT: [
    '/ecg/best_ecg_images/Monomorphic-VT.png',
    '/ecg/best_ecg_images/SVT.png',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232556039_rate-calculation-methods.png?alt=media&token=2df8b166-7269-4014-b527-cfa7ef8111cf'
  ],

  // Torsades de Pointes
  TORSADES: [
    '/ecg/best_ecg_images/Torsades-de-pointes.png',
    '/ecg/best_ecg_images/long_QT_prolongation.png',
    'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232568509_p-wave-systematic-analysis.png?alt=media&token=5ff60f7a-40b3-4ea3-be09-b663f99e5dd6'
  ],

  // Complete Heart Block
  CHB: [
    '/ecg/best_ecg_images/complete-heart-block.png',
    '/ecg/best_ecg_images/Second-Degree-AV-block - Mobitz-I.png',
    '/ecg/best_ecg_images/Second-Degree-AV-block - Mobitz-II.png'
  ],

  // Bundle Branch Blocks from local images
  BBB: [
    '/ecg/best_ecg_images/LBBB.png',
    '/ecg/best_ecg_images/lbbb (1).png',
    '/ecg/best_ecg_images/rbbb.png',
    '/ecg/best_ecg_images/incomplete-rbbb.png'
  ],

  // Additional MI patterns
  MI_PATTERNS: [
    '/ecg/best_ecg_images/AWMI.png',
    '/ecg/best_ecg_images/lateral-wall-mi.png',
    '/ecg/best_ecg_images/Posterior-wall-mi.png'
  ],

  // Atrial arrhythmias from local images
  ATRIAL_ARRHYTHMIAS: [
    '/ecg/best_ecg_images/afib-rvr.png',
    '/ecg/best_ecg_images/atrial-flutter.png',
    '/ecg/best_ecg_images/atrial-flutter1.png',
    '/ecg/best_ecg_images/WAP.png'
  ],

  // Special conditions
  SPECIAL_CONDITIONS: [
    '/ecg/best_ecg_images/WPW-syndrome.png',
    '/ecg/best_ecg_images/WPW-syndrome-1.png',
    '/ecg/best_ecg_images/Early-repolarization.png',
    '/ecg/best_ecg_images/electrical-alterans.png',
    '/ecg/best_ecg_images/Cardiac-Tamponade.png',
    '/ecg/best_ecg_images/DCMP_Global_T_wave_inversion.png',
    '/ecg/best_ecg_images/PEA.png'
  ]
};

// ============= TASK CREATION FUNCTIONS =============

// Day 1 Special Tasks with Flashcards
function createDay1Tasks(): SimpleTask[] {
  return [
    {
      id: 'code-pulse-day-1-task-1',
      type: 'flashcard-learning',
      title: 'Interactive ECG Flashcards: Fundamentals',
      description: 'Study 3 interactive flashcards to learn Normal Sinus Rhythm basics',
      difficulty: 'easy',
      estimatedTime: 8,
      ecgImage: ECG_IMAGE_MAPPINGS.NORMAL[0],
      flashcards: [
        {
          id: 'flashcard-1',
          title: 'Normal Sinus Rhythm Definition',
          ecgImage: ECG_IMAGE_MAPPINGS.STEMI[0],
          frontContent: 'What is Normal Sinus Rhythm?',
          backContent: 'NSR is the normal heart rhythm originating from the sinoatrial (SA) node. It has regular P waves before each QRS complex, with a heart rate of 60-100 bpm.',
          keyPoints: ['Originates from SA node', 'Regular P waves before QRS', 'Heart rate 60-100 bpm', 'Normal PR interval'],
          difficulty: 'easy'
        },
        {
          id: 'flashcard-2',
          title: 'NSR Key Features',
          ecgImage: ECG_IMAGE_MAPPINGS.STEMI[1],
          frontContent: 'What are the key features of NSR?',
          backContent: 'Key features of Normal Sinus Rhythm include regular rhythm, appropriate heart rate, and normal intervals.',
          keyPoints: ['Heart rate: 60-100 bpm', 'P waves: Present and upright in lead II', 'PR interval: 0.12-0.20 seconds', 'QRS: <0.12 seconds', 'Regular rhythm'],
          difficulty: 'easy'
        },
        {
          id: 'flashcard-3',
          title: 'Heart Rate Calculation',
          ecgImage: ECG_IMAGE_MAPPINGS.IWMI[0],
          frontContent: 'How do you calculate heart rate on ECG?',
          backContent: 'There are several methods to calculate heart rate from an ECG strip.',
          keyPoints: ['Method 1: Count R waves in 6 seconds and multiply by 10', 'Method 2: 300 divided by number of large boxes between R waves', 'Method 3: 1500 divided by small boxes between R waves'],
          difficulty: 'easy'
        }
      ],
      questions: [
        {
          id: 'fc-quiz-1',
          question: 'What is the normal heart rate range for adults?',
          options: ['40-60 bpm', '60-100 bpm', '100-150 bpm', '150-200 bpm'],
          correct: 1,
          explanation: 'Normal adult heart rate is 60-100 beats per minute.',
          difficulty: 'easy'
        },
        {
          id: 'fc-quiz-2',
          question: 'Where does Normal Sinus Rhythm originate?',
          options: ['AV node', 'SA node', 'Bundle of His', 'Purkinje fibers'],
          correct: 1,
          explanation: 'NSR originates from the sinoatrial (SA) node, the heart\'s natural pacemaker.',
          difficulty: 'easy'
        },
        {
          id: 'fc-quiz-3',
          question: 'What is the normal PR interval duration?',
          options: ['0.08-0.12 seconds', '0.12-0.20 seconds', '0.20-0.30 seconds', '>0.30 seconds'],
          correct: 1,
          explanation: 'Normal PR interval is 0.12-0.20 seconds, representing conduction time from atria to ventricles.',
          difficulty: 'easy'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    },
    {
      id: 'code-pulse-day-1-task-2',
      type: 'ecg-quiz',
      title: 'Normal Sinus Rhythm: Knowledge Check',
      description: 'Test your understanding of ECG basics',
      difficulty: 'easy',
      estimatedTime: 4,
      ecgImage: ECG_IMAGE_MAPPINGS.NORMAL[1],
      questions: [
        {
          id: 'nsr-1',
          question: 'What rhythm is shown in this ECG?',
          options: ['Atrial fibrillation', 'Normal sinus rhythm', 'Ventricular tachycardia', 'Atrial flutter'],
          correct: 1,
          explanation: 'This shows normal sinus rhythm with regular P waves and normal intervals.',
          difficulty: 'easy'
        },
        {
          id: 'nsr-2',
          question: 'The heart rate in this ECG is approximately:',
          options: ['50 bpm', '75 bpm', '110 bpm', '150 bpm'],
          correct: 1,
          explanation: 'The heart rate appears to be around 75 bpm, which is normal.',
          difficulty: 'easy'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    },
    {
      id: 'code-pulse-day-1-task-3',
      type: 'clinical-scenario',
      title: 'Normal Sinus Rhythm: Clinical Application',
      description: 'Apply your knowledge in real scenarios',
      difficulty: 'easy',
      estimatedTime: 5,
      ecgImage: ECG_IMAGE_MAPPINGS.NORMAL[2],
      questions: [
        {
          id: 'clinical-1',
          question: 'A 35-year-old athlete shows this ECG. What is your assessment?',
          options: ['Abnormal - needs cardiology referral', 'Normal variant for athlete', 'Signs of heart disease', 'Inconclusive'],
          correct: 1,
          explanation: 'This is normal sinus rhythm, common in healthy athletes.',
          difficulty: 'easy'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    }
  ];
}

// Normal Rhythms Tasks (Days 2-7)
function createNormalRhythmTasks(dayNumber: number, baseXP: number, baseGems: number): SimpleTask[] {
  const normalImages = ECG_IMAGE_MAPPINGS.NORMAL;
  const imageIndex = (dayNumber - 2) % normalImages.length;
  
  const dayFocus = [
    'Rate Calculation Methods',
    'P-wave Morphology',
    'Interval Measurements',
    'Age-Related Variations',
    'Athletic Heart Patterns',
    'Assessment Skills'
  ][dayNumber - 2];

  return [
    {
      id: `code-pulse-day-${dayNumber}-task-1`,
      type: 'rhythm-recognition',
      title: `Normal Sinus Rhythm: ${dayFocus}`,
      description: `Master ${dayFocus.toLowerCase()} in normal sinus rhythm`,
      difficulty: 'easy',
      estimatedTime: 6,
      ecgImage: normalImages[imageIndex],
      questions: [
        {
          id: `normal-${dayNumber}-1`,
          question: `Based on this ECG showing normal sinus rhythm, what is the focus of ${dayFocus.toLowerCase()}?`,
          options: ['Abnormal finding', 'Normal variant', 'Requires treatment', 'Inconclusive'],
          correct: 1,
          explanation: `This demonstrates ${dayFocus.toLowerCase()} in normal sinus rhythm.`,
          difficulty: 'easy'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    },
    {
      id: `code-pulse-day-${dayNumber}-task-2`,
      type: 'ecg-quiz',
      title: `${dayFocus}: Knowledge Assessment`,
      description: `Test your understanding of ${dayFocus.toLowerCase()}`,
      difficulty: 'easy',
      estimatedTime: 5,
      ecgImage: normalImages[(imageIndex + 1) % normalImages.length],
      questions: [
        {
          id: `quiz-${dayNumber}-1`,
          question: `What is the key characteristic of ${dayFocus.toLowerCase()} in this ECG?`,
          options: ['Within normal limits', 'Slightly abnormal', 'Concerning finding', 'Cannot determine'],
          correct: 0,
          explanation: `The ${dayFocus.toLowerCase()} shown here is within normal limits.`,
          difficulty: 'easy'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    },
    {
      id: `code-pulse-day-${dayNumber}-task-3`,
      type: 'clinical-scenario',
      title: `${dayFocus}: Clinical Application`,
      description: `Apply ${dayFocus.toLowerCase()} knowledge clinically`,
      difficulty: 'easy',
      estimatedTime: 4,
      ecgImage: normalImages[(imageIndex + 2) % normalImages.length],
      questions: [
        {
          id: `clinical-${dayNumber}-1`,
          question: `How would you interpret ${dayFocus.toLowerCase()} in this clinical context?`,
          options: ['Normal finding', 'Needs follow-up', 'Emergency referral', 'Repeat ECG needed'],
          correct: 0,
          explanation: `This represents a normal finding for ${dayFocus.toLowerCase()}.`,
          difficulty: 'easy'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    }
  ];
}

// Bradycardia Tasks (Days 8-14)
function createBradycardiaTasks(dayNumber: number, baseXP: number, baseGems: number): SimpleTask[] {
  const bradyImages = ECG_IMAGE_MAPPINGS.BRADYCARDIA;
  const avBlockImages = ECG_IMAGE_MAPPINGS.AV_BLOCKS;
  const imageIndex = (dayNumber - 8) % bradyImages.length;
  
  const dayFocus = [
    'Bradycardia Recognition',
    'Sinus Bradycardia',
    'Junctional Rhythms',
    'AV Block Introduction',
    'First-Degree AV Block',
    'Second-Degree AV Blocks',
    'Clinical Assessment'
  ][dayNumber - 8];

  const useAVImages = dayNumber >= 11;
  const images = useAVImages ? avBlockImages : bradyImages;

  return [
    {
      id: `code-pulse-day-${dayNumber}-task-1`,
      type: 'rhythm-recognition',
      title: `Bradycardia: ${dayFocus}`,
      description: `Master ${dayFocus.toLowerCase()} recognition and analysis`,
      difficulty: 'medium',
      estimatedTime: 7,
      ecgImage: images[imageIndex % images.length],
      questions: [
        {
          id: `brady-${dayNumber}-1`,
          question: `What type of bradycardia is shown in this ECG?`,
          options: ['Sinus bradycardia', 'Junctional rhythm', 'AV block', 'Cannot determine'],
          correct: dayNumber <= 9 ? 0 : dayNumber <= 10 ? 1 : 2,
          explanation: `This demonstrates ${dayFocus.toLowerCase()} characteristics.`,
          difficulty: 'medium'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    },
    {
      id: `code-pulse-day-${dayNumber}-task-2`,
      type: 'ecg-quiz',
      title: `${dayFocus}: Comprehensive Analysis`,
      description: `Deep dive into ${dayFocus.toLowerCase()} patterns`,
      difficulty: 'medium',
      estimatedTime: 6,
      ecgImage: images[(imageIndex + 1) % images.length],
      questions: [
        {
          id: `brady-quiz-${dayNumber}-1`,
          question: `What is the clinical significance of this ${dayFocus.toLowerCase()}?`,
          options: ['Usually benign', 'May need treatment', 'Always pathological', 'Inconclusive'],
          correct: dayNumber <= 10 ? 0 : 1,
          explanation: `${dayFocus} has varying clinical significance depending on the patient.`,
          difficulty: 'medium'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    },
    {
      id: `code-pulse-day-${dayNumber}-task-3`,
      type: 'clinical-scenario',
      title: `${dayFocus}: Management Decisions`,
      description: `Clinical decision making for ${dayFocus.toLowerCase()}`,
      difficulty: 'medium',
      estimatedTime: 8,
      ecgImage: images[(imageIndex + 2) % images.length],
      questions: [
        {
          id: `brady-clinical-${dayNumber}-1`,
          question: `What is the appropriate management for this ${dayFocus.toLowerCase()}?`,
          options: ['Observation only', 'Medication review', 'Pacemaker consideration', 'Emergency treatment'],
          correct: dayNumber <= 11 ? 1 : 2,
          explanation: `Management depends on symptoms and underlying rhythm type.`,
          difficulty: 'medium'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    }
  ];
}

// Tachycardia Tasks (Days 15-21)
function createTachycardiaTasks(dayNumber: number, baseXP: number, baseGems: number): SimpleTask[] {
  const tachyImages = ECG_IMAGE_MAPPINGS.TACHYCARDIA;
  const svtImages = ECG_IMAGE_MAPPINGS.SVT;
  const vtImages = ECG_IMAGE_MAPPINGS.VT;
  const imageIndex = (dayNumber - 15) % tachyImages.length;
  
  const dayFocus = [
    'Tachycardia Classification',
    'Sinus Tachycardia',
    'Atrial Tachycardia',
    'SVT Recognition',
    'VT Introduction',
    'Wide vs Narrow Complex',
    'Clinical Assessment'
  ][dayNumber - 15];

  let images = tachyImages;
  if (dayNumber === 18) images = svtImages;
  if (dayNumber >= 19) images = vtImages;

  return [
    {
      id: `code-pulse-day-${dayNumber}-task-1`,
      type: 'rhythm-recognition',
      title: `Tachycardia: ${dayFocus}`,
      description: `Master ${dayFocus.toLowerCase()} identification`,
      difficulty: dayNumber >= 19 ? 'hard' : 'medium',
      estimatedTime: 8,
      ecgImage: images[imageIndex % images.length],
      questions: [
        {
          id: `tachy-${dayNumber}-1`,
          question: `What type of tachycardia is demonstrated in this ECG?`,
          options: ['Sinus tachycardia', 'Atrial tachycardia', 'SVT', 'VT'],
          correct: dayNumber <= 16 ? 0 : dayNumber <= 17 ? 1 : dayNumber <= 18 ? 2 : 3,
          explanation: `This shows characteristics of ${dayFocus.toLowerCase()}.`,
          difficulty: dayNumber >= 19 ? 'hard' : 'medium'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    },
    {
      id: `code-pulse-day-${dayNumber}-task-2`,
      type: 'ecg-quiz',
      title: `${dayFocus}: Pattern Recognition`,
      description: `Advanced ${dayFocus.toLowerCase()} analysis`,
      difficulty: dayNumber >= 19 ? 'hard' : 'medium',
      estimatedTime: 7,
      ecgImage: images[(imageIndex + 1) % images.length],
      questions: [
        {
          id: `tachy-quiz-${dayNumber}-1`,
          question: `What is the distinguishing feature of this ${dayFocus.toLowerCase()}?`,
          options: ['QRS width', 'Rate pattern', 'P wave morphology', 'All of the above'],
          correct: 3,
          explanation: `Multiple ECG features help distinguish different tachycardia types.`,
          difficulty: dayNumber >= 19 ? 'hard' : 'medium'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    },
    {
      id: `code-pulse-day-${dayNumber}-task-3`,
      type: 'clinical-scenario',
      title: `${dayFocus}: Emergency Management`,
      description: `Critical decision making for ${dayFocus.toLowerCase()}`,
      difficulty: dayNumber >= 19 ? 'hard' : 'medium',
      estimatedTime: 9,
      ecgImage: images[(imageIndex + 2) % images.length],
      questions: [
        {
          id: `tachy-clinical-${dayNumber}-1`,
          question: `What is the immediate priority for this ${dayFocus.toLowerCase()}?`,
          options: ['Monitor only', 'Medications', 'Cardioversion', 'Detailed assessment'],
          correct: dayNumber >= 19 ? 2 : 3,
          explanation: `Treatment urgency depends on stability and rhythm type.`,
          difficulty: dayNumber >= 19 ? 'hard' : 'medium'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    }
  ];
}

// Advanced Rhythm Tasks (Days 22-30)
function createAdvancedRhythmTasks(dayNumber: number, topic: string, category: keyof typeof ECG_IMAGE_MAPPINGS, baseXP: number, baseGems: number): SimpleTask[] {
  const images = ECG_IMAGE_MAPPINGS[category];
  const imageIndex = (dayNumber - 22) % images.length;

  return [
    {
      id: `code-pulse-day-${dayNumber}-task-1`,
      type: 'rhythm-recognition',
      title: `Advanced: ${topic}`,
      description: `Master complex ${topic.toLowerCase()} patterns`,
      difficulty: dayNumber >= 26 ? 'expert' : 'hard',
      estimatedTime: 10,
      ecgImage: images[imageIndex % images.length],
      questions: [
        {
          id: `advanced-${dayNumber}-1`,
          question: `What advanced pattern is shown in this ${topic.toLowerCase()} ECG?`,
          options: ['Classic presentation', 'Variant pattern', 'Complex form', 'Cannot determine'],
          correct: dayNumber >= 28 ? 2 : dayNumber >= 26 ? 1 : 0,
          explanation: `This demonstrates ${topic.toLowerCase()} with specific advanced characteristics.`,
          difficulty: dayNumber >= 26 ? 'expert' : 'hard'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    },
    {
      id: `code-pulse-day-${dayNumber}-task-2`,
      type: 'ecg-quiz',
      title: `${topic}: Expert Analysis`,
      description: `Expert-level ${topic.toLowerCase()} interpretation`,
      difficulty: dayNumber >= 26 ? 'expert' : 'hard',
      estimatedTime: 12,
      ecgImage: images[(imageIndex + 1) % images.length],
      questions: [
        {
          id: `expert-quiz-${dayNumber}-1`,
          question: `What is the clinical significance of this ${topic.toLowerCase()} variant?`,
          options: ['Benign finding', 'Moderate concern', 'High risk', 'Emergency'],
          correct: dayNumber >= 28 ? 3 : dayNumber >= 26 ? 2 : 1,
          explanation: `Clinical significance increases with complexity and patient factors.`,
          difficulty: dayNumber >= 26 ? 'expert' : 'hard'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    },
    {
      id: `code-pulse-day-${dayNumber}-task-3`,
      type: 'clinical-scenario',
      title: `${topic}: Complex Management`,
      description: `Complex clinical scenarios with ${topic.toLowerCase()}`,
      difficulty: dayNumber >= 26 ? 'expert' : 'hard',
      estimatedTime: 15,
      ecgImage: images[(imageIndex + 2) % images.length],
      questions: [
        {
          id: `complex-clinical-${dayNumber}-1`,
          question: `What is the optimal management strategy for this complex ${topic.toLowerCase()}?`,
          options: ['Conservative approach', 'Aggressive treatment', 'Multidisciplinary care', 'Emergency intervention'],
          correct: dayNumber >= 28 ? 3 : dayNumber >= 26 ? 2 : 1,
          explanation: `Complex rhythms require sophisticated management approaches.`,
          difficulty: dayNumber >= 26 ? 'expert' : 'hard'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    }
  ];
}

// Clinical Integration Tasks (Day 29)
function createClinicalIntegrationTasks(dayNumber: number, baseXP: number, baseGems: number): SimpleTask[] {
  const mixedImages = ECG_IMAGE_MAPPINGS.MIXED_ARRHYTHMIAS;
  
  return [
    {
      id: `code-pulse-day-${dayNumber}-task-1`,
      type: 'clinical-scenario',
      title: 'Multi-System ECG Integration',
      description: 'Integrate all ECG knowledge with complex clinical scenarios',
      difficulty: 'expert',
      estimatedTime: 20,
      ecgImage: mixedImages[0],
      questions: [
        {
          id: `integration-${dayNumber}-1`,
          question: 'In this complex clinical scenario, what is your primary ECG interpretation?',
          options: ['Single rhythm disorder', 'Multiple rhythm abnormalities', 'Artifact vs real changes', 'All of the above'],
          correct: 3,
          explanation: 'Complex cases require comprehensive analysis of all ECG elements.',
          difficulty: 'expert'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    },
    {
      id: `code-pulse-day-${dayNumber}-task-2`,
      type: 'rhythm-recognition',
      title: 'Advanced Pattern Integration',
      description: 'Recognize complex patterns requiring integrated knowledge',
      difficulty: 'expert',
      estimatedTime: 18,
      ecgImage: mixedImages[1],
      questions: [
        {
          id: `pattern-integration-${dayNumber}-1`,
          question: 'This ECG demonstrates which advanced concept?',
          options: ['Single pathology', 'Combined abnormalities', 'Technical artifacts', 'Normal variants'],
          correct: 1,
          explanation: 'Advanced ECGs often show multiple simultaneous abnormalities.',
          difficulty: 'expert'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    },
    {
      id: `code-pulse-day-${dayNumber}-task-3`,
      type: 'ecg-quiz',
      title: 'Comprehensive Assessment',
      description: 'Final integration of all ECG concepts',
      difficulty: 'expert',
      estimatedTime: 25,
      ecgImage: mixedImages[2],
      questions: [
        {
          id: `comprehensive-${dayNumber}-1`,
          question: 'What is your complete assessment of this complex ECG?',
          options: ['Normal study', 'Single abnormality', 'Multiple findings requiring intervention', 'Inconclusive'],
          correct: 2,
          explanation: 'Expert-level ECG interpretation requires synthesis of all learned concepts.',
          difficulty: 'expert'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    }
  ];
}

// Mastery Assessment Tasks (Day 30)
function createMasteryAssessmentTasks(dayNumber: number, baseXP: number, baseGems: number): SimpleTask[] {
  return [
    {
      id: `code-pulse-day-${dayNumber}-task-1`,
      type: 'rhythm-recognition',
      title: 'E-Pulsepoints Mastery Challenge',
      description: 'Demonstrate mastery across all rhythm types',
      difficulty: 'expert',
      estimatedTime: 30,
      ecgImage: ECG_IMAGE_MAPPINGS.NORMAL[0],
      questions: [
        {
          id: `mastery-${dayNumber}-1`,
          question: 'Identify this rhythm and its clinical significance',
          options: ['Normal - no action needed', 'Abnormal - monitoring required', 'Pathological - treatment needed', 'Emergency - immediate action'],
          correct: 0,
          explanation: 'This demonstrates normal sinus rhythm requiring no intervention.',
          difficulty: 'expert'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    },
    {
      id: `code-pulse-day-${dayNumber}-task-2`,
      type: 'ecg-quiz',
      title: 'Comprehensive E-Pulsepoints Mastery',
      description: 'Final comprehensive assessment of all ECG knowledge',
      difficulty: 'expert',
      estimatedTime: 35,
      ecgImage: ECG_IMAGE_MAPPINGS.ATRIAL_ARRHYTHMIAS[0],
      questions: [
        {
          id: `final-mastery-${dayNumber}-1`,
          question: 'What is your expert assessment of this complex rhythm?',
          options: ['Atrial fibrillation with controlled response', 'Atrial fibrillation with rapid response', 'Atrial flutter with variable block', 'Multifocal atrial tachycardia'],
          correct: 0,
          explanation: 'This shows atrial fibrillation with controlled ventricular response.',
          difficulty: 'expert'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    },
    {
      id: `code-pulse-day-${dayNumber}-task-3`,
      type: 'clinical-scenario',
      title: 'ECG Master Certification',
      description: 'Final clinical integration challenge',
      difficulty: 'expert',
      estimatedTime: 40,
      ecgImage: ECG_IMAGE_MAPPINGS.VT[0],
      questions: [
        {
          id: `certification-${dayNumber}-1`,
          question: 'In this emergency scenario, what is your immediate action?',
          options: ['Continuous monitoring', 'Medication administration', 'Immediate cardioversion', 'Cardiology consultation'],
          correct: 2,
          explanation: 'Ventricular tachycardia with hemodynamic compromise requires immediate cardioversion.',
          difficulty: 'expert'
        }
      ],
      rewards: { xp: 0, gems: 0 },
      unlocked: true,
      completed: false
    }
  ];
}

// ============= CRISIS SIMULATOR TASK CREATION FUNCTIONS =============

// WEEK 1: LETHAL ARRHYTHMIAS (Days 1-7)
function createShockWaveDay1Task(): SimpleTask {
  return {
    id: 'shock-wave-day-1-task-1',
    type: 'crisis-simulator',
    title: 'Code Blue: Ventricular Fibrillation',
    description: '58-year-old post-MI patient suddenly collapses. Monitor shows chaotic rhythm.',
    difficulty: 'expert',
    estimatedTime: 12,
    ecgImage: '/ecg/best_ecg_images/Monomorphic-VT.png',
    questions: [],
    crisisScenario: {
      id: 'vf-emergency-day1',
      title: 'Witnessed Ventricular Fibrillation Arrest',
      patientInfo: {
        age: 58,
        gender: 'Male',
        presentation: 'Day 2 post-STEMI, sudden unresponsiveness during ambulation',
        vitalSigns: 'No pulse, agonal respirations, cyanotic'
      },
      timeLimit: 0,
      ecgImage: '/ecg/best_ecg_images/Monomorphic-VT.png',
      initialFindings: [
        'Witnessed collapse during cardiac rehab',
        'Coarse ventricular fibrillation on monitor',
        'No carotid or femoral pulse palpable',
        'Patient cyanotic, pupils dilating',
        'Defibrillator charging available'
      ],
      decisions: [
        {
          id: 'phase1-immediate',
          phase: 1,
          question: 'Witnessed VF arrest. What is your immediate priority?',
          timeAllowed: 0,
          criticalLevel: 'critical',
          options: [
            {
              id: 'option1',
              text: '⚡ Immediate defibrillation 200J biphasic',
              isCorrect: true,
              immediateConsequence: 'Shock delivered! Analyzing rhythm...',
              points: 100,
              feedback: 'Perfect! Witnessed VF requires immediate defibrillation for best survival.',
              nextPhase: 2
            },
            {
              id: 'option2',
              text: '🫁 Start CPR compressions first',
              isCorrect: false,
              immediateConsequence: 'CPR started but valuable time lost',
              points: 60,
              feedback: 'In witnessed VF with defibrillator ready, shock first!',
              nextPhase: 2
            },
            {
              id: 'option3',
              text: '💊 Establish IV access for medications',
              isCorrect: false,
              immediateConsequence: 'Critical delay - patient deteriorating',
              points: 20,
              feedback: 'VF is a shockable rhythm - electricity first, drugs later!',
              nextPhase: 2
            }
          ]
        },
        {
          id: 'phase2-post-shock',
          phase: 2,
          question: 'Post-shock rhythm check shows fine VF. Next action?',
          timeAllowed: 0,
          criticalLevel: 'critical',
          options: [
            {
              id: 'option1',
              text: '🫁 Immediate CPR 30:2 for 2 minutes',
              isCorrect: true,
              immediateConsequence: 'High-quality CPR initiated',
              points: 100,
              feedback: 'Correct! After shock, immediate CPR before rhythm check.',
              nextPhase: 3
            },
            {
              id: 'option2',
              text: '⚡ Immediate second shock',
              isCorrect: false,
              immediateConsequence: 'Second shock without CPR',
              points: 40,
              feedback: 'Need CPR first to perfuse coronaries for better defibrillation.',
              nextPhase: 3
            },
            {
              id: 'option3',
              text: '💊 Epinephrine 1mg IV',
              isCorrect: false,
              immediateConsequence: 'Drug given but compressions needed',
              points: 60,
              feedback: 'CPR first, then epinephrine after 2 minutes.',
              nextPhase: 3
            }
          ]
        },
        {
          id: 'phase3-rosc',
          phase: 3,
          question: 'After 2 cycles, patient has weak pulse, BP 70/40. Next priority?',
          timeAllowed: 20,
          criticalLevel: 'high',
          options: [
            {
              id: 'option1',
              text: '🏥 Post-arrest care: 12-lead ECG, hypothermia protocol',
              isCorrect: true,
              immediateConsequence: 'ROSC stabilized, comprehensive care initiated',
              points: 100,
              feedback: 'Excellent! Post-arrest care crucial for neurological outcome.',
              nextPhase: 4
            },
            {
              id: 'option2',
              text: '💊 Dopamine drip for hypotension',
              isCorrect: false,
              immediateConsequence: 'Pressors started but incomplete care',
              points: 70,
              feedback: 'Pressors may help, but comprehensive post-arrest care is priority.',
              nextPhase: 4
            },
            {
              id: 'option3',
              text: '🚪 Transfer to general ward',
              isCorrect: false,
              immediateConsequence: 'Inappropriate disposition',
              points: 30,
              feedback: 'Post-arrest patients need ICU monitoring and targeted temperature management.',
              nextPhase: 4
            }
          ]
        }
      ],
      learningObjectives: [
        'Recognize ventricular fibrillation immediately',
        'Apply witnessed arrest defibrillation protocols',
        'Understand post-ROSC targeted temperature management',
        'Prioritize interventions in cardiac arrest',
        'Execute high-quality CPR techniques'
      ]
    },
    rewards: { xp: 0, gems: 0 },
    unlocked: true,
    completed: false
  };
}

function createShockWaveDay2Task(): SimpleTask {
  return {
    id: 'shock-wave-day-2-task-1',
    type: 'crisis-simulator',
    title: 'Polymorphic VT: Torsades de Pointes',
    description: '45-year-old female on multiple medications develops twisting VT pattern.',
    difficulty: 'expert',
    estimatedTime: 14,
    ecgImage: '/ecg/best_ecg_images/Torsades-de-pointes.png',
    questions: [],
    crisisScenario: {
      id: 'torsades-emergency-day2',
      title: 'Torsades de Pointes - Drug-Induced',
      patientInfo: {
        age: 45,
        gender: 'Female',
        presentation: 'Psychiatric patient on haloperidol, sudden syncope with seizure-like activity',
        vitalSigns: 'HR 240 irregular, BP unmeasurable, unconscious'
      },
      timeLimit: 0,
      ecgImage: '/ecg/best_ecg_images/Torsades-de-pointes.png',
      initialFindings: [
        'Polymorphic VT with twisting QRS axis',
        'Recent QTc measurement was 580ms',
        'Patient on haloperidol, ciprofloxacin, amiodarone',
        'Hypokalemia (K+ 2.8) and hypomagnesemia (Mg 1.2)',
        'Witnessed event, defibrillator available'
      ],
      decisions: [
        {
          id: 'phase1-recognition',
          phase: 1,
          question: 'Polymorphic VT in patient with prolonged QT. Immediate action?',
          timeAllowed: 0,
          criticalLevel: 'critical',
          options: [
            {
              id: 'option1',
              text: '⚡ Immediate synchronized cardioversion',
              isCorrect: false,
              immediateConsequence: 'Sync mode fails on polymorphic VT',
              points: 40,
              feedback: 'Polymorphic VT needs unsynchronized shock - treat like VF!',
              nextPhase: 2
            },
            {
              id: 'option2',
              text: '⚡ Immediate defibrillation (unsynchronized)',
              isCorrect: true,
              immediateConsequence: 'Successful defibrillation, rhythm converts',
              points: 100,
              feedback: 'Correct! Torsades is hemodynamically unstable - shock like VF.',
              nextPhase: 2
            },
            {
              id: 'option3',
              text: '💊 IV magnesium 2g push',
              isCorrect: false,
              immediateConsequence: 'Drug given but patient still unstable',
              points: 60,
              feedback: 'Magnesium is key for Torsades, but shock unstable patients first!',
              nextPhase: 2
            }
          ]
        },
        {
          id: 'phase2-conversion',
          phase: 2,
          question: 'Converted to sinus rhythm. How do you prevent Torsades recurrence?',
          timeAllowed: 0,
          criticalLevel: 'high',
          options: [
            {
              id: 'option1',
              text: '💊 Magnesium 2g IV + discontinue QT-prolonging drugs',
              isCorrect: true,
              immediateConsequence: 'Mg repleted, offending drugs stopped',
              points: 100,
              feedback: 'Perfect! Magnesium is first-line for Torsades prevention.',
              nextPhase: 3
            },
            {
              id: 'option2',
              text: '💊 Amiodarone bolus for rhythm control',
              isCorrect: false,
              immediateConsequence: 'Amiodarone worsens QT prolongation',
              points: 20,
              feedback: 'Amiodarone prolongs QT further - contraindicated!',
              nextPhase: 3
            },
            {
              id: 'option3',
              text: '⚡ Prepare for immediate repeat cardioversion',
              isCorrect: false,
              immediateConsequence: 'Patient stable but root cause not addressed',
              points: 50,
              feedback: 'Need to prevent recurrence with magnesium and drug cessation.',
              nextPhase: 3
            }
          ]
        },
        {
          id: 'phase3-prevention',
          phase: 3,
          question: 'Patient stable. What additional interventions prevent recurrence?',
          timeAllowed: 0,
          criticalLevel: 'medium',
          options: [
            {
              id: 'option1',
              text: '⚡ Overdrive pacing at 100-120 bpm',
              isCorrect: true,
              immediateConsequence: 'Temporary pacing suppresses ectopy',
              points: 100,
              feedback: 'Excellent! Overdrive pacing shortens QT and prevents pause-dependent Torsades.',
              nextPhase: 4
            },
            {
              id: 'option2',
              text: '💊 Beta-blocker to slow heart rate',
              isCorrect: false,
              immediateConsequence: 'Bradycardia may trigger more Torsades',
              points: 30,
              feedback: 'Beta-blockers can worsen pause-dependent Torsades!',
              nextPhase: 4
            },
            {
              id: 'option3',
              text: '🔬 Just monitor electrolytes',
              isCorrect: false,
              immediateConsequence: 'Monitoring alone insufficient',
              points: 60,
              feedback: 'Need active prevention - overdrive pacing is key.',
              nextPhase: 4
            }
          ]
        }
      ],
      learningObjectives: [
        'Recognize polymorphic VT (Torsades de Pointes)',
        'Understand QT-prolonging drug interactions',
        'Apply magnesium therapy for Torsades',
        'Implement overdrive pacing protocols',
        'Prevent pause-dependent arrhythmias'
      ]
    },
    rewards: { xp: 0, gems: 0 },
    unlocked: false,
    completed: false
  };
}

function createShockWaveDay3Task(): SimpleTask {
  return {
    id: 'shock-wave-day-3-task-1',
    type: 'crisis-simulator',
    title: 'Unstable Wide Complex Tachycardia',
    description: '72-year-old with chest pain and wide QRS tachycardia. SVT vs VT dilemma.',
    difficulty: 'expert',
    estimatedTime: 16,
    ecgImage: '/ecg/best_ecg_images/Monomorphic-VT.png',
    questions: [],
    crisisScenario: {
      id: 'wide-complex-vt-day3',
      title: 'Wide Complex Tachycardia - Hemodynamic Compromise',
      patientInfo: {
        age: 72,
        gender: 'Male',
        presentation: 'Chest pain 2 hours, sudden palpitations, diaphoresis, altered mental status',
        vitalSigns: 'HR 200, BP 85/55, RR 28, O2Sat 89%, confused'
      },
      timeLimit: 0,
      ecgImage: '/ecg/best_ecg_images/Monomorphic-VT.png',
      initialFindings: [
        'Wide QRS (>120ms) regular tachycardia at 200 bpm',
        'AV dissociation visible in rhythm strip',
        'Patient hypotensive and confused',
        'Troponin elevated, known CAD history',
        'No response to carotid massage'
      ],
      decisions: [
        {
          id: 'phase1-diagnosis',
          phase: 1,
          question: 'Wide complex tachycardia with hemodynamic instability. Most likely diagnosis?',
          timeAllowed: 20,
          criticalLevel: 'critical',
          options: [
            {
              id: 'option1',
              text: '⚡ Ventricular tachycardia - treat as VT',
              isCorrect: true,
              immediateConsequence: 'Diagnosed as VT, preparing appropriate treatment',
              points: 100,
              feedback: 'Correct! Wide QRS + AV dissociation = VT until proven otherwise.',
              nextPhase: 2
            },
            {
              id: 'option2',
              text: '💓 SVT with aberrancy - try adenosine',
              isCorrect: false,
              immediateConsequence: 'Adenosine ineffective, patient deteriorating',
              points: 40,
              feedback: 'AV dissociation rules out SVT. Adenosine dangerous in VT.',
              nextPhase: 2
            },
            {
              id: 'option3',
              text: '🔬 Need more tests before treatment',
              isCorrect: false,
              immediateConsequence: 'Dangerous delay, patient becoming more unstable',
              points: 20,
              feedback: 'Unstable patient needs immediate treatment!',
              nextPhase: 2
            }
          ]
        },
        {
          id: 'phase2-treatment',
          phase: 2,
          question: 'Unstable VT confirmed. Immediate treatment?',
          timeAllowed: 15,
          criticalLevel: 'critical',
          options: [
            {
              id: 'option1',
              text: '⚡ Synchronized cardioversion 100J',
              isCorrect: true,
              immediateConsequence: 'Successful cardioversion to sinus rhythm',
              points: 100,
              feedback: 'Perfect! Unstable VT requires immediate synchronized cardioversion.',
              nextPhase: 3
            },
            {
              id: 'option2',
              text: '💊 Amiodarone 150mg IV over 10 minutes',
              isCorrect: false,
              immediateConsequence: 'Drug loading too slow for unstable patient',
              points: 60,
              feedback: 'Amiodarone for stable VT. Unstable patients need electricity!',
              nextPhase: 3
            },
            {
              id: 'option3',
              text: '💊 Lidocaine 1-1.5mg/kg IV bolus',
              isCorrect: false,
              immediateConsequence: 'Antiarrhythmic ineffective for unstable VT',
              points: 50,
              feedback: 'Lidocaine for stable VT. This patient needs cardioversion.',
              nextPhase: 3
            }
          ]
        },
        {
          id: 'phase3-post-conversion',
          phase: 3,
          question: 'Converted to sinus rhythm, BP improving. Next priority?',
          timeAllowed: 25,
          criticalLevel: 'high',
          options: [
            {
              id: 'option1',
              text: '🫀 Urgent cardiac catheterization for acute MI',
              isCorrect: true,
              immediateConsequence: 'Cath lab activated, STEMI protocol initiated',
              points: 100,
              feedback: 'Excellent! VT often indicates acute MI - urgent revascularization needed.',
              nextPhase: 4
            },
            {
              id: 'option2',
              text: '💊 Maintenance amiodarone drip',
              isCorrect: false,
              immediateConsequence: 'Arrhythmia suppressed but underlying cause missed',
              points: 70,
              feedback: 'Antiarrhythmics help, but treat the underlying MI first.',
              nextPhase: 4
            },
            {
              id: 'option3',
              text: '📊 Echocardiogram and monitoring',
              isCorrect: false,
              immediateConsequence: 'Diagnostic delay for treatable MI',
              points: 50,
              feedback: 'VT with elevated troponins needs urgent cath, not just monitoring.',
              nextPhase: 4
            }
          ]
        }
      ],
      learningObjectives: [
        'Differentiate VT from SVT with aberrancy',
        'Recognize hemodynamic instability criteria',
        'Apply synchronized cardioversion techniques',
        'Understand VT as marker of acute MI',
        'Prioritize urgent revascularization'
      ]
    },
    rewards: { xp: 0, gems: 0 },
    unlocked: false,
    completed: false
  };
}

// WEEK 1 CONTINUED: ACUTE CORONARY SYNDROMES (Days 4-7)
function createShockWaveDay4Task(): SimpleTask {
  return {
    id: 'shock-wave-day-4-task-1',
    type: 'crisis-simulator',
    title: 'Anterior STEMI with Cardiogenic Shock',
    description: '52-year-old presents with massive anterior MI and cardiogenic shock.',
    difficulty: 'expert',
    estimatedTime: 18,
    ecgImage: '/ecg/best_ecg_images/AWMI.png',
    questions: [],
    crisisScenario: {
      id: 'anterior-stemi-shock-day4',
      title: 'Massive Anterior STEMI - Cardiogenic Shock',
      patientInfo: {
        age: 52,
        gender: 'Male',
        presentation: 'Severe chest pain 30 minutes, cold, clammy, weak pulse',
        vitalSigns: 'HR 110, BP 70/45, CI <2.0, PCWP 25, cold extremities'
      },
      timeLimit: 0,
      ecgImage: '/ecg/best_ecg_images/AWMI.png',
      initialFindings: [
        'ST elevation >2mm in V1-V6, I, aVL',
        'New Q waves in V2-V4',
        'Reciprocal changes in II, III, aVF',
        'Cardiogenic shock (SBP <90, CI <2.0)',
        'Killip Class IV - pulmonary edema'
      ],
      decisions: [
        {
          id: 'phase1-recognition',
          phase: 1,
          question: 'Anterior STEMI with cardiogenic shock. Most urgent intervention?',
          timeAllowed: 25,
          criticalLevel: 'critical',
          options: [
            {
              id: 'option1',
              text: '🏥 Emergency PCI within 60 minutes + IABP',
              isCorrect: true,
              immediateConsequence: 'Cath lab activated, IABP placed',
              points: 100,
              feedback: 'Perfect! Primary PCI + mechanical support for cardiogenic shock.',
              nextPhase: 2
            },
            {
              id: 'option2',
              text: '💊 Thrombolytics + pressors',
              isCorrect: false,
              immediateConsequence: 'Slower reperfusion, shock persists',
              points: 60,
              feedback: 'PCI superior to lytics in cardiogenic shock.',
              nextPhase: 2
            },
            {
              id: 'option3',
              text: '💊 Diuretics for pulmonary edema',
              isCorrect: false,
              immediateConsequence: 'Further hypotension, worsening shock',
              points: 20,
              feedback: 'Cardiogenic shock needs reperfusion, not volume reduction!',
              nextPhase: 2
            }
          ]
        },
        {
          id: 'phase2-support',
          phase: 2,
          question: 'IABP placed, going to cath lab. Additional support needed?',
          timeAllowed: 20,
          criticalLevel: 'critical',
          options: [
            {
              id: 'option1',
              text: '💊 Dobutamine + norepinephrine',
              isCorrect: true,
              immediateConsequence: 'Inotropic and vasopressor support initiated',
              points: 100,
              feedback: 'Correct! Need both inotropic and vasopressor support.',
              nextPhase: 3
            },
            {
              id: 'option2',
              text: '💊 High-dose dopamine only',
              isCorrect: false,
              immediateConsequence: 'Inadequate support, arrhythmias risk',
              points: 70,
              feedback: 'High-dose dopamine increases arrhythmia risk.',
              nextPhase: 3
            },
            {
              id: 'option3',
              text: '🚫 Avoid pressors, IABP sufficient',
              isCorrect: false,
              immediateConsequence: 'Persistent hypotension, organ hypoperfusion',
              points: 40,
              feedback: 'Severe shock needs pharmacologic support too.',
              nextPhase: 3
            }
          ]
        },
        {
          id: 'phase3-post-pci',
          phase: 3,
          question: 'LAD opened successfully, but shock persists. Next consideration?',
          timeAllowed: 30,
          criticalLevel: 'high',
          options: [
            {
              id: 'option1',
              text: '🔧 Impella or ECMO evaluation',
              isCorrect: true,
              immediateConsequence: 'Advanced mechanical support considered',
              points: 100,
              feedback: 'Excellent! Refractory shock may need advanced MCS.',
              nextPhase: 4
            },
            {
              id: 'option2',
              text: '💊 Increase inotrope doses',
              isCorrect: false,
              immediateConsequence: 'Increased arrhythmias, limited improvement',
              points: 60,
              feedback: 'High-dose pressors have limits and increase arrhythmias.',
              nextPhase: 4
            },
            {
              id: 'option3',
              text: '⏰ Wait and see approach',
              isCorrect: false,
              immediateConsequence: 'Continued shock, organ failure risk',
              points: 30,
              feedback: 'Refractory shock needs escalation, not waiting.',
              nextPhase: 4
            }
          ]
        }
      ],
      learningObjectives: [
        'Recognize cardiogenic shock criteria',
        'Prioritize primary PCI in shock',
        'Understand mechanical circulatory support',
        'Apply appropriate vasoactive agents',
        'Escalate care for refractory shock'
      ]
    },
    rewards: { xp: 0, gems: 0 },
    unlocked: false,
    completed: false
  };
}

function createShockWaveDay5Task(): SimpleTask {
  return {
    id: 'shock-wave-day-5-task-1',
    type: 'crisis-simulator',
    title: 'Inferior MI with Complete Heart Block',
    description: '68-year-old with inferior STEMI develops complete AV block and hypotension.',
    difficulty: 'expert',
    estimatedTime: 16,
    ecgImage: '/ecg/best_ecg_images/complete-heart-block.png',
    questions: [],
    crisisScenario: {
      id: 'inferior-mi-chb-day5',
      title: 'Inferior STEMI with Complete Heart Block',
      patientInfo: {
        age: 68,
        gender: 'Female',
        presentation: 'Chest pain 45 minutes, sudden bradycardia and hypotension',
        vitalSigns: 'HR 35, BP 80/50, diaphoretic, nauseous'
      },
      timeLimit: 0,
      ecgImage: '/ecg/best_ecg_images/complete-heart-block.png',
      initialFindings: [
        'ST elevation in II, III, aVF (>2mm)',
        'Complete AV dissociation, ventricular rate 35',
        'Right ventricular involvement (V4R elevation)',
        'Hypotension with bradycardia',
        'Cannon A waves on examination'
      ],
      decisions: [
        {
          id: 'phase1-recognition',
          phase: 1,
          question: 'Inferior STEMI with complete AV block and hypotension. Priority?',
          timeAllowed: 20,
          criticalLevel: 'critical',
          options: [
            {
              id: 'option1',
              text: '⚡ Immediate transcutaneous pacing',
              isCorrect: true,
              immediateConsequence: 'TCP initiated, heart rate increased',
              points: 100,
              feedback: 'Correct! Symptomatic CHB needs immediate pacing.',
              nextPhase: 2
            },
            {
              id: 'option2',
              text: '💊 Atropine 1mg IV push',
              isCorrect: false,
              immediateConsequence: 'Minimal response, still hypotensive',
              points: 50,
              feedback: 'Atropine may help nodal blocks but TCP more reliable.',
              nextPhase: 2
            },
            {
              id: 'option3',
              text: '🏥 Direct to cath lab first',
              isCorrect: false,
              immediateConsequence: 'Unstable during transport',
              points: 40,
              feedback: 'Stabilize hemodynamics with pacing first.',
              nextPhase: 2
            }
          ]
        },
        {
          id: 'phase2-stabilization',
          phase: 2,
          question: 'TCP successful, rate 70, BP improving. Next critical step?',
          timeAllowed: 25,
          criticalLevel: 'high',
          options: [
            {
              id: 'option1',
              text: '🏥 Urgent PCI for inferior STEMI',
              isCorrect: true,
              immediateConsequence: 'RCA intervention planned',
              points: 100,
              feedback: 'Perfect! Reperfusion may restore AV conduction.',
              nextPhase: 3
            },
            {
              id: 'option2',
              text: '🔧 Transvenous pacemaker first',
              isCorrect: false,
              immediateConsequence: 'Delay in reperfusion therapy',
              points: 70,
              feedback: 'TCP adequate for transport. PCI more urgent.',
              nextPhase: 3
            },
            {
              id: 'option3',
              text: '💊 Thrombolytics in ED',
              isCorrect: false,
              immediateConsequence: 'Inferior to PCI for this scenario',
              points: 60,
              feedback: 'PCI preferred, especially with cardiogenic shock.',
              nextPhase: 3
            }
          ]
        },
        {
          id: 'phase3-post-pci',
          phase: 3,
          question: 'RCA opened, but AV block persists. Management?',
          timeAllowed: 30,
          criticalLevel: 'medium',
          options: [
            {
              id: 'option1',
              text: '⏰ Continue TCP, monitor for recovery',
              isCorrect: true,
              immediateConsequence: 'AV conduction monitored, may recover',
              points: 100,
              feedback: 'Correct! Inferior MI CHB often recovers after reperfusion.',
              nextPhase: 4
            },
            {
              id: 'option2',
              text: '🔧 Immediate permanent pacemaker',
              isCorrect: false,
              immediateConsequence: 'Premature permanent intervention',
              points: 50,
              feedback: 'Most inferior MI CHB recovers - wait 24-48 hours.',
              nextPhase: 4
            },
            {
              id: 'option3',
              text: '💊 Stop pacing, try medical therapy',
              isCorrect: false,
              immediateConsequence: 'Return of symptomatic bradycardia',
              points: 30,
              feedback: 'Continue pacing until spontaneous recovery.',
              nextPhase: 4
            }
          ]
        }
      ],
      learningObjectives: [
        'Recognize inferior STEMI complications',
        'Manage AV block in acute MI',
        'Understand RCA territory involvement',
        'Apply temporary vs permanent pacing',
        'Predict AV conduction recovery'
      ]
    },
    rewards: { xp: 0, gems: 0 },
    unlocked: false,
    completed: false
  };
}

function createShockWaveDay6Task(): SimpleTask {
  return {
    id: 'shock-wave-day-6-task-1',
    type: 'crisis-simulator',
    title: 'Massive PE with RV Strain',
    description: 'Post-operative patient with massive pulmonary embolism and hemodynamic collapse.',
    difficulty: 'expert',
    estimatedTime: 16,
    ecgImage: '/ecg/best_ecg_images/SVT.png',
    questions: [],
    crisisScenario: {
      id: 'massive-pe-day6',
      title: 'Massive Pulmonary Embolism - RV Failure',
      patientInfo: {
        age: 64,
        gender: 'Female',
        presentation: 'Post-op day 3, sudden dyspnea, chest pain, hypotension',
        vitalSigns: 'HR 125, BP 75/45, RR 32, O2Sat 85%, JVD'
      },
      timeLimit: 300,
      ecgImage: '/ecg/best_ecg_images/SVT.png',
      initialFindings: [
        'S1Q3T3 pattern, right heart strain',
        'Massive clot burden on CT-PA',
        'RV dysfunction on bedside echo',
        'Elevated troponins, BNP >1000',
        'Contraindications to systemic lysis'
      ],
      decisions: [
        {
          id: 'phase1-recognition',
          phase: 1,
          question: 'Massive PE with hemodynamic instability. Immediate action?',
          timeAllowed: 20,
          criticalLevel: 'critical',
          options: [
            {
              id: 'option1',
              text: '🏥 Emergency pulmonary embolectomy',
              isCorrect: true,
              immediateConsequence: 'Surgical consultation emergent',
              points: 100,
              feedback: 'Correct! Massive PE with contraindications to lysis needs surgery.',
              nextPhase: 2
            },
            {
              id: 'option2',
              text: '💊 Systemic thrombolytics despite risk',
              isCorrect: false,
              immediateConsequence: 'High bleeding risk in post-op patient',
              points: 60,
              feedback: 'Post-operative bleeding risk too high for systemic lysis.',
              nextPhase: 2
            },
            {
              id: 'option3',
              text: '💊 Heparin and supportive care',
              isCorrect: false,
              immediateConsequence: 'Continued hemodynamic deterioration',
              points: 40,
              feedback: 'Massive PE needs active intervention, not just anticoagulation.',
              nextPhase: 2
            }
          ]
        }
      ],
      learningObjectives: [
        'Recognize massive PE ECG changes',
        'Understand embolectomy indications',
        'Manage RV failure',
        'Risk-stratify PE treatment',
        'Apply emergency interventions'
      ]
    },
    rewards: { xp: 0, gems: 0 },
    unlocked: false,
    completed: false
  };
}

function createShockWaveDay7Task(): SimpleTask {
  return {
    id: 'shock-wave-day-7-task-1',
    type: 'crisis-simulator',
    title: 'Aortic Dissection with Tamponade',
    description: 'Hypertensive emergency with acute aortic dissection and cardiac tamponade.',
    difficulty: 'expert',
    estimatedTime: 18,
    ecgImage: '/ecg/best_ecg_images/electrical-alterans.png',
    questions: [],
    crisisScenario: {
      id: 'aortic-dissection-day7',
      title: 'Type A Aortic Dissection - Cardiac Tamponade',
      patientInfo: {
        age: 55,
        gender: 'Male',
        presentation: 'Tearing chest pain, syncope, unequal pulses',
        vitalSigns: 'HR 110, BP 90/60 (R arm), 60/40 (L arm), pulsus 25mmHg'
      },
      timeLimit: 0,
      ecgImage: '/ecg/best_ecg_images/electrical-alterans.png',
      initialFindings: [
        'Low voltage QRS complexes',
        'Electrical alternans pattern',
        'Pericardial effusion on echo',
        'Type A dissection on CTA',
        'Signs of cardiac tamponade'
      ],
      decisions: [
        {
          id: 'phase1-recognition',
          phase: 1,
          question: 'Type A dissection with tamponade. Most urgent intervention?',
          timeAllowed: 15,
          criticalLevel: 'critical',
          options: [
            {
              id: 'option1',
              text: '🏥 Emergency cardiac surgery',
              isCorrect: true,
              immediateConsequence: 'CT surgery activated STAT',
              points: 100,
              feedback: 'Correct! Type A dissection with tamponade needs immediate surgery.',
              nextPhase: 2
            },
            {
              id: 'option2',
              text: '💉 Pericardiocentesis first',
              isCorrect: false,
              immediateConsequence: 'Risk of worsening dissection',
              points: 50,
              feedback: 'Pericardiocentesis dangerous in aortic dissection.',
              nextPhase: 2
            },
            {
              id: 'option3',
              text: '💊 Control blood pressure first',
              isCorrect: false,
              immediateConsequence: 'Tamponade physiology worsens',
              points: 30,
              feedback: 'Tamponade needs immediate relief, surgery urgent.',
              nextPhase: 2
            }
          ]
        }
      ],
      learningObjectives: [
        'Recognize tamponade ECG patterns',
        'Diagnose aortic dissection complications',
        'Understand surgical urgency',
        'Manage hemodynamic instability',
        'Avoid dangerous interventions'
      ]
    },
    rewards: { xp: 0, gems: 0 },
    unlocked: false,
    completed: false
  };
}

// WEEK 2: ELECTROLYTE AND DRUG EMERGENCIES (Days 8-14) - PLACEHOLDER FUNCTIONS
// Each day will need to be implemented with detailed medical scenarios
function createShockWaveDay8Task(): SimpleTask { return createBasicCrisisTask(8, 'Hyperkalemia Crisis', 'Severe hyperkalemia with sine wave pattern', '/ecg/best_ecg_images/complete-heart-block.png'); }
function createShockWaveDay9Task(): SimpleTask { return createBasicCrisisTask(9, 'Digoxin Toxicity', 'Severe digitalis toxicity with bidirectional VT', '/ecg/best_ecg_images/Monomorphic-VT.png'); }
function createShockWaveDay10Task(): SimpleTask { return createBasicCrisisTask(10, 'Hypothermic Arrest', 'Severe hypothermia with Osborn waves and VF', '/ecg/best_ecg_images/Monomorphic-VT.png'); }
function createShockWaveDay11Task(): SimpleTask { return createBasicCrisisTask(11, 'Brugada Storm', 'Brugada syndrome with electrical storm', '/ecg/best_ecg_images/RBBB.png'); }
function createShockWaveDay12Task(): SimpleTask { return createBasicCrisisTask(12, 'ARVD Crisis', 'Arrhythmogenic RV dysplasia with VT storm', '/ecg/best_ecg_images/Monomorphic-VT.png'); }
function createShockWaveDay13Task(): SimpleTask { return createBasicCrisisTask(13, 'Long QT Storm', 'Congenital LQTS with recurrent Torsades', '/ecg/best_ecg_images/Torsades-de-pointes.png'); }
function createShockWaveDay14Task(): SimpleTask { return createBasicCrisisTask(14, 'Cocaine Overdose', 'Cocaine-induced wide complex VT and seizures', '/ecg/best_ecg_images/Monomorphic-VT.png'); }

// WEEK 3: COMPLEX ARRHYTHMIAS (Days 15-21) - PLACEHOLDER FUNCTIONS
function createShockWaveDay15Task(): SimpleTask { return createBasicCrisisTask(15, 'Tricyclic Overdose', 'TCA poisoning with wide QRS and hypotension', '/ecg/best_ecg_images/long_QT_prolongation.png'); }
function createShockWaveDay16Task(): SimpleTask { return createBasicCrisisTask(16, 'Magnesium Depletion', 'Severe hypomagnesemia with Torsades and seizures', '/ecg/best_ecg_images/Torsades-de-pointes.png'); }
function createShockWaveDay17Task(): SimpleTask { return createBasicCrisisTask(17, 'WPW AF Crisis', 'WPW with rapid AF and hemodynamic collapse', '/ecg/best_ecg_images/WPW-syndrome.png'); }
function createShockWaveDay18Task(): SimpleTask { return createBasicCrisisTask(18, 'Hypercalcemia Crisis', 'Severe hypercalcemia with short QT and arrest', '/ecg/best_ecg_images/SVT.png'); }
function createShockWaveDay19Task(): SimpleTask { return createBasicCrisisTask(19, 'Pacemaker Failure', 'Pacemaker malfunction with loss of capture', '/ecg/best_ecg_images/complete-heart-block.png'); }
function createShockWaveDay20Task(): SimpleTask { return createBasicCrisisTask(20, 'ICD Storm', 'ICD electrical storm with multiple shocks', '/ecg/best_ecg_images/Monomorphic-VT.png'); }
function createShockWaveDay21Task(): SimpleTask { return createBasicCrisisTask(21, 'Peripartum Crisis', 'Peripartum cardiomyopathy with VT and shock', '/ecg/best_ecg_images/lateral-wall-mi.png'); }

// WEEK 4: SPECIALIZED EMERGENCIES (Days 22-28) - PLACEHOLDER FUNCTIONS
function createShockWaveDay22Task(): SimpleTask { return createBasicCrisisTask(22, 'Thyroid Storm', 'Thyrotoxicosis with rapid AF and heart failure', '/ecg/best_ecg_images/afib-rvr.png'); }
function createShockWaveDay23Task(): SimpleTask { return createBasicCrisisTask(23, 'Post-Op Tamponade', 'Cardiac surgery tamponade with electrical alternans', '/ecg/best_ecg_images/electrical-alterans.png'); }
function createShockWaveDay24Task(): SimpleTask { return createBasicCrisisTask(24, 'Transplant Rejection', 'Heart transplant rejection with VT and failure', '/ecg/best_ecg_images/Monomorphic-VT.png'); }
function createShockWaveDay25Task(): SimpleTask { return createBasicCrisisTask(25, 'Septic Shock AF', 'Sepsis with rapid AF and multiorgan failure', '/ecg/best_ecg_images/afib-rvr.png'); }
function createShockWaveDay26Task(): SimpleTask { return createBasicCrisisTask(26, 'Dialysis Emergency', 'Dialysis disequilibrium with arrhythmias', '/ecg/best_ecg_images/complete-heart-block.png'); }
function createShockWaveDay27Task(): SimpleTask { return createBasicCrisisTask(27, 'Electrical Injury', 'High-voltage electrical injury with VF', '/ecg/best_ecg_images/Monomorphic-VT.png'); }
function createShockWaveDay28Task(): SimpleTask { return createBasicCrisisTask(28, 'Commotio Cordis', 'Sudden cardiac arrest from chest impact', '/ecg/best_ecg_images/Monomorphic-VT.png'); }

// FINAL CHALLENGES (Days 29-30) - PLACEHOLDER FUNCTIONS  
function createShockWaveDay29Task(): SimpleTask { return createBasicCrisisTask(29, 'Multi-Drug Toxicity', 'Polypharmacy overdose with complex arrhythmias', '/ecg/best_ecg_images/Torsades-de-pointes.png'); }
function createShockWaveDay30Task(): SimpleTask { return createBasicCrisisTask(30, 'Code Blue Master', 'Ultimate crisis simulation - multiple emergencies', '/ecg/best_ecg_images/Monomorphic-VT.png'); }

// Helper function for placeholder tasks
function createBasicCrisisTask(dayNumber: number, title: string, description: string, ecgImagePath: string): SimpleTask {
  return {
    id: `shock-wave-day-${dayNumber}-task-1`,
    type: 'crisis-simulator',
    title,
    description,
    difficulty: 'expert',
    estimatedTime: 15,
    ecgImage: ecgImagePath,
    questions: [],
    crisisScenario: {
      id: `crisis-day-${dayNumber}`,
      title: `Day ${dayNumber}: ${title}`,
      patientInfo: {
        age: 45 + (dayNumber % 30),
        gender: dayNumber % 2 === 0 ? 'Female' : 'Male',
        presentation: 'Emergency presentation requiring immediate intervention',
        vitalSigns: 'Critical vital signs - unstable patient'
      },
      timeLimit: 300,
      ecgImage: ecgImagePath,
      initialFindings: [
        'Critical ECG abnormalities detected',
        'Hemodynamic instability present', 
        'Urgent intervention required',
        'High-stakes medical emergency',
        'Expert-level decision making needed'
      ],
      decisions: [
        {
          id: 'phase1-assessment',
          phase: 1,
          question: 'Critical emergency situation. What is your immediate priority?',
          timeAllowed: 30,
          criticalLevel: 'critical',
          options: [
            {
              id: 'option1',
              text: '🏥 Emergency intervention protocol',
              isCorrect: true,
              immediateConsequence: 'Appropriate emergency response initiated',
              points: 100,
              feedback: 'Correct emergency management approach.',
              nextPhase: 2
            },
            {
              id: 'option2',
              text: '📊 Additional diagnostic tests',
              isCorrect: false,
              immediateConsequence: 'Delay in critical intervention',
              points: 60,
              feedback: 'Critical patients need immediate action, not more tests.',
              nextPhase: 2
            },
            {
              id: 'option3',
              text: '⏰ Observation and monitoring',
              isCorrect: false,
              immediateConsequence: 'Patient condition deteriorates',
              points: 30,
              feedback: 'This emergency requires immediate intervention!',
              nextPhase: 2
            }
          ]
        }
      ],
      learningObjectives: [
        'Recognize critical emergency patterns',
        'Apply appropriate intervention protocols',
        'Manage hemodynamic instability',
        'Make rapid clinical decisions',
        'Prioritize life-saving interventions'
      ]
    },
    rewards: { xp: 0, gems: 0 },
    unlocked: false,
    completed: false
  };
}

// ============= MAIN EVENT GENERATION =============

export function generateSimpleEvents(): SimpleEvent[] {
  return [
    {
      id: 'code-pulse',
      title: 'Code Pulse Protocol',
      subtitle: 'Comprehensive E-Pulsepoints Mastery',
      description: 'Master all ECG rhythms through progressive 30-day learning with real medical images',
      theme: eventThemes['code-pulse'],
      totalDays: 30,
      tasksPerDay: 3,
      bannerImage: '/images/events/code-pulse-banner.jpg',
      badgeIcon: '🫀',
      rewards: {
        daily: { xp: 50, gems: 10, hearts: 0 },
        weekly: { xp: 400, gems: 80, hearts: 1 },
        completion: { xp: 2000, gems: 400, hearts: 3, specialBadge: 'ECG Master' }
      },
      unlocked: true,
      days: [
        // Week 1: Normal Rhythms Foundation (Days 1-7)
        {
          id: 'code-pulse-day-1',
          dayNumber: 1,
          title: 'ECG Fundamentals',
          description: 'Master Normal Sinus Rhythm basics with interactive flashcards',
          topic: 'Normal Sinus Rhythm Fundamentals',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232596793_normal-p-wave-detailed.png?alt=media&token=384f1fba-cc5e-4d4c-b624-2dc13e0e9d9a',
          tasks: createDay1Tasks(),
          unlocked: true,
          completed: false
        },
        {
          id: 'code-pulse-day-2',
          dayNumber: 2,
          title: 'Heart Rate Calculation',
          description: 'Master rate calculation methods with normal rhythms',
          topic: 'Normal Rhythms - Rate Variations',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232556039_rate-calculation-methods.png?alt=media&token=2df8b166-7269-4014-b527-cfa7ef8111cf',
          tasks: createNormalRhythmTasks(2, 90, 17),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-3',
          dayNumber: 3,
          title: 'P-Wave Analysis',
          description: 'Deep dive into P-wave morphology and atrial activity',
          topic: 'Normal Rhythms - P-wave Analysis',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232568509_p-wave-systematic-analysis.png?alt=media&token=5ff60f7a-40b3-4ea3-be09-b663f99e5dd6',
          tasks: createNormalRhythmTasks(3, 95, 19),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-4',
          dayNumber: 4,
          title: 'ECG Intervals & Timing',
          description: 'Study PR intervals, QRS duration, and QT measurements',
          topic: 'Normal Rhythms - Intervals & Timing',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232580780_pr-interval-measurement-nsr.png?alt=media&token=99bffc05-7c85-43b1-b24e-5c00377e7461',
          tasks: createNormalRhythmTasks(4, 100, 21),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-5',
          dayNumber: 5,
          title: 'Age-Related Variations',
          description: 'Understand normal rhythm variations across age groups',
          topic: 'Normal Rhythms - Age Variations',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232586124_normal-ecg-variations-overview.png?alt=media&token=fa81b3d7-5df2-4a8a-a380-73f3cf56fdd5',
          tasks: createNormalRhythmTasks(5, 105, 23),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-6',
          dayNumber: 6,
          title: 'Athletic Heart Patterns',
          description: 'Recognize normal ECG patterns in athletes',
          topic: 'Normal Rhythms - Athletic Patterns',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232593981_athletic-heart-syndrome.png?alt=media&token=71d3e495-12d8-4db1-97bf-d03c02229220',
          tasks: createNormalRhythmTasks(6, 110, 25),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-7',
          dayNumber: 7,
          title: 'Normal Rhythm Mastery',
          description: 'Comprehensive assessment and advanced recognition',
          topic: 'Normal Rhythms - Assessment Skills',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232596793_normal-p-wave-detailed.png?alt=media&token=384f1fba-cc5e-4d4c-b624-2dc13e0e9d9a',
          tasks: createNormalRhythmTasks(7, 115, 27),
          unlocked: false,
          completed: false
        },

        // Week 2: Bradycardia (Days 8-14)
        {
          id: 'code-pulse-day-8',
          dayNumber: 8,
          title: 'Introduction to Bradycardia',
          description: 'Learn bradycardia fundamentals and recognition',
          topic: 'Bradycardia - Fundamentals',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232612274_sinus-bradycardia-overview.png?alt=media&token=9186119b-ae71-4f09-856f-c71236587deb',
          tasks: createBradycardiaTasks(8, 120, 29),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-9',
          dayNumber: 9,
          title: 'Sinus Bradycardia',
          description: 'Deep dive into sinus bradycardia patterns',
          topic: 'Bradycardia - Sinus Bradycardia',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232605980_symptomatic-vs-asymptomatic-bradycardia.png?alt=media&token=c3ba3fa1-2e86-49d5-996d-fbc68ef1fd7d',
          tasks: createBradycardiaTasks(9, 125, 31),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-10',
          dayNumber: 10,
          title: 'Junctional Rhythms',
          description: 'Study junctional escape rhythms',
          topic: 'Bradycardia - Junctional Rhythms',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232608442_junctional-escape-rhythm.jpg?alt=media&token=eb61cfed-e3b6-4d13-b7af-28712609cf16',
          tasks: createBradycardiaTasks(10, 130, 33),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-11',
          dayNumber: 11,
          title: 'AV Block Introduction',
          description: 'Introduction to atrioventricular blocks',
          topic: 'Bradycardia - AV Blocks',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232580780_pr-interval-measurement-nsr.png?alt=media&token=99bffc05-7c85-43b1-b24e-5c00377e7461',
          tasks: createBradycardiaTasks(11, 135, 35),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-12',
          dayNumber: 12,
          title: 'First-Degree AV Block',
          description: 'Master first-degree AV block recognition',
          topic: 'Bradycardia - First-Degree AV Block',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232611029_escape-rhythms-intro.jpg?alt=media&token=0c2161d1-7954-4e15-8d4a-3342665ba886',
          tasks: createBradycardiaTasks(12, 140, 37),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-13',
          dayNumber: 13,
          title: 'Second-Degree AV Blocks',
          description: 'Differentiate Mobitz Type I and Type II blocks',
          topic: 'Bradycardia - Second-Degree AV Blocks',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232603393_junctional-vs-ventricular-escape-comparison.jpg?alt=media&token=d85c6be8-684d-417c-97ac-19c20b0cebcd',
          tasks: createBradycardiaTasks(13, 145, 39),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-14',
          dayNumber: 14,
          title: 'Bradycardia Assessment',
          description: 'Comprehensive bradycardia clinical decision making',
          topic: 'Bradycardia - Clinical Assessment',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232583456_athlete-vs-elderly-bradycardia.png?alt=media&token=2e062964-6d82-40b1-9f76-66d256cbc899',
          tasks: createBradycardiaTasks(14, 150, 41),
          unlocked: false,
          completed: false
        },

        // Week 3: Tachycardia (Days 15-21)
        {
          id: 'code-pulse-day-15',
          dayNumber: 15,
          title: 'Introduction to Tachycardia',
          description: 'Learn tachycardia fundamentals and classification',
          topic: 'Tachycardia - Fundamentals',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232556039_rate-calculation-methods.png?alt=media&token=2df8b166-7269-4014-b527-cfa7ef8111cf',
          tasks: createTachycardiaTasks(15, 155, 43),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-16',
          dayNumber: 16,
          title: 'Sinus Tachycardia',
          description: 'Study sinus tachycardia patterns and causes',
          topic: 'Tachycardia - Sinus Tachycardia',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232565430_regular-rhythm-intervals.png?alt=media&token=543a976d-077b-4b3b-b7c4-9ce596f56fc6',
          tasks: createTachycardiaTasks(16, 160, 45),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-17',
          dayNumber: 17,
          title: 'Atrial Tachycardia',
          description: 'Recognize atrial and multifocal atrial tachycardia',
          topic: 'Tachycardia - Atrial Tachycardia',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232561260_300-rule-demonstration.png?alt=media&token=251b9886-ea97-4a37-af64-14e57690f474',
          tasks: createTachycardiaTasks(17, 165, 47),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-18',
          dayNumber: 18,
          title: 'Supraventricular Tachycardia',
          description: 'Master SVT recognition and differentiation',
          topic: 'Tachycardia - SVT',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232556039_rate-calculation-methods.png?alt=media&token=2df8b166-7269-4014-b527-cfa7ef8111cf',
          tasks: createTachycardiaTasks(18, 170, 49),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-19',
          dayNumber: 19,
          title: 'Ventricular Tachycardia Basics',
          description: 'Introduction to ventricular tachycardia patterns',
          topic: 'Tachycardia - VT Basics',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232565430_regular-rhythm-intervals.png?alt=media&token=543a976d-077b-4b3b-b7c4-9ce596f56fc6',
          tasks: createTachycardiaTasks(19, 175, 51),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-20',
          dayNumber: 20,
          title: 'Wide vs Narrow Complex',
          description: 'Differentiate wide and narrow complex tachycardias',
          topic: 'Tachycardia - Wide vs Narrow',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232561260_300-rule-demonstration.png?alt=media&token=251b9886-ea97-4a37-af64-14e57690f474',
          tasks: createTachycardiaTasks(20, 180, 53),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-21',
          dayNumber: 21,
          title: 'Tachycardia Assessment',
          description: 'Comprehensive tachycardia assessment and management',
          topic: 'Tachycardia - Clinical Assessment',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232556039_rate-calculation-methods.png?alt=media&token=2df8b166-7269-4014-b527-cfa7ef8111cf',
          tasks: createTachycardiaTasks(21, 185, 55),
          unlocked: false,
          completed: false
        },

        // Week 4: Advanced Arrhythmias (Days 22-30)
        {
          id: 'code-pulse-day-22',
          dayNumber: 22,
          title: 'Atrial Fibrillation',
          description: 'Master atrial fibrillation recognition and concepts',
          topic: 'Advanced - Atrial Fibrillation',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232568509_p-wave-systematic-analysis.png?alt=media&token=5ff60f7a-40b3-4ea3-be09-b663f99e5dd6',
          tasks: createAdvancedRhythmTasks(22, 'Atrial Fibrillation', 'ATRIAL_FIBRILLATION', 190, 57),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-23',
          dayNumber: 23,
          title: 'Atrial Flutter',
          description: 'Study atrial flutter patterns and conduction ratios',
          topic: 'Advanced - Atrial Flutter',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232572748_p-qrs-t-wave-sequence.png?alt=media&token=614abb72-2e35-41a0-b8d7-04eb72306060',
          tasks: createAdvancedRhythmTasks(23, 'Atrial Flutter', 'ATRIAL_FLUTTER', 195, 59),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-24',
          dayNumber: 24,
          title: 'Bundle Branch Blocks',
          description: 'Differentiate LBBB and RBBB patterns',
          topic: 'Advanced - Bundle Branch Blocks',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232575644_p-wave-characteristics-nsr.png?alt=media&token=4e916274-efc5-4c7b-b1f7-d0856e953247',
          tasks: createAdvancedRhythmTasks(24, 'Bundle Branch Blocks', 'BUNDLE_BRANCH_BLOCKS', 200, 61),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-25',
          dayNumber: 25,
          title: 'Premature Contractions',
          description: 'Study PVCs, PACs, and clinical implications',
          topic: 'Advanced - Premature Contractions',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232600711_p-wave-analysis-overview.png?alt=media&token=70841de9-76c7-404e-a404-04fb7996ca7f',
          tasks: createAdvancedRhythmTasks(25, 'Premature Contractions', 'PVC', 205, 63),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-26',
          dayNumber: 26,
          title: 'Paced Rhythms',
          description: 'Recognize pacemaker rhythms and troubleshoot issues',
          topic: 'Expert - Paced Rhythms',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232578281_bazett-formula-calculation.png?alt=media&token=99007c02-a2e3-4165-8a33-03f4107a8ab4',
          tasks: createAdvancedRhythmTasks(26, 'Paced Rhythms', 'PACED_RHYTHMS', 210, 65),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-27',
          dayNumber: 27,
          title: 'Ischemic Changes',
          description: 'Identify ST-segment changes and ischemic patterns',
          topic: 'Expert - Ischemic Changes',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232622459_artifact-vs-real-rhythm.png?alt=media&token=18dfd7ed-cbee-4274-a6d4-3451d9073aad',
          tasks: createAdvancedRhythmTasks(27, 'Ischemic Changes', 'ISCHEMIA', 215, 67),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-28',
          dayNumber: 28,
          title: 'Complex Arrhythmias',
          description: 'Master complex multi-rhythm scenarios',
          topic: 'Expert - Complex Arrhythmias',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232591102_early-repolarization-vs-stemi.png?alt=media&token=0242fba3-9366-49e6-9446-48f8e74b7f86',
          tasks: createAdvancedRhythmTasks(28, 'Complex Arrhythmias', 'MIXED_ARRHYTHMIAS', 220, 69),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-29',
          dayNumber: 29,
          title: 'Clinical Integration',
          description: 'Integrate all ECG knowledge with clinical scenarios',
          topic: 'Expert - Clinical Integration',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232586124_normal-ecg-variations-overview.png?alt=media&token=fa81b3d7-5df2-4a8a-a380-73f3cf56fdd5',
          tasks: createClinicalIntegrationTasks(29, 225, 71),
          unlocked: false,
          completed: false
        },
        {
          id: 'code-pulse-day-30',
          dayNumber: 30,
          title: 'Mastery Assessment',
          description: 'Final comprehensive assessment of all ECG concepts',
          topic: 'Expert - Mastery Assessment',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232596793_normal-p-wave-detailed.png?alt=media&token=384f1fba-cc5e-4d4c-b624-2dc13e0e9d9a',
          tasks: createMasteryAssessmentTasks(30, 250, 75),
          unlocked: false,
          completed: false
        }
      ]
    },
    {
      id: 'shock-wave',
      title: 'Shock Wave',
      subtitle: 'Emergency ECG Crisis Simulator',
      description: 'Master critical ECG emergencies with real-time decision making under pressure',
      theme: eventThemes['shock-wave'],
      totalDays: 30,
      tasksPerDay: 1, // Focused: 1 intense crisis simulation per day
      bannerImage: '/images/events/shock-wave-banner.jpg',
      badgeIcon: '⚡',
      rewards: {
        daily: { xp: 75, gems: 15, hearts: 0 },
        weekly: { xp: 600, gems: 120, hearts: 1 },
        completion: { xp: 2500, gems: 500, hearts: 4, specialBadge: 'Crisis Master' }
      },
      unlocked: true,
      days: [
        // First 3 days with detailed content
        {
          id: 'shock-wave-day-1',
          dayNumber: 1,
          title: 'VF Emergency Response',
          description: 'Master ventricular fibrillation emergency protocols',
          topic: 'Critical - VF/VT Management',
          dayImage: ECG_IMAGE_MAPPINGS.VT[0],
          tasks: [createShockWaveDay1Task()],
          unlocked: true,
          completed: false
        },
        {
          id: 'shock-wave-day-2',
          dayNumber: 2,
          title: 'Unstable SVT Crisis',
          description: 'Handle unstable supraventricular tachycardia emergencies',
          topic: 'Critical - SVT Emergency Management',
          dayImage: ECG_IMAGE_MAPPINGS.ATRIAL_ARRHYTHMIAS[2],
          tasks: [createShockWaveDay2Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-3',
          dayNumber: 3,
          title: 'Complete Heart Block',
          description: 'Manage symptomatic complete heart block scenarios',
          topic: 'Critical - Bradycardia Emergencies',
          dayImage: ECG_IMAGE_MAPPINGS.CHB[0],
          tasks: [createShockWaveDay3Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-4',
          dayNumber: 4,
          title: 'Anterior STEMI Shock',
          description: 'Massive anterior MI with cardiogenic shock management',
          topic: 'Critical - STEMI Complications',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232615078_inferior-mi.png?alt=media&token=196dd3ba-4c35-41a4-af89-2f45c989a4fd',
          tasks: [createShockWaveDay4Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-5',
          dayNumber: 5,
          title: 'Inferior MI Heart Block',
          description: 'Inferior STEMI with complete AV block and hypotension',
          topic: 'Critical - MI Conduction Blocks',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232615078_inferior-mi.png?alt=media&token=196dd3ba-4c35-41a4-af89-2f45c989a4fd',
          tasks: [createShockWaveDay5Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-6',
          dayNumber: 6,
          title: 'Massive PE Crisis',
          description: 'Massive pulmonary embolism with RV failure',
          topic: 'Critical - PE Management',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232615078_inferior-mi.png?alt=media&token=196dd3ba-4c35-41a4-af89-2f45c989a4fd',
          tasks: [createShockWaveDay6Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-7',
          dayNumber: 7,
          title: 'Aortic Dissection',
          description: 'Type A dissection with cardiac tamponade',
          topic: 'Critical - Aortic Emergency',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232622459_artifact-vs-real-rhythm.png?alt=media&token=18dfd7ed-cbee-4274-a6d4-3451d9073aad',
          tasks: [createShockWaveDay7Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-8',
          dayNumber: 8,
          title: 'Hyperkalemia Crisis',
          description: 'Severe hyperkalemia with sine wave pattern',
          topic: 'Critical - Electrolyte Emergency',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232617561_hyperkalemia.png?alt=media&token=8dd199a6-a77e-4daa-b779-299c8b606c86',
          tasks: [createShockWaveDay8Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-9',
          dayNumber: 9,
          title: 'Digoxin Toxicity',
          description: 'Severe digitalis toxicity with bidirectional VT',
          topic: 'Critical - Drug Toxicity',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232622459_artifact-vs-real-rhythm.png?alt=media&token=18dfd7ed-cbee-4274-a6d4-3451d9073aad',
          tasks: [createShockWaveDay9Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-10',
          dayNumber: 10,
          title: 'Hypothermic Arrest',
          description: 'Severe hypothermia with Osborn waves and VF',
          topic: 'Critical - Environmental Emergency',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232622459_artifact-vs-real-rhythm.png?alt=media&token=18dfd7ed-cbee-4274-a6d4-3451d9073aad',
          tasks: [createShockWaveDay10Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-11',
          dayNumber: 11,
          title: 'Brugada Storm',
          description: 'Brugada syndrome with electrical storm',
          topic: 'Critical - Genetic Arrhythmia',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232620011_long-qt-torsades.png?alt=media&token=b880b88c-75dc-41eb-aff9-1b6f27ba6037',
          tasks: [createShockWaveDay11Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-12',
          dayNumber: 12,
          title: 'ARVD Crisis',
          description: 'Arrhythmogenic RV dysplasia with VT storm',
          topic: 'Critical - Cardiomyopathy Emergency',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232620011_long-qt-torsades.png?alt=media&token=b880b88c-75dc-41eb-aff9-1b6f27ba6037',
          tasks: [createShockWaveDay12Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-13',
          dayNumber: 13,
          title: 'Long QT Storm',
          description: 'Congenital LQTS with recurrent Torsades',
          topic: 'Critical - QT Emergency',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232620011_long-qt-torsades.png?alt=media&token=b880b88c-75dc-41eb-aff9-1b6f27ba6037',
          tasks: [createShockWaveDay13Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-14',
          dayNumber: 14,
          title: 'Cocaine Overdose',
          description: 'Cocaine-induced wide complex VT and seizures',
          topic: 'Critical - Toxicology Emergency',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232617561_hyperkalemia.png?alt=media&token=8dd199a6-a77e-4daa-b779-299c8b606c86',
          tasks: [createShockWaveDay14Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-15',
          dayNumber: 15,
          title: 'Tricyclic Overdose',
          description: 'TCA poisoning with wide QRS and hypotension',
          topic: 'Critical - TCA Toxicity',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232617561_hyperkalemia.png?alt=media&token=8dd199a6-a77e-4daa-b779-299c8b606c86',
          tasks: [createShockWaveDay15Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-16',
          dayNumber: 16,
          title: 'Magnesium Depletion',
          description: 'Severe hypomagnesemia with Torsades and seizures',
          topic: 'Critical - Electrolyte Crisis',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232617561_hyperkalemia.png?alt=media&token=8dd199a6-a77e-4daa-b779-299c8b606c86',
          tasks: [createShockWaveDay16Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-17',
          dayNumber: 17,
          title: 'WPW AF Crisis',
          description: 'WPW with rapid AF and hemodynamic collapse',
          topic: 'Critical - Pre-excitation Emergency',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232568509_p-wave-systematic-analysis.png?alt=media&token=5ff60f7a-40b3-4ea3-be09-b663f99e5dd6',
          tasks: [createShockWaveDay17Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-18',
          dayNumber: 18,
          title: 'Hypercalcemia Crisis',
          description: 'Severe hypercalcemia with short QT and arrest',
          topic: 'Critical - Calcium Emergency',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232617561_hyperkalemia.png?alt=media&token=8dd199a6-a77e-4daa-b779-299c8b606c86',
          tasks: [createShockWaveDay18Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-19',
          dayNumber: 19,
          title: 'Pacemaker Failure',
          description: 'Pacemaker malfunction with loss of capture',
          topic: 'Critical - Device Emergency',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232611029_escape-rhythms-intro.jpg?alt=media&token=0c2161d1-7954-4e15-8d4a-3342665ba886',
          tasks: [createShockWaveDay19Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-20',
          dayNumber: 20,
          title: 'ICD Storm',
          description: 'ICD electrical storm with multiple shocks',
          topic: 'Critical - Device Storm',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232622459_artifact-vs-real-rhythm.png?alt=media&token=18dfd7ed-cbee-4274-a6d4-3451d9073aad',
          tasks: [createShockWaveDay20Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-21',
          dayNumber: 21,
          title: 'Peripartum Crisis',
          description: 'Peripartum cardiomyopathy with VT and shock',
          topic: 'Critical - Pregnancy Emergency',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232615078_inferior-mi.png?alt=media&token=196dd3ba-4c35-41a4-af89-2f45c989a4fd',
          tasks: [createShockWaveDay21Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-22',
          dayNumber: 22,
          title: 'Thyroid Storm',
          description: 'Thyrotoxicosis with rapid AF and heart failure',
          topic: 'Critical - Endocrine Emergency',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232568509_p-wave-systematic-analysis.png?alt=media&token=5ff60f7a-40b3-4ea3-be09-b663f99e5dd6',
          tasks: [createShockWaveDay22Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-23',
          dayNumber: 23,
          title: 'Post-Op Tamponade',
          description: 'Cardiac surgery tamponade with electrical alternans',
          topic: 'Critical - Post-surgical Emergency',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232622459_artifact-vs-real-rhythm.png?alt=media&token=18dfd7ed-cbee-4274-a6d4-3451d9073aad',
          tasks: [createShockWaveDay23Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-24',
          dayNumber: 24,
          title: 'Transplant Rejection',
          description: 'Heart transplant rejection with VT and failure',
          topic: 'Critical - Transplant Emergency',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232615078_inferior-mi.png?alt=media&token=196dd3ba-4c35-41a4-af89-2f45c989a4fd',
          tasks: [createShockWaveDay24Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-25',
          dayNumber: 25,
          title: 'Septic Shock AF',
          description: 'Sepsis with rapid AF and multiorgan failure',
          topic: 'Critical - Sepsis Cardiology',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232622459_artifact-vs-real-rhythm.png?alt=media&token=18dfd7ed-cbee-4274-a6d4-3451d9073aad',
          tasks: [createShockWaveDay25Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-26',
          dayNumber: 26,
          title: 'Dialysis Emergency',
          description: 'Dialysis disequilibrium with arrhythmias',
          topic: 'Critical - Renal Emergency',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232617561_hyperkalemia.png?alt=media&token=8dd199a6-a77e-4daa-b779-299c8b606c86',
          tasks: [createShockWaveDay26Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-27',
          dayNumber: 27,
          title: 'Electrical Injury',
          description: 'High-voltage electrical injury with VF',
          topic: 'Critical - Electrical Trauma',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232622459_artifact-vs-real-rhythm.png?alt=media&token=18dfd7ed-cbee-4274-a6d4-3451d9073aad',
          tasks: [createShockWaveDay27Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-28',
          dayNumber: 28,
          title: 'Commotio Cordis',
          description: 'Sudden cardiac arrest from chest impact',
          topic: 'Critical - Trauma Cardiology',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232615078_inferior-mi.png?alt=media&token=196dd3ba-4c35-41a4-af89-2f45c989a4fd',
          tasks: [createShockWaveDay28Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-29',
          dayNumber: 29,
          title: 'Multi-Drug Toxicity',
          description: 'Polypharmacy overdose with complex arrhythmias',
          topic: 'Critical - Complex Toxicology',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232622459_artifact-vs-real-rhythm.png?alt=media&token=18dfd7ed-cbee-4274-a6d4-3451d9073aad',
          tasks: [createShockWaveDay29Task()],
          unlocked: false,
          completed: false
        },
        {
          id: 'shock-wave-day-30',
          dayNumber: 30,
          title: 'Code Blue Master',
          description: 'Ultimate crisis simulation - multiple emergencies',
          topic: 'Master - Multi-System Crisis',
          dayImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232622459_artifact-vs-real-rhythm.png?alt=media&token=18dfd7ed-cbee-4274-a6d4-3451d9073aad',
          tasks: [createShockWaveDay30Task()],
          unlocked: false,
          completed: false
        }
      ]
    },
    {
      id: 'rhythm-hunter',
      title: 'Rhythm Hunter',
      subtitle: 'Advanced Pattern Recognition Challenge',
      description: 'Hunt down the most elusive ECG patterns and rare arrhythmias in this expert-level challenge',
      theme: eventThemes['rhythm-hunter'],
      totalDays: 21,
      tasksPerDay: 2,
      bannerImage: '/images/events/rhythm-hunter-banner.jpg',
      badgeIcon: '🎯',
      rewards: {
        daily: { xp: 300, gems: 50, hearts: 0 },
        weekly: { xp: 2400, gems: 400, hearts: 2 },
        completion: { xp: 10000, gems: 2000, hearts: 10, specialBadge: 'Rhythm Hunter Master' }
      },
      unlocked: false,
      isUpcoming: true,
      releaseDate: '2025-09-15',
      previewDescription: 'Master the art of detecting rare and complex ECG patterns. This expert-level event will challenge even seasoned cardiologists with unusual rhythms, artifact recognition, and differential diagnosis scenarios.',
      features: [
        '🎯 Rare arrhythmia patterns',
        '🔍 Advanced pattern recognition',
        '⚡ Real-time diagnosis challenges',
        '🏆 Expert-level difficulty',
        '💎 Exclusive hunter badges'
      ],
      days: [] // Will be populated when event launches
    },
    {
      id: 'pulse-detective',
      title: 'Pulse Detective',
      subtitle: 'Mystery ECG Investigation Series',
      description: 'Solve complex medical mysteries through systematic ECG analysis and clinical correlation',
      theme: eventThemes['pulse-detective'],
      totalDays: 14,
      tasksPerDay: 3,
      bannerImage: '/images/events/pulse-detective-banner.jpg',
      badgeIcon: '🔍',
      rewards: {
        daily: { xp: 275, gems: 45, hearts: 0 },
        weekly: { xp: 2200, gems: 380, hearts: 1 },
        completion: { xp: 8500, gems: 1800, hearts: 7, specialBadge: 'Master Detective' }
      },
      unlocked: false,
      isUpcoming: true,
      releaseDate: '2025-10-01',
      previewDescription: 'Step into the shoes of a medical detective! Investigate mysterious cases where ECG findings hold the key to diagnosis. Each case presents a clinical puzzle requiring systematic analysis and deductive reasoning.',
      features: [
        '🔍 Medical mystery cases',
        '📋 Clinical correlation challenges',
        '🧩 Progressive difficulty puzzles',
        '⚖️ Differential diagnosis skills',
        '🎖️ Detective achievement system'
      ],
      days: [] // Will be populated when event launches
    }
  ];
}
