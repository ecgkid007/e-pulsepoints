const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const fs = require('fs');
const path = require('path');

// Initialize Firebase Admin SDK
const serviceAccount = JSON.parse(fs.readFileSync('./firebase-admin-key.json', 'utf8'));

initializeApp({
  credential: cert(serviceAccount)
});

const db = getFirestore();

/**
 * Upload algorithm modules to Firebase Firestore
 */
async function uploadAlgorithmsToFirebase() {
  console.log('🚀 Starting algorithm modules upload to Firebase...');
  
  const algorithmsDir = path.join(__dirname, 'src', 'data', 'algorithms');
  const COLLECTION_NAME = 'algorithmModules';
  
  try {
    // Read all algorithm module files
    const files = fs.readdirSync(algorithmsDir).filter(file => 
      file.endsWith('.json') && file.startsWith('module')
    );
    
    console.log(`📁 Found ${files.length} algorithm module files`);
    
    // Sort files to ensure proper order (module1.json, module2.json, etc.)
    files.sort((a, b) => {
      const numA = parseInt(a.match(/\d+/)[0]);
      const numB = parseInt(b.match(/\d+/)[0]);
      return numA - numB;
    });
    
    const batch = db.batch();
    const uploadedModules = [];
    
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
        
        // Create Firestore document
        const docRef = db.collection(COLLECTION_NAME).doc(String(moduleData.id));
        
        // Add metadata for Firebase
        const moduleWithMetadata = {
          ...moduleData,
          id: String(moduleData.id), // Ensure ID is string
          uploadedAt: new Date().toISOString(),
          version: '1.0.0',
          source: 'static_migration'
        };
        
        batch.set(docRef, moduleWithMetadata);
        uploadedModules.push({
          id: moduleData.id,
          title: moduleData.title,
          category: moduleData.category,
          file: file
        });
        
        console.log(`✅ Prepared module ${moduleData.id}: ${moduleData.title}`);
        
      } catch (error) {
        console.error(`❌ Error processing ${file}:`, error.message);
        throw error;
      }
    }
    
    // Commit the batch
    console.log(`💾 Uploading ${uploadedModules.length} modules to Firestore...`);
    await batch.commit();
    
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
    const snapshot = await db.collection('algorithmModules').get();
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
    console.log('🔥 Firebase Algorithm Modules Upload Tool');
    console.log('==========================================\n');
    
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
if (require.main === module) {
  main();
}

module.exports = {
  uploadAlgorithmsToFirebase,
  verifyUpload
};