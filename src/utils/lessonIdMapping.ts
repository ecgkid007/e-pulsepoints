/**
 * Lesson ID to File Number Mapping
 * Maps lesson IDs (module-X-lesson-Y) to actual JSON file numbers
 * 
 * This is a static mapping that doesn't rely on dynamic imports,
 * making it safe to use during build time.
 */

/**
 * Maps lesson ID to the corresponding lesson file number
 * Examples:
 * - 'module-1-lesson-1' -> 1
 * - 'module-2-lesson-1' -> 11
 * - 'module-3-lesson-1' -> 21
 */
export function getLessonFileNumber(lessonId: string): number | null {
  // Mapping based on the 10-module, 84-lesson structure
  const mapping: Record<string, number> = {
    // Module 1: 1-10
    'module-1-lesson-1': 1,
    'module-1-lesson-2': 2,
    'module-1-lesson-3': 3,
    'module-1-lesson-4': 4,
    'module-1-lesson-5': 5,
    'module-1-lesson-6': 6,
    'module-1-lesson-7': 7,
    'module-1-lesson-8': 8,
    'module-1-lesson-9': 9,
    'module-1-lesson-10': 10,
    
    // Module 2: 11-20
    'module-2-lesson-1': 11,
    'module-2-lesson-2': 12,
    'module-2-lesson-3': 13,
    'module-2-lesson-4': 14,
    'module-2-lesson-5': 15,
    'module-2-lesson-6': 16,
    'module-2-lesson-7': 17,
    'module-2-lesson-8': 18,
    'module-2-lesson-9': 19,
    'module-2-lesson-10': 20,
    
    // Module 3: 21-30
    'module-3-lesson-1': 21,
    'module-3-lesson-2': 22,
    'module-3-lesson-3': 23,
    'module-3-lesson-4': 24,
    'module-3-lesson-5': 25,
    'module-3-lesson-6': 26,
    'module-3-lesson-7': 27,
    'module-3-lesson-8': 28,
    'module-3-lesson-9': 29,
    'module-3-lesson-10': 30,
    
    // Module 4: 31-40
    'module-4-lesson-1': 31,
    'module-4-lesson-2': 32,
    'module-4-lesson-3': 33,
    'module-4-lesson-4': 34,
    'module-4-lesson-5': 35,
    'module-4-lesson-6': 36,
    'module-4-lesson-7': 37,
    'module-4-lesson-8': 38,
    'module-4-lesson-9': 39,
    'module-4-lesson-10': 40,
    
    // Module 5: 41-50
    'module-5-lesson-1': 41,
    'module-5-lesson-2': 42,
    'module-5-lesson-3': 43,
    'module-5-lesson-4': 44,
    'module-5-lesson-5': 45,
    'module-5-lesson-6': 46,
    'module-5-lesson-7': 47,
    'module-5-lesson-8': 48,
    'module-5-lesson-9': 49,
    'module-5-lesson-10': 50,
    
    // Module 6: 45-52 (AV Blocks)
    // Note: Some lessons overlap with Module 5
    'module-6-lesson-1': 45,
    'module-6-lesson-2': 46,
    'module-6-lesson-3': 47,
    'module-6-lesson-4': 48,
    'module-6-lesson-5': 49,
    'module-6-lesson-6': 50,
    'module-6-lesson-7': 51,
    'module-6-lesson-8': 52,
    
    // Module 7: 53-60
    'module-7-lesson-1': 53,
    'module-7-lesson-2': 54,
    'module-7-lesson-3': 55,
    'module-7-lesson-4': 56,
    'module-7-lesson-5': 57,
    'module-7-lesson-6': 58,
    'module-7-lesson-7': 59,
    'module-7-lesson-8': 60,
    
    // Module 8: 61-68
    'module-8-lesson-1': 61,
    'module-8-lesson-2': 62,
    'module-8-lesson-3': 63,
    'module-8-lesson-4': 64,
    'module-8-lesson-5': 65,
    'module-8-lesson-6': 66,
    'module-8-lesson-7': 67,
    'module-8-lesson-8': 68,
    
    // Module 9: 69-76
    'module-9-lesson-1': 69,
    'module-9-lesson-2': 70,
    'module-9-lesson-3': 71,
    'module-9-lesson-4': 72,
    'module-9-lesson-5': 73,
    'module-9-lesson-6': 74,
    'module-9-lesson-7': 75,
    'module-9-lesson-8': 76,
    
    // Module 10: 77-84
    'module-10-lesson-1': 77,
    'module-10-lesson-2': 78,
    'module-10-lesson-3': 79,
    'module-10-lesson-4': 80,
    'module-10-lesson-5': 81,
    'module-10-lesson-6': 82,
    'module-10-lesson-7': 83,
    'module-10-lesson-8': 84,
  };
  
  const fileNumber = mapping[lessonId];
  
  if (!fileNumber) {
    console.warn(`⚠️ No file mapping found for lesson ID: ${lessonId}`);
    return null;
  }
  
  console.log(`✅ Mapped ${lessonId} -> optimized-lesson-${fileNumber}.json`);
  return fileNumber;
}

/**
 * Gets all valid lesson IDs
 */
export function getAllLessonIds(): string[] {
  return [
    // Module 1
    ...Array.from({ length: 10 }, (_, i) => `module-1-lesson-${i + 1}`),
    // Module 2
    ...Array.from({ length: 10 }, (_, i) => `module-2-lesson-${i + 1}`),
    // Module 3
    ...Array.from({ length: 10 }, (_, i) => `module-3-lesson-${i + 1}`),
    // Module 4
    ...Array.from({ length: 10 }, (_, i) => `module-4-lesson-${i + 1}`),
    // Module 5
    ...Array.from({ length: 10 }, (_, i) => `module-5-lesson-${i + 1}`),
    // Module 6
    ...Array.from({ length: 8 }, (_, i) => `module-6-lesson-${i + 1}`),
    // Module 7
    ...Array.from({ length: 8 }, (_, i) => `module-7-lesson-${i + 1}`),
    // Module 8
    ...Array.from({ length: 8 }, (_, i) => `module-8-lesson-${i + 1}`),
    // Module 9
    ...Array.from({ length: 8 }, (_, i) => `module-9-lesson-${i + 1}`),
    // Module 10
    ...Array.from({ length: 8 }, (_, i) => `module-10-lesson-${i + 1}`),
  ];
}

/**
 * Checks if a lesson ID is valid
 */
export function isValidLessonId(lessonId: string): boolean {
  return getLessonFileNumber(lessonId) !== null;
}
