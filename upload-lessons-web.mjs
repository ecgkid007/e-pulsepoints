// Simple Firebase Storage upload using Web SDK (no service account needed)
import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

const firebaseConfig = {
  apiKey: "AIzaSyDA_jAATsA4_W98bkoACjaWDNI3Lupyb4I",
  authDomain: "ecgkid-pulsepoint.firebaseapp.com",
  projectId: "ecgkid-pulsepoint",
  storageBucket: "ecgkid-pulsepoint.appspot.com",
  messagingSenderId: "951967187678",
  appId: "1:951967187678:web:2982df3b09e6a64845f84f"
};

const app = initializeApp(firebaseConfig);
const storage = getStorage(app);

async function uploadLessonFiles() {
  const jsonDir = 'public/data/json';
  const files = readdirSync(jsonDir)
    .filter(f => f.startsWith('optimized-lesson-') && f.endsWith('.json'))
    .sort((a, b) => {
      const numA = parseInt(a.match(/\d+/)[0]);
      const numB = parseInt(b.match(/\d+/)[0]);
      return numA - numB;
    });
  
  console.log(`\n📤 Uploading ${files.length} lesson files to Firebase Storage...\n`);
  
  let uploaded = 0;
  let failed = 0;
  
  for (const file of files) {
    try {
      const localPath = join(jsonDir, file);
      const fileContent = readFileSync(localPath);
      const fileSize = (statSync(localPath).size / 1024).toFixed(2);
      
      // Create storage reference
      const storageRef = ref(storage, `lesson-data/${file}`);
      
      // Upload file
      const metadata = {
        contentType: 'application/json',
        cacheControl: 'public, max-age=3600',
      };
      
      await uploadBytes(storageRef, fileContent, metadata);
      
      // Get download URL
      const downloadURL = await getDownloadURL(storageRef);
      
      console.log(`✅ ${file} (${fileSize} KB)`);
      uploaded++;
      
    } catch (error) {
      console.error(`❌ Failed to upload ${file}:`, error.message);
      failed++;
    }
  }
  
  console.log(`\n📊 Upload Summary:`);
  console.log(`   ✅ Uploaded: ${uploaded}`);
  console.log(`   ❌ Failed: ${failed}`);
  console.log(`   📁 Total: ${files.length}`);
  console.log(`\n🔗 Files accessible at:`);
  console.log(`   https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.appspot.com/o/lesson-data%2Foptimized-lesson-[NUMBER].json?alt=media`);
}

uploadLessonFiles()
  .then(() => {
    console.log('\n✅ Upload complete!');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n❌ Upload failed:', error);
    process.exit(1);
  });
