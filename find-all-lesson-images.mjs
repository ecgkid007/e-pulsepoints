// Find all unique image paths referenced in Firestore lessons
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import fs from 'fs';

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

function findAllImageUrls(obj, urls = new Set()) {
  if (typeof obj !== 'object' || obj === null) return urls;
  
  for (const key in obj) {
    if (key === 'imageUrl' && typeof obj[key] === 'string') {
      urls.add(obj[key]);
    } else if (typeof obj[key] === 'object') {
      findAllImageUrls(obj[key], urls);
    }
  }
  
  return urls;
}

async function findAllLessonImages() {
  try {
    console.log('🔍 Scanning all lessons in Firestore for image URLs...\n');
    
    const snapshot = await getDocs(collection(db, 'lessons'));
    console.log(`📚 Found ${snapshot.size} lessons\n`);
    
    const allImageUrls = new Set();
    const imagesByLesson = [];
    
    snapshot.forEach(doc => {
      const data = doc.data();
      const urls = findAllImageUrls(data);
      
      if (urls.size > 0) {
        imagesByLesson.push({
          lessonId: doc.id,
          title: data.title,
          images: Array.from(urls)
        });
        
        urls.forEach(url => allImageUrls.add(url));
      }
    });
    
    console.log(`📊 Total unique image URLs: ${allImageUrls.size}`);
    console.log(`📚 Lessons with images: ${imagesByLesson.length}\n`);
    
    // Group by path pattern
    const pathTypes = {
      lessonImages: [],
      ecgImages: [],
      other: []
    };
    
    allImageUrls.forEach(url => {
      if (url.startsWith('/lesson-images/')) {
        pathTypes.lessonImages.push(url);
      } else if (url.includes('ecg')) {
        pathTypes.ecgImages.push(url);
      } else {
        pathTypes.other.push(url);
      }
    });
    
    console.log('📁 Images by directory:');
    console.log(`   /lesson-images/: ${pathTypes.lessonImages.length} images`);
    console.log(`   ECG related: ${pathTypes.ecgImages.length} images`);
    console.log(`   Other paths: ${pathTypes.other.length} images\n`);
    
    // List all unique filenames needed in lesson-images
    if (pathTypes.lessonImages.length > 0) {
      console.log('📋 Required images in public/lesson-images/:');
      pathTypes.lessonImages.sort().forEach(path => {
        const filename = path.replace('/lesson-images/', '');
        console.log(`   - ${filename}`);
      });
    }
    
    // Save full report
    const report = {
      totalImages: allImageUrls.size,
      lessonsWithImages: imagesByLesson.length,
      imagesByLesson,
      allImageUrls: Array.from(allImageUrls).sort(),
      pathTypes: {
        lessonImages: pathTypes.lessonImages.sort(),
        ecgImages: pathTypes.ecgImages.sort(),
        other: pathTypes.other.sort()
      }
    };
    
    fs.writeFileSync('FIRESTORE_IMAGE_URLS_REPORT.json', JSON.stringify(report, null, 2));
    console.log('\n✅ Full report saved to: FIRESTORE_IMAGE_URLS_REPORT.json');
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

findAllLessonImages();
