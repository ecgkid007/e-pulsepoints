/**
 * FIREBASE CONSOLE SCRIPT - Run this in Firebase Console > Firestore
 * 
 * INSTRUCTIONS:
 * 1. Go to: https://console.firebase.google.com/project/ecgkid-pulsepoint/firestore
 * 2. Open browser Developer Console (F12)
 * 3. Copy and paste this entire script
 * 4. Press Enter to execute
 * 5. Watch the console for upload progress
 */

// Combo offers data
const comboOffers = [
  {
    id: "combo_starter",
    name: "Starter Bundle",
    description: "Perfect for beginners! Get PulsePoints, Gems, and bonus XP to kickstart your learning journey.",
    bonusGems: 1000,
    bonusPulsePoints: 2,
    bonusXP: 500,
    originalPrice: 147,
    comboPrice: 69,
    currency: "INR",
    savingsPercent: 53,
    productId: "com.ecgkid.combo.starter",
    image: "/images/combos/starter-bundle.png",
    icon: "Gift",
    badge: "NEW",
    active: true,
    featured: false,
    limitedTimeOffer: false
  },
  {
    id: "combo_learner",
    name: "Learner Bundle",
    description: "Boost your progress with PulsePoints, Gems, and extra Hearts to keep practicing without limits!",
    bonusGems: 1500,
    bonusPulsePoints: 3,
    bonusHearts: 10,
    originalPrice: 196,
    comboPrice: 99,
    currency: "INR",
    savingsPercent: 50,
    productId: "com.ecgkid.combo.learner",
    image: "/images/combos/learner-bundle.png",
    icon: "BookOpen",
    badge: "POPULAR",
    active: true,
    featured: true,
    limitedTimeOffer: false
  },
  {
    id: "combo_pro",
    name: "Pro Bundle",
    description: "Take your skills to the next level! Generous currency bonuses for serious learners.",
    bonusGems: 2500,
    bonusPulsePoints: 5,
    bonusHearts: 15,
    originalPrice: 294,
    comboPrice: 149,
    currency: "INR",
    savingsPercent: 49,
    productId: "com.ecgkid.combo.pro",
    image: "/images/combos/pro-bundle.png",
    icon: "Star",
    badge: "POPULAR",
    active: true,
    featured: true,
    limitedTimeOffer: false
  },
  {
    id: "combo_master",
    name: "Master Bundle",
    description: "Master ECG interpretation with this powerhouse bundle! Maximum value for dedicated students.",
    bonusGems: 4000,
    bonusPulsePoints: 8,
    bonusHearts: 20,
    originalPrice: 441,
    comboPrice: 199,
    currency: "INR",
    savingsPercent: 55,
    productId: "com.ecgkid.combo.master",
    image: "/images/combos/master-bundle.png",
    icon: "Trophy",
    badge: "BEST_VALUE",
    active: true,
    featured: true,
    limitedTimeOffer: false
  },
  {
    id: "combo_ultimate",
    name: "Ultimate Bundle",
    description: "The ULTIMATE learning package! Massive currency rewards + 20 ECG Analyses for comprehensive practice.",
    bonusGems: 8000,
    bonusPulsePoints: 15,
    bonusHearts: 30,
    bonusEcgAnalyses: 20,
    originalPrice: 882,
    comboPrice: 399,
    currency: "INR",
    savingsPercent: 55,
    productId: "com.ecgkid.combo.ultimate",
    image: "/images/combos/ultimate-bundle.png",
    icon: "Crown",
    badge: "BEST_VALUE",
    active: true,
    featured: true,
    limitedTimeOffer: false
  },
  {
    id: "combo_gems_pack",
    name: "Mega Gems Pack",
    description: "Gems galore! Stock up on Gems with bonus PulsePoints and Hearts included.",
    bonusGems: 5000,
    bonusPulsePoints: 2,
    bonusHearts: 10,
    originalPrice: 245,
    comboPrice: 149,
    currency: "INR",
    savingsPercent: 39,
    productId: "com.ecgkid.combo.gems",
    image: "/images/combos/gems-pack.png",
    icon: "Diamond",
    badge: "POPULAR",
    active: true,
    featured: false,
    limitedTimeOffer: false
  },
  {
    id: "combo_hearts_pack",
    name: "Hearts Refill Bundle",
    description: "Never run out of Hearts! Get 25 Hearts plus bonus Gems and PulsePoints to keep learning.",
    bonusGems: 1000,
    bonusPulsePoints: 2,
    bonusHearts: 25,
    originalPrice: 245,
    comboPrice: 99,
    currency: "INR",
    savingsPercent: 60,
    productId: "com.ecgkid.combo.hearts",
    image: "/images/combos/hearts-pack.png",
    icon: "Heart",
    badge: "BEST_VALUE",
    active: true,
    featured: false,
    limitedTimeOffer: false
  },
  {
    id: "combo_analysis_pack",
    name: "ECG Analysis Bundle",
    description: "Perfect for intensive practice! 50 ECG Analyses with bonus PulsePoints and Gems.",
    bonusGems: 2000,
    bonusPulsePoints: 3,
    bonusEcgAnalyses: 50,
    originalPrice: 394,
    comboPrice: 199,
    currency: "INR",
    savingsPercent: 49,
    productId: "com.ecgkid.combo.analysis",
    image: "/images/combos/analysis-pack.png",
    icon: "Activity",
    badge: "POPULAR",
    active: true,
    featured: false,
    limitedTimeOffer: false
  }
];

// Upload function
console.log('🚀 Starting combo offers upload...\n');

async function uploadToFirestore() {
  const timestamp = firebase.firestore.Timestamp.now();
  const db = firebase.firestore();
  
  let success = 0;
  let failed = 0;
  
  for (const offer of comboOffers) {
    try {
      await db.collection('comboOffers').doc(offer.id).set({
        ...offer,
        createdAt: timestamp,
        updatedAt: timestamp
      });
      console.log(`✅ ${offer.name}`);
      success++;
    } catch (error) {
      console.error(`❌ ${offer.name}: ${error.message}`);
      failed++;
    }
  }
  
  console.log(`\n📊 Results: ${success} success, ${failed} failed`);
  console.log('🎉 Upload complete! Check Firestore comboOffers collection.');
}

uploadToFirestore();
