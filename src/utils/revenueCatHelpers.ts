/**
 * RevenueCat Helper Functions
 * 
 * Utility functions for working with RevenueCat offerings and packages
 */

import { PurchasesOfferings, PurchasesPackage } from '@revenuecat/purchases-capacitor';

/**
 * Find a package in the current offering by product ID
 * 
 * @param offerings - RevenueCat offerings object
 * @param productId - The Google Play product ID (e.g., "com.ecgkid.combo.starter")
 * @returns The matching package or null if not found
 */
export function findPackageByProductId(
  offerings: PurchasesOfferings | null,
  productId: string
): PurchasesPackage | null {
  if (!offerings?.current) {
    console.error('❌ No current offering available');
    return null;
  }

  console.log('🛒 RC current offering:', offerings.current.identifier);
  console.log('🛒 RC packages:', offerings.current.availablePackages?.map(p => p.identifier) || []);

  // Find package by product identifier (NOT package identifier)
  const pkg = offerings.current.availablePackages?.find(
    p => p.product?.identifier === productId
  );

  if (!pkg) {
    console.warn(`⚠️ Package not found for product ID: ${productId}`);
    console.log('Available product IDs:', 
      offerings.current.availablePackages?.map(p => p.product?.identifier) || []
    );
  }

  return pkg || null;
}

/**
 * Find a package in the current offering by package identifier
 * 
 * @param offerings - RevenueCat offerings object
 * @param packageIdentifier - The RevenueCat package identifier (e.g., "combo_starter")
 * @returns The matching package or null if not found
 */
export function findPackageByIdentifier(
  offerings: PurchasesOfferings | null,
  packageIdentifier: string
): PurchasesPackage | null {
  if (!offerings?.current) {
    console.error('❌ No current offering available');
    return null;
  }

  const pkg = offerings.current.availablePackages?.find(
    p => p.identifier === packageIdentifier
  );

  if (!pkg) {
    console.warn(`⚠️ Package not found for identifier: ${packageIdentifier}`);
  }

  return pkg || null;
}

/**
 * Get all packages from the current offering
 * 
 * @param offerings - RevenueCat offerings object
 * @returns Array of all available packages
 */
export function getAllPackages(
  offerings: PurchasesOfferings | null
): PurchasesPackage[] {
  if (!offerings?.current) {
    console.warn('⚠️ No current offering available');
    return [];
  }

  return offerings.current.availablePackages || [];
}

/**
 * Check if offerings are loaded and valid
 * 
 * @param offerings - RevenueCat offerings object
 * @returns True if offerings are loaded with at least one package
 */
export function areOfferingsValid(
  offerings: PurchasesOfferings | null
): boolean {
  return !!(
    offerings?.current &&
    offerings.current.availablePackages &&
    offerings.current.availablePackages.length > 0
  );
}

/**
 * Log current offering details for debugging
 * 
 * @param offerings - RevenueCat offerings object
 */
export function logOfferingDetails(offerings: PurchasesOfferings | null): void {
  if (!offerings) {
    console.error('❌ No offerings available');
    return;
  }

  if (!offerings.current) {
    console.error('❌ No current offering available');
    return;
  }

  console.log('🛒 RC current offering:', offerings.current.identifier);
  console.log('🛒 RC package count:', offerings.current.availablePackages?.length || 0);
  console.log('🛒 RC packages:', 
    offerings.current.availablePackages?.map(p => ({
      identifier: p.identifier,
      productId: p.product?.identifier,
      title: p.product?.title,
      price: p.product?.priceString
    })) || []
  );
}
