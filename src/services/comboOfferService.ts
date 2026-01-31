/**
 * Combo Offer Service
 * Manages combo offer retrieval from Firestore
 */

import { 
  collection, 
  query, 
  where, 
  getDocs, 
  orderBy, 
  doc,
  getDoc 
} from 'firebase/firestore';
import { db } from '../firebase';
import { ComboOffer } from '../types/comboOffer';

class ComboOfferService {
  private collectionName = 'comboOffers';
  private cache: ComboOffer[] | null = null;
  private cacheTimestamp: number | null = null;
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  /**
   * Get all active combo offers
   */
  async getAllOffers(forceRefresh = false): Promise<ComboOffer[]> {
    // Check cache
    if (!forceRefresh && this.cache && this.cacheTimestamp) {
      const cacheAge = Date.now() - this.cacheTimestamp;
      if (cacheAge < this.CACHE_DURATION) {
        console.log('✅ Returning cached combo offers');
        return this.cache;
      }
    }

    try {
      const q = query(
        collection(db, this.collectionName),
        where('active', '==', true)
      );

      const snapshot = await getDocs(q);
      const offers: ComboOffer[] = [];

      snapshot.forEach((doc) => {
        const data = doc.data();
        offers.push({
          id: doc.id,
          ...data,
          expiryDate: data.expiryDate?.toDate?.() || null,
          createdAt: data.createdAt?.toDate?.() || new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate?.() || new Date(data.updatedAt)
        } as ComboOffer);
      });

      // Sort: Featured first, then by savings percent (highest first), then by price (lowest first)
      offers.sort((a, b) => {
        // Featured offers first
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;

        // Then by savings percent (higher savings first)
        if (a.savingsPercent !== b.savingsPercent) {
          return b.savingsPercent - a.savingsPercent;
        }

        // Then by price (lower price first)
        return a.comboPrice - b.comboPrice;
      });

      // Update cache
      this.cache = offers;
      this.cacheTimestamp = Date.now();

      console.log(`✅ Loaded ${offers.length} combo offers from Firestore`);
      return offers;
    } catch (error) {
      console.error('❌ Error fetching combo offers:', error);
      
      // Return cached data if available
      if (this.cache) {
        console.log('⚠️ Returning stale cache due to error');
        return this.cache;
      }
      
      return [];
    }
  }

  /**
   * Get featured offers only
   */
  async getFeaturedOffers(): Promise<ComboOffer[]> {
    const allOffers = await this.getAllOffers();
    return allOffers.filter(offer => offer.featured);
  }

  /**
   * Get limited time offers
   */
  async getLimitedTimeOffers(): Promise<ComboOffer[]> {
    const allOffers = await this.getAllOffers();
    const now = new Date();
    
    return allOffers.filter(offer => {
      if (!offer.limitedTimeOffer || !offer.expiryDate) return false;
      return new Date(offer.expiryDate) > now;
    });
  }

  /**
   * Get offer by ID
   */
  async getOfferById(offerId: string): Promise<ComboOffer | null> {
    try {
      const offerRef = doc(db, this.collectionName, offerId);
      const offerSnap = await getDoc(offerRef);

      if (!offerSnap.exists()) {
        return null;
      }

      const data = offerSnap.data();
      return {
        id: offerSnap.id,
        ...data,
        expiryDate: data.expiryDate?.toDate?.() || null,
        createdAt: data.createdAt?.toDate?.() || new Date(data.createdAt),
        updatedAt: data.updatedAt?.toDate?.() || new Date(data.updatedAt)
      } as ComboOffer;
    } catch (error) {
      console.error('❌ Error fetching offer:', error);
      return null;
    }
  }

  /**
   * Get offers by price range
   */
  async getOffersByPriceRange(minPrice: number, maxPrice: number): Promise<ComboOffer[]> {
    const allOffers = await this.getAllOffers();
    return allOffers.filter(
      offer => offer.comboPrice >= minPrice && offer.comboPrice <= maxPrice
    );
  }

  /**
   * Get best value offers (highest savings %)
   */
  async getBestValueOffers(limit = 3): Promise<ComboOffer[]> {
    const allOffers = await this.getAllOffers();
    return allOffers
      .filter(offer => offer.badge === 'BEST_VALUE')
      .slice(0, limit);
  }

  /**
   * Check if offer is still valid (not expired)
   */
  isOfferValid(offer: ComboOffer): boolean {
    if (!offer.active) return false;
    
    if (offer.limitedTimeOffer && offer.expiryDate) {
      return new Date(offer.expiryDate) > new Date();
    }
    
    return true;
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.cache = null;
    this.cacheTimestamp = null;
    console.log('🗑️ Combo offers cache cleared');
  }

  /**
   * Get offers that include specific currency bonuses
   */
  async getOffersByCurrencyType(currencyType: 'gems' | 'pulsepoints' | 'hearts'): Promise<ComboOffer[]> {
    const allOffers = await this.getAllOffers();
    
    return allOffers.filter(offer => {
      switch (currencyType) {
        case 'gems':
          return (offer.bonusGems || 0) > 0;
        case 'pulsepoints':
          return (offer.bonusPulsePoints || 0) > 0;
        case 'hearts':
          return (offer.bonusHearts || 0) > 0;
        default:
          return false;
      }
    });
  }
}

export const comboOfferService = new ComboOfferService();
