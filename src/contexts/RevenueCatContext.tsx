/**
 * RevenueCat Context Provider
 * 
 * Provides app-wide access to RevenueCat state and operations
 * 
 * Features:
 * - Customer info state management
 * - Offerings caching
 * - Pro subscription status
 * - Purchase methods
 * - Restore functionality
 * 
 * Usage:
 * ```tsx
 * const { isProUser, purchasePackage, showPaywall } = useRevenueCat();
 * ```
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  CustomerInfo,
  PurchasesOfferings,
  PurchasesPackage
} from '@revenuecat/purchases-capacitor';
import { revenueCatService } from '@/services/revenueCatService';
import {
  RevenueCatContextType,
  PurchaseResult,
  RestoreResult,
  ProductReward
} from '@/types/revenuecat';
import { Capacitor } from '@capacitor/core';

const RevenueCatContext = createContext<RevenueCatContextType | undefined>(undefined);

interface RevenueCatProviderProps {
  children: React.ReactNode;
  apiKey: string;
  appUserId?: string;
}

export const RevenueCatProvider: React.FC<RevenueCatProviderProps> = ({
  children,
  apiKey,
  appUserId
}) => {
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [offerings, setOfferings] = useState<PurchasesOfferings | null>(null);
  const [isProUser, setIsProUser] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showPaywallModal, setShowPaywallModal] = useState(false);
  const [showCustomerCenterModal, setShowCustomerCenterModal] = useState(false);

  /**
   * Initialize RevenueCat SDK
   */
  useEffect(() => {
    const initializeRevenueCat = async () => {
      // Skip initialization on web
      if (!Capacitor.isNativePlatform()) {
        console.log('⚠️ RevenueCat: Skipping initialization on web platform');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);

        console.log('🚀 RevenueCat initialized with PROD key');

        // Initialize SDK
        await revenueCatService.initialize({
          apiKey,
          appUserId
        });

        // Get initial customer info
        const info = await revenueCatService.getCustomerInfo();
        setCustomerInfo(info);

        // Get offerings
        const offers = await revenueCatService.refreshOfferings();
        setOfferings(offers);

        // Check Pro status
        const isPro = await revenueCatService.isProUser();
        setIsProUser(isPro);

        console.log('✅ RevenueCat Provider initialized');

      } catch (error) {
        console.error('❌ RevenueCat Provider initialization failed:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeRevenueCat();
  }, [apiKey, appUserId]);

  /**
   * Update app user ID (e.g., when user logs in)
   */
  const updateAppUserId = useCallback(async (newUserId: string) => {
    if (!Capacitor.isNativePlatform()) return;

    try {
      await revenueCatService.login(newUserId);
      
      // Refresh customer info
      const info = await revenueCatService.getCustomerInfo(true);
      setCustomerInfo(info);

      // Refresh Pro status
      const isPro = await revenueCatService.isProUser();
      setIsProUser(isPro);

      console.log('✅ App User ID updated:', newUserId);

    } catch (error) {
      console.error('❌ Failed to update App User ID:', error);
    }
  }, []);

  /**
   * Purchase a package
   */
  const purchasePackage = useCallback(async (pkg: PurchasesPackage): Promise<PurchaseResult> => {
    console.log('🛒 RevenueCatContext.purchasePackage called');
    console.log('📦 Package:', pkg.identifier);
    console.log('🏷️ Product ID:', pkg.product?.identifier);
    
    if (!Capacitor.isNativePlatform()) {
      console.error('❌ Not on native platform');
      return {
        success: false,
        error: 'RevenueCat only works on native platforms'
      };
    }

    try {
      console.log('🚀 Calling revenueCatService.purchasePackage...');
      const result = await revenueCatService.purchasePackage(pkg);
      
      console.log('📊 Service returned result:', result);

      if (result.success && result.customerInfo) {
        // Update state
        setCustomerInfo(result.customerInfo);

        // Update Pro status
        const isPro = await revenueCatService.isProUser();
        setIsProUser(isPro);
      }

      return result;

    } catch (error: any) {
      console.error('❌ Purchase failed in context:', error);
      console.error('❌ Error details:', {
        message: error.message,
        code: error.code,
        stack: error.stack
      });
      return {
        success: false,
        error: error.message || 'Purchase failed'
      };
    }
  }, []);

  /**
   * Restore purchases
   */
  const restorePurchases = useCallback(async (): Promise<RestoreResult> => {
    if (!Capacitor.isNativePlatform()) {
      return {
        success: false,
        error: 'RevenueCat only works on native platforms'
      };
    }

    try {
      const result = await revenueCatService.restorePurchases();

      if (result.success && result.customerInfo) {
        // Update state
        setCustomerInfo(result.customerInfo);

        // Update Pro status
        const isPro = await revenueCatService.isProUser();
        setIsProUser(isPro);
      }

      return result;

    } catch (error: any) {
      console.error('❌ Restore failed:', error);
      return {
        success: false,
        error: error.message || 'Restore failed'
      };
    }
  }, []);

  /**
   * Show paywall modal
   */
  const showPaywall = useCallback(() => {
    setShowPaywallModal(true);
  }, []);

  /**
   * Show customer center modal
   */
  const showCustomerCenter = useCallback(() => {
    setShowCustomerCenterModal(true);
  }, []);

  /**
   * Get product rewards
   */
  const getProductRewards = useCallback((productId: string): ProductReward | undefined => {
    return revenueCatService.getProductRewards(productId);
  }, []);

  /**
   * Refresh customer info from server
   */
  const refreshCustomerInfo = useCallback(async () => {
    if (!Capacitor.isNativePlatform()) return;

    try {
      const info = await revenueCatService.getCustomerInfo(true);
      setCustomerInfo(info);

      const isPro = await revenueCatService.isProUser();
      setIsProUser(isPro);

    } catch (error) {
      console.error('❌ Failed to refresh customer info:', error);
    }
  }, []);

  const value: RevenueCatContextType = {
    customerInfo,
    offerings,
    isProUser,
    isLoading,
    purchasePackage,
    restorePurchases,
    showPaywall,
    showCustomerCenter,
    getProductRewards
  };

  return (
    <RevenueCatContext.Provider value={value}>
      {children}
      
      {/* Paywall Modal - will be implemented in next step */}
      {showPaywallModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Upgrade to Pro</h2>
            <p className="text-gray-600 mb-4">
              Paywall component will be rendered here
            </p>
            <button
              onClick={() => setShowPaywallModal(false)}
              className="w-full py-2 bg-blue-500 text-white rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Customer Center Modal - will be implemented in next step */}
      {showCustomerCenterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Manage Subscription</h2>
            <p className="text-gray-600 mb-4">
              Customer Center component will be rendered here
            </p>
            <button
              onClick={() => setShowCustomerCenterModal(false)}
              className="w-full py-2 bg-blue-500 text-white rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </RevenueCatContext.Provider>
  );
};

/**
 * Hook to use RevenueCat context
 */
export const useRevenueCat = (): RevenueCatContextType => {
  const context = useContext(RevenueCatContext);
  
  if (!context) {
    throw new Error('useRevenueCat must be used within RevenueCatProvider');
  }
  
  return context;
};

export default RevenueCatContext;
