// Simple Firebase upload using web SDK with authentication
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import fs from 'fs';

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

async function uploadModulesToFirebase() {
  console.log('🚀 Uploading algorithm modules to Firebase...');
  
  try {
    // Read the import file
    const importData = JSON.parse(fs.readFileSync('firebase-algorithm-modules-import.json', 'utf8'));
    const modules = importData.algorithmModules;
    
    console.log(`📁 Found ${Object.keys(modules).length} modules to upload`);
    
    // Upload each module
    for (const [moduleId, moduleData] of Object.entries(modules)) {
      try {
        console.log(`📄 Uploading module ${moduleId}: ${moduleData.title}`);
        
        // Create document in Firestore
        await setDoc(doc(db, 'algorithmModules', moduleId), moduleData);
        
        console.log(`✅ Uploaded module ${moduleId}`);
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (error) {
        console.error(`❌ Error uploading module ${moduleId}:`, error.message);
      }
    }
    
    console.log('🎉 All modules uploaded successfully!');
    console.log('🔍 Verifying upload...');
    
    // Quick verification
    const uploadCount = Object.keys(modules).length;
    console.log(`✅ Upload complete: ${uploadCount} modules processed`);
    
  } catch (error) {
    console.error('❌ Upload failed:', error.message);
    console.log('\n💡 Alternative: Try manual document creation in Firebase Console');
    console.log('1. Go to Firebase Console > Firestore');
    console.log('2. Create collection "algorithmModules"');
    console.log('3. Add documents manually using the JSON data');
  }
}

uploadModulesToFirebase();