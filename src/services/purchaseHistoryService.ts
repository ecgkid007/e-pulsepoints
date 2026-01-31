/**
 * Purchase History Service
 * Manages user purchase tracking in Firestore
 */

import { 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  updateDoc, 
  doc, 
  Timestamp,
  orderBy,
  getDoc
} from 'firebase/firestore';
import { db } from '../firebase';
import { UserPurchase, PurchaseHistoryFilters } from '../types/comboOffer';

class PurchaseHistoryService {
  private collectionName = 'userPurchases';

  /**
   * Record a new purchase
   */
  async recordPurchase(userId: string, purchaseData: Omit<UserPurchase, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const purchaseRef = await addDoc(collection(db, this.collectionName), {
        ...purchaseData,
        userId,
        downloadCount: purchaseData.downloadCount || 0,
        isActive: true,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });

      console.log('✅ Purchase recorded:', purchaseRef.id);
      return purchaseRef.id;
    } catch (error) {
      console.error('❌ Error recording purchase:', error);
      throw error;
    }
  }

  /**
   * Get all purchases for a user
   */
  async getUserPurchases(userId: string, filters?: PurchaseHistoryFilters): Promise<UserPurchase[]> {
    try {
      let q = query(
        collection(db, this.collectionName),
        where('userId', '==', userId),
        orderBy('purchaseDate', 'desc')
      );

      // Apply filters
      if (filters?.type) {
        q = query(q, where('purchaseType', '==', filters.type));
      }
      if (filters?.active !== undefined) {
        q = query(q, where('isActive', '==', filters.active));
      }

      const snapshot = await getDocs(q);
      const purchases: UserPurchase[] = [];

      snapshot.forEach((doc) => {
        const data = doc.data();
        purchases.push({
          id: doc.id,
          ...data,
          purchaseDate: data.purchaseDate?.toDate?.() || new Date(data.purchaseDate),
          lastDownloadedAt: data.lastDownloadedAt?.toDate?.() || null,
          expiryDate: data.expiryDate?.toDate?.() || null,
          createdAt: data.createdAt?.toDate?.() || new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate?.() || new Date(data.updatedAt)
        } as UserPurchase);
      });

      return purchases;
    } catch (error) {
      console.error('❌ Error fetching user purchases:', error);
      return [];
    }
  }

  /**
   * Get digital product purchases only
   */
  async getUserDigitalProducts(userId: string): Promise<UserPurchase[]> {
    return this.getUserPurchases(userId, { 
      type: 'digital_product',
      active: true 
    });
  }

  /**
   * Check if user owns a specific product
   */
  async userOwnsProduct(userId: string, productId: string): Promise<boolean> {
    try {
      const q = query(
        collection(db, this.collectionName),
        where('userId', '==', userId),
        where('digitalProductId', '==', productId),
        where('isActive', '==', true)
      );

      const snapshot = await getDocs(q);
      return !snapshot.empty;
    } catch (error) {
      console.error('❌ Error checking product ownership:', error);
      return false;
    }
  }

  /**
   * Increment download count
   */
  async recordDownload(purchaseId: string): Promise<void> {
    try {
      const purchaseRef = doc(db, this.collectionName, purchaseId);
      const purchaseSnap = await getDoc(purchaseRef);
      
      if (!purchaseSnap.exists()) {
        throw new Error('Purchase not found');
      }

      const currentCount = purchaseSnap.data()?.downloadCount || 0;

      await updateDoc(purchaseRef, {
        downloadCount: currentCount + 1,
        lastDownloadedAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });

      console.log('✅ Download recorded for purchase:', purchaseId);
    } catch (error) {
      console.error('❌ Error recording download:', error);
      throw error;
    }
  }

  /**
   * Get purchase by ID
   */
  async getPurchaseById(purchaseId: string): Promise<UserPurchase | null> {
    try {
      const purchaseRef = doc(db, this.collectionName, purchaseId);
      const purchaseSnap = await getDoc(purchaseRef);

      if (!purchaseSnap.exists()) {
        return null;
      }

      const data = purchaseSnap.data();
      return {
        id: purchaseSnap.id,
        ...data,
        purchaseDate: data.purchaseDate?.toDate?.() || new Date(data.purchaseDate),
        lastDownloadedAt: data.lastDownloadedAt?.toDate?.() || null,
        expiryDate: data.expiryDate?.toDate?.() || null,
        createdAt: data.createdAt?.toDate?.() || new Date(data.createdAt),
        updatedAt: data.updatedAt?.toDate?.() || new Date(data.updatedAt)
      } as UserPurchase;
    } catch (error) {
      console.error('❌ Error fetching purchase:', error);
      return null;
    }
  }

  /**
   * Get total spent by user
   */
  async getUserTotalSpent(userId: string): Promise<number> {
    try {
      const purchases = await this.getUserPurchases(userId);
      return purchases.reduce((total, purchase) => total + purchase.amountPaid, 0);
    } catch (error) {
      console.error('❌ Error calculating total spent:', error);
      return 0;
    }
  }

  /**
   * Get purchase statistics
   */
  async getUserPurchaseStats(userId: string): Promise<{
    totalPurchases: number;
    totalSpent: number;
    digitalProducts: number;
    comboOffers: number;
    currencyPacks: number;
  }> {
    try {
      const purchases = await this.getUserPurchases(userId);

      return {
        totalPurchases: purchases.length,
        totalSpent: purchases.reduce((sum, p) => sum + p.amountPaid, 0),
        digitalProducts: purchases.filter(p => p.purchaseType === 'digital_product').length,
        comboOffers: purchases.filter(p => p.purchaseType === 'combo_offer').length,
        currencyPacks: purchases.filter(p => p.purchaseType === 'currency_pack').length
      };
    } catch (error) {
      console.error('❌ Error calculating stats:', error);
      return {
        totalPurchases: 0,
        totalSpent: 0,
        digitalProducts: 0,
        comboOffers: 0,
        currencyPacks: 0
      };
    }
  }
}

export const purchaseHistoryService = new PurchaseHistoryService();
