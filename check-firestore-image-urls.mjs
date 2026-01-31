// Check lesson and ECG simulator documents for image URLs in Firestore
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

async function checkImageURLs() {
  try {
    console.log('🔍 Checking Firestore for image URLs...\n');
    
    // Check lessons collection
    console.log('📚 Checking LESSONS collection...');
    const lessonsSnapshot = await getDocs(query(collection(db, 'lessons'), limit(3)));
    
    if (!lessonsSnapshot.empty) {
      console.log(`   Found ${lessonsSnapshot.size} lessons (showing first 3)`);
      
      lessonsSnapshot.forEach((doc, idx) => {
        const data = doc.data();
        console.log(`\n   Lesson ${idx + 1}: ${data.id || doc.id} - ${data.title}`);
        
        // Find all imageUrl fields recursively
        const imageUrls = findImageURLs(data);
        if (imageUrls.length > 0) {
          console.log(`   📷 Found ${imageUrls.length} image URLs:`);
          imageUrls.slice(0, 3).forEach(url => {
            console.log(`      - ${url}`);
          });
          if (imageUrls.length > 3) {
            console.log(`      ... and ${imageUrls.length - 3} more`);
          }
        } else {
          console.log(`   ℹ️  No image URLs found`);
        }
      });
    } else {
      console.log('   ❌ No lessons found in Firestore');
    }
    
    // Check ECG simulator collection
    console.log('\n\n⚡ Checking ECG SIMULATOR collection...');
    const ecgSnapshot = await getDocs(query(collection(db, 'ecgSimulator'), limit(3)));
    
    if (!ecgSnapshot.empty) {
      console.log(`   Found ${ecgSnapshot.size} ECG items (showing first 3)`);
      
      ecgSnapshot.forEach((doc, idx) => {
        const data = doc.data();
        console.log(`\n   ECG ${idx + 1}: ${doc.id}`);
        
        // Find all imageUrl fields
        const imageUrls = findImageURLs(data);
        if (imageUrls.length > 0) {
          console.log(`   📷 Found ${imageUrls.length} image URLs:`);
          imageUrls.slice(0, 3).forEach(url => {
            console.log(`      - ${url}`);
          });
          if (imageUrls.length > 3) {
            console.log(`      ... and ${imageUrls.length - 3} more`);
          }
        } else {
          console.log(`   ℹ️  No image URLs found`);
        }
      });
    } else {
      console.log('   ❌ No ECG simulator items found in Firestore');
    }
    
    // Check for common image URL patterns
    console.log('\n\n📊 Analyzing image URL patterns...');
    const allImageUrls = [];
    
    const allLessons = await getDocs(collection(db, 'lessons'));
    allLessons.forEach(doc => {
      allImageUrls.push(...findImageURLs(doc.data()));
    });
    
    const allECG = await getDocs(collection(db, 'ecgSimulator'));
    allECG.forEach(doc => {
      allImageUrls.push(...findImageURLs(doc.data()));
    });
    
    if (allImageUrls.length > 0) {
      const patterns = {
        firebaseStorage: allImageUrls.filter(url => url.includes('firebasestorage.googleapis.com')).length,
        localPath: allImageUrls.filter(url => url.startsWith('/') && !url.includes('http')).length,
        httpUrl: allImageUrls.filter(url => url.startsWith('http') && !url.includes('firebase')).length,
        relative: allImageUrls.filter(url => !url.startsWith('/') && !url.startsWith('http')).length,
      };
      
      console.log(`   Total image URLs found: ${allImageUrls.length}`);
      console.log(`   📦 Firebase Storage URLs: ${patterns.firebaseStorage}`);
      console.log(`   📁 Local paths (/path): ${patterns.localPath}`);
      console.log(`   🌐 External HTTP URLs: ${patterns.httpUrl}`);
      console.log(`   📄 Relative paths: ${patterns.relative}`);
      
      console.log('\n   Examples by type:');
      if (patterns.firebaseStorage > 0) {
        const example = allImageUrls.find(url => url.includes('firebasestorage.googleapis.com'));
        console.log(`   ✅ Firebase Storage: ${example?.substring(0, 80)}...`);
      }
      if (patterns.localPath > 0) {
        const example = allImageUrls.find(url => url.startsWith('/') && !url.includes('http'));
        console.log(`   ⚠️  Local path: ${example}`);
      }
    } else {
      console.log('   ℹ️  No image URLs found in any documents');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

// Recursively find all imageUrl fields in an object
function findImageURLs(obj, urls = []) {
  if (typeof obj !== 'object' || obj === null) return urls;
  
  for (const key in obj) {
    if (key === 'imageUrl' && typeof obj[key] === 'string') {
      urls.push(obj[key]);
    } else if (typeof obj[key] === 'object') {
      findImageURLs(obj[key], urls);
    }
  }
  
  return urls;
}

checkImageURLs();
