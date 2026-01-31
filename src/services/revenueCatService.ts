/**
 * RevenueCat Service
 * 
 * Handles all RevenueCat SDK operations for in-app purchases and subscriptions
 * 
 * Features:
 * - SDK initialization with API key
 * - Purchase handling for consumables and subscriptions
 * - Entitlement checking (Pro subscription)
 * - Customer info management
 * - Restore purchases
 * - Offering retrieval
 * 
 * @see https://www.revenuecat.com/docs/getting-started/installation/capacitor
 */

import { 
  Purchases,
  CustomerInfo,
  LOG_LEVEL,
  PurchasesOfferings,
  PurchasesPackage,
  PurchasesStoreProduct
} from '@revenuecat/purchases-capacitor';
import { Capacitor } from '@capacitor/core';
import {
  RevenueCatConfig,
  PurchaseResult,
  RestoreResult,
  EntitlementStatus,
  ProductReward,
  PRODUCT_REWARDS
} from '@/types/revenuecat';

class RevenueCatService {
  private static instance: RevenueCatService;
  private initialized = false;
  private customerInfo: CustomerInfo | null = null;
  private offerings: PurchasesOfferings | null = null;

  // Pro entitlement identifier (must match RevenueCat dashboard)
  private readonly PRO_ENTITLEMENT_ID = 'E-pulsepoints Pro';

  private constructor() {}

  public static getInstance(): RevenueCatService {
    if (!RevenueCatService.instance) {
      RevenueCatService.instance = new RevenueCatService();
    }
    return RevenueCatService.instance;
  }

  /**
   * Initialize RevenueCat SDK
   * Must be called before any other operations
   * 
   * @param config - Configuration including API key and optional user ID
   */
  public async initialize(config: RevenueCatConfig): Promise<void> {
    if (this.initialized) {
      console.log('✅ RevenueCat already initialized');
      return;
    }

    try {
      console.log('🚀 Initializing RevenueCat SDK...');

      // Only initialize on native platforms
      if (!Capacitor.isNativePlatform()) {
        console.warn('⚠️ RevenueCat only works on native platforms (Android/iOS)');
        return;
      }

      // Configure SDK
      await Purchases.configure({
        apiKey: config.apiKey,
        appUserID: config.appUserId,
        useAmazon: config.useAmazon || false
      });

      // Always enable debug logs for production troubleshooting
      await Purchases.setLogLevel({ level: LOG_LEVEL.DEBUG });

      // Get initial customer info
      const { customerInfo } = await Purchases.getCustomerInfo();
      this.customerInfo = customerInfo;

      // Get available offerings
      await this.refreshOfferings();

      this.initialized = true;
      console.log('✅ RevenueCat initialized successfully');
      console.log('👤 Customer ID:', customerInfo.originalAppUserId);
      console.log('💎 Active subscriptions:', Object.keys(customerInfo.entitlements.active).join(', ') || 'None');
      
      // Log offering details for debugging
      if (this.offerings?.current) {
        console.log('🛒 RC current offering:', this.offerings.current.identifier);
        console.log('🛒 RC packages:', this.offerings.current.availablePackages?.map(p => p.identifier) || []);
        console.log('🛒 Available offerings after initialization:', {
          current: this.offerings.current.identifier,
          currentPackages: this.offerings.current.availablePackages?.length || 0
        });
      } else {
        console.error('❌ No current offering available after initialization');
      }

    } catch (error) {
      console.error('❌ RevenueCat initialization failed:', error);
      throw error;
    }
  }

  /**
   * Check if SDK is initialized
   */
  public isInitialized(): boolean {
    return this.initialized;
  }

  /**
   * Get current customer info
   * Refreshes from server if force = true
   */
  public async getCustomerInfo(force = false): Promise<CustomerInfo | null> {
    if (!this.initialized) {
      console.warn('⚠️ RevenueCat not initialized');
      return null;
    }

    try {
      if (force) {
        const { customerInfo } = await Purchases.getCustomerInfo();
        this.customerInfo = customerInfo;
      }
      return this.customerInfo;
    } catch (error) {
      console.error('❌ Failed to get customer info:', error);
      return null;
    }
  }

  /**
   * Refresh available offerings from RevenueCat
   */
  public async refreshOfferings(): Promise<PurchasesOfferings | null> {
    if (!this.initialized) {
      console.warn('⚠️ RevenueCat not initialized');
      return null;
    }

    try {
      const result = await Purchases.getOfferings();
      this.offerings = result;
      
      console.log('📦 Available offerings:', {
        current: result.current?.identifier,
        all: Object.keys(result.all).join(', ')
      });

      return result;
    } catch (error) {
      console.error('❌ Failed to refresh offerings:', error);
      return null;
    }
  }

  /**
   * Get current offerings (cached)
   */
  public getOfferings(): PurchasesOfferings | null {
    return this.offerings;
  }

  /**
   * Get specific offering by identifier
   */
  public getOffering(identifier: string): PurchasesOfferings['all'][string] | null {
    return this.offerings?.all[identifier] || null;
  }

  /**
   * Purchase a package
   * 
   * @param pkg - Package to purchase
   * @returns Purchase result with customer info
   */
  public async purchasePackage(pkg: PurchasesPackage): Promise<PurchaseResult> {
    console.log('🛒 revenueCatService.purchasePackage called');
    
    if (!this.initialized) {
      console.error('❌ RevenueCat not initialized');
      return {
        success: false,
        error: 'RevenueCat not initialized'
      };
    }

    try {
      console.log('📦 Package to purchase:', {
        identifier: pkg.identifier,
        productId: pkg.product?.identifier,
        title: pkg.product?.title,
        price: pkg.product?.priceString
      });
      
      console.log('🚀 Calling Purchases.purchasePackage SDK method...');

      const { customerInfo, productIdentifier } = await Purchases.purchasePackage({
        aPackage: pkg
      });

      this.customerInfo = customerInfo;

      console.log('✅ Purchase successful!');
      console.log('🏷️ Product identifier:', productIdentifier);
      console.log('💎 New entitlements:', Object.keys(customerInfo.entitlements.active).join(', ') || 'None');

      return {
        success: true,
        customerInfo,
        productIdentifier
      };

    } catch (error: any) {
      console.error('❌ Purchase failed in service:', error);
      console.error('❌ Error code:', error.code);
      console.error('❌ Error message:', error.message);
      console.error('❌ User cancelled:', error.userCancelled);

      // Handle user cancellation gracefully
      if (error.code === 'PURCHASE_CANCELLED' || error.userCancelled) {
        return {
          success: false,
          error: 'Purchase cancelled by user'
        };
      }

      return {
        success: false,
        error: error.message || 'Purchase failed'
      };
    }
  }

  /**
   * Purchase a product directly by product ID
   * 
   * @param productId - Product identifier from Google Play
   * @returns Purchase result
   */
  public async purchaseProduct(productId: string): Promise<PurchaseResult> {
    if (!this.initialized) {
      return {
        success: false,
        error: 'RevenueCat not initialized'
      };
    }

    try {
      console.log('🛒 Purchasing product:', productId);

      const { customerInfo } = await Purchases.purchaseStoreProduct({
        product: { identifier: productId } as PurchasesStoreProduct
      });

      this.customerInfo = customerInfo;

      console.log('✅ Purchase successful:', productId);

      return {
        success: true,
        customerInfo,
        productIdentifier: productId
      };

    } catch (error: any) {
      console.error('❌ Purchase failed:', error);

      if (error.code === 'PURCHASE_CANCELLED' || error.userCancelled) {
        return {
          success: false,
          error: 'Purchase cancelled by user'
        };
      }

      return {
        success: false,
        error: error.message || 'Purchase failed'
      };
    }
  }

  /**
   * Restore previous purchases
   * 
   * @returns Restore result with customer info
   */
  public async restorePurchases(): Promise<RestoreResult> {
    if (!this.initialized) {
      return {
        success: false,
        error: 'RevenueCat not initialized'
      };
    }

    try {
      console.log('🔄 Restoring purchases...');

      const { customerInfo } = await Purchases.restorePurchases();
      this.customerInfo = customerInfo;

      console.log('✅ Restore successful');
      console.log('💎 Active entitlements:', Object.keys(customerInfo.entitlements.active).join(', '));

      return {
        success: true,
        customerInfo
      };

    } catch (error: any) {
      console.error('❌ Restore failed:', error);
      return {
        success: false,
        error: error.message || 'Restore failed'
      };
    }
  }

  /**
   * Check if user has Pro entitlement
   * 
   * @returns True if user has active Pro subscription
   */
  public async isProUser(): Promise<boolean> {
    const customerInfo = await this.getCustomerInfo();
    
    if (!customerInfo) {
      return false;
    }

    const proEntitlement = customerInfo.entitlements.active[this.PRO_ENTITLEMENT_ID];
    return !!proEntitlement && proEntitlement.isActive;
  }

  /**
   * Get detailed Pro entitlement status
   */
  public async getProStatus(): Promise<EntitlementStatus> {
    const customerInfo = await this.getCustomerInfo();
    
    if (!customerInfo) {
      return { isActive: false, willRenew: false };
    }

    const proEntitlement = customerInfo.entitlements.active[this.PRO_ENTITLEMENT_ID];
    
    if (!proEntitlement) {
      return { isActive: false, willRenew: false };
    }

    return {
      isActive: proEntitlement.isActive,
      willRenew: proEntitlement.willRenew,
      expirationDate: proEntitlement.expirationDate || undefined,
      productIdentifier: proEntitlement.productIdentifier
    };
  }

  /**
   * Get rewards for a product ID
   * 
   * @param productId - Product identifier
   * @returns Product rewards (hearts, gems, xp, etc.)
   */
  public getProductRewards(productId: string): ProductReward | undefined {
    return PRODUCT_REWARDS[productId];
  }

  /**
   * Login with custom app user ID
   * 
   * @param appUserId - Custom user ID (e.g., Firebase UID)
   */
  public async login(appUserId: string): Promise<void> {
    if (!this.initialized) {
      console.warn('⚠️ RevenueCat not initialized');
      return;
    }

    try {
      console.log('🔐 Logging in with user ID:', appUserId);

      const { customerInfo } = await Purchases.logIn({ appUserID: appUserId });
      this.customerInfo = customerInfo;

      console.log('✅ Login successful');

    } catch (error) {
      console.error('❌ Login failed:', error);
      throw error;
    }
  }

  /**
   * Logout current user
   */
  public async logout(): Promise<void> {
    if (!this.initialized) {
      console.warn('⚠️ RevenueCat not initialized');
      return;
    }

    try {
      console.log('🚪 Logging out...');

      const { customerInfo } = await Purchases.logOut();
      this.customerInfo = customerInfo;

      console.log('✅ Logout successful');

    } catch (error) {
      console.error('❌ Logout failed:', error);
      throw error;
    }
  }

  /**
   * Set custom attributes for analytics
   * 
   * @param attributes - Key-value pairs of attributes
   */
  public async setAttributes(attributes: Record<string, string | null>): Promise<void> {
    if (!this.initialized) {
      console.warn('⚠️ RevenueCat not initialized');
      return;
    }

    try {
      // Set attributes one by one
      for (const [key, value] of Object.entries(attributes)) {
        if (value !== null) {
          await Purchases.setAttributes({ [key]: value });
        }
      }
      console.log('✅ Attributes set successfully');
    } catch (error) {
      console.error('❌ Failed to set attributes:', error);
    }
  }

  /**
   * Get all available products
   */
  public getAllProducts(): PurchasesPackage[] {
    if (!this.offerings?.current) {
      console.warn('⚠️ No current offering available');
      return [];
    }

    // Return only packages from current offering
    return this.offerings.current.availablePackages || [];
  }
}

// Export singleton instance
export const revenueCatService = RevenueCatService.getInstance();
export default revenueCatService;
