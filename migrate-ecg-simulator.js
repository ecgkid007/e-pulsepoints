/**
 * ECG Simulator Migration Script
 * 
 * This script:
 * 1. Analyzes current ECG Simulator quiz documents in Firestore
 * 2. Deletes old documents that don't reference lesson images
 * 3. Deletes old files in Firebase Storage under ecg-images/
 * 4. Uploads all files from public/ecg/ to Firebase Storage
 * 5. Generates new quiz documents with Firebase Storage URLs
 */

import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  doc, 
  deleteDoc, 
  setDoc, 
  query,
  where
} from 'firebase/firestore';
import { 
  getStorage, 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject,
  listAll
} from 'firebase/storage';
import { readFileSync, readdirSync, statSync } from 'fs';
import { join, extname } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Firebase configuration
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
const storage = getStorage(app);

// Quiz data structures for generating new documents
const quizTemplates = {
  // Normal rhythms
  normal: {
    question: "What is this ECG rhythm?",
    correctAnswer: "Normal Sinus Rhythm",
    options: ["Normal Sinus Rhythm", "Sinus Tachycardia", "Sinus Bradycardia", "Atrial Fibrillation"],
    explanation: "This shows a normal sinus rhythm with regular P waves, normal PR interval, and normal QRS complexes.",
    difficulty: "easy",
    category: "normal_rhythms",
    tags: ["normal", "sinus", "basic"]
  },
  
  // Arrhythmias
  atrial_fibrillation: {
    question: "Identify this arrhythmia",
    correctAnswer: "Atrial Fibrillation",
    options: ["Atrial Fibrillation", "Atrial Flutter", "SVT", "Ventricular Tachycardia"],
    explanation: "Atrial fibrillation is characterized by irregular RR intervals and absent P waves with fibrillatory waves.",
    difficulty: "medium",
    category: "arrhythmias",
    tags: ["atrial", "fibrillation", "irregular"]
  },
  
  // Other templates...
};

/**
 * Get all files recursively from a directory
 */
function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = readdirSync(dirPath);
  
  files.forEach(file => {
    const fullPath = join(dirPath, file);
    if (statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
    } else {
      // Only include image files
      if (['.png', '.jpg', '.jpeg', '.gif', '.webp'].includes(extname(file).toLowerCase())) {
        arrayOfFiles.push(fullPath);
      }
    }
  });
  
  return arrayOfFiles;
}

/**
 * Step 1: Analyze existing ECG quiz documents
 */
async function analyzeExistingQuizzes() {
  console.log('🔍 Step 1: Analyzing existing ECG quiz documents...\n');
  
  const collections = ['ecg-quizzes', 'ecgQuizzes', 'quizzes'];
  let totalDocs = 0;
  let lessonImageDocs = 0;
  let otherDocs = 0;
  
  for (const collectionName of collections) {
    try {
      const querySnapshot = await getDocs(collection(db, collectionName));
      console.log(`📁 Collection: ${collectionName} - ${querySnapshot.size} documents`);
      
      querySnapshot.forEach(doc => {
        const data = doc.data();
        totalDocs++;
        
        if (data.imageUrl && data.imageUrl.includes('lessonimages/')) {
          lessonImageDocs++;
          console.log(`  ✅ Keep: ${doc.id} (lesson image)`);
        } else {
          otherDocs++;
          console.log(`  ❌ Delete: ${doc.id} (${data.imageUrl ? 'old image' : 'no image'})`);
        }
      });
    } catch (error) {
      console.log(`  ⚠️ Collection ${collectionName} not found`);
    }
  }
  
  console.log(`\\n📊 Analysis Summary:`);
  console.log(`  Total documents: ${totalDocs}`);
  console.log(`  Documents to keep (lesson images): ${lessonImageDocs}`);
  console.log(`  Documents to delete (old): ${otherDocs}`);
  
  return { totalDocs, lessonImageDocs, otherDocs };
}

/**
 * Step 2: Delete old quiz documents
 */
async function deleteOldQuizzes() {
  console.log('\\n🗑️ Step 2: Deleting old ECG quiz documents...');
  
  const collections = ['ecg-quizzes', 'ecgQuizzes', 'quizzes'];
  let deletedCount = 0;
  
  for (const collectionName of collections) {
    try {
      const querySnapshot = await getDocs(collection(db, collectionName));
      
      for (const docSnapshot of querySnapshot.docs) {
        const data = docSnapshot.data();
        
        // Keep documents that reference lesson images
        if (data.imageUrl && data.imageUrl.includes('lessonimages/')) {
          console.log(`  ✅ Keeping: ${docSnapshot.id} (lesson image)`);
          continue;
        }
        
        // Delete everything else
        await deleteDoc(doc(db, collectionName, docSnapshot.id));
        deletedCount++;
        console.log(`  🗑️ Deleted: ${docSnapshot.id}`);
      }
    } catch (error) {
      console.log(`  ⚠️ Error processing ${collectionName}:`, error.message);
    }
  }
  
  console.log(`✅ Deleted ${deletedCount} old quiz documents`);
  return deletedCount;
}

/**
 * Step 3: Delete old files from Firebase Storage
 */
async function deleteOldStorageFiles() {
  console.log('\\n🧹 Step 3: Cleaning old files from Firebase Storage...');
  
  try {
    const ecgImagesRef = ref(storage, 'ecg-images/');
    const result = await listAll(ecgImagesRef);
    
    let deletedFiles = 0;
    
    // Delete all files in ecg-images/
    for (const fileRef of result.items) {
      try {
        await deleteObject(fileRef);
        deletedFiles++;
        console.log(`  🗑️ Deleted: ${fileRef.fullPath}`);
      } catch (error) {
        console.log(`  ⚠️ Failed to delete: ${fileRef.fullPath}`);
      }
    }
    
    // Delete all folders in ecg-images/
    for (const folderRef of result.prefixes) {
      try {
        const folderResult = await listAll(folderRef);
        for (const file of folderResult.items) {
          await deleteObject(file);
          deletedFiles++;
          console.log(`  🗑️ Deleted: ${file.fullPath}`);
        }
      } catch (error) {
        console.log(`  ⚠️ Error deleting folder: ${folderRef.fullPath}`);
      }
    }
    
    console.log(`✅ Deleted ${deletedFiles} old files from Firebase Storage`);
    return deletedFiles;
    
  } catch (error) {
    console.log('⚠️ Error accessing Firebase Storage:', error.message);
    return 0;
  }
}

/**
 * Step 4: Upload files from public/ecg/ to Firebase Storage
 */
async function uploadECGFiles() {
  console.log('\\n📤 Step 4: Uploading ECG files to Firebase Storage...');
  
  const localECGPath = join(__dirname, 'public', 'ecg');
  const allFiles = getAllFiles(localECGPath);
  
  console.log(`Found ${allFiles.length} image files to upload`);
  
  const uploadResults = [];
  let uploadedCount = 0;
  
  for (const filePath of allFiles) {
    try {
      // Create storage path
      const relativePath = filePath.replace(localECGPath, '').replace(/\\\\/g, '/');
      const storagePath = `ecg-images${relativePath}`;
      
      // Read file
      const fileBuffer = readFileSync(filePath);
      
      // Upload to Firebase Storage
      const storageRef = ref(storage, storagePath);
      await uploadBytes(storageRef, fileBuffer);
      
      // Get download URL
      const downloadURL = await getDownloadURL(storageRef);
      
      uploadResults.push({
        localPath: filePath,
        storagePath,
        downloadURL,
        filename: relativePath.split('/').pop()
      });
      
      uploadedCount++;
      console.log(`  ✅ Uploaded: ${relativePath} (${uploadedCount}/${allFiles.length})`);
      
    } catch (error) {
      console.log(`  ❌ Failed to upload ${filePath}:`, error.message);
    }
  }
  
  console.log(`\\n✅ Successfully uploaded ${uploadedCount}/${allFiles.length} files`);
  return uploadResults;
}

/**
 * Step 5: Generate quiz documents with Firebase Storage URLs
 */
async function generateQuizDocuments(uploadResults) {
  console.log('\\n📝 Step 5: Generating new quiz documents...');
  
  let quizIndex = 1;
  const generatedQuizzes = [];
  
  for (const fileResult of uploadResults) {
    const filename = fileResult.filename.toLowerCase();
    const category = fileResult.storagePath.includes('medical_accurate') ? 'medical_accurate' : 'mi_database';
    
    // Determine quiz type from filename
    let template = quizTemplates.normal; // default
    let correctAnswer = "Normal Sinus Rhythm";
    let heartRate = null;
    
    // Extract heart rate from filename
    const hrMatch = filename.match(/(\\d+)bpm/);
    if (hrMatch) {
      heartRate = parseInt(hrMatch[1]);
    }
    
    // Determine rhythm type
    if (filename.includes('atrial_fibrillation') || filename.includes('af_')) {
      template = quizTemplates.atrial_fibrillation;
      correctAnswer = "Atrial Fibrillation";
    } else if (filename.includes('brady')) {
      correctAnswer = "Sinus Bradycardia";
    } else if (filename.includes('tachy')) {
      correctAnswer = "Sinus Tachycardia";
    } else if (filename.includes('pvc')) {
      correctAnswer = "Premature Ventricular Contractions";
    } else if (filename.includes('lbbb')) {
      correctAnswer = "Left Bundle Branch Block";
    } else if (filename.includes('rbbb')) {
      correctAnswer = "Right Bundle Branch Block";
    } else if (filename.includes('flutter')) {
      correctAnswer = "Atrial Flutter";
    } else if (filename.includes('vtach') || filename.includes('ventricular_tach')) {
      correctAnswer = "Ventricular Tachycardia";
    } else if (filename.includes('svt')) {
      correctAnswer = "Supraventricular Tachycardia";
    }
    
    // Create quiz document
    const quiz = {
      id: `ecg_${quizIndex.toString().padStart(3, '0')}`,
      question: template.question,
      imageUrl: fileResult.downloadURL,
      correctAnswer,
      options: template.options.includes(correctAnswer) ? 
        template.options : 
        [correctAnswer, ...template.options.slice(1)],
      explanation: template.explanation,
      difficulty: template.difficulty,
      category,
      tags: [...template.tags, filename.replace(/\\.png$/i, '')],
      heartRate,
      index: quizIndex,
      firebase_id: `ecg_${quizIndex.toString().padStart(3, '0')}`,
      uploaded_at: new Date().toISOString(),
      created_for: "ECG Simulator Practice Mode",
      source: "Firebase Storage Migration"
    };
    
    generatedQuizzes.push(quiz);
    quizIndex++;
  }
  
  console.log(`Generated ${generatedQuizzes.length} quiz documents`);
  return generatedQuizzes;
}

/**
 * Step 6: Upload quiz documents to Firestore
 */
async function uploadQuizDocuments(quizzes) {
  console.log('\\n🔥 Step 6: Uploading quiz documents to Firestore...');
  
  let uploadedCount = 0;
  
  for (const quiz of quizzes) {
    try {
      await setDoc(doc(db, 'ecg-quizzes', quiz.id), quiz);
      uploadedCount++;
      console.log(`  ✅ Uploaded quiz: ${quiz.id} (${quiz.correctAnswer})`);
    } catch (error) {
      console.log(`  ❌ Failed to upload quiz ${quiz.id}:`, error.message);
    }
  }
  
  // Create metadata document
  const metadata = {
    total_quizzes: uploadedCount,
    last_updated: new Date().toISOString(),
    version: "2.0.0",
    batches: {
      basic_rhythms: quizzes.filter(q => q.category === 'medical_accurate').length,
      mi_focused: quizzes.filter(q => q.category === 'mi_database').length,
      extended_rhythms: 0,
      flash_mode: 0
    },
    categories: [...new Set(quizzes.map(q => q.category))],
    game_modes: ["practice", "timed", "flash"]
  };
  
  try {
    await setDoc(doc(db, 'ecg-quizzes-meta', 'info'), metadata);
    console.log('✅ Created metadata document');
  } catch (error) {
    console.log('❌ Failed to create metadata:', error.message);
  }
  
  console.log(`\\n✅ Successfully uploaded ${uploadedCount}/${quizzes.length} quiz documents`);
  return uploadedCount;
}

/**
 * Main migration function
 */
async function runMigration() {
  console.log('🚀 ECG Simulator Migration Starting...\\n');
  console.log('This will:');
  console.log('1. Analyze existing quiz documents');
  console.log('2. Delete old documents (except lesson image references)');
  console.log('3. Clean Firebase Storage ecg-images/ folder');
  console.log('4. Upload all files from public/ecg/ to Firebase Storage');
  console.log('5. Generate new quiz documents with Firebase URLs');
  console.log('6. Upload quiz documents to Firestore\\n');
  
  try {
    // Step 1: Analyze
    const analysis = await analyzeExistingQuizzes();
    
    // Step 2: Delete old quizzes
    const deletedQuizzes = await deleteOldQuizzes();
    
    // Step 3: Clean storage
    const deletedFiles = await deleteOldStorageFiles();
    
    // Step 4: Upload new files
    const uploadResults = await uploadECGFiles();
    
    if (uploadResults.length === 0) {
      console.log('❌ No files were uploaded. Migration aborted.');
      return;
    }
    
    // Step 5: Generate quizzes
    const quizzes = await generateQuizDocuments(uploadResults);
    
    // Step 6: Upload to Firestore
    const uploadedQuizzes = await uploadQuizDocuments(quizzes);
    
    // Final summary
    console.log('\\n🎉 Migration Complete!');
    console.log('=================================');
    console.log(`📊 Documents analyzed: ${analysis.totalDocs}`);
    console.log(`🗑️ Old quizzes deleted: ${deletedQuizzes}`);
    console.log(`🧹 Storage files deleted: ${deletedFiles}`);
    console.log(`📤 Files uploaded: ${uploadResults.length}`);
    console.log(`📝 Quizzes generated: ${quizzes.length}`);
    console.log(`🔥 Quizzes uploaded to Firestore: ${uploadedQuizzes}`);
    console.log('\\n✅ ECG Simulator now uses Firebase Storage URLs!');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

// Run migration
runMigration().then(() => {
  console.log('🏁 Migration script completed');
  process.exit(0);
}).catch(error => {
  console.error('💥 Fatal error:', error);
  process.exit(1);
});