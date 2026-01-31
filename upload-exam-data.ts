/**
 * Script to upload Premium ECG Exam data to Firebase
 * Run this with: npx firebase-tools firestore:import ./exam-data-export
 * 
 * This script creates JSON files that can be imported via Firebase Console
 * or Firebase CLI
 */

import * as fs from 'fs';
import * as path from 'path';
import { SAMPLE_ECG_QUESTIONS } from './src/data/examQuestions.js';

const outputDir = './exam-data-export';

async function uploadExamData() {
  try {
    console.log('🚀 Starting Premium ECG Exam data upload...\n');

    // 1. Create the exam event
    const examId = 'premium-ecg-exam-2025-01';
    const now = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30); // Active for 30 days

    console.log('📅 Creating exam event...');
    const eventRef = doc(db, 'examEvents', examId);
    await setDoc(eventRef, {
      id: examId,
      title: 'Premium ECG Mastery Challenge',
      description: 'Test your ECG interpretation skills with 20 NEET-PG level questions. Top performers win rewards!',
      startDate: Timestamp.fromDate(now),
      endDate: Timestamp.fromDate(endDate),
      duration: 30,
      isActive: true,
      questionCount: 20,
      timePerQuestion: 60, // 60 seconds
      maxScore: 100,
      created: serverTimestamp()
    });
    console.log('✅ Exam event created successfully!\n');

    // 2. Upload questions to examQuestions collection
    console.log('📝 Uploading 20 ECG questions...');
    let uploadedCount = 0;

    for (const question of SAMPLE_ECG_QUESTIONS) {
      const questionRef = doc(db, 'examQuestions', question.id);
      await setDoc(questionRef, {
        ...question,
        examId: examId,
        created: serverTimestamp()
      });
      uploadedCount++;
      console.log(`   ✓ Question ${uploadedCount}/20: ${question.id}`);
    }

    console.log(`\n✅ Successfully uploaded ${uploadedCount} questions!\n`);

    // 3. Summary
    console.log('🎉 Upload Complete!\n');
    console.log('═══════════════════════════════════════════');
    console.log('📊 Summary:');
    console.log('   • Exam Event: premium-ecg-exam-2025-01');
    console.log('   • Status: Active');
    console.log('   • Questions: 20 NEET-PG level');
    console.log('   • Duration: 30 days');
    console.log('   • Time per question: 60 seconds');
    console.log('═══════════════════════════════════════════\n');
    console.log('🚀 Premium ECG Exam is now live in your app!');
    console.log('   Users can access it from the mobile menu.');

  } catch (error) {
    console.error('❌ Upload failed:', error);
    throw error;
  }
}

// Run the upload
uploadExamData()
  .then(() => {
    console.log('\n✨ All done! You can now test the Premium ECG Exam.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Error during upload:', error);
    process.exit(1);
  });
