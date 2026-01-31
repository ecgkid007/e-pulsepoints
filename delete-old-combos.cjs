/**
 * Delete Old Combo Offers (with digital products)
 * Run: node delete-old-combos.cjs
 */

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, deleteDoc, doc } = require('firebase/firestore');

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

// Old combo IDs to delete (ones without proper productId)
const OLD_COMBO_IDS = [
  '0MFZrMStWmfsql8gLy8P',  // Clinical Mastery Pack
  '3DXGP44AXPmDA1S3FVtn',  // Ultimate Study Bundle
  '4UBhsW0ZgcixpYvMB2kT',  // Quick Start Combo
  '5BdIM2WlOO1pJG9yG0TV',  // Mega Learning Bundle
  '5F24qsFCSznYEtabsrgh',  // Learning Accelerator Pack
  '6Dtl976X8T5WKcH9nXwN',  // Starter ECG Bundle
  'Q6w3X9lbJYCdgLXVd6Am',  // Reference Library Bundle
  'fm60hxI38vAx2CqnXrzU'   // Premium Practice Pack
];

async function deleteOldCombos() {
  console.log('🗑️  Deleting old combo offers with digital products...\n');

  let successCount = 0;
  let errorCount = 0;

  for (const comboId of OLD_COMBO_IDS) {
    try {
      await deleteDoc(doc(db, 'comboOffers', comboId));
      console.log(`✅ Deleted: ${comboId}`);
      successCount++;
    } catch (error) {
      console.error(`❌ Failed to delete ${comboId}:`, error.message);
      errorCount++;
    }
  }

  console.log('\n📊 Deletion Summary:');
  console.log(`   ✅ Deleted: ${successCount}`);
  console.log(`   ❌ Failed: ${errorCount}`);
  console.log(`   📦 Total: ${OLD_COMBO_IDS.length}`);

  if (successCount === OLD_COMBO_IDS.length) {
    console.log('\n🎉 All old combo offers deleted!');
    console.log('\n📋 Remaining offers (currency-only):');
    console.log('   - combo_starter (₹69)');
    console.log('   - combo_learner (₹99)');
    console.log('   - combo_pro (₹149)');
    console.log('   - combo_master (₹199)');
    console.log('   - combo_ultimate (₹399)');
    console.log('   - combo_gems_pack (₹149)');
    console.log('   - combo_hearts_pack (₹99)');
    console.log('   - combo_analysis_pack (₹199)');
  }

  console.log('\n✨ Cleanup complete! Refresh your app to see only the new offers.');
  process.exit(0);
}

deleteOldCombos().catch(error => {
  console.error('💥 Fatal error:', error);
  process.exit(1);
});
