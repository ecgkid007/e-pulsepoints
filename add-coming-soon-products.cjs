// Add 10 new "Coming Soon" digital products to Firestore
// Run with: node add-coming-soon-products.cjs

const admin = require('firebase-admin');

if (!admin.apps.length) {
  try {
    const serviceAccount = require('./serviceAccountKey.json');
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
  } catch (error) {
    console.error('❌ Failed to initialize Firebase Admin:', error.message);
    process.exit(1);
  }
}

const db = admin.firestore();

// 10 New "Coming Soon" Digital Products
const COMING_SOON_PRODUCTS = [
  {
    id: 'advanced_arrhythmia_course',
    name: 'Advanced Arrhythmia Mastery Course',
    description: 'Deep dive into complex arrhythmias with expert video lectures and real case studies',
    type: 'digital',
    category: 'educational',
    currency: 'pulsepoints',
    cost: 5,
    iconName: 'Heart',
    image: '/images/products/coming-soon.png',
    downloadUrl: '',
    localPath: '',
    fileSize: '2 GB',
    fileFormat: 'VIDEO',
    popular: true,
    bestValue: false,
    active: true,
    comingSoon: true
  },
  {
    id: 'pediatric_ecg_guide',
    name: 'Pediatric ECG Interpretation Guide',
    description: 'Master ECG interpretation in children: age-specific normals and common pathologies',
    type: 'digital',
    category: 'educational',
    currency: 'pulsepoints',
    cost: 3,
    iconName: 'BookOpen',
    image: '/images/products/coming-soon.png',
    downloadUrl: '',
    localPath: '',
    fileSize: '50 MB',
    fileFormat: 'PDF',
    popular: false,
    bestValue: false,
    active: true,
    comingSoon: true
  },
  {
    id: 'ecg_simulator_pro',
    name: 'ECG Simulator Pro - Interactive Tool',
    description: 'Manipulate heart rate, rhythm, and intervals in real-time with this advanced simulator',
    type: 'digital',
    category: 'educational',
    currency: 'pulsepoints',
    cost: 10,
    iconName: 'Zap',
    image: '/images/products/coming-soon.png',
    downloadUrl: '',
    localPath: '',
    fileSize: '150 MB',
    fileFormat: 'SOFTWARE',
    popular: true,
    bestValue: true,
    active: true,
    comingSoon: true
  },
  {
    id: 'pacemaker_ecg_masterclass',
    name: 'Pacemaker ECG Masterclass',
    description: 'Complete guide to pacemaker rhythms, troubleshooting, and malfunction detection',
    type: 'digital',
    category: 'educational',
    currency: 'pulsepoints',
    cost: 4,
    iconName: 'Heart',
    image: '/images/products/coming-soon.png',
    downloadUrl: '',
    localPath: '',
    fileSize: '80 MB',
    fileFormat: 'PDF',
    popular: true,
    bestValue: false,
    active: true,
    comingSoon: true
  },
  {
    id: 'mi_localization_workshop',
    name: 'MI Localization Workshop',
    description: 'Perfect your skills in identifying acute MI patterns and affected coronary territories',
    type: 'digital',
    category: 'educational',
    currency: 'pulsepoints',
    cost: 3,
    iconName: 'Compass',
    image: '/images/products/coming-soon.png',
    downloadUrl: '',
    localPath: '',
    fileSize: '120 MB',
    fileFormat: 'VIDEO',
    popular: false,
    bestValue: false,
    active: true,
    comingSoon: true
  },
  {
    id: 'electrolyte_ecg_changes',
    name: 'Electrolyte Disorders & ECG Changes',
    description: 'Recognize hyperkalemia, hypokalemia, hypercalcemia and other electrolyte abnormalities',
    type: 'digital',
    category: 'educational',
    currency: 'pulsepoints',
    cost: 2,
    iconName: 'FileText',
    image: '/images/products/coming-soon.png',
    downloadUrl: '',
    localPath: '',
    fileSize: '35 MB',
    fileFormat: 'PDF',
    popular: false,
    bestValue: false,
    active: true,
    comingSoon: true
  },
  {
    id: 'drug_induced_ecg_changes',
    name: 'Drug-Induced ECG Changes Atlas',
    description: 'Comprehensive guide to medication effects on ECG: QT prolongation, arrhythmias & more',
    type: 'digital',
    category: 'educational',
    currency: 'pulsepoints',
    cost: 3,
    iconName: 'BookOpen',
    image: '/images/products/coming-soon.png',
    downloadUrl: '',
    localPath: '',
    fileSize: '60 MB',
    fileFormat: 'PDF',
    popular: false,
    bestValue: false,
    active: true,
    comingSoon: true
  },
  {
    id: 'ecg_quiz_bank_1000',
    name: '1000 ECG Quiz Questions Bank',
    description: 'Massive collection of challenging ECG quizzes with detailed explanations and scoring',
    type: 'digital',
    category: 'educational',
    currency: 'pulsepoints',
    cost: 8,
    iconName: 'Trophy',
    image: '/images/products/coming-soon.png',
    downloadUrl: '',
    localPath: '',
    fileSize: '200 MB',
    fileFormat: 'INTERACTIVE',
    popular: true,
    bestValue: true,
    active: true,
    comingSoon: true
  },
  {
    id: 'holter_monitoring_course',
    name: 'Holter Monitor Interpretation Course',
    description: 'Learn to analyze 24-48 hour ambulatory ECG recordings like a pro',
    type: 'digital',
    category: 'educational',
    currency: 'pulsepoints',
    cost: 6,
    iconName: 'Heart',
    image: '/images/products/coming-soon.png',
    downloadUrl: '',
    localPath: '',
    fileSize: '300 MB',
    fileFormat: 'VIDEO',
    popular: false,
    bestValue: false,
    active: true,
    comingSoon: true
  },
  {
    id: 'critical_ecg_patterns',
    name: 'Critical ECG Patterns - Emergency Guide',
    description: 'Quick reference for life-threatening ECG patterns every clinician must recognize',
    type: 'digital',
    category: 'educational',
    currency: 'pulsepoints',
    cost: 2,
    iconName: 'Zap',
    image: '/images/products/coming-soon.png',
    downloadUrl: '',
    localPath: '',
    fileSize: '25 MB',
    fileFormat: 'PDF',
    popular: true,
    bestValue: false,
    active: true,
    comingSoon: true
  }
];

async function addComingSoonProducts() {
  console.log('🚀 Adding 10 "Coming Soon" digital products to Firestore...\n');

  let successCount = 0;
  let failCount = 0;

  for (const product of COMING_SOON_PRODUCTS) {
    try {
      const { id, ...productData } = product;
      
      // Add timestamps
      const dataWithTimestamps = {
        ...productData,
        createdAt: admin.firestore.Timestamp.now(),
        updatedAt: admin.firestore.Timestamp.now()
      };

      // Use product id as document ID
      await db.collection('digitalProducts').doc(id).set(dataWithTimestamps);

      console.log(`✅ Added: ${product.name} (ID: ${id})`);
      successCount++;
    } catch (error) {
      console.error(`❌ Failed to add ${product.name}:`, error.message);
      failCount++;
    }
  }

  console.log(`\n📊 Upload Summary:`);
  console.log(`   Success: ${successCount}`);
  console.log(`   Failed: ${failCount}`);
  console.log(`   Total: ${COMING_SOON_PRODUCTS.length}`);

  if (successCount === COMING_SOON_PRODUCTS.length) {
    console.log('\n🎉 All "Coming Soon" products added successfully!');
    console.log('✨ Total digital products in shop: 18 (8 available + 10 coming soon)');
  } else {
    console.log('\n⚠️ Some products failed to add. Check logs above.');
  }

  process.exit(0);
}

// Run the upload
addComingSoonProducts().catch((error) => {
  console.error('💥 Fatal error:', error);
  process.exit(1);
});
