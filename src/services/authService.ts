import { Capacitor } from '@capacitor/core';
import { 
  GoogleAuthProvider, 
  signInWithCredential,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';

// Import centralized auth instance to avoid circular dependency
import { auth as firebaseAuth } from '@/firebase';

// Dynamic import for Google Auth plugin to handle cases where it's not installed
let FirebaseAuthentication: any = null;

// Initialize Google Auth on app start
export const initializeGoogleAuth = async () => {
  if (Capacitor.isNativePlatform()) {
    try {
      // Try to import the Capacitor Firebase Authentication plugin (which you already have)
      const firebaseAuthModule = await import('@capacitor-firebase/authentication').catch(() => null);
      if (firebaseAuthModule) {
        FirebaseAuthentication = firebaseAuthModule.FirebaseAuthentication;
        console.log('✅ Firebase Authentication plugin initialized for native platform');
      } else {
        console.warn('⚠️ Firebase Authentication plugin not available');
        FirebaseAuthentication = null;
      }
    } catch (error) {
      console.warn('⚠️ Firebase Authentication plugin error:', error);
      FirebaseAuthentication = null;
    }
  } else {
    console.log('🌐 Running on web platform - using popup sign-in');
  }
};

export const signInWithGoogle = async () => {
  try {
    if (Capacitor.isNativePlatform() && FirebaseAuthentication) {
      console.log('📱 Attempting native Firebase Google sign-in...');
      
      // Native mobile login using Firebase Authentication plugin
      const result = await FirebaseAuthentication.signInWithGoogle();
      console.log('📱 Native Firebase sign-in result:', result);
      
      if (!result.credential?.idToken) {
        throw new Error('No ID token received from Firebase Auth');
      }
      
      const credential = GoogleAuthProvider.credential(result.credential.idToken, result.credential.accessToken);
      if (!firebaseAuth) {
        throw new Error('Firebase Auth not initialized');
      }
      const userCredential = await signInWithCredential(firebaseAuth, credential);
      
      console.log('✅ Firebase sign-in successful:', userCredential.user.email);
      return { user: userCredential.user, error: null };
    } else {
      console.log('🌐 Attempting web Google sign-in...');
      
      // Web login (existing code)
      if (!firebaseAuth) {
        throw new Error('Firebase Auth not initialized');
      }
      const provider = new GoogleAuthProvider();
      provider.addScope('profile');
      provider.addScope('email');
      
      const result = await signInWithPopup(firebaseAuth, provider);
      console.log('✅ Web sign-in successful:', result.user.email);
      return { user: result.user, error: null };
    }
  } catch (error: any) {
    console.error('❌ Google sign-in error:', error);
    
    // Provide user-friendly error messages
    let errorMessage = 'Google sign-in failed. Please try again.';
    
    if (error.code === 'auth/popup-closed-by-user') {
      errorMessage = 'Sign-in was cancelled. Please try again.';
    } else if (error.code === 'auth/network-request-failed') {
      errorMessage = 'Network error. Please check your connection and try again.';
    } else if (error.message?.includes('No OAuth client')) {
      errorMessage = 'Google authentication not properly configured. Please contact support.';
    } else if (error.message?.includes('SHA-1')) {
      errorMessage = 'App configuration issue. Please update the app or contact support.';
    } else if (Capacitor.isNativePlatform() && !FirebaseAuthentication) {
      errorMessage = 'Native Google sign-in not available. Using web fallback.';
      // Try web fallback on native if plugin not available
      try {
        if (!firebaseAuth) {
          throw new Error('Firebase Auth not initialized');
        }
        const provider = new GoogleAuthProvider();
        provider.addScope('profile');
        provider.addScope('email');
        const result = await signInWithPopup(firebaseAuth, provider);
        return { user: result.user, error: null };
      } catch (fallbackError) {
        console.error('Web fallback also failed:', fallbackError);
      }
    }
    
    return { user: null, error: errorMessage };
  }
};

// Check if Google Auth is available
export const isGoogleAuthAvailable = async (): Promise<boolean> => {
  try {
    if (Capacitor.isNativePlatform()) {
      return FirebaseAuthentication !== null;
    } else {
      // On web, Google Auth is always available
      return true;
    }
  } catch (error) {
    console.error('Google Auth not available:', error);
    return false;
  }
};

// Sign out from Google Auth
export const signOutFromGoogle = async () => {
  try {
    if (Capacitor.isNativePlatform() && FirebaseAuthentication) {
      await FirebaseAuthentication.signOut();
      console.log('✅ Firebase Auth native sign-out successful');
    }
    // Firebase sign-out is handled elsewhere
  } catch (error) {
    console.error('❌ Firebase Auth sign-out error:', error);
  }
};

/**
 * Email/Password Authentication Functions
 * For Google Play Store reviewer access and regular users
 */

// Sign in with email and password
export const signInWithEmailPassword = async (email: string, password: string) => {
  try {
    console.log('📧 Attempting email/password sign-in...');
    
    if (!firebaseAuth) {
      throw new Error('Firebase Auth not initialized');
    }
    
    const userCredential = await signInWithEmailAndPassword(firebaseAuth, email, password);
    
    console.log('✅ Email/password sign-in successful:', userCredential.user.email);
    
    // Check if this is the Play Store reviewer account and apply bypass
    const isReviewer = await checkAndApplyReviewerBypass(userCredential.user.email || '');
    
    return { 
      user: userCredential.user, 
      error: null,
      isReviewer 
    };
  } catch (error: any) {
    console.error('❌ Email/password sign-in error:', error);
    
    let errorMessage = 'Email/password sign-in failed. Please try again.';
    
    if (error.code === 'auth/user-not-found') {
      errorMessage = 'No account found with this email address.';
    } else if (error.code === 'auth/wrong-password') {
      errorMessage = 'Incorrect password. Please try again.';
    } else if (error.code === 'auth/invalid-email') {
      errorMessage = 'Invalid email address format.';
    } else if (error.code === 'auth/too-many-requests') {
      errorMessage = 'Too many failed attempts. Please try again later.';
    } else if (error.code === 'auth/network-request-failed') {
      errorMessage = 'Network error. Please check your connection and try again.';
    }
    
    return { user: null, error: errorMessage, isReviewer: false };
  }
};

// Create account with email and password
export const createAccountWithEmailPassword = async (email: string, password: string, displayName?: string) => {
  try {
    console.log('📧 Creating new account with email/password...');
    
    if (!firebaseAuth) {
      throw new Error('Firebase Auth not initialized');
    }
    
    const userCredential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
    
    // Update display name if provided
    if (displayName && userCredential.user) {
      await updateProfile(userCredential.user, {
        displayName: displayName
      });
    }
    
    console.log('✅ Account creation successful:', userCredential.user.email);
    
    // Check if this is the Play Store reviewer account and apply bypass
    const isReviewer = await checkAndApplyReviewerBypass(userCredential.user.email || '');
    
    return { 
      user: userCredential.user, 
      error: null,
      isReviewer 
    };
  } catch (error: any) {
    console.error('❌ Account creation error:', error);
    
    let errorMessage = 'Account creation failed. Please try again.';
    
    if (error.code === 'auth/email-already-in-use') {
      errorMessage = 'An account with this email already exists. Try signing in instead.';
    } else if (error.code === 'auth/invalid-email') {
      errorMessage = 'Invalid email address format.';
    } else if (error.code === 'auth/weak-password') {
      errorMessage = 'Password is too weak. Please choose a stronger password.';
    } else if (error.code === 'auth/network-request-failed') {
      errorMessage = 'Network error. Please check your connection and try again.';
    }
    
    return { user: null, error: errorMessage, isReviewer: false };
  }
};

/**
 * Play Store Reviewer Bypass Logic
 * CRITICAL: This is for Google Play Store submission review only
 * The reviewer account gets unlimited access to test all premium features
 */
const checkAndApplyReviewerBypass = async (email: string): Promise<boolean> => {
  const REVIEWER_EMAIL = 'epulsepoints@gmail.com';
  
  if (email === REVIEWER_EMAIL) {
    console.log('🏆 Play Store Reviewer account detected - Applying premium bypass');
    
    try {
      // Import billing service and premium functions here to avoid circular dependencies
      const { billingService } = await import('../services/BillingService');
      
      // Apply reviewer bypass - this unlocks all premium features
      // This is specifically for Play Store review process
      await applyReviewerPremiumAccess();
      
      return true;
    } catch (error) {
      console.error('❌ Failed to apply reviewer bypass:', error);
    }
  }
  
  return false;
};

/**
 * Apply unlimited premium access for Play Store reviewer
 * This function is called ONLY for the reviewer account during app review
 * It ensures all premium features are accessible for testing
 */
const applyReviewerPremiumAccess = async () => {
  try {
    console.log('🔓 Applying reviewer premium access...');
    
    // Get the current user from Firebase auth
    const { auth } = await import('../firebase');
    
    if (auth.currentUser && auth.currentUser.email === 'epulsepoints@gmail.com') {
      // Import UserService to grant unlimited currencies
      const { UserService } = await import('../services/userService');
      
      // Grant reviewer-level currencies in Firebase
      await UserService.grantReviewerCurrencies(auth.currentUser.uid);
      
      console.log('✅ Reviewer currencies granted in Firebase');
    }
    
    // This would typically interact with your game state or billing service
    // to unlock premium features. For now, we'll emit an event that the
    // game state can listen to.
    
    const reviewerEvent = new CustomEvent('reviewerAccessGranted', {
      detail: {
        unlimitedHearts: true,
        unlimitedPulsepoints: true,
        unlimitedGems: true,
        premiumContent: true,
        ecgAnalysis: true,
        timestamp: Date.now()
      }
    });
    
    window.dispatchEvent(reviewerEvent);
    
    console.log('✅ Reviewer premium access applied successfully');
  } catch (error) {
    console.error('❌ Failed to apply reviewer premium access:', error);
  }
};
