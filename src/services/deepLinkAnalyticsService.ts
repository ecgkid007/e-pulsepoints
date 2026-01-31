/**
 * Deep Link Analytics Service
 * 
 * Track and analyze deep link performance across all channels
 */

import { db } from '@/firebase';
import { collection, addDoc, query, where, getDocs, Timestamp, orderBy, limit, updateDoc } from 'firebase/firestore';

export interface DeepLinkAnalytic {
  linkId: string;
  path: string;
  source: 'email' | 'sms' | 'social' | 'qr' | 'notification' | 'referral' | 'organic';
  userId?: string;
  timestamp: Timestamp;
  converted: boolean;
  conversionValue?: number;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  deviceType?: 'mobile' | 'desktop';
  platform?: 'android' | 'ios' | 'web';
}

export class DeepLinkAnalyticsService {
  private static COLLECTION = 'deepLinkAnalytics';
  
  /**
   * Track a deep link click/open
   */
  static async trackDeepLink(params: {
    path: string;
    source: DeepLinkAnalytic['source'];
    userId?: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    utmContent?: string;
    deviceType?: 'mobile' | 'desktop';
    platform?: 'android' | 'ios' | 'web';
  }): Promise<string> {
    try {
      const analytic: Partial<DeepLinkAnalytic> = {
        linkId: this.generateLinkId(),
        path: params.path,
        source: params.source,
        userId: params.userId,
        timestamp: Timestamp.now(),
        converted: false,
        utmSource: params.utmSource,
        utmMedium: params.utmMedium,
        utmCampaign: params.utmCampaign,
        utmContent: params.utmContent,
        deviceType: params.deviceType,
        platform: params.platform,
      };
      
      const docRef = await addDoc(collection(db, this.COLLECTION), analytic);
      console.log('📊 Deep link tracked:', docRef.id);
      
      return docRef.id;
    } catch (error) {
      console.error('❌ Failed to track deep link:', error);
      return '';
    }
  }
  
  /**
   * Mark a deep link as converted (user completed action)
   */
  static async markConverted(
    linkId: string,
    conversionValue?: number
  ): Promise<void> {
    try {
      const querySnapshot = await getDocs(
        query(
          collection(db, this.COLLECTION),
          where('linkId', '==', linkId),
          limit(1)
        )
      );
      
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        await updateDoc(doc.ref, {
          converted: true,
          conversionValue,
          convertedAt: Timestamp.now(),
        });
        
        console.log('✅ Deep link marked as converted:', linkId);
      }
    } catch (error) {
      console.error('❌ Failed to mark conversion:', error);
    }
  }
  
  /**
   * Get analytics for a specific path
   */
  static async getPathAnalytics(path: string): Promise<DeepLinkAnalytic[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION),
        where('path', '==', path),
        orderBy('timestamp', 'desc'),
        limit(100)
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => doc.data() as DeepLinkAnalytic);
    } catch (error) {
      console.error('❌ Failed to get path analytics:', error);
      return [];
    }
  }
  
  /**
   * Get analytics for a specific user
   */
  static async getUserAnalytics(userId: string): Promise<DeepLinkAnalytic[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION),
        where('userId', '==', userId),
        orderBy('timestamp', 'desc'),
        limit(50)
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => doc.data() as DeepLinkAnalytic);
    } catch (error) {
      console.error('❌ Failed to get user analytics:', error);
      return [];
    }
  }
  
  /**
   * Get analytics by source (email, social, etc.)
   */
  static async getSourceAnalytics(
    source: DeepLinkAnalytic['source']
  ): Promise<DeepLinkAnalytic[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION),
        where('source', '==', source),
        orderBy('timestamp', 'desc'),
        limit(100)
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => doc.data() as DeepLinkAnalytic);
    } catch (error) {
      console.error('❌ Failed to get source analytics:', error);
      return [];
    }
  }
  
  /**
   * Get conversion rate for a path
   */
  static async getConversionRate(path: string): Promise<{
    totalClicks: number;
    conversions: number;
    conversionRate: number;
  }> {
    try {
      const analytics = await this.getPathAnalytics(path);
      const totalClicks = analytics.length;
      const conversions = analytics.filter(a => a.converted).length;
      const conversionRate = totalClicks > 0 ? (conversions / totalClicks) * 100 : 0;
      
      return {
        totalClicks,
        conversions,
        conversionRate,
      };
    } catch (error) {
      console.error('❌ Failed to calculate conversion rate:', error);
      return { totalClicks: 0, conversions: 0, conversionRate: 0 };
    }
  }
  
  /**
   * Generate unique link ID
   */
  private static generateLinkId(): string {
    return `link_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }
  
  /**
   * Parse UTM parameters from URL and track
   */
  static parseAndTrack(
    url: string,
    userId?: string,
    source: DeepLinkAnalytic['source'] = 'organic'
  ): Promise<string> {
    try {
      const urlObj = new URL(url);
      const path = urlObj.pathname;
      
      return this.trackDeepLink({
        path,
        source,
        userId,
        utmSource: urlObj.searchParams.get('utm_source') || undefined,
        utmMedium: urlObj.searchParams.get('utm_medium') || undefined,
        utmCampaign: urlObj.searchParams.get('utm_campaign') || undefined,
        utmContent: urlObj.searchParams.get('utm_content') || undefined,
      });
    } catch (error) {
      console.error('❌ Failed to parse and track URL:', error);
      return Promise.resolve('');
    }
  }
}
