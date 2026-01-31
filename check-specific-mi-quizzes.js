import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, getDoc } from 'firebase/firestore';
import fs from 'fs';

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBoFO4Gf3PaQ_CQVL8fJ8-g4WX8H-bBBYc",
  authDomain: "ecgkid-pulsepoint.firebaseapp.com",
  projectId: "ecgkid-pulsepoint",
  storageBucket: "ecgkid-pulsepoint.firebasestorage.app",
  messagingSenderId: "905511398333",
  appId: "1:905511398333:web:96e1b6deb8b5f7421beeec",
  measurementId: "G-YCLRB0T68P"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkSpecificMIQuizzes() {
  console.log('🔍 Checking specific MI quiz IDs in Firebase...\n');

  try {
    // Load local MI quizzes
    const localData = JSON.parse(fs.readFileSync('./src/data/ecg-quizzes-MI-50.json', 'utf8'));
    const localQuizzes = localData.quizzes || [];
    
    console.log(`📁 Checking ${localQuizzes.length} MI quizzes from local file`);
    
    // Check first few quiz IDs specifically
    const sampleQuizIds = localQuizzes.slice(0, 5).map(q => q.id);
    console.log(`🎯 Sample quiz IDs to check: ${sampleQuizIds.join(', ')}`);

    let foundCount = 0;
    let notFoundCount = 0;
    let urlIssues = 0;

    for (const quiz of localQuizzes) {
      try {
        const docRef = doc(db, 'ecg-quizzes', quiz.id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          foundCount++;
          const firebaseQuiz = docSnap.data();
          
          // Check URL type
          if (!firebaseQuiz.imageUrl?.includes('firebasestorage.googleapis.com')) {
            urlIssues++;
            if (urlIssues <= 3) { // Show first 3 issues
              console.log(`  ⚠️  Quiz ${quiz.id} in Firebase has non-Firebase URL: ${firebaseQuiz.imageUrl}`);
            }
          }
          
          // Show first few found quizzes
          if (foundCount <= 3) {
            console.log(`  ✅ Found: ${quiz.id} - ${firebaseQuiz.question?.substring(0, 50)}...`);
          }
        } else {
          notFoundCount++;
          if (notFoundCount <= 3) { // Show first 3 missing
            console.log(`  ❌ Missing: ${quiz.id} - ${quiz.question?.substring(0, 50)}...`);
          }
        }
      } catch (error) {
        console.log(`  💥 Error checking ${quiz.id}: ${error.message}`);
        notFoundCount++;
      }
    }

    console.log('\n📊 DETAILED RESULTS:');
    console.log(`✅ Found in Firebase: ${foundCount}/${localQuizzes.length}`);
    console.log(`❌ Not found in Firebase: ${notFoundCount}/${localQuizzes.length}`);
    console.log(`⚠️  URL issues in Firebase: ${urlIssues}/${foundCount}`);
    
    if (urlIssues > 3) {
      console.log(`   (${urlIssues - 3} more URL issues not shown)`);
    }
    if (notFoundCount > 3) {
      console.log(`   (${notFoundCount - 3} more missing quizzes not shown)`);
    }

    // Final status
    console.log('\n🎯 FINAL STATUS:');
    if (foundCount === localQuizzes.length && urlIssues === 0) {
      console.log('🎉 PERFECT: All MI quizzes are in Firebase with proper URLs!');
    } else if (foundCount === localQuizzes.length && urlIssues > 0) {
      console.log('⚠️  NEEDS URL FIX: All quizzes present but some have incorrect URLs');
    } else if (notFoundCount > 0) {
      console.log(`🚀 NEEDS UPLOAD: ${notFoundCount} MI quizzes missing from Firebase`);
    }

  } catch (error) {
    console.error('❌ Error checking specific MI quizzes:', error.message);
  }
}

checkSpecificMIQuizzes().then(() => {
  console.log('\n✅ Detailed analysis complete');
  process.exit(0);
}).catch(error => {
  console.error('💥 Analysis failed:', error);
  process.exit(1);
});