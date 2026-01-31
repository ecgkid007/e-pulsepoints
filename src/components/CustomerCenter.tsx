/**
 * Customer Center Component
 * 
 * Manages subscription information and settings
 * 
 * Features:
 * - View active subscriptions
 * - Check subscription status
 * - Manage billing
 * - Cancel subscription
 * - Restore purchases
 * - View purchase history
 * 
 * Usage:
 * ```tsx
 * <CustomerCenter 
 *   isOpen={showCustomerCenter} 
 *   onClose={() => setShowCustomerCenter(false)}
 * />
 * ```
 */

import React, { useState, useEffect } from 'react';
import {
  X,
  Crown,
  Calendar,
  CreditCard,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  ExternalLink,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRevenueCat } from '@/contexts/RevenueCatContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';
import { Capacitor } from '@capacitor/core';
import { Purchases } from '@revenuecat/purchases-capacitor';

interface CustomerCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CustomerCenter: React.FC<CustomerCenterProps> = ({
  isOpen,
  onClose
}) => {
  const { customerInfo, isProUser, restorePurchases } = useRevenueCat();
  const [isRestoring, setIsRestoring] = useState(false);
  const [isLoadingManagement, setIsLoadingManagement] = useState(false);

  // Get Pro entitlement details
  const proEntitlement = customerInfo?.entitlements.active['E-pulsepoints Pro'];
  const hasActiveSubscription = !!proEntitlement;

  /**
   * Format date
   */
  const formatDate = (dateString: string | null): string => {
    if (!dateString) return 'N/A';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return 'Invalid date';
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
   * Open subscription management (Google Play)
   */
  const handleManageSubscription = async () => {
    if (!Capacitor.isNativePlatform()) {
      toast({
        title: '⚠️ Not Available',
        description: 'Subscription management only available on mobile',
      });
      return;
    }

    setIsLoadingManagement(true);

    try {
      // Open Google Play subscription management
      const managementURL = customerInfo?.managementURL;
      
      if (managementURL) {
        // Use Capacitor Browser to open management URL
        const { Browser } = await import('@capacitor/browser');
        await Browser.open({ url: managementURL });

        toast({
          title: '✅ Management Opened',
          description: 'Redirected to subscription management',
        });
      } else {
        // Fallback to generic Play Store subscriptions URL
        const { Browser } = await import('@capacitor/browser');
        await Browser.open({ 
          url: 'https://play.google.com/store/account/subscriptions'
        });
        
        toast({
          title: '✅ Play Store Opened',
          description: 'Manage your subscriptions in the Play Store',
        });
      }

    } catch (error: any) {
      console.error('❌ Failed to open management:', error);
      
      toast({
        title: '❌ Failed to Open',
        description: 'Could not open subscription management',
        variant: 'destructive'
      });
    } finally {
      setIsLoadingManagement(false);
    }
  };

  /**
   * Get subscription status badge
   */
  const getStatusBadge = () => {
    if (!hasActiveSubscription) {
      return (
        <Badge variant="secondary" className="ml-2">
          Free Plan
        </Badge>
      );
    }

    if (!proEntitlement.willRenew) {
      return (
        <Badge variant="destructive" className="ml-2">
          Expires Soon
        </Badge>
      );
    }

    return (
      <Badge variant="default" className="ml-2 bg-green-500">
        Active
      </Badge>
    );
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-white dark:bg-gray-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        >
          {/* Header */}
          <div className="relative p-6 border-b border-gray-200 dark:border-gray-700">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="flex items-center gap-3 mb-2">
              <Crown className="w-8 h-8 text-yellow-500" />
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Subscription Center
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Manage your subscription and purchases
                </p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            
            {/* Current Plan */}
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Current Plan
                </h3>
                {getStatusBadge()}
              </div>

              {hasActiveSubscription ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Plan Type</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {proEntitlement.productIdentifier === 'yearly' ? 'Yearly Pro' : 
                       proEntitlement.productIdentifier === 'monthly' ? 'Monthly Pro' : 
                       proEntitlement.productIdentifier === 'lifetime' ? 'Lifetime Pro' :
                       'Pro Subscription'}
                    </span>
                  </div>

                  {proEntitlement.expirationDate && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400">
                        {proEntitlement.willRenew ? 'Renews On' : 'Expires On'}
                      </span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {formatDate(proEntitlement.expirationDate)}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Auto-Renewal</span>
                    <span className={cn(
                      'font-semibold',
                      proEntitlement.willRenew ? 'text-green-600' : 'text-orange-600'
                    )}>
                      {proEntitlement.willRenew ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>

                  {proEntitlement.latestPurchaseDate && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Purchased On</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {formatDate(proEntitlement.latestPurchaseDate)}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-4">
                  <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    You're currently on the free plan
                  </p>
                  <Button
                    onClick={onClose}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                  >
                    Upgrade to Pro
                  </Button>
                </div>
              )}
            </div>

            {/* Pro Features */}
            {hasActiveSubscription && (
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                  Pro Benefits
                </h3>
                <div className="space-y-2">
                  {[
                    'Unlimited Hearts & Energy',
                    'All Premium ECG Content',
                    'Advanced Simulator Modes',
                    'Priority Support',
                    'Ad-Free Experience',
                    'Exclusive Achievements'
                  ].map((benefit, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                      <span className="text-gray-700 dark:text-gray-300">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-3">
              
              {/* Manage Subscription (Google Play) */}
              {hasActiveSubscription && (
                <Button
                  onClick={handleManageSubscription}
                  disabled={isLoadingManagement}
                  variant="outline"
                  className="w-full justify-between"
                >
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    <span>Manage Subscription</span>
                  </div>
                  {isLoadingManagement ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <ExternalLink className="w-5 h-5" />
                  )}
                </Button>
              )}

              {/* Restore Purchases */}
              <Button
                onClick={handleRestore}
                disabled={isRestoring}
                variant="outline"
                className="w-full justify-between"
              >
                <div className="flex items-center gap-2">
                  <RefreshCw className={cn(
                    'w-5 h-5',
                    isRestoring && 'animate-spin'
                  )} />
                  <span>Restore Purchases</span>
                </div>
              </Button>
            </div>

            {/* Customer Info */}
            {customerInfo && (
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Account Info
                </h4>
                <div className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
                  <p>User ID: {customerInfo.originalAppUserId}</p>
                  <p>First Seen: {formatDate(customerInfo.firstSeen)}</p>
                  {customerInfo.managementURL && (
                    <p className="truncate">
                      Management: {customerInfo.managementURL}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-gray-200 dark:border-gray-700 text-center text-xs text-gray-500 dark:text-gray-400">
            Need help? Contact support at support@e-pulsepoints.com
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CustomerCenter;
