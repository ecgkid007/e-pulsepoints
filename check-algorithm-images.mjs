// Check algorithm module structure for image fields
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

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

async function checkAlgorithmImageFields() {
  try {
    console.log('🔍 Checking algorithm modules for image fields...\n');
    
    const snapshot = await getDocs(collection(db, 'algorithmModules'));
    
    if (snapshot.empty) {
      console.log('❌ No algorithm modules found');
      return;
    }
    
    let totalImages = 0;
    const imageFields = new Set();
    
    snapshot.forEach(doc => {
      const data = doc.data();
      
      // Check top-level fields
      const topLevelFields = ['image', 'imageUrl', 'coverImage', 'thumbnail', 'icon'];
      topLevelFields.forEach(field => {
        if (data[field]) {
          imageFields.add(`Module.${field}`);
          totalImages++;
        }
      });
      
      // Check flowchartSteps
      if (data.flowchartSteps && Array.isArray(data.flowchartSteps)) {
        data.flowchartSteps.forEach((step, idx) => {
          ['image', 'imageUrl', 'icon'].forEach(field => {
            if (step[field]) {
              imageFields.add(`flowchartSteps[].${field}`);
              totalImages++;
            }
          });
        });
      }
      
      // Check scenarioSteps
      if (data.scenarioSteps && Array.isArray(data.scenarioSteps)) {
        data.scenarioSteps.forEach((step, idx) => {
          ['image', 'imageUrl', 'animation', 'backgroundImage'].forEach(field => {
            if (step[field]) {
              imageFields.add(`scenarioSteps[].${field}`);
              totalImages++;
            }
          });
        });
      }
      
      // Check flashcards
      if (data.flashcards && Array.isArray(data.flashcards)) {
        data.flashcards.forEach((card, idx) => {
          ['image', 'imageUrl', 'frontImage', 'backImage'].forEach(field => {
            if (card[field]) {
              imageFields.add(`flashcards[].${field}`);
              totalImages++;
            }
          });
        });
      }
      
      // Check quiz questions
      if (data.quiz && Array.isArray(data.quiz)) {
        data.quiz.forEach((q, idx) => {
          ['image', 'imageUrl', 'questionImage'].forEach(field => {
            if (q[field]) {
              imageFields.add(`quiz[].${field}`);
              totalImages++;
            }
          });
        });
      }
    });
    
    console.log('📊 Summary:');
    console.log(`   Total modules: ${snapshot.size}`);
    console.log(`   Total image references found: ${totalImages}`);
    console.log(`   Unique image field types: ${imageFields.size}`);
    
    if (imageFields.size > 0) {
      console.log('\n📋 Image fields found in algorithm modules:');
      Array.from(imageFields).sort().forEach(field => {
        console.log(`   - ${field}`);
      });
      
      // Show example from first module
      console.log('\n📝 Example from Module 1:');
      const firstDoc = snapshot.docs[0];
      const firstData = firstDoc.data();
      console.log(JSON.stringify({
        id: firstData.id,
        title: firstData.title,
        icon: firstData.icon,
        // Show only fields that might contain images
        flowchartSteps: firstData.flowchartSteps?.slice(0, 2),
        scenarioSteps: firstData.scenarioSteps?.slice(0, 1),
        flashcards: firstData.flashcards?.slice(0, 1),
        quiz: firstData.quiz?.slice(0, 1)
      }, null, 2));
    } else {
      console.log('\n✅ No image fields found in algorithm modules!');
      console.log('   Algorithm modules appear to use only text, icons, and YouTube links.');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkAlgorithmImageFields();
