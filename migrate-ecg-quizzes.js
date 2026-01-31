import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, deleteDoc, doc, writeBatch } from 'firebase/firestore';

// Your Firebase config (same as in your project)
const firebaseConfig = {
  apiKey: "AIzaSyCO1RRYTEuHZhM7azYvb4TSkHAmLMfUi1Q",
  authDomain: "ecgkid-pulsepoint.firebaseapp.com",
  projectId: "ecgkid-pulsepoint",
  storageBucket: "ecgkid-pulsepoint.appspot.com",
  messagingSenderId: "523068641598",
  appId: "1:523068641598:web:2e7a6db4d8a9e7a1f5e9e8",
  measurementId: "G-PLRTCVXW4B"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function migrateECGQuizzes() {
  console.log('🚀 Starting ECG Quiz Migration...');
  
  let totalDeleted = 0;
  let totalKept = 0;
  let errors = [];

  try {
    // Process ecgTasks collection
    console.log('\n📂 Processing ecgTasks collection...');
    const ecgTasksRef = collection(db, 'ecgTasks');
    const ecgTasksSnapshot = await getDocs(ecgTasksRef);
    
    console.log(`   Found ${ecgTasksSnapshot.size} documents in ecgTasks`);
    
    // Use batched writes for better performance
    let batch = writeBatch(db);
    let batchCount = 0;
    const BATCH_SIZE = 500;

    for (const docSnapshot of ecgTasksSnapshot.docs) {
      const data = docSnapshot.data();
      const docId = docSnapshot.id;
      
      // Check if this document should be deleted (all ecgTasks should be deleted based on analysis)
      const imageUrl = data.imageUrl || data.image || '';
      
      // Keep only lesson images (there were 0 in ecgTasks according to analysis)
      if (imageUrl.includes('lesson-images%2F')) {
        console.log(`   🟢 KEEPING: ${docId} - lesson image`);
        totalKept++;
        continue;
      }
      
      // Delete everything else
      console.log(`   🔴 DELETING: ${docId} - ${imageUrl || 'no image'}`);
      batch.delete(doc(db, 'ecgTasks', docId));
      batchCount++;
      totalDeleted++;
      
      // Execute batch when it reaches size limit
      if (batchCount >= BATCH_SIZE) {
        await batch.commit();
        console.log(`   ✅ Batch of ${batchCount} deletions committed`);
        batch = writeBatch(db);
        batchCount = 0;
      }
    }
    
    // Commit remaining deletions in batch
    if (batchCount > 0) {
      await batch.commit();
      console.log(`   ✅ Final batch of ${batchCount} deletions committed`);
    }

    // Process ecg-quizzes collection
    console.log('\n📂 Processing ecg-quizzes collection...');
    const ecgQuizzesRef = collection(db, 'ecg-quizzes');
    const ecgQuizzesSnapshot = await getDocs(ecgQuizzesRef);
    
    console.log(`   Found ${ecgQuizzesSnapshot.size} documents in ecg-quizzes`);
    
    batch = writeBatch(db);
    batchCount = 0;

    for (const docSnapshot of ecgQuizzesSnapshot.docs) {
      const data = docSnapshot.data();
      const docId = docSnapshot.id;
      
      const imageUrl = data.imageUrl || data.image || '';
      
      // Keep lesson images (21 documents according to analysis)
      if (imageUrl.includes('lesson-images%2F')) {
        console.log(`   🟢 KEEPING: ${docId} - lesson image`);
        console.log(`       URL: ${imageUrl.substring(0, 80)}...`);
        totalKept++;
        continue;
      }
      
      // Delete everything else (Firebase Storage ecg-images, local paths, no images)
      console.log(`   🔴 DELETING: ${docId} - ${imageUrl ? 'old storage' : 'no image'}`);
      batch.delete(doc(db, 'ecg-quizzes', docId));
      batchCount++;
      totalDeleted++;
      
      // Execute batch when it reaches size limit
      if (batchCount >= BATCH_SIZE) {
        await batch.commit();
        console.log(`   ✅ Batch of ${batchCount} deletions committed`);
        batch = writeBatch(db);
        batchCount = 0;
      }
    }
    
    // Commit remaining deletions in batch
    if (batchCount > 0) {
      await batch.commit();
      console.log(`   ✅ Final batch of ${batchCount} deletions committed`);
    }

  } catch (error) {
    console.error('❌ Error during migration:', error);
    errors.push(error.message);
  }

  // Final summary
  console.log('\n🎯 MIGRATION COMPLETE!');
  console.log('================================================================================');
  console.log(`📊 Migration Summary:`);
  console.log(`   🟢 Documents kept (lesson images): ${totalKept}`);
  console.log(`   🗑️  Documents deleted: ${totalDeleted}`);
  
  if (errors.length > 0) {
    console.log(`\n❌ Errors encountered:`);
    errors.forEach((error, index) => {
      console.log(`   ${index + 1}. ${error}`);
    });
  } else {
    console.log(`\n✅ Migration completed successfully with no errors!`);
  }
  
  console.log('\n📋 Next Steps:');
  console.log('   1. Upload public/ecg/ files to Firebase Storage ecg-images folder');
  console.log('   2. Generate new quiz documents with Firebase Storage URLs');
  console.log('   3. Test ECG Simulator functionality');
  
  process.exit(0);
}

// Run the migration
migrateECGQuizzes();