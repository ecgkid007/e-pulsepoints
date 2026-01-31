/**
 * Premium Feature Utility Functions
 * Handles reviewer bypass and premium feature detection
 * For Google Play Store submission and premium user management
 */

import { User } from '@/types/game';

/**
 * Check if a user has unlimited hearts access
 * Used throughout the app to bypass heart restrictions
 */
export const hasUnlimitedHearts = (user: User | null): boolean => {
  if (!user) return false;
  
  // Reviewer account gets unlimited hearts
  if (user.isReviewer || user.hasUnlimitedAccess) {
    return true;
  }
  
  // Check premium features flag
  if (user.premiumFeatures?.unlimitedHearts) {
    return true;
  }
  
  // Check if hearts are at reviewer level (999+)
  if (user.hearts >= 999) {
    return true;
  }
  
  return false;
};

/**
 * Check if a user has unlimited pulsepoints access
 * Used for premium purchases and content unlocking
 */
export const hasUnlimitedPulsepoints = (user: User | null): boolean => {
  if (!user) return false;
  
  // Reviewer account gets unlimited pulsepoints
  if (user.isReviewer || user.hasUnlimitedAccess) {
    return true;
  }
  
  // Check premium features flag
  if (user.premiumFeatures?.unlimitedPulsepoints) {
    return true;
  }
  
  // Check if pulsepoints are at reviewer level (99999+)
  if (user.pulsepoints >= 99999) {
    return true;
  }
  
  return false;
};

/**
 * Check if a user has access to premium content
 * Used for module unlocking and advanced features
 */
export const hasPremiumContent = (user: User | null): boolean => {
  if (!user) return false;
  
  // Reviewer account gets all premium content
  if (user.isReviewer || user.hasUnlimitedAccess) {
    return true;
  }
  
  // Check premium features flag
  if (user.premiumFeatures?.premiumContent) {
    return true;
  }
  
  // Add other premium subscription checks here in the future
  return false;
};

/**
 * Check if a user has ECG analysis access
 * Used for AI-powered ECG analysis features
 */
export const hasECGAnalysisAccess = (user: User | null): boolean => {
  if (!user) return false;
  
  // Reviewer account gets unlimited ECG analysis
  if (user.isReviewer || user.hasUnlimitedAccess) {
    return true;
  }
  
  // Check premium features flag
  if (user.premiumFeatures?.ecgAnalysis) {
    return true;
  }
  
  // Check if user has remaining ECG credits
  if (user.ecgCredits && user.ecgCredits > 0) {
    return true;
  }
  
  // Check free analysis count
  if (user.freeAnalysisCount === undefined || user.freeAnalysisCount < 5) {
    return true;
  }
  
  return false;
};

/**
 * Check if this is the Play Store reviewer account
 * Used for special handling and debugging
 */
export const isReviewerAccount = (user: User | null): boolean => {
  if (!user) return false;
  
  // Check email match
  if (user.email === 'epulsepoints@gmail.com') {
    return true;
  }
  
  // Check reviewer flag
  if (user.isReviewer) {
    return true;
  }
  
  return false;
};

/**
 * Apply reviewer premium access to a user object
 * This function is called when the reviewer account logs in
 */
export const applyReviewerAccess = (user: User): User => {
  console.log('🏆 Applying reviewer premium access to user:', user.email);
  
  return {
    ...user,
    hearts: 999,
    gems: 99999,
    pulsepoints: 99999,
    ecgCredits: 999,
    isReviewer: true,
    hasUnlimitedAccess: true,
    premiumFeatures: {
      unlimitedHearts: true,
      unlimitedPulsepoints: true,
      premiumContent: true,
      ecgAnalysis: true
    }
  };
};

/**
 * Get premium status summary for display
 * Used in UI components to show current premium status
 */
export const getPremiumStatus = (user: User | null) => {
  if (!user) {
    return {
      hasAnyPremium: false,
      unlimitedHearts: false,
      unlimitedPulsepoints: false,
      premiumContent: false,
      ecgAnalysis: false,
      isReviewer: false
    };
  }
  
  const status = {
    unlimitedHearts: hasUnlimitedHearts(user),
    unlimitedPulsepoints: hasUnlimitedPulsepoints(user),
    premiumContent: hasPremiumContent(user),
    ecgAnalysis: hasECGAnalysisAccess(user),
    isReviewer: isReviewerAccount(user)
  };
  
  return {
    ...status,
    hasAnyPremium: Object.values(status).some(Boolean)
  };
};