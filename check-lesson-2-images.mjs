// Check a specific lesson that should have Firebase Storage URLs
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc } from 'firebase/firestore';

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

async function checkLesson2Images() {
  try {
    console.log('🔍 Checking module-1-lesson-2 (should have Firebase Storage URLs)...\n');
    
    const lessonRef = doc(db, 'lessons', 'module-1-lesson-2');
    const lessonDoc = await getDoc(lessonRef);
    
    if (!lessonDoc.exists()) {
      console.log('❌ Lesson not found');
      return;
    }
    
    const data = lessonDoc.data();
    console.log('📚 Lesson:', data.title);
    
    // Check first slide with image
    if (data.content?.slides) {
      const slideWithImage = data.content.slides.find(s => s.imageUrl);
      
      if (slideWithImage) {
        console.log('\n✅ Found slide with imageUrl:');
        console.log('   Title:', slideWithImage.title);
        console.log('   ImageURL:', slideWithImage.imageUrl);
        
        // Test if it's a valid Firebase Storage URL
        if (slideWithImage.imageUrl.includes('firebasestorage.googleapis.com')) {
          console.log('   ✅ Uses Firebase Storage URL');
          
          // Extract storage path
          const match = slideWithImage.imageUrl.match(/o\/([^?]+)/);
          if (match) {
            const path = decodeURIComponent(match[1]);
            console.log('   📁 Storage path:', path);
          }
        } else {
          console.log('   ⚠️  Uses local path');
        }
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkLesson2Images();
