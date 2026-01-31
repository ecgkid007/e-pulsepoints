// Premium ECG Quiz Generator for Flash and Boost Modes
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

// Premium Quiz Question Templates
const premiumQuizTemplates = {
  // Flash Mode Questions - Quick Recognition
  flash: {
    mi_patterns: [
      {
        question: "Identify the MI location:",
        options: ["Anterior", "Inferior", "Lateral", "Posterior"],
        difficulty: "medium",
        timeLimit: 5,
        explanation: "Quick pattern recognition is essential in emergency settings.",
        flashType: "pattern_recognition"
      },
      {
        question: "Which artery is most likely occluded?",
        options: ["LAD", "RCA", "LCX", "Diagonal"],
        difficulty: "hard",
        timeLimit: 5,
        explanation: "Rapid vessel identification guides immediate intervention.",
        flashType: "vessel_identification"
      },
      {
        question: "What is the urgency level?",
        options: ["Emergent STEMI", "Urgent NSTEMI", "Stable", "Unclear"],
        difficulty: "medium",
        timeLimit: 4,
        explanation: "Triage decisions must be made within seconds.",
        flashType: "urgency_assessment"
      }
    ],
    arrhythmias: [
      {
        question: "Identify the rhythm:",
        options: ["AFib", "AFlutter", "SVT", "VTach"],
        difficulty: "medium",
        timeLimit: 4,
        explanation: "Rapid rhythm identification is critical for treatment decisions.",
        flashType: "rhythm_recognition"
      },
      {
        question: "Is this rhythm stable?",
        options: ["Stable", "Unstable", "Cannot determine", "Needs vitals"],
        difficulty: "hard",
        timeLimit: 3,
        explanation: "Stability assessment determines immediate intervention needs.",
        flashType: "stability_assessment"
      }
    ],
    conduction: [
      {
        question: "Identify the block type:",
        options: ["1st degree", "2nd degree Type I", "2nd degree Type II", "3rd degree"],
        difficulty: "hard",
        timeLimit: 6,
        explanation: "Block identification determines pacing requirements.",
        flashType: "block_identification"
      }
    ],
    basic: [
      {
        question: "Rate assessment:",
        options: ["Brady <60", "Normal 60-100", "Tachy >100", "Cannot assess"],
        difficulty: "easy",
        timeLimit: 3,
        explanation: "Quick rate assessment is fundamental.",
        flashType: "rate_assessment"
      },
      {
        question: "QRS width:",
        options: ["Narrow <120ms", "Wide >120ms", "Cannot determine", "Variable"],
        difficulty: "easy",
        timeLimit: 3,
        explanation: "QRS width determines conduction pathway.",
        flashType: "qrs_assessment"
      }
    ]
  },

  // Boost Mode Questions - Deep Analysis
  boost: {
    mi_patterns: [
      {
        question: "Analyze this STEMI pattern: Which leads show ST elevation and what does this indicate about the culprit vessel and expected complications?",
        options: [
          "V1-V4: LAD occlusion, risk of cardiogenic shock",
          "II,III,aVF: RCA occlusion, risk of bradycardia/blocks",
          "I,aVL,V5-V6: LCX occlusion, risk of mitral regurgitation",
          "V1-V3: Posterior MI, risk of papillary muscle rupture"
        ],
        difficulty: "hard",
        timeLimit: 15,
        explanation: "Comprehensive analysis includes anatomical correlation, vessel identification, and complication prediction.",
        boostType: "comprehensive_analysis"
      },
      {
        question: "Given this MI pattern, what is the optimal reperfusion strategy considering time constraints and expected outcomes?",
        options: [
          "Primary PCI within 90 minutes - best outcome",
          "Thrombolysis within 30 minutes - acceptable if PCI unavailable",
          "Medical management - contraindications present",
          "Rescue PCI after failed thrombolysis"
        ],
        difficulty: "hard",
        timeLimit: 12,
        explanation: "Treatment decisions require integration of clinical factors, timing, and resource availability.",
        boostType: "treatment_strategy"
      },
      {
        question: "Assess this ECG for signs of reperfusion after intervention. What findings suggest successful reperfusion?",
        options: [
          "ST resolution >50% + reperfusion arrhythmias",
          "Persistent ST elevation + chest pain",
          "New Q wave development only",
          "T wave inversion without ST changes"
        ],
        difficulty: "hard",
        timeLimit: 10,
        explanation: "Reperfusion assessment guides post-intervention management and prognosis.",
        boostType: "reperfusion_assessment"
      }
    ],
    arrhythmias: [
      {
        question: "Analyze this arrhythmia considering hemodynamic stability, underlying pathophysiology, and appropriate management sequence:",
        options: [
          "Stable SVT: Vagal maneuvers → Adenosine → Rate control",
          "Unstable VT: Immediate cardioversion → Amiodarone → EP consult",
          "Atrial flutter: Rate control → Anticoagulation → Cardioversion",
          "Polymorphic VT: Magnesium → Correct QT → Avoid antiarrhythmics"
        ],
        difficulty: "hard",
        timeLimit: 15,
        explanation: "Complex arrhythmia management requires systematic approach considering multiple factors.",
        boostType: "arrhythmia_management"
      },
      {
        question: "What is the underlying mechanism of this arrhythmia and how does it guide long-term management?",
        options: [
          "Reentrant circuit: Ablation candidate",
          "Automatic focus: Suppress with antiarrhythmics",
          "Triggered activity: Avoid precipitants",
          "Fibrillatory conduction: Rate control priority"
        ],
        difficulty: "hard",
        timeLimit: 12,
        explanation: "Understanding mechanisms guides both acute and chronic management strategies.",
        boostType: "mechanism_analysis"
      }
    ],
    conduction: [
      {
        question: "Evaluate this conduction abnormality: What is the level of block, risk of progression, and indication for permanent pacing?",
        options: [
          "AV nodal block: Low progression risk, observe",
          "His-Purkinje block: High progression risk, pace",
          "Bundle branch block: Moderate risk, monitor",
          "Intraventricular block: Variable risk, case-dependent"
        ],
        difficulty: "hard",
        timeLimit: 15,
        explanation: "Conduction system evaluation determines immediate and long-term management needs.",
        boostType: "conduction_evaluation"
      }
    ],
    advanced: [
      {
        question: "Integrate this ECG with clinical scenario: 65yo with chest pain, diabetes, prior MI. What is the diagnostic and therapeutic approach?",
        options: [
          "High-risk NSTEMI: Early invasive strategy within 24h",
          "Unstable angina: Medical optimization then stress test",
          "STEMI equivalent: Immediate cath lab activation",
          "Atypical chest pain: Outpatient evaluation appropriate"
        ],
        difficulty: "hard",
        timeLimit: 20,
        explanation: "Clinical integration requires synthesizing ECG findings with patient factors and risk stratification.",
        boostType: "clinical_integration"
      }
    ]
  }
};

// Generate quiz based on image and mode
function generatePremiumQuiz(image, mode, index) {
  const filename = image.name.toLowerCase();
  const templates = premiumQuizTemplates[mode];
  
  // Determine category from filename
  let category = 'basic';
  let categoryTemplates = templates.basic || [];
  
  if (filename.includes('mi') || filename.includes('stemi') || filename.includes('infarct')) {
    category = 'mi_patterns';
    categoryTemplates = templates.mi_patterns || [];
  } else if (filename.includes('arrhyth') || filename.includes('afib') || filename.includes('tachy') || filename.includes('flutter')) {
    category = 'arrhythmias';
    categoryTemplates = templates.arrhythmias || [];
  } else if (filename.includes('block') || filename.includes('bundle') || filename.includes('av')) {
    category = 'conduction';
    categoryTemplates = templates.conduction || [];
  } else if (mode === 'boost') {
    category = 'advanced';
    categoryTemplates = templates.advanced || [];
  }

  // Select template based on index
  const templateIndex = index % categoryTemplates.length;
  const template = categoryTemplates[templateIndex] || templates.basic[0];

  // Adaptive correct answer based on filename
  let correctAnswer = template.options[0];
  let adaptedExplanation = template.explanation;

  // Smart answer adaptation for MI patterns
  if (category === 'mi_patterns') {
    if (filename.includes('anterior') || filename.includes('lad')) {
      if (mode === 'flash') {
        correctAnswer = filename.includes('lad') ? "LAD" : "Anterior";
      } else {
        correctAnswer = "V1-V4: LAD occlusion, risk of cardiogenic shock";
      }
      adaptedExplanation = "Anterior MI pattern with LAD territory involvement.";
    } else if (filename.includes('inferior') || filename.includes('rca')) {
      if (mode === 'flash') {
        correctAnswer = filename.includes('rca') ? "RCA" : "Inferior";
      } else {
        correctAnswer = "II,III,aVF: RCA occlusion, risk of bradycardia/blocks";
      }
      adaptedExplanation = "Inferior MI pattern with RCA territory involvement.";
    }
  }

  // Smart answer adaptation for arrhythmias
  if (category === 'arrhythmias') {
    if (filename.includes('afib')) {
      correctAnswer = mode === 'flash' ? "AFib" : "Atrial flutter: Rate control → Anticoagulation → Cardioversion";
      adaptedExplanation = "Atrial fibrillation with irregular rhythm pattern.";
    } else if (filename.includes('vtach')) {
      correctAnswer = mode === 'flash' ? "VTach" : "Unstable VT: Immediate cardioversion → Amiodarone → EP consult";
      adaptedExplanation = "Ventricular tachycardia requiring immediate assessment.";
    }
  }

  return {
    id: `${mode}_ecg_quiz_${String(index + 1).padStart(3, '0')}`,
    question: template.question,
    imageUrl: image.url,
    options: template.options,
    correctAnswer: correctAnswer,
    explanation: adaptedExplanation,
    category: category,
    difficulty: template.difficulty,
    mode: mode,
    timeLimit: template.timeLimit,
    tags: [mode, category, "premium", "ecg"],
    medicalContext: {
      mechanism: mode === 'flash' ? "Rapid pattern recognition" : "Comprehensive analysis and integration",
      clinical_significance: mode === 'flash' ? "Emergency decision making" : "Advanced clinical reasoning",
      management: mode === 'flash' ? "Immediate action required" : "Systematic approach with multiple considerations"
    },
    premiumFeatures: {
      flashType: template.flashType || null,
      boostType: template.boostType || null,
      timeLimit: template.timeLimit,
      mode: mode
    }
  };
}

async function createPremiumECGQuizzes() {
  console.log('🏆 Creating Premium ECG Quizzes for Flash and Boost Modes...');
  
  try {
    // Get images from main ecg-images folder (best ECG images - 243 files)
    console.log('📸 Fetching images from main ecg-images folder (best ECG images)...');
    const mainECGRef = ref(storage, 'ecg-images');
    const mainECGList = await listAll(mainECGRef);
    
    const bestECGImages = [];
    for (const item of mainECGList.items) {
      if (item.name.match(/\.(jpg|jpeg|png|gif)$/i)) {
        const url = await getDownloadURL(item);
        bestECGImages.push({
          name: item.name,
          url: url,
          folder: 'ecg-images'
        });
      }
    }

    // Get images from ecg-images/mi-database folder (specialized MI images)
    console.log('🫀 Fetching images from ecg-images/mi-database folder...');
    const miDBRef = ref(storage, 'ecg-images/mi-database');
    const miDBList = await listAll(miDBRef);
    
    const miDBImages = [];
    for (const item of miDBList.items) {
      if (item.name.match(/\.(jpg|jpeg|png|gif)$/i)) {
        const url = await getDownloadURL(item);
        miDBImages.push({
          name: item.name,
          url: url,
          folder: 'mi-database'
        });
      }
    }

    console.log(`📊 Found ${bestECGImages.length} images in main ecg-images folder (best ECG images)`);
    console.log(`📊 Found ${miDBImages.length} images in mi-database folder`);

    // Create 50 Flash Mode quizzes (from best ECG images in main ecg-images folder)
    const flashQuizzes = [];
    const bestECGForFlash = bestECGImages.slice(0, 50); // Take first 50 from main folder
    
    bestECGForFlash.forEach((image, index) => {
      flashQuizzes.push(generatePremiumQuiz(image, 'flash', index));
    });

    // Create 50 Boost Mode quizzes (from MI database folder - cycle if needed)
    const boostQuizzes = [];
    
    for (let i = 0; i < 50; i++) {
      const imageIndex = i % miDBImages.length; // Cycle through MI images
      const image = miDBImages[imageIndex];
      boostQuizzes.push(generatePremiumQuiz(image, 'boost', i));
    }

    const allPremiumQuizzes = [...flashQuizzes, ...boostQuizzes];

    console.log(`⚡ Generated ${flashQuizzes.length} Flash Mode quizzes`);
    console.log(`🚀 Generated ${boostQuizzes.length} Boost Mode quizzes`);
    console.log(`🏆 Total Premium Quizzes: ${allPremiumQuizzes.length}`);

    // Clear existing quiz collection
    console.log('🗑️ Clearing existing quiz documents...');
    const existingQuizzes = await getDocs(collection(db, 'ecg-quizzes'));
    for (const doc of existingQuizzes.docs) {
      await deleteDoc(doc.ref);
    }

    // Upload premium quizzes to Firestore
    console.log('📤 Uploading premium quizzes to Firestore...');
    for (const quiz of allPremiumQuizzes) {
      await addDoc(collection(db, 'ecg-quizzes'), quiz);
    }

    console.log('✅ Premium ECG Quiz creation completed!');
    console.log(`📋 Summary:`);
    console.log(`   ⚡ Flash Mode: ${flashQuizzes.length} quizzes (quick recognition)`);
    console.log(`   🚀 Boost Mode: ${boostQuizzes.length} quizzes (deep analysis)`);
    console.log(`   🏆 Total: ${allPremiumQuizzes.length} premium quizzes`);
    
    // Show sample quizzes
    console.log('\n⚡ Sample Flash Mode Quiz:');
    console.log(JSON.stringify(flashQuizzes[0], null, 2));
    
    console.log('\n🚀 Sample Boost Mode Quiz:');
    console.log(JSON.stringify(boostQuizzes[0], null, 2));

  } catch (error) {
    console.error('❌ Error creating premium quizzes:', error);
  }
}

createPremiumECGQuizzes();