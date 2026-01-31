/**
 * Upload Task Templates to Firestore
 * Run this script to sync local task templates with Firebase
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, writeBatch } from 'firebase/firestore';
import { DAILY_TASK_TEMPLATES } from './src/data/daily-task-templates.ts';

// Firebase config (use your actual config)
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function uploadTaskTemplates() {
  console.log('📤 Starting upload of task templates to Firestore...\n');

  const templates = Object.values(DAILY_TASK_TEMPLATES);
  const totalTasks = templates.length;

  console.log(`📊 Total tasks to upload: ${totalTasks}\n`);

  // Upload in batches of 500 (Firestore batch limit)
  const batchSize = 500;
  let uploaded = 0;

  for (let i = 0; i < templates.length; i += batchSize) {
    const batch = writeBatch(db);
    const batchTemplates = templates.slice(i, i + batchSize);

    for (const template of batchTemplates) {
      const docRef = doc(db, 'dailyTaskTemplates', template.id);
      batch.set(docRef, {
        ...template,
        updatedAt: new Date().toISOString(),
        version: '1.0.0'
      });
      uploaded++;
    }

    await batch.commit();
    console.log(`✅ Uploaded batch ${Math.floor(i / batchSize) + 1}: ${batchTemplates.length} tasks`);
  }

  console.log(`\n🎉 Successfully uploaded ${uploaded} task templates to Firestore!`);
  
  // Print task breakdown
  const taskTypes = {};
  templates.forEach(t => {
    taskTypes[t.taskType] = (taskTypes[t.taskType] || 0) + 1;
  });

  console.log('\n📈 Task Breakdown by Type:');
  Object.entries(taskTypes)
    .sort((a, b) => b[1] - a[1])
    .forEach(([type, count]) => {
      console.log(`  ${type}: ${count} tasks`);
    });

  process.exit(0);
}

uploadTaskTemplates().catch((error) => {
  console.error('❌ Error uploading task templates:', error);
  process.exit(1);
});
