/**
 * RevenueCat TypeScript Types
 * 
 * Type definitions for RevenueCat purchases, offerings, and entitlements
 */

import { CustomerInfo, PurchasesPackage, PurchasesOfferings } from '@revenuecat/purchases-capacitor';

export interface RevenueCatConfig {
  apiKey: string;
  appUserId?: string;
  useAmazon?: boolean;
  observerMode?: boolean;
}

export interface PurchaseResult {
  success: boolean;
  customerInfo?: CustomerInfo;
  productIdentifier?: string;
  error?: string;
}

export interface RestoreResult {
  success: boolean;
  customerInfo?: CustomerInfo;
  error?: string;
}

export interface EntitlementStatus {
  isActive: boolean;
  willRenew: boolean;
  expirationDate?: string;
  productIdentifier?: string;
}

export interface ProductReward {
  hearts?: number;
  gems?: number;
  xp?: number;
  pulsepoints?: number;
  ecgAnalysisCredits?: number;
}

/**
 * Maps RevenueCat product IDs to app rewards
 */
export const PRODUCT_REWARDS: Record<string, ProductReward> = {
  // Consumable Products
  'com.ecgkid.pulsepoints.hearts.5': {
    hearts: 5
  },
  'com.ecgkid.pulsepoints.gems.500': {
    gems: 500
  },
  'com.ecgkid.pulsepoints.1': {
    pulsepoints: 1
  },
  'com.ecgkid.pulsepoints.5': {
    pulsepoints: 5
  },
  'com.ecgkid.pulsepoints.10': {
    pulsepoints: 10
  },
  'com.ecgkid.pulsepoints.ecganalysis.10': {
    ecgAnalysisCredits: 10
  },
  
  // Combo Bundles
  'com.ecgkid.combo.starter': {
    gems: 1000,
    xp: 500,
    pulsepoints: 2
  },
  'com.ecgkid.combo.learner': {
    hearts: 5,
    gems: 1500,
    pulsepoints: 3
  },
  'com.ecgkid.combo.pro': {
    hearts: 5,
    gems: 2500,
    pulsepoints: 5
  },
  'com.ecgkid.combo.master': {
    hearts: 5,
    gems: 4000,
    pulsepoints: 8
  },
  'com.ecgkid.combo.ultimate': {
    hearts: 5,
    gems: 8000,
    pulsepoints: 15,
    ecgAnalysisCredits: 20
  },
  'com.ecgkid.combo.gems': {
    hearts: 5,
    gems: 5000,
    pulsepoints: 2
  },
  'com.ecgkid.combo.hearts': {
    hearts: 5,
    gems: 1000,
    pulsepoints: 2
  },
  'com.ecgkid.combo.analysis': {
    gems: 2000,
    pulsepoints: 3,
    ecgAnalysisCredits: 50
  },
  
  // Subscriptions (Pro entitlement)
  'monthly': {
    // Pro subscription - handled via entitlement
  },
  'yearly': {
    // Pro subscription - handled via entitlement
  },
  'lifetime': {
    // Pro subscription - handled via entitlement
  }
};

// Removed: No longer using hardcoded offering identifiers - always use offerings.current

export interface RevenueCatContextType {
  customerInfo: CustomerInfo | null;
  offerings: PurchasesOfferings | null;
  isProUser: boolean;
  isLoading: boolean;
  purchasePackage: (pkg: PurchasesPackage) => Promise<PurchaseResult>;
  restorePurchases: () => Promise<RestoreResult>;
  showPaywall: () => void;
  showCustomerCenter: () => void;
  getProductRewards: (productId: string) => ProductReward | undefined;
}
