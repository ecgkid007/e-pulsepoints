/**
 * Check User PulsePoints Field in Firestore
 * Run: node check-user-pulsepoints.cjs
 */

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, query, limit } = require('firebase/firestore');

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyDA_jAATsA4_W98bkoACjaWDNI3Lupyb4I",
  authDomain: "ecgkid-pulsepoint.firebaseapp.com",
  projectId: "ecgkid-pulsepoint",
  storageBucket: "ecgkid-pulsepoint.firebasestorage.app",
  messagingSenderId: "951967187678",
  appId: "1:951967187678:web:2982df3b09e6a64845f84f",
  measurementId: "G-KZ066Y7VDC"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkUserPulsePoints() {
  console.log('🔍 Checking user documents for PulsePoints field...\n');

  try {
    // Get first 3 user documents
    const usersRef = collection(db, 'users');
    const q = query(usersRef, limit(3));
    const snapshot = await getDocs(q);
    
    console.log(`📊 Checking ${snapshot.size} user documents\n`);

    if (snapshot.empty) {
      console.error('❌ No users found in Firestore!');
      process.exit(1);
    }

    snapshot.forEach((doc) => {
      const data = doc.data();
      console.log(`👤 User ID: ${doc.id.substring(0, 20)}...`);
      console.log(`   Email: ${data.email || 'N/A'}`);
      console.log(`   Gems: ${data.gems ?? 'N/A'}`);
      console.log(`   Hearts: ${data.hearts ?? 'N/A'}`);
      console.log(`   XP: ${data.xp ?? 'N/A'}`);
      
      // Check all possible field names
      const ppFields = [
        'pulsepoints',
        'pulsePoints', 
        'PulsePoints',
        'pulse_points',
        'pp'
      ];
      
      console.log(`   PulsePoints field check:`);
      ppFields.forEach(field => {
        if (data.hasOwnProperty(field)) {
          console.log(`     ✅ ${field}: ${data[field]}`);
        } else {
          console.log(`     ❌ ${field}: NOT FOUND`);
        }
      });
      
      console.log('');
    });

    console.log('\n💡 Field Name Usage:');
    console.log('   - TypeScript interface: pulsepoints (lowercase)');
    console.log('   - Firestore field: Should be "pulsepoints" (lowercase)');
    console.log('   - Combo offers: bonusPulsePoints (camelCase)');
    
  } catch (error) {
    console.error('❌ Error checking users:', error);
    process.exit(1);
  }
}

checkUserPulsePoints();
