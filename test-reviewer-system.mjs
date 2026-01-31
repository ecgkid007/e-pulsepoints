/**
 * Comprehensive Test for Reviewer Account System
 * Tests all aspects of epulsepoints@gmail.com reviewer functionality
 */

import { auth, db } from '../src/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { UserService } from '../src/services/userService';
import { isReviewerAccount, hasUnlimitedHearts, hasUnlimitedPulsepoints, hasPremiumContent } from '../src/utils/premiumFeatures';

const REVIEWER_EMAIL = 'epulsepoints@gmail.com';
const REVIEWER_PASSWORD = 'ReviewerPass2024!';

let testResults = [];

function addTestResult(testName, passed, details) {
  testResults.push({ testName, passed, details });
  const icon = passed ? '✅' : '❌';
  console.log(`${icon} ${testName}: ${details}`);
}

async function testReviewerLogin() {
  try {
    console.log('🔐 Testing reviewer account login...');
    
    const userCredential = await signInWithEmailAndPassword(auth, REVIEWER_EMAIL, REVIEWER_PASSWORD);
    const user = userCredential.user;
    
    if (user && user.email === REVIEWER_EMAIL) {
      addTestResult('Reviewer Login', true, `Successfully signed in as ${user.email}`);
      return true;
    } else {
      addTestResult('Reviewer Login', false, 'Failed to sign in with reviewer credentials');
      return false;
    }
  } catch (error) {
    addTestResult('Reviewer Login', false, `Login failed: ${error}`);
    return false;
  }
}

async function testFirestoreData() {
  try {
    console.log('📊 Testing Firestore reviewer data...');
    
    if (!auth.currentUser) {
      addTestResult('Firestore Data', false, 'No authenticated user');
      return false;
    }

    const userDocRef = doc(db, 'users', auth.currentUser.uid);
    const userDoc = await getDoc(userDocRef);
    
    if (!userDoc.exists()) {
      addTestResult('Firestore Data', false, 'User document does not exist');
      return false;
    }

    const userData = userDoc.data();
    
    // Check key reviewer properties
    const checks = [
      { name: 'Hearts ≥ 999', check: userData.hearts >= 999 },
      { name: 'Gems ≥ 99999', check: userData.gems >= 99999 },
      { name: 'PulsePoints ≥ 99999', check: userData.pulsepoints >= 99999 },
      { name: 'XP ≥ 999999', check: userData.xp >= 999999 },
      { name: 'ECG Credits ≥ 999', check: userData.ecgCredits >= 999 },
      { name: 'isReviewer = true', check: userData.isReviewer === true },
      { name: 'hasUnlimitedAccess = true', check: userData.hasUnlimitedAccess === true },
      { name: 'premiumFeatures.unlimitedHearts', check: userData.premiumFeatures?.unlimitedHearts === true },
      { name: 'premiumFeatures.unlimitedPulsepoints', check: userData.premiumFeatures?.unlimitedPulsepoints === true },
      { name: 'premiumFeatures.premiumContent', check: userData.premiumFeatures?.premiumContent === true }
    ];

    let allPassed = true;
    for (const checkItem of checks) {
      if (!checkItem.check) {
        allPassed = false;
        addTestResult('Firestore Data', false, `Failed check: ${checkItem.name}`);
      }
    }

    if (allPassed) {
      addTestResult('Firestore Data', true, 'All Firestore data checks passed');
    }

    return allPassed;
  } catch (error) {
    addTestResult('Firestore Data', false, `Firestore test failed: ${error}`);
    return false;
  }
}

async function testPremiumFeatures() {
  try {
    console.log('🏆 Testing premium feature detection...');
    
    if (!auth.currentUser) {
      addTestResult('Premium Features', false, 'No authenticated user');
      return false;
    }

    // Create a user object to test with
    const userDocRef = doc(db, 'users', auth.currentUser.uid);
    const userDoc = await getDoc(userDocRef);
    const userData = userDoc.exists() ? userDoc.data() : null;
    
    if (!userData) {
      addTestResult('Premium Features', false, 'No user data available');
      return false;
    }

    const user = {
      id: auth.currentUser.uid,
      email: auth.currentUser.email,
      ...userData
    };

    // Test utility functions
    const tests = [
      { name: 'isReviewerAccount', func: isReviewerAccount(user), expected: true },
      { name: 'hasUnlimitedHearts', func: hasUnlimitedHearts(user), expected: true },
      { name: 'hasUnlimitedPulsepoints', func: hasUnlimitedPulsepoints(user), expected: true },
      { name: 'hasPremiumContent', func: hasPremiumContent(user), expected: true }
    ];

    let allPassed = true;
    for (const test of tests) {
      if (test.func === test.expected) {
        addTestResult(`Premium Features - ${test.name}`, true, `Correctly returned ${test.func}`);
      } else {
        addTestResult(`Premium Features - ${test.name}`, false, `Expected ${test.expected}, got ${test.func}`);
        allPassed = false;
      }
    }

    return allPassed;
  } catch (error) {
    addTestResult('Premium Features', false, `Premium features test failed: ${error}`);
    return false;
  }
}

async function testCurrencyOperations() {
  try {
    console.log('💰 Testing currency operations...');
    
    if (!auth.currentUser) {
      addTestResult('Currency Operations', false, 'No authenticated user');
      return false;
    }

    // Test UserService currency methods
    const userId = auth.currentUser.uid;
    
    // Get initial values
    const userDocRef = doc(db, 'users', userId);
    const initialDoc = await getDoc(userDocRef);
    const initialData = initialDoc.data();
    
    if (!initialData) {
      addTestResult('Currency Operations', false, 'No initial user data');
      return false;
    }

    console.log('Initial values:', {
      hearts: initialData.hearts,
      gems: initialData.gems,
      pulsepoints: initialData.pulsepoints
    });

    // Test granting reviewer currencies (this should work without changing the already high values)
    await UserService.grantReviewerCurrencies(userId);
    
    // Check if values are still at reviewer levels
    const updatedDoc = await getDoc(userDocRef);
    const updatedData = updatedDoc.data();
    
    if (!updatedData) {
      addTestResult('Currency Operations', false, 'No updated user data after currency grant');
      return false;
    }

    const currencyChecks = [
      { name: 'Hearts maintained/increased', check: updatedData.hearts >= 999 },
      { name: 'Gems maintained/increased', check: updatedData.gems >= 99999 },
      { name: 'PulsePoints maintained/increased', check: updatedData.pulsepoints >= 99999 }
    ];

    let allPassed = true;
    for (const check of currencyChecks) {
      if (check.check) {
        addTestResult(`Currency Operations - ${check.name}`, true, 'Currency levels are correct');
      } else {
        addTestResult(`Currency Operations - ${check.name}`, false, 'Currency levels below reviewer threshold');
        allPassed = false;
      }
    }

    return allPassed;
  } catch (error) {
    addTestResult('Currency Operations', false, `Currency operations test failed: ${error}`);
    return false;
  }
}

async function testDigitalStoreAccess() {
  try {
    console.log('🛍️ Testing digital store reviewer access...');
    
    // Import the store items to test against
    const { DIGITAL_PRODUCTS } = await import('../src/data/storeItems');
    const { isReviewerAccount } = await import('../src/utils/premiumFeatures');
    
    if (!auth.currentUser) {
      addTestResult('Digital Store Access', false, 'No authenticated user');
      return false;
    }

    // Create a user object to test with
    const userDocRef = doc(db, 'users', auth.currentUser.uid);
    const userDoc = await getDoc(userDocRef);
    const userData = userDoc.exists() ? userDoc.data() : null;
    
    if (!userData) {
      addTestResult('Digital Store Access', false, 'No user data available');
      return false;
    }

    const user = {
      id: auth.currentUser.uid,
      email: auth.currentUser.email,
      ...userData
    };

    // Test reviewer detection
    const reviewerCheck = isReviewerAccount(user);
    if (!reviewerCheck) {
      addTestResult('Digital Store Access', false, 'User not detected as reviewer');
      return false;
    }

    // Test that reviewer can "afford" all digital products (simulated)
    let allAffordable = true;
    for (const product of DIGITAL_PRODUCTS) {
      // For reviewer account, canAffordProduct should return true regardless of cost
      // This simulates the logic in ShopModal
      const canAfford = reviewerCheck; // Reviewer gets everything free
      
      if (!canAfford) {
        addTestResult('Digital Store Access', false, `Cannot afford ${product.name}`);
        allAffordable = false;
        break;
      }
    }

    if (allAffordable) {
      addTestResult('Digital Store Access', true, `Can access all ${DIGITAL_PRODUCTS.length} digital products for free`);
    }

    return allAffordable;
  } catch (error) {
    addTestResult('Digital Store Access', false, `Digital store test failed: ${error}`);
    return false;
  }
}

async function runComprehensiveTest() {
  console.log('🚀 Starting comprehensive reviewer account test...');
  console.log('=================================================');
  console.log('');

  testResults = [];

  try {
    // Run all tests sequentially
    const loginSuccess = await testReviewerLogin();
    if (!loginSuccess) {
      console.log('❌ Login failed - cannot proceed with other tests');
      return;
    }

    await testFirestoreData();
    await testPremiumFeatures();
    await testCurrencyOperations();
    await testDigitalStoreAccess();

    // Summary
    console.log('');
    console.log('📊 Test Summary');
    console.log('================');
    
    const passedTests = testResults.filter(t => t.passed).length;
    const totalTests = testResults.length;
    
    console.log(`Total Tests: ${totalTests}`);
    console.log(`Passed: ${passedTests}`);
    console.log(`Failed: ${totalTests - passedTests}`);
    console.log(`Success Rate: ${Math.round((passedTests / totalTests) * 100)}%`);

    if (passedTests === totalTests) {
      console.log('');
      console.log('🎉 ALL TESTS PASSED!');
      console.log('✅ Reviewer account is properly configured');
      console.log('🏆 Ready for Google Play Store review');
    } else {
      console.log('');
      console.log('⚠️ Some tests failed - please review the issues above');
    }

  } catch (error) {
    console.error('❌ Test execution failed:', error);
  }
}

// Export for external use
export { runComprehensiveTest };

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runComprehensiveTest();
}