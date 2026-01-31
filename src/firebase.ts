import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged,
  User as FirebaseUser,
  Auth
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc,
  connectFirestoreEmulator,
  collection,
  query,
  limit,
  getDocs,
  Firestore
} from 'firebase/firestore';
import { 
  getStorage, 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject,
  listAll,
  FirebaseStorage
} from 'firebase/storage';
import { getMessaging, getToken, onMessage, Messaging } from 'firebase/messaging';
import { getAnalytics, Analytics } from 'firebase/analytics';
import { getFunctions, Functions } from 'firebase/functions';

// Firebase Configuration with fallback values
const getFirebaseConfig = () => {
  // First try environment variables, then fallback to hardcoded values
  const config = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDA_jAATsA4_W98bkoACjaWDNI3Lupyb4I",
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "ecgkid-pulsepoint.firebaseapp.com",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "ecgkid-pulsepoint",
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "ecgkid-pulsepoint.appspot.com",
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "951967187678",
    appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:951967187678:web:2982df3b09e6a64845f84f",
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-KZ066Y7VDC"
  };

  // Log configuration source for debugging
  if (import.meta.env.VITE_FIREBASE_API_KEY) {
    console.log('🔧 Using Firebase config from environment variables');
  } else {
    console.log('🔧 Using Firebase config from fallback values');
  }

  // Validate configuration
  if (!config.apiKey || !config.projectId) {
    throw new Error('❌ Firebase configuration is incomplete');
  }

  return config;
};

// Initialize Firebase App
let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;
let storage: FirebaseStorage | undefined;
let messaging: Messaging | null = null;
let analytics: Analytics | null = null;
let functions: Functions | undefined;
let initializationPromise: Promise<boolean> | null = null;
let isInitialized = false;

const initializeFirebase = async (): Promise<boolean> => {
  // Return existing promise if initialization is in progress
  if (initializationPromise) {
    return initializationPromise;
  }

  // Return true if already initialized
  if (isInitialized) {
    return true;
  }

  // Create new initialization promise
  initializationPromise = (async () => {
    try {
      // Get or create Firebase app
      if (getApps().length === 0) {
        const config = getFirebaseConfig();
        console.log('🚀 Initializing Firebase with project:', config.projectId);
        app = initializeApp(config);
      } else {
        app = getApp();
        console.log('♻️ Using existing Firebase app');
      }

      // Initialize Auth
      auth = getAuth(app);
      console.log('🔐 Firebase Auth initialized');

      // Initialize Firestore
      db = getFirestore(app);
      console.log('🗄️ Firestore initialized');

      // Initialize Storage
      storage = getStorage(app);
      console.log('📦 Firebase Storage initialized');

      // Initialize Functions
      functions = getFunctions(app);
      console.log('⚡ Firebase Functions initialized');

      // Initialize Messaging (with error handling)
      if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
        try {
          messaging = getMessaging(app);
          console.log('📬 Firebase Messaging initialized');
        } catch (error) {
          console.warn('⚠️ Firebase Messaging not supported:', error);
          messaging = null;
        }
      }

      // Initialize Analytics (with error handling)
      if (typeof window !== 'undefined') {
        try {
          analytics = getAnalytics(app);
          console.log('📊 Firebase Analytics initialized');
        } catch (error) {
          console.warn('⚠️ Firebase Analytics not supported:', error);
          analytics = null;
        }
      }

      isInitialized = true;
      console.log('✅ Firebase initialization complete');
      return true;
    } catch (error) {
      console.error('❌ Firebase initialization failed:', error);
      // Don't throw - allow app to continue with limited functionality
      isInitialized = false;
      return false;
    }
  })();

  return initializationPromise;
};

// Auto-initialize Firebase on module load (non-blocking)
initializeFirebase().catch(error => {
  console.error('❌ Auto-initialization failed:', error);
});

// Export getter functions that ensure initialization
export const getFirebaseApp = async (): Promise<FirebaseApp> => {
  await initializeFirebase();
  if (!app) throw new Error('Firebase app not initialized');
  return app;
};

export const getFirebaseAuth = async (): Promise<Auth> => {
  await initializeFirebase();
  if (!auth) throw new Error('Firebase auth not initialized');
  return auth;
};

export const getFirebaseDb = async (): Promise<Firestore> => {
  await initializeFirebase();
  if (!db) throw new Error('Firebase db not initialized');
  return db;
};

export const getFirebaseStorage = async (): Promise<FirebaseStorage> => {
  await initializeFirebase();
  if (!storage) throw new Error('Firebase storage not initialized');
  return storage;
};

// Also export direct references for synchronous access (may be undefined initially)
// WARNING: These may be undefined during early app initialization
export { app, auth, db, storage, messaging, analytics, functions };

// Export initialization function and status
export { initializeFirebase, isInitialized };

// Google Auth Provider (lazy initialization)
let googleProvider: GoogleAuthProvider | undefined;
export const getGoogleProvider = (): GoogleAuthProvider => {
  if (!googleProvider) {
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({
      prompt: 'select_account'
    });
  }
  return googleProvider;
};

// Utility Functions
export const testFirebaseConnection = async (): Promise<boolean> => {
  try {
    await initializeFirebase();
    if (!db) {
      console.error('❌ Firestore not initialized');
      return false;
    }
    
    console.log('🔄 Testing Firebase connection...');
    
    // Test Firestore connection by accessing the ecgTasks collection (public read)
    const tasksRef = collection(db, 'ecgTasks');
    const q = query(tasksRef, limit(1));
    await getDocs(q);
    
    console.log('✅ Firebase connection successful');
    return true;
  } catch (error) {
    console.error('❌ Firebase connection failed:', error);
    
    // If permissions error, try a simpler approach
    if (error.code === 'permission-denied') {
      console.log('🔄 Trying basic connection test...');
      try {
        // Just check if we can initialize Firebase services
        if (db && auth) {
          console.log('✅ Firebase services initialized (limited permissions)');
          return true;
        }
      } catch (basicError) {
        console.error('❌ Basic Firebase test failed:', basicError);
      }
    }
    
    return false;
  }
};

// Enhanced User Data Functions
export const getUserData = async (userId: string) => {
  try {
    await initializeFirebase();
    if (!db) throw new Error('Firestore not initialized');
    
    if (!userId) {
      throw new Error('User ID is required');
    }

    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      console.log('📖 User data retrieved successfully');
      const data = userSnap.data();
      
      // Migration: Ensure pulsepoints field exists
      if (data.pulsepoints === undefined || data.pulsepoints === null) {
        console.log('💎 Migrating user data: Adding pulsepoints field');
        await updateDoc(userRef, { 
          pulsepoints: 1,
          updatedAt: new Date().toISOString()
        });
        data.pulsepoints = 1;
      }
      
      console.log('💎 PulsePoints in Firebase:', data.pulsepoints);
      return data;
    } else {
      console.log('👤 No user document found for:', userId);
      return null;
    }
  } catch (error) {
    console.error('❌ Error getting user data:', error);
    throw error;
  }
};

export const createUserIfNotExists = async (userId: string, userData: {
  username?: string;
  name?: string;
  email?: string;
  streakCount?: number;
  totalPoints?: number;
  xp?: number;
  gems?: number;
}) => {
  try {
    await initializeFirebase();
    if (!db) throw new Error('Firestore not initialized');
    
    if (!userId) {
      throw new Error('User ID is required');
    }

    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    
    if (!userDoc.exists()) {
      const newUserData = {
        ...userData,
        username: userData.username || userData.name || 'User',
        streakCount: userData.streakCount || 0,
        totalPoints: userData.totalPoints || 0,
        xp: userData.xp || 0,
        gems: userData.gems || 50,
        hearts: 5, // 5 free hearts on signup
        pulsepoints: 1, // Always 1 PulsePoint on first signup
        consultationCredits: 1, // 1 free consultation credit on signup
        createdAt: new Date().toISOString(),
        lastCompletionDate: null,
        rank: 'Intern'
      };

      await setDoc(userRef, newUserData);
      console.log('👤 New user created successfully with 5 hearts, 1 PulsePoint, and 1 consultation credit');
      return newUserData;
    } else {
      console.log('👤 User already exists');
      return userDoc.data();
    }
  } catch (error) {
    console.error('❌ Error creating user:', error);
    throw error;
  }
};

export const updateUserStreak = async (userId: string, streakData: {
  streakCount: number;
  lastCompletionDate: string;
  totalPoints: number;
}) => {
  try {
    await initializeFirebase();
    if (!db) throw new Error('Firestore not initialized');
    
    if (!userId) {
      throw new Error('User ID is required');
    }

    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      ...streakData,
      updatedAt: new Date().toISOString()
    });

    console.log('📈 User streak updated successfully');
  } catch (error) {
    console.error('❌ Error updating user streak:', error);
    throw error;
  }
};

// Enhanced Authentication Functions
export const signInWithGoogle = async () => {
  try {
    await initializeFirebase();
    console.log('🔐 Attempting Google sign-in...');
    
    if (!auth) {
      throw new Error('Firebase Auth not initialized');
    }

    // Use the new native auth service
    const { signInWithGoogle: nativeSignIn } = await import('./services/authService');
    const result = await nativeSignIn();
    
    if (result.error) {
      return { user: null, userData: null, error: result.error };
    }
    
    const user = result.user;
    if (!user) {
      throw new Error('No user returned from Google sign-in');
    }
    
    console.log('✅ Google sign-in successful:', user.uid);

    // Create or update user document
    const userData = await createUserIfNotExists(user.uid, {
      name: user.displayName || 'User',
      email: user.email || '',
      username: user.displayName || 'User'
    });
    
    return { user, userData, error: null };
  } catch (error: any) {
    console.error('❌ Google sign-in error:', error);
    return { user: null, userData: null, error: handleFirebaseError(error) };
  }
};

export const signInWithEmail = async (email: string, password: string) => {
  try {
    await initializeFirebase();
    console.log('🔐 Attempting email sign-in...');
    
    if (!auth) {
      throw new Error('Firebase Auth not initialized');
    }

    const result = await signInWithEmailAndPassword(auth, email, password);
    const user = result.user;
    
    console.log('✅ Email sign-in successful:', user.uid);
    
    // Get existing user data
    const userData = await getUserData(user.uid);
    
    return { user, userData, error: null };
  } catch (error: any) {
    console.error('❌ Email sign-in error:', error);
    return { user: null, userData: null, error: handleFirebaseError(error) };
  }
};

export const signUpWithEmail = async (email: string, password: string, displayName: string) => {
  try {
    await initializeFirebase();
    console.log('🔐 Attempting email sign-up...');
    
    if (!auth) {
      throw new Error('Firebase Auth not initialized');
    }

    const result = await createUserWithEmailAndPassword(auth, email, password);
    const user = result.user;
    
    // Update user profile
    await updateProfile(user, { displayName });
    
    console.log('✅ Email sign-up successful:', user.uid);
    
    // Create user document
    const userData = await createUserIfNotExists(user.uid, {
      name: displayName,
      email: email,
      username: displayName
    });
    
    return { user, userData, error: null };
  } catch (error: any) {
    console.error('❌ Email sign-up error:', error);
    return { user: null, userData: null, error: handleFirebaseError(error) };
  }
};

export const signOutUser = async () => {
  try {
    await initializeFirebase();
    if (!auth) {
      throw new Error('Firebase Auth not initialized');
    }

    await signOut(auth);
    console.log('✅ Sign-out successful');
    return { success: true, error: null };
  } catch (error: any) {
    console.error('❌ Sign-out error:', error);
    return { success: false, error: handleFirebaseError(error) };
  }
};

// Enhanced Error Handling
export const handleFirebaseError = (error: any): string => {
  console.error('🔥 Firebase Error Details:', {
    code: error.code,
    message: error.message,
    stack: error.stack
  });
  
  // Handle network errors first
  if (!navigator.onLine) {
    return 'No internet connection. Please check your network and try again.';
  }
  
  switch (error.code) {
    case 'auth/user-not-found':
      return 'No account found with this email. Please check your email or sign up.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/invalid-email':
      return 'Invalid email address format.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in was cancelled. Please try again.';
    case 'auth/popup-blocked':
      return 'Popup was blocked. Please allow popups for this site.';
    case 'permission-denied':
      return 'Permission denied. Please try logging in again.';
    case 'unavailable':
      return 'Service temporarily unavailable. Please try again in a moment.';
    case 'unauthenticated':
      return 'Authentication required. Please sign in.';
    default:
      return error.message || 'An unexpected error occurred. Please try again.';
  }
};

// Push Notification Functions
export const requestNotificationPermission = async (): Promise<string | null> => {
  if (!messaging) {
    console.warn('📬 Firebase Messaging not available');
    return null;
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      console.log('🔔 Notification permission granted');
      
      const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY || 'BCEDTv6JWnB-i87nPZjhN8qo3MtpM6wHRw-HlyhsB2im9-9-QXpiTkHWA3KEgPN_EdZnwaYEyxpR415CnERTLbM';
      
      const token = await getToken(messaging, { vapidKey });
      
      if (token) {
        console.log('📱 FCM Token obtained:', token.substring(0, 20) + '...');
        return token;
      } else {
        console.log('📱 No FCM token available');
        return null;
      }
    } else {
      console.log('🚫 Notification permission denied');
      return null;
    }
  } catch (error) {
    console.error('❌ Error getting notification permission:', error);
    return null;
  }
};

export const onMessageListener = () => {
  if (!messaging) {
    return Promise.reject('Firebase Messaging not initialized');
  }

  return new Promise((resolve) => {
    onMessage(messaging!, (payload) => {
      console.log('📬 Foreground message received:', payload);
      resolve(payload);
    });
  });
};

export const saveFCMToken = async (userId: string, token: string) => {
  try {
    await initializeFirebase();
    if (!db) throw new Error('Firestore not initialized');
    
    if (!userId || !token) {
      throw new Error('User ID and token are required');
    }

    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      fcmToken: token,
      lastTokenUpdate: new Date().toISOString()
    });
    
    console.log('💾 FCM token saved successfully');
  } catch (error) {
    console.error('❌ Error saving FCM token:', error);
    throw error;
  }
};

// Auth State Listener
export const onAuthStateChange = (callback: (user: FirebaseUser | null) => void) => {
  // Initialize Firebase asynchronously if needed
  if (!auth) {
    console.warn('⚠️ Auth not yet initialized, waiting...');
    initializeFirebase().then(() => {
      if (auth) {
        onAuthStateChanged(auth, callback);
      } else {
        console.error('❌ Firebase Auth failed to initialize');
      }
    });
    return () => {};
  }

  return onAuthStateChanged(auth, callback);
};

// Development utilities
export const getFirebaseStatus = () => {
  return {
    app: !!app,
    auth: !!auth,
    db: !!db,
    messaging: !!messaging,
    analytics: !!analytics,
    online: navigator.onLine
  };
};

// Error logging utility for components
export const logError = (error: Error, errorInfo?: any) => {
  console.error('🚨 Application Error:', error);
  if (errorInfo) {
    console.error('🔍 Error Info:', errorInfo);
  }
  
  // In production, you might want to send this to a logging service
  if (analytics) {
    try {
      // Log to Firebase Analytics if available
      import('firebase/analytics').then(({ logEvent }) => {
        logEvent(analytics, 'app_error', {
          error_message: error.message,
          error_stack: error.stack?.substring(0, 100) // Truncate for analytics
        });
      });
    } catch (analyticsError) {
      console.warn('⚠️ Could not log error to analytics:', analyticsError);
    }
  }
};

console.log('🔥 Firebase module loaded. Status:', getFirebaseStatus());
