// Detailed Firebase Storage exploration to find best ECG images
import { initializeApp } from 'firebase/app';
import { getStorage, ref, listAll, getDownloadURL } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDA_jAATsA4_W98bkoACjaWDNI3Lupyb4I",
  authDomain: "ecgkid-pulsepoint.firebaseapp.com",
  projectId: "ecgkid-pulsepoint",
  storageBucket: "ecgkid-pulsepoint.firebasestorage.app",
  messagingSenderId: "951967187678",
  appId: "1:951967187678:web:2982df3b09e6a64845f84f"
};

const app = initializeApp(firebaseConfig);
const storage = getStorage(app);

async function findBestECGImages() {
  console.log('🔍 Looking for best ECG images...');
  
  try {
    // Check if there's a best-ecg-images folder in ecg-images
    const ecgImagesRef = ref(storage, 'ecg-images');
    const ecgImagesList = await listAll(ecgImagesRef);
    
    console.log('\n📂 Subfolders in ecg-images:');
    for (const folderRef of ecgImagesList.prefixes) {
      console.log(`   📁 ${folderRef.name}`);
      
      if (folderRef.name === 'best-ecg-images' || folderRef.name === 'best_ecg_images') {
        console.log('🎯 Found best ECG images folder!');
        const bestECGList = await listAll(folderRef);
        console.log(`📊 Files in ${folderRef.name}: ${bestECGList.items.length}`);
        
        // Show first few files
        for (let i = 0; i < Math.min(5, bestECGList.items.length); i++) {
          const item = bestECGList.items[i];
          const url = await getDownloadURL(item);
          console.log(`📄 ${item.name}: ${url}`);
        }
      }
      
      if (folderRef.name === 'mi-database') {
        console.log('🫀 Found MI database folder!');
        const miDBList = await listAll(folderRef);
        console.log(`📊 Files in mi-database: ${miDBList.items.length}`);
        
        // Show first few files
        for (let i = 0; i < Math.min(5, miDBList.items.length); i++) {
          const item = miDBList.items[i];
          const url = await getDownloadURL(item);
          console.log(`📄 ${item.name}: ${url}`);
        }
      }
    }
    
    // Also check root level for best-ecg-images
    console.log('\n🔍 Checking root level for best-ecg-images...');
    try {
      const bestECGRootRef = ref(storage, 'best-ecg-images');
      const bestECGRootList = await listAll(bestECGRootRef);
      if (bestECGRootList.items.length > 0) {
        console.log('🎯 Found best-ecg-images at root level!');
        console.log(`📊 Files: ${bestECGRootList.items.length}`);
      }
    } catch (error) {
      console.log('❌ No best-ecg-images folder at root level');
    }
    
    // Check main ecg-images folder files
    console.log('\n📂 Files in main ecg-images folder:');
    const mainFiles = ecgImagesList.items;
    console.log(`📊 Total files: ${mainFiles.length}`);
    
    // Show sample files to see if they might be our "best" images
    for (let i = 0; i < Math.min(10, mainFiles.length); i++) {
      const item = mainFiles[i];
      console.log(`📄 ${item.name}`);
    }
    
  } catch (error) {
    console.error('❌ Error exploring storage:', error);
  }
}

findBestECGImages();