// Check ECG Quizzes collection for image URLs
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, limit, query } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDA_jAATsA4_W98bkoACjaWDNI3Lupyb4I",
  authDomain: "ecgkid-pulsepoint.firebaseapp.com",
  projectId: "ecgkid-pulsepoint",
  storageBucket: "ecgkid-pulsepoint.firebasestorage.app",
  messagingSenderId: "951967187678",
  appId: "1:951967187678:web:2982df3b09e6a64845f84f",
  measurementId: "G-KZ066Y7VDC"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkECGQuizImages() {
  try {
    console.log('🔍 Checking ECG Quizzes collection...\n');
    
    // Get first few quizzes as samples
    const quizzesRef = collection(db, 'ecg-quizzes');
    const q = query(quizzesRef, limit(5));
    const snapshot = await getDocs(q);
    
    console.log(`📚 Found ${snapshot.size} quizzes (showing first 5)\n`);
    
    const allImageUrls = [];
    
    snapshot.forEach((doc, idx) => {
      const data = doc.data();
      console.log(`Quiz ${idx + 1}:`);
      console.log(`  ID: ${doc.id}`);
      console.log(`  Question: ${data.question?.substring(0, 50)}...`);
      
      if (data.imageUrl) {
        console.log(`  Image URL: ${data.imageUrl.substring(0, 80)}...`);
        allImageUrls.push(data.imageUrl);
      } else {
        console.log(`  ⚠️  No imageUrl field`);
      }
      console.log('');
    });
    
    // Now get ALL quizzes to analyze image URL patterns
    console.log('📊 Analyzing all quizzes for image URL patterns...\n');
    const allSnapshot = await getDocs(collection(db, 'ecg-quizzes'));
    console.log(`Total quizzes: ${allSnapshot.size}\n`);
    
    const urlTypes = {
      firebaseStorage: 0,
      localPaths: 0,
      externalUrls: 0,
      relativePaths: 0,
      missing: 0
    };
    
    const sampleUrls = {
      firebaseStorage: null,
      localPaths: null,
      externalUrls: null,
      relativePaths: null
    };
    
    allSnapshot.forEach(doc => {
      const data = doc.data();
      const url = data.imageUrl;
      
      if (!url) {
        urlTypes.missing++;
      } else if (url.includes('firebasestorage.googleapis.com')) {
        urlTypes.firebaseStorage++;
        if (!sampleUrls.firebaseStorage) sampleUrls.firebaseStorage = url;
      } else if (url.startsWith('/')) {
        urlTypes.localPaths++;
        if (!sampleUrls.localPaths) sampleUrls.localPaths = url;
      } else if (url.startsWith('http')) {
        urlTypes.externalUrls++;
        if (!sampleUrls.externalUrls) sampleUrls.externalUrls = url;
      } else {
        urlTypes.relativePaths++;
        if (!sampleUrls.relativePaths) sampleUrls.relativePaths = url;
      }
    });
    
    console.log('📋 Image URL Distribution:');
    console.log(`   ✅ Firebase Storage URLs: ${urlTypes.firebaseStorage} (${(urlTypes.firebaseStorage / allSnapshot.size * 100).toFixed(1)}%)`);
    console.log(`   📁 Local paths (/...): ${urlTypes.localPaths} (${(urlTypes.localPaths / allSnapshot.size * 100).toFixed(1)}%)`);
    console.log(`   🌐 External URLs: ${urlTypes.externalUrls} (${(urlTypes.externalUrls / allSnapshot.size * 100).toFixed(1)}%)`);
    console.log(`   📄 Relative paths: ${urlTypes.relativePaths} (${(urlTypes.relativePaths / allSnapshot.size * 100).toFixed(1)}%)`);
    console.log(`   ❌ Missing imageUrl: ${urlTypes.missing} (${(urlTypes.missing / allSnapshot.size * 100).toFixed(1)}%)\n`);
    
    // Show examples
    if (sampleUrls.firebaseStorage) {
      console.log('✅ Firebase Storage example:');
      console.log(`   ${sampleUrls.firebaseStorage.substring(0, 100)}...\n`);
    }
    
    if (sampleUrls.localPaths) {
      console.log('⚠️  Local path example:');
      console.log(`   ${sampleUrls.localPaths}\n`);
    }
    
    // Verdict
    if (urlTypes.firebaseStorage === allSnapshot.size) {
      console.log('✅ PERFECT! All ECG quizzes use Firebase Storage URLs!');
    } else if (urlTypes.firebaseStorage > allSnapshot.size * 0.9) {
      console.log('✅ GOOD! Over 90% of ECG quizzes use Firebase Storage URLs.');
      console.log(`   Only ${urlTypes.localPaths + urlTypes.relativePaths} need migration.`);
    } else {
      console.log('⚠️  Some ECG quizzes still use local paths.');
      console.log(`   ${urlTypes.localPaths + urlTypes.relativePaths} quizzes need Firebase Storage URLs.`);
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkECGQuizImages();
