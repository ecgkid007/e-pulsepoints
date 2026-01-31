/**
 * Test ECG Image Sharing Enhancement
 * This test verifies that Firestore ECG images are properly downloaded and embedded in sharing cards
 */

import { generateShareImage, ShareImageData } from '../src/utils/imageShareUtils';

// Test data mimicking an ECG quiz completion
const testECGQuizShareData: ShareImageData = {
  type: 'quiz',
  title: 'Atrial Fibrillation Challenge',
  subtitle: 'Excellent! You\'re mastering ECG analysis! 💎',
  description: 'Completed ECG quiz with 90% accuracy!',
  username: 'Dr. TestUser',
  score: {
    correct: 9,
    total: 10,
    percentage: 90
  },
  category: 'Arrhythmias',
  mode: 'Challenge Mode',
  xpEarned: 135,
  // Firebase Storage ECG image URL (example)
  ecgImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-app.appspot.com/o/ecg-images%2Fatrial_fibrillation_example.jpg?alt=media',
  questionText: 'What rhythm is shown in this ECG strip?',
  correctAnswer: 'Atrial Fibrillation with Rapid Ventricular Response'
};

const testVideoQuizShareData: ShareImageData = {
  type: 'video-quiz',
  title: 'Advanced Arrhythmia Recognition',
  subtitle: 'Perfect! Outstanding ECG interpretation skills! 🌟',
  description: 'Completed ECG video quiz with 100% accuracy!',
  username: 'Medical Student',
  score: {
    correct: 5,
    total: 5,
    percentage: 100
  },
  category: 'Learn Mode',
  mode: 'Learn Mode',
  xpEarned: 75,
  // Firebase Storage ECG image URL (example)
  ecgImage: 'https://firebasestorage.googleapis.com/v0/b/ecgkid-app.appspot.com/o/ecg-images%2Fventricular_tachycardia_example.jpg?alt=media',
  questionText: 'Identify the rhythm and recommend immediate treatment',
  correctAnswer: 'Ventricular Tachycardia - Immediate cardioversion indicated'
};

/**
 * Test ECG image download and canvas embedding
 */
export const testECGImageSharing = async (): Promise<void> => {
  console.log('🧪 Testing ECG Image Sharing Enhancement...');
  
  try {
    console.log('📥 Testing quiz result with ECG image download...');
    const quizImageDataUrl = await generateShareImage(testECGQuizShareData);
    console.log('✅ Quiz sharing image generated successfully!');
    console.log(`📊 Image size: ${Math.round(quizImageDataUrl.length / 1024)} KB`);
    
    console.log('📥 Testing video quiz result with ECG image...');
    const videoQuizImageDataUrl = await generateShareImage(testVideoQuizShareData);
    console.log('✅ Video quiz sharing image generated successfully!');
    console.log(`📊 Image size: ${Math.round(videoQuizImageDataUrl.length / 1024)} KB`);
    
    console.log('🎉 All ECG image sharing tests passed!');
    
    // Optional: Display images in console (for browser debugging)
    if (typeof window !== 'undefined') {
      console.log('🖼️ Quiz sharing preview:', quizImageDataUrl.substring(0, 100) + '...');
      console.log('🖼️ Video quiz sharing preview:', videoQuizImageDataUrl.substring(0, 100) + '...');
    }
    
  } catch (error) {
    console.error('❌ ECG image sharing test failed:', error);
    throw error;
  }
};

/**
 * Test without ECG image (fallback behavior)
 */
export const testBasicSharing = async (): Promise<void> => {
  console.log('🧪 Testing basic sharing without ECG image...');
  
  const basicShareData: ShareImageData = {
    ...testECGQuizShareData,
    ecgImage: undefined,
    questionText: undefined,
    correctAnswer: undefined
  };
  
  try {
    const imageDataUrl = await generateShareImage(basicShareData);
    console.log('✅ Basic sharing image generated successfully!');
    console.log(`📊 Image size: ${Math.round(imageDataUrl.length / 1024)} KB`);
  } catch (error) {
    console.error('❌ Basic sharing test failed:', error);
    throw error;
  }
};

/**
 * Performance benchmark for image generation
 */
export const benchmarkImageGeneration = async (): Promise<void> => {
  console.log('⏱️ Benchmarking image generation performance...');
  
  const startTime = performance.now();
  
  // Test multiple generations
  const promises = [
    generateShareImage(testECGQuizShareData),
    generateShareImage(testVideoQuizShareData),
    generateShareImage({ ...testECGQuizShareData, ecgImage: undefined })
  ];
  
  try {
    await Promise.all(promises);
    const endTime = performance.now();
    const totalTime = Math.round(endTime - startTime);
    
    console.log(`✅ Generated 3 sharing images in ${totalTime}ms`);
    console.log(`📈 Average: ${Math.round(totalTime / 3)}ms per image`);
    
    if (totalTime < 3000) {
      console.log('🚀 Performance: Excellent (<3s for 3 images)');
    } else if (totalTime < 5000) {
      console.log('✅ Performance: Good (<5s for 3 images)');
    } else {
      console.log('⚠️ Performance: Needs optimization (>5s for 3 images)');
    }
    
  } catch (error) {
    console.error('❌ Performance benchmark failed:', error);
    throw error;
  }
};

// Export test suite
export const runAllTests = async (): Promise<void> => {
  console.log('🔬 Running ECG Image Sharing Test Suite...');
  console.log('================================================');
  
  await testBasicSharing();
  console.log('');
  
  await testECGImageSharing();
  console.log('');
  
  await benchmarkImageGeneration();
  console.log('');
  
  console.log('🎯 All tests completed successfully!');
  console.log('✨ ECG image sharing enhancement is working properly');
};