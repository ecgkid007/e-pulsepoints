/**
 * ECG Quiz Data Upload to Firebase
 * 
 * Uploads local ECG quiz files to Firebase Firestore with:
 * - Updated image URLs using Firebase Storage mapping
 * - Proper data structure for Firebase queries
 * - Metadata tracking and versioning
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ECG Image mapping - simplified version from our generated mapping
const ECG_IMAGE_MAPPING = {
  "/ecg/medical_accurate/normal_75bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236885674_normal_75bpm.png?alt=media&token=25c09535-f60b-4323-8ba3-a565a5ecd338",
  "/ecg/medical_accurate/bradycardia_45bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236926022_bradycardia_45bpm.png?alt=media&token=a16b03ff-4979-4e5b-becd-0af7090a7f41",
  "/ecg/medical_accurate/tachycardia_125bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236951842_tachycardia_125bpm.png?alt=media&token=c92a11db-b615-46b8-b502-8915a5b08c0f",
  "/ecg/MI_ecg_database/Anterior_wall_MI/AMI.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237079998_ami%20(2).jpg?alt=media&token=eb66affb-a431-4959-ab19-21b8973dc534",
  "/ecg/MI_ecg_database/Inferior_wall_MI/IMI.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237111893_imi%20(2).jpg?alt=media&token=f4ef7d30-4b0f-44df-9f1d-5f9dd45a049d"
  // Add more mappings as needed
};

function getECGImageUrl(localPath) {
  return ECG_IMAGE_MAPPING[localPath] || localPath;
}

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBgxuFHRV-33bOZ2jEwZrlRMJDXu5YyoYc",
  authDomain: "ecgkid-pulsepoint.firebaseapp.com",
  projectId: "ecgkid-pulsepoint",
  storageBucket: "ecgkid-pulsepoint.firebasestorage.app",
  messagingSenderId: "962968977234",
  appId: "1:962968977234:web:9e5a59e4ce7e7b70ce0cac",
  measurementId: "G-VDLJ7MZ7J8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Quiz files to process
const quizFiles = [
  'src/data/ecg-quizzes-25.ts',
  'src/data/ecg-quizzes-26-50.ts', 
  'src/data/ecg-quizzes-MI-50.ts',
  'src/data/ecg-quizzes-advanced-boost.ts',
  'src/data/ecg-quizzes-boost-optimized.ts',
  'src/data/ecg-quizzes-learn-mode.ts',
  'src/data/ecg-quizzes-mi-boost.ts'
];

/**
 * Load and parse TypeScript quiz file
 */
async function loadQuizFile(filePath) {
  try {
    console.log(`📄 Loading ${filePath}...`);
    
    const fullPath = path.join(__dirname, filePath);
    let content = fs.readFileSync(fullPath, 'utf8');
    
    // Extract the JSON object from TypeScript file
    // Find the assignment pattern: const variable = { ... };
    const match = content.match(/const\s+\w+\s*=\s*(\{[\s\S]*?\});?\s*(?:export\s+default|\s*$)/);
    if (!match) {
      throw new Error('Could not find quiz data object in TypeScript file');
    }
    
    let jsonString = match[1];
    
    // Clean up the JSON string to make it parseable
    jsonString = jsonString
      .replace(/'/g, '"')  // Replace single quotes with double quotes
      .replace(/([{,]\s*)(\w+):/g, '$1"$2":')  // Quote property names
      .replace(/,(\s*[}\]])/g, '$1');  // Remove trailing commas
    
    const data = JSON.parse(jsonString);
    console.log(`✅ Loaded ${data.quizzes?.length || 0} quizzes from ${filePath}`);
    
    return data;
  } catch (error) {
    console.error(`❌ Error loading ${filePath}:`, error.message);
    return null;
  }
}

/**
 * Update image URLs in quiz data to use Firebase Storage
 */
function updateImageUrls(quizzes) {
  return quizzes.map(quiz => {
    const originalUrl = quiz.imageUrl;
    const firebaseUrl = getECGImageUrl(originalUrl);
    
    if (firebaseUrl !== originalUrl) {
      console.log(`🔄 Updated image: ${originalUrl} -> ${firebaseUrl.substring(0, 80)}...`);
    }
    
    return {
      ...quiz,
      imageUrl: firebaseUrl,
      originalImagePath: originalUrl, // Keep original for reference
      firebase_id: quiz.id,
      uploaded_at: new Date().toISOString()
    };
  });
}

/**
 * Upload quizzes to Firebase Firestore in batches
 */
async function uploadQuizzesToFirebase(quizzes, batchName) {
  try {
    console.log(`📡 Uploading ${quizzes.length} quizzes to Firebase (${batchName})...`);
    
    const batch = writeBatch(db);
    
    for (let i = 0; i < quizzes.length; i++) {
      const quiz = quizzes[i];
      const docId = quiz.firebase_id || `${batchName}_${i + 1}`;
      const quizRef = doc(collection(db, 'ecg-quizzes'), docId);
      
      batch.set(quizRef, quiz);
      
      if (i > 0 && i % 50 === 0) {
        console.log(`  📦 Batched ${i}/${quizzes.length} quizzes...`);
      }
    }
    
    await batch.commit();
    console.log(`✅ Successfully uploaded ${quizzes.length} quizzes to Firebase`);
    
    return quizzes.length;
  } catch (error) {
    console.error(`❌ Error uploading ${batchName} quizzes:`, error);
    throw error;
  }
}

/**
 * Update quiz metadata in Firebase
 */
async function updateQuizMetadata(totalQuizzes, batches, categories) {
  try {
    console.log('📋 Updating quiz metadata...');
    
    const metadata = {
      total_quizzes: totalQuizzes,
      last_updated: new Date().toISOString(),
      version: '3.0',
      batches: batches,
      categories: categories,
      game_modes: ['learn', 'practice', 'challenge', 'boost', 'flash'],
      image_mapping_version: '1.0'
    };
    
    const metaRef = doc(db, 'ecg-quizzes-meta', 'info');
    await setDoc(metaRef, metadata);
    
    console.log('✅ Metadata updated successfully');
    return metadata;
  } catch (error) {
    console.error('❌ Error updating metadata:', error);
    throw error;
  }
}

/**
 * Main upload function
 */
async function uploadAllQuizData() {
  console.log('🚀 Starting ECG Quiz Data Upload to Firebase');
  console.log('===============================================\n');
  
  const allQuizzes = [];
  const batches = {};
  const allCategories = new Set();
  
  // Process each quiz file
  for (const filePath of quizFiles) {
    try {
      const quizData = await loadQuizFile(filePath);
      if (!quizData || !quizData.quizzes) {
        console.warn(`⚠️  Skipping ${filePath} - no quiz data found`);
        continue;
      }
      
      // Update image URLs
      const updatedQuizzes = updateImageUrls(quizData.quizzes);
      
      // Track categories
      updatedQuizzes.forEach(quiz => {
        if (quiz.category) allCategories.add(quiz.category);
      });
      
      // Upload batch
      const fileName = path.basename(filePath, '.ts');
      const uploadedCount = await uploadQuizzesToFirebase(updatedQuizzes, fileName);
      batches[fileName] = uploadedCount;
      
      allQuizzes.push(...updatedQuizzes);
      
      console.log('');
    } catch (error) {
      console.error(`❌ Failed to process ${filePath}:`, error);
    }
  }
  
  // Update metadata
  if (allQuizzes.length > 0) {
    await updateQuizMetadata(
      allQuizzes.length,
      batches,
      Array.from(allCategories)
    );
  }
  
  // Summary
  console.log('📊 Upload Summary:');
  console.log('==================');
  console.log(`Total Quizzes Uploaded: ${allQuizzes.length}`);
  console.log(`Unique Categories: ${allCategories.size}`);
  console.log('Batches:');
  Object.entries(batches).forEach(([name, count]) => {
    console.log(`  - ${name}: ${count} quizzes`);
  });
  
  console.log('\n✅ ECG Quiz Upload Complete!');
  console.log('🎯 ECG Simulator will now load quizzes from Firebase with correct image URLs');
  
  return {
    totalQuizzes: allQuizzes.length,
    batches,
    categories: Array.from(allCategories)
  };
}

// Run the upload
uploadAllQuizData().catch(console.error);