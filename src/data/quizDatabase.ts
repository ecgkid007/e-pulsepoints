// ECG Quiz Database - 60 Quizzes (5 per series)
// 12 Series: heart-anatomy, stemi, nstemi, arrhythmias, bundle-blocks, electrolytes,
// advanced-ecg, pediatric-ecg, pacemakers, quick-tips, case-studies, exam-prep

import { ReelQuiz } from '@/types/reelQuiz';

// Omit fields that will be added during Firestore upload (id, createdAt, updatedAt)
export const quizDatabase: Omit<ReelQuiz, 'id' | 'createdAt' | 'updatedAt'>[] = [
  // HEART ANATOMY (5 quizzes)
  {
    series: "heart-anatomy",
    question: "Which chamber of the heart pumps oxygenated blood to the entire body?",
    options: ["Right Atrium", "Left Atrium", "Right Ventricle", "Left Ventricle"],
    correctAnswer: 3,
    explanation: "The left ventricle is the most muscular chamber and pumps oxygen-rich blood through the aortic valve to supply the entire body via the systemic circulation.",
    xpReward: 50,
    gemsReward: 10,
    difficulty: "easy",
    order: 1
  },
  {
    series: "heart-anatomy",
    question: "What is the primary function of the sinoatrial (SA) node?",
    options: ["Pump blood", "Generate electrical impulses", "Filter blood", "Store oxygen"],
    correctAnswer: 1,
    explanation: "The SA node, located in the right atrium, is the heart's natural pacemaker. It generates electrical impulses that initiate each heartbeat at a rate of 60-100 bpm.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 2
  },
  {
    series: "heart-anatomy",
    question: "Which valve prevents backflow of blood from the left ventricle to the left atrium?",
    options: ["Tricuspid valve", "Pulmonary valve", "Mitral valve", "Aortic valve"],
    correctAnswer: 2,
    explanation: "The mitral (bicuspid) valve has two leaflets and sits between the left atrium and left ventricle. It closes during ventricular contraction to prevent regurgitation.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 3
  },
  {
    series: "heart-anatomy",
    question: "Which structure delays electrical conduction to allow the atria to contract before the ventricles?",
    options: ["Bundle of His", "Purkinje fibers", "AV node", "SA node"],
    correctAnswer: 2,
    explanation: "The AV (atrioventricular) node creates a brief delay (0.12-0.20 seconds) allowing complete atrial contraction and ventricular filling before ventricular depolarization begins.",
    xpReward: 70,
    gemsReward: 10,
    difficulty: "hard",
    order: 4
  },
  {
    series: "heart-anatomy",
    question: "What percentage of ventricular filling occurs during atrial contraction (atrial kick)?",
    options: ["10-15%", "20-30%", "40-50%", "60-70%"],
    correctAnswer: 1,
    explanation: "Atrial contraction contributes approximately 20-30% of ventricular filling. The remaining 70-80% occurs passively during diastole. Loss of atrial kick (as in atrial fibrillation) can significantly reduce cardiac output.",
    xpReward: 80,
    gemsReward: 10,
    difficulty: "hard",
    order: 5
  },

  // STEMI (5 quizzes)
  {
    series: "stemi",
    question: "What ECG change is the hallmark finding of a STEMI?",
    options: ["ST depression", "ST elevation", "T wave inversion", "Prolonged QT interval"],
    correctAnswer: 1,
    explanation: "ST segment elevation ≥1mm in two contiguous leads (≥2mm in precordial leads) is the defining characteristic of a STEMI, indicating transmural myocardial ischemia requiring immediate reperfusion therapy.",
    xpReward: 50,
    gemsReward: 10,
    difficulty: "easy",
    order: 1
  },
  {
    series: "stemi",
    question: "ST elevation in leads II, III, and aVF indicates which type of STEMI?",
    options: ["Anterior STEMI", "Lateral STEMI", "Inferior STEMI", "Posterior STEMI"],
    correctAnswer: 2,
    explanation: "Leads II, III, and aVF view the inferior wall of the left ventricle, supplied by the right coronary artery (or less commonly, the left circumflex). Reciprocal ST depression may be seen in leads I and aVL.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 2
  },
  {
    series: "stemi",
    question: "Which coronary artery is most commonly occluded in an anterior STEMI?",
    options: ["Right coronary artery", "Left circumflex artery", "Left anterior descending artery", "Posterior descending artery"],
    correctAnswer: 2,
    explanation: "The left anterior descending (LAD) artery supplies the anterior wall and septum. Occlusion causes ST elevation in V1-V4, with possible extension to V5-V6 in proximal LAD occlusions. This is the 'widowmaker' lesion.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 3
  },
  {
    series: "stemi",
    question: "What is the door-to-balloon time goal for primary PCI in STEMI patients?",
    options: ["30 minutes", "60 minutes", "90 minutes", "120 minutes"],
    correctAnswer: 2,
    explanation: "The American Heart Association recommends a door-to-balloon time of ≤90 minutes for primary PCI. If PCI is not available within 120 minutes, fibrinolytic therapy should be considered if no contraindications exist.",
    xpReward: 70,
    gemsReward: 10,
    difficulty: "hard",
    order: 4
  },
  {
    series: "stemi",
    question: "Tall R waves and ST depression in V1-V3 may indicate which type of MI?",
    options: ["Anterior MI", "Inferior MI", "Posterior MI", "Septal MI"],
    correctAnswer: 2,
    explanation: "Posterior MI shows 'reciprocal' changes in anterior leads (V1-V3): ST depression, tall R waves (mirror image of posterior ST elevation), and upright T waves. Confirm with posterior leads V7-V9 showing ST elevation.",
    xpReward: 80,
    gemsReward: 10,
    difficulty: "hard",
    order: 5
  },

  // NSTEMI (5 quizzes)
  {
    series: "nstemi",
    question: "What is the primary ECG difference between STEMI and NSTEMI?",
    options: ["NSTEMI has no ST elevation", "NSTEMI has deeper Q waves", "NSTEMI has wider QRS", "NSTEMI has faster heart rate"],
    correctAnswer: 0,
    explanation: "NSTEMI is characterized by cardiac enzyme elevation (troponin) without ST segment elevation. ECG may show ST depression, T wave inversion, or be normal. It represents partial thickness (subendocardial) ischemia.",
    xpReward: 50,
    gemsReward: 10,
    difficulty: "easy",
    order: 1
  },
  {
    series: "nstemi",
    question: "Which cardiac biomarker is most specific for diagnosing NSTEMI?",
    options: ["CK-MB", "Myoglobin", "Troponin", "BNP"],
    correctAnswer: 2,
    explanation: "Cardiac troponins (I and T) are highly specific for myocardial injury. They rise 3-4 hours post-infarction, peak at 24-48 hours, and remain elevated for 7-14 days. High-sensitivity troponin assays can detect earlier changes.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 2
  },
  {
    series: "nstemi",
    question: "ST depression in which leads suggests NSTEMI or posterior STEMI?",
    options: ["Leads II, III, aVF", "Leads V1-V3", "Leads I and aVL", "Leads V5-V6"],
    correctAnswer: 1,
    explanation: "ST depression in V1-V3 can indicate either anterior subendocardial ischemia (NSTEMI) or reciprocal changes from posterior STEMI. Check posterior leads (V7-V9) for ST elevation to confirm posterior STEMI.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 3
  },
  {
    series: "nstemi",
    question: "Which scoring system is used to risk-stratify patients with NSTEMI?",
    options: ["CHADS2 score", "Wells score", "TIMI score", "PERC rule"],
    correctAnswer: 2,
    explanation: "The TIMI (Thrombolysis In Myocardial Infarction) risk score predicts 14-day mortality and ischemic events in NSTEMI/unstable angina. Factors include age, cardiac markers, ST changes, and prior CAD history.",
    xpReward: 70,
    gemsReward: 10,
    difficulty: "hard",
    order: 4
  },
  {
    series: "nstemi",
    question: "What is Wellens' syndrome?",
    options: ["Deep Q waves in inferior leads", "Biphasic or deeply inverted T waves in V2-V3", "ST elevation in all leads", "Complete heart block"],
    correctAnswer: 1,
    explanation: "Wellens' syndrome shows characteristic T wave changes (biphasic or deeply inverted) in V2-V3 during pain-free periods, indicating critical LAD stenosis. Without intervention, 75% progress to large anterior MI within weeks.",
    xpReward: 80,
    gemsReward: 10,
    difficulty: "hard",
    order: 5
  },

  // ARRHYTHMIAS (5 quizzes)
  {
    series: "arrhythmias",
    question: "What is the normal heart rate range for sinus rhythm?",
    options: ["40-60 bpm", "60-100 bpm", "100-150 bpm", "150-200 bpm"],
    correctAnswer: 1,
    explanation: "Normal sinus rhythm originates from the SA node with a rate of 60-100 bpm. Rates below 60 bpm are bradycardia, and rates above 100 bpm are tachycardia.",
    xpReward: 50,
    gemsReward: 10,
    difficulty: "easy",
    order: 1
  },
  {
    series: "arrhythmias",
    question: "Which ECG feature distinguishes atrial fibrillation from other rhythms?",
    options: ["Wide QRS complexes", "Irregular rhythm with no P waves", "ST elevation", "Prolonged PR interval"],
    correctAnswer: 1,
    explanation: "Atrial fibrillation is characterized by an irregularly irregular rhythm with absent P waves (replaced by fibrillatory waves) and variable RR intervals. Ventricular rate is typically 120-180 bpm if untreated.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 2
  },
  {
    series: "arrhythmias",
    question: "What is the emergency treatment for unstable ventricular tachycardia?",
    options: ["Adenosine", "Atropine", "Synchronized cardioversion", "Aspirin"],
    correctAnswer: 2,
    explanation: "Unstable VT (with pulse but hypotensive, altered mental status, chest pain, or heart failure) requires immediate synchronized cardioversion starting at 100J. Pulseless VT is treated with unsynchronized defibrillation.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 3
  },
  {
    series: "arrhythmias",
    question: "What medication should be avoided in atrial fibrillation with Wolff-Parkinson-White syndrome?",
    options: ["Amiodarone", "Digoxin", "Metoprolol", "Both B and C"],
    correctAnswer: 3,
    explanation: "AV-nodal blocking agents (digoxin, beta-blockers, calcium channel blockers) can enhance conduction through the accessory pathway in WPW, potentially causing ventricular fibrillation. Use procainamide or amiodarone instead.",
    xpReward: 70,
    gemsReward: 10,
    difficulty: "hard",
    order: 4
  },
  {
    series: "arrhythmias",
    question: "What is the characteristic ECG finding in Torsades de Pointes?",
    options: ["Flat T waves", "Polymorphic VT with 'twisting' QRS complexes", "Delta waves", "Osborn waves"],
    correctAnswer: 1,
    explanation: "Torsades de Pointes ('twisting of the points') is a polymorphic VT where QRS complexes appear to twist around the baseline. It's associated with prolonged QT interval and treated with IV magnesium sulfate.",
    xpReward: 80,
    gemsReward: 10,
    difficulty: "hard",
    order: 5
  },

  // BUNDLE BLOCKS (5 quizzes)
  {
    series: "bundle-blocks",
    question: "What is the minimum QRS duration for a complete bundle branch block?",
    options: ["≥100 ms", "≥110 ms", "≥120 ms", "≥140 ms"],
    correctAnswer: 2,
    explanation: "A QRS duration ≥120 ms (3 small squares) indicates complete bundle branch block. Durations of 100-119 ms are considered incomplete bundle branch blocks.",
    xpReward: 50,
    gemsReward: 10,
    difficulty: "easy",
    order: 1
  },
  {
    series: "bundle-blocks",
    question: "In right bundle branch block (RBBB), what pattern is seen in V1?",
    options: ["RSR' pattern (M-shaped)", "QS pattern", "Notched S wave", "Delta wave"],
    correctAnswer: 0,
    explanation: "RBBB shows an RSR' ('rabbit ears' or M-shaped) pattern in V1-V2 due to delayed right ventricular depolarization. Remember: 'WiLLiaM MaRRoW' - W in V1 = LBBB, M in V1 = RBBB.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 2
  },
  {
    series: "bundle-blocks",
    question: "Which bundle branch block is more concerning for underlying heart disease?",
    options: ["Right bundle branch block", "Left bundle branch block", "Both are equally concerning", "Neither is concerning"],
    correctAnswer: 1,
    explanation: "Left bundle branch block (LBBB) is more commonly associated with underlying structural heart disease, including cardiomyopathy, MI, and heart failure. New LBBB may indicate acute MI (Sgarbossa criteria).",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 3
  },
  {
    series: "bundle-blocks",
    question: "What is the Sgarbossa criteria used for?",
    options: ["Diagnosing RBBB", "Diagnosing MI in the presence of LBBB", "Calculating QT interval", "Assessing heart failure severity"],
    correctAnswer: 1,
    explanation: "Sgarbossa criteria help diagnose acute MI when LBBB is present (which normally obscures ST changes). Score ≥3 points is highly specific: concordant ST elevation ≥1mm (5 pts), concordant ST depression in V1-V3 (3 pts), or discordant ST elevation ≥5mm (2 pts).",
    xpReward: 70,
    gemsReward: 10,
    difficulty: "hard",
    order: 4
  },
  {
    series: "bundle-blocks",
    question: "What rhythm disturbance can result from complete blockage of both bundle branches?",
    options: ["First-degree AV block", "Second-degree AV block", "Complete heart block", "Sinus arrest"],
    correctAnswer: 2,
    explanation: "Bifascicular block (RBBB + left anterior or posterior fascicular block) can progress to complete (third-degree) AV block if the remaining fascicle fails. This causes complete AV dissociation requiring pacemaker placement.",
    xpReward: 80,
    gemsReward: 10,
    difficulty: "hard",
    order: 5
  },

  // ELECTROLYTES (5 quizzes)
  {
    series: "electrolytes",
    question: "What ECG change is most commonly associated with hyperkalemia?",
    options: ["Prolonged QT interval", "Peaked T waves", "U waves", "Delta waves"],
    correctAnswer: 1,
    explanation: "Hyperkalemia causes tall, peaked (tented) T waves, typically the earliest ECG finding at K+ >5.5 mEq/L. As K+ increases, the PR interval prolongs, P waves flatten, QRS widens, and sine wave pattern develops (emergency!).",
    xpReward: 50,
    gemsReward: 10,
    difficulty: "easy",
    order: 1
  },
  {
    series: "electrolytes",
    question: "Which electrolyte abnormality prolongs the QT interval?",
    options: ["Hyperkalemia", "Hypercalcemia", "Hypokalemia", "Hypernatremia"],
    correctAnswer: 2,
    explanation: "Hypokalemia prolongs the QT interval and causes prominent U waves (especially in V2-V4), ST depression, and flattened T waves. This increases risk of Torsades de Pointes. Normal K+ is 3.5-5.0 mEq/L.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 2
  },
  {
    series: "electrolytes",
    question: "What is the ECG manifestation of severe hypercalcemia?",
    options: ["Prolonged QT interval", "Shortened QT interval", "Tall T waves", "ST elevation"],
    correctAnswer: 1,
    explanation: "Hypercalcemia shortens the QT interval by reducing the ST segment duration. Remember: 'Calcium is quick' (short QT). Severe cases (Ca++ >12 mg/dL) may cause J waves and arrhythmias.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 3
  },
  {
    series: "electrolytes",
    question: "Which ECG finding suggests hypomagnesemia?",
    options: ["Shortened PR interval", "Widened QRS", "Prolonged QT and Torsades de Pointes", "Tall R waves"],
    correctAnswer: 2,
    explanation: "Hypomagnesemia can prolong the QT interval and trigger Torsades de Pointes, especially when combined with hypokalemia. Magnesium is the treatment of choice for Torsades (2g IV over 15 minutes).",
    xpReward: 70,
    gemsReward: 10,
    difficulty: "hard",
    order: 4
  },
  {
    series: "electrolytes",
    question: "What is the emergency treatment for severe hyperkalemia with widened QRS?",
    options: ["IV furosemide only", "Calcium gluconate, insulin/dextrose, albuterol", "IV fluids and observation", "Aspirin and heparin"],
    correctAnswer: 1,
    explanation: "Severe hyperkalemia (K+ >6.5 with ECG changes) requires: 1) IV calcium gluconate (cardiac membrane stabilization), 2) Insulin + dextrose (shifts K+ intracellularly), 3) Albuterol nebulizer, 4) Consider dialysis. Sodium bicarbonate if acidotic.",
    xpReward: 80,
    gemsReward: 10,
    difficulty: "hard",
    order: 5
  },

  // ADVANCED ECG (5 quizzes)
  {
    series: "advanced-ecg",
    question: "What is the normal PR interval range?",
    options: ["0.08-0.10 seconds", "0.12-0.20 seconds", "0.24-0.30 seconds", "0.32-0.40 seconds"],
    correctAnswer: 1,
    explanation: "Normal PR interval is 120-200 ms (3-5 small squares), representing time from atrial depolarization through the AV node. PR >200 ms indicates first-degree AV block; PR <120 ms may suggest pre-excitation (WPW).",
    xpReward: 50,
    gemsReward: 10,
    difficulty: "easy",
    order: 1
  },
  {
    series: "advanced-ecg",
    question: "What does the J point represent on an ECG?",
    options: ["Start of ventricular depolarization", "Junction between QRS complex and ST segment", "Peak of T wave", "End of P wave"],
    correctAnswer: 1,
    explanation: "The J point (junction point) marks where the QRS complex ends and the ST segment begins. ST elevation/depression is measured from the J point. Early repolarization causes J point elevation in young, healthy individuals.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 2
  },
  {
    series: "advanced-ecg",
    question: "Which condition shows 'tombstone' ST elevations?",
    options: ["Pericarditis", "Early repolarization", "Acute transmural MI", "Left ventricular hypertrophy"],
    correctAnswer: 2,
    explanation: "Tombstone (hyperacute) ST elevations are dramatic, tall ST elevations seen in acute transmural MI, often proximal LAD occlusion. These represent severe ischemia requiring immediate revascularization (door-to-balloon <90 min).",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 3
  },
  {
    series: "advanced-ecg",
    question: "What is the significance of a Delta wave on ECG?",
    options: ["Normal finding in athletes", "Indicates pre-excitation syndrome (e.g., WPW)", "Sign of hyperkalemia", "Marker of left ventricular hypertrophy"],
    correctAnswer: 1,
    explanation: "Delta waves are slurred upstrokes at the beginning of the QRS complex, caused by early ventricular depolarization through an accessory pathway (Bundle of Kent in WPW). This creates a short PR (<120 ms) and wide QRS (>120 ms).",
    xpReward: 70,
    gemsReward: 10,
    difficulty: "hard",
    order: 4
  },
  {
    series: "advanced-ecg",
    question: "What is Brugada syndrome?",
    options: ["A type of atrial fibrillation", "Genetic disorder causing right bundle branch block pattern and sudden cardiac death risk", "Medication side effect", "Form of heart failure"],
    correctAnswer: 1,
    explanation: "Brugada syndrome is a genetic sodium channelopathy showing Type 1 (coved ST elevation ≥2mm in V1-V2), Type 2, or Type 3 patterns. It causes ventricular arrhythmias and sudden death, often during sleep. Requires ICD placement in high-risk patients.",
    xpReward: 80,
    gemsReward: 10,
    difficulty: "hard",
    order: 5
  },

  // PEDIATRIC ECG (5 quizzes)
  {
    series: "pediatric-ecg",
    question: "What is the normal heart rate range for a newborn (0-3 months)?",
    options: ["60-100 bpm", "80-120 bpm", "100-180 bpm", "200-240 bpm"],
    correctAnswer: 2,
    explanation: "Newborns have faster heart rates than adults: 100-180 bpm (awake) and 90-160 bpm (sleeping). Heart rate gradually decreases with age. What's tachycardia in adults may be normal in infants.",
    xpReward: 50,
    gemsReward: 10,
    difficulty: "easy",
    order: 1
  },
  {
    series: "pediatric-ecg",
    question: "Why is right axis deviation normal in newborns?",
    options: ["Measurement error", "Right ventricular dominance from fetal circulation", "Always indicates pathology", "Left ventricular hypoplasia"],
    correctAnswer: 1,
    explanation: "Newborns have right axis deviation (+90° to +180°) due to right ventricular dominance from fetal circulation pressures. The axis gradually shifts leftward over the first year as the LV becomes dominant.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 2
  },
  {
    series: "pediatric-ecg",
    question: "What is the most common supraventricular tachycardia mechanism in children?",
    options: ["Atrial fibrillation", "Atrial flutter", "AV nodal reentrant tachycardia (AVNRT)", "Multifocal atrial tachycardia"],
    correctAnswer: 2,
    explanation: "AVNRT and AV reentrant tachycardia (AVRT, via accessory pathway) are the most common SVTs in children. Rates typically 220-300 bpm in infants. Vagal maneuvers or adenosine can terminate the rhythm.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 3
  },
  {
    series: "pediatric-ecg",
    question: "Which congenital heart defect commonly causes a right bundle branch block pattern?",
    options: ["Ventricular septal defect", "Atrial septal defect", "Patent ductus arteriosus", "Coarctation of aorta"],
    correctAnswer: 1,
    explanation: "Atrial septal defect (ASD) commonly shows RBBB pattern with right axis deviation and rSR' in V1 due to right ventricular volume overload. Also causes a fixed split S2 on auscultation.",
    xpReward: 70,
    gemsReward: 10,
    difficulty: "hard",
    order: 4
  },
  {
    series: "pediatric-ecg",
    question: "What is the recommended adenosine dose for pediatric SVT?",
    options: ["0.1 mg/kg (max 6 mg) rapid IV push", "0.5 mg/kg IV over 5 minutes", "1 mg/kg IM", "Fixed 12 mg dose for all ages"],
    correctAnswer: 0,
    explanation: "Adenosine for pediatric SVT: First dose 0.1 mg/kg (max 6 mg) rapid IV push followed by saline flush. If ineffective, second dose 0.2 mg/kg (max 12 mg). Ultra-short half-life (<10 seconds) requires rapid push via large vein.",
    xpReward: 80,
    gemsReward: 10,
    difficulty: "hard",
    order: 5
  },

  // PACEMAKERS (5 quizzes)
  {
    series: "pacemakers",
    question: "What does a pacemaker spike on ECG represent?",
    options: ["Natural heart rhythm", "Electrical impulse delivered by pacemaker", "Pacemaker malfunction", "Battery depletion"],
    correctAnswer: 1,
    explanation: "A pacemaker spike is a narrow vertical line representing the electrical impulse delivered by the pacemaker. It should be followed by appropriate chamber depolarization (P wave for atrial, QRS for ventricular pacing).",
    xpReward: 50,
    gemsReward: 10,
    difficulty: "easy",
    order: 1
  },
  {
    series: "pacemakers",
    question: "What does the first letter in pacemaker code (e.g., VVI) represent?",
    options: ["Chamber sensed", "Chamber paced", "Response to sensing", "Rate modulation"],
    correctAnswer: 1,
    explanation: "The NBG pacemaker code: 1st letter = chamber paced (V=ventricle, A=atrium, D=dual), 2nd = chamber sensed, 3rd = response to sensing (I=inhibit, T=trigger, D=dual). Example: VVI = ventricular pacing, ventricular sensing, inhibited response.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 2
  },
  {
    series: "pacemakers",
    question: "What is pacemaker failure to capture?",
    options: ["Pacemaker spike not followed by depolarization", "No pacemaker spikes present", "Normal pacemaker function", "Too many pacemaker spikes"],
    correctAnswer: 0,
    explanation: "Failure to capture occurs when pacemaker spikes are present but not followed by appropriate depolarization (P wave or QRS). Causes include lead dislodgement, elevated threshold, perforation, or battery depletion. Check lead position and increase output.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 3
  },
  {
    series: "pacemakers",
    question: "What is the most common indication for permanent pacemaker placement?",
    options: ["First-degree AV block", "Complete (third-degree) heart block", "Atrial fibrillation", "Premature ventricular contractions"],
    correctAnswer: 1,
    explanation: "Symptomatic complete heart block is a Class I indication for permanent pacing. Other common indications include symptomatic sick sinus syndrome, Mobitz II second-degree block, and advanced second-degree block with symptoms.",
    xpReward: 70,
    gemsReward: 10,
    difficulty: "hard",
    order: 4
  },
  {
    series: "pacemakers",
    question: "What is pacemaker-mediated tachycardia?",
    options: ["Normal pacemaker function", "Battery malfunction", "Endless loop tachycardia in dual-chamber pacemakers", "Ventricular fibrillation"],
    correctAnswer: 2,
    explanation: "Pacemaker-mediated tachycardia (PMT) occurs in DDD pacemakers when a PVC conducts retrograde to the atrium, sensed by the pacemaker, triggering ventricular pacing, creating an endless loop. Terminated by magnet application or PVARP extension.",
    xpReward: 80,
    gemsReward: 10,
    difficulty: "hard",
    order: 5
  },

  // QUICK TIPS (5 quizzes)
  {
    series: "quick-tips",
    question: "How do you quickly calculate heart rate on a regular rhythm?",
    options: ["Count QRS in 6 seconds x 10", "300 divided by number of large squares between R waves", "Measure PR interval", "Count P waves only"],
    correctAnswer: 1,
    explanation: "For regular rhythms, use the '300 method': Count large squares (0.20 sec) between consecutive R waves. Heart rate = 300/number of squares. Sequential values: 300, 150, 100, 75, 60, 50 (for 1, 2, 3, 4, 5, 6 squares).",
    xpReward: 50,
    gemsReward: 10,
    difficulty: "easy",
    order: 1
  },
  {
    series: "quick-tips",
    question: "What is the 'WiLLiaM MaRRoW' mnemonic for?",
    options: ["Calculating QT interval", "Distinguishing LBBB from RBBB", "Identifying MI location", "Measuring axis deviation"],
    correctAnswer: 1,
    explanation: "WiLLiaM (W in V1, V6) = Left Bundle Branch Block. MaRRoW (M in V1, W in V6) = Right Bundle Branch Block. The 'W' or 'M' pattern in V1 helps distinguish bundle branch blocks quickly.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 2
  },
  {
    series: "quick-tips",
    question: "What does 'STEMI mimic' pericarditis show on ECG?",
    options: ["Isolated ST elevation in V2-V4", "Diffuse ST elevation with PR depression", "Deep Q waves", "Peaked T waves"],
    correctAnswer: 1,
    explanation: "Pericarditis shows widespread ST elevation (not in specific coronary distribution) with PR segment depression (except in aVR). Unlike STEMI, no reciprocal changes, and evolves to T wave inversion without Q waves.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 3
  },
  {
    series: "quick-tips",
    question: "What is the quick test for determining axis deviation?",
    options: ["Look at P wave morphology", "Check if lead I and aVF are both positive (normal axis)", "Measure QT interval", "Count heart rate"],
    correctAnswer: 1,
    explanation: "Quick axis: Lead I positive + aVF positive = Normal axis (0° to +90°). Lead I positive + aVF negative = Left axis. Lead I negative + aVF positive = Right axis. Both negative = Extreme right axis deviation.",
    xpReward: 70,
    gemsReward: 10,
    difficulty: "hard",
    order: 4
  },
  {
    series: "quick-tips",
    question: "What is the '5 H's and 5 T's' used for?",
    options: ["Calculating ejection fraction", "Reversible causes of cardiac arrest (PEA/Asystole)", "Types of heart murmurs", "Stages of heart failure"],
    correctAnswer: 1,
    explanation: "H's: Hypovolemia, Hypoxia, Hydrogen ion (acidosis), Hypo/Hyperkalemia, Hypothermia. T's: Tension pneumothorax, Tamponade (cardiac), Toxins, Thrombosis (coronary/pulmonary), Trauma. These are reversible causes to address during cardiac arrest.",
    xpReward: 80,
    gemsReward: 10,
    difficulty: "hard",
    order: 5
  },

  // CASE STUDIES (5 quizzes)
  {
    series: "case-studies",
    question: "A 65-year-old with chest pain shows ST elevation in II, III, aVF. What's the likely diagnosis?",
    options: ["Anterior STEMI", "Inferior STEMI", "Lateral STEMI", "Pericarditis"],
    correctAnswer: 1,
    explanation: "ST elevation in leads II, III, and aVF indicates inferior STEMI, typically from right coronary artery occlusion. Look for reciprocal ST depression in I and aVL. Check right-sided leads (V4R) if suspecting RV involvement.",
    xpReward: 50,
    gemsReward: 10,
    difficulty: "easy",
    order: 1
  },
  {
    series: "case-studies",
    question: "Patient presents with syncope. ECG shows prolonged QT (QTc 520 ms) with polymorphic VT. Diagnosis?",
    options: ["Brugada syndrome", "Wolff-Parkinson-White", "Torsades de Pointes from long QT", "Normal variant"],
    correctAnswer: 2,
    explanation: "Torsades de Pointes is a polymorphic VT associated with prolonged QT interval (QTc >500 ms high risk). Causes include medications (antibiotics, antiarrhythmics), electrolyte abnormalities (low K+, Mg++), or congenital long QT syndrome. Treat with IV magnesium.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 2
  },
  {
    series: "case-studies",
    question: "30-year-old athlete with chest pain. ECG shows diffuse ST elevation and PR depression. Diagnosis?",
    options: ["Massive MI", "Acute pericarditis", "Pulmonary embolism", "Aortic dissection"],
    correctAnswer: 1,
    explanation: "Acute pericarditis presents with chest pain (worse lying flat, better sitting forward), diffuse ST elevation, PR depression, and often friction rub. Unlike MI, no reciprocal changes or Q waves. Causes include viral infection, post-MI (Dressler's), uremia.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 3
  },
  {
    series: "case-studies",
    question: "Patient on dialysis presents with peaked T waves, wide QRS. K+ = 7.2 mEq/L. Immediate treatment?",
    options: ["Aspirin and heparin", "Calcium gluconate, insulin/dextrose, albuterol", "Atropine", "Adenosine"],
    correctAnswer: 1,
    explanation: "Severe hyperkalemia with ECG changes requires urgent treatment: 1) Calcium gluconate (stabilizes cardiac membrane), 2) Insulin + dextrose (shifts K+ into cells), 3) Albuterol nebulizer, 4) Consider dialysis. Monitor for cardiac arrest.",
    xpReward: 70,
    gemsReward: 10,
    difficulty: "hard",
    order: 4
  },
  {
    series: "case-studies",
    question: "Post-operative patient develops irregular narrow-complex tachycardia at 140 bpm, no P waves. Management?",
    options: ["Immediate cardioversion", "Rate control and anticoagulation for atrial fibrillation", "Atropine", "Observation only"],
    correctAnswer: 1,
    explanation: "New-onset atrial fibrillation with rapid ventricular response requires rate control (beta-blockers, calcium channel blockers) and anticoagulation assessment (CHA2DS2-VASc score). If unstable or <48 hours, consider cardioversion. If >48 hours, TEE before cardioversion or 3 weeks anticoagulation.",
    xpReward: 80,
    gemsReward: 10,
    difficulty: "hard",
    order: 5
  },

  // EXAM PREP (5 quizzes)
  {
    series: "exam-prep",
    question: "What is the first step when analyzing any ECG?",
    options: ["Look for ST changes", "Check rate and rhythm", "Measure QT interval", "Identify Q waves"],
    correctAnswer: 1,
    explanation: "Systematic ECG interpretation: 1) Rate & Rhythm, 2) Axis, 3) Intervals (PR, QRS, QT), 4) Morphology (P waves, QRS complexes, ST segments, T waves), 5) Identify abnormalities. Never skip steps!",
    xpReward: 50,
    gemsReward: 10,
    difficulty: "easy",
    order: 1
  },
  {
    series: "exam-prep",
    question: "How do you calculate the corrected QT interval (QTc)?",
    options: ["QT divided by square root of RR interval (Bazett formula)", "QT multiplied by heart rate", "QT minus PR interval", "QT divided by QRS duration"],
    correctAnswer: 0,
    explanation: "Bazett's formula: QTc = QT / √RR (both in seconds). Normal QTc: <440 ms (men), <460 ms (women). Prolonged QT (>500 ms) increases Torsades risk. Alternative formulas include Fridericia (better at extremes of HR).",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 2
  },
  {
    series: "exam-prep",
    question: "What leads view the lateral wall of the left ventricle?",
    options: ["II, III, aVF", "V1, V2", "I, aVL, V5, V6", "V3, V4"],
    correctAnswer: 2,
    explanation: "Lateral leads: I, aVL (high lateral), V5, V6 (low lateral), supplied by left circumflex artery. Inferior: II, III, aVF. Anterior: V1-V4 (septal V1-V2, anterior V3-V4). Right ventricle: V1, V4R.",
    xpReward: 60,
    gemsReward: 10,
    difficulty: "medium",
    order: 3
  },
  {
    series: "exam-prep",
    question: "What is the difference between Mobitz I and Mobitz II second-degree AV block?",
    options: ["No difference, same condition", "Mobitz I: progressive PR prolongation then dropped beat; Mobitz II: fixed PR with sudden dropped beats", "Mobitz I is more dangerous", "Mobitz II always requires cardioversion"],
    correctAnswer: 1,
    explanation: "Mobitz I (Wenckebach): Progressive PR lengthening until a beat is dropped (AV node issue, usually benign). Mobitz II: Fixed PR intervals with sudden non-conducted P waves (infranodal block, high risk of complete block, often needs pacemaker).",
    xpReward: 70,
    gemsReward: 10,
    difficulty: "hard",
    order: 4
  },
  {
    series: "exam-prep",
    question: "What ECG criteria suggest left ventricular hypertrophy (LVH)?",
    options: ["R wave in V5 or V6 >26 mm", "Deep S wave in V1 + tall R in V5/V6 >35 mm (Sokolow-Lyon)", "Left axis deviation with strain pattern", "All of the above"],
    correctAnswer: 3,
    explanation: "LVH criteria include: Sokolow-Lyon (S in V1 + R in V5/V6 >35 mm), Cornell (R in aVL + S in V3 >28 mm in men, >20 mm in women), or R in aVL >11 mm. Often with left axis deviation and strain pattern (ST depression, T wave inversion in lateral leads).",
    xpReward: 80,
    gemsReward: 10,
    difficulty: "hard",
    order: 5
  }
];
