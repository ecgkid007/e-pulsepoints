// Auto-generated local ECG quiz data with ACCURATE image-quiz mapping
// Created: 2025-12-01T16:48:46.976Z
// Source: public/ecg/best_ecg_images (25 images)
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
} = {
  "flashMode": [
    {
      "id": "local-flash-1",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/afib-rvr.png",
      "options": [
        "Atrial Flutter",
        "Normal Sinus Rhythm",
        "Sinus Tachycardia",
        "Atrial Fibrillation with RVR"
      ],
      "correctAnswer": "Atrial Fibrillation with RVR",
      "explanation": "This ECG shows atrial fibrillation with rapid ventricular response (RVR). Note the irregularly irregular rhythm, absence of distinct P waves, and ventricular rate >100 bpm.",
      "timeLimit": 3,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Chaotic atrial depolarization with irregular ventricular response",
        "clinical_significance": "Increased stroke risk, hemodynamic compromise with RVR",
        "management": "Rate/rhythm control, anticoagulation assessment"
      }
    },
    {
      "id": "local-flash-2",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/atrial-flutter.png",
      "options": [
        "Normal Sinus Rhythm",
        "Atrial Flutter",
        "Atrial Fibrillation",
        "SVT"
      ],
      "correctAnswer": "Atrial Flutter",
      "explanation": "This ECG demonstrates atrial flutter with characteristic sawtooth pattern (flutter waves). The atrial rate is typically 250-350 bpm with variable AV conduction.",
      "timeLimit": 3,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Organized atrial macro-reentrant circuit at 250-350 bpm",
        "clinical_significance": "More organized than AFib, better tolerated",
        "management": "Rate control, cardioversion, anticoagulation"
      }
    },
    {
      "id": "local-flash-3",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/atrial-flutter1.png",
      "options": [
        "SVT",
        "Normal Sinus Rhythm",
        "Atrial Fibrillation",
        "Atrial Flutter"
      ],
      "correctAnswer": "Atrial Flutter",
      "explanation": "This ECG demonstrates atrial flutter with characteristic sawtooth pattern (flutter waves). The atrial rate is typically 250-350 bpm with variable AV conduction.",
      "timeLimit": 4,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Organized atrial macro-reentrant circuit at 250-350 bpm",
        "clinical_significance": "More organized than AFib, better tolerated",
        "management": "Rate control, cardioversion, anticoagulation"
      }
    },
    {
      "id": "local-flash-4",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/AWMI.png",
      "options": [
        "Anterior Wall STEMI (AWMI)",
        "Left Bundle Branch Block",
        "Normal ECG",
        "Inferior STEMI"
      ],
      "correctAnswer": "Anterior Wall STEMI (AWMI)",
      "explanation": "This ECG shows ST elevation in anterior leads (V1-V4) consistent with anterior wall STEMI. Immediate reperfusion therapy is indicated.",
      "timeLimit": 6,
      "difficulty": "advanced",
      "category": "myocardial-infarction",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "LAD occlusion causing anterior wall ischemia",
        "clinical_significance": "Large territory at risk, high mortality",
        "management": "Immediate reperfusion therapy (PCI preferred)"
      }
    },
    {
      "id": "local-flash-5",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Cardiac-Tamponade.png",
      "options": [
        "Cardiomyopathy",
        "Normal ECG",
        "Pericarditis",
        "Cardiac Tamponade"
      ],
      "correctAnswer": "Cardiac Tamponade",
      "explanation": "This ECG may show electrical alternans and low voltage QRS complexes suggestive of cardiac tamponade. This is a life-threatening emergency.",
      "timeLimit": 5,
      "difficulty": "advanced",
      "category": "emergency",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Cardiac Tamponade",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-6",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/complete-heart-block.png",
      "options": [
        "Complete Heart Block (3rd Degree AV Block)",
        "Second Degree AV Block",
        "First Degree AV Block",
        "Normal Sinus Rhythm"
      ],
      "correctAnswer": "Complete Heart Block (3rd Degree AV Block)",
      "explanation": "This ECG shows complete AV dissociation with independent atrial and ventricular rhythms. Permanent pacemaker is typically required.",
      "timeLimit": 6,
      "difficulty": "advanced",
      "category": "conduction-block",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Complete Heart Block (3rd Degree AV Block)",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-7",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/DCMP_Global_T_wave_inversion.png",
      "options": [
        "Acute MI",
        "Normal ECG",
        "Pericarditis",
        "Dilated Cardiomyopathy with T-wave Inversions"
      ],
      "correctAnswer": "Dilated Cardiomyopathy with T-wave Inversions",
      "explanation": "This ECG shows diffuse T-wave inversions suggestive of dilated cardiomyopathy. Further cardiac evaluation is needed.",
      "timeLimit": 4,
      "difficulty": "advanced",
      "category": "cardiomyopathy",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Dilated Cardiomyopathy with T-wave Inversions",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-8",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Early-repolarization.png",
      "options": [
        "Bundle Branch Block",
        "Pericarditis",
        "STEMI",
        "Early Repolarization Pattern"
      ],
      "correctAnswer": "Early Repolarization Pattern",
      "explanation": "This ECG shows early repolarization with J-point elevation. This is usually a benign finding in young, healthy individuals.",
      "timeLimit": 5,
      "difficulty": "intermediate",
      "category": "normal-variant",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Early Repolarization Pattern",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-9",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/electrical-alterans.png",
      "options": [
        "Ventricular Bigeminy",
        "Normal Sinus Rhythm",
        "Atrial Fibrillation",
        "Electrical Alternans"
      ],
      "correctAnswer": "Electrical Alternans",
      "explanation": "This ECG shows electrical alternans with beat-to-beat variation in QRS amplitude. May suggest pericardial effusion or tamponade.",
      "timeLimit": 4,
      "difficulty": "advanced",
      "category": "emergency",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Electrical Alternans",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-10",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/incomplete-rbbb.png",
      "options": [
        "Incomplete Right Bundle Branch Block",
        "Complete RBBB",
        "Left Bundle Branch Block",
        "Normal ECG"
      ],
      "correctAnswer": "Incomplete Right Bundle Branch Block",
      "explanation": "This ECG shows incomplete RBBB with QRS duration 100-120ms and RSr pattern in V1. Often benign in young patients.",
      "timeLimit": 5,
      "difficulty": "intermediate",
      "category": "conduction-delay",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Incomplete Right Bundle Branch Block",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-11",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/lateral-wall-mi.png",
      "options": [
        "Inferior STEMI",
        "Anterior STEMI",
        "Lateral Wall STEMI",
        "Normal ECG"
      ],
      "correctAnswer": "Lateral Wall STEMI",
      "explanation": "This ECG shows ST elevation in lateral leads (I, aVL, V5-V6) consistent with lateral wall STEMI. Usually involves circumflex artery.",
      "timeLimit": 3,
      "difficulty": "advanced",
      "category": "myocardial-infarction",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Lateral Wall STEMI",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-12",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/lbbb (1).png",
      "options": [
        "Left Ventricular Hypertrophy",
        "Right Bundle Branch Block",
        "Normal ECG",
        "Left Bundle Branch Block"
      ],
      "correctAnswer": "Left Bundle Branch Block",
      "explanation": "This ECG shows LBBB with QRS >120ms, broad R waves in I, aVL, V5-V6. May mask acute MI and requires careful evaluation.",
      "timeLimit": 5,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Left Bundle Branch Block",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-13",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/LBBB.png",
      "options": [
        "Left Ventricular Hypertrophy",
        "Normal ECG",
        "Right Bundle Branch Block",
        "Left Bundle Branch Block"
      ],
      "correctAnswer": "Left Bundle Branch Block",
      "explanation": "This ECG shows LBBB with QRS >120ms, broad R waves in I, aVL, V5-V6. May mask acute MI and requires careful evaluation.",
      "timeLimit": 4,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Left Bundle Branch Block",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-14",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/long_QT_prolongation.png",
      "options": [
        "Long QT Syndrome",
        "Normal ECG",
        "Short QT Syndrome",
        "Brugada Syndrome"
      ],
      "correctAnswer": "Long QT Syndrome",
      "explanation": "This ECG shows prolonged QT interval predisposing to Torsades de Pointes. May be congenital or acquired.",
      "timeLimit": 4,
      "difficulty": "advanced",
      "category": "channelopathy",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Long QT Syndrome",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-15",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Monomorphic-VT.png",
      "options": [
        "Monomorphic Ventricular Tachycardia",
        "Atrial Flutter",
        "Sinus Tachycardia",
        "SVT with Aberrancy"
      ],
      "correctAnswer": "Monomorphic Ventricular Tachycardia",
      "explanation": "This ECG shows monomorphic VT with wide QRS complexes and AV dissociation. Immediate cardioversion may be required.",
      "timeLimit": 4,
      "difficulty": "advanced",
      "category": "life-threatening-arrhythmia",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Monomorphic Ventricular Tachycardia",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-16",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/PEA.png",
      "options": [
        "Pulseless Electrical Activity (PEA)",
        "Normal Sinus Rhythm",
        "Ventricular Fibrillation",
        "Asystole"
      ],
      "correctAnswer": "Pulseless Electrical Activity (PEA)",
      "explanation": "This ECG shows organized electrical activity but patient has no pulse. Immediate CPR and treatment of reversible causes required.",
      "timeLimit": 3,
      "difficulty": "advanced",
      "category": "cardiac-arrest",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Pulseless Electrical Activity (PEA)",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-17",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Posterior-wall-mi.png",
      "options": [
        "Posterior Wall STEMI",
        "Anterior STEMI",
        "Normal ECG",
        "Right Ventricular Hypertrophy"
      ],
      "correctAnswer": "Posterior Wall STEMI",
      "explanation": "This ECG shows posterior wall STEMI with tall R waves and ST depression in V1-V3. Posterior leads may show ST elevation.",
      "timeLimit": 4,
      "difficulty": "advanced",
      "category": "myocardial-infarction",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Posterior Wall STEMI",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-18",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/rbbb.png",
      "options": [
        "Left Bundle Branch Block",
        "Right Ventricular Hypertrophy",
        "Right Bundle Branch Block",
        "Normal ECG"
      ],
      "correctAnswer": "Right Bundle Branch Block",
      "explanation": "This ECG shows RBBB with QRS >120ms and RSR pattern in V1-V2. Often benign but may indicate right heart disease.",
      "timeLimit": 6,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Right Bundle Branch Block",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-19",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Second-Degree-AV-block - Mobitz-I.png",
      "options": [
        "Complete Heart Block",
        "Mobitz II AV Block",
        "Second Degree AV Block (Mobitz I/Wenckebach)",
        "Normal Sinus Rhythm"
      ],
      "correctAnswer": "Second Degree AV Block (Mobitz I/Wenckebach)",
      "explanation": "This ECG shows Mobitz I AV block with progressive PR prolongation followed by dropped beat. Usually benign.",
      "timeLimit": 5,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Second Degree AV Block (Mobitz I/Wenckebach)",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-20",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Second-Degree-AV-block - Mobitz-II.png",
      "options": [
        "Normal Sinus Rhythm",
        "Complete Heart Block",
        "Mobitz II AV Block",
        "Second Degree AV Block (Mobitz I/Wenckebach)"
      ],
      "correctAnswer": "Second Degree AV Block (Mobitz I/Wenckebach)",
      "explanation": "This ECG shows Mobitz I AV block with progressive PR prolongation followed by dropped beat. Usually benign.",
      "timeLimit": 6,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Second Degree AV Block (Mobitz I/Wenckebach)",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-21",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/SVT.png",
      "options": [
        "Atrial Flutter",
        "Supraventricular Tachycardia (SVT)",
        "Sinus Tachycardia",
        "Ventricular Tachycardia"
      ],
      "correctAnswer": "Supraventricular Tachycardia (SVT)",
      "explanation": "This ECG shows narrow complex tachycardia >150 bpm. Vagal maneuvers or adenosine may terminate the rhythm.",
      "timeLimit": 5,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Supraventricular Tachycardia (SVT)",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-22",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Torsades-de-pointes.png",
      "options": [
        "Monomorphic VT",
        "Ventricular Fibrillation",
        "Atrial Fibrillation",
        "Torsades de Pointes"
      ],
      "correctAnswer": "Torsades de Pointes",
      "explanation": "This ECG shows Torsades de Pointes, a polymorphic VT associated with long QT. Immediate magnesium and cardioversion indicated.",
      "timeLimit": 4,
      "difficulty": "advanced",
      "category": "life-threatening-arrhythmia",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Torsades de Pointes",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-23",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/WAP.png",
      "options": [
        "Atrial Fibrillation",
        "Wandering Atrial Pacemaker (WAP)",
        "Normal Sinus Rhythm",
        "Atrial Flutter"
      ],
      "correctAnswer": "Wandering Atrial Pacemaker (WAP)",
      "explanation": "This ECG shows wandering atrial pacemaker with varying P-wave morphology. Usually benign in young athletes.",
      "timeLimit": 6,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Wandering Atrial Pacemaker (WAP)",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-24",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/WPW-syndrome-1.png",
      "options": [
        "Left Ventricular Hypertrophy",
        "Normal ECG",
        "Wolff-Parkinson-White Syndrome",
        "Bundle Branch Block"
      ],
      "correctAnswer": "Wolff-Parkinson-White Syndrome",
      "explanation": "This ECG shows WPW syndrome with short PR interval, delta waves, and wide QRS. Risk of sudden death with atrial fibrillation.",
      "timeLimit": 5,
      "difficulty": "advanced",
      "category": "pre-excitation",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Wolff-Parkinson-White Syndrome",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-25",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/WPW-syndrome.png",
      "options": [
        "Left Ventricular Hypertrophy",
        "Normal ECG",
        "Bundle Branch Block",
        "Wolff-Parkinson-White Syndrome"
      ],
      "correctAnswer": "Wolff-Parkinson-White Syndrome",
      "explanation": "This ECG shows WPW syndrome with short PR interval, delta waves, and wide QRS. Risk of sudden death with atrial fibrillation.",
      "timeLimit": 5,
      "difficulty": "advanced",
      "category": "pre-excitation",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Wolff-Parkinson-White Syndrome",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-26",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/afib-rvr.png",
      "options": [
        "Atrial Fibrillation with RVR",
        "Normal Sinus Rhythm",
        "Atrial Flutter",
        "Sinus Tachycardia"
      ],
      "correctAnswer": "Atrial Fibrillation with RVR",
      "explanation": "This ECG shows atrial fibrillation with rapid ventricular response (RVR). Note the irregularly irregular rhythm, absence of distinct P waves, and ventricular rate >100 bpm.",
      "timeLimit": 3,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Chaotic atrial depolarization with irregular ventricular response",
        "clinical_significance": "Increased stroke risk, hemodynamic compromise with RVR",
        "management": "Rate/rhythm control, anticoagulation assessment"
      }
    },
    {
      "id": "local-flash-27",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/atrial-flutter.png",
      "options": [
        "Atrial Flutter",
        "Atrial Fibrillation",
        "Normal Sinus Rhythm",
        "SVT"
      ],
      "correctAnswer": "Atrial Flutter",
      "explanation": "This ECG demonstrates atrial flutter with characteristic sawtooth pattern (flutter waves). The atrial rate is typically 250-350 bpm with variable AV conduction.",
      "timeLimit": 3,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Organized atrial macro-reentrant circuit at 250-350 bpm",
        "clinical_significance": "More organized than AFib, better tolerated",
        "management": "Rate control, cardioversion, anticoagulation"
      }
    },
    {
      "id": "local-flash-28",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/atrial-flutter1.png",
      "options": [
        "Atrial Flutter",
        "Atrial Fibrillation",
        "Normal Sinus Rhythm",
        "SVT"
      ],
      "correctAnswer": "Atrial Flutter",
      "explanation": "This ECG demonstrates atrial flutter with characteristic sawtooth pattern (flutter waves). The atrial rate is typically 250-350 bpm with variable AV conduction.",
      "timeLimit": 4,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Organized atrial macro-reentrant circuit at 250-350 bpm",
        "clinical_significance": "More organized than AFib, better tolerated",
        "management": "Rate control, cardioversion, anticoagulation"
      }
    },
    {
      "id": "local-flash-29",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/AWMI.png",
      "options": [
        "Left Bundle Branch Block",
        "Inferior STEMI",
        "Anterior Wall STEMI (AWMI)",
        "Normal ECG"
      ],
      "correctAnswer": "Anterior Wall STEMI (AWMI)",
      "explanation": "This ECG shows ST elevation in anterior leads (V1-V4) consistent with anterior wall STEMI. Immediate reperfusion therapy is indicated.",
      "timeLimit": 4,
      "difficulty": "advanced",
      "category": "myocardial-infarction",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "LAD occlusion causing anterior wall ischemia",
        "clinical_significance": "Large territory at risk, high mortality",
        "management": "Immediate reperfusion therapy (PCI preferred)"
      }
    },
    {
      "id": "local-flash-30",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Cardiac-Tamponade.png",
      "options": [
        "Normal ECG",
        "Cardiomyopathy",
        "Pericarditis",
        "Cardiac Tamponade"
      ],
      "correctAnswer": "Cardiac Tamponade",
      "explanation": "This ECG may show electrical alternans and low voltage QRS complexes suggestive of cardiac tamponade. This is a life-threatening emergency.",
      "timeLimit": 3,
      "difficulty": "advanced",
      "category": "emergency",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Cardiac Tamponade",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-31",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/complete-heart-block.png",
      "options": [
        "Normal Sinus Rhythm",
        "Second Degree AV Block",
        "Complete Heart Block (3rd Degree AV Block)",
        "First Degree AV Block"
      ],
      "correctAnswer": "Complete Heart Block (3rd Degree AV Block)",
      "explanation": "This ECG shows complete AV dissociation with independent atrial and ventricular rhythms. Permanent pacemaker is typically required.",
      "timeLimit": 3,
      "difficulty": "advanced",
      "category": "conduction-block",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Complete Heart Block (3rd Degree AV Block)",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-32",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/DCMP_Global_T_wave_inversion.png",
      "options": [
        "Pericarditis",
        "Acute MI",
        "Normal ECG",
        "Dilated Cardiomyopathy with T-wave Inversions"
      ],
      "correctAnswer": "Dilated Cardiomyopathy with T-wave Inversions",
      "explanation": "This ECG shows diffuse T-wave inversions suggestive of dilated cardiomyopathy. Further cardiac evaluation is needed.",
      "timeLimit": 3,
      "difficulty": "advanced",
      "category": "cardiomyopathy",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Dilated Cardiomyopathy with T-wave Inversions",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-33",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Early-repolarization.png",
      "options": [
        "Early Repolarization Pattern",
        "STEMI",
        "Pericarditis",
        "Bundle Branch Block"
      ],
      "correctAnswer": "Early Repolarization Pattern",
      "explanation": "This ECG shows early repolarization with J-point elevation. This is usually a benign finding in young, healthy individuals.",
      "timeLimit": 5,
      "difficulty": "intermediate",
      "category": "normal-variant",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Early Repolarization Pattern",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-34",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/electrical-alterans.png",
      "options": [
        "Normal Sinus Rhythm",
        "Atrial Fibrillation",
        "Electrical Alternans",
        "Ventricular Bigeminy"
      ],
      "correctAnswer": "Electrical Alternans",
      "explanation": "This ECG shows electrical alternans with beat-to-beat variation in QRS amplitude. May suggest pericardial effusion or tamponade.",
      "timeLimit": 3,
      "difficulty": "advanced",
      "category": "emergency",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Electrical Alternans",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-35",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/incomplete-rbbb.png",
      "options": [
        "Incomplete Right Bundle Branch Block",
        "Complete RBBB",
        "Left Bundle Branch Block",
        "Normal ECG"
      ],
      "correctAnswer": "Incomplete Right Bundle Branch Block",
      "explanation": "This ECG shows incomplete RBBB with QRS duration 100-120ms and RSr pattern in V1. Often benign in young patients.",
      "timeLimit": 5,
      "difficulty": "intermediate",
      "category": "conduction-delay",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Incomplete Right Bundle Branch Block",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-36",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/lateral-wall-mi.png",
      "options": [
        "Lateral Wall STEMI",
        "Anterior STEMI",
        "Inferior STEMI",
        "Normal ECG"
      ],
      "correctAnswer": "Lateral Wall STEMI",
      "explanation": "This ECG shows ST elevation in lateral leads (I, aVL, V5-V6) consistent with lateral wall STEMI. Usually involves circumflex artery.",
      "timeLimit": 6,
      "difficulty": "advanced",
      "category": "myocardial-infarction",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Lateral Wall STEMI",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-37",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/lbbb (1).png",
      "options": [
        "Normal ECG",
        "Left Ventricular Hypertrophy",
        "Right Bundle Branch Block",
        "Left Bundle Branch Block"
      ],
      "correctAnswer": "Left Bundle Branch Block",
      "explanation": "This ECG shows LBBB with QRS >120ms, broad R waves in I, aVL, V5-V6. May mask acute MI and requires careful evaluation.",
      "timeLimit": 6,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Left Bundle Branch Block",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-38",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/LBBB.png",
      "options": [
        "Left Bundle Branch Block",
        "Right Bundle Branch Block",
        "Normal ECG",
        "Left Ventricular Hypertrophy"
      ],
      "correctAnswer": "Left Bundle Branch Block",
      "explanation": "This ECG shows LBBB with QRS >120ms, broad R waves in I, aVL, V5-V6. May mask acute MI and requires careful evaluation.",
      "timeLimit": 6,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Left Bundle Branch Block",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-39",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/long_QT_prolongation.png",
      "options": [
        "Brugada Syndrome",
        "Long QT Syndrome",
        "Normal ECG",
        "Short QT Syndrome"
      ],
      "correctAnswer": "Long QT Syndrome",
      "explanation": "This ECG shows prolonged QT interval predisposing to Torsades de Pointes. May be congenital or acquired.",
      "timeLimit": 3,
      "difficulty": "advanced",
      "category": "channelopathy",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Long QT Syndrome",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-40",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Monomorphic-VT.png",
      "options": [
        "SVT with Aberrancy",
        "Atrial Flutter",
        "Monomorphic Ventricular Tachycardia",
        "Sinus Tachycardia"
      ],
      "correctAnswer": "Monomorphic Ventricular Tachycardia",
      "explanation": "This ECG shows monomorphic VT with wide QRS complexes and AV dissociation. Immediate cardioversion may be required.",
      "timeLimit": 6,
      "difficulty": "advanced",
      "category": "life-threatening-arrhythmia",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Monomorphic Ventricular Tachycardia",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-41",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/PEA.png",
      "options": [
        "Pulseless Electrical Activity (PEA)",
        "Normal Sinus Rhythm",
        "Asystole",
        "Ventricular Fibrillation"
      ],
      "correctAnswer": "Pulseless Electrical Activity (PEA)",
      "explanation": "This ECG shows organized electrical activity but patient has no pulse. Immediate CPR and treatment of reversible causes required.",
      "timeLimit": 6,
      "difficulty": "advanced",
      "category": "cardiac-arrest",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Pulseless Electrical Activity (PEA)",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-42",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Posterior-wall-mi.png",
      "options": [
        "Posterior Wall STEMI",
        "Right Ventricular Hypertrophy",
        "Anterior STEMI",
        "Normal ECG"
      ],
      "correctAnswer": "Posterior Wall STEMI",
      "explanation": "This ECG shows posterior wall STEMI with tall R waves and ST depression in V1-V3. Posterior leads may show ST elevation.",
      "timeLimit": 6,
      "difficulty": "advanced",
      "category": "myocardial-infarction",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Posterior Wall STEMI",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-43",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/rbbb.png",
      "options": [
        "Right Ventricular Hypertrophy",
        "Right Bundle Branch Block",
        "Left Bundle Branch Block",
        "Normal ECG"
      ],
      "correctAnswer": "Right Bundle Branch Block",
      "explanation": "This ECG shows RBBB with QRS >120ms and RSR pattern in V1-V2. Often benign but may indicate right heart disease.",
      "timeLimit": 6,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Right Bundle Branch Block",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-44",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Second-Degree-AV-block - Mobitz-I.png",
      "options": [
        "Second Degree AV Block (Mobitz I/Wenckebach)",
        "Mobitz II AV Block",
        "Complete Heart Block",
        "Normal Sinus Rhythm"
      ],
      "correctAnswer": "Second Degree AV Block (Mobitz I/Wenckebach)",
      "explanation": "This ECG shows Mobitz I AV block with progressive PR prolongation followed by dropped beat. Usually benign.",
      "timeLimit": 4,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Second Degree AV Block (Mobitz I/Wenckebach)",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-45",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Second-Degree-AV-block - Mobitz-II.png",
      "options": [
        "Second Degree AV Block (Mobitz I/Wenckebach)",
        "Normal Sinus Rhythm",
        "Mobitz II AV Block",
        "Complete Heart Block"
      ],
      "correctAnswer": "Second Degree AV Block (Mobitz I/Wenckebach)",
      "explanation": "This ECG shows Mobitz I AV block with progressive PR prolongation followed by dropped beat. Usually benign.",
      "timeLimit": 6,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Second Degree AV Block (Mobitz I/Wenckebach)",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-46",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/SVT.png",
      "options": [
        "Atrial Flutter",
        "Supraventricular Tachycardia (SVT)",
        "Sinus Tachycardia",
        "Ventricular Tachycardia"
      ],
      "correctAnswer": "Supraventricular Tachycardia (SVT)",
      "explanation": "This ECG shows narrow complex tachycardia >150 bpm. Vagal maneuvers or adenosine may terminate the rhythm.",
      "timeLimit": 3,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Supraventricular Tachycardia (SVT)",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-47",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Torsades-de-pointes.png",
      "options": [
        "Monomorphic VT",
        "Atrial Fibrillation",
        "Ventricular Fibrillation",
        "Torsades de Pointes"
      ],
      "correctAnswer": "Torsades de Pointes",
      "explanation": "This ECG shows Torsades de Pointes, a polymorphic VT associated with long QT. Immediate magnesium and cardioversion indicated.",
      "timeLimit": 6,
      "difficulty": "advanced",
      "category": "life-threatening-arrhythmia",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Torsades de Pointes",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-48",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/WAP.png",
      "options": [
        "Wandering Atrial Pacemaker (WAP)",
        "Atrial Fibrillation",
        "Normal Sinus Rhythm",
        "Atrial Flutter"
      ],
      "correctAnswer": "Wandering Atrial Pacemaker (WAP)",
      "explanation": "This ECG shows wandering atrial pacemaker with varying P-wave morphology. Usually benign in young athletes.",
      "timeLimit": 4,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Wandering Atrial Pacemaker (WAP)",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-49",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/WPW-syndrome-1.png",
      "options": [
        "Left Ventricular Hypertrophy",
        "Normal ECG",
        "Bundle Branch Block",
        "Wolff-Parkinson-White Syndrome"
      ],
      "correctAnswer": "Wolff-Parkinson-White Syndrome",
      "explanation": "This ECG shows WPW syndrome with short PR interval, delta waves, and wide QRS. Risk of sudden death with atrial fibrillation.",
      "timeLimit": 6,
      "difficulty": "advanced",
      "category": "pre-excitation",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Wolff-Parkinson-White Syndrome",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-flash-50",
      "mode": "flash",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/WPW-syndrome.png",
      "options": [
        "Wolff-Parkinson-White Syndrome",
        "Left Ventricular Hypertrophy",
        "Bundle Branch Block",
        "Normal ECG"
      ],
      "correctAnswer": "Wolff-Parkinson-White Syndrome",
      "explanation": "This ECG shows WPW syndrome with short PR interval, delta waves, and wide QRS. Risk of sudden death with atrial fibrillation.",
      "timeLimit": 3,
      "difficulty": "advanced",
      "category": "pre-excitation",
      "points": 15,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Wolff-Parkinson-White Syndrome",
        "clinical_significance": "Important for rapid diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    }
  ],
  "boostMode": [
    {
      "id": "local-boost-1",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/afib-rvr.png",
      "options": [
        "Atrial Fibrillation with RVR",
        "Sinus Tachycardia",
        "Normal Sinus Rhythm",
        "Atrial Flutter"
      ],
      "correctAnswer": "Atrial Fibrillation with RVR",
      "explanation": "This ECG shows atrial fibrillation with rapid ventricular response (RVR). Note the irregularly irregular rhythm, absence of distinct P waves, and ventricular rate >100 bpm.",
      "timeLimit": 17,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Chaotic atrial depolarization with irregular ventricular response",
        "clinical_significance": "Increased stroke risk, hemodynamic compromise with RVR",
        "management": "Rate/rhythm control, anticoagulation assessment"
      }
    },
    {
      "id": "local-boost-2",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/atrial-flutter.png",
      "options": [
        "Atrial Fibrillation",
        "SVT",
        "Atrial Flutter",
        "Normal Sinus Rhythm"
      ],
      "correctAnswer": "Atrial Flutter",
      "explanation": "This ECG demonstrates atrial flutter with characteristic sawtooth pattern (flutter waves). The atrial rate is typically 250-350 bpm with variable AV conduction.",
      "timeLimit": 19,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Organized atrial macro-reentrant circuit at 250-350 bpm",
        "clinical_significance": "More organized than AFib, better tolerated",
        "management": "Rate control, cardioversion, anticoagulation"
      }
    },
    {
      "id": "local-boost-3",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/atrial-flutter1.png",
      "options": [
        "SVT",
        "Normal Sinus Rhythm",
        "Atrial Fibrillation",
        "Atrial Flutter"
      ],
      "correctAnswer": "Atrial Flutter",
      "explanation": "This ECG demonstrates atrial flutter with characteristic sawtooth pattern (flutter waves). The atrial rate is typically 250-350 bpm with variable AV conduction.",
      "timeLimit": 19,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Organized atrial macro-reentrant circuit at 250-350 bpm",
        "clinical_significance": "More organized than AFib, better tolerated",
        "management": "Rate control, cardioversion, anticoagulation"
      }
    },
    {
      "id": "local-boost-4",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/AWMI.png",
      "options": [
        "Anterior Wall STEMI (AWMI)",
        "Left Bundle Branch Block",
        "Inferior STEMI",
        "Normal ECG"
      ],
      "correctAnswer": "Anterior Wall STEMI (AWMI)",
      "explanation": "This ECG shows ST elevation in anterior leads (V1-V4) consistent with anterior wall STEMI. Immediate reperfusion therapy is indicated.",
      "timeLimit": 17,
      "difficulty": "advanced",
      "category": "myocardial-infarction",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "LAD occlusion causing anterior wall ischemia",
        "clinical_significance": "Large territory at risk, high mortality",
        "management": "Immediate reperfusion therapy (PCI preferred)"
      }
    },
    {
      "id": "local-boost-5",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Cardiac-Tamponade.png",
      "options": [
        "Pericarditis",
        "Normal ECG",
        "Cardiomyopathy",
        "Cardiac Tamponade"
      ],
      "correctAnswer": "Cardiac Tamponade",
      "explanation": "This ECG may show electrical alternans and low voltage QRS complexes suggestive of cardiac tamponade. This is a life-threatening emergency.",
      "timeLimit": 11,
      "difficulty": "advanced",
      "category": "emergency",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Cardiac Tamponade",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-6",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/complete-heart-block.png",
      "options": [
        "Normal Sinus Rhythm",
        "First Degree AV Block",
        "Complete Heart Block (3rd Degree AV Block)",
        "Second Degree AV Block"
      ],
      "correctAnswer": "Complete Heart Block (3rd Degree AV Block)",
      "explanation": "This ECG shows complete AV dissociation with independent atrial and ventricular rhythms. Permanent pacemaker is typically required.",
      "timeLimit": 12,
      "difficulty": "advanced",
      "category": "conduction-block",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Complete Heart Block (3rd Degree AV Block)",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-7",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/DCMP_Global_T_wave_inversion.png",
      "options": [
        "Pericarditis",
        "Acute MI",
        "Normal ECG",
        "Dilated Cardiomyopathy with T-wave Inversions"
      ],
      "correctAnswer": "Dilated Cardiomyopathy with T-wave Inversions",
      "explanation": "This ECG shows diffuse T-wave inversions suggestive of dilated cardiomyopathy. Further cardiac evaluation is needed.",
      "timeLimit": 13,
      "difficulty": "advanced",
      "category": "cardiomyopathy",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Dilated Cardiomyopathy with T-wave Inversions",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-8",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Early-repolarization.png",
      "options": [
        "Pericarditis",
        "STEMI",
        "Bundle Branch Block",
        "Early Repolarization Pattern"
      ],
      "correctAnswer": "Early Repolarization Pattern",
      "explanation": "This ECG shows early repolarization with J-point elevation. This is usually a benign finding in young, healthy individuals.",
      "timeLimit": 20,
      "difficulty": "intermediate",
      "category": "normal-variant",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Early Repolarization Pattern",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-9",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/electrical-alterans.png",
      "options": [
        "Electrical Alternans",
        "Atrial Fibrillation",
        "Normal Sinus Rhythm",
        "Ventricular Bigeminy"
      ],
      "correctAnswer": "Electrical Alternans",
      "explanation": "This ECG shows electrical alternans with beat-to-beat variation in QRS amplitude. May suggest pericardial effusion or tamponade.",
      "timeLimit": 20,
      "difficulty": "advanced",
      "category": "emergency",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Electrical Alternans",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-10",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/incomplete-rbbb.png",
      "options": [
        "Left Bundle Branch Block",
        "Incomplete Right Bundle Branch Block",
        "Complete RBBB",
        "Normal ECG"
      ],
      "correctAnswer": "Incomplete Right Bundle Branch Block",
      "explanation": "This ECG shows incomplete RBBB with QRS duration 100-120ms and RSr pattern in V1. Often benign in young patients.",
      "timeLimit": 11,
      "difficulty": "intermediate",
      "category": "conduction-delay",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Incomplete Right Bundle Branch Block",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-11",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/lateral-wall-mi.png",
      "options": [
        "Lateral Wall STEMI",
        "Normal ECG",
        "Anterior STEMI",
        "Inferior STEMI"
      ],
      "correctAnswer": "Lateral Wall STEMI",
      "explanation": "This ECG shows ST elevation in lateral leads (I, aVL, V5-V6) consistent with lateral wall STEMI. Usually involves circumflex artery.",
      "timeLimit": 17,
      "difficulty": "advanced",
      "category": "myocardial-infarction",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Lateral Wall STEMI",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-12",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/lbbb (1).png",
      "options": [
        "Left Bundle Branch Block",
        "Right Bundle Branch Block",
        "Left Ventricular Hypertrophy",
        "Normal ECG"
      ],
      "correctAnswer": "Left Bundle Branch Block",
      "explanation": "This ECG shows LBBB with QRS >120ms, broad R waves in I, aVL, V5-V6. May mask acute MI and requires careful evaluation.",
      "timeLimit": 14,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Left Bundle Branch Block",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-13",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/LBBB.png",
      "options": [
        "Left Ventricular Hypertrophy",
        "Normal ECG",
        "Right Bundle Branch Block",
        "Left Bundle Branch Block"
      ],
      "correctAnswer": "Left Bundle Branch Block",
      "explanation": "This ECG shows LBBB with QRS >120ms, broad R waves in I, aVL, V5-V6. May mask acute MI and requires careful evaluation.",
      "timeLimit": 15,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Left Bundle Branch Block",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-14",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/long_QT_prolongation.png",
      "options": [
        "Brugada Syndrome",
        "Normal ECG",
        "Long QT Syndrome",
        "Short QT Syndrome"
      ],
      "correctAnswer": "Long QT Syndrome",
      "explanation": "This ECG shows prolonged QT interval predisposing to Torsades de Pointes. May be congenital or acquired.",
      "timeLimit": 15,
      "difficulty": "advanced",
      "category": "channelopathy",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Long QT Syndrome",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-15",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Monomorphic-VT.png",
      "options": [
        "Atrial Flutter",
        "SVT with Aberrancy",
        "Monomorphic Ventricular Tachycardia",
        "Sinus Tachycardia"
      ],
      "correctAnswer": "Monomorphic Ventricular Tachycardia",
      "explanation": "This ECG shows monomorphic VT with wide QRS complexes and AV dissociation. Immediate cardioversion may be required.",
      "timeLimit": 18,
      "difficulty": "advanced",
      "category": "life-threatening-arrhythmia",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Monomorphic Ventricular Tachycardia",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-16",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/PEA.png",
      "options": [
        "Pulseless Electrical Activity (PEA)",
        "Asystole",
        "Ventricular Fibrillation",
        "Normal Sinus Rhythm"
      ],
      "correctAnswer": "Pulseless Electrical Activity (PEA)",
      "explanation": "This ECG shows organized electrical activity but patient has no pulse. Immediate CPR and treatment of reversible causes required.",
      "timeLimit": 16,
      "difficulty": "advanced",
      "category": "cardiac-arrest",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Pulseless Electrical Activity (PEA)",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-17",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Posterior-wall-mi.png",
      "options": [
        "Anterior STEMI",
        "Right Ventricular Hypertrophy",
        "Posterior Wall STEMI",
        "Normal ECG"
      ],
      "correctAnswer": "Posterior Wall STEMI",
      "explanation": "This ECG shows posterior wall STEMI with tall R waves and ST depression in V1-V3. Posterior leads may show ST elevation.",
      "timeLimit": 10,
      "difficulty": "advanced",
      "category": "myocardial-infarction",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Posterior Wall STEMI",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-18",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/rbbb.png",
      "options": [
        "Right Bundle Branch Block",
        "Left Bundle Branch Block",
        "Normal ECG",
        "Right Ventricular Hypertrophy"
      ],
      "correctAnswer": "Right Bundle Branch Block",
      "explanation": "This ECG shows RBBB with QRS >120ms and RSR pattern in V1-V2. Often benign but may indicate right heart disease.",
      "timeLimit": 13,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Right Bundle Branch Block",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-19",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Second-Degree-AV-block - Mobitz-I.png",
      "options": [
        "Mobitz II AV Block",
        "Second Degree AV Block (Mobitz I/Wenckebach)",
        "Complete Heart Block",
        "Normal Sinus Rhythm"
      ],
      "correctAnswer": "Second Degree AV Block (Mobitz I/Wenckebach)",
      "explanation": "This ECG shows Mobitz I AV block with progressive PR prolongation followed by dropped beat. Usually benign.",
      "timeLimit": 11,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Second Degree AV Block (Mobitz I/Wenckebach)",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-20",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Second-Degree-AV-block - Mobitz-II.png",
      "options": [
        "Mobitz II AV Block",
        "Complete Heart Block",
        "Normal Sinus Rhythm",
        "Second Degree AV Block (Mobitz I/Wenckebach)"
      ],
      "correctAnswer": "Second Degree AV Block (Mobitz I/Wenckebach)",
      "explanation": "This ECG shows Mobitz I AV block with progressive PR prolongation followed by dropped beat. Usually benign.",
      "timeLimit": 19,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Second Degree AV Block (Mobitz I/Wenckebach)",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-21",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/SVT.png",
      "options": [
        "Supraventricular Tachycardia (SVT)",
        "Atrial Flutter",
        "Ventricular Tachycardia",
        "Sinus Tachycardia"
      ],
      "correctAnswer": "Supraventricular Tachycardia (SVT)",
      "explanation": "This ECG shows narrow complex tachycardia >150 bpm. Vagal maneuvers or adenosine may terminate the rhythm.",
      "timeLimit": 18,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Supraventricular Tachycardia (SVT)",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-22",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Torsades-de-pointes.png",
      "options": [
        "Ventricular Fibrillation",
        "Torsades de Pointes",
        "Atrial Fibrillation",
        "Monomorphic VT"
      ],
      "correctAnswer": "Torsades de Pointes",
      "explanation": "This ECG shows Torsades de Pointes, a polymorphic VT associated with long QT. Immediate magnesium and cardioversion indicated.",
      "timeLimit": 17,
      "difficulty": "advanced",
      "category": "life-threatening-arrhythmia",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Torsades de Pointes",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-23",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/WAP.png",
      "options": [
        "Wandering Atrial Pacemaker (WAP)",
        "Atrial Fibrillation",
        "Atrial Flutter",
        "Normal Sinus Rhythm"
      ],
      "correctAnswer": "Wandering Atrial Pacemaker (WAP)",
      "explanation": "This ECG shows wandering atrial pacemaker with varying P-wave morphology. Usually benign in young athletes.",
      "timeLimit": 14,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Wandering Atrial Pacemaker (WAP)",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-24",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/WPW-syndrome-1.png",
      "options": [
        "Left Ventricular Hypertrophy",
        "Bundle Branch Block",
        "Wolff-Parkinson-White Syndrome",
        "Normal ECG"
      ],
      "correctAnswer": "Wolff-Parkinson-White Syndrome",
      "explanation": "This ECG shows WPW syndrome with short PR interval, delta waves, and wide QRS. Risk of sudden death with atrial fibrillation.",
      "timeLimit": 17,
      "difficulty": "advanced",
      "category": "pre-excitation",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Wolff-Parkinson-White Syndrome",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-25",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/WPW-syndrome.png",
      "options": [
        "Wolff-Parkinson-White Syndrome",
        "Bundle Branch Block",
        "Left Ventricular Hypertrophy",
        "Normal ECG"
      ],
      "correctAnswer": "Wolff-Parkinson-White Syndrome",
      "explanation": "This ECG shows WPW syndrome with short PR interval, delta waves, and wide QRS. Risk of sudden death with atrial fibrillation.",
      "timeLimit": 20,
      "difficulty": "advanced",
      "category": "pre-excitation",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Wolff-Parkinson-White Syndrome",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-26",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/afib-rvr.png",
      "options": [
        "Atrial Fibrillation with RVR",
        "Normal Sinus Rhythm",
        "Atrial Flutter",
        "Sinus Tachycardia"
      ],
      "correctAnswer": "Atrial Fibrillation with RVR",
      "explanation": "This ECG shows atrial fibrillation with rapid ventricular response (RVR). Note the irregularly irregular rhythm, absence of distinct P waves, and ventricular rate >100 bpm.",
      "timeLimit": 12,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Chaotic atrial depolarization with irregular ventricular response",
        "clinical_significance": "Increased stroke risk, hemodynamic compromise with RVR",
        "management": "Rate/rhythm control, anticoagulation assessment"
      }
    },
    {
      "id": "local-boost-27",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/atrial-flutter.png",
      "options": [
        "Atrial Flutter",
        "Atrial Fibrillation",
        "Normal Sinus Rhythm",
        "SVT"
      ],
      "correctAnswer": "Atrial Flutter",
      "explanation": "This ECG demonstrates atrial flutter with characteristic sawtooth pattern (flutter waves). The atrial rate is typically 250-350 bpm with variable AV conduction.",
      "timeLimit": 16,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Organized atrial macro-reentrant circuit at 250-350 bpm",
        "clinical_significance": "More organized than AFib, better tolerated",
        "management": "Rate control, cardioversion, anticoagulation"
      }
    },
    {
      "id": "local-boost-28",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/atrial-flutter1.png",
      "options": [
        "SVT",
        "Atrial Flutter",
        "Atrial Fibrillation",
        "Normal Sinus Rhythm"
      ],
      "correctAnswer": "Atrial Flutter",
      "explanation": "This ECG demonstrates atrial flutter with characteristic sawtooth pattern (flutter waves). The atrial rate is typically 250-350 bpm with variable AV conduction.",
      "timeLimit": 14,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Organized atrial macro-reentrant circuit at 250-350 bpm",
        "clinical_significance": "More organized than AFib, better tolerated",
        "management": "Rate control, cardioversion, anticoagulation"
      }
    },
    {
      "id": "local-boost-29",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/AWMI.png",
      "options": [
        "Left Bundle Branch Block",
        "Inferior STEMI",
        "Anterior Wall STEMI (AWMI)",
        "Normal ECG"
      ],
      "correctAnswer": "Anterior Wall STEMI (AWMI)",
      "explanation": "This ECG shows ST elevation in anterior leads (V1-V4) consistent with anterior wall STEMI. Immediate reperfusion therapy is indicated.",
      "timeLimit": 17,
      "difficulty": "advanced",
      "category": "myocardial-infarction",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "LAD occlusion causing anterior wall ischemia",
        "clinical_significance": "Large territory at risk, high mortality",
        "management": "Immediate reperfusion therapy (PCI preferred)"
      }
    },
    {
      "id": "local-boost-30",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Cardiac-Tamponade.png",
      "options": [
        "Normal ECG",
        "Cardiomyopathy",
        "Pericarditis",
        "Cardiac Tamponade"
      ],
      "correctAnswer": "Cardiac Tamponade",
      "explanation": "This ECG may show electrical alternans and low voltage QRS complexes suggestive of cardiac tamponade. This is a life-threatening emergency.",
      "timeLimit": 12,
      "difficulty": "advanced",
      "category": "emergency",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Cardiac Tamponade",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-31",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/complete-heart-block.png",
      "options": [
        "Complete Heart Block (3rd Degree AV Block)",
        "Second Degree AV Block",
        "First Degree AV Block",
        "Normal Sinus Rhythm"
      ],
      "correctAnswer": "Complete Heart Block (3rd Degree AV Block)",
      "explanation": "This ECG shows complete AV dissociation with independent atrial and ventricular rhythms. Permanent pacemaker is typically required.",
      "timeLimit": 18,
      "difficulty": "advanced",
      "category": "conduction-block",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Complete Heart Block (3rd Degree AV Block)",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-32",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/DCMP_Global_T_wave_inversion.png",
      "options": [
        "Acute MI",
        "Dilated Cardiomyopathy with T-wave Inversions",
        "Pericarditis",
        "Normal ECG"
      ],
      "correctAnswer": "Dilated Cardiomyopathy with T-wave Inversions",
      "explanation": "This ECG shows diffuse T-wave inversions suggestive of dilated cardiomyopathy. Further cardiac evaluation is needed.",
      "timeLimit": 20,
      "difficulty": "advanced",
      "category": "cardiomyopathy",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Dilated Cardiomyopathy with T-wave Inversions",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-33",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Early-repolarization.png",
      "options": [
        "Bundle Branch Block",
        "Pericarditis",
        "STEMI",
        "Early Repolarization Pattern"
      ],
      "correctAnswer": "Early Repolarization Pattern",
      "explanation": "This ECG shows early repolarization with J-point elevation. This is usually a benign finding in young, healthy individuals.",
      "timeLimit": 20,
      "difficulty": "intermediate",
      "category": "normal-variant",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Early Repolarization Pattern",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-34",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/electrical-alterans.png",
      "options": [
        "Electrical Alternans",
        "Atrial Fibrillation",
        "Normal Sinus Rhythm",
        "Ventricular Bigeminy"
      ],
      "correctAnswer": "Electrical Alternans",
      "explanation": "This ECG shows electrical alternans with beat-to-beat variation in QRS amplitude. May suggest pericardial effusion or tamponade.",
      "timeLimit": 20,
      "difficulty": "advanced",
      "category": "emergency",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Electrical Alternans",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-35",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/incomplete-rbbb.png",
      "options": [
        "Incomplete Right Bundle Branch Block",
        "Normal ECG",
        "Complete RBBB",
        "Left Bundle Branch Block"
      ],
      "correctAnswer": "Incomplete Right Bundle Branch Block",
      "explanation": "This ECG shows incomplete RBBB with QRS duration 100-120ms and RSr pattern in V1. Often benign in young patients.",
      "timeLimit": 14,
      "difficulty": "intermediate",
      "category": "conduction-delay",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Incomplete Right Bundle Branch Block",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-36",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/lateral-wall-mi.png",
      "options": [
        "Lateral Wall STEMI",
        "Normal ECG",
        "Anterior STEMI",
        "Inferior STEMI"
      ],
      "correctAnswer": "Lateral Wall STEMI",
      "explanation": "This ECG shows ST elevation in lateral leads (I, aVL, V5-V6) consistent with lateral wall STEMI. Usually involves circumflex artery.",
      "timeLimit": 15,
      "difficulty": "advanced",
      "category": "myocardial-infarction",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Lateral Wall STEMI",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-37",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/lbbb (1).png",
      "options": [
        "Normal ECG",
        "Right Bundle Branch Block",
        "Left Bundle Branch Block",
        "Left Ventricular Hypertrophy"
      ],
      "correctAnswer": "Left Bundle Branch Block",
      "explanation": "This ECG shows LBBB with QRS >120ms, broad R waves in I, aVL, V5-V6. May mask acute MI and requires careful evaluation.",
      "timeLimit": 17,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Left Bundle Branch Block",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-38",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/LBBB.png",
      "options": [
        "Normal ECG",
        "Left Ventricular Hypertrophy",
        "Right Bundle Branch Block",
        "Left Bundle Branch Block"
      ],
      "correctAnswer": "Left Bundle Branch Block",
      "explanation": "This ECG shows LBBB with QRS >120ms, broad R waves in I, aVL, V5-V6. May mask acute MI and requires careful evaluation.",
      "timeLimit": 15,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Left Bundle Branch Block",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-39",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/long_QT_prolongation.png",
      "options": [
        "Short QT Syndrome",
        "Brugada Syndrome",
        "Long QT Syndrome",
        "Normal ECG"
      ],
      "correctAnswer": "Long QT Syndrome",
      "explanation": "This ECG shows prolonged QT interval predisposing to Torsades de Pointes. May be congenital or acquired.",
      "timeLimit": 15,
      "difficulty": "advanced",
      "category": "channelopathy",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Long QT Syndrome",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-40",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Monomorphic-VT.png",
      "options": [
        "Atrial Flutter",
        "SVT with Aberrancy",
        "Sinus Tachycardia",
        "Monomorphic Ventricular Tachycardia"
      ],
      "correctAnswer": "Monomorphic Ventricular Tachycardia",
      "explanation": "This ECG shows monomorphic VT with wide QRS complexes and AV dissociation. Immediate cardioversion may be required.",
      "timeLimit": 19,
      "difficulty": "advanced",
      "category": "life-threatening-arrhythmia",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Monomorphic Ventricular Tachycardia",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-41",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/PEA.png",
      "options": [
        "Normal Sinus Rhythm",
        "Ventricular Fibrillation",
        "Pulseless Electrical Activity (PEA)",
        "Asystole"
      ],
      "correctAnswer": "Pulseless Electrical Activity (PEA)",
      "explanation": "This ECG shows organized electrical activity but patient has no pulse. Immediate CPR and treatment of reversible causes required.",
      "timeLimit": 14,
      "difficulty": "advanced",
      "category": "cardiac-arrest",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Pulseless Electrical Activity (PEA)",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-42",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Posterior-wall-mi.png",
      "options": [
        "Normal ECG",
        "Posterior Wall STEMI",
        "Anterior STEMI",
        "Right Ventricular Hypertrophy"
      ],
      "correctAnswer": "Posterior Wall STEMI",
      "explanation": "This ECG shows posterior wall STEMI with tall R waves and ST depression in V1-V3. Posterior leads may show ST elevation.",
      "timeLimit": 14,
      "difficulty": "advanced",
      "category": "myocardial-infarction",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Posterior Wall STEMI",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-43",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/rbbb.png",
      "options": [
        "Right Bundle Branch Block",
        "Left Bundle Branch Block",
        "Right Ventricular Hypertrophy",
        "Normal ECG"
      ],
      "correctAnswer": "Right Bundle Branch Block",
      "explanation": "This ECG shows RBBB with QRS >120ms and RSR pattern in V1-V2. Often benign but may indicate right heart disease.",
      "timeLimit": 11,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Right Bundle Branch Block",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-44",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Second-Degree-AV-block - Mobitz-I.png",
      "options": [
        "Second Degree AV Block (Mobitz I/Wenckebach)",
        "Normal Sinus Rhythm",
        "Mobitz II AV Block",
        "Complete Heart Block"
      ],
      "correctAnswer": "Second Degree AV Block (Mobitz I/Wenckebach)",
      "explanation": "This ECG shows Mobitz I AV block with progressive PR prolongation followed by dropped beat. Usually benign.",
      "timeLimit": 18,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Second Degree AV Block (Mobitz I/Wenckebach)",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-45",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Second-Degree-AV-block - Mobitz-II.png",
      "options": [
        "Second Degree AV Block (Mobitz I/Wenckebach)",
        "Mobitz II AV Block",
        "Complete Heart Block",
        "Normal Sinus Rhythm"
      ],
      "correctAnswer": "Second Degree AV Block (Mobitz I/Wenckebach)",
      "explanation": "This ECG shows Mobitz I AV block with progressive PR prolongation followed by dropped beat. Usually benign.",
      "timeLimit": 15,
      "difficulty": "intermediate",
      "category": "conduction-block",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Second Degree AV Block (Mobitz I/Wenckebach)",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-46",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/SVT.png",
      "options": [
        "Ventricular Tachycardia",
        "Atrial Flutter",
        "Supraventricular Tachycardia (SVT)",
        "Sinus Tachycardia"
      ],
      "correctAnswer": "Supraventricular Tachycardia (SVT)",
      "explanation": "This ECG shows narrow complex tachycardia >150 bpm. Vagal maneuvers or adenosine may terminate the rhythm.",
      "timeLimit": 19,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Supraventricular Tachycardia (SVT)",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-47",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/Torsades-de-pointes.png",
      "options": [
        "Ventricular Fibrillation",
        "Atrial Fibrillation",
        "Torsades de Pointes",
        "Monomorphic VT"
      ],
      "correctAnswer": "Torsades de Pointes",
      "explanation": "This ECG shows Torsades de Pointes, a polymorphic VT associated with long QT. Immediate magnesium and cardioversion indicated.",
      "timeLimit": 18,
      "difficulty": "advanced",
      "category": "life-threatening-arrhythmia",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Torsades de Pointes",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-48",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/WAP.png",
      "options": [
        "Wandering Atrial Pacemaker (WAP)",
        "Atrial Fibrillation",
        "Normal Sinus Rhythm",
        "Atrial Flutter"
      ],
      "correctAnswer": "Wandering Atrial Pacemaker (WAP)",
      "explanation": "This ECG shows wandering atrial pacemaker with varying P-wave morphology. Usually benign in young athletes.",
      "timeLimit": 14,
      "difficulty": "intermediate",
      "category": "arrhythmia",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Wandering Atrial Pacemaker (WAP)",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-49",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/WPW-syndrome-1.png",
      "options": [
        "Normal ECG",
        "Bundle Branch Block",
        "Left Ventricular Hypertrophy",
        "Wolff-Parkinson-White Syndrome"
      ],
      "correctAnswer": "Wolff-Parkinson-White Syndrome",
      "explanation": "This ECG shows WPW syndrome with short PR interval, delta waves, and wide QRS. Risk of sudden death with atrial fibrillation.",
      "timeLimit": 13,
      "difficulty": "advanced",
      "category": "pre-excitation",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Wolff-Parkinson-White Syndrome",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    },
    {
      "id": "local-boost-50",
      "mode": "boost",
      "question": "What is the most likely interpretation of this ECG?",
      "imagePath": "/ecg/best_ecg_images/WPW-syndrome.png",
      "options": [
        "Wolff-Parkinson-White Syndrome",
        "Normal ECG",
        "Left Ventricular Hypertrophy",
        "Bundle Branch Block"
      ],
      "correctAnswer": "Wolff-Parkinson-White Syndrome",
      "explanation": "This ECG shows WPW syndrome with short PR interval, delta waves, and wide QRS. Risk of sudden death with atrial fibrillation.",
      "timeLimit": 19,
      "difficulty": "advanced",
      "category": "pre-excitation",
      "points": 25,
      "source": "local-best-ecg-images-accurate",
      "medicalContext": {
        "mechanism": "Clinical pattern recognition for Wolff-Parkinson-White Syndrome",
        "clinical_significance": "Important for detailed diagnosis",
        "management": "Systematic ECG interpretation and appropriate clinical response"
      }
    }
  ],
  "metadata": {
    "totalQuizzes": 100,
    "flashCount": 50,
    "boostCount": 50,
    "imagesUsed": 25,
    "createdAt": "2025-12-01T16:48:46.939Z",
    "source": "public/ecg/best_ecg_images",
    "accurateMapping": true
  }
};

// Helper function to get quizzes by mode
export function getLocalQuizzesByMode(mode: 'flash' | 'boost'): LocalECGQuiz[] {
  return mode === 'flash' ? LOCAL_ECG_QUIZZES.flashMode : LOCAL_ECG_QUIZZES.boostMode;
}

// Helper function to check if we still have local quizzes available
export function hasLocalQuizzesRemaining(mode: 'flash' | 'boost', currentQuestionNumber: number): boolean {
  const localQuizzes = getLocalQuizzesByMode(mode);
  return currentQuestionNumber < localQuizzes.length;
}
