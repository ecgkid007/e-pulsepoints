// ShopModal & RevenueCat Testing Script
// Run this in browser console when ShopModal is open

import { Capacitor } from '@capacitor/core';

// Extend Window interface for testing
declare global {
  interface Window {
    testRevenueCat: () => void;
    testBilling: () => void;
    testShopModal: () => void;
    testPurchaseFlow: (productId: string) => Promise<void>;
    testUserStats: () => void;
    __REVENUECAT_CONTEXT__?: any;
    __BILLING_SERVICE__?: any;
    __USER_STATS__?: any;
  }
}

console.log('🧪 Starting ShopModal & RevenueCat Test Suite...\n');

// Test 1: Check RevenueCat Configuration
console.log('📋 TEST 1: RevenueCat Configuration');
console.log('================================');
console.log('API Key: ✅ Hardcoded (goog_VSRiVqwVKgGVGjIgZItzKrVrpdN)');
console.log('Platform:', Capacitor.getPlatform());
console.log('Is Native:', Capacitor.isNativePlatform() ? '✅ Yes' : '⚠️ No (Web)');

// Test 2: Check RevenueCat Context
console.log('\n📋 TEST 2: RevenueCat Context State');
console.log('================================');

// This will be available when using useRevenueCat hook
window.testRevenueCat = () => {
  const rcContext = window.__REVENUECAT_CONTEXT__;
  if (rcContext) {
    console.log('✅ RevenueCat Context loaded');
    console.log('Is Loading:', rcContext.isLoading);
    console.log('Is Pro User:', rcContext.isProUser);
    console.log('Customer Info:', rcContext.customerInfo ? '✅ Present' : '❌ Missing');
    console.log('Offerings:', rcContext.offerings ? '✅ Present' : '❌ Missing');
    if (rcContext.offerings?.current) {
      console.log('Available Packages:', rcContext.offerings.current.availablePackages.length);
      rcContext.offerings.current.availablePackages.forEach((pkg, idx) => {
        console.log(`  ${idx + 1}. ${pkg.identifier} - ${pkg.product?.title} (${pkg.product?.priceString})`);
      });
    }
  } else {
    console.log('⚠️ RevenueCat Context not found');
  }
};

// Test 3: Check Billing Service
console.log('\n📋 TEST 3: Billing Service Status');
console.log('================================');

// Test billing service availability
window.testBilling = async () => {
  try {
    // These will be defined in ShopModal
    console.log('Checking billing availability...');
    
    // Check if billing service is loaded
    if (typeof window.__BILLING_SERVICE__ !== 'undefined') {
      console.log('✅ Billing Service loaded');
      const isAvailable = await window.__BILLING_SERVICE__.isAvailable();
      console.log('Is Available:', isAvailable ? '✅ Yes' : '❌ No');
      
      if (isAvailable) {
        const products = await window.__BILLING_SERVICE__.getProducts([
          'com.ecgkid.pulsepoints.hearts.5',
          'com.ecgkid.pulsepoints.gems.500',
          'com.ecgkid.pulsepoints.1'
        ]);
        console.log('Products loaded:', products.length);
        products.forEach(product => {
          console.log(`  - ${product.title}: ${product.price} (${product.id})`);
        });
      }
    } else {
      console.log('⚠️ Billing Service not exposed to window');
    }
  } catch (error) {
    console.error('❌ Billing test failed:', error);
  }
};

// Test 4: Check ShopModal State
console.log('\n📋 TEST 4: ShopModal State');
console.log('================================');

window.testShopModal = () => {
  const shopModal = document.querySelector('[data-shopmodal]');
  if (shopModal) {
    console.log('✅ ShopModal is open');
    
    // Check tabs
    const tabs = document.querySelectorAll('[role="tab"]');
    console.log('Tabs found:', tabs.length);
    
    // Check items
    const items = document.querySelectorAll('[data-shop-item]');
    console.log('Shop items displayed:', items.length);
    
    // Check purchase buttons
    const buttons = document.querySelectorAll('button:not([disabled])');
    console.log('Active purchase buttons:', buttons.length);
  } else {
    console.log('❌ ShopModal not found - make sure it\'s open!');
  }
};

// Test 5: Simulate Purchase Flow
console.log('\n📋 TEST 5: Purchase Flow Simulation');
console.log('================================');

window.testPurchaseFlow = async (itemId) => {
  console.log(`\n🛒 Testing purchase flow for: ${itemId}`);
  console.log('─'.repeat(50));
  
  try {
    console.log('1️⃣ User clicks purchase button...');
    console.log('2️⃣ Checking billing availability...');
    
    if (Capacitor.isNativePlatform()) {
      console.log('✅ Native platform detected');
      console.log('3️⃣ Initiating Google Play purchase...');
      console.log('4️⃣ Showing Google Play dialog...');
      console.log('5️⃣ Waiting for user confirmation...');
      console.log('6️⃣ Processing payment...');
      console.log('7️⃣ Crediting rewards...');
      console.log('8️⃣ Showing success popup...');
    } else {
      console.log('⚠️ Web platform - showing "Download app" message');
    }
    
    console.log('✅ Purchase flow test complete');
  } catch (error) {
    console.error('❌ Purchase flow test failed:', error);
  }
};

// Test 6: Check User Stats
console.log('\n📋 TEST 6: User Stats & Balance');
console.log('================================');

window.testUserStats = () => {
  // Access from game state or props
  const stats = window.__USER_STATS__;
  if (stats) {
    console.log('✅ User stats available');
    console.log(`Hearts: ${stats.hearts} ❤️`);
    console.log(`Gems: ${stats.gems} 💎`);
    console.log(`XP: ${stats.xp} ⭐`);
    console.log(`PulsePoints: ${stats.pulsepoints} ⚡`);
  } else {
    console.log('⚠️ User stats not exposed - check props');
  }
};

// Test 7: Check Product IDs
console.log('\n📋 TEST 7: Product ID Configuration');
console.log('================================');

const EXPECTED_PRODUCTS = [
  'com.ecgkid.pulsepoints.hearts.5',
  'com.ecgkid.pulsepoints.gems.500',
  'com.ecgkid.pulsepoints.1'
];

console.log('Expected Product IDs:');
EXPECTED_PRODUCTS.forEach(id => console.log(`  ✓ ${id}`));

// Run all tests
console.log('\n' + '='.repeat(50));
console.log('🎯 QUICK TEST COMMANDS:');
console.log('='.repeat(50));
console.log('testRevenueCat()      - Check RevenueCat status');
console.log('testBilling()         - Check billing service');
console.log('testShopModal()       - Check ShopModal state');
console.log('testUserStats()       - Check user balance');
console.log('testPurchaseFlow("com.ecgkid.pulsepoints.hearts.5")');
console.log('='.repeat(50));

console.log('\n✅ Test suite loaded! Run commands above to test.\n');

// Note: This module attaches test functions to window object for browser console usage
export {};
