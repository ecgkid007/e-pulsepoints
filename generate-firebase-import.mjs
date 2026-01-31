// Generate Firebase import data for algorithm modules
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generate Firebase import JSON for algorithm modules
 */
function generateFirebaseImportData() {
  console.log('🔥 Generating Firebase import data for algorithm modules...');
  
  const algorithmsDir = path.join(__dirname, 'src', 'data', 'algorithms');
  const outputFile = path.join(__dirname, 'firebase-algorithm-modules-import.json');
  
  try {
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
    
    const firebaseData = {
      algorithmModules: {}
    };
    
    // Process each module
    files.forEach(file => {
      const filePath = path.join(algorithmsDir, file);
      console.log(`📄 Processing ${file}...`);
      
      try {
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
        
        // Add to Firebase data structure
        firebaseData.algorithmModules[String(moduleData.id)] = moduleWithMetadata;
        
        console.log(`✅ Prepared module ${moduleData.id}: ${moduleData.title}`);
        
      } catch (error) {
        console.error(`❌ Error processing ${file}:`, error.message);
        throw error;
      }
    });
    
    // Write the Firebase import file
    fs.writeFileSync(outputFile, JSON.stringify(firebaseData, null, 2));
    
    console.log('✅ Successfully generated Firebase import data!');
    console.log(`📄 Import file: ${outputFile}`);
    console.log(`📊 Total modules: ${Object.keys(firebaseData.algorithmModules).length}`);
    
    // Generate summary by category
    const categories = {};
    Object.values(firebaseData.algorithmModules).forEach(module => {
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
    
    console.log('\n📝 Manual Import Instructions:');
    console.log('1. Go to Firebase Console: https://console.firebase.google.com/project/ecgkid-pulsepoint/firestore');
    console.log('2. Click "Import" button in Firestore');
    console.log(`3. Upload the file: ${path.basename(outputFile)}`);
    console.log('4. Select "algorithmModules" collection for import');
    console.log('5. Click "Import" to upload all modules');
    
    return firebaseData;
    
  } catch (error) {
    console.error('❌ Error generating Firebase import data:', error);
    throw error;
  }
}

// Run the generator
generateFirebaseImportData();