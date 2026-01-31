// Analyze Firebase Storage for ECG images and create comprehensive quiz database
import { initializeApp } from 'firebase/app';
import { getStorage, ref, listAll, getDownloadURL } from 'firebase/storage';
import { getFirestore, collection, addDoc, deleteDoc, getDocs } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDA_jAATsA4_W98bkoACjaWDNI3Lupyb4I",
  authDomain: "ecgkid-pulsepoint.firebaseapp.com",
  projectId: "ecgkid-pulsepoint",
  storageBucket: "ecgkid-pulsepoint.firebasestorage.app",
  messagingSenderId: "951967187678",
  appId: "1:951967187678:web:2982df3b09e6a64845f84f"
};

const app = initializeApp(firebaseConfig);
const storage = getStorage(app);
const db = getFirestore(app);

// Comprehensive ECG quiz database with medical accuracy
const createComprehensiveQuizzes = (firebaseImages) => {
  const quizzes = [];
  let quizId = 1;

  // MI-based quizzes using Firebase images
  const miQuizzes = [
    {
      pattern: /anterior.*mi|ami.*anterior|lad/i,
      category: "anterior_mi",
      questions: [
        {
          question: "What type of myocardial infarction is shown in this ECG?",
          options: ["Anterior Wall MI", "Inferior Wall MI", "Lateral Wall MI", "Posterior Wall MI"],
          correctAnswer: "Anterior Wall MI",
          explanation: "This ECG shows anterior wall MI with ST elevation in leads V1-V6, indicating LAD artery occlusion affecting the anterior wall of the left ventricle.",
          difficulty: "medium"
        },
        {
          question: "Which leads typically show ST elevation in anterior MI?",
          options: ["II, III, aVF", "V1, V2, V3, V4", "I, aVL, V5, V6", "V7, V8, V9"],
          correctAnswer: "V1, V2, V3, V4",
          explanation: "Anterior MI shows ST elevation in precordial leads V1-V4, with extensive anterior MI extending to V5-V6. This indicates LAD occlusion.",
          difficulty: "easy"
        },
        {
          question: "What is the most likely culprit vessel in this MI pattern?",
          options: ["Right Coronary Artery (RCA)", "Left Anterior Descending (LAD)", "Left Circumflex (LCX)", "Posterior Descending Artery (PDA)"],
          correctAnswer: "Left Anterior Descending (LAD)",
          explanation: "ST elevation in anterior leads (V1-V4) is classic for LAD occlusion. The LAD supplies the anterior wall of the left ventricle.",
          difficulty: "medium"
        }
      ]
    },
    {
      pattern: /inferior.*mi|rca|inferior/i,
      category: "inferior_mi",
      questions: [
        {
          question: "What type of myocardial infarction is shown in this ECG?",
          options: ["Anterior Wall MI", "Inferior Wall MI", "Lateral Wall MI", "Right Ventricular MI"],
          correctAnswer: "Inferior Wall MI",
          explanation: "This ECG shows inferior wall MI with ST elevation in leads II, III, and aVF, indicating RCA or LCX occlusion affecting the inferior wall.",
          difficulty: "medium"
        },
        {
          question: "Which leads are diagnostic for inferior MI?",
          options: ["V1, V2, V3", "II, III, aVF", "I, aVL, V5, V6", "V4R, V8, V9"],
          correctAnswer: "II, III, aVF",
          explanation: "Inferior MI shows ST elevation in the inferior leads II, III, and aVF. These leads look at the inferior (bottom) wall of the left ventricle.",
          difficulty: "easy"
        },
        {
          question: "What reciprocal changes would you expect in inferior MI?",
          options: ["ST depression in V1-V3", "ST depression in I and aVL", "ST depression in V4-V6", "No reciprocal changes"],
          correctAnswer: "ST depression in I and aVL",
          explanation: "Inferior MI typically shows reciprocal ST depression in the high lateral leads I and aVL, which are electrically opposite to the inferior leads.",
          difficulty: "hard"
        }
      ]
    },
    {
      pattern: /lateral.*mi|lcx|lateral/i,
      category: "lateral_mi",
      questions: [
        {
          question: "What type of myocardial infarction is shown in this ECG?",
          options: ["Anterior Wall MI", "Inferior Wall MI", "Lateral Wall MI", "Septal MI"],
          correctAnswer: "Lateral Wall MI",
          explanation: "This ECG shows lateral wall MI with ST elevation in leads I, aVL, V5, and V6, indicating LCX occlusion affecting the lateral wall.",
          difficulty: "medium"
        },
        {
          question: "Which artery typically causes lateral MI?",
          options: ["LAD", "RCA", "LCX", "PDA"],
          correctAnswer: "LCX",
          explanation: "Lateral MI is typically caused by left circumflex (LCX) artery occlusion, which supplies the lateral wall of the left ventricle.",
          difficulty: "easy"
        }
      ]
    },
    {
      pattern: /stemi|st.*elevation/i,
      category: "stemi",
      questions: [
        {
          question: "What is the primary characteristic of STEMI on ECG?",
          options: ["ST depression", "ST elevation", "T wave inversion", "Q wave development"],
          correctAnswer: "ST elevation",
          explanation: "STEMI (ST-Elevation Myocardial Infarction) is characterized by ST elevation ≥1mm in two contiguous leads, indicating acute transmural ischemia.",
          difficulty: "easy"
        },
        {
          question: "What is the time-critical goal for STEMI treatment?",
          options: ["Primary PCI within 90 minutes", "Primary PCI within 120 minutes", "Thrombolysis within 60 minutes", "Either PCI within 90 min or thrombolysis within 30 min"],
          correctAnswer: "Either PCI within 90 min or thrombolysis within 30 min",
          explanation: "STEMI requires urgent reperfusion: Primary PCI within 90 minutes (door-to-balloon) OR thrombolysis within 30 minutes (door-to-needle) if PCI unavailable.",
          difficulty: "hard"
        }
      ]
    },
    {
      pattern: /nstemi|non.*st/i,
      category: "nstemi",
      questions: [
        {
          question: "What distinguishes NSTEMI from STEMI on ECG?",
          options: ["Presence of Q waves", "ST elevation", "ST depression or T wave changes", "Normal ECG"],
          correctAnswer: "ST depression or T wave changes",
          explanation: "NSTEMI shows ST depression, T wave inversion, or subtle changes without ST elevation. Diagnosis requires elevated cardiac enzymes.",
          difficulty: "medium"
        }
      ]
    },
    {
      pattern: /arrhythmia|afib|vfib|vtach/i,
      category: "arrhythmia",
      questions: [
        {
          question: "What arrhythmia is shown in this ECG?",
          options: ["Atrial Fibrillation", "Ventricular Tachycardia", "Sinus Tachycardia", "AV Block"],
          correctAnswer: "Atrial Fibrillation",
          explanation: "This shows atrial fibrillation with irregular RR intervals, absent P waves, and fibrillatory waves. Rate control and anticoagulation are key treatments.",
          difficulty: "medium"
        },
        {
          question: "What is the immediate treatment for unstable VT with pulse?",
          options: ["Amiodarone", "Synchronized cardioversion", "Defibrillation", "Adenosine"],
          correctAnswer: "Synchronized cardioversion",
          explanation: "Unstable VT with pulse requires immediate synchronized cardioversion starting at 100J (monophasic) or 50-100J (biphasic).",
          difficulty: "hard"
        }
      ]
    },
    {
      pattern: /block|av.*block|bundle.*branch/i,
      category: "conduction_abnormalities",
      questions: [
        {
          question: "What type of heart block is shown in this ECG?",
          options: ["First-degree AV block", "Second-degree AV block Type I", "Second-degree AV block Type II", "Third-degree (complete) AV block"],
          correctAnswer: "Third-degree (complete) AV block",
          explanation: "Complete AV block shows complete dissociation between P waves and QRS complexes, with independent atrial and ventricular rhythms.",
          difficulty: "hard"
        },
        {
          question: "Which bundle branch block pattern shows rsR' in V1?",
          options: ["Left Bundle Branch Block", "Right Bundle Branch Block", "Bifascicular Block", "Trifascicular Block"],
          correctAnswer: "Right Bundle Branch Block",
          explanation: "RBBB shows rsR' pattern in V1 with QRS ≥120ms. The rsR' represents delayed right ventricular depolarization.",
          difficulty: "medium"
        }
      ]
    }
  ];

  // Generic ECG pattern recognition quizzes
  const genericQuizzes = [
    {
      question: "What is the normal duration of the PR interval?",
      options: ["0.08-0.12 seconds", "0.12-0.20 seconds", "0.20-0.24 seconds", "0.24-0.28 seconds"],
      correctAnswer: "0.12-0.20 seconds",
      explanation: "Normal PR interval is 0.12-0.20 seconds (3-5 small boxes). Values >0.20s indicate first-degree AV block.",
      category: "basic_interpretation",
      difficulty: "easy"
    },
    {
      question: "What is the normal QRS duration?",
      options: ["<0.08 seconds", "<0.12 seconds", "<0.16 seconds", "<0.20 seconds"],
      correctAnswer: "<0.12 seconds",
      explanation: "Normal QRS duration is <0.12 seconds (<3 small boxes). Widened QRS suggests ventricular conduction delay or ventricular origin.",
      category: "basic_interpretation",
      difficulty: "easy"
    },
    {
      question: "What does the QT interval represent?",
      options: ["Atrial depolarization", "Ventricular depolarization and repolarization", "AV conduction time", "Sinus node recovery"],
      correctAnswer: "Ventricular depolarization and repolarization",
      explanation: "QT interval represents total ventricular electrical activity from QRS onset to T wave end. Prolonged QT increases torsades risk.",
      category: "basic_interpretation",
      difficulty: "medium"
    }
  ];

  // Match Firebase images to appropriate quiz categories
  firebaseImages.forEach((image) => {
    const filename = image.name.toLowerCase();
    
    // Try to match with MI patterns
    const matchedCategory = miQuizzes.find(cat => cat.pattern.test(filename));
    
    if (matchedCategory && matchedCategory.questions.length > 0) {
      // Create quiz from matched category
      const questionIndex = quizId % matchedCategory.questions.length;
      const questionTemplate = matchedCategory.questions[questionIndex];
      
      quizzes.push({
        id: `ecg_quiz_${String(quizId).padStart(3, '0')}`,
        question: questionTemplate.question,
        imageUrl: image.url,
        options: questionTemplate.options,
        correctAnswer: questionTemplate.correctAnswer,
        explanation: questionTemplate.explanation,
        category: matchedCategory.category,
        difficulty: questionTemplate.difficulty,
        tags: [matchedCategory.category, "ecg", "cardiology"],
        medicalContext: {
          mechanism: "ECG pattern recognition for clinical diagnosis",
          clinical_significance: "Critical for patient management and treatment decisions",
          management: "Depends on specific findings and clinical context"
        }
      });
    } else {
      // Create generic ECG interpretation quiz
      const questionIndex = quizId % genericQuizzes.length;
      const questionTemplate = genericQuizzes[questionIndex];
      
      quizzes.push({
        id: `ecg_quiz_${String(quizId).padStart(3, '0')}`,
        question: questionTemplate.question,
        imageUrl: image.url,
        options: questionTemplate.options,
        correctAnswer: questionTemplate.correctAnswer,
        explanation: questionTemplate.explanation,
        category: questionTemplate.category || "general_ecg",
        difficulty: questionTemplate.difficulty,
        tags: ["ecg", "cardiology", "interpretation"],
        medicalContext: {
          mechanism: "Fundamental ECG interpretation principles",
          clinical_significance: "Essential knowledge for ECG analysis",
          management: "Foundation for clinical decision making"
        }
      });
    }
    
    quizId++;
  });

  return quizzes;
};

async function generateComprehensiveECGQuizzes() {
  console.log('🔍 Analyzing Firebase Storage for ECG images...');
  
  try {
    // Get all images from lesson-images folder
    const lessonImagesRef = ref(storage, 'lesson-images');
    const lessonImagesList = await listAll(lessonImagesRef);
    
    const firebaseImages = [];
    
    // Process lesson images
    for (const item of lessonImagesList.items) {
      if (item.name.match(/\.(jpg|jpeg|png|gif)$/i)) {
        const url = await getDownloadURL(item);
        firebaseImages.push({
          name: item.name,
          url: url,
          folder: 'lesson-images'
        });
      }
    }

    console.log(`📸 Found ${firebaseImages.length} images in Firebase Storage`);

    // Create comprehensive quizzes
    const quizzes = createComprehensiveQuizzes(firebaseImages);
    console.log(`📝 Generated ${quizzes.length} comprehensive ECG quizzes`);

    // Clear existing quizzes first
    console.log('🗑️ Clearing existing quiz documents...');
    const existingQuizzes = await getDocs(collection(db, 'ecg-quizzes'));
    for (const doc of existingQuizzes.docs) {
      await deleteDoc(doc.ref);
    }

    // Upload new quizzes to Firebase
    console.log('📤 Uploading new comprehensive quizzes to Firestore...');
    for (const quiz of quizzes) {
      await addDoc(collection(db, 'ecg-quizzes'), quiz);
    }

    console.log('✅ Comprehensive ECG quiz generation completed successfully!');
    console.log(`📊 Summary: ${quizzes.length} quizzes created with proper medical content`);
    
    // Show sample quiz
    console.log('\n📋 Sample Quiz:');
    console.log(JSON.stringify(quizzes[0], null, 2));

  } catch (error) {
    console.error('❌ Error generating comprehensive quizzes:', error);
  }
}

generateComprehensiveECGQuizzes();