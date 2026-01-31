// Debug component to test Firebase loading
import React, { useState, useEffect } from 'react';
import { algorithmsService } from '../services/algorithmsService';
import { LessonUploadService } from '../services/lessonUploadService';
import { sampleLearningModules } from '../data/sampleModules';
import { optimizedLesson1 } from '../data/optimized-lesson-1';
import { Lesson } from '@/types/learning';

const FirebaseDebugPanel: React.FC = () => {
  const [debugInfo, setDebugInfo] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string>('');

  const testFirebaseConnection = async () => {
    setLoading(true);
    try {
      console.log('🧪 Starting Firebase debug test...');
      
      // Clear cache first
      algorithmsService.clearCache();
      
      // Test validation
      const validation = await algorithmsService.validateAllModules();
      console.log('📊 Validation:', validation);
      
      // Test guest modules
      const guestModules = await algorithmsService.getAlgorithms('');
      console.log('👤 Guest modules:', guestModules.length);
      
      // Test with fake user
      const userModules = await algorithmsService.getAlgorithms('debug-user-123');
      console.log('👤 User modules:', userModules.length);
      
      setDebugInfo({
        validation,
        guestModules: guestModules.length,
        guestUnlocked: guestModules.filter(m => m.unlocked).length,
        userModules: userModules.length,
        userUnlocked: userModules.filter(m => m.unlocked).length,
        firstThreeGuest: guestModules.slice(0, 3).map(m => ({ id: m.id, title: m.title, unlocked: m.unlocked })),
        firstThreeUser: userModules.slice(0, 3).map(m => ({ id: m.id, title: m.title, unlocked: m.unlocked }))
      });
      
    } catch (error: any) {
      console.error('Debug test failed:', error);
      setDebugInfo({ error: error.message });
    }
    setLoading(false);
  };

  const uploadAllLessons = async () => {
    setLoading(true);
    setUploadStatus('Starting upload...');
    try {
      const lessonsToUpload: Lesson[] = [];

      // Iterate through all modules and lessons
      for (const module of sampleLearningModules) {
        for (const simpleLesson of module.lessons) {
          let fullLesson: Lesson;

          // Use optimized content for Lesson 1
          if (simpleLesson.id === 'module-1-lesson-1') {
            fullLesson = {
              ...optimizedLesson1,
              id: simpleLesson.id,
              moduleId: simpleLesson.moduleId,
              title: simpleLesson.title,
              description: simpleLesson.description,
              order: simpleLesson.order,
              estimatedTime: simpleLesson.estimatedTime
            };
          } else {
            // Create placeholder for others
            fullLesson = {
              id: simpleLesson.id,
              moduleId: simpleLesson.moduleId,
              title: simpleLesson.title,
              description: simpleLesson.description,
              order: simpleLesson.order,
              estimatedTime: simpleLesson.estimatedTime,
              content: {
                type: 'mixed',
                introduction: simpleLesson.description,
                sections: [],
                slides: [],
                summary: 'Lesson content coming soon.',
                keyPoints: [],
                resources: []
              },
              tasks: [],
              completed: false,
              attempts: 0,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };
          }
          lessonsToUpload.push(fullLesson);
        }
      }

      setUploadStatus(`Uploading ${lessonsToUpload.length} lessons...`);
      await LessonUploadService.uploadLessonsBatch(lessonsToUpload);
      setUploadStatus('✅ All lessons uploaded successfully!');
      
    } catch (error: any) {
      console.error('Upload failed:', error);
      setUploadStatus(`❌ Upload failed: ${error.message}`);
    }
    setLoading(false);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setUploadStatus('Reading file...');

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        setUploadStatus('Uploading custom lesson...');
        
        // Handle both single lesson and array of lessons
        if (Array.isArray(json)) {
           await LessonUploadService.uploadLessonsBatch(json);
           setUploadStatus(`✅ Uploaded ${json.length} lessons from file!`);
        } else {
           await LessonUploadService.uploadLesson(json);
           setUploadStatus(`✅ Uploaded lesson: ${json.title}`);
        }
      } catch (error: any) {
        setUploadStatus(`❌ File upload failed: ${error.message}`);
      }
      setLoading(false);
    };
    reader.readAsText(file);
  };

  useEffect(() => {
    testFirebaseConnection();
  }, []);

  return (
    <div style={{ 
      position: 'fixed', 
      top: '10px', 
      right: '10px', 
      background: 'white', 
      border: '2px solid red', 
      padding: '20px',
      zIndex: 9999,
      maxWidth: '400px',
      fontSize: '12px',
      maxHeight: '80vh',
      overflowY: 'auto'
    }}>
      <h3>🔥 Firebase Debug Panel</h3>
      <div style={{ marginBottom: '10px' }}>
        <button onClick={testFirebaseConnection} disabled={loading}>
          {loading ? 'Testing...' : 'Retest Connection'}
        </button>
      </div>

      <div style={{ borderTop: '1px solid #ccc', paddingTop: '10px', marginTop: '10px' }}>
        <h4>📤 Lesson Uploader</h4>
        <p>Initialize Firestore with local data:</p>
        <button onClick={uploadAllLessons} disabled={loading} style={{ width: '100%', marginBottom: '10px' }}>
          Upload All Default Lessons
        </button>
        
        <p>Or upload custom JSON:</p>
        <input type="file" accept=".json" onChange={handleFileUpload} disabled={loading} />
        
        {uploadStatus && (
          <div style={{ marginTop: '10px', padding: '5px', background: '#f0f0f0', borderRadius: '4px' }}>
            {uploadStatus}
          </div>
        )}
      </div>
      
      <pre style={{ fontSize: '10px', overflow: 'auto', maxHeight: '200px', marginTop: '10px' }}>
        {JSON.stringify(debugInfo, null, 2)}
      </pre>
    </div>
  );
};

export default FirebaseDebugPanel;