/**
 * 🔥 FIREBASE LESSON LOADER
 * All lessons load from Firebase Hosting JSON files
 * Optimal bundle size and easy updates
 */

import { Lesson } from '@/types/learning';
import { loadLessonFromJSON } from './lessonLoader';

class ExternalLessonLoader {
  private cache = new Map<string, Lesson>();
  private loadingPromises = new Map<string, Promise<Lesson | null>>();
  
  /**
   * Load lesson from Firebase JSON
   */
  async loadLesson(lessonId: string): Promise<Lesson | null> {
    console.log(`🔥 Loading lesson from Firebase: ${lessonId}`);
    
    // Check cache first
    if (this.cache.has(lessonId)) {
      console.log(`✅ Returning cached lesson: ${lessonId}`);
      return this.cache.get(lessonId)!;
    }
    
    // Check if already loading
    const existingPromise = this.loadingPromises.get(lessonId);
    if (existingPromise) {
      console.log(`⏳ Already loading lesson: ${lessonId}`);
      return existingPromise;
    }
    
    // Parse lesson number from lessonId
    const lessonNumber = parseInt(lessonId, 10);
    if (isNaN(lessonNumber)) {
      console.error(`❌ Invalid lesson ID: ${lessonId}`);
      return null;
    }
    
    // Load from Firebase
    const loadingPromise = this.loadFromFirebase(lessonNumber);
    this.loadingPromises.set(lessonId, loadingPromise);
    
    try {
      const lesson = await loadingPromise;
      if (lesson) {
        this.cache.set(lessonId, lesson);
      }
      return lesson;
    } finally {
      this.loadingPromises.delete(lessonId);
    }
  }
  
  private async loadFromFirebase(lessonNumber: number): Promise<Lesson | null> {
    try {
      const lesson = await loadLessonFromJSON(lessonNumber);
      console.log(`✅ Loaded lesson ${lessonNumber} from Firebase`);
      return lesson;
    } catch (error) {
      console.error(`❌ Failed to load lesson ${lessonNumber} from Firebase:`, error);
      return null;
    }
  }
  
  /**
   * Load lessons by module from Firebase
   */
  async getLessonsByModule(moduleId: string): Promise<Lesson[]> {
    console.log(`🔥 Loading module lessons from Firebase: ${moduleId}`);
    
    // Extract module number and load all lessons for that module
    // This would need a mapping of module -> lesson numbers
    // For now, return empty array as this isn't used in the main flow
    return [];
  }
  
  /**
   * Clear cache
   */
  clearCache(): void {
    this.cache.clear();
    this.loadingPromises.clear();
    console.log('🗑️ External lesson cache cleared');
  }
}

// Export singleton instance
export const externalLessonLoader = new ExternalLessonLoader();
