// Update product images in Firestore
// Run with: node update-product-images.cjs

const admin = require('firebase-admin');

if (!admin.apps.length) {
  try {
    const serviceAccount = require('./serviceAccountKey.json');
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
  } catch (error) {
    console.error('❌ Failed to initialize Firebase Admin:', error.message);
    process.exit(1);
  }
}

const db = admin.firestore();

// Correct image paths for all products
const IMAGE_UPDATES = {
  'flashcards_pro': '/assets/store/flashcards_pro.png',
  'bls_acls_bundle': '/assets/store/bls_acls_bundle.png',
  'pocket_book': '/assets/store/pocket_book.png',
  'case_scenarios': '/assets/store/case_scenarios.png',
  'microlearning_pack': '/assets/store/microlearning_pack.png',
  'axis_guide': '/assets/store/axis_guide.png',
  'journal_pages': '/assets/store/journal_pages.png',
  'bonus_quiz': '/assets/store/bonus_quiz.png'
};

async function updateProductImages() {
  console.log('🖼️  Updating product images in Firestore...\n');

  let successCount = 0;
  let failCount = 0;

  for (const [productId, imagePath] of Object.entries(IMAGE_UPDATES)) {
    try {
      await db.collection('digitalProducts').doc(productId).update({
        image: imagePath,
        updatedAt: admin.firestore.Timestamp.now()
      });

      console.log(`✅ Updated ${productId}: ${imagePath}`);
      successCount++;
    } catch (error) {
      console.error(`❌ Failed to update ${productId}:`, error.message);
      failCount++;
    }
  }

  console.log(`\n📊 Update Summary:`);
  console.log(`   Success: ${successCount}`);
  console.log(`   Failed: ${failCount}`);
  console.log(`   Total: ${Object.keys(IMAGE_UPDATES).length}`);

  if (successCount === Object.keys(IMAGE_UPDATES).length) {
    console.log('\n🎉 All product images updated successfully!');
  } else {
    console.log('\n⚠️ Some updates failed. Check logs above.');
  }

  process.exit(0);
}

updateProductImages().catch((error) => {
  console.error('💥 Fatal error:', error);
  process.exit(1);
});
