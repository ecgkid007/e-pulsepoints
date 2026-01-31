// Simple test to check if modules are already in Firebase
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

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

async function checkAlgorithmModules() {
  try {
    console.log('🔍 Checking for algorithm modules in Firebase...');
    
    const snapshot = await getDocs(collection(db, 'algorithmModules'));
    
    if (snapshot.empty) {
      console.log('❌ No algorithm modules found in Firebase');
      console.log('📝 You need to upload the modules first');
      return [];
    }
    
    const modules = [];
    snapshot.forEach(doc => {
      modules.push({ id: doc.id, ...doc.data() });
    });
    
    modules.sort((a, b) => parseInt(a.id) - parseInt(b.id));
    
    console.log(`✅ Found ${modules.length} modules in Firebase:`);
    modules.forEach(module => {
      console.log(`   - Module ${module.id}: ${module.title} (${module.category})`);
    });
    
    return modules;
    
  } catch (error) {
    console.error('❌ Error checking Firebase modules:', error);
    throw error;
  }
}

checkAlgorithmModules();