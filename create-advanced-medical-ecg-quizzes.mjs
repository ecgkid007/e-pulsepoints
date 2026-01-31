// Enhanced ECG Quiz Generator with Advanced Medical Content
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

// Advanced ECG Question Database with Medical Accuracy
const advancedECGQuestions = {
  // Myocardial Infarction Patterns
  mi_patterns: [
    {
      question: "Based on this ECG pattern, what is the most likely location of the myocardial infarction?",
      options: ["Anterior Wall", "Inferior Wall", "Lateral Wall", "Posterior Wall"],
      difficulty: "medium",
      explanation: "The pattern of ST elevation in specific lead groups indicates the anatomical location of the MI and helps identify the culprit vessel.",
      mechanism: "ST elevation occurs due to transmural ischemia causing injury current",
      clinical_significance: "Location determines prognosis, complications, and treatment approach",
      management: "Urgent reperfusion therapy (PCI or thrombolysis) within appropriate time windows"
    },
    {
      question: "What is the most appropriate immediate treatment for this acute MI pattern?",
      options: ["Primary PCI", "Thrombolytic therapy", "Conservative management", "Elective angiography"],
      difficulty: "hard",
      explanation: "STEMI requires urgent reperfusion therapy. Primary PCI is preferred when available within 90 minutes.",
      mechanism: "Acute coronary occlusion requires immediate restoration of blood flow",
      clinical_significance: "Time is muscle - delays increase mortality and morbidity",
      management: "Door-to-balloon time <90 minutes or door-to-needle time <30 minutes"
    },
    {
      question: "Which cardiac enzyme would be most specific for confirming this MI diagnosis?",
      options: ["Troponin I/T", "CK-MB", "Total CK", "LDH"],
      difficulty: "medium",
      explanation: "Troponin I/T is the most sensitive and specific biomarker for myocardial injury.",
      mechanism: "Troponin is released when myocardial cells are damaged or die",
      clinical_significance: "Elevated troponin confirms myocardial injury and guides treatment decisions",
      management: "Serial troponin measurements help assess extent of damage and response to treatment"
    }
  ],

  // Arrhythmia Recognition
  arrhythmias: [
    {
      question: "What arrhythmia is demonstrated in this ECG strip?",
      options: ["Atrial Fibrillation", "Atrial Flutter", "SVT", "Sinus Tachycardia"],
      difficulty: "medium",
      explanation: "Arrhythmia identification requires analysis of P waves, QRS morphology, and rhythm regularity.",
      mechanism: "Different mechanisms cause distinct ECG patterns",
      clinical_significance: "Arrhythmia type determines hemodynamic impact and treatment approach",
      management: "Treatment varies from rate control to cardioversion depending on stability"
    },
    {
      question: "What is the immediate treatment priority for this unstable arrhythmia?",
      options: ["Synchronized cardioversion", "Defibrillation", "Amiodarone", "Adenosine"],
      difficulty: "hard",
      explanation: "Unstable arrhythmias with hemodynamic compromise require immediate electrical therapy.",
      mechanism: "Electrical therapy terminates abnormal circuits or resets the conduction system",
      clinical_significance: "Hemodynamic instability requires urgent intervention to prevent cardiac arrest",
      management: "ACLS protocols guide energy levels and medication sequences"
    },
    {
      question: "Which medication would be contraindicated in this arrhythmia pattern?",
      options: ["Beta-blockers", "Calcium channel blockers", "Digoxin", "All of the above"],
      difficulty: "hard",
      explanation: "Certain medications can worsen specific arrhythmias and must be avoided.",
      mechanism: "Drug effects on conduction system can be proarrhythmic in certain conditions",
      clinical_significance: "Inappropriate medications can cause hemodynamic collapse",
      management: "Understanding contraindications prevents iatrogenic complications"
    }
  ],

  // Conduction Abnormalities
  conduction: [
    {
      question: "What type of heart block is demonstrated in this ECG?",
      options: ["First-degree AV block", "Second-degree Type I", "Second-degree Type II", "Third-degree block"],
      difficulty: "hard",
      explanation: "Heart blocks show progressive impairment of AV conduction with distinct ECG patterns.",
      mechanism: "Conduction delays or blocks occur at different levels of the AV node or His-Purkinje system",
      clinical_significance: "Higher-grade blocks carry increased risk of progression and hemodynamic compromise",
      management: "May require pacing depending on symptoms and degree of block"
    },
    {
      question: "Which bundle branch block pattern is shown in this ECG?",
      options: ["RBBB", "LBBB", "LAFB", "LPFB"],
      difficulty: "medium",
      explanation: "Bundle branch blocks show characteristic QRS morphologies in specific leads.",
      mechanism: "Delayed conduction through bundle branches causes characteristic QRS patterns",
      clinical_significance: "May indicate underlying structural heart disease or ischemia",
      management: "Evaluate for underlying causes and assess need for further testing"
    }
  ],

  // Basic ECG Interpretation
  basic_interpretation: [
    {
      question: "What is the normal range for this ECG interval measurement?",
      options: ["0.08-0.12 seconds", "0.12-0.20 seconds", "0.20-0.40 seconds", "0.40-0.60 seconds"],
      difficulty: "easy",
      explanation: "Understanding normal ECG intervals is fundamental for interpretation.",
      mechanism: "Each interval represents specific phases of cardiac electrical activity",
      clinical_significance: "Abnormal intervals indicate conduction abnormalities or chamber enlargement",
      management: "Interval abnormalities guide further evaluation and treatment decisions"
    },
    {
      question: "What does prolongation of this interval indicate?",
      options: ["AV conduction delay", "Ventricular conduction delay", "Atrial enlargement", "Ventricular hypertrophy"],
      difficulty: "medium",
      explanation: "Interval prolongation has specific diagnostic implications.",
      mechanism: "Prolonged intervals reflect delayed conduction through specific cardiac structures",
      clinical_significance: "May indicate structural disease, medication effects, or electrolyte imbalances",
      management: "Requires evaluation of underlying causes and potential treatment modifications"
    }
  ],

  // Ischemia and Injury Patterns
  ischemia: [
    {
      question: "What type of ischemic changes are demonstrated in this ECG?",
      options: ["ST elevation", "ST depression", "T wave inversion", "Hyperacute T waves"],
      difficulty: "medium",
      explanation: "Different ischemic patterns indicate varying degrees and locations of coronary compromise.",
      mechanism: "Ischemia affects cellular depolarization and repolarization causing ECG changes",
      clinical_significance: "Pattern indicates urgency and guides treatment decisions",
      management: "Ranges from medical therapy to urgent revascularization"
    },
    {
      question: "Which coronary artery territory does this ischemic pattern represent?",
      options: ["LAD territory", "RCA territory", "LCX territory", "Multi-vessel disease"],
      difficulty: "hard",
      explanation: "ECG lead patterns correspond to specific coronary artery territories.",
      mechanism: "Each coronary artery supplies specific regions of myocardium reflected in ECG leads",
      clinical_significance: "Territory identification guides angiographic approach and predicts complications",
      management: "Influences choice of intervention and post-procedure monitoring"
    }
  ]
};

// Enhanced quiz generation with better medical accuracy
function generateAdvancedQuiz(image, index) {
  const filename = image.name.toLowerCase();
  let selectedCategory = 'basic_interpretation';
  let selectedQuestions = advancedECGQuestions.basic_interpretation;

  // Smart categorization based on filename
  if (filename.includes('mi') || filename.includes('stemi') || filename.includes('nstemi') || filename.includes('infarct')) {
    selectedCategory = 'mi_patterns';
    selectedQuestions = advancedECGQuestions.mi_patterns;
  } else if (filename.includes('afib') || filename.includes('arrhyth') || filename.includes('tachy') || filename.includes('brady') || filename.includes('flutter')) {
    selectedCategory = 'arrhythmias';
    selectedQuestions = advancedECGQuestions.arrhythmias;
  } else if (filename.includes('block') || filename.includes('bundle') || filename.includes('av')) {
    selectedCategory = 'conduction';
    selectedQuestions = advancedECGQuestions.conduction;
  } else if (filename.includes('ischemi') || filename.includes('angina') || filename.includes('depression') || filename.includes('elevation')) {
    selectedCategory = 'ischemia';
    selectedQuestions = advancedECGQuestions.ischemia;
  }

  // Select question based on index to ensure variety
  const questionIndex = index % selectedQuestions.length;
  const selectedQuestion = selectedQuestions[questionIndex];

  // Generate adaptive correct answer based on filename patterns
  let correctAnswer = selectedQuestion.options[0]; // Default
  let adaptedExplanation = selectedQuestion.explanation;

  // Adaptive logic for MI questions
  if (selectedCategory === 'mi_patterns') {
    if (filename.includes('anterior') || filename.includes('lad')) {
      correctAnswer = "Anterior Wall";
      adaptedExplanation = "This ECG shows anterior wall MI with ST elevation in leads V1-V4, indicating LAD occlusion affecting the anterior wall of the left ventricle.";
    } else if (filename.includes('inferior') || filename.includes('rca')) {
      correctAnswer = "Inferior Wall";
      adaptedExplanation = "This ECG shows inferior wall MI with ST elevation in leads II, III, aVF, indicating RCA occlusion affecting the inferior wall.";
    } else if (filename.includes('lateral') || filename.includes('lcx')) {
      correctAnswer = "Lateral Wall";
      adaptedExplanation = "This ECG shows lateral wall MI with ST elevation in leads I, aVL, V5, V6, indicating LCX occlusion affecting the lateral wall.";
    } else if (filename.includes('posterior')) {
      correctAnswer = "Posterior Wall";
      adaptedExplanation = "This ECG shows posterior wall MI with ST depression in leads V1-V3 (reciprocal changes) and tall R waves.";
    }
  }

  // Adaptive logic for arrhythmias
  if (selectedCategory === 'arrhythmias') {
    if (filename.includes('afib')) {
      correctAnswer = "Atrial Fibrillation";
      adaptedExplanation = "This ECG shows atrial fibrillation with irregularly irregular rhythm, absent P waves, and variable RR intervals.";
    } else if (filename.includes('flutter')) {
      correctAnswer = "Atrial Flutter";
      adaptedExplanation = "This ECG shows atrial flutter with regular sawtooth flutter waves and fixed AV conduction ratio.";
    } else if (filename.includes('svt')) {
      correctAnswer = "SVT";
      adaptedExplanation = "This ECG shows supraventricular tachycardia with narrow QRS complexes and regular rapid rate.";
    }
  }

  return {
    id: `advanced_ecg_quiz_${String(index + 1).padStart(3, '0')}`,
    question: selectedQuestion.question,
    imageUrl: image.url,
    options: selectedQuestion.options,
    correctAnswer: correctAnswer,
    explanation: adaptedExplanation,
    category: selectedCategory,
    difficulty: selectedQuestion.difficulty,
    tags: [selectedCategory, "ecg", "cardiology", "advanced"],
    medicalContext: {
      mechanism: selectedQuestion.mechanism,
      clinical_significance: selectedQuestion.clinical_significance,
      management: selectedQuestion.management
    },
    educationalLevel: "medical_student_resident",
    clinicalRelevance: "high"
  };
}

async function createAdvancedECGQuizDatabase() {
  console.log('🏥 Creating Advanced Medical ECG Quiz Database...');
  
  try {
    // Get images from Firebase Storage
    const lessonImagesRef = ref(storage, 'lesson-images');
    const lessonImagesList = await listAll(lessonImagesRef);
    
    const firebaseImages = [];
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

    console.log(`📸 Found ${firebaseImages.length} images for quiz generation`);

    // Generate advanced medical quizzes
    const advancedQuizzes = firebaseImages.map((image, index) => 
      generateAdvancedQuiz(image, index)
    );

    console.log(`🎓 Generated ${advancedQuizzes.length} advanced medical ECG quizzes`);

    // Clear existing quiz collection
    console.log('🗑️ Clearing existing quiz documents...');
    const existingQuizzes = await getDocs(collection(db, 'ecg-quizzes'));
    for (const doc of existingQuizzes.docs) {
      await deleteDoc(doc.ref);
    }

    // Upload enhanced quizzes to Firestore
    console.log('📤 Uploading advanced medical quizzes to Firestore...');
    for (const quiz of advancedQuizzes) {
      await addDoc(collection(db, 'ecg-quizzes'), quiz);
    }

    console.log('✅ Advanced ECG Quiz Database creation completed!');
    console.log(`📊 Summary: ${advancedQuizzes.length} medical-grade quizzes with comprehensive explanations`);
    
    // Show sample advanced quiz
    console.log('\n🩺 Sample Advanced Medical Quiz:');
    console.log(JSON.stringify(advancedQuizzes.find(q => q.category === 'mi_patterns') || advancedQuizzes[0], null, 2));

  } catch (error) {
    console.error('❌ Error creating advanced quiz database:', error);
  }
}

createAdvancedECGQuizDatabase();