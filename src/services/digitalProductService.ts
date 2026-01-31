import { collection, getDocs, doc, getDoc, query, where, orderBy, addDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/firebase';

export interface FirestoreProduct {
  id: string;
  name: string;
  description: string;
  type: 'digital' | 'physical';
  category: 'educational' | 'merchandise';
  currency: 'xp' | 'gems' | 'pulsepoints';
  cost: number;
  iconName: string; // Store icon name as string instead of component
  image: string;
  comingSoon?: boolean;
  downloadUrl?: string;
  localPath?: string; // Local public path for digital products
  fileSize?: string;
  fileFormat?: string;
  popular?: boolean;
  bestValue?: boolean;
  active?: boolean; // Enable/disable product
  createdAt?: any;
  updatedAt?: any;
}

class DigitalProductService {
  private readonly COLLECTION_NAME = 'digitalProducts';
  private productsCache: FirestoreProduct[] | null = null;
  private cacheTimestamp: number = 0;
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  /**
   * Fetch all digital products from Firestore
   */
  async getAllProducts(forceRefresh = false): Promise<FirestoreProduct[]> {
    try {
      // Return cached data if still valid
      if (!forceRefresh && this.productsCache && Date.now() - this.cacheTimestamp < this.CACHE_DURATION) {
        console.log('📦 Returning cached products');
        return this.productsCache;
      }

      console.log('🔄 Fetching products from Firestore...');
      const productsRef = collection(db, this.COLLECTION_NAME);
      
      // Try query with active filter only (no orderBy to avoid index requirement)
      const q = query(
        productsRef,
        where('active', '==', true)
      );
      
      const snapshot = await getDocs(q);
      const products: FirestoreProduct[] = [];

      snapshot.forEach((doc) => {
        products.push({
          id: doc.id,
          ...doc.data()
        } as FirestoreProduct);
      });

      // Sort: Available products first, then coming soon, both sorted by creation date
      products.sort((a, b) => {
        // First priority: available products before coming soon
        const aComingSoon = a.comingSoon || false;
        const bComingSoon = b.comingSoon || false;
        
        if (aComingSoon !== bComingSoon) {
          return aComingSoon ? 1 : -1; // Available first
        }
        
        // Second priority: sort by creation date (newest first)
        const timeA = a.createdAt?.toMillis?.() || 0;
        const timeB = b.createdAt?.toMillis?.() || 0;
        return timeB - timeA;
      });

      // Update cache
      this.productsCache = products;
      this.cacheTimestamp = Date.now();

      console.log(`✅ Fetched ${products.length} products from Firestore`);
      return products;
    } catch (error) {
      console.error('❌ Error fetching products from Firestore:', error);
      console.error('Error details:', error);
      // Return empty array on error to prevent app crash
      return [];
    }
  }

  /**
   * Get a single product by ID
   */
  async getProductById(productId: string): Promise<FirestoreProduct | null> {
    try {
      const docRef = doc(db, this.COLLECTION_NAME, productId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return {
          id: docSnap.id,
          ...docSnap.data()
        } as FirestoreProduct;
      }

      return null;
    } catch (error) {
      console.error(`❌ Error fetching product ${productId}:`, error);
      return null;
    }
  }

  /**
   * Get products by type (digital/physical)
   */
  async getProductsByType(type: 'digital' | 'physical'): Promise<FirestoreProduct[]> {
    try {
      const productsRef = collection(db, this.COLLECTION_NAME);
      const q = query(
        productsRef,
        where('type', '==', type),
        where('active', '==', true)
      );
      
      const snapshot = await getDocs(q);
      const products: FirestoreProduct[] = [];

      snapshot.forEach((doc) => {
        products.push({
          id: doc.id,
          ...doc.data()
        } as FirestoreProduct);
      });

      // Sort in memory
      products.sort((a, b) => {
        const timeA = a.createdAt?.toMillis?.() || 0;
        const timeB = b.createdAt?.toMillis?.() || 0;
        return timeB - timeA;
      });

      return products;
    } catch (error) {
      console.error(`❌ Error fetching ${type} products:`, error);
      return [];
    }
  }

  /**
   * Get products by currency type
   */
  async getProductsByCurrency(currency: 'xp' | 'gems' | 'pulsepoints'): Promise<FirestoreProduct[]> {
    try {
      const productsRef = collection(db, this.COLLECTION_NAME);
      const q = query(
        productsRef,
        where('currency', '==', currency),
        where('active', '==', true)
      );
      
      const snapshot = await getDocs(q);
      const products: FirestoreProduct[] = [];

      snapshot.forEach((doc) => {
        products.push({
          id: doc.id,
          ...doc.data()
        } as FirestoreProduct);
      });

      // Sort in memory
      products.sort((a, b) => {
        const timeA = a.createdAt?.toMillis?.() || 0;
        const timeB = b.createdAt?.toMillis?.() || 0;
        return timeB - timeA;
      });

      return products;
    } catch (error) {
      console.error(`❌ Error fetching products by currency ${currency}:`, error);
      return [];
    }
  }

  /**
   * Add a new product to Firestore (Admin only)
   */
  async addProduct(product: Omit<FirestoreProduct, 'id' | 'createdAt' | 'updatedAt'>): Promise<{ success: boolean; productId?: string; message: string }> {
    try {
      const productsRef = collection(db, this.COLLECTION_NAME);
      
      const productData = {
        ...product,
        active: product.active ?? true,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };

      const docRef = await addDoc(productsRef, productData);

      // Clear cache
      this.productsCache = null;

      console.log(`✅ Product added with ID: ${docRef.id}`);
      return {
        success: true,
        productId: docRef.id,
        message: 'Product added successfully'
      };
    } catch (error) {
      console.error('❌ Error adding product:', error);
      return {
        success: false,
        message: 'Failed to add product'
      };
    }
  }

  /**
   * Update an existing product (Admin only)
   */
  async updateProduct(productId: string, updates: Partial<FirestoreProduct>): Promise<{ success: boolean; message: string }> {
    try {
      const docRef = doc(db, this.COLLECTION_NAME, productId);
      
      await updateDoc(docRef, {
        ...updates,
        updatedAt: Timestamp.now()
      });

      // Clear cache
      this.productsCache = null;

      console.log(`✅ Product ${productId} updated successfully`);
      return {
        success: true,
        message: 'Product updated successfully'
      };
    } catch (error) {
      console.error('❌ Error updating product:', error);
      return {
        success: false,
        message: 'Failed to update product'
      };
    }
  }

  /**
   * Clear the products cache
   */
  clearCache(): void {
    this.productsCache = null;
    this.cacheTimestamp = 0;
    console.log('🗑️ Products cache cleared');
  }
}

export const digitalProductService = new DigitalProductService();
