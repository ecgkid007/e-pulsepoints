// Sample NEET-PG level ECG questions for premium exam
export const SAMPLE_ECG_QUESTIONS = [
  {
    id: 'ecg-q001',
    image: '/best-ecg-images/mi-anterior-wall.png',
    question: 'A 45-year-old male presents with severe chest pain for 2 hours. Based on the ECG findings, what is the most likely diagnosis?',
    options: [
      'Anterior wall myocardial infarction',
      'Posterior wall myocardial infarction', 
      'Lateral wall myocardial infarction',
      'Inferior wall myocardial infarction'
    ],
    correctAnswer: 0,
    difficulty: 'NEET-PG' as const,
    explanation: 'ST elevation in leads V1-V6 with reciprocal changes in inferior leads indicates anterior wall MI.'
  },
  {
    id: 'ecg-q002',
    image: '/best-ecg-images/atrial-fibrillation.png',
    question: 'A 68-year-old female with palpitations shows this ECG. What arrhythmia is most likely present?',
    options: [
      'Atrial flutter',
      'Atrial fibrillation',
      'Ventricular tachycardia',
      'Supraventricular tachycardia'
    ],
    correctAnswer: 1,
    difficulty: 'NEET-PG' as const,
    explanation: 'Irregularly irregular rhythm with absent P waves and varying RR intervals confirms atrial fibrillation.'
  },
  {
    id: 'ecg-q003',
    image: '/best-ecg-images/complete-heart-block.png',
    question: 'This ECG is from a 70-year-old male with syncope. What is the most likely diagnosis?',
    options: [
      'First-degree AV block',
      'Second-degree AV block Type I',
      'Second-degree AV block Type II',
      'Third-degree (complete) AV block'
    ],
    correctAnswer: 3,
    difficulty: 'NEET-PG' as const,
    explanation: 'Complete AV dissociation with independent atrial and ventricular rhythms indicates third-degree AV block.'
  },
  {
    id: 'ecg-q004',
    image: '/best-ecg-images/ventricular-tachycardia.png',
    question: 'A 55-year-old male collapsed. This rhythm strip shows what life-threatening arrhythmia?',
    options: [
      'Ventricular fibrillation',
      'Ventricular tachycardia',
      'Atrial flutter with rapid ventricular response',
      'Supraventricular tachycardia'
    ],
    correctAnswer: 1,
    difficulty: 'NEET-PG' as const,
    explanation: 'Wide QRS complexes (>120ms) at a rate >150 bpm with AV dissociation indicates ventricular tachycardia.'
  },
  {
    id: 'ecg-q005',
    image: '/best-ecg-images/left-bundle-branch-block.png',
    question: 'This ECG pattern is most consistent with which conduction abnormality?',
    options: [
      'Right bundle branch block',
      'Left bundle branch block',
      'Bifascicular block',
      'Normal conduction'
    ],
    correctAnswer: 1,
    difficulty: 'NEET-PG' as const,
    explanation: 'QRS >120ms with broad R wave in V6 and deep S wave in V1 indicates left bundle branch block.'
  },
  {
    id: 'ecg-q006',
    image: '/best-ecg-images/pericarditis.png',
    question: 'A 30-year-old male with chest pain shows these ECG changes. Most likely diagnosis?',
    options: [
      'Acute myocardial infarction',
      'Acute pericarditis',
      'Early repolarization',
      'Prinzmetal angina'
    ],
    correctAnswer: 1,
    difficulty: 'NEET-PG' as const,
    explanation: 'Diffuse ST elevation with PR depression in multiple leads suggests acute pericarditis.'
  },
  {
    id: 'ecg-q007',
    image: '/best-ecg-images/wolff-parkinson-white.png',
    question: 'This ECG pattern suggests which pre-excitation syndrome?',
    options: [
      'Long QT syndrome',
      'Wolff-Parkinson-White syndrome',
      'Lown-Ganong-Levine syndrome',
      'Brugada syndrome'
    ],
    correctAnswer: 1,
    difficulty: 'NEET-PG' as const,
    explanation: 'Short PR interval with delta waves and wide QRS complexes are characteristic of WPW syndrome.'
  },
  {
    id: 'ecg-q008',
    image: '/best-ecg-images/hyperkalemia.png',
    question: 'These ECG changes are most consistent with which electrolyte abnormality?',
    options: [
      'Hyperkalemia',
      'Hypokalemia',
      'Hypercalcemia',
      'Hyponatremia'
    ],
    correctAnswer: 0,
    difficulty: 'NEET-PG' as const,
    explanation: 'Peaked T waves, prolonged PR interval, and wide QRS complexes suggest hyperkalemia.'
  },
  {
    id: 'ecg-q009',
    image: '/best-ecg-images/inferior-mi.png',
    question: 'ST elevation in leads II, III, and aVF indicates which type of myocardial infarction?',
    options: [
      'Anterior wall MI',
      'Lateral wall MI',
      'Inferior wall MI',
      'Posterior wall MI'
    ],
    correctAnswer: 2,
    difficulty: 'NEET-PG' as const,
    explanation: 'ST elevation in inferior leads (II, III, aVF) indicates inferior wall myocardial infarction.'
  },
  {
    id: 'ecg-q010',
    image: '/best-ecg-images/pulmonary-embolism.png',
    question: 'A patient with sudden onset dyspnea shows this ECG pattern. Most likely diagnosis?',
    options: [
      'Acute myocardial infarction',
      'Pulmonary embolism',
      'Pneumonia',
      'Aortic dissection'
    ],
    correctAnswer: 1,
    difficulty: 'NEET-PG' as const,
    explanation: 'S1Q3T3 pattern with right heart strain suggests acute pulmonary embolism.'
  },
  {
    id: 'ecg-q011',
    image: '/best-ecg-images/atrial-flutter.png',
    question: 'This ECG shows a regular sawtooth pattern. What is the most likely arrhythmia?',
    options: [
      'Atrial fibrillation',
      'Atrial flutter',
      'Multifocal atrial tachycardia',
      'Sinus tachycardia'
    ],
    correctAnswer: 1,
    difficulty: 'NEET-PG' as const,
    explanation: 'Regular sawtooth flutter waves at 300 bpm with 2:1 AV conduction indicates atrial flutter.'
  },
  {
    id: 'ecg-q012',
    image: '/best-ecg-images/long-qt-syndrome.png',
    question: 'This ECG pattern with prolonged repolarization suggests which condition?',
    options: [
      'Short QT syndrome',
      'Long QT syndrome',
      'Hypokalemia',
      'Drug toxicity'
    ],
    correctAnswer: 1,
    difficulty: 'NEET-PG' as const,
    explanation: 'QTc >500ms with T wave abnormalities suggests long QT syndrome.'
  },
  {
    id: 'ecg-q013',
    image: '/best-ecg-images/right-ventricular-hypertrophy.png',
    question: 'These ECG changes are most consistent with which structural abnormality?',
    options: [
      'Left ventricular hypertrophy',
      'Right ventricular hypertrophy',
      'Biventricular hypertrophy',
      'Normal heart'
    ],
    correctAnswer: 1,
    difficulty: 'NEET-PG' as const,
    explanation: 'Right axis deviation with dominant R wave in V1 suggests right ventricular hypertrophy.'
  },
  {
    id: 'ecg-q014',
    image: '/best-ecg-images/digitalis-toxicity.png',
    question: 'This ECG pattern in a patient on cardiac medications suggests which toxicity?',
    options: [
      'Digitalis toxicity',
      'Quinidine toxicity',
      'Amiodarone toxicity',
      'Beta-blocker toxicity'
    ],
    correctAnswer: 0,
    difficulty: 'NEET-PG' as const,
    explanation: 'Sagging ST depression with shortened QT interval suggests digitalis toxicity.'
  },
  {
    id: 'ecg-q015',
    image: '/best-ecg-images/brugada-syndrome.png',
    question: 'This ECG pattern is characteristic of which genetic condition?',
    options: [
      'Arrhythmogenic right ventricular cardiomyopathy',
      'Brugada syndrome',
      'Hypertrophic cardiomyopathy',
      'Long QT syndrome'
    ],
    correctAnswer: 1,
    difficulty: 'NEET-PG' as const,
    explanation: 'Coved ST elevation in V1-V3 is pathognomonic for Brugada syndrome.'
  },
  {
    id: 'ecg-q016',
    image: '/best-ecg-images/left-anterior-fascicular-block.png',
    question: 'This axis deviation pattern suggests which conduction abnormality?',
    options: [
      'Left anterior fascicular block',
      'Left posterior fascicular block',
      'Right bundle branch block',
      'Normal conduction'
    ],
    correctAnswer: 0,
    difficulty: 'NEET-PG' as const,
    explanation: 'Left axis deviation (-45° to -90°) with qR pattern in aVL indicates LAFB.'
  },
  {
    id: 'ecg-q017',
    image: '/best-ecg-images/multifocal-atrial-tachycardia.png',
    question: 'This irregular rhythm with varying P wave morphology suggests which arrhythmia?',
    options: [
      'Atrial fibrillation',
      'Multifocal atrial tachycardia',
      'Wandering atrial pacemaker',
      'Sinus arrhythmia'
    ],
    correctAnswer: 1,
    difficulty: 'NEET-PG' as const,
    explanation: 'Rate >100 bpm with ≥3 different P wave morphologies indicates multifocal atrial tachycardia.'
  },
  {
    id: 'ecg-q018',
    image: '/best-ecg-images/hypothermia.png',
    question: 'This ECG finding in a hypothermic patient is called?',
    options: [
      'Delta wave',
      'J wave (Osborn wave)',
      'Epsilon wave',
      'F wave'
    ],
    correctAnswer: 1,
    difficulty: 'NEET-PG' as const,
    explanation: 'J waves (Osborn waves) at the QRS-ST junction are characteristic of hypothermia.'
  },
  {
    id: 'ecg-q019',
    image: '/best-ecg-images/ventricular-bigeminy.png',
    question: 'This rhythm pattern shows what type of ventricular ectopy?',
    options: [
      'Ventricular trigeminy',
      'Ventricular bigeminy',
      'Ventricular couplets',
      'Unifocal PVCs'
    ],
    correctAnswer: 1,
    difficulty: 'NEET-PG' as const,
    explanation: 'Every other beat is a PVC in a regular pattern, indicating ventricular bigeminy.'
  },
  {
    id: 'ecg-q020',
    image: '/best-ecg-images/acute-posterior-mi.png',
    question: 'Tall R waves in V1-V2 with ST depression suggests which type of MI?',
    options: [
      'Anterior MI',
      'Inferior MI',
      'Posterior MI',
      'Lateral MI'
    ],
    correctAnswer: 2,
    difficulty: 'NEET-PG' as const,
    explanation: 'Posterior MI presents as reciprocal changes: tall R waves and ST depression in V1-V2.'
  }
];

// Function to create exam questions in Firebase
export const createExamQuestions = async (examId: string) => {
  // This would be called by admin to populate Firebase with questions
  // In real implementation, this would use Firebase Admin SDK
  console.log(`Creating ${SAMPLE_ECG_QUESTIONS.length} questions for exam ${examId}`);
  return SAMPLE_ECG_QUESTIONS;
};

// Function to get questions for an exam (with randomization)
export const getRandomizedQuestions = (questions: typeof SAMPLE_ECG_QUESTIONS, count: number = 20) => {
  const shuffled = [...questions].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};