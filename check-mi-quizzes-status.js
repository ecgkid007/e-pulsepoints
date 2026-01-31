import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, where } from 'firebase/firestore';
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

async function checkMIQuizzesInFirebase() {
  console.log('🔍 Checking MI quizzes in Firebase vs local file...\n');

  try {
    // Load local MI quizzes
    const localData = JSON.parse(fs.readFileSync('./src/data/ecg-quizzes-MI-50.json', 'utf8'));
    const localQuizzes = localData.quizzes || [];
    console.log(`📁 Local MI file contains: ${localQuizzes.length} quizzes`);

    // Get all quizzes from Firebase
    const firebaseSnapshot = await getDocs(collection(db, 'ecg-quizzes'));
    const firebaseQuizzes = firebaseSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    console.log(`🔥 Firebase contains: ${firebaseQuizzes.length} total quizzes`);

    // Filter Firebase quizzes that are MI-related
    const miQuizzesInFirebase = firebaseQuizzes.filter(quiz => {
      return quiz.source === 'ECG MI Quizzes' || 
             quiz.category?.includes('mi') ||
             quiz.category?.includes('anterior') ||
             quiz.category?.includes('inferior') ||
             quiz.category?.includes('lateral') ||
             quiz.category?.includes('posterior') ||
             quiz.imageUrl?.includes('MI_ecg_database');
    });

    console.log(`🩺 MI-related quizzes in Firebase: ${miQuizzesInFirebase.length}`);

    // Check URL types in both local and Firebase
    let localFirebaseUrls = 0;
    let localLocalUrls = 0;
    let firebaseFirebaseUrls = 0;
    let firebaseLocalUrls = 0;

    localQuizzes.forEach(quiz => {
      if (quiz.imageUrl?.includes('firebasestorage.googleapis.com')) {
        localFirebaseUrls++;
      } else {
        localLocalUrls++;
        console.log(`  ⚠️  Local quiz ${quiz.id} has local URL: ${quiz.imageUrl}`);
      }
    });

    miQuizzesInFirebase.forEach(quiz => {
      if (quiz.imageUrl?.includes('firebasestorage.googleapis.com')) {
        firebaseFirebaseUrls++;
      } else {
        firebaseLocalUrls++;
        console.log(`  ❌ Firebase quiz ${quiz.id} has local URL: ${quiz.imageUrl}`);
      }
    });

    // Sample MI quizzes in Firebase
    console.log('\n📋 Sample MI quizzes in Firebase:');
    miQuizzesInFirebase.slice(0, 3).forEach(quiz => {
      console.log(`  - ID: ${quiz.id}`);
      console.log(`  - Question: ${quiz.question?.substring(0, 50)}...`);
      console.log(`  - Image URL: ${quiz.imageUrl?.substring(0, 80)}...`);
      console.log(`  - Category: ${quiz.category}`);
      console.log('');
    });

    // Compare specific quiz IDs
    const localQuizIds = localQuizzes.map(q => q.id).sort();
    const firebaseMIIds = miQuizzesInFirebase.map(q => q.id).sort();
    
    const missingInFirebase = localQuizIds.filter(id => !firebaseMIIds.includes(id));
    const extraInFirebase = firebaseMIIds.filter(id => !localQuizIds.includes(id));

    console.log('\n📊 ANALYSIS SUMMARY:');
    console.log(`📁 Local File:`);
    console.log(`  - Total quizzes: ${localQuizzes.length}`);
    console.log(`  - Firebase URLs: ${localFirebaseUrls}`);
    console.log(`  - Local URLs: ${localLocalUrls}`);
    
    console.log(`🔥 Firebase MI Quizzes:`);
    console.log(`  - Total MI quizzes: ${miQuizzesInFirebase.length}`);
    console.log(`  - Firebase URLs: ${firebaseFirebaseUrls}`);
    console.log(`  - Local URLs: ${firebaseLocalUrls}`);

    if (missingInFirebase.length > 0) {
      console.log(`❌ Missing in Firebase: ${missingInFirebase.length} quizzes`);
      console.log(`   IDs: ${missingInFirebase.slice(0, 5).join(', ')}${missingInFirebase.length > 5 ? '...' : ''}`);
    }

    if (extraInFirebase.length > 0) {
      console.log(`➕ Extra in Firebase: ${extraInFirebase.length} quizzes`);
      console.log(`   IDs: ${extraInFirebase.slice(0, 5).join(', ')}${extraInFirebase.length > 5 ? '...' : ''}`);
    }

    // Final recommendation
    console.log('\n🎯 RECOMMENDATION:');
    if (localLocalUrls > 0) {
      console.log(`❌ Local file needs URL fixing: ${localLocalUrls} quizzes have local URLs`);
    }
    
    if (missingInFirebase.length > 0 || localLocalUrls > 0) {
      console.log(`🚀 UPLOAD NEEDED: Local MI quizzes should be uploaded to Firebase`);
    } else if (miQuizzesInFirebase.length >= localQuizzes.length && firebaseLocalUrls === 0) {
      console.log(`✅ ALL GOOD: MI quizzes are properly uploaded with Firebase URLs`);
    } else {
      console.log(`⚠️  MIXED STATE: Some quizzes may need re-upload or URL fixing`);
    }

  } catch (error) {
    console.error('❌ Error checking MI quizzes:', error.message);
  }
}

checkMIQuizzesInFirebase().then(() => {
  console.log('\n✅ Analysis complete');
  process.exit(0);
}).catch(error => {
  console.error('💥 Analysis failed:', error);
  process.exit(1);
});