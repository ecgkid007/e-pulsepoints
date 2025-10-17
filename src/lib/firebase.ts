// Firebase Configuration
// You'll need to replace these with your actual Firebase config values

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
import { getAnalytics } from 'firebase/analytics';

// Your web app's Firebase configuration
// Replace these with your actual Firebase config
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id",
  measurementId: "G-XXXXXXXXXX"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

// Initialize Analytics (optional)
let analytics;
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}
export { analytics };

export default app;

// Collection names for easy reference
export const COLLECTIONS = {
  USER_PROGRESS: 'userProgress',
  USER_ACTIVITIES: 'userActivities',
  LEADERBOARD: 'leaderboard',
  ACHIEVEMENTS: 'achievements',
  NOTIFICATIONS: 'notifications',
  COURSES: 'courses',
  LESSONS: 'lessons',
  QUIZZES: 'quizzes',
  EVENTS: 'events',
  STORE_ITEMS: 'storeItems',
  PURCHASES: 'purchases'
} as const;
