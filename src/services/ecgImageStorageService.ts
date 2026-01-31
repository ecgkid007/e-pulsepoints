/**
 * ECG Image Storage Service
 * 
 * Manages ECG simulator and algorithm images in Firebase Storage
 * Notification images (logo, achievements, etc.) stay local in public/images/
 */

import { app } from '@/firebase';
import { getStorage as getFirebaseStorage, ref, uploadBytes, getDownloadURL, listAll, deleteObject } from 'firebase/storage';

/**
 * Get Firebase Storage instance
 */
function getStorage() {
  return getFirebaseStorage(app);
}

/**
 * Storage paths for different image types
 */
export const STORAGE_PATHS = {
  ECG_SIMULATOR: 'ecg-images/simulator',           // ECG simulator images
  ECG_ALGORITHMS: 'ecg-images/algorithms',         // Algorithm-specific ECGs
  ECG_RHYTHMS: 'ecg-images/rhythms',              // Different rhythm types
  ECG_MEDICAL: 'ecg-images/medical',              // Medical accurate ECGs
  ECG_MEDICAL_ACCURATE: 'ecg-images/medical-accurate',  // Medical accurate folder
  ECG_MI_DATABASE: 'ecg-images/mi-database',      // MI ECG database
  LESSON_IMAGES: 'lesson-images',                  // Educational lesson images
} as const;

/**
 * Upload ECG image to Firebase Storage
 */
export async function uploadECGImage(
  file: File,
  category: keyof typeof STORAGE_PATHS,
  customName?: string
): Promise<string> {
  try {
    const storageInstance = getStorage();
    
    // Generate filename
    const timestamp = Date.now();
    const sanitizedFileName = customName || file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const fileName = `${timestamp}_${sanitizedFileName}`;
    
    // Create storage reference
    const storagePath = `${STORAGE_PATHS[category]}/${fileName}`;
    const storageRef = ref(storageInstance, storagePath);
    
    // Upload file
    console.log(`📤 Uploading ECG image to: ${storagePath}`);
    await uploadBytes(storageRef, file);
    
    // Get download URL
    const downloadURL = await getDownloadURL(storageRef);
    console.log(`✅ ECG image uploaded successfully: ${downloadURL}`);
    
    return downloadURL;
  } catch (error) {
    console.error('❌ Failed to upload ECG image:', error);
    throw error;
  }
}

/**
 * Upload multiple ECG images
 */
export async function uploadMultipleECGImages(
  files: File[],
  category: keyof typeof STORAGE_PATHS,
  onProgress?: (current: number, total: number) => void
): Promise<string[]> {
  const urls: string[] = [];
  
  for (let i = 0; i < files.length; i++) {
    const url = await uploadECGImage(files[i], category);
    urls.push(url);
    
    if (onProgress) {
      onProgress(i + 1, files.length);
    }
  }
  
  return urls;
}

/**
 * List all ECG images in a category
 */
export async function listECGImages(
  category: keyof typeof STORAGE_PATHS
): Promise<{ name: string; url: string; fullPath: string }[]> {
  try {
    const storageInstance = getStorage();
    const listRef = ref(storageInstance, STORAGE_PATHS[category]);
    const result = await listAll(listRef);
    
    const images = await Promise.all(
      result.items.map(async (itemRef) => ({
        name: itemRef.name,
        url: await getDownloadURL(itemRef),
        fullPath: itemRef.fullPath,
      }))
    );
    
    console.log(`📋 Found ${images.length} ECG images in ${category}`);
    return images;
  } catch (error) {
    console.error(`❌ Failed to list ECG images in ${category}:`, error);
    return [];
  }
}

/**
 * Delete ECG image from Firebase Storage
 */
export async function deleteECGImage(fullPath: string): Promise<void> {
  try {
    const storageInstance = getStorage();
    const storageRef = ref(storageInstance, fullPath);
    await deleteObject(storageRef);
    console.log(`🗑️ Deleted ECG image: ${fullPath}`);
  } catch (error) {
    console.error('❌ Failed to delete ECG image:', error);
    throw error;
  }
}

/**
 * Migrate local ECG image to Firebase Storage
 * This helps convert your existing /ecg/ images to Firebase URLs
 */
export async function migrateLocalECGImage(
  localPath: string,
  category: keyof typeof STORAGE_PATHS
): Promise<string> {
  try {
    // Fetch the local image
    const response = await fetch(localPath);
    if (!response.ok) {
      throw new Error(`Failed to fetch local image: ${localPath}`);
    }
    
    const blob = await response.blob();
    const fileName = localPath.split('/').pop() || 'image.png';
    const file = new File([blob], fileName, { type: blob.type });
    
    // Upload to Firebase Storage
    const downloadURL = await uploadECGImage(file, category, fileName);
    
    console.log(`🔄 Migrated: ${localPath} → Firebase Storage`);
    return downloadURL;
  } catch (error) {
    console.error(`❌ Failed to migrate ${localPath}:`, error);
    throw error;
  }
}

/**
 * Batch migrate multiple local ECG images
 */
export async function batchMigrateECGImages(
  localPaths: string[],
  category: keyof typeof STORAGE_PATHS,
  onProgress?: (current: number, total: number, currentPath: string) => void
): Promise<Map<string, string>> {
  const urlMap = new Map<string, string>();
  
  for (let i = 0; i < localPaths.length; i++) {
    const localPath = localPaths[i];
    
    try {
      const firebaseURL = await migrateLocalECGImage(localPath, category);
      urlMap.set(localPath, firebaseURL);
      
      if (onProgress) {
        onProgress(i + 1, localPaths.length, localPath);
      }
    } catch (error) {
      console.error(`⚠️ Skipping ${localPath} due to error`);
      if (onProgress) {
        onProgress(i + 1, localPaths.length, localPath);
      }
    }
  }
  
  return urlMap;
}

/**
 * Helper: Convert Firebase Storage URL to display-friendly name
 */
export function getImageNameFromURL(url: string): string {
  try {
    const urlObj = new URL(url);
    const pathParts = urlObj.pathname.split('/');
    const encodedName = pathParts[pathParts.length - 1];
    return decodeURIComponent(encodedName);
  } catch {
    return 'Unknown';
  }
}

/**
 * Helper: Get category from storage path
 */
export function getCategoryFromPath(fullPath: string): string {
  const parts = fullPath.split('/');
  return parts[1] || 'unknown'; // e.g., ecg-images/simulator → simulator
}

/**
 * Generate optimized image URL with size parameters
 * Firebase Storage doesn't support automatic resizing, but this prepares for future CDN integration
 */
export function getOptimizedImageURL(url: string, width?: number): string {
  // For now, return original URL
  // Future: Add imgix or similar CDN for automatic resizing
  return url;
}

/**
 * Example: Migrate your entire ECG_IMAGE_LIBRARY to Firebase Storage
 */
export async function migrateECGImageLibrary(
  imageLibrary: Record<string, string[]>,
  onProgress?: (category: string, current: number, total: number) => void
): Promise<Record<string, string[]>> {
  const migratedLibrary: Record<string, string[]> = {};
  
  for (const [category, images] of Object.entries(imageLibrary)) {
    console.log(`\n🔄 Migrating category: ${category}`);
    migratedLibrary[category] = [];
    
    for (let i = 0; i < images.length; i++) {
      const localPath = images[i];
      
      try {
        // Determine storage category based on image path
        const storageCategory = localPath.includes('medical_accurate') 
          ? 'ECG_MEDICAL' 
          : 'ECG_RHYTHMS';
        
        const firebaseURL = await migrateLocalECGImage(localPath, storageCategory);
        migratedLibrary[category].push(firebaseURL);
        
        if (onProgress) {
          onProgress(category, i + 1, images.length);
        }
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        console.error(`⚠️ Failed to migrate ${localPath}:`, error);
      }
    }
  }
  
  console.log('\n✅ Migration complete!');
  console.log('📊 Migrated library:', migratedLibrary);
  
  return migratedLibrary;
}

/**
 * Migrate lesson images from /lessonimages/ to Firebase Storage
 * Returns mapping of old paths to new Firebase URLs
 */
export async function migrateLessonImages(
  imagePaths: string[],
  onProgress?: (current: number, total: number, imageName: string) => void
): Promise<Record<string, string>> {
  const urlMapping: Record<string, string> = {};
  
  console.log(`\n🔄 Migrating ${imagePaths.length} lesson images...`);
  
  for (let i = 0; i < imagePaths.length; i++) {
    const localPath = imagePaths[i];
    
    try {
      const firebaseURL = await migrateLocalECGImage(localPath, 'LESSON_IMAGES');
      urlMapping[localPath] = firebaseURL;
      
      const imageName = localPath.split('/').pop() || localPath;
      if (onProgress) {
        onProgress(i + 1, imagePaths.length, imageName);
      }
      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      console.error(`⚠️ Failed to migrate ${localPath}:`, error);
      urlMapping[localPath] = localPath; // Keep original if migration fails
    }
  }
  
  console.log('\n✅ Lesson image migration complete!');
  return urlMapping;
}

/**
 * Migrate ECG Simulator images from /ecg/medical_accurate/ and /ecg/MI_ecg_database/ to Firebase Storage
 * Returns mapping of old paths to new Firebase URLs
 */
export async function migrateECGSimulatorImages(
  imagePaths: string[],
  onProgress?: (current: number, total: number, imageName: string) => void
): Promise<Record<string, string>> {
  const urlMapping: Record<string, string> = {};
  
  console.log(`\n🔄 Migrating ${imagePaths.length} ECG Simulator images...`);
  
  for (let i = 0; i < imagePaths.length; i++) {
    const localPath = imagePaths[i];
    
    try {
      // Determine which storage category based on path
      let category: keyof typeof STORAGE_PATHS;
      
      if (localPath.includes('/medical_accurate/')) {
        category = 'ECG_MEDICAL_ACCURATE';
      } else if (localPath.includes('/MI_ecg_database/')) {
        category = 'ECG_MI_DATABASE';
      } else {
        category = 'ECG_SIMULATOR'; // fallback
      }
      
      const firebaseURL = await migrateLocalECGImage(localPath, category);
      urlMapping[localPath] = firebaseURL;
      
      const imageName = localPath.split('/').pop() || localPath;
      if (onProgress) {
        onProgress(i + 1, imagePaths.length, imageName);
      }
      
      console.log(`✅ [${i + 1}/${imagePaths.length}] ${imageName} → ${category}`);
      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      console.error(`⚠️ Failed to migrate ${localPath}:`, error);
      urlMapping[localPath] = localPath; // Keep original if migration fails
    }
  }
  
  console.log('\n✅ ECG Simulator image migration complete!');
  return urlMapping;
}
