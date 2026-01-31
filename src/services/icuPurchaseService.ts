import { Capacitor } from '@capacitor/core';
import { icuProcedureService } from './icuProcedureService';

// RevenueCat Purchases types
interface PurchasesOffering {
  identifier: string;
  serverDescription: string;
  availablePackages: PurchasesPackage[];
}

interface PurchasesPackage {
  identifier: string;
  packageType: string;
  product: PurchasesProduct;
  offeringIdentifier: string;
}

interface PurchasesProduct {
  identifier: string;
  description: string;
  title: string;
  price: number;
  priceString: string;
  currencyCode: string;
}

interface PurchaseResult {
  productIdentifier: string;
  customerInfo: any;
  transaction?: any;
}

export interface ICUProduct {
  id: string;
  name: string;
  description: string;
  price: string;
  priceValue: number;
  currency: string;
  type: 'single' | 'all';
  procedureId?: number;
  savings?: string;
  features: string[];
}

class ICUPurchaseService {
  private static instance: ICUPurchaseService;
  private isInitialized = false;
  private availableProducts: ICUProduct[] = [];

  // Product definitions for Google Play
  private readonly PRODUCTS = {
    SINGLE_UNLOCK: 'icu_procedure_unlock_single',
    ALL_UNLOCK: 'icu_procedure_unlock_all'
  };

  static getInstance(): ICUPurchaseService {
    if (!ICUPurchaseService.instance) {
      ICUPurchaseService.instance = new ICUPurchaseService();
    }
    return ICUPurchaseService.instance;
  }

  async initialize(): Promise<boolean> {
    try {
      if (!Capacitor.isNativePlatform()) {
        console.log('ICU Purchase Service: Not on native platform, using mock data');
        this.setupMockProducts();
        this.isInitialized = true;
        return true;
      }

      // Initialize Capacitor Purchases plugin
      const { Purchases } = await import('@revenuecat/purchases-capacitor');
      
      // Configure with your RevenueCat API key
      await Purchases.configure({
        apiKey: import.meta.env.VITE_REVENUECAT_API_KEY || 'your_revenuecat_api_key_here',
        appUserID: undefined // Will be set when user logs in
      });

      // Get available products
      await this.loadProducts();
      
      this.isInitialized = true;
      console.log('ICU Purchase Service initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize ICU Purchase Service:', error);
      this.setupMockProducts(); // Fallback to mock data
      this.isInitialized = true;
      return false;
    }
  }

  private async loadProducts(): Promise<void> {
    try {
      const { Purchases } = await import('@revenuecat/purchases-capacitor');
      
      // Get current offerings
      const offerings = await Purchases.getOfferings();
      
      if (offerings.current) {
        this.availableProducts = this.parseProducts(offerings.current);
      } else {
        console.warn('No current offering found, using default product data');
        this.setupMockProducts();
      }
    } catch (error) {
      console.error('Error loading products:', error);
      this.setupMockProducts();
    }
  }

  private parseProducts(offering: PurchasesOffering): ICUProduct[] {
    const products: ICUProduct[] = [];

    for (const pkg of offering.availablePackages) {
      const product = pkg.product;
      
      if (product.identifier === this.PRODUCTS.SINGLE_UNLOCK) {
        products.push({
          id: product.identifier,
          name: 'Single Procedure Unlock',
          description: 'Unlock any ICU procedure immediately',
          price: product.priceString,
          priceValue: product.price,
          currency: product.currencyCode,
          type: 'single',
          features: [
            'Instant access to selected procedure',
            'HD video content',
            'Step-by-step guidance',
            'Progress tracking',
            'Lifetime access'
          ]
        });
      } else if (product.identifier === this.PRODUCTS.ALL_UNLOCK) {
        products.push({
          id: product.identifier,
          name: 'All Procedures Premium',
          description: 'Unlock all 13 ICU procedures',
          price: product.priceString,
          priceValue: product.price,
          currency: product.currencyCode,
          type: 'all',
          savings: 'Save 69%',
          features: [
            'All 13 ICU procedures',
            'Lifetime access',
            'Future procedures included',
            'Priority support',
            'Offline access',
            'Achievement tracking'
          ]
        });
      }
    }

    return products;
  }

  private setupMockProducts(): void {
    this.availableProducts = [
      {
        id: this.PRODUCTS.SINGLE_UNLOCK,
        name: 'Single Procedure Unlock',
        description: 'Unlock any ICU procedure immediately',
        price: '₹49',
        priceValue: 49,
        currency: 'INR',
        type: 'single',
        features: [
          'Instant access to selected procedure',
          'HD video content',
          'Step-by-step guidance',
          'Progress tracking',
          'Lifetime access'
        ]
      },
      {
        id: this.PRODUCTS.ALL_UNLOCK,
        name: 'All Procedures Premium',
        description: 'Unlock all 13 ICU procedures',
        price: '₹199',
        priceValue: 199,
        currency: 'INR',
        type: 'all',
        savings: 'Save 69%',
        features: [
          'All 13 ICU procedures',
          'Lifetime access',
          'Future procedures included',
          'Priority support',
          'Offline access',
          'Achievement tracking'
        ]
      }
    ];
  }

  async getAvailableProducts(): Promise<ICUProduct[]> {
    if (!this.isInitialized) {
      await this.initialize();
    }
    return this.availableProducts;
  }

  async purchaseSingleProcedure(userId: string, procedureId: number): Promise<boolean> {
    try {
      const product = this.availableProducts.find(p => p.type === 'single');
      if (!product) {
        throw new Error('Single procedure product not available');
      }

      const success = await this.executePurchase(product.id, userId);
      
      if (success) {
        // Unlock the specific procedure
        await icuProcedureService.processPurchase(userId, 'single', procedureId, `mock_${Date.now()}`);

        // Track purchase event
        this.trackPurchaseEvent('single_procedure', procedureId, product.priceValue);
      }

      return success;
    } catch (error) {
      console.error('Error purchasing single procedure:', error);
      return false;
    }
  }

  async purchaseAllProcedures(userId: string): Promise<boolean> {
    try {
      const product = this.availableProducts.find(p => p.type === 'all');
      if (!product) {
        throw new Error('All procedures product not available');
      }

      const success = await this.executePurchase(product.id, userId);
      
      if (success) {
        // Unlock all procedures
        await icuProcedureService.processPurchase(userId, 'all', undefined, `mock_${Date.now()}`);

        // Track purchase event
        this.trackPurchaseEvent('all_procedures', 0, product.priceValue);
      }

      return success;
    } catch (error) {
      console.error('Error purchasing all procedures:', error);
      return false;
    }
  }

  private async executePurchase(productId: string, userId: string): Promise<boolean> {
    try {
      if (!Capacitor.isNativePlatform()) {
        // Mock purchase for web/development
        console.log(`Mock purchase: ${productId} for user ${userId}`);
        return true;
      }

      const { Purchases } = await import('@revenuecat/purchases-capacitor');
      
      // Set user ID
      await Purchases.logIn({ appUserID: userId });
      
      // Find the package to purchase
      const offerings = await Purchases.getOfferings();
      const currentOffering = offerings.current;
      
      if (!currentOffering) {
        throw new Error('No offerings available');
      }

      const packageToPurchase = currentOffering.availablePackages.find(
        pkg => pkg.product.identifier === productId
      );

      if (!packageToPurchase) {
        throw new Error(`Product ${productId} not found in offerings`);
      }

      // Make the purchase
      const purchaseResult = await Purchases.purchasePackage({
        aPackage: packageToPurchase
      });

      // Verify the purchase was successful
      return purchaseResult.customerInfo.entitlements.active[productId] !== undefined;
    } catch (error) {
      console.error('Purchase execution failed:', error);
      return false;
    }
  }

  async restorePurchases(userId: string): Promise<void> {
    try {
      if (!Capacitor.isNativePlatform()) {
        console.log('Mock restore purchases for web platform');
        return;
      }

      const { Purchases } = await import('@revenuecat/purchases-capacitor');
      
      await Purchases.logIn({ appUserID: userId });
      const customerInfo = await Purchases.restorePurchases();
      
      // Process restored purchases
      for (const [entitlementId, entitlement] of Object.entries(customerInfo.customerInfo.entitlements.active)) {
        if ((entitlement as any).isActive) {
          await this.processRestoredPurchase(userId, entitlementId);
        }
      }
    } catch (error) {
      console.error('Error restoring purchases:', error);
    }
  }

  private async processRestoredPurchase(userId: string, productId: string): Promise<void> {
    try {
      const purchaseData = {
        userId,
        productId,
        purchaseToken: `restored_${Date.now()}`,
        purchasedAt: new Date(),
        verified: true
      };

      if (productId === this.PRODUCTS.SINGLE_UNLOCK) {
        // Note: We can't determine which specific procedure was purchased from restore
        // You might need additional logic here based on your app's design
      } else if (productId === this.PRODUCTS.ALL_UNLOCK) {
        await icuProcedureService.processPurchase(userId, 'all', undefined, `restored_${Date.now()}`);
      }
    } catch (error) {
      console.error('Error processing restored purchase:', error);
    }
  }

  private trackPurchaseEvent(type: string, procedureId: number, amount: number): void {
    // Track purchase analytics
    const eventData = {
      event: 'icu_purchase_completed',
      type,
      procedureId,
      amount,
      currency: 'INR',
      timestamp: new Date()
    };

    // You can integrate with your analytics service here
    console.log('Purchase tracked:', eventData);
  }

  // Get purchase history for a user
  async getPurchaseHistory(userId: string): Promise<any[]> {
    try {
      const progress = await icuProcedureService.getUserProgress(userId);
      return Object.values(progress?.purchaseHistory || {});
    } catch (error) {
      console.error('Error getting purchase history:', error);
      return [];
    }
  }

  // Check if user has specific entitlement
  async hasEntitlement(userId: string, entitlementId: string): Promise<boolean> {
    try {
      if (!Capacitor.isNativePlatform()) {
        // Mock check for web platform
        const progress = await icuProcedureService.getUserProgress(userId);
        return progress?.hasAllUnlocked || false;
      }

      const { Purchases } = await import('@revenuecat/purchases-capacitor');
      await Purchases.logIn({ appUserID: userId });
      
      const customerInfo = await Purchases.getCustomerInfo();
      return customerInfo.customerInfo.entitlements.active[entitlementId]?.isActive || false;
    } catch (error) {
      console.error('Error checking entitlement:', error);
      return false;
    }
  }
}

export const icuPurchaseService = ICUPurchaseService.getInstance();