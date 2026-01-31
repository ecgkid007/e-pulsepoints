// Check algorithm scenario structure in Firebase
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

async function checkScenarioStructure() {
  try {
    console.log('🔍 Checking algorithm scenario structure...\n');
    
    const snapshot = await getDocs(query(collection(db, 'algorithmModules'), limit(3)));
    
    snapshot.forEach((doc, idx) => {
      const data = doc.data();
      console.log(`\n📚 Algorithm ${idx + 1}: ${data.title}`);
      console.log(`   ID: ${doc.id}`);
      console.log(`   Category: ${data.category}`);
      
      if (data.scenarioSteps && data.scenarioSteps.length > 0) {
        console.log(`\n   📋 Scenario Steps: ${data.scenarioSteps.length}`);
        
        // Show first scenario step structure
        const firstStep = data.scenarioSteps[0];
        console.log('\n   First Scenario Step:');
        console.log(JSON.stringify(firstStep, null, 4));
      } else {
        console.log('   ⚠️  No scenarioSteps found');
      }
      
      console.log('\n   ---');
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkScenarioStructure();
