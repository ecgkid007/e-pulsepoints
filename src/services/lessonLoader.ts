import { Lesson } from '@/types/learning';
import { Capacitor } from '@capacitor/core';
import { lessonService } from './capacitorLessonService';

/**
 * Lesson Loader Service
 * Dynamically loads lessons from Firebase with Capacitor caching for native apps
 * Falls back to regular fetch for web
 */

/**
 * Load a lesson from Firebase with caching
 * @param lessonNumber - The lesson number (1-84)
 * @returns Promise<Lesson>
 */
export async function loadLessonFromJSON(lessonNumber: number): Promise<Lesson> {
  // Use Capacitor service for native platforms (Android/iOS)
  if (Capacitor.isNativePlatform()) {
    console.log(`📱 Loading lesson ${lessonNumber} via Capacitor (native)`);
    return await lessonService.loadLesson(lessonNumber);
  }
  
  // Fall back to regular fetch for web
  console.log(`🌐 Loading lesson ${lessonNumber} via fetch (web)`);
  const url = `https://ecgkid-pulsepoint.web.app/data/json/optimized-lesson-${lessonNumber}.json`;
  
  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Failed to load lesson ${lessonNumber}: ${response.statusText}`);
    }
    
    const lessonData: Lesson = await response.json();
    
    console.log(`✅ Successfully loaded lesson ${lessonNumber}:`, {
      title: lessonData.title,
      slides: lessonData.content?.slides?.length,
      tasks: lessonData.tasks?.length
    });
    
    return lessonData;
  } catch (error) {
    console.error(`❌ Error loading lesson ${lessonNumber}:`, error);
    throw error;
  }
}

/**
 * Preload multiple lessons for better performance
 * @param lessonNumbers - Array of lesson numbers to preload
 */
export async function preloadLessons(lessonNumbers: number[]): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await lessonService.preloadLessons(lessonNumbers);
  } else {
    console.log(`🚀 Preloading ${lessonNumbers.length} lessons...`);
    const promises = lessonNumbers.map(num => loadLessonFromJSON(num));
    await Promise.all(promises);
    console.log(`✅ Preloaded ${lessonNumbers.length} lessons`);
  }
}

/**
 * Clear the lesson cache (useful for testing or forced refresh)
 */
export async function clearLessonCache(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await lessonService.clearCache();
  }
  console.log('🗑️ Lesson cache cleared');
}

/**
 * Get cache status
 */
export async function getCacheStatus(): Promise<{ size: number; lessons?: string[] }> {
  if (Capacitor.isNativePlatform()) {
    const stats = await lessonService.getCacheStats();
    return {
      size: stats.totalCached,
    };
  }
  return { size: 0 };
}

/**
 * Force refresh a specific lesson (bypass cache)
 */
export async function forceRefreshLesson(lessonNumber: number): Promise<Lesson> {
  if (Capacitor.isNativePlatform()) {
    return await lessonService.forceRefreshLesson(lessonNumber);
  }
  // For web, just fetch normally (no cache)
  return await loadLessonFromJSON(lessonNumber);
}

/**
 * Check if a lesson is cached
 */
export async function isLessonCached(lessonNumber: number): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    return await lessonService.isLessonCached(lessonNumber);
  }
  return false;
}
