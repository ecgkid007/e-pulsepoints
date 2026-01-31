// Verify all digital products have download URLs
// Run with: node verify-products.cjs

const admin = require('firebase-admin');

// Check if Firebase Admin is already initialized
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

async function verifyProducts() {
  console.log('🔍 Verifying digital products in Firestore...\n');

  try {
    const snapshot = await db.collection('digitalProducts').get();
    
    if (snapshot.empty) {
      console.log('⚠️ No products found in Firestore!');
      return;
    }

    console.log(`📦 Found ${snapshot.size} products:\n`);
    
    let allHaveUrls = true;
    
    snapshot.forEach((doc) => {
      const data = doc.data();
      const hasUrl = !!(data.downloadUrl && data.downloadUrl.trim() !== '');
      const hasLocalPath = !!(data.localPath && data.localPath.trim() !== '');
      
      const status = hasUrl ? '✅' : (hasLocalPath ? '⚠️' : '❌');
      
      console.log(`${status} ${data.name}`);
      console.log(`   ID: ${doc.id}`);
      console.log(`   Cost: ${data.cost} ${data.currency}`);
      console.log(`   Size: ${data.fileSize}`);
      
      if (hasUrl) {
        console.log(`   URL: ${data.downloadUrl.substring(0, 80)}...`);
      } else if (hasLocalPath) {
        console.log(`   Local: ${data.localPath}`);
      } else {
        console.log(`   ❌ No download URL or local path!`);
        allHaveUrls = false;
      }
      
      console.log(`   Active: ${data.active ? '✅' : '❌'}`);
      console.log('');
      
      if (!hasUrl && !hasLocalPath) {
        allHaveUrls = false;
      }
    });

    if (allHaveUrls) {
      console.log('🎉 All products have download URLs or local paths!');
      console.log('✅ Your shop is ready to go!\n');
    } else {
      console.log('⚠️ Some products are missing download URLs!');
      console.log('   Run: node upload-missing-pdfs.cjs\n');
    }

  } catch (error) {
    console.error('❌ Error fetching products:', error.message);
  }

  process.exit(0);
}

verifyProducts();
