/**
 * RevenueCat Paywall Component
 * 
 * Displays RevenueCat's native paywall UI or custom fallback
 * 
 * Features:
 * - Native paywall presentation (iOS/Android)
 * - Custom web fallback
 * - Package selection
 * - Purchase handling
 * - Loading states
 * 
 * Usage:
 * ```tsx
 * <RevenueCatPaywall 
 *   isOpen={showPaywall} 
 *   onClose={() => setShowPaywall(false)}
 *   offering="default"
 * />
 * ```
 */

import React, { useState, useEffect } from 'react';
import { X, Crown, Check, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PurchasesPackage, PurchasesOffering } from '@revenuecat/purchases-capacitor';
import { useRevenueCat } from '@/contexts/RevenueCatContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';
import { Capacitor } from '@capacitor/core';

interface RevenueCatPaywallProps {
  isOpen: boolean;
  onClose: () => void;
  offering?: string; // Offering identifier (default = current)
  requiredEntitlement?: string; // e.g., "E-pulsepoints Pro"
  onPurchaseSuccess?: (productId: string) => void;
}

export const RevenueCatPaywall: React.FC<RevenueCatPaywallProps> = ({
  isOpen,
  onClose,
  offering = 'default',
  requiredEntitlement = 'E-pulsepoints Pro',
  onPurchaseSuccess
}) => {
  const { offerings, purchasePackage, restorePurchases, isProUser } = useRevenueCat();
  const [selectedPackage, setSelectedPackage] = useState<PurchasesPackage | null>(null);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [currentOffering, setCurrentOffering] = useState<PurchasesOffering | null>(null);

  // Get offering data - always use current offering
  useEffect(() => {
    if (!offerings?.current) {
      console.error('❌ No current offering available');
      return;
    }

    console.log('🛒 RC current offering:', offerings.current.identifier);
    console.log('🛒 RC packages:', offerings.current.availablePackages?.map(p => p.identifier) || []);
    
    setCurrentOffering(offerings.current);
  }, [offerings]);

  // Auto-select best package (usually monthly for subscriptions)
  useEffect(() => {
    if (!currentOffering || !currentOffering.availablePackages?.length) return;

    // Find annual package (best value for subscriptions)
    const annualPackage = currentOffering.availablePackages.find(
      pkg => pkg.packageType === 'ANNUAL'
    );

    // Otherwise find monthly
    const monthlyPackage = currentOffering.availablePackages.find(
      pkg => pkg.packageType === 'MONTHLY'
    );

    // Otherwise use first package
    setSelectedPackage(annualPackage || monthlyPackage || currentOffering.availablePackages[0]);
  }, [currentOffering]);

  /**
   * Handle purchase button click
   */
  const handlePurchase = async () => {
    if (!selectedPackage) {
      toast({
        title: '❌ No Package Selected',
        description: 'Please select a package to purchase',
        variant: 'destructive'
      });
      return;
    }

    setIsPurchasing(true);

    try {
      const result = await purchasePackage(selectedPackage);

      if (result.success) {
        toast({
          title: '✅ Purchase Successful!',
          description: `You've unlocked ${requiredEntitlement}!`,
        });

        // Callback with product ID
        if (onPurchaseSuccess && result.productIdentifier) {
          onPurchaseSuccess(result.productIdentifier);
        }

        // Close paywall after successful purchase
        setTimeout(() => {
          onClose();
        }, 1500);

      } else {
        // Only show error if not user cancellation
        if (result.error !== 'Purchase cancelled by user') {
          toast({
            title: '❌ Purchase Failed',
            description: result.error || 'Something went wrong',
            variant: 'destructive'
          });
        }
      }

    } catch (error: any) {
      toast({
        title: '❌ Purchase Error',
        description: error.message || 'Failed to process purchase',
        variant: 'destructive'
      });
    } finally {
      setIsPurchasing(false);
    }
  };

  /**
   * Handle restore purchases
   */
  const handleRestore = async () => {
    setIsRestoring(true);

    try {
      const result = await restorePurchases();

      if (result.success) {
        toast({
          title: '✅ Purchases Restored',
          description: 'Your previous purchases have been restored',
        });

        // Close paywall if user now has Pro
        if (isProUser) {
          setTimeout(() => {
            onClose();
          }, 1000);
        }

      } else {
        toast({
          title: '⚠️ No Purchases Found',
          description: 'No previous purchases to restore',
        });
      }

    } catch (error: any) {
      toast({
        title: '❌ Restore Failed',
        description: error.message || 'Failed to restore purchases',
        variant: 'destructive'
      });
    } finally {
      setIsRestoring(false);
    }
  };

  /**
   * Format package price
   */
  const getPackagePrice = (pkg: PurchasesPackage): string => {
    const product = pkg.product;
    return product.priceString || `${product.price} ${product.currencyCode}`;
  };

  /**
   * Get package period
   */
  const getPackagePeriod = (pkg: PurchasesPackage): string => {
    switch (pkg.packageType) {
      case 'ANNUAL':
        return '/year';
      case 'MONTHLY':
        return '/month';
      case 'LIFETIME':
        return 'one-time';
      default:
        return '';
    }
  };

  /**
   * Get package badge
   */
  const getPackageBadge = (pkg: PurchasesPackage): string | null => {
    if (pkg.packageType === 'ANNUAL') return 'BEST VALUE';
    if (pkg.packageType === 'LIFETIME') return 'POPULAR';
    return null;
  };

  if (!isOpen) return null;

  // Show loading state while offerings load
  if (!offerings || !currentOffering) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl"
        >
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-12 h-12 animate-spin text-white mb-4" />
            <p className="text-white text-lg">Loading packages...</p>
          </div>
        </motion.div>
      </div>
    );
  }

  const packages = currentOffering.availablePackages || [];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        >
          {/* Header */}
          <div className="relative p-6 pb-4">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="flex items-center justify-center mb-4">
              <Crown className="w-12 h-12 text-yellow-300" />
            </div>

            <h2 className="text-3xl font-bold text-white text-center mb-2">
              Upgrade to {requiredEntitlement}
            </h2>
            <p className="text-blue-100 text-center">
              Unlock premium features and support development
            </p>
          </div>

          {/* Features */}
          <div className="px-6 pb-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 space-y-3">
              {[
                'Unlimited Hearts & Energy',
                'All Premium ECG Content',
                'Advanced Simulator Modes',
                'Priority Support',
                'Ad-Free Experience',
                'Exclusive Achievements'
              ].map((feature, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-400 flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-white">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Packages */}
          <div className="px-6 pb-6 space-y-3">
            {packages.map((pkg, index) => {
              const isSelected = selectedPackage?.identifier === pkg.identifier;
              const badge = getPackageBadge(pkg);

              return (
                <motion.button
                  key={pkg.identifier}
                  onClick={() => setSelectedPackage(pkg)}
                  whileTap={{ scale: 0.98 }}
                  className={cn(
                    'w-full p-4 rounded-xl transition-all relative',
                    isSelected
                      ? 'bg-white shadow-lg ring-4 ring-yellow-300'
                      : 'bg-white/20 hover:bg-white/30'
                  )}
                >
                  {badge && (
                    <Badge className="absolute -top-2 right-4 bg-yellow-400 text-black">
                      {badge}
                    </Badge>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="text-left">
                      <h3 className={cn(
                        'text-lg font-bold',
                        isSelected ? 'text-gray-900' : 'text-white'
                      )}>
                        {pkg.product.title || pkg.identifier}
                      </h3>
                      <p className={cn(
                        'text-sm',
                        isSelected ? 'text-gray-600' : 'text-blue-100'
                      )}>
                        {pkg.product.description || 'Subscription plan'}
                      </p>
                    </div>

                    <div className="text-right">
                      <div className={cn(
                        'text-2xl font-bold',
                        isSelected ? 'text-gray-900' : 'text-white'
                      )}>
                        {getPackagePrice(pkg)}
                      </div>
                      <div className={cn(
                        'text-sm',
                        isSelected ? 'text-gray-600' : 'text-blue-100'
                      )}>
                        {getPackagePeriod(pkg)}
                      </div>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Purchase Button */}
          <div className="px-6 pb-6">
            <Button
              onClick={handlePurchase}
              disabled={!selectedPackage || isPurchasing}
              className="w-full py-4 bg-yellow-400 hover:bg-yellow-500 text-black font-bold text-lg rounded-xl shadow-lg"
            >
              {isPurchasing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Continue with {selectedPackage?.product.title || 'Selected Plan'}
                </>
              )}
            </Button>
          </div>

          {/* Restore Button */}
          <div className="px-6 pb-6">
            <button
              onClick={handleRestore}
              disabled={isRestoring}
              className="w-full py-2 text-white/80 hover:text-white text-sm transition-colors"
            >
              {isRestoring ? 'Restoring...' : 'Restore Previous Purchases'}
            </button>
          </div>

          {/* Footer */}
          <div className="px-6 pb-6 text-center text-xs text-white/60">
            Subscription auto-renews unless cancelled. Cancel anytime.
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default RevenueCatPaywall;
