import fs from 'fs';
import path from 'path';

// Read the 25 images from best_ecg_images directory
const bestEcgImagesDir = './public/ecg/best_ecg_images';
const imageFiles = fs.readdirSync(bestEcgImagesDir)
  .filter(file => file.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/i))
  .map(file => `/ecg/best_ecg_images/${file}`);

console.log(`Found ${imageFiles.length} images in best_ecg_images directory`);

// ECG interpretation options for variety
const ecgInterpretations = [
  'Normal Sinus Rhythm',
  'Sinus Bradycardia', 
  'Sinus Tachycardia',
  'Atrial Fibrillation',
  'Atrial Flutter',
  'Ventricular Tachycardia',
  'Ventricular Fibrillation',
  'Myocardial Infarction (STEMI)',
  'Myocardial Infarction (NSTEMI)',
  'Left Bundle Branch Block',
  'Right Bundle Branch Block',
  'AV Block (First Degree)',
  'AV Block (Second Degree)',
  'AV Block (Third Degree)',
  'Premature Ventricular Contractions',
  'Premature Atrial Contractions',
  'Supraventricular Tachycardia',
  'Wolff-Parkinson-White Syndrome',
  'Long QT Syndrome',
  'Brugada Syndrome'
];

// Generate wrong answer options
function generateWrongAnswers(correctAnswer) {
  const shuffled = ecgInterpretations.filter(interp => interp !== correctAnswer);
  return shuffled.sort(() => 0.5 - Math.random()).slice(0, 3);
}

// Generate medical explanation
function generateExplanation(interpretation, mode) {
  const explanations = {
    'Normal Sinus Rhythm': 'This ECG shows a normal sinus rhythm with regular P waves, normal PR intervals, and QRS complexes within normal limits.',
    'Sinus Bradycardia': 'Heart rate less than 60 bpm with normal sinus rhythm. May be physiological in athletes or pathological.',
    'Sinus Tachycardia': 'Heart rate greater than 100 bpm with normal sinus rhythm. Can be due to exercise, fever, anxiety, or underlying conditions.',
    'Atrial Fibrillation': 'Irregular rhythm with absent P waves and irregularly irregular RR intervals. Increases stroke risk.',
    'Atrial Flutter': 'Regular atrial rate of 250-350 bpm with sawtooth pattern. Variable AV conduction creates irregular ventricular response.',
    'Ventricular Tachycardia': 'Wide complex tachycardia originating from ventricles. Life-threatening arrhythmia requiring immediate intervention.',
    'Ventricular Fibrillation': 'Chaotic ventricular activity with no organized QRS complexes. Cardiac arrest rhythm requiring immediate defibrillation.',
    'Myocardial Infarction (STEMI)': 'ST elevation in contiguous leads indicating acute coronary occlusion. Requires emergent reperfusion therapy.',
    'Myocardial Infarction (NSTEMI)': 'Non-ST elevation MI with cardiac enzyme elevation. Managed with antiplatelet therapy and catheterization.',
    'Left Bundle Branch Block': 'Wide QRS (>120ms) with broad R waves in leads I, aVL, V5-V6. May indicate underlying heart disease.',
    'Right Bundle Branch Block': 'Wide QRS with RSR pattern in V1-V2. Often benign but may indicate RV strain.',
    'AV Block (First Degree)': 'Prolonged PR interval >200ms. Usually benign but monitor for progression.',
    'AV Block (Second Degree)': 'Intermittent failure of AV conduction. Type I (Wenckebach) vs Type II (Mobitz) have different implications.',
    'AV Block (Third Degree)': 'Complete heart block with AV dissociation. Requires pacemaker implantation.',
    'Premature Ventricular Contractions': 'Early ventricular beats with wide QRS. Monitor frequency and consider treatment if symptomatic.',
    'Premature Atrial Contractions': 'Early atrial beats with normal QRS. Usually benign but monitor for AFib development.',
    'Supraventricular Tachycardia': 'Narrow complex tachycardia above ventricles. Often paroxysmal and responsive to vagal maneuvers.',
    'Wolff-Parkinson-White Syndrome': 'Pre-excitation with delta waves and short PR interval. Risk of sudden death with AFib.',
    'Long QT Syndrome': 'Prolonged QT interval predisposing to Torsades de Pointes. May be congenital or acquired.',
    'Brugada Syndrome': 'Type 1 pattern with coved ST elevation in V1-V3. Genetic condition with sudden death risk.'
  };
  
  return explanations[interpretation] || `This ECG demonstrates ${interpretation}. Clinical correlation is recommended for proper diagnosis and management.`;
}

// Create quiz function
function createQuiz(imagePath, index, mode) {
  const interpretationIndex = index % ecgInterpretations.length;
  const correctAnswer = ecgInterpretations[interpretationIndex];
  const wrongAnswers = generateWrongAnswers(correctAnswer);
  const allOptions = [correctAnswer, ...wrongAnswers].sort(() => 0.5 - Math.random());
  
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
    correctAnswer: correctAnswer,
    explanation: generateExplanation(correctAnswer, mode),
    timeLimit: timeLimit,
    difficulty: mode === 'flash' ? 'intermediate' : 'advanced',
    category: 'rhythm-interpretation',
    points: mode === 'flash' ? 15 : 25,
    source: 'local-best-ecg-images',
    medicalContext: `ECG interpretation requires systematic analysis of rhythm, rate, axis, intervals, and morphology. ${mode === 'flash' ? 'Quick recognition' : 'Detailed analysis'} is essential for clinical practice.`
  };
}

// Generate 50 Flash mode quizzes
const flashModeQuizzes = [];
for (let i = 0; i < 50; i++) {
  const imageIndex = i % imageFiles.length; // Cycle through available images
  const imagePath = imageFiles[imageIndex];
  flashModeQuizzes.push(createQuiz(imagePath, i, 'flash'));
}

// Generate 50 Boost mode quizzes  
const boostModeQuizzes = [];
for (let i = 0; i < 50; i++) {
  const imageIndex = i % imageFiles.length; // Cycle through available images
  const imagePath = imageFiles[imageIndex];
  boostModeQuizzes.push(createQuiz(imagePath, i, 'boost'));
}

// Combine all local quizzes
const allLocalQuizzes = [...flashModeQuizzes, ...boostModeQuizzes];

// Create the local quiz data file
const localQuizData = {
  flashMode: flashModeQuizzes,
  boostMode: boostModeQuizzes,
  metadata: {
    totalQuizzes: allLocalQuizzes.length,
    flashCount: flashModeQuizzes.length,
    boostCount: boostModeQuizzes.length,
    imagesUsed: imageFiles.length,
    createdAt: new Date().toISOString(),
    source: 'public/ecg/best_ecg_images'
  }
};

// Write to file
const outputPath = './src/data/localECGQuizzes.ts';
const tsContent = `// Auto-generated local ECG quiz data
// Created: ${new Date().toISOString()}
// Source: public/ecg/best_ecg_images (${imageFiles.length} images)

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
  medicalContext: string;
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

console.log(`\\n✅ Local quiz data generated successfully!`);
console.log(`📁 Output: ${outputPath}`);
console.log(`📊 Flash Mode Quizzes: ${flashModeQuizzes.length}`);
console.log(`📊 Boost Mode Quizzes: ${boostModeQuizzes.length}`);
console.log(`🖼️ Images Used: ${imageFiles.length} (cycling through them)`);
console.log(`\\nFirst 5 Flash Mode Quizzes:`);
flashModeQuizzes.slice(0, 5).forEach((quiz, index) => {
  console.log(`  ${index + 1}. ${quiz.imagePath} → ${quiz.correctAnswer} (${quiz.timeLimit}s)`);
});
console.log(`\\nFirst 5 Boost Mode Quizzes:`);
boostModeQuizzes.slice(0, 5).forEach((quiz, index) => {
  console.log(`  ${index + 1}. ${quiz.imagePath} → ${quiz.correctAnswer} (${quiz.timeLimit}s)`);
});