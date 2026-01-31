/**
 * Clear Combo Offers Cache
 * Run this in browser console if you see old combo offers
 */

// Clear the service cache
import { comboOfferService } from './src/services/comboOfferService';

console.log('🗑️ Clearing combo offers cache...');
comboOfferService.clearCache();

// Force refresh
console.log('🔄 Fetching fresh combo offers from Firestore...');
const offers = await comboOfferService.getAllOffers(true);

console.log(`✅ Loaded ${offers.length} combo offers:`);
console.table(offers.map(o => ({
  ID: o.id,
  Name: o.name,
  Price: `₹${o.comboPrice}`,
  'Product ID': o.productId,
  Gems: o.bonusGems || 0,
  PP: o.bonusPulsePoints || 0,
  Hearts: o.bonusHearts || 0,
  XP: o.bonusXP || 0,
  Analyses: o.bonusEcgAnalyses || 0
})));

console.log('✨ Cache cleared and fresh data loaded!');
console.log('🔄 Reload the ShopModal to see updated offers.');
