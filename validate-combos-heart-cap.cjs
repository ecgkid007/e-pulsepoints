/**
 * Validate Combo Offers Against Heart Cap
 * Run: node validate-combos-heart-cap.cjs
 */

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs } = require('firebase/firestore');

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

const MAX_HEARTS = 5; // From hearts.service.ts

async function validateCombos() {
  console.log('🔍 Validating Combo Offers Against Heart Cap...\n');
  console.log(`⚠️  MAX_HEARTS = ${MAX_HEARTS} (from hearts.service.ts)\n`);

  try {
    const snapshot = await getDocs(collection(db, 'comboOffers'));
    
    if (snapshot.empty) {
      console.error('❌ No combo offers found!');
      process.exit(1);
    }

    let violations = [];
    let validOffers = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      const hearts = data.bonusHearts || 0;
      
      if (hearts > MAX_HEARTS) {
        violations.push({
          id: doc.id,
          name: data.name,
          hearts: hearts,
          excess: hearts - MAX_HEARTS
        });
      } else {
        validOffers.push({
          id: doc.id,
          name: data.name,
          hearts: hearts,
          gems: data.bonusGems || 0,
          pp: data.bonusPulsePoints || 0,
          xp: data.bonusXP || 0,
          analyses: data.bonusEcgAnalyses || 0
        });
      }
    });

    // Report violations
    if (violations.length > 0) {
      console.log('❌ VIOLATIONS FOUND:\n');
      violations.forEach(v => {
        console.log(`   ${v.name} (${v.id})`);
        console.log(`   └─ Has ${v.hearts} hearts (exceeds cap by ${v.excess})`);
      });
      console.log('\n💥 CRITICAL: These combos will FAIL at purchase!');
      console.log('🔧 Fix: Run upload-corrected-combos.cjs\n');
      process.exit(1);
    }

    // Report valid offers
    console.log('✅ ALL COMBOS VALID - Respect 5-heart cap!\n');
    console.log('📋 Current Combo Offers:\n');
    
    validOffers.forEach((offer, index) => {
      console.log(`${index + 1}. ${offer.name}`);
      console.log(`   └─ Bonuses:`);
      if (offer.hearts) console.log(`      💖 Hearts: ${offer.hearts} / ${MAX_HEARTS} ✅`);
      if (offer.gems) console.log(`      💎 Gems: ${offer.gems.toLocaleString()}`);
      if (offer.pp) console.log(`      ⚡ PulsePoints: ${offer.pp}`);
      if (offer.xp) console.log(`      ✨ XP: ${offer.xp.toLocaleString()}`);
      if (offer.analyses) console.log(`      📊 ECG Analyses: ${offer.analyses}`);
      console.log('');
    });

    console.log('🎉 Validation Passed!');
    console.log('✅ All combos can be purchased without errors');
    console.log('✅ Hearts will properly cap at 5 maximum\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Validation error:', error.message);
    process.exit(1);
  }
}

validateCombos();
