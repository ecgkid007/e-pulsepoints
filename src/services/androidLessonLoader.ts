/**
 * ANDROID-OPTIMIZED LESSON LOADER
 * Uses Firebase JSON instead of bundled TypeScript files
 * Prevents bundle bloat by using centralized Firebase Hosting storage
 */

import { Lesson } from '@/types/learning';
import { loadLessonFromJSON } from './lessonLoader';

// Enhanced caching with version control
interface CachedLesson {
  lesson: Lesson;
  timestamp: number;
  version: string;
}

// Android-optimized lesson loader using Firebase
class AndroidLessonLoader {
  private cache = new Map<string, CachedLesson>();
  private loadingPromises = new Map<string, Promise<Lesson | null>>();
  private readonly CACHE_VERSION = '2.0.0-firebase';
  private readonly CACHE_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

  /**
   * Available lesson registry - maps lessonId to Firebase lesson number
   */
  private readonly availableLessons = new Map<string, number>([
    // Module 1 (Basic lessons)
    ['module-1-lesson-1', 1], ['module-1-lesson-2', 2], ['module-1-lesson-3', 3],
    ['module-1-lesson-4', 4], ['module-1-lesson-5', 5], ['module-1-lesson-6', 6],
    ['module-1-lesson-7', 7], ['module-1-lesson-8', 8], ['module-1-lesson-9', 9],
    ['module-1-lesson-10', 10],
    
    // Module 2
    ['module-2-lesson-1', 11], ['module-2-lesson-2', 12], ['module-2-lesson-3', 13],
    ['module-2-lesson-4', 14], ['module-2-lesson-5', 15], ['module-2-lesson-6', 16],
    ['module-2-lesson-7', 17], ['module-2-lesson-8', 18], ['module-2-lesson-9', 19],
    ['module-2-lesson-10', 20],
    
    // Module 3
    ['module-3-lesson-1', 21], ['module-3-lesson-2', 22], ['module-3-lesson-3', 23],
    ['module-3-lesson-4', 24], ['module-3-lesson-5', 25], ['module-3-lesson-6', 26],
    ['module-3-lesson-7', 27], ['module-3-lesson-8', 28], ['module-3-lesson-9', 29],
    ['module-3-lesson-10', 30],
    
    // Module 4 (6-unit lessons)
    ['module-4-lesson-1-6unit', 31], ['module-4-lesson-2-6unit', 32],
    ['module-4-lesson-3-6unit', 33], ['module-4-lesson-4-6unit', 34],
    ['module-4-lesson-5-6unit', 35], ['module-4-lesson-6-6unit', 36],
    ['module-4-lesson-7-6unit', 37], ['module-4-lesson-8-6unit', 38],
    ['module-4-lesson-9-6unit', 39], ['module-4-lesson-10-6unit', 40],
    
    // Module 5 (6-unit lessons)
    ['module-5-lesson-1-6unit', 41], ['module-5-lesson-2-6unit', 42],
    ['module-5-lesson-3-6unit', 43],
  ]);

  /**
   * Load lesson from Firebase JSON using centralized loader
   */
  async loadLesson(lessonId: string): Promise<Lesson | null> {
    // Check if already loading
    const existingPromise = this.loadingPromises.get(lessonId);
    if (existingPromise) {
      console.log('📦 Lesson already loading:', lessonId);
      return existingPromise;
    }

    // Check cache first
    const cached = this.cache.get(lessonId);
    if (cached && this.isCacheValid(cached)) {
      console.log('✅ Returning cached lesson:', lessonId);
      return cached.lesson;
    }

    // Get lesson number from registry
    const lessonNumber = this.availableLessons.get(lessonId);
    if (!lessonNumber) {
      console.error('❌ Lesson not found in registry:', lessonId);
      return null;
    }

    // Create loading promise
    const loadingPromise = this.loadFromFirebase(lessonId, lessonNumber);
    this.loadingPromises.set(lessonId, loadingPromise);

    try {
      const lesson = await loadingPromise;
      return lesson;
    } finally {
      this.loadingPromises.delete(lessonId);
    }
  }

  /**
   * Load from Firebase and cache
   */
  private async loadFromFirebase(lessonId: string, lessonNumber: number): Promise<Lesson | null> {
    try {
      console.log('🔥 Loading lesson from Firebase:', lessonId, '(lesson number:', lessonNumber + ')');
      
      const lesson = await loadLessonFromJSON(lessonNumber);
      
      // Validate and cache
      this.validateLessonStructure(lesson);
      this.cache.set(lessonId, {
        lesson,
        timestamp: Date.now(),
        version: this.CACHE_VERSION
      });
      
      console.log('✅ Successfully loaded and cached:', lessonId);
      return lesson;
    } catch (error) {
      console.error('❌ Error loading lesson from Firebase:', lessonId, error);
      return null;
    }
  }

  /**
   * Check if cached lesson is still valid
   */
  private isCacheValid(cached: CachedLesson): boolean {
    const isExpired = Date.now() - cached.timestamp > this.CACHE_EXPIRY;
    const isCorrectVersion = cached.version === this.CACHE_VERSION;
    return !isExpired && isCorrectVersion;
  }

  /**
   * Validate lesson structure for Android WebView compatibility
   */
  private validateLessonStructure(lesson: Lesson): void {
    if (!lesson.content) {
      lesson.content = {
        type: 'mixed',
        introduction: 'Lesson content loading...',
        sections: [],
        slides: [],
        summary: '',
        keyPoints: [],
        resources: []
      };
    }

    if (lesson.content.sections) {
      lesson.content.sections = lesson.content.sections.map((section, index) => ({
        id: section.id || `section-${index}`,
        title: section.title || `Section ${index + 1}`,
        content: section.content || '',
        ...section
      }));
    }

    lesson.tasks = lesson.tasks || [];
    lesson.content.slides = lesson.content.slides || [];
    lesson.content.keyPoints = lesson.content.keyPoints || [];
    lesson.content.resources = lesson.content.resources || [];
  }

  /**
   * Check if lesson is available for loading
   */
  isLessonAvailable(lessonId: string): boolean {
    return this.availableLessons.has(lessonId);
  }

  /**
   * Get list of all available lesson IDs
   */
  getAvailableLessons(): string[] {
    return Array.from(this.availableLessons.keys());
  }

  /**
   * Clear the cache
   */
  clearCache(): void {
    this.cache.clear();
    this.loadingPromises.clear();
    console.log('🗑️ Android lesson cache cleared');
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; lessons: string[] } {
    return {
      size: this.cache.size,
      lessons: Array.from(this.cache.keys())
    };
  }
}

// Export singleton instance
export const androidLessonLoader = new AndroidLessonLoader();
