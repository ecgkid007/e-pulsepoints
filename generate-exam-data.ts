/**
 * Script to generate Premium ECG Exam data for Firebase upload
 * Run: npx tsx upload-exam-data.ts
 */

import * as fs from 'fs';
import * as path from 'path';

// Import questions - we'll use require for .ts file
const examQuestions = require('./src/data/examQuestions.ts');
const SAMPLE_ECG_QUESTIONS = examQuestions.SAMPLE_ECG_QUESTIONS;

const outputDir = './exam-data-export';

async function generateExamDataFiles() {
  try {
    console.log('🚀 Generating Premium ECG Exam data files...\n');

    // Create output directory
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // 1. Create the exam event
    const examId = 'premium-ecg-exam-2025-01';
    const now = new Date().toISOString();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);

    console.log('📅 Generating exam event data...');
    const examEvent = {
      id: examId,
      title: 'Premium ECG Mastery Challenge',
      description: 'Test your ECG interpretation skills with 20 NEET-PG level questions. Top performers win rewards!',
      startDate: now,
      endDate: endDate.toISOString(),
      duration: 30,
      isActive: true,
      questionCount: 20,
      timePerQuestion: 60,
      maxScore: 100,
      created: now
    };

    const eventPath = path.join(outputDir, `examEvent.json`);
    fs.writeFileSync(eventPath, JSON.stringify(examEvent, null, 2));
    console.log(`   ✅ Created: ${eventPath}\n`);

    // 2. Generate questions JSON
    console.log('📝 Generating 20 ECG questions...');
    const questionsPath = path.join(outputDir, 'examQuestions.json');
    const questionsData = SAMPLE_ECG_QUESTIONS.map((q: any) => ({
      ...q,
      examId: examId,
      created: now
    }));

    fs.writeFileSync(questionsPath, JSON.stringify(questionsData, null, 2));
    console.log(`   ✅ Created: ${questionsPath} (${questionsData.length} questions)\n`);

    // 3. Create simple upload instructions
    const instructions = `
# Upload to Firebase Console

## Step 1: Upload Exam Event
1. Go to: https://console.firebase.google.com/project/ecgkid-pulsepoint/firestore
2. Click "+ Start collection" (if first time) or navigate to existing collections
3. Collection ID: **examEvents**
4. Document ID: **premium-ecg-exam-2025-01**
5. Copy ALL fields from examEvent.json and add them as fields

## Step 2: Upload Questions
1. In Firestore, click "+ Start collection"
2. Collection ID: **examQuestions**
3. For each question in examQuestions.json:
   - Click "Add document"
   - Document ID: Use the 'id' field from the question (e.g., "ecg-q001")
   - Add all other fields from that question object

**OR** Use the Firebase CLI to automate:
\`\`\`bash
# For each question, run:
firebase firestore:set examQuestions/ecg-q001 examQuestions.json --project ecgkid-pulsepoint
\`\`\`

## Quick Test:
After upload, the Premium ECG Exam button in your app should work!
`;

    const instructionsPath = path.join(outputDir, 'README.md');
    fs.writeFileSync(instructionsPath, instructions);
    console.log(`   ✅ Created: ${instructionsPath}\n`);

    // 4. Summary
    console.log('🎉 Data Files Generated!\n');
    console.log('═══════════════════════════════════════════');
    console.log('📁 Files in ./exam-data-export/:');
    console.log('   • examEvent.json');
    console.log('   • examQuestions.json (20 questions)');
    console.log('   • README.md (upload instructions)');
    console.log('═══════════════════════════════════════════\n');
    console.log('📖 Open exam-data-export/README.md for instructions');
    console.log('🚀 Use Firebase Console to upload manually (fastest!)');

  } catch (error) {
    console.error('❌ Generation failed:', error);
    throw error;
  }
}

// Run
generateExamDataFiles()
  .then(() => {
    console.log('\n✨ Ready to upload! Check exam-data-export folder.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Error:', error);
    process.exit(1);
  });
