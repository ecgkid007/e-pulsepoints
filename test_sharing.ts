import { generateShareImage, type ShareImageData } from '../src/utils/imageShareUtils';

// Test achievement sharing
const testAchievement: ShareImageData = {
  type: 'achievement',
  title: 'First Lesson Completed',
  description: 'Successfully completed your first ECG lesson in E-Pulsepoints',
  username: 'TestUser',
  rarity: 'epic',
  xpEarned: 50,
  gemsEarned: 10,
  badge: {
    icon: '💎',
    color: '#8b5cf6'
  }
};

// Test quiz sharing  
const testQuiz: ShareImageData = {
  type: 'quiz',
  title: 'Arrhythmia Recognition Quiz',
  subtitle: 'Excellent! You\'re mastering ECG analysis! 💎',
  description: 'Completed ECG quiz with 90% accuracy!',
  username: 'TestUser',
  score: {
    correct: 9,
    total: 10,
    percentage: 90
  },
  category: 'Arrhythmias',
  mode: 'Challenge',
  xpEarned: 150
};

// Test video quiz sharing
const testVideoQuiz: ShareImageData = {
  type: 'video-quiz',
  title: 'Myocardial Infarction Video Quiz',
  subtitle: 'Perfect! Outstanding ECG interpretation skills! 🌟',
  description: 'Completed ECG video quiz with 100% accuracy!',
  username: 'TestUser',
  score: {
    correct: 5,
    total: 5,
    percentage: 100
  },
  category: 'STEMI',
  mode: 'Learn',
  xpEarned: 75
};

console.log('🧪 Testing image sharing utilities...');

// Note: These functions need to run in a browser environment to access Canvas
// This is just a structure test to ensure TypeScript compilation works

console.log('✅ Achievement test data:', testAchievement);
console.log('✅ Quiz test data:', testQuiz);
console.log('✅ Video quiz test data:', testVideoQuiz);

export { testAchievement, testQuiz, testVideoQuiz };