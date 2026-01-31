// Web-based algorithm modules upload script
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, getDocs } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
const auth = getAuth(app);

/**
 * Upload algorithm modules to Firebase Firestore using web SDK
 */
async function uploadAlgorithmsToFirebase() {
  console.log('🚀 Starting algorithm modules upload to Firebase...');
  
  try {
    // Note: Using public access rules for algorithmModules collection
    console.log('� Connecting to Firebase with public access...');
    
    const algorithmsDir = path.join(__dirname, 'src', 'data', 'algorithms');
    const COLLECTION_NAME = 'algorithmModules';
    
    // Read all algorithm module files
    const files = fs.readdirSync(algorithmsDir).filter(file => 
      file.endsWith('.json') && file.startsWith('module')
    );
    
    console.log(`📁 Found ${files.length} algorithm module files`);
    
    // Sort files to ensure proper order
    files.sort((a, b) => {
      const numA = parseInt(a.match(/\d+/)[0]);
      const numB = parseInt(b.match(/\d+/)[0]);
      return numA - numB;
    });
    
    const uploadedModules = [];
    
    // Upload modules one by one
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const filePath = path.join(algorithmsDir, file);
      
      try {
        console.log(`📄 Processing ${file}...`);
        
        // Read and parse the module
        const moduleData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        
        // Validate module structure
        if (!moduleData.id || !moduleData.title || !moduleData.category) {
          throw new Error(`Invalid module structure in ${file}`);
        }
        
        // Add metadata for Firebase
        const moduleWithMetadata = {
          ...moduleData,
          id: String(moduleData.id),
          uploadedAt: new Date().toISOString(),
          version: '1.0.0',
          source: 'static_migration'
        };
        
        // Upload to Firestore
        const docRef = doc(db, COLLECTION_NAME, String(moduleData.id));
        await setDoc(docRef, moduleWithMetadata);
        
        uploadedModules.push({
          id: moduleData.id,
          title: moduleData.title,
          category: moduleData.category,
          file: file
        });
        
        console.log(`✅ Uploaded module ${moduleData.id}: ${moduleData.title}`);
        
      } catch (error) {
        console.error(`❌ Error processing ${file}:`, error.message);
        throw error;
      }
    }
    
    console.log('✅ Successfully uploaded all algorithm modules to Firebase!');
    console.log('\n📊 Upload Summary:');
    console.log(`   📁 Total modules: ${uploadedModules.length}`);
    console.log(`   🔢 Collection: ${COLLECTION_NAME}`);
    
    // Display uploaded modules by category
    const categories = {};
    uploadedModules.forEach(module => {
      if (!categories[module.category]) {
        categories[module.category] = [];
      }
      categories[module.category].push(module);
    });
    
    console.log('\n📋 Modules by Category:');
    Object.entries(categories).forEach(([category, modules]) => {
      console.log(`   ${category}: ${modules.length} modules`);
      modules.forEach(module => {
        console.log(`      - Module ${module.id}: ${module.title}`);
      });
    });
    
    return uploadedModules;
    
  } catch (error) {
    console.error('❌ Error uploading algorithms to Firebase:', error);
    throw error;
  }
}

/**
 * Verify the uploaded modules
 */
async function verifyUpload() {
  console.log('\n🔍 Verifying uploaded modules...');
  
  try {
    const snapshot = await getDocs(collection(db, 'algorithmModules'));
    const modules = [];
    
    snapshot.forEach(doc => {
      modules.push({ id: doc.id, ...doc.data() });
    });
    
    // Sort by ID for display
    modules.sort((a, b) => parseInt(a.id) - parseInt(b.id));
    
    console.log(`✅ Found ${modules.length} modules in Firestore`);
    
    // Verify each module has required fields
    const issues = [];
    modules.forEach(module => {
      if (!module.title) issues.push(`Module ${module.id}: Missing title`);
      if (!module.category) issues.push(`Module ${module.id}: Missing category`);
      if (!module.quiz || !Array.isArray(module.quiz)) {
        issues.push(`Module ${module.id}: Missing or invalid quiz`);
      }
      if (!module.flowchartSteps || !Array.isArray(module.flowchartSteps)) {
        issues.push(`Module ${module.id}: Missing or invalid flowchartSteps`);
      }
    });
    
    if (issues.length > 0) {
      console.log('\n⚠️ Verification Issues:');
      issues.forEach(issue => console.log(`   - ${issue}`));
    } else {
      console.log('✅ All modules verified successfully!');
    }
    
    console.log('\n📋 Verification Summary:');
    console.log(`   📁 Total modules in Firestore: ${modules.length}`);
    console.log(`   ⚠️ Issues found: ${issues.length}`);
    
    return { modules, issues };
    
  } catch (error) {
    console.error('❌ Error verifying upload:', error);
    throw error;
  }
}

/**
 * Main execution function
 */
async function main() {
  try {
    console.log('🔥 Firebase Algorithm Modules Upload Tool (Web SDK)');
    console.log('================================================\n');
    
    // Upload modules
    const uploadedModules = await uploadAlgorithmsToFirebase();
    
    // Verify upload
    await verifyUpload();
    
    console.log('\n🎉 Upload and verification complete!');
    console.log('Your algorithm modules are now available in Firebase Firestore.');
    console.log('The app will now load modules dynamically from Firebase.');
    
  } catch (error) {
    console.error('\n💥 Upload failed:', error.message);
    process.exit(1);
  }
}

// Run if called directly
main();