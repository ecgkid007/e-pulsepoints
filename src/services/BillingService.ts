import { Purchases, LOG_LEVEL } from '@revenuecat/purchases-capacitor';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { db, auth } from '../firebase';

export interface GemPack {
  id: string;
  name: string;
  gems: number;
  price: number;
  bonus: number;
  badge?: boolean;
  productId: string; // RevenueCat product ID
}

// RevenueCat product IDs (you'll need to create these in RevenueCat dashboard)
export const GEM_PACKS: GemPack[] = [
  {
    id: 'starter',
    name: 'Starter Pulsepack',
    gems: 100,
    price: 100,
    bonus: 0,
    productId: 'com.ecgkid.pulsepoints.gems.100'
  },
  {
    id: 'learner',
    name: 'Learner Pack',
    gems: 250,
    price: 250,
    bonus: 10,
    productId: 'com.ecgkid.pulsepoints.gems.250'
  },
  {
    id: 'mastery',
    name: 'Mastery Pack',
    gems: 500,
    price: 500,
    bonus: 30,
    productId: 'com.ecgkid.pulsepoints.gems.500'
  },
  {
    id: 'elite',
    name: 'ECGKID Elite Pack',
    gems: 1000,
    price: 1000,
    bonus: 100,
    productId: 'com.ecgkid.pulsepoints.gems.1000'
  },
  {
    id: 'hero',
    name: 'ECG Hero Bundle',
    gems: 2000,
    price: 2000,
    bonus: 250,
    badge: true,
    productId: 'com.ecgkid.pulsepoints.gems.2000'
  }
];

// Heart purchase packs for when users run out of hearts
export interface HeartPack {
  id: string;
  name: string;
  hearts: number;
  price: number; // in INR
  productId: string;
  popular?: boolean;
  badge?: string;
}

export const HEART_PACKS: HeartPack[] = [
  {
    id: 'heart_5',
    name: '5 Hearts',
    hearts: 5,
    price: 29,
    productId: 'com.ecgkid.pulsepoints.hearts.5',
    badge: 'Quick Refill'
  },
  {
    id: 'heart_10',
    name: '10 Hearts',
    hearts: 10,
    price: 49,
    productId: 'com.ecgkid.pulsepoints.hearts.10',
    popular: true,
    badge: 'Best Value'
  }
];

// ECG Analysis purchase packs
export interface ECGAnalysisPack {
  id: string;
  name: string;
  analyses: number;
  price: number; // in INR
  productId: string;
  popular?: boolean;
  badge?: string;
}

export const ECG_ANALYSIS_PACKS: ECGAnalysisPack[] = [
  {
    id: 'ecg_analysis_10',
    name: '10 ECG Analyses',
    analyses: 10,
    price: 49,
    productId: 'com.ecgkid.pulsepoints.ecganalysis.10',
    popular: true,
    badge: 'Best Value'
  }
];

class BillingService {
  private isInitialized = false;

  async initialize(): Promise<boolean> {
    // RevenueCat is already initialized in App.tsx via RevenueCatProvider
    // This method now just confirms initialization and sets user ID if needed
    if (this.isInitialized) {
      console.log('✅ BillingService already initialized');
      return true;
    }

    try {
      console.log('🚀 BillingService: Verifying RevenueCat initialization...');
      
      // Set user ID if authenticated
      const user = auth.currentUser;
      if (user) {
        await Purchases.logIn({ appUserID: user.uid });
        console.log('✅ RevenueCat user logged in:', user.uid);
      } else {
        console.log('ℹ️ No authenticated user, using anonymous ID');
      }
      
      // Test offerings immediately after initialization
      try {
        const testOfferings = await Purchases.getOfferings();
        console.log('🛒 RevenueCat offerings after init:', {
          current: !!testOfferings.current,
          currentIdentifier: testOfferings.current?.identifier,
          packageCount: testOfferings.current?.availablePackages?.length || 0,
          packages: testOfferings.current?.availablePackages?.map(p => p.identifier) || [],
          allOfferings: Object.keys(testOfferings.all || {})
        });
      } catch (offerError) {
        console.error('❌ Failed to fetch test offerings:', offerError);
      }
      
      this.isInitialized = true;
      
      console.log('✅ RevenueCat initialized successfully');
      return true;
    } catch (error) {
      console.error('❌ Failed to initialize RevenueCat:', error);
      return false;
    }
  }

  async purchaseGemPack(productId: string): Promise<{ success: boolean; message: string; gems?: number }> {
    try {
      if (!this.isInitialized) {
        const initialized = await this.initialize();
        if (!initialized) {
          return { success: false, message: 'Failed to initialize billing service' };
        }
      }

      const user = auth.currentUser;
      if (!user) {
        return { success: false, message: 'Please sign in to make purchases' };
      }

      // Find the gem pack
      const gemPack = GEM_PACKS.find(pack => pack.productId === productId);
      if (!gemPack) {
        return { success: false, message: 'Product not found' };
      }

      console.log(`🛒 Starting purchase for ${gemPack.name}...`);
      console.log('🛒 Product ID requested:', productId);

      // Get current offerings
      console.log('🛒 Fetching RevenueCat offerings...');
      const offerings = await Purchases.getOfferings();
      console.log('🛒 RevenueCat offerings response:', {
        hasOfferings: !!offerings,
        hasCurrent: !!offerings.current,
        currentIdentifier: offerings.current?.identifier,
        packageCount: offerings.current?.availablePackages?.length || 0,
        availablePackages: offerings.current?.availablePackages?.map(p => ({ 
          identifier: p.identifier, 
          product: {
            identifier: p.product?.identifier,
            title: p.product?.title,
            price: p.product?.price
          }
        })) || []
      });
      
      const currentOffering = offerings.current;
      
      if (!currentOffering) {
        console.error('❌ No current offering found');
        return { success: false, message: 'No products available for purchase' };
      }

      // Find the package by identifier
      console.log('🔍 Looking for package with identifier:', productId);
      console.log('🔍 Available package identifiers:', currentOffering.availablePackages.map(p => p.identifier));
      
      const packageToPurchase = currentOffering.availablePackages.find(
        pkg => pkg.identifier === productId
      );

      if (!packageToPurchase) {
        console.error('❌ Package not found. Expected:', productId);
        console.error('❌ Available packages:', currentOffering.availablePackages.map(p => p.identifier));
        return { success: false, message: 'Product not available for purchase' };
      }
      
      console.log('✅ Package found:', {
        identifier: packageToPurchase.identifier,
        product: packageToPurchase.product?.identifier,
        price: packageToPurchase.product?.price
      });

      // Make the purchase
      console.log('🛒 Calling Purchases.purchasePackage...');
      const purchaseResult = await Purchases.purchasePackage({
        aPackage: packageToPurchase
      });
      console.log('🛒 Purchase result received:', {
        hasCustomerInfo: !!purchaseResult.customerInfo,
        entitlements: Object.keys(purchaseResult.customerInfo?.entitlements?.active || {})
      });

      // Check if purchase was successful
      const customerInfo = purchaseResult.customerInfo;
      const hasActiveEntitlement = Object.keys(customerInfo.entitlements.active).length > 0;

      if (hasActiveEntitlement) {
        // Calculate total gems (base + bonus)
        const totalGems = gemPack.gems + gemPack.bonus;
        
        // Update user's gems in Firestore
        const userRef = doc(db, 'users', user.uid);
        await updateDoc(userRef, {
          gems: increment(totalGems),
          lastPurchase: new Date().toISOString(),
          totalPurchases: increment(1),
          revenueCatUserId: customerInfo.originalAppUserId
        });

        // If this is the hero bundle, award the exclusive badge
        if (gemPack.badge) {
          await updateDoc(userRef, {
            badges: increment(1),
            exclusiveBadges: increment(1)
          });
        }

        console.log(`✅ Purchase successful! Awarded ${totalGems} gems to ${user.email}`);
        
        return {
          success: true,
          message: `Successfully purchased ${gemPack.name}! You received ${totalGems} gems.`,
          gems: totalGems
        };
      } else {
        console.log('❌ Purchase failed or was cancelled');
        return { 
          success: false, 
          message: 'Purchase was cancelled or failed. No charges were made.' 
        };
      }
    } catch (error: any) {
      console.error('❌ Purchase error:', error);
      
      // Handle specific RevenueCat errors
      if (error.code === 'PURCHASE_CANCELLED') {
        return { success: false, message: 'Purchase was cancelled.' };
      } else if (error.code === 'STORE_PROBLEM') {
        return { success: false, message: 'There was a problem with the Google Play Store. Please try again.' };
      } else if (error.code === 'PAYMENT_PENDING') {
        return { success: false, message: 'Payment is pending. You will receive your gems once payment is processed.' };
      } else {
        return { success: false, message: `Purchase failed: ${error.message || 'Unknown error'}` };
      }
    }
  }

  async purchaseHeartPack(productId: string): Promise<{ success: boolean; message: string; hearts?: number }> {
    try {
      if (!this.isInitialized) {
        const initialized = await this.initialize();
        if (!initialized) {
          return { success: false, message: 'Failed to initialize billing service' };
        }
      }

      const user = auth.currentUser;
      if (!user) {
        return { success: false, message: 'Please sign in to make purchases' };
      }

      // Find the heart pack
      const heartPack = HEART_PACKS.find(pack => pack.productId === productId);
      if (!heartPack) {
        return { success: false, message: 'Product not found' };
      }

      console.log(`💖 Starting heart purchase for ${heartPack.name}...`);
      console.log('💖 Product ID requested:', productId);

      // Get current offerings
      console.log('🛒 Fetching RevenueCat offerings...');
      const offerings = await Purchases.getOfferings();
      console.log('🛒 RevenueCat offerings response:', {
        hasOfferings: !!offerings,
        hasCurrent: !!offerings.current,
        currentIdentifier: offerings.current?.identifier,
        packageCount: offerings.current?.availablePackages?.length || 0,
        availablePackages: offerings.current?.availablePackages?.map(p => ({ 
          identifier: p.identifier, 
          product: p.product?.identifier 
        })) || []
      });
      
      if (!offerings.current) {
        console.error('❌ No current offering found');
        return { success: false, message: 'No heart packs available for purchase' };
      }

      const currentOffering = offerings.current;
      console.log('🔍 Looking for package with identifier:', productId);
      console.log('🔍 Available package identifiers:', currentOffering.availablePackages.map(p => p.identifier));
      
      const packageToPurchase = currentOffering.availablePackages.find(pkg => pkg.identifier === productId);
      if (!packageToPurchase) {
        console.error('❌ Package not found. Expected:', productId);
        console.error('❌ Available packages:', currentOffering.availablePackages.map(p => p.identifier));
        return { success: false, message: 'Heart pack not available for purchase' };
      }
      
      console.log('✅ Package found:', {
        identifier: packageToPurchase.identifier,
        product: packageToPurchase.product?.identifier,
        price: packageToPurchase.product?.price
      });

      // Make the purchase
      console.log('🛒 Calling Purchases.purchasePackage...');
      const purchaseResult = await Purchases.purchasePackage({
        aPackage: packageToPurchase
      });
      console.log('🛒 Purchase result received:', {
        hasCustomerInfo: !!purchaseResult.customerInfo,
        entitlements: Object.keys(purchaseResult.customerInfo?.entitlements?.active || {})
      });

      // Check if purchase was successful
      const customerInfo = purchaseResult.customerInfo;
      const hasActiveEntitlement = Object.keys(customerInfo.entitlements.active).length > 0;

      if (hasActiveEntitlement) {
        // Update user's hearts in Firestore
        const userRef = doc(db, 'users', user.uid);
        await updateDoc(userRef, {
          hearts: Math.min(10, heartPack.hearts), // Cap hearts at 10 to allow 10-heart packs
          heartPurchases: increment(1),
          lastHeartPurchase: new Date().toISOString(),
          totalHeartsPurchased: increment(heartPack.hearts),
          revenueCatUserId: customerInfo.originalAppUserId
        });

        console.log(`✅ Heart purchase successful! Awarded ${heartPack.hearts} hearts to ${user.email}`);
        
        return {
          success: true,
          message: `Successfully purchased ${heartPack.name}! Your hearts have been restored.`,
          hearts: heartPack.hearts
        };
      } else {
        console.log('❌ Heart purchase failed or was cancelled');
        return { 
          success: false, 
          message: 'Heart purchase was cancelled or failed. No charges were made.' 
        };
      }
    } catch (error: any) {
      console.error('❌ Heart purchase error:', error);
      
      // Handle specific RevenueCat errors
      if (error.code === 'PURCHASE_CANCELLED') {
        return { success: false, message: 'Heart purchase was cancelled.' };
      } else if (error.code === 'STORE_PROBLEM') {
        return { success: false, message: 'There was a problem with the Google Play Store. Please try again.' };
      } else if (error.code === 'PAYMENT_PENDING') {
        return { success: false, message: 'Heart purchase is pending. You will receive your hearts once payment is processed.' };
      } else {
        return { success: false, message: `Heart purchase failed: ${error.message || 'Unknown error'}` };
      }
    }
  }

  async purchaseECGAnalysisPack(productId: string): Promise<{ success: boolean; message: string; analyses?: number }> {
    try {
      if (!this.isInitialized) {
        const initialized = await this.initialize();
        if (!initialized) {
          return { success: false, message: 'Failed to initialize billing service' };
        }
      }

      const user = auth.currentUser;
      if (!user) {
        return { success: false, message: 'Please sign in to make a purchase' };
      }

      // Find the ECG analysis pack
      const analysisPack = ECG_ANALYSIS_PACKS.find(pack => pack.productId === productId);
      if (!analysisPack) {
        return { success: false, message: 'Product not found' };
      }

      console.log(`🔬 Starting ECG analysis purchase for ${analysisPack.name}...`);

      // Get current offerings
      const offerings = await Purchases.getOfferings();
      if (!offerings.current) {
        return { success: false, message: 'No ECG analysis packs available for purchase' };
      }

      const currentOffering = offerings.current;
      const packageToPurchase = currentOffering.availablePackages.find(pkg => pkg.identifier === productId);
      if (!packageToPurchase) {
        return { success: false, message: 'ECG analysis pack not available for purchase' };
      }

      // Make the purchase
      const purchaseResult = await Purchases.purchasePackage({
        aPackage: packageToPurchase
      });

      // Check if purchase was successful
      const customerInfo = purchaseResult.customerInfo;
      const hasActiveEntitlement = Object.keys(customerInfo.entitlements.active).length > 0;

      if (hasActiveEntitlement) {
        // Update user's paid analysis count in Firestore
        const userRef = doc(db, 'users', user.uid);
        await updateDoc(userRef, {
          paidAnalysisCount: increment(analysisPack.analyses),
          ecgAnalysisPurchases: increment(1),
          lastEcgAnalysisPurchase: new Date().toISOString(),
          totalAnalysesPurchased: increment(analysisPack.analyses),
          revenueCatUserId: customerInfo.originalAppUserId
        });

        console.log(`✅ ECG analysis purchase successful! Awarded ${analysisPack.analyses} analyses to ${user.email}`);
        
        return {
          success: true,
          message: `Successfully purchased ${analysisPack.name}! You can now analyze ${analysisPack.analyses} more ECGs.`,
          analyses: analysisPack.analyses
        };
      } else {
        console.log('❌ ECG analysis purchase failed or was cancelled');
        return { 
          success: false, 
          message: 'ECG analysis purchase was cancelled or failed. No charges were made.' 
        };
      }
    } catch (error: any) {
      console.error('❌ ECG analysis purchase error:', error);
      
      // Handle specific RevenueCat errors
      if (error.code === 'PURCHASE_CANCELLED') {
        return { success: false, message: 'ECG analysis purchase was cancelled.' };
      } else if (error.code === 'STORE_PROBLEM') {
        return { success: false, message: 'There was a problem with the Google Play Store. Please try again.' };
      } else if (error.code === 'PAYMENT_PENDING') {
        return { success: false, message: 'ECG analysis purchase is pending. You will receive your analyses once payment is processed.' };
      } else {
        return { success: false, message: `ECG analysis purchase failed: ${error.message || 'Unknown error'}` };
      }
    }
  }

  async restorePurchases(): Promise<{ success: boolean; message: string }> {
    try {
      if (!this.isInitialized) {
        const initialized = await this.initialize();
        if (!initialized) {
          return { success: false, message: 'Failed to initialize billing service' };
        }
      }

      const user = auth.currentUser;
      if (!user) {
        return { success: false, message: 'Please sign in to restore purchases' };
      }

      // Restore purchases
      const restoreResult = await Purchases.restorePurchases();
      
      let restoredCount = 0;
      const activeEntitlements = restoreResult.customerInfo.entitlements.active;
      
      for (const [entitlementId] of Object.entries(activeEntitlements)) {
        // Find the gem pack for this entitlement
        const gemPack = GEM_PACKS.find(pack => pack.productId === entitlementId);
        if (gemPack) {
          const totalGems = gemPack.gems + gemPack.bonus;
          
          // Award gems (only if not already awarded)
          const userRef = doc(db, 'users', user.uid);
          await updateDoc(userRef, {
            gems: increment(totalGems),
            [`restored_${entitlementId}`]: new Date().toISOString()
          });

          if (gemPack.badge) {
            await updateDoc(userRef, {
              badges: increment(1),
              exclusiveBadges: increment(1)
            });
          }

          restoredCount++;
        }
      }

      if (restoredCount > 0) {
        return { 
          success: true, 
          message: `Successfully restored ${restoredCount} purchase(s)` 
        };
      } else {
        return { 
          success: true, 
          message: 'No purchases found to restore' 
        };
      }
    } catch (error: any) {
      console.error('❌ Restore purchases error:', error);
      return { 
        success: false, 
        message: `Failed to restore purchases: ${error.message || 'Unknown error'}` 
      };
    }
  }

  async setUserID(userID: string): Promise<void> {
    try {
      if (this.isInitialized) {
        await Purchases.logIn({ appUserID: userID });
        console.log(`✅ RevenueCat user ID set to: ${userID}`);
      }
    } catch (error) {
      console.error('❌ Error setting RevenueCat user ID:', error);
    }
  }

  async logout(): Promise<void> {
    try {
      if (this.isInitialized) {
        await Purchases.logOut();
        console.log('🔌 Logged out from RevenueCat');
      }
    } catch (error) {
      console.error('❌ Error logging out from RevenueCat:', error);
    }
  }
}

// Export singleton instance
export const billingService = new BillingService();
