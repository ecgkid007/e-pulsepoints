#!/usr/bin/env node

/**
 * Reviewer Account Setup Script for Google Play Console
 * Run this script to set up epulsepoints@gmail.com with unlimited resources
 * 
 * Usage: node setup-reviewer-account.mjs
 */

import { setupReviewerAccount, initializeReviewerAccount, verifyReviewerAccount } from '../src/scripts/initializeReviewerAccount.ts';

async function main() {
  console.log('🏆 ECGKid PulsePoints - Reviewer Account Setup');
  console.log('===============================================');
  console.log('');

  try {
    // Run the complete setup
    await setupReviewerAccount();
    
    console.log('');
    console.log('✅ Setup completed successfully!');
    console.log('');
    console.log('📋 Reviewer Account Information:');
    console.log('   Email: epulsepoints@gmail.com');
    console.log('   Password: ReviewerPass2024!');
    console.log('');
    console.log('🎯 Features Available:');
    console.log('   💎 Hearts: 999 (Unlimited)');
    console.log('   💰 Gems: 99,999 (Unlimited)');
    console.log('   ⚡ PulsePoints: 99,999 (Unlimited)');
    console.log('   📈 XP: 999,999');
    console.log('   🔬 ECG Credits: 999');
    console.log('   🛍️ Digital Store: Free access to all products');
    console.log('   🏆 Premium Features: All unlocked');
    console.log('');
    console.log('🚀 Ready for Google Play Store review!');
    
  } catch (error) {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  }
}

// Handle CLI arguments
const args = process.argv.slice(2);

if (args.includes('--verify-only')) {
  console.log('🔍 Verifying existing reviewer account...');
  verifyReviewerAccount()
    .then(success => {
      if (success) {
        console.log('✅ Verification passed!');
        process.exit(0);
      } else {
        console.log('❌ Verification failed!');
        process.exit(1);
      }
    })
    .catch(error => {
      console.error('❌ Verification error:', error);
      process.exit(1);
    });
} else if (args.includes('--init-only')) {
  console.log('🔧 Initializing reviewer account only...');
  initializeReviewerAccount()
    .then(success => {
      if (success) {
        console.log('✅ Initialization completed!');
        process.exit(0);
      } else {
        console.log('❌ Initialization failed!');
        process.exit(1);
      }
    })
    .catch(error => {
      console.error('❌ Initialization error:', error);
      process.exit(1);
    });
} else {
  // Run full setup
  main();
}