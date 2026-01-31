// Check Firebase Storage Structure
import { initializeApp } from 'firebase/app';
import { getStorage, ref, listAll } from 'firebase/storage';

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

async function exploreStorage() {
  console.log('🔍 Exploring Firebase Storage structure...');
  
  try {
    // List all folders in storage root
    const rootRef = ref(storage);
    const rootList = await listAll(rootRef);
    
    console.log('\n📁 Available folders in Firebase Storage:');
    for (const folderRef of rootList.prefixes) {
      const folderName = folderRef.name;
      console.log(`   📂 ${folderName}`);
      
      // List contents of each folder
      try {
        const folderList = await listAll(folderRef);
        console.log(`      📊 Files: ${folderList.items.length}`);
        console.log(`      📁 Subfolders: ${folderList.prefixes.length}`);
        
        // Show first few filenames as examples
        if (folderList.items.length > 0) {
          console.log(`      📄 Sample files:`);
          folderList.items.slice(0, 5).forEach(item => {
            console.log(`         - ${item.name}`);
          });
          if (folderList.items.length > 5) {
            console.log(`         ... and ${folderList.items.length - 5} more files`);
          }
        }
        
        // List subfolders
        if (folderList.prefixes.length > 0) {
          console.log(`      📁 Subfolders:`);
          folderList.prefixes.forEach(subFolder => {
            console.log(`         📂 ${subFolder.name}`);
          });
        }
        console.log('');
      } catch (error) {
        console.log(`      ❌ Error accessing folder: ${error.message}`);
      }
    }
    
    console.log('\n📋 Direct files in storage root:');
    rootList.items.forEach(item => {
      console.log(`   📄 ${item.name}`);
    });
    
  } catch (error) {
    console.error('❌ Error exploring storage:', error);
  }
}

exploreStorage();