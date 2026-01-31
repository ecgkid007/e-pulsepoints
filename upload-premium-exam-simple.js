/**
 * Simple Premium Exam Upload Script
 * Similar to upload-ecg-quizzes-to-firebase.js
 * 
 * Uses Firebase SDK directly with config from .env
 * No authentication needed - just upload!
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, collection } from 'firebase/firestore';

// Firebase config (same as your app)
const firebaseConfig = {
  apiKey: "AIzaSyDA_jAATsA4_W98bkoACjaWDNI3Lupyb4I",
  authDomain: "ecgkid-pulsepoint.firebaseapp.com",
  projectId: "ecgkid-pulsepoint",
  storageBucket: "ecgkid-pulsepoint.firebasestorage.app",
  messagingSenderId: "951967187678",
  appId: "1:951967187678:web:2982df3b09e6a64845f84f",
  measurementId: "G-KZ066Y7VDC"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// 20 NEET-PG ECG Questions - Using available assessment images
const questions = [
  { id: 'ecg-q001', image: '/ecg-images/assessment/stemi-anterior.png', question: 'A 45-year-old male presents with severe chest pain for 2 hours. Based on the ECG findings, what is the most likely diagnosis?', options: ['Anterior wall myocardial infarction', 'Posterior wall myocardial infarction', 'Lateral wall myocardial infarction', 'Inferior wall myocardial infarction'], correctAnswer: 0, difficulty: 'NEET-PG', explanation: 'ST elevation in leads V1-V6 with reciprocal changes in inferior leads indicates anterior wall MI.' },
  { id: 'ecg-q002', image: '/ecg-images/assessment/afib-rvr.png', question: 'A 68-year-old female with palpitations shows this ECG. What arrhythmia is most likely present?', options: ['Atrial flutter', 'Atrial fibrillation', 'Ventricular tachycardia', 'Supraventricular tachycardia'], correctAnswer: 1, difficulty: 'NEET-PG', explanation: 'Irregularly irregular rhythm with absent P waves and varying RR intervals confirms atrial fibrillation.' },
  { id: 'ecg-q003', image: '/ecg-images/assessment/complete-heart-block.png', question: 'This ECG shows complete AV dissociation. What is the diagnosis?', options: ['First-degree AV block', 'Second-degree AV block (Mobitz I)', 'Second-degree AV block (Mobitz II)', 'Third-degree (complete) AV block'], correctAnswer: 3, difficulty: 'NEET-PG', explanation: 'Complete AV dissociation with independent P waves and QRS complexes indicates third-degree heart block.' },
  { id: 'ecg-q004', image: '/ecg-images/assessment/ventricular-tachycardia.png', question: 'A patient presents with wide complex tachycardia at 180 bpm. Most likely diagnosis?', options: ['Supraventricular tachycardia with aberrancy', 'Atrial flutter with 2:1 conduction', 'Ventricular tachycardia', 'Sinus tachycardia'], correctAnswer: 2, difficulty: 'NEET-PG', explanation: 'Wide complex tachycardia (>0.12s) at this rate strongly suggests ventricular tachycardia.' },
  { id: 'ecg-q005', image: '/ecg-images/assessment/rbbb-pattern.png', question: 'RSR\' pattern in V1-V2 with wide QRS. What conduction abnormality is present?', options: ['Right bundle branch block', 'Left bundle branch block', 'Left anterior fascicular block', 'Bifascicular block'], correctAnswer: 0, difficulty: 'NEET-PG', explanation: 'RSR\' (rabbit ears) pattern in V1-V2 is characteristic of RBBB.' },
  { id: 'ecg-q006', image: '/ecg-images/assessment/hyperkalemia.png', question: 'Tall peaked T waves and widened QRS. What electrolyte abnormality is present?', options: ['Hypokalemia', 'Hyperkalemia', 'Hypercalcemia', 'Hypomagnesemia'], correctAnswer: 1, difficulty: 'NEET-PG', explanation: 'Peaked T waves with QRS widening are classic signs of hyperkalemia.' },
  { id: 'ecg-q007', image: '/ecg-images/assessment/stemi-anterior.png', question: 'ST elevation in anterior leads. Which coronary territory is affected?', options: ['Left anterior descending artery', 'Left circumflex artery', 'Right coronary artery', 'Left main coronary artery'], correctAnswer: 0, difficulty: 'NEET-PG', explanation: 'ST elevation in anterior leads (V1-V6) indicates LAD territory infarction.' },
  { id: 'ecg-q008', image: '/ecg-images/assessment/afib-rvr.png', question: 'Irregularly irregular rhythm with no P waves. Patient is anticoagulated. Next step?', options: ['Immediate cardioversion', 'Rate control with beta-blockers', 'Rhythm control with amiodarone', 'Observe only'], correctAnswer: 1, difficulty: 'NEET-PG', explanation: 'Rate control is the initial approach for stable atrial fibrillation.' },
  { id: 'ecg-q009', image: '/ecg-images/assessment/complete-heart-block.png', question: 'Complete AV dissociation in a symptomatic patient. Management?', options: ['Observation', 'Atropine', 'Temporary pacing', 'Permanent pacemaker'], correctAnswer: 3, difficulty: 'NEET-PG', explanation: 'Symptomatic complete heart block requires permanent pacemaker implantation.' },
  { id: 'ecg-q010', image: '/ecg-images/assessment/ventricular-tachycardia.png', question: 'Pulseless wide complex tachycardia. Immediate management?', options: ['Synchronized cardioversion', 'Defibrillation', 'Amiodarone', 'Adenosine'], correctAnswer: 1, difficulty: 'NEET-PG', explanation: 'Pulseless VT requires immediate defibrillation as per ACLS protocol.' },
  { id: 'ecg-q011', image: '/ecg-images/assessment/rbbb-pattern.png', question: 'New RBBB in acute MI patient. Significance?', options: ['Benign finding', 'Indicates extensive infarction', 'Requires immediate pacing', 'Contraindication to thrombolysis'], correctAnswer: 1, difficulty: 'NEET-PG', explanation: 'New RBBB in acute MI suggests extensive septal involvement and higher mortality.' },
  { id: 'ecg-q012', image: '/ecg-images/assessment/hyperkalemia.png', question: 'ECG shows peaked T waves. Serum K+ is 7.2 mEq/L. First-line treatment?', options: ['Kayexalate', 'Calcium gluconate', 'Insulin + glucose', 'Hemodialysis'], correctAnswer: 1, difficulty: 'NEET-PG', explanation: 'Calcium gluconate is first-line for cardiac protection in severe hyperkalemia.' },
  { id: 'ecg-q013', image: '/ecg-images/assessment/stemi-anterior.png', question: 'STEMI patient presents 8 hours after symptom onset. Management?', options: ['Primary PCI', 'Thrombolysis', 'Medical management only', 'CABG'], correctAnswer: 0, difficulty: 'NEET-PG', explanation: 'Primary PCI is preferred even late (up to 12 hours) in STEMI patients.' },
  { id: 'ecg-q014', image: '/ecg-images/assessment/afib-rvr.png', question: 'Atrial fibrillation with RVR (160 bpm), BP 80/50. Management?', options: ['Diltiazem', 'Metoprolol', 'Synchronized cardioversion', 'Digoxin'], correctAnswer: 2, difficulty: 'NEET-PG', explanation: 'Unstable atrial fibrillation with hypotension requires immediate cardioversion.' },
  { id: 'ecg-q015', image: '/ecg-images/assessment/complete-heart-block.png', question: 'Third-degree AV block, HR 35 bpm. Temporary measure before pacing?', options: ['Atropine', 'Dopamine', 'Epinephrine', 'Isoproterenol'], correctAnswer: 0, difficulty: 'NEET-PG', explanation: 'Atropine is first-line temporary measure for symptomatic bradycardia.' },
  { id: 'ecg-q016', image: '/ecg-images/assessment/ventricular-tachycardia.png', question: 'Stable monomorphic VT. Preferred treatment?', options: ['Defibrillation', 'Amiodarone', 'Lidocaine', 'Synchronized cardioversion'], correctAnswer: 3, difficulty: 'NEET-PG', explanation: 'Stable VT is treated with synchronized cardioversion or antiarrhythmics.' },
  { id: 'ecg-q017', image: '/ecg-images/assessment/rbbb-pattern.png', question: 'Asymptomatic patient with RBBB. Management?', options: ['Pacemaker placement', 'Electrophysiology study', 'Regular follow-up only', 'Beta-blockers'], correctAnswer: 2, difficulty: 'NEET-PG', explanation: 'Isolated asymptomatic RBBB requires no treatment, only monitoring.' },
  { id: 'ecg-q018', image: '/ecg-images/assessment/hyperkalemia.png', question: 'Hyperkalemia patient on dialysis. Which is NOT a treatment option?', options: ['Calcium gluconate', 'Sodium bicarbonate', 'Kayexalate', 'Spironolactone'], correctAnswer: 3, difficulty: 'NEET-PG', explanation: 'Spironolactone increases potassium and is contraindicated in hyperkalemia.' },
  { id: 'ecg-q019', image: '/ecg-images/assessment/stemi-anterior.png', question: 'STEMI contraindication to thrombolysis?', options: ['Age >75 years', 'Recent surgery (2 weeks ago)', 'Diabetes mellitus', 'Previous MI'], correctAnswer: 1, difficulty: 'NEET-PG', explanation: 'Recent surgery is an absolute contraindication to thrombolytic therapy.' },
  { id: 'ecg-q020', image: '/ecg-images/assessment/afib-rvr.png', question: 'New-onset AFib (<48 hours). CHADS2-VASc score 0. Anticoagulation?', options: ['Warfarin', 'Rivaroxaban', 'Aspirin', 'No anticoagulation needed'], correctAnswer: 3, difficulty: 'NEET-PG', explanation: 'CHADS2-VASc score 0 in males does not require anticoagulation.' }
];

async function uploadExamQuestions() {
  console.log('🚀 Uploading 20 Premium ECG Exam Questions...\n');
  
  try {
    // Create exam event first
    console.log('📅 Creating exam event...');
    const examEventId = 'premium-ecg-exam-2025-01';
    const now = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 19); // Updated: 19 days from now (4 current + 15 new)
    
    await setDoc(doc(db, 'examEvents', examEventId), {
      title: 'NEET-PG ECG Master Challenge',
      description: '20 high-yield ECG questions curated for NEET-PG preparation. Test your ECG interpretation skills!',
      startDate: now.toISOString(),
      endDate: endDate.toISOString(),
      duration: 19, // Updated: 19 days total
      isActive: true,
      questionCount: 20,
      timePerQuestion: 60, // 60 seconds per question
      maxScore: 100,
      created: now.toISOString()
    });
    console.log('   ✅ Exam event created\n');
    
    // Upload questions
    console.log('📤 Uploading questions to examQuestions collection...');
    let uploaded = 0;
    
    for (const question of questions) {
      await setDoc(doc(db, 'examQuestions', question.id), {
        ...question,
        examId: examEventId,
        created: new Date().toISOString()
      });
      uploaded++;
      
      if (uploaded % 5 === 0) {
        console.log(`   ✅ Uploaded ${uploaded}/${questions.length} questions`);
      }
    }
    
    console.log(`\n✨ Successfully uploaded all ${questions.length} questions!`);
    console.log('\n📊 Image distribution:');
    console.log('  - stemi-anterior.png: 4 questions');
    console.log('  - afib-rvr.png: 4 questions');
    console.log('  - complete-heart-block.png: 3 questions');
    console.log('  - ventricular-tachycardia.png: 3 questions');
    console.log('  - rbbb-pattern.png: 3 questions');
    console.log('  - hyperkalemia.png: 3 questions');
    console.log('\n🎉 Ready to test in your app!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Upload failed:', error);
    process.exit(1);
  }
}

uploadExamQuestions();
