/**
 * Verify Firestore Combo Offers
 * Run: node verify-combo-offers.cjs
 */

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs } = require('firebase/firestore');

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

async function verifyComboOffers() {
  console.log('🔍 Checking Firestore comboOffers collection...\n');

  try {
    const snapshot = await getDocs(collection(db, 'comboOffers'));
    
    console.log(`📊 Found ${snapshot.size} documents in comboOffers collection\n`);

    if (snapshot.empty) {
      console.error('❌ No combo offers found in Firestore!');
      console.log('\n💡 Run: node upload-combo-offers-to-firestore.cjs');
      process.exit(1);
    }

    console.log('📋 Current Combo Offers:\n');
    snapshot.forEach((doc) => {
      const data = doc.data();
      console.log(`✅ ${doc.id}`);
      console.log(`   Name: ${data.name}`);
      console.log(`   Price: ₹${data.comboPrice}`);
      console.log(`   Product ID: ${data.productId || 'MISSING'}`);
      console.log(`   Active: ${data.active}`);
      console.log(`   Bonuses:`);
      if (data.bonusGems) console.log(`     - ${data.bonusGems.toLocaleString()} Gems`);
      if (data.bonusPulsePoints) console.log(`     - ${data.bonusPulsePoints} PulsePoints`);
      if (data.bonusHearts) console.log(`     - ${data.bonusHearts} Hearts`);
      if (data.bonusXP) console.log(`     - ${data.bonusXP.toLocaleString()} XP`);
      if (data.bonusEcgAnalyses) console.log(`     - ${data.bonusEcgAnalyses} ECG Analyses`);
      if (data.digitalProductId) console.log(`     - Digital Product: ${data.digitalProductName}`);
      console.log('');
    });

    console.log('✨ Verification complete!\n');
    
    // Check for old structure
    const hasDigitalProducts = Array.from(snapshot.docs).some(doc => doc.data().digitalProductId);
    if (hasDigitalProducts) {
      console.log('⚠️  WARNING: Some offers still have digitalProductId (old structure)');
      console.log('💡 This is OK if they\'re meant to include digital products\n');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

verifyComboOffers();
