// Debug the Firebase loading issue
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

async function testFirebaseConnection() {
  console.log('🔍 Testing Firebase connection from app context...');
  
  try {
    console.log('📡 Attempting to connect to algorithmModules collection...');
    const snapshot = await getDocs(collection(db, 'algorithmModules'));
    
    if (snapshot.empty) {
      console.log('❌ Collection is empty!');
      return;
    }
    
    console.log(`✅ Found ${snapshot.size} documents`);
    
    const modules = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      modules.push({
        id: doc.id,
        title: data.title,
        category: data.category
      });
    });
    
    // Sort by ID
    modules.sort((a, b) => Number(a.id) - Number(b.id));
    
    console.log('📋 First 10 modules:');
    modules.slice(0, 10).forEach(module => {
      console.log(`   - Module ${module.id}: ${module.title} (${module.category})`);
    });
    
    console.log(`📊 Total modules available: ${modules.length}`);
    
    return modules;
    
  } catch (error) {
    console.error('❌ Firebase connection failed:', error);
    console.error('Error details:', error.message);
    throw error;
  }
}

testFirebaseConnection();