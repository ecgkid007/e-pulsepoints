/**
 * ShopModal RevenueCat Integration Example
 * 
 * This file shows how to integrate RevenueCat purchases into your existing ShopModal.
 * Copy the relevant parts into your actual ShopModal.tsx
 */

import React, { useState, useEffect } from 'react';
import { useRevenueCat } from '@/contexts/RevenueCatContext';
import { useGameState } from '@/hooks/useGameState';
import { toast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { PurchasesPackage } from '@revenuecat/purchases-capacitor';
import { Loader2, Smartphone } from 'lucide-react';

// Example: Single Product Purchase Button
export function RevenueCatProductButton({ 
  productId,
  packageId
}: {
  productId: string;
  packageId: string;
}) {
  const { offerings, purchasePackage, getProductRewards } = useRevenueCat();
  const { addHearts, addGems, addXP, addPulsePoints, purchaseECGCredits } = useGameState();
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [productPackage, setProductPackage] = useState<PurchasesPackage | null>(null);

  // Load the package from current offering
  useEffect(() => {
    if (!offerings?.current) {
      console.error('❌ No current offering available');
      return;
    }

    console.log('🛒 RC current offering:', offerings.current.identifier);
    console.log('🛒 RC packages:', offerings.current.availablePackages?.map(p => p.identifier) || []);

    const pkg = offerings.current.availablePackages?.find(p => p.identifier === packageId);
    if (pkg) {
      setProductPackage(pkg);
    } else {
      console.warn(`⚠️ Package ${packageId} not found in current offering`);
    }
  }, [offerings, packageId]);

  const handlePurchase = async () => {
    if (!productPackage) {
      toast({
        title: '❌ Product Not Available',
        description: 'This product is not currently available',
        variant: 'destructive'
      });
      return;
    }

    setIsPurchasing(true);

    try {
      const result = await purchasePackage(productPackage);

      if (result.success && result.productIdentifier) {
        // Get rewards from mapping
        const rewards = getProductRewards(result.productIdentifier);

        if (rewards) {
          // Award currency (respecting hearts cap at 5)
          if (rewards.hearts) {
            await addHearts(Math.min(rewards.hearts, 5), 'revenuecat_purchase');
          }
          if (rewards.gems) {
            await addGems(rewards.gems, 'revenuecat_purchase');
          }
          if (rewards.xp) {
            await addXP(rewards.xp, 'revenuecat_purchase');
          }
          if (rewards.pulsepoints) {
            await addPulsePoints(rewards.pulsepoints, 'revenuecat_purchase');
          }
          if (rewards.ecgAnalysisCredits) {
            // ECG credits are purchased, not added directly
            await purchaseECGCredits(rewards.ecgAnalysisCredits, 0); // 0 cost since already paid via RevenueCat
          }

          toast({
            title: '✅ Purchase Successful!',
            description: formatRewards(rewards),
          });
        }
      } else if (result.error !== 'Purchase cancelled by user') {
        toast({
          title: '❌ Purchase Failed',
          description: result.error || 'Something went wrong',
          variant: 'destructive'
        });
      }

    } catch (error: any) {
      console.error('Purchase error:', error);
      toast({
        title: '❌ Purchase Error',
        description: error.message || 'Failed to process purchase',
        variant: 'destructive'
      });
    } finally {
      setIsPurchasing(false);
    }
  };

  if (!productPackage) {
    return (
      <Button disabled variant="outline">
        <Loader2 className="w-4 h-4 animate-spin mr-2" />
        Loading...
      </Button>
    );
  }

  const price = productPackage.product.priceString;

  return (
    <Button
      onClick={handlePurchase}
      disabled={isPurchasing}
      className="w-full"
    >
      {isPurchasing ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin mr-2" />
          Processing...
        </>
      ) : (
        <>
          <Smartphone className="w-4 h-4 mr-2" />
          Buy for {price}
        </>
      )}
    </Button>
  );
}

// Helper to format rewards for toast
function formatRewards(rewards: any): string {
  const parts: string[] = [];
  
  if (rewards.hearts) parts.push(`${rewards.hearts} Hearts`);
  if (rewards.gems) parts.push(`${rewards.gems} Gems`);
  if (rewards.xp) parts.push(`${rewards.xp} XP`);
  if (rewards.pulsepoints) parts.push(`${rewards.pulsepoints} PulsePoints`);
  if (rewards.ecgAnalysisCredits) parts.push(`${rewards.ecgAnalysisCredits} ECG Credits`);

  return `You received: ${parts.join(', ')}`;
}

// Example: How to integrate into your ShopModal
export function ShopModalWithRevenueCat() {
  return (
    <div className="space-y-4">
      
      {/* Hearts Pack */}
      <div className="bg-white rounded-lg p-4 shadow">
        <h3 className="font-bold text-lg mb-2">5 Hearts</h3>
        <p className="text-gray-600 text-sm mb-4">
          Continue your learning journey!
        </p>
        
        <RevenueCatProductButton
          productId="com.ecgkid.pulsepoints.hearts.5"
          packageId="hearts_5"
        />
      </div>

      {/* Gems Pack */}
      <div className="bg-white rounded-lg p-4 shadow">
        <h3 className="font-bold text-lg mb-2">500 Gems</h3>
        <p className="text-gray-600 text-sm mb-4">
          Unlock premium content!
        </p>
        
        <RevenueCatProductButton
          productId="com.ecgkid.pulsepoints.gems.500"
          packageId="gems_500"
        />
      </div>

      {/* PulsePoints */}
      <div className="bg-white rounded-lg p-4 shadow">
        <h3 className="font-bold text-lg mb-2">1 PulsePoint</h3>
        <p className="text-gray-600 text-sm mb-4">
          Restore 5 Hearts + 1000 Gems!
        </p>
        
        <RevenueCatProductButton
          productId="com.ecgkid.pulsepoints.1"
          packageId="pulsepoints_1"
        />
      </div>

      {/* Combo Bundle */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg p-4 shadow text-white">
        <div className="bg-yellow-400 text-black text-xs font-bold px-2 py-1 rounded inline-block mb-2">
          BEST VALUE
        </div>
        <h3 className="font-bold text-lg mb-2">Master Bundle</h3>
        <p className="text-white/90 text-sm mb-4">
          5 Hearts + 4000 Gems + 8 PulsePoints!
        </p>
        
        <RevenueCatProductButton
          productId="com.ecgkid.combo.master"
          packageId="combo_master"
        />
      </div>
    </div>
  );
}

// Example: Replace existing purchase logic
/*
// OLD CODE (Mock/Testing):
const handlePurchase = async (item: ShopItem) => {
  // Mock purchase logic
  await onPurchase(item.id, item.currency, item.cost, item.reward);
};

// NEW CODE (RevenueCat):
const handleRevenueCatPurchase = async (item: ShopItem) => {
  if (!item.productId) {
    // Fallback to old logic for non-RevenueCat items
    await onPurchase(item.id, item.currency, item.cost, item.reward);
    return;
  }

  // Find package in current offering
  if (!offerings?.current) {
    console.error('❌ No current offering available');
    toast({ title: 'Store not available', description: 'Please try again later', variant: 'destructive' });
    return;
  }

  const pkg = offerings.current.availablePackages?.find(
    p => p.product.identifier === item.productId
  );

  if (!pkg) {
    console.warn(`⚠️ Package not found for product ${item.productId}`);
    toast({ title: 'Product not available', variant: 'destructive' });
    return;
  }

  // Purchase through RevenueCat
  const result = await purchasePackage(pkg);
  
  if (result.success && result.productIdentifier) {
    const rewards = getProductRewards(result.productIdentifier);
    if (rewards) {
      // Award rewards...
    }
  }
};
*/

export default ShopModalWithRevenueCat;
