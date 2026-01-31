import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './styles/mobile.css';
import { initializeLessonServices } from './services/lessonServiceInitializer';

// Global error handlers
window.addEventListener('error', (event) => {
  console.error('🚨 Global error caught:', event.error);
  // Prevent default browser error handling
  event.preventDefault();
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('🚨 Unhandled promise rejection:', event.reason);
  // Prevent default browser error handling
  event.preventDefault();
});

// Initialize lesson services for Firebase-first loading
initializeLessonServices().catch(error => {
  console.warn('⚠️ Lesson service initialization failed, app will use local fallback:', error);
});

// Register Firebase messaging service worker
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/firebase-messaging-sw.js')
      .then((registration) => {
        console.log('✅ Firebase messaging SW registered:', registration.scope);
      })
      .catch((error) => {
        console.error('❌ Firebase messaging SW registration failed:', error);
      });
  });
}

const container = document.getElementById('root');
if (container) {
  createRoot(container).render(<App />);
} else {
  console.error('Root element not found');
}
