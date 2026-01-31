// Capacitor Lesson Service with Caching
import { Preferences } from '@capacitor/preferences';
import { CapacitorHttp } from '@capacitor/core';
import type { Lesson } from '@/types/learning';

const LESSON_BASE_URL = 'https://ecgkid-pulsepoint.web.app/data/json/';
const CACHE_PREFIX = 'lesson_cache_';
const CACHE_VERSION = 'v1';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

interface CachedLesson {
  data: Lesson;
  timestamp: number;
  version: string;
}

export class CapacitorLessonService {
  
  /**
   * Load a lesson from cache or network
   * Uses cache-first strategy with background refresh
   */
  static async loadLesson(lessonNumber: number): Promise<Lesson> {
    const cacheKey = `${CACHE_PREFIX}${lessonNumber}`;
    
    try {
      // Try to get from cache first
      const cached = await this.getCachedLesson(cacheKey);
      
      if (cached && !this.isCacheExpired(cached)) {
        console.log(`✅ Loading lesson ${lessonNumber} from cache`);
        
        // Return cached data immediately
        // Refresh in background
        this.refreshLessonInBackground(lessonNumber, cacheKey);
        
        return cached.data;
      }
      
      // Cache miss or expired - fetch from network
      console.log(`🌐 Fetching lesson ${lessonNumber} from network`);
      return await this.fetchAndCacheLesson(lessonNumber, cacheKey);
      
    } catch (error) {
      console.error(`Error loading lesson ${lessonNumber}:`, error);
      
      // Try to return stale cache as fallback
      const cached = await this.getCachedLesson(cacheKey);
      if (cached) {
        console.log(`⚠️ Using stale cache for lesson ${lessonNumber}`);
        return cached.data;
      }
      
      throw error;
    }
  }

  /**
   * Fetch lesson from network and cache it
   */
  private static async fetchAndCacheLesson(
    lessonNumber: number, 
    cacheKey: string
  ): Promise<Lesson> {
    const url = `${LESSON_BASE_URL}optimized-lesson-${lessonNumber}.json`;
    
    const response = await CapacitorHttp.get({
      url,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (response.status !== 200) {
      throw new Error(`Failed to fetch lesson ${lessonNumber}: ${response.status}`);
    }
    
    const lessonData: Lesson = response.data;
    
    // Cache the lesson
    await this.cacheLesson(cacheKey, lessonData);
    
    return lessonData;
  }

  /**
   * Get cached lesson from Capacitor Preferences
   */
  private static async getCachedLesson(cacheKey: string): Promise<CachedLesson | null> {
    try {
      const result = await Preferences.get({ key: cacheKey });
      
      if (!result.value) {
        return null;
      }
      
      return JSON.parse(result.value) as CachedLesson;
    } catch (error) {
      console.error('Error reading cache:', error);
      return null;
    }
  }

  /**
   * Save lesson to cache
   */
  private static async cacheLesson(cacheKey: string, lesson: Lesson): Promise<void> {
    const cachedLesson: CachedLesson = {
      data: lesson,
      timestamp: Date.now(),
      version: CACHE_VERSION,
    };
    
    try {
      await Preferences.set({
        key: cacheKey,
        value: JSON.stringify(cachedLesson),
      });
      
      console.log(`💾 Cached lesson: ${cacheKey}`);
    } catch (error) {
      console.error('Error caching lesson:', error);
    }
  }

  /**
   * Check if cache is expired
   */
  private static isCacheExpired(cached: CachedLesson): boolean {
    const age = Date.now() - cached.timestamp;
    return age > CACHE_DURATION || cached.version !== CACHE_VERSION;
  }

  /**
   * Refresh lesson in background (don't block UI)
   */
  private static refreshLessonInBackground(
    lessonNumber: number, 
    cacheKey: string
  ): void {
    // Fire and forget - don't await
    this.fetchAndCacheLesson(lessonNumber, cacheKey).catch(error => {
      console.warn(`Background refresh failed for lesson ${lessonNumber}:`, error);
    });
  }

  /**
   * Preload multiple lessons for offline use
   */
  static async preloadLessons(lessonNumbers: number[]): Promise<void> {
    console.log(`📥 Preloading ${lessonNumbers.length} lessons...`);
    
    const promises = lessonNumbers.map(num => 
      this.loadLesson(num).catch(error => {
        console.error(`Failed to preload lesson ${num}:`, error);
        return null;
      })
    );
    
    await Promise.all(promises);
    console.log('✅ Preload complete');
  }

  /**
   * Clear all cached lessons
   */
  static async clearCache(): Promise<void> {
    try {
      const keys = await Preferences.keys();
      const lessonKeys = keys.keys.filter(key => key.startsWith(CACHE_PREFIX));
      
      for (const key of lessonKeys) {
        await Preferences.remove({ key });
      }
      
      console.log(`🗑️ Cleared ${lessonKeys.length} cached lessons`);
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  }

  /**
   * Get cache statistics
   */
  static async getCacheStats(): Promise<{
    totalCached: number;
    totalSize: number;
    oldestCache: number | null;
  }> {
    try {
      const keys = await Preferences.keys();
      const lessonKeys = keys.keys.filter(key => key.startsWith(CACHE_PREFIX));
      
      let totalSize = 0;
      let oldestTimestamp = Date.now();
      
      for (const key of lessonKeys) {
        const cached = await this.getCachedLesson(key);
        if (cached) {
          totalSize += JSON.stringify(cached).length;
          if (cached.timestamp < oldestTimestamp) {
            oldestTimestamp = cached.timestamp;
          }
        }
      }
      
      return {
        totalCached: lessonKeys.length,
        totalSize,
        oldestCache: lessonKeys.length > 0 ? oldestTimestamp : null,
      };
    } catch (error) {
      console.error('Error getting cache stats:', error);
      return { totalCached: 0, totalSize: 0, oldestCache: null };
    }
  }

  /**
   * Force refresh a specific lesson (bypass cache)
   */
  static async forceRefreshLesson(lessonNumber: number): Promise<Lesson> {
    const cacheKey = `${CACHE_PREFIX}${lessonNumber}`;
    console.log(`🔄 Force refreshing lesson ${lessonNumber}`);
    return await this.fetchAndCacheLesson(lessonNumber, cacheKey);
  }

  /**
   * Check if a lesson is cached
   */
  static async isLessonCached(lessonNumber: number): Promise<boolean> {
    const cacheKey = `${CACHE_PREFIX}${lessonNumber}`;
    const cached = await this.getCachedLesson(cacheKey);
    return cached !== null && !this.isCacheExpired(cached);
  }
}

// Export singleton instance
export const lessonService = CapacitorLessonService;
