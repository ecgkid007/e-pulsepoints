import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDTYFPCP7mJ6JM9qZ-QnQrfnkp1tqx8Fzw",
  authDomain: "ecgkid-pulsepoint.firebaseapp.com",
  projectId: "ecgkid-pulsepoint",
  storageBucket: "ecgkid-pulsepoint.firebasestorage.app",
  messagingSenderId: "829936980525",
  appId: "1:829936980525:web:3bc2b5dc4c0af5d92c6ea6",
  measurementId: "G-C1TCRJF3ME"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkDigitalProducts() {
  console.log('\n🔍 Fetching digitalProducts collection from Firestore...\n');
  
  try {
    const productsRef = collection(db, 'digitalProducts');
    const snapshot = await getDocs(productsRef);
    
    if (snapshot.empty) {
      console.log('❌ No products found in digitalProducts collection!');
      console.log('📝 You need to create products in Firestore first.');
      return;
    }
    
    console.log(`✅ Found ${snapshot.size} products in Firestore\n`);
    console.log('=' .repeat(80));
    
    const products = [];
    
    snapshot.forEach((doc) => {
      const data = doc.data();
      products.push({
        id: doc.id,
        ...data
      });
      
      console.log(`\n📦 Product: ${data.name}`);
      console.log(`   ID: ${doc.id}`);
      console.log(`   Type: ${data.type}`);
      console.log(`   Download URL: ${data.downloadUrl || data.localPath || 'NOT SET ❌'}`);
      console.log(`   File Size: ${data.fileSize || 'Unknown'}`);
      console.log(`   File Format: ${data.fileFormat || 'Unknown'}`);
      console.log(`   Cost: ${data.cost} ${data.currency}`);
      console.log(`   Active: ${data.active !== false ? '✅' : '❌'}`);
      console.log(`   Coming Soon: ${data.comingSoon ? '🚧' : 'Available ✅'}`);
    });
    
    console.log('\n' + '='.repeat(80));
    console.log('\n📋 SUMMARY - Firebase Storage URLs:\n');
    
    products.forEach(p => {
      const url = p.downloadUrl || p.localPath || 'MISSING';
      const isFirebaseUrl = url.includes('firebasestorage.googleapis.com');
      const status = isFirebaseUrl ? '✅' : (url === 'MISSING' ? '❌' : '⚠️ Local Path');
      console.log(`${status} ${p.id}: ${url}`);
    });
    
    console.log('\n' + '='.repeat(80));
    console.log('\n💾 Writing to firestore-products-urls.json...\n');
    
    const fs = await import('fs');
    fs.writeFileSync(
      'firestore-products-urls.json',
      JSON.stringify(products, null, 2),
      'utf-8'
    );
    
    console.log('✅ Saved to firestore-products-urls.json');
    
  } catch (error) {
    console.error('❌ Error fetching products:', error);
    console.error('\nError details:', error.message);
  }
  
  process.exit(0);
}

checkDigitalProducts();
