import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes, getDownloadURL, listAll } from 'firebase/storage';
import { getFirestore, collection, addDoc, doc, setDoc } from 'firebase/firestore';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyDA_jAATsA4_W98bkoACjaWDNI3Lupyb4I",
  authDomain: "ecgkid-pulsepoint.firebaseapp.com", 
  projectId: "ecgkid-pulsepoint",
  storageBucket: "ecgkid-pulsepoint.firebasestorage.app",
  messagingSenderId: "951967187678",
  appId: "1:951967187678:web:2982df3b09e6a64845f84f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const storage = getStorage(app);
const db = getFirestore(app);

// ECG quiz templates based on common patterns
const ECG_PATTERNS = {
  'normal': {
    question: 'What is this ECG pattern?',
    options: ['Normal Sinus Rhythm', 'Sinus Bradycardia', 'First Degree AV Block', 'Sinus Tachycardia'],
    correctAnswer: 0,
    explanation: 'This ECG shows normal sinus rhythm with regular P waves, normal PR interval, and normal QRS complexes.',
    difficulty: 'easy',
    category: 'rhythm'
  },
  'afib': {
    question: 'Identify the arrhythmia shown in this ECG',
    options: ['Atrial Fibrillation', 'Atrial Flutter', 'Sinus Rhythm', 'Ventricular Tachycardia'],
    correctAnswer: 0,
    explanation: 'This ECG shows atrial fibrillation characterized by irregularly irregular rhythm with absent P waves.',
    difficulty: 'medium',
    category: 'arrhythmia'
  },
  'flutter': {
    question: 'What type of arrhythmia is shown?',
    options: ['Atrial Flutter', 'Atrial Fibrillation', 'Sinus Tachycardia', 'Ventricular Tachycardia'],
    correctAnswer: 0,
    explanation: 'This ECG shows atrial flutter with characteristic sawtooth pattern in the inferior leads.',
    difficulty: 'medium',
    category: 'arrhythmia'
  },
  'vtach': {
    question: 'Identify this potentially life-threatening rhythm',
    options: ['Ventricular Tachycardia', 'Supraventricular Tachycardia', 'Sinus Tachycardia', 'Atrial Fibrillation'],
    correctAnswer: 0,
    explanation: 'This ECG shows ventricular tachycardia - a wide complex tachycardia requiring immediate treatment.',
    difficulty: 'hard',
    category: 'emergency'
  },
  'vfib': {
    question: 'What is this cardiac emergency?',
    options: ['Ventricular Fibrillation', 'Ventricular Tachycardia', 'Atrial Fibrillation', 'Asystole'],
    correctAnswer: 0,
    explanation: 'This ECG shows ventricular fibrillation - a cardiac arrest rhythm requiring immediate defibrillation.',
    difficulty: 'hard',
    category: 'emergency'
  },
  'block': {
    question: 'What type of AV block is shown?',
    options: ['Complete Heart Block', 'First Degree AV Block', 'Second Degree Type I', 'Second Degree Type II'],
    correctAnswer: 0,
    explanation: 'This ECG shows complete (third degree) heart block with independent atrial and ventricular activity.',
    difficulty: 'hard',
    category: 'conduction'
  },
  'stemi': {
    question: 'What acute condition does this ECG suggest?',
    options: ['ST Elevation MI (STEMI)', 'Non-STEMI', 'Pericarditis', 'Normal Variant'],
    correctAnswer: 0,
    explanation: 'This ECG shows ST elevation myocardial infarction requiring immediate reperfusion therapy.',
    difficulty: 'hard',
    category: 'ischemia'
  },
  'nstemi': {
    question: 'What ischemic condition is suggested?',
    options: ['Non-ST Elevation MI', 'STEMI', 'Unstable Angina', 'Stable Angina'],
    correctAnswer: 0,
    explanation: 'This ECG shows ST depression and T wave inversion consistent with Non-STEMI.',
    difficulty: 'medium',
    category: 'ischemia'
  },
  'brady': {
    question: 'What is the rhythm abnormality?',
    options: ['Sinus Bradycardia', 'Sinus Rhythm', 'Junctional Rhythm', 'Complete Heart Block'],
    correctAnswer: 0,
    explanation: 'This ECG shows sinus bradycardia with heart rate less than 60 bpm but normal P-QRS relationship.',
    difficulty: 'easy',
    category: 'rhythm'
  },
  'tachy': {
    question: 'Identify the fast rhythm shown',
    options: ['Sinus Tachycardia', 'Supraventricular Tachycardia', 'Ventricular Tachycardia', 'Atrial Fibrillation'],
    correctAnswer: 0,
    explanation: 'This ECG shows sinus tachycardia with heart rate over 100 bpm and normal P waves.',
    difficulty: 'easy',
    category: 'rhythm'
  }
};

function getQuizDataFromFilename(filename) {
  const baseName = filename.toLowerCase().replace(/\.(png|jpg|jpeg)$/i, '');
  
  // Check for specific patterns in filename
  for (const [pattern, data] of Object.entries(ECG_PATTERNS)) {
    if (baseName.includes(pattern)) {
      return data;
    }
  }
  
  // Default fallback
  return {
    question: `Analyze this ECG and identify the key findings`,
    options: ['Normal', 'Abnormal - Rhythm', 'Abnormal - Ischemia', 'Abnormal - Conduction'],
    correctAnswer: 1,
    explanation: `This ECG requires careful analysis of rhythm, rate, axis, and morphology to determine the diagnosis.`,
    difficulty: 'medium',
    category: 'general'
  };
}

async function uploadECGFiles() {
  console.log('🚀 Starting ECG files upload to Firebase Storage...');
  
  try {
    const ecgDir = path.join(__dirname, 'public', 'ecg');
    console.log('📂 Reading ECG directory:', ecgDir);
    
    // Recursively find all image files in subdirectories
    const imageFiles = [];
    
    async function findImagesRecursively(dir, relativePath = '') {
      const items = await fs.readdir(dir, { withFileTypes: true });
      
      for (const item of items) {
        const fullPath = path.join(dir, item.name);
        const relativeItemPath = path.join(relativePath, item.name);
        
        if (item.isDirectory()) {
          await findImagesRecursively(fullPath, relativeItemPath);
        } else if (/\.(png|jpg|jpeg|gif|bmp|webp)$/i.test(item.name)) {
          imageFiles.push({
            filename: item.name,
            fullPath: fullPath,
            relativePath: relativeItemPath,
            directory: relativePath || 'root'
          });
        }
      }
    }
    
    await findImagesRecursively(ecgDir);
    
    console.log(`📊 Found ${imageFiles.length} image files to upload`);
    if (imageFiles.length > 0) {
      console.log('📁 Files found in directories:', [...new Set(imageFiles.map(f => f.directory))].join(', '));
    }
    
    const uploadResults = [];
    let uploadedCount = 0;
    
    for (const file of imageFiles) {
      try {
        console.log(`⬆️ Uploading ${uploadedCount + 1}/${imageFiles.length}: ${file.relativePath}`);
        
        const fileBuffer = await fs.readFile(file.fullPath);
        
        // Create unique filename to avoid conflicts
        const uniqueFilename = `${file.directory.replace(/[/\\]/g, '_')}_${file.filename}`.replace(/^_/, '');
        
        // Upload to Firebase Storage under ecg-images/
        const storageRef = ref(storage, `ecg-images/${uniqueFilename}`);
        const uploadResult = await uploadBytes(storageRef, fileBuffer);
        
        // Get download URL
        const downloadURL = await getDownloadURL(uploadResult.ref);
        
        uploadResults.push({
          filename: file.filename,
          originalPath: file.relativePath,
          directory: file.directory,
          uniqueFilename: uniqueFilename,
          downloadURL: downloadURL,
          storagePath: `ecg-images/${uniqueFilename}`
        });
        
        uploadedCount++;
        console.log(`✅ Uploaded: ${file.relativePath} → ${uniqueFilename}`);
        
        // Add small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (error) {
        console.error(`❌ Error uploading ${file.relativePath}:`, error);
      }
    }
    
    console.log(`🎉 Upload complete! Uploaded ${uploadedCount}/${imageFiles.length} files`);
    return uploadResults;
    
  } catch (error) {
    console.error('❌ Error in upload process:', error);
    throw error;
  }
}

async function generateQuizDocuments(uploadResults) {
  console.log('📝 Generating quiz documents...');
  
  try {
    let generatedCount = 0;
    
    for (const upload of uploadResults) {
      try {
        const quizData = getQuizDataFromFilename(upload.filename);
        
        // Create quiz document
        const quizDoc = {
          id: `ecg_quiz_${Date.now()}_${generatedCount}`,
          question: quizData.question,
          imageUrl: upload.downloadURL,
          imagePath: upload.storagePath,
          options: quizData.options,
          correctAnswer: quizData.correctAnswer,
          explanation: quizData.explanation,
          difficulty: quizData.difficulty,
          category: quizData.category,
          type: 'ecg-analysis',
          source: 'firebase-storage',
          filename: upload.filename,
          uniqueFilename: upload.uniqueFilename,
          originalPath: upload.originalPath,
          directory: upload.directory,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          active: true,
          version: 2
        };
        
        // Add to Firestore
        const docRef = doc(db, 'ecg-quizzes', quizDoc.id);
        await setDoc(docRef, quizDoc);
        
        generatedCount++;
        console.log(`📄 Generated quiz ${generatedCount}/${uploadResults.length}: ${quizDoc.id} (${upload.originalPath})`);
        
        // Add small delay
        await new Promise(resolve => setTimeout(resolve, 50));
        
      } catch (error) {
        console.error(`❌ Error generating quiz for ${upload.originalPath}:`, error);
      }
    }
    
    console.log(`🎉 Generated ${generatedCount} quiz documents!`);
    return generatedCount;
    
  } catch (error) {
    console.error('❌ Error generating quiz documents:', error);
    throw error;
  }
}

async function main() {
  console.log('🔥 ECG Files Upload and Quiz Generation');
  console.log('=====================================');
  
  try {
    // Step 1: Upload files to Firebase Storage
    console.log('\n📤 STEP 1: Uploading ECG files to Firebase Storage');
    const uploadResults = await uploadECGFiles();
    
    if (uploadResults.length === 0) {
      console.log('❌ No files uploaded. Exiting...');
      return;
    }
    
    // Step 2: Generate quiz documents
    console.log('\n📝 STEP 2: Generating quiz documents in Firestore');
    const quizCount = await generateQuizDocuments(uploadResults);
    
    // Summary
    console.log('\n🎊 MIGRATION COMPLETE!');
    console.log('======================');
    console.log(`📤 Uploaded: ${uploadResults.length} files`);
    console.log(`📝 Generated: ${quizCount} quiz documents`);
    console.log(`🗂️ Storage path: ecg-images/`);
    console.log(`📊 Collection: ecg-quizzes`);
    console.log('\n✅ ECG Simulator is ready for testing!');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

main();