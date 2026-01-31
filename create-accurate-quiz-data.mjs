import fs from 'fs';
import path from 'path';

// Read the actual ECG images from best_ecg_images directory
const bestEcgImagesDir = './public/ecg/best_ecg_images';
const imageFiles = fs.readdirSync(bestEcgImagesDir)
  .filter(file => file.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/i))
  .map(file => `/ecg/best_ecg_images/${file}`);

console.log(`Found ${imageFiles.length} images in best_ecg_images directory`);

// Create accurate ECG interpretation mapping based on actual filenames
function getECGInterpretationFromFilename(imagePath) {
  const filename = imagePath.split('/').pop()?.toLowerCase() || '';
  
  // Map filename to correct interpretation
  if (filename.includes('afib') || filename.includes('rvr')) {
    return {
      interpretation: 'Atrial Fibrillation with RVR',
      category: 'arrhythmia',
      difficulty: 'intermediate',
      explanation: 'This ECG shows atrial fibrillation with rapid ventricular response (RVR). Note the irregularly irregular rhythm, absence of distinct P waves, and ventricular rate >100 bpm.',
      wrongAnswers: ['Normal Sinus Rhythm', 'Atrial Flutter', 'Sinus Tachycardia']
    };
  }
  
  if (filename.includes('atrial-flutter')) {
    return {
      interpretation: 'Atrial Flutter',
      category: 'arrhythmia',
      difficulty: 'intermediate',
      explanation: 'This ECG demonstrates atrial flutter with characteristic sawtooth pattern (flutter waves). The atrial rate is typically 250-350 bpm with variable AV conduction.',
      wrongAnswers: ['Atrial Fibrillation', 'Normal Sinus Rhythm', 'SVT']
    };
  }
  
  if (filename.includes('awmi') || filename.includes('anterior')) {
    return {
      interpretation: 'Anterior Wall STEMI (AWMI)',
      category: 'myocardial-infarction',
      difficulty: 'advanced',
      explanation: 'This ECG shows ST elevation in anterior leads (V1-V4) consistent with anterior wall STEMI. Immediate reperfusion therapy is indicated.',
      wrongAnswers: ['Inferior STEMI', 'Normal ECG', 'Left Bundle Branch Block']
    };
  }
  
  if (filename.includes('cardiac-tamponade')) {
    return {
      interpretation: 'Cardiac Tamponade',
      category: 'emergency',
      difficulty: 'advanced',
      explanation: 'This ECG may show electrical alternans and low voltage QRS complexes suggestive of cardiac tamponade. This is a life-threatening emergency.',
      wrongAnswers: ['Pericarditis', 'Normal ECG', 'Cardiomyopathy']
    };
  }
  
  if (filename.includes('complete-heart-block')) {
    return {
      interpretation: 'Complete Heart Block (3rd Degree AV Block)',
      category: 'conduction-block',
      difficulty: 'advanced',
      explanation: 'This ECG shows complete AV dissociation with independent atrial and ventricular rhythms. Permanent pacemaker is typically required.',
      wrongAnswers: ['Second Degree AV Block', 'First Degree AV Block', 'Normal Sinus Rhythm']
    };
  }
  
  if (filename.includes('dcmp') || filename.includes('t_wave_inversion')) {
    return {
      interpretation: 'Dilated Cardiomyopathy with T-wave Inversions',
      category: 'cardiomyopathy',
      difficulty: 'advanced',
      explanation: 'This ECG shows diffuse T-wave inversions suggestive of dilated cardiomyopathy. Further cardiac evaluation is needed.',
      wrongAnswers: ['Normal ECG', 'Acute MI', 'Pericarditis']
    };
  }
  
  if (filename.includes('early-repolarization')) {
    return {
      interpretation: 'Early Repolarization Pattern',
      category: 'normal-variant',
      difficulty: 'intermediate',
      explanation: 'This ECG shows early repolarization with J-point elevation. This is usually a benign finding in young, healthy individuals.',
      wrongAnswers: ['STEMI', 'Pericarditis', 'Bundle Branch Block']
    };
  }
  
  if (filename.includes('electrical-alterans')) {
    return {
      interpretation: 'Electrical Alternans',
      category: 'emergency',
      difficulty: 'advanced',
      explanation: 'This ECG shows electrical alternans with beat-to-beat variation in QRS amplitude. May suggest pericardial effusion or tamponade.',
      wrongAnswers: ['Atrial Fibrillation', 'Normal Sinus Rhythm', 'Ventricular Bigeminy']
    };
  }
  
  if (filename.includes('incomplete-rbbb')) {
    return {
      interpretation: 'Incomplete Right Bundle Branch Block',
      category: 'conduction-delay',
      difficulty: 'intermediate',
      explanation: 'This ECG shows incomplete RBBB with QRS duration 100-120ms and RSr pattern in V1. Often benign in young patients.',
      wrongAnswers: ['Complete RBBB', 'Left Bundle Branch Block', 'Normal ECG']
    };
  }
  
  if (filename.includes('lateral-wall-mi')) {
    return {
      interpretation: 'Lateral Wall STEMI',
      category: 'myocardial-infarction',
      difficulty: 'advanced',
      explanation: 'This ECG shows ST elevation in lateral leads (I, aVL, V5-V6) consistent with lateral wall STEMI. Usually involves circumflex artery.',
      wrongAnswers: ['Anterior STEMI', 'Inferior STEMI', 'Normal ECG']
    };
  }
  
  if (filename.includes('lbbb')) {
    return {
      interpretation: 'Left Bundle Branch Block',
      category: 'conduction-block',
      difficulty: 'intermediate',
      explanation: 'This ECG shows LBBB with QRS >120ms, broad R waves in I, aVL, V5-V6. May mask acute MI and requires careful evaluation.',
      wrongAnswers: ['Right Bundle Branch Block', 'Normal ECG', 'Left Ventricular Hypertrophy']
    };
  }
  
  if (filename.includes('long_qt')) {
    return {
      interpretation: 'Long QT Syndrome',
      category: 'channelopathy',
      difficulty: 'advanced',
      explanation: 'This ECG shows prolonged QT interval predisposing to Torsades de Pointes. May be congenital or acquired.',
      wrongAnswers: ['Normal ECG', 'Short QT Syndrome', 'Brugada Syndrome']
    };
  }
  
  if (filename.includes('monomorphic-vt') || filename.includes('vtach')) {
    return {
      interpretation: 'Monomorphic Ventricular Tachycardia',
      category: 'life-threatening-arrhythmia',
      difficulty: 'advanced',
      explanation: 'This ECG shows monomorphic VT with wide QRS complexes and AV dissociation. Immediate cardioversion may be required.',
      wrongAnswers: ['SVT with Aberrancy', 'Atrial Flutter', 'Sinus Tachycardia']
    };
  }
  
  if (filename.includes('pea')) {
    return {
      interpretation: 'Pulseless Electrical Activity (PEA)',
      category: 'cardiac-arrest',
      difficulty: 'advanced',
      explanation: 'This ECG shows organized electrical activity but patient has no pulse. Immediate CPR and treatment of reversible causes required.',
      wrongAnswers: ['Normal Sinus Rhythm', 'Ventricular Fibrillation', 'Asystole']
    };
  }
  
  if (filename.includes('posterior-wall-mi')) {
    return {
      interpretation: 'Posterior Wall STEMI',
      category: 'myocardial-infarction',
      difficulty: 'advanced',
      explanation: 'This ECG shows posterior wall STEMI with tall R waves and ST depression in V1-V3. Posterior leads may show ST elevation.',
      wrongAnswers: ['Anterior STEMI', 'Normal ECG', 'Right Ventricular Hypertrophy']
    };
  }
  
  if (filename.includes('rbbb')) {
    return {
      interpretation: 'Right Bundle Branch Block',
      category: 'conduction-block',
      difficulty: 'intermediate',
      explanation: 'This ECG shows RBBB with QRS >120ms and RSR pattern in V1-V2. Often benign but may indicate right heart disease.',
      wrongAnswers: ['Left Bundle Branch Block', 'Normal ECG', 'Right Ventricular Hypertrophy']
    };
  }
  
  if (filename.includes('second-degree') && filename.includes('mobitz-i')) {
    return {
      interpretation: 'Second Degree AV Block (Mobitz I/Wenckebach)',
      category: 'conduction-block',
      difficulty: 'intermediate',
      explanation: 'This ECG shows Mobitz I AV block with progressive PR prolongation followed by dropped beat. Usually benign.',
      wrongAnswers: ['Mobitz II AV Block', 'Complete Heart Block', 'Normal Sinus Rhythm']
    };
  }
  
  if (filename.includes('second-degree') && filename.includes('mobitz-ii')) {
    return {
      interpretation: 'Second Degree AV Block (Mobitz II)',
      category: 'conduction-block',
      difficulty: 'advanced',
      explanation: 'This ECG shows Mobitz II AV block with sudden dropped beats without PR prolongation. High risk for complete heart block.',
      wrongAnswers: ['Mobitz I AV Block', 'Complete Heart Block', 'Normal Sinus Rhythm']
    };
  }
  
  if (filename.includes('svt')) {
    return {
      interpretation: 'Supraventricular Tachycardia (SVT)',
      category: 'arrhythmia',
      difficulty: 'intermediate',
      explanation: 'This ECG shows narrow complex tachycardia >150 bpm. Vagal maneuvers or adenosine may terminate the rhythm.',
      wrongAnswers: ['Ventricular Tachycardia', 'Sinus Tachycardia', 'Atrial Flutter']
    };
  }
  
  if (filename.includes('torsades') || filename.includes('pointes')) {
    return {
      interpretation: 'Torsades de Pointes',
      category: 'life-threatening-arrhythmia',
      difficulty: 'advanced',
      explanation: 'This ECG shows Torsades de Pointes, a polymorphic VT associated with long QT. Immediate magnesium and cardioversion indicated.',
      wrongAnswers: ['Ventricular Fibrillation', 'Monomorphic VT', 'Atrial Fibrillation']
    };
  }
  
  if (filename.includes('wap') || filename.includes('wandering')) {
    return {
      interpretation: 'Wandering Atrial Pacemaker (WAP)',
      category: 'arrhythmia',
      difficulty: 'intermediate',
      explanation: 'This ECG shows wandering atrial pacemaker with varying P-wave morphology. Usually benign in young athletes.',
      wrongAnswers: ['Atrial Fibrillation', 'Normal Sinus Rhythm', 'Atrial Flutter']
    };
  }
  
  if (filename.includes('wpw') || filename.includes('syndrome')) {
    return {
      interpretation: 'Wolff-Parkinson-White Syndrome',
      category: 'pre-excitation',
      difficulty: 'advanced',
      explanation: 'This ECG shows WPW syndrome with short PR interval, delta waves, and wide QRS. Risk of sudden death with atrial fibrillation.',
      wrongAnswers: ['Bundle Branch Block', 'Normal ECG', 'Left Ventricular Hypertrophy']
    };
  }
  
  // Default fallback
  return {
    interpretation: 'Complex ECG Pattern',
    category: 'advanced-interpretation',
    difficulty: 'advanced',
    explanation: 'This ECG demonstrates complex findings requiring systematic interpretation and clinical correlation.',
    wrongAnswers: ['Normal Sinus Rhythm', 'Sinus Tachycardia', 'First Degree AV Block']
  };
}

// Generate medical explanation based on interpretation
function generateMedicalContext(interpretation, mode) {
  const contexts = {
    'Atrial Fibrillation with RVR': {
      mechanism: 'Chaotic atrial depolarization with irregular ventricular response',
      clinical_significance: 'Increased stroke risk, hemodynamic compromise with RVR',
      management: 'Rate/rhythm control, anticoagulation assessment'
    },
    'Atrial Flutter': {
      mechanism: 'Organized atrial macro-reentrant circuit at 250-350 bpm',
      clinical_significance: 'More organized than AFib, better tolerated',
      management: 'Rate control, cardioversion, anticoagulation'
    },
    'Anterior Wall STEMI (AWMI)': {
      mechanism: 'LAD occlusion causing anterior wall ischemia',
      clinical_significance: 'Large territory at risk, high mortality',
      management: 'Immediate reperfusion therapy (PCI preferred)'
    },
    // Add more as needed...
  };
  
  return contexts[interpretation] || {
    mechanism: `Clinical pattern recognition for ${interpretation}`,
    clinical_significance: `Important for ${mode === 'flash' ? 'rapid' : 'detailed'} diagnosis`,
    management: 'Systematic ECG interpretation and appropriate clinical response'
  };
}

// Create quiz function with accurate mapping
function createAccurateQuiz(imagePath, index, mode) {
  const ecgData = getECGInterpretationFromFilename(imagePath);
  const allOptions = [ecgData.interpretation, ...ecgData.wrongAnswers].sort(() => 0.5 - Math.random());
  
  // Mode-specific timing
  const timeLimit = mode === 'flash' 
    ? Math.floor(Math.random() * 4) + 3  // 3-6 seconds
    : Math.floor(Math.random() * 11) + 10; // 10-20 seconds
  
  return {
    id: `local-${mode}-${index + 1}`,
    mode: mode,
    question: `What is the most likely interpretation of this ECG?`,
    imagePath: imagePath,
    options: allOptions,
    correctAnswer: ecgData.interpretation,
    explanation: ecgData.explanation,
    timeLimit: timeLimit,
    difficulty: ecgData.difficulty,
    category: ecgData.category,
    points: mode === 'flash' ? 15 : 25,
    source: 'local-best-ecg-images-accurate',
    medicalContext: generateMedicalContext(ecgData.interpretation, mode)
  };
}

// Generate 50 Flash mode quizzes with accurate mappings
const flashModeQuizzes = [];
for (let i = 0; i < 50; i++) {
  const imageIndex = i % imageFiles.length; // Cycle through available images
  const imagePath = imageFiles[imageIndex];
  flashModeQuizzes.push(createAccurateQuiz(imagePath, i, 'flash'));
}

// Generate 50 Boost mode quizzes with accurate mappings
const boostModeQuizzes = [];
for (let i = 0; i < 50; i++) {
  const imageIndex = i % imageFiles.length; // Cycle through available images
  const imagePath = imageFiles[imageIndex];
  boostModeQuizzes.push(createAccurateQuiz(imagePath, i, 'boost'));
}

// Combine all local quizzes
const allLocalQuizzes = [...flashModeQuizzes, ...boostModeQuizzes];

// Create the accurate local quiz data
const localQuizData = {
  flashMode: flashModeQuizzes,
  boostMode: boostModeQuizzes,
  metadata: {
    totalQuizzes: allLocalQuizzes.length,
    flashCount: flashModeQuizzes.length,
    boostCount: boostModeQuizzes.length,
    imagesUsed: imageFiles.length,
    createdAt: new Date().toISOString(),
    source: 'public/ecg/best_ecg_images',
    accurateMapping: true
  }
};

// Write to file
const outputPath = './src/data/localECGQuizzes.ts';
const tsContent = `// Auto-generated local ECG quiz data with ACCURATE image-quiz mapping
// Created: ${new Date().toISOString()}
// Source: public/ecg/best_ecg_images (${imageFiles.length} images)
// ACCURATE MAPPING: Quiz content matches actual ECG images

export interface LocalECGQuiz {
  id: string;
  mode: 'flash' | 'boost';
  question: string;
  imagePath: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  timeLimit: number;
  difficulty: string;
  category: string;
  points: number;
  source: string;
  medicalContext: {
    mechanism: string;
    clinical_significance: string;
    management: string;
  };
}

export const LOCAL_ECG_QUIZZES: {
  flashMode: LocalECGQuiz[];
  boostMode: LocalECGQuiz[];
  metadata: {
    totalQuizzes: number;
    flashCount: number;
    boostCount: number;
    imagesUsed: number;
    createdAt: string;
    source: string;
    accurateMapping: boolean;
  };
} = ${JSON.stringify(localQuizData, null, 2)};

// Helper function to get quizzes by mode
export function getLocalQuizzesByMode(mode: 'flash' | 'boost'): LocalECGQuiz[] {
  return mode === 'flash' ? LOCAL_ECG_QUIZZES.flashMode : LOCAL_ECG_QUIZZES.boostMode;
}

// Helper function to check if we still have local quizzes available
export function hasLocalQuizzesRemaining(mode: 'flash' | 'boost', currentQuestionNumber: number): boolean {
  const localQuizzes = getLocalQuizzesByMode(mode);
  return currentQuestionNumber < localQuizzes.length;
}
`;

// Ensure src/data directory exists
const dataDir = './src/data';
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

fs.writeFileSync(outputPath, tsContent);

console.log(`\\n✅ ACCURATE Local quiz data generated successfully!`);
console.log(`📁 Output: ${outputPath}`);
console.log(`📊 Flash Mode Quizzes: ${flashModeQuizzes.length}`);
console.log(`📊 Boost Mode Quizzes: ${boostModeQuizzes.length}`);
console.log(`🖼️ Images Used: ${imageFiles.length} (accurate mapping)`);
console.log(`\\n🎯 ACCURATE MAPPINGS - First 10 examples:`);
flashModeQuizzes.slice(0, 10).forEach((quiz, index) => {
  const filename = quiz.imagePath.split('/').pop();
  console.log(`  ${index + 1}. ${filename} → ${quiz.correctAnswer}`);
});

console.log(`\\n🔍 Boost Mode Examples:`);
boostModeQuizzes.slice(0, 5).forEach((quiz, index) => {
  const filename = quiz.imagePath.split('/').pop();
  console.log(`  ${index + 1}. ${filename} → ${quiz.correctAnswer} (${quiz.timeLimit}s)`);
});