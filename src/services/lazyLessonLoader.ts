// Dynamic Lesson Loader - Loads lessons only when needed
import { Lesson } from '@/types/learning';

interface LessonCache {
  [key: string]: Lesson;
}

interface LoadingState {
  [key: string]: Promise<Lesson> | null;
}

export class LazyLessonLoader {
  private static cache: LessonCache = {};
  private static loadingStates: LoadingState = {};
  
  /**
   * Load a lesson dynamically only when needed
   */
  static async loadLesson(lessonId: string): Promise<Lesson | null> {
    try {
      // Check cache first
      if (this.cache[lessonId]) {
        console.log(`📋 Cache hit for lesson: ${lessonId}`);
        return this.cache[lessonId];
      }

      // Check if already loading
      if (this.loadingStates[lessonId]) {
        console.log(`⏳ Already loading lesson: ${lessonId}`);
        return await this.loadingStates[lessonId]!;
      }

      console.log(`🚀 Dynamic loading lesson: ${lessonId}`);
      
      // Create loading promise
      const loadingPromise = this.dynamicImportLesson(lessonId);
      this.loadingStates[lessonId] = loadingPromise;

      const lesson = await loadingPromise;
      
      // Cache the result
      if (lesson) {
        this.cache[lessonId] = lesson;
      }
      
      // Clear loading state
      this.loadingStates[lessonId] = null;
      
      return lesson;
    } catch (error) {
      console.error(`❌ Failed to load lesson ${lessonId}:`, error);
      this.loadingStates[lessonId] = null;
      return null;
    }
  }

  /**
   * Dynamic import for individual lessons
   * ONLY loads the 10 featured lessons - all others return null (web redirect)
   */
  private static async dynamicImportLesson(lessonId: string): Promise<Lesson | null> {
    const lessonNumber = this.extractLessonNumber(lessonId);
    
    if (!lessonNumber) {
      console.warn(`⚠️ Could not extract lesson number from: ${lessonId}`);
      return null;
    }

    try {
      let lessonModule;
      
      // ONLY import the 10 featured lessons (one per module)
      // All other lessons are handled by web redirect in ECGMasterHub
      switch (lessonNumber) {
        case 1: // Module 1 - Lesson 1: Heart Anatomy
          lessonModule = await import('@/data/optimized-lesson-1');
          return lessonModule.optimizedLesson1;
        
        case 11: // Module 2 - Lesson 1: Sinus Rhythm
          lessonModule = await import('@/data/optimized-lesson-11');
          return lessonModule.optimizedLesson11;
        
        case 21: // Module 3 - Lesson 1: Atrial Arrhythmias
          lessonModule = await import('@/data/optimized-lesson-21');
          return lessonModule.optimizedLesson21;
        
        case 69: // Module 4 - Lesson 1: STEMI Recognition (lesson 69 maps to module-4-lesson-1)
          lessonModule = await import('@/data/optimized-lesson-69-6unit');
          return lessonModule.optimizedLesson69;
        
        case 37: // Module 5 - Lesson 1: Ventricular Rhythms (lesson 37 maps to module-5-lesson-1)
          lessonModule = await import('@/data/optimized-lesson-37-6unit');
          return lessonModule.optimizedLesson37;
        
        case 45: // Module 6 - Lesson 1: AV Blocks
          lessonModule = await import('@/data/optimized-lesson-45');
          return lessonModule.optimizedLesson45;
        
        case 53: // Module 7 - Lesson 1: Emergency Arrhythmias
          lessonModule = await import('@/data/optimized-lesson-53');
          return lessonModule.optimizedLesson53;
        
        case 61: // Module 8 - Lesson 1: Electrolytes
          lessonModule = await import('@/data/optimized-lesson-61');
          return lessonModule.optimizedLesson61;
        
        case 30: // Module 9 - Lesson 1: Junctional Rhythms (lesson 30 maps to module-9-lesson-1)
          lessonModule = await import('@/data/optimized-lesson-30-6unit');
          return lessonModule.optimizedLesson30;
        
        case 77: // Module 10 - Lesson 1: Special Patterns
          lessonModule = await import('@/data/optimized-lesson-77');
          return lessonModule.optimizedLesson77;
        
        default:
          // All other lessons: create a web-redirect placeholder
          console.log(`🌐 Lesson ${lessonNumber} not in featured list - creating web redirect placeholder`);
          return this.createWebRedirectLesson(lessonId, lessonNumber);
      }
    } catch (error) {
      console.error(`❌ Dynamic import failed for lesson ${lessonNumber}:`, error);
      return null;
    }
  }

  /**
   * Create a web-redirect placeholder lesson for non-featured lessons
   */
  private static createWebRedirectLesson(lessonId: string, lessonNumber: number): Lesson {
    return {
      id: lessonId,
      moduleId: lessonId.split('-')[0] + '-' + lessonId.split('-')[1], // Extract module ID
      title: `Lesson ${lessonNumber}`,
      description: 'This lesson is available on our web platform for the best learning experience.',
      order: lessonNumber,
      estimatedTime: 15,
      content: {
        type: 'mixed' as const,
        introduction: `📱 This lesson is optimized for the web experience.\n\nFor the full interactive content, enhanced multimedia, and best performance, please access this lesson on our web platform.`,
        sections: [],
        slides: [],
        summary: 'Access the complete lesson on our web platform.',
        keyPoints: [
          'Full interactive content available on web',
          'Enhanced multimedia experiences',
          'Better performance and features'
        ],
        resources: []
      },
      tasks: [],
      completed: false,
      attempts: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isWebOnly: true,
      webUrl: `https://app.ecgkid.com/lesson/${lessonId}`
    };
  }

  /**
   * Extract lesson number from lesson ID
   * Supports formats: "lesson-1", "module-1-lesson-1", "lesson1"
   * For module-X-lesson-Y format, calculates absolute lesson number
   */
  private static extractLessonNumber(lessonId: string): number | null {
    // Try pattern: "module-X-lesson-Y" - calculate absolute lesson number
    const moduleMatch = lessonId.match(/module-(\d+)-lesson-(\d+)/);
    if (moduleMatch) {
      const moduleNum = parseInt(moduleMatch[1], 10);
      const lessonNum = parseInt(moduleMatch[2], 10);
      
      // Calculate absolute lesson number
      // Module 1: lessons 1-10 (1-10)
      // Module 2: lessons 1-10 (11-20)
      // Module 3: lessons 1-10 (21-30)
      // etc.
      const absoluteLessonNumber = (moduleNum - 1) * 10 + lessonNum;
      console.log(`📍 Extracted from ${lessonId}: Module ${moduleNum}, Lesson ${lessonNum} → Absolute Lesson ${absoluteLessonNumber}`);
      return absoluteLessonNumber;
    }
    
    // Try pattern: "lesson-Y"
    const match = lessonId.match(/lesson-(\d+)/);
    if (match) {
      return parseInt(match[1], 10);
    }
    
    // Try pattern: "lessonY" (no dash)
    const simpleMatch = lessonId.match(/lesson(\d+)/);
    if (simpleMatch) {
      return parseInt(simpleMatch[1], 10);
    }
    
    return null;
  }

  /**
   * Preload lessons for better UX (optional)
   */
  static async preloadLessons(lessonIds: string[]): Promise<void> {
    console.log(`🔄 Preloading ${lessonIds.length} lessons...`);
    
    const preloadPromises = lessonIds.map(async (lessonId) => {
      try {
        await this.loadLesson(lessonId);
        console.log(`✅ Preloaded: ${lessonId}`);
      } catch (error) {
        console.warn(`⚠️ Failed to preload: ${lessonId}`, error);
      }
    });

    await Promise.all(preloadPromises);
    console.log(`🎉 Preloading complete!`);
  }

  /**
   * Clear cache to free memory
   */
  static clearCache(): void {
    this.cache = {};
    this.loadingStates = {};
    console.log('🧹 Lesson cache cleared');
  }

  /**
   * Get cache stats for debugging
   */
  static getCacheStats() {
    return {
      cachedLessons: Object.keys(this.cache).length,
      currentlyLoading: Object.keys(this.loadingStates).filter(key => this.loadingStates[key] !== null).length
    };
  }
}