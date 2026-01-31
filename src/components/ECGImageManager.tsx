/**
 * ECG Image Manager Component
 * 
 * Admin tool for uploading and managing ECG images in Firebase Storage
 * Notification images stay local - this is ONLY for ECG simulator/algorithm images
 */

import React, { useState } from 'react';
import { 
  uploadECGImage, 
  uploadMultipleECGImages,
  listECGImages,
  deleteECGImage,
  migrateECGImageLibrary,
  migrateLessonImages,
  migrateECGSimulatorImages,
  STORAGE_PATHS 
} from '@/services/ecgImageStorageService';

export function ECGImageManager() {
  const [selectedCategory, setSelectedCategory] = useState<keyof typeof STORAGE_PATHS>('ECG_SIMULATOR');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const [images, setImages] = useState<{ name: string; url: string; fullPath: string }[]>([]);
  const [migrating, setMigrating] = useState(false);
  const [migratingLessons, setMigratingLessons] = useState(false);
  const [migratingSimulator, setMigratingSimulator] = useState(false);
  const [lessonProgress, setLessonProgress] = useState({ current: 0, total: 0, name: '' });
  const [simulatorProgress, setSimulatorProgress] = useState({ current: 0, total: 0, name: '' });

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setUploading(true);
    setUploadProgress({ current: 0, total: files.length });

    try {
      const fileArray = Array.from(files);
      await uploadMultipleECGImages(
        fileArray,
        selectedCategory,
        (current, total) => setUploadProgress({ current, total })
      );

      alert(`✅ Successfully uploaded ${files.length} image(s)!`);
      loadImages(); // Refresh the list
    } catch (error) {
      alert('❌ Upload failed: ' + (error as Error).message);
    } finally {
      setUploading(false);
      setUploadProgress({ current: 0, total: 0 });
    }
  };

  const loadImages = async () => {
    const imageList = await listECGImages(selectedCategory);
    setImages(imageList);
  };

  const handleDelete = async (fullPath: string) => {
    if (!confirm('Are you sure you want to delete this image?')) return;

    try {
      await deleteECGImage(fullPath);
      alert('✅ Image deleted successfully!');
      loadImages();
    } catch (error) {
      alert('❌ Delete failed: ' + (error as Error).message);
    }
  };

  const handleMigrateLibrary = async () => {
    if (!confirm('This will migrate all ECG images from ECGSimulator.tsx to Firebase Storage. Continue?')) return;

    setMigrating(true);

    try {
      // Import the ECG_IMAGE_LIBRARY from ECGSimulator.tsx
      // You'll need to export it first
      const { ECG_IMAGE_LIBRARY } = await import('@/components/ECGSimulator');
      
      const migratedLibrary = await migrateECGImageLibrary(
        ECG_IMAGE_LIBRARY,
        (category, current, total) => {
          console.log(`📊 ${category}: ${current}/${total}`);
        }
      );

      console.log('✅ Migration complete!');
      console.log('📋 Copy this migrated library to replace ECG_IMAGE_LIBRARY:');
      console.log(JSON.stringify(migratedLibrary, null, 2));
      
      alert('✅ Migration complete! Check console for migrated URLs.');
    } catch (error) {
      alert('❌ Migration failed: ' + (error as Error).message);
    } finally {
      setMigrating(false);
    }
  };

  const handleMigrateLessonImages = async () => {
    // Get list of ALL images from the public/lessonimages folder
    const allLessonImages = await fetch('/all-lesson-images.json')
      .then(res => res.ok ? res.json() : null)
      .catch(() => null);

    const imageCount = allLessonImages?.length || 157;
    
    if (!confirm(`This will migrate ALL ${imageCount} lesson images from /lessonimages/ folder to Firebase Storage. This may take 15-20 minutes. Continue?`)) return;

    setMigratingLessons(true);
    setLessonProgress({ current: 0, total: 0, name: '' });

    try {
      let lessonImagePaths: string[] = [];
      
      // Use the pre-generated list if available, otherwise scan from code
      if (allLessonImages && Array.isArray(allLessonImages)) {
        lessonImagePaths = allLessonImages;
        console.log(`📋 Using pre-generated list of ${lessonImagePaths.length} images`);
      } else {
        // Fallback: Extract from simpleEventsData and other sources
        const { generateSimpleEvents } = await import('@/data/simpleEventsData');
        const simpleEventsData = generateSimpleEvents();
        
        const processedPaths = new Set<string>();
        
        // Search through simpleEventsData
        JSON.stringify(simpleEventsData, (key, value) => {
          if (typeof value === 'string' && value.startsWith('/lessonimages/') && !processedPaths.has(value)) {
            processedPaths.add(value);
          }
          return value;
        });

        lessonImagePaths = Array.from(processedPaths);
        console.log(`📋 Found ${lessonImagePaths.length} images from code scan`);
      }
      
      if (lessonImagePaths.length === 0) {
        alert('No lesson images found. Please check the lessonimages folder.');
        return;
      }

      setLessonProgress({ current: 0, total: lessonImagePaths.length, name: 'Starting...' });

      const urlMapping = await migrateLessonImages(
        lessonImagePaths,
        (current, total, imageName) => {
          setLessonProgress({ current, total, name: imageName });
        }
      );

      console.log('✅ Lesson image migration complete!');
      console.log('📋 URL Mapping (old path → Firebase URL):');
      console.log(JSON.stringify(urlMapping, null, 2));
      
      // Create a downloadable JSON file with the mapping
      const blob = new Blob([JSON.stringify(urlMapping, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'lesson-images-migration-mapping.json';
      a.click();
      
      alert(`✅ Migration complete! ${lessonImagePaths.length} images migrated.\nMapping file downloaded. Check console for details.`);
    } catch (error) {
      console.error('Migration error:', error);
      alert('❌ Migration failed: ' + (error as Error).message);
    } finally {
      setMigratingLessons(false);
      setLessonProgress({ current: 0, total: 0, name: '' });
    }
  };

  // Handle ECG Simulator images migration
  const handleMigrateSimulatorImages = async () => {
    // Load the image list from the generated JSON file
    const simulatorImages = await fetch('/ecg-simulator-images.json')
      .then(res => res.ok ? res.json() : null)
      .catch(() => null);

    if (!simulatorImages || !simulatorImages.allPaths) {
      alert('❌ Could not load ECG simulator images list. Please run list-ecg-simulator-images.cjs first.');
      return;
    }

    const imagePaths = simulatorImages.allPaths;
    const imageCount = imagePaths.length;
    
    if (!confirm(`This will migrate ALL ${imageCount} ECG Simulator images from /ecg/medical_accurate/ and /ecg/MI_ecg_database/ to Firebase Storage. This may take 15-20 minutes. Continue?`)) return;

    setMigratingSimulator(true);
    setSimulatorProgress({ current: 0, total: imageCount, name: 'Starting...' });

    try {
      const urlMapping = await migrateECGSimulatorImages(
        imagePaths,
        (current, total, imageName) => {
          setSimulatorProgress({ current, total, name: imageName });
        }
      );

      console.log('✅ ECG Simulator image migration complete!');
      console.log('📋 URL Mapping (old path → Firebase URL):');
      console.log(JSON.stringify(urlMapping, null, 2));
      
      // Create a downloadable JSON file with the mapping
      const blob = new Blob([JSON.stringify(urlMapping, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ecg-simulator-migration-mapping.json';
      a.click();
      
      alert(`✅ Migration complete! ${imageCount} ECG images migrated.\nMapping file downloaded. Check console for details.`);
    } catch (error) {
      console.error('Migration error:', error);
      alert('❌ Migration failed: ' + (error as Error).message);
    } finally {
      setMigratingSimulator(false);
      setSimulatorProgress({ current: 0, total: 0, name: '' });
    }
  };

  React.useEffect(() => {
    loadImages();
  }, [selectedCategory]);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-3xl font-bold mb-2">ECG Image Manager</h1>
        <p className="text-gray-600 mb-6">
          Upload and manage ECG simulator/algorithm images in Firebase Storage
          <br />
          <span className="text-sm text-orange-600">
            ⚠️ Notification images (logos, achievements) stay in public/images/ - DO NOT upload here
          </span>
        </p>

        {/* Category Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Image Category:</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as keyof typeof STORAGE_PATHS)}
            className="w-full p-2 border rounded"
          >
            <option value="ECG_SIMULATOR">ECG Simulator Images</option>
            <option value="ECG_ALGORITHMS">Algorithm-specific ECGs</option>
            <option value="ECG_RHYTHMS">Rhythm Type ECGs</option>
            <option value="ECG_MEDICAL">Medical Accurate ECGs</option>
            <option value="LESSON_IMAGES">Lesson Images</option>
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Storage path: {STORAGE_PATHS[selectedCategory]}
          </p>
        </div>

        {/* Upload Section */}
        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <h2 className="text-lg font-semibold mb-3">Upload New Images</h2>
          
          <input
            type="file"
            multiple
            accept="image/png,image/jpeg,image/jpg"
            onChange={(e) => handleFileUpload(e.target.files)}
            disabled={uploading}
            className="w-full p-2 border rounded mb-2"
          />

          {uploading && (
            <div className="mt-2">
              <div className="bg-blue-200 rounded-full h-4 overflow-hidden">
                <div
                  className="bg-blue-600 h-full transition-all"
                  style={{
                    width: `${(uploadProgress.current / uploadProgress.total) * 100}%`,
                  }}
                />
              </div>
              <p className="text-sm text-gray-600 mt-1">
                Uploading: {uploadProgress.current} / {uploadProgress.total}
              </p>
            </div>
          )}
        </div>

        {/* Migration Tool */}
        <div className="mb-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
          <h2 className="text-lg font-semibold mb-2">Migration Tool - ECG Images</h2>
          <p className="text-sm text-gray-700 mb-3">
            Migrate all ECG images from local paths (/ecg/medical_accurate/) to Firebase Storage.
            This will fetch each image and upload it to Firebase.
          </p>
          <button
            onClick={handleMigrateLibrary}
            disabled={migrating}
            className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 disabled:opacity-50"
          >
            {migrating ? '🔄 Migrating ECG Images...' : '🚀 Migrate ECG_IMAGE_LIBRARY'}
          </button>
        </div>

        {/* Lesson Images Migration Tool */}
        <div className="mb-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
          <h2 className="text-lg font-semibold mb-2">Migration Tool - Lesson Images</h2>
          <p className="text-sm text-gray-700 mb-3">
            Migrate all lesson images from /lessonimages/ to Firebase Storage.
            This includes ~157 educational images used in lessons and quizzes.
          </p>
          <button
            onClick={handleMigrateLessonImages}
            disabled={migratingLessons}
            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50"
          >
            {migratingLessons ? '🔄 Migrating Lesson Images...' : '🚀 Migrate All Lesson Images'}
          </button>

          {migratingLessons && lessonProgress.total > 0 && (
            <div className="mt-3">
              <div className="bg-purple-200 rounded-full h-4 overflow-hidden">
                <div
                  className="bg-purple-600 h-full transition-all"
                  style={{
                    width: `${(lessonProgress.current / lessonProgress.total) * 100}%`,
                  }}
                />
              </div>
              <p className="text-sm text-gray-600 mt-1">
                {lessonProgress.current} / {lessonProgress.total} - {lessonProgress.name}
              </p>
            </div>
          )}
        </div>

        {/* ECG Simulator Migration Tool */}
        <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-200">
          <h2 className="text-lg font-semibold mb-2">Migration Tool - ECG Simulator Images</h2>
          <p className="text-sm text-gray-700 mb-3">
            Migrate all ECG Simulator images from /ecg/medical_accurate/ and /ecg/MI_ecg_database/ to Firebase Storage.
            This includes 117 medical-grade ECG images (82 medical_accurate + 35 MI database).
          </p>
          <button
            onClick={handleMigrateSimulatorImages}
            disabled={migratingSimulator}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
          >
            {migratingSimulator ? '🔄 Migrating ECG Simulator Images...' : '🚀 Migrate All ECG Simulator Images'}
          </button>

          {migratingSimulator && simulatorProgress.total > 0 && (
            <div className="mt-3">
              <div className="bg-green-200 rounded-full h-4 overflow-hidden">
                <div
                  className="bg-green-600 h-full transition-all"
                  style={{
                    width: `${(simulatorProgress.current / simulatorProgress.total) * 100}%`,
                  }}
                />
              </div>
              <p className="text-sm text-gray-600 mt-1">
                {simulatorProgress.current} / {simulatorProgress.total} - {simulatorProgress.name}
              </p>
            </div>
          )}
        </div>

        {/* Image List */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-semibold">Uploaded Images ({images.length})</h2>
            <button
              onClick={loadImages}
              className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 text-sm"
            >
              🔄 Refresh
            </button>
          </div>

          {images.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No images uploaded yet</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {images.map((image) => (
                <div key={image.fullPath} className="border rounded-lg p-3">
                  <img
                    src={image.url}
                    alt={image.name}
                    className="w-full h-32 object-contain bg-gray-100 rounded mb-2"
                  />
                  <p className="text-xs text-gray-600 truncate mb-2" title={image.name}>
                    {image.name}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigator.clipboard.writeText(image.url)}
                      className="flex-1 px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
                    >
                      📋 Copy URL
                    </button>
                    <button
                      onClick={() => handleDelete(image.fullPath)}
                      className="px-2 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Usage Instructions */}
        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold mb-2">📖 How to Use:</h3>
          <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
            <li>Select category (Simulator, Algorithms, Rhythms, or Medical)</li>
            <li>Upload PNG/JPG images (multiple files supported)</li>
            <li>Copy Firebase Storage URLs from the list below</li>
            <li>Replace local paths in ECGSimulator.tsx with Firebase URLs</li>
            <li>OR use the Migration Tool to auto-migrate all images</li>
          </ol>
          
          <h3 className="font-semibold mt-4 mb-2">✅ Benefits:</h3>
          <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
            <li>Reduced app bundle size (images not in build)</li>
            <li>Faster loading (Firebase CDN globally distributed)</li>
            <li>Easy updates (change images without redeploying app)</li>
            <li>Better caching (Firebase handles cache headers)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default ECGImageManager;
