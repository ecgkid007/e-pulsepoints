// Check ECG Simulator documents for image URL types in Firestore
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

function findAllImageUrls(obj, urls = new Set()) {
  if (typeof obj !== 'object' || obj === null) return urls;
  
  for (const key in obj) {
    // Check for any field that might contain image paths
    if ((key === 'imageUrl' || key === 'image' || key === 'imagePath') && typeof obj[key] === 'string') {
      urls.add(obj[key]);
    } else if (typeof obj[key] === 'object') {
      findAllImageUrls(obj[key], urls);
    }
  }
  
  return urls;
}

async function checkECGSimulatorImages() {
  try {
    console.log('🔍 Checking ECG Simulator collection in Firestore...\n');
    
    // Try different possible collection names
    const possibleCollections = ['ecgSimulator', 'ecg-simulator', 'ecgQuizzes', 'ecg'];
    
    for (const collectionName of possibleCollections) {
      try {
        console.log(`📂 Checking collection: ${collectionName}`);
        const snapshot = await getDocs(collection(db, collectionName));
        
        if (!snapshot.empty) {
          console.log(`✅ Found ${snapshot.size} documents in ${collectionName}\n`);
          
          const allImageUrls = new Set();
          const sampleDocs = [];
          
          snapshot.forEach((doc, idx) => {
            const data = doc.data();
            const urls = findAllImageUrls(data);
            
            urls.forEach(url => allImageUrls.add(url));
            
            // Keep first 3 as samples
            if (idx < 3) {
              sampleDocs.push({
                id: doc.id,
                data: data
              });
            }
          });
          
          console.log(`📊 Total unique image URLs: ${allImageUrls.size}\n`);
          
          if (allImageUrls.size > 0) {
            // Categorize URLs
            const urlTypes = {
              firebaseStorage: [],
              localPaths: [],
              externalUrls: [],
              relativePaths: []
            };
            
            allImageUrls.forEach(url => {
              if (url.includes('firebasestorage.googleapis.com')) {
                urlTypes.firebaseStorage.push(url);
              } else if (url.startsWith('/')) {
                urlTypes.localPaths.push(url);
              } else if (url.startsWith('http')) {
                urlTypes.externalUrls.push(url);
              } else {
                urlTypes.relativePaths.push(url);
              }
            });
            
            console.log('📋 Image URL Types:');
            console.log(`   ✅ Firebase Storage: ${urlTypes.firebaseStorage.length}`);
            console.log(`   📁 Local paths (/...): ${urlTypes.localPaths.length}`);
            console.log(`   🌐 External URLs: ${urlTypes.externalUrls.length}`);
            console.log(`   📄 Relative paths: ${urlTypes.relativePaths.length}\n`);
            
            // Show examples
            if (urlTypes.firebaseStorage.length > 0) {
              console.log('✅ Firebase Storage example:');
              console.log(`   ${urlTypes.firebaseStorage[0].substring(0, 100)}...\n`);
            }
            
            if (urlTypes.localPaths.length > 0) {
              console.log('⚠️  Local paths found:');
              urlTypes.localPaths.slice(0, 5).forEach(path => {
                console.log(`   - ${path}`);
              });
              if (urlTypes.localPaths.length > 5) {
                console.log(`   ... and ${urlTypes.localPaths.length - 5} more\n`);
              }
            }
            
            // Show sample document structure
            console.log('\n📝 Sample Document Structure:');
            console.log(JSON.stringify(sampleDocs[0], null, 2).substring(0, 800));
            console.log('...\n');
            
          } else {
            console.log('ℹ️  No image URLs found in documents\n');
          }
          
          return; // Found the collection, exit
        }
      } catch (err) {
        if (err.code === 'permission-denied') {
          console.log(`⚠️  Permission denied for ${collectionName}\n`);
        } else {
          console.log(`ℹ️  Collection ${collectionName} not found or error: ${err.message}\n`);
        }
      }
    }
    
    console.log('❌ No ECG Simulator collection found with any of the tried names');
    console.log('💡 Tried collections:', possibleCollections.join(', '));
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkECGSimulatorImages();
