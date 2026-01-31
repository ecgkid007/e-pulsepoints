// Test script to verify our new Flash/Boost mode quizzes are working
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, where } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDA_jAATsA4_W98bkoACjaWDNI3Lupyb4I",
  authDomain: "ecgkid-pulsepoint.firebaseapp.com",
  projectId: "ecgkid-pulsepoint",
  storageBucket: "ecgkid-pulsepoint.firebasestorage.app",
  messagingSenderId: "951967187678",
  appId: "1:951967187678:web:2982df3b09e6a64845f84f"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function testNewQuizzes() {
  console.log('🧪 Testing new Flash and Boost mode quizzes...');
  
  try {
    // Get all quizzes
    const quizzesRef = collection(db, 'ecg-quizzes');
    const snapshot = await getDocs(quizzesRef);
    const allQuizzes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    console.log(`📊 Total quizzes found: ${allQuizzes.length}`);
    
    // Filter by mode
    const flashQuizzes = allQuizzes.filter(quiz => quiz.mode === 'flash');
    const boostQuizzes = allQuizzes.filter(quiz => quiz.mode === 'boost');
    
    console.log(`⚡ Flash Mode quizzes: ${flashQuizzes.length}`);
    console.log(`🚀 Boost Mode quizzes: ${boostQuizzes.length}`);
    
    // Show sample Flash quiz
    if (flashQuizzes.length > 0) {
      console.log('\n⚡ Sample Flash Mode Quiz:');
      const sample = flashQuizzes[0];
      console.log(`ID: ${sample.id}`);
      console.log(`Question: ${sample.question}`);
      console.log(`Image URL: ${sample.imageUrl}`);
      console.log(`Options: ${sample.options?.join(', ')}`);
      console.log(`Correct Answer: ${sample.correctAnswer}`);
      console.log(`Time Limit: ${sample.timeLimit}s`);
      console.log(`Category: ${sample.category}`);
    }
    
    // Show sample Boost quiz
    if (boostQuizzes.length > 0) {
      console.log('\n🚀 Sample Boost Mode Quiz:');
      const sample = boostQuizzes[0];
      console.log(`ID: ${sample.id}`);
      console.log(`Question: ${sample.question}`);
      console.log(`Image URL: ${sample.imageUrl}`);
      console.log(`Options: ${sample.options?.join(', ')}`);
      console.log(`Correct Answer: ${sample.correctAnswer}`);
      console.log(`Time Limit: ${sample.timeLimit}s`);
      console.log(`Category: ${sample.category}`);
    }
    
    // Check image URLs are from our uploaded folders
    console.log('\n📂 Image Source Analysis:');
    const mainECGCount = allQuizzes.filter(q => 
      q.imageUrl?.includes('ecg-images') && !q.imageUrl?.includes('mi-database')).length;
    const miDatabaseCount = allQuizzes.filter(q => 
      q.imageUrl?.includes('mi-database')).length;
    const lessonImagesCount = allQuizzes.filter(q => 
      q.imageUrl?.includes('lesson-images')).length;
    
    console.log(`📸 Main ecg-images folder (best ECG images): ${mainECGCount} quizzes`);
    console.log(`🫀 MI-database folder: ${miDatabaseCount} quizzes`);
    console.log(`📚 Lesson-images folder: ${lessonImagesCount} quizzes`);
    
    // Verify we're using our new premium images
    if (mainECGCount > 0 || miDatabaseCount > 0) {
      console.log('✅ SUCCESS: Using new premium ECG images!');
      console.log(`📊 Flash Mode should use main ecg-images: ${mainECGCount} quizzes`);
      console.log(`📊 Boost Mode should use mi-database: ${miDatabaseCount} quizzes`);
    } else {
      console.log('❌ WARNING: Still using old image sources');
    }
    
  } catch (error) {
    console.error('❌ Error testing quizzes:', error);
  }
}

testNewQuizzes();