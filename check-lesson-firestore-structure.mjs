// Deep check of lesson structure in Firestore
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, getDoc } from 'firebase/firestore';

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

async function checkLessonStructure() {
  try {
    console.log('🔍 Checking lesson structure in Firestore...\n');
    
    // Check module-1-lesson-1 (the one we saw has imageUrls in local JSON)
    const lessonRef = doc(db, 'lessons', 'module-1-lesson-1');
    const lessonDoc = await getDoc(lessonRef);
    
    if (!lessonDoc.exists()) {
      console.log('❌ module-1-lesson-1 not found in Firestore');
      return;
    }
    
    const data = lessonDoc.data();
    console.log('📚 Lesson:', data.title);
    console.log('📝 ID:', data.id);
    
    // Check slides for imageUrl
    if (data.content && data.content.slides) {
      console.log(`\n📊 Found ${data.content.slides.length} slides`);
      
      let slideWithImage = null;
      data.content.slides.forEach((slide, idx) => {
        if (slide.imageUrl && !slideWithImage) {
          slideWithImage = { index: idx, slide };
        }
      });
      
      if (slideWithImage) {
        console.log(`\n✅ FOUND IMAGE URL in slide ${slideWithImage.index}:`);
        console.log(JSON.stringify(slideWithImage.slide, null, 2));
      } else {
        console.log('\n❌ NO imageUrl fields found in any slides!');
        console.log('\nFirst slide structure:');
        console.log(JSON.stringify(data.content.slides[0], null, 2));
      }
    }
    
    // Check tasks for imageUrl
    if (data.tasks && data.tasks.length > 0) {
      console.log(`\n📋 Found ${data.tasks.length} tasks`);
      
      let taskWithImage = null;
      data.tasks.forEach((task, idx) => {
        if (task.imageUrl && !taskWithImage) {
          taskWithImage = { index: idx, task };
        }
      });
      
      if (taskWithImage) {
        console.log(`\n✅ FOUND IMAGE URL in task ${taskWithImage.index}:`);
        console.log(JSON.stringify(taskWithImage.task, null, 2));
      } else {
        console.log('\n❌ NO imageUrl fields found in tasks');
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkLessonStructure();
