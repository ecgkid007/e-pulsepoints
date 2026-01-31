/**
 * Download Tracking Service
 * Tracks all PDF downloads from algorithms and digital products
 */

import { collection, doc, setDoc, getDocs, query, where, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/firebase';

export interface DownloadRecord {
  id: string;
  userId: string;
  fileName: string;
  fileType: 'algorithm-pdf' | 'digital-product';
  productId?: string;
  productName?: string;
  downloadDate: Date;
  fileSize?: string;
  downloadUrl?: string;
}

export class DownloadTrackingService {
  private static instance: DownloadTrackingService;
  private readonly COLLECTION_NAME = 'userDownloads';

  private constructor() {}

  static getInstance(): DownloadTrackingService {
    if (!DownloadTrackingService.instance) {
      DownloadTrackingService.instance = new DownloadTrackingService();
    }
    return DownloadTrackingService.instance;
  }

  /**
   * Track algorithm PDF download
   */
  async trackAlgorithmPDF(
    userId: string,
    algorithmId: string | number,
    algorithmName: string
  ): Promise<void> {
    try {
      const downloadId = `${userId}_algorithm_${algorithmId}_${Date.now()}`;
      const fileName = `${algorithmName.replace(/[^a-z0-9]/gi, '_')}_Algorithm.pdf`;

      const downloadRecord: Omit<DownloadRecord, 'id'> = {
        userId,
        fileName,
        fileType: 'algorithm-pdf',
        productId: algorithmId.toString(),
        productName: algorithmName,
        downloadDate: new Date(),
        fileSize: 'N/A' // PDF size varies
      };

      await setDoc(doc(db, this.COLLECTION_NAME, downloadId), {
        ...downloadRecord,
        downloadDate: Timestamp.fromDate(downloadRecord.downloadDate)
      });

      // Also store in localStorage for offline access
      this.addToLocalStorage(userId, { id: downloadId, ...downloadRecord });

      console.log('✅ Algorithm PDF download tracked:', fileName);
    } catch (error) {
      console.error('❌ Failed to track algorithm PDF:', error);
      // Don't throw - tracking failure shouldn't block download
    }
  }

  /**
   * Track digital product download
   */
  async trackDigitalProduct(
    userId: string,
    productId: string,
    productName: string,
    downloadUrl?: string,
    fileSize?: string
  ): Promise<void> {
    try {
      const downloadId = `${userId}_product_${productId}_${Date.now()}`;
      const fileName = `${productName.replace(/[^a-zA-Z0-9\s-]/g, '').replace(/\s+/g, '-')}.pdf`;

      const downloadRecord: Omit<DownloadRecord, 'id'> = {
        userId,
        fileName,
        fileType: 'digital-product',
        productId,
        productName,
        downloadDate: new Date(),
        fileSize,
        downloadUrl
      };

      await setDoc(doc(db, this.COLLECTION_NAME, downloadId), {
        ...downloadRecord,
        downloadDate: Timestamp.fromDate(downloadRecord.downloadDate)
      });

      // Also store in localStorage for offline access
      this.addToLocalStorage(userId, { id: downloadId, ...downloadRecord });

      console.log('✅ Digital product download tracked:', fileName);
    } catch (error) {
      console.error('❌ Failed to track digital product:', error);
      // Don't throw - tracking failure shouldn't block download
    }
  }

  /**
   * Get all downloads for a user
   */
  async getUserDownloads(userId: string): Promise<DownloadRecord[]> {
    try {
      // Try Firestore first
      const downloadsRef = collection(db, this.COLLECTION_NAME);
      const q = query(
        downloadsRef,
        where('userId', '==', userId),
        orderBy('downloadDate', 'desc')
      );

      const snapshot = await getDocs(q);
      const downloads: DownloadRecord[] = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          userId: data.userId,
          fileName: data.fileName,
          fileType: data.fileType,
          productId: data.productId,
          productName: data.productName,
          downloadDate: data.downloadDate?.toDate() || new Date(),
          fileSize: data.fileSize,
          downloadUrl: data.downloadUrl
        };
      });

      // Merge with localStorage (for offline-first)
      const localDownloads = this.getFromLocalStorage(userId);
      const merged = this.mergeDownloads(downloads, localDownloads);

      return merged;
    } catch (error) {
      console.error('❌ Failed to get downloads:', error);
      // Fallback to localStorage
      return this.getFromLocalStorage(userId);
    }
  }

  /**
   * Add download to localStorage
   */
  private addToLocalStorage(userId: string, download: DownloadRecord): void {
    try {
      const key = `downloads_${userId}`;
      const existing = localStorage.getItem(key);
      const downloads: DownloadRecord[] = existing ? JSON.parse(existing) : [];

      // Add new download at the beginning
      downloads.unshift(download);

      // Keep only last 50 downloads
      const trimmed = downloads.slice(0, 50);

      localStorage.setItem(key, JSON.stringify(trimmed));
    } catch (error) {
      console.error('❌ Failed to save to localStorage:', error);
    }
  }

  /**
   * Get downloads from localStorage
   */
  private getFromLocalStorage(userId: string): DownloadRecord[] {
    try {
      const key = `downloads_${userId}`;
      const data = localStorage.getItem(key);
      if (!data) return [];

      const downloads = JSON.parse(data);
      return downloads.map((d: any) => ({
        ...d,
        downloadDate: new Date(d.downloadDate)
      }));
    } catch (error) {
      console.error('❌ Failed to read from localStorage:', error);
      return [];
    }
  }

  /**
   * Merge Firestore and localStorage downloads (deduplicate)
   */
  private mergeDownloads(firestore: DownloadRecord[], local: DownloadRecord[]): DownloadRecord[] {
    const map = new Map<string, DownloadRecord>();

    // Add Firestore downloads first (source of truth)
    firestore.forEach(d => map.set(d.id, d));

    // Add local downloads that aren't in Firestore
    local.forEach(d => {
      if (!map.has(d.id)) {
        map.set(d.id, d);
      }
    });

    // Sort by date descending
    return Array.from(map.values()).sort(
      (a, b) => b.downloadDate.getTime() - a.downloadDate.getTime()
    );
  }
}

export const downloadTrackingService = DownloadTrackingService.getInstance();
