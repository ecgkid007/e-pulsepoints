import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  updateDoc, 
  doc, 
  Timestamp,
  orderBy,
  limit
} from 'firebase/firestore';
import { db } from '../firebase';

export interface EmailSubscription {
  id?: string;
  email: string;
  subscribedAt: Date;
  isActive: boolean;
  source: 'secondary-menu' | 'footer' | 'popup' | 'other';
  preferences?: {
    newsletters: boolean;
    updates: boolean;
    promotions: boolean;
    lessonReminders: boolean;
  };
  metadata?: {
    userAgent?: string;
    referrer?: string;
    platform?: string;
  };
}

class EmailSubscriptionService {
  private static instance: EmailSubscriptionService;
  private readonly collectionName = 'emailSubscriptions';

  static getInstance(): EmailSubscriptionService {
    if (!EmailSubscriptionService.instance) {
      EmailSubscriptionService.instance = new EmailSubscriptionService();
    }
    return EmailSubscriptionService.instance;
  }

  // Subscribe email with validation
  async subscribeEmail(
    email: string, 
    source: EmailSubscription['source'] = 'other',
    preferences?: EmailSubscription['preferences']
  ): Promise<{ success: boolean; message: string; id?: string }> {
    try {
      // Validate email format
      if (!this.isValidEmail(email)) {
        return { success: false, message: 'Invalid email format' };
      }

      // Check if email already exists
      const existingSubscription = await this.checkEmailExists(email);
      if (existingSubscription) {
        if (existingSubscription.isActive) {
          return { success: false, message: 'Email already subscribed' };
        } else {
          // Reactivate existing subscription
          await this.reactivateSubscription(existingSubscription.id!);
          return { success: true, message: 'Email subscription reactivated', id: existingSubscription.id };
        }
      }

      // Create new subscription
      const subscription: Omit<EmailSubscription, 'id'> = {
        email: email.toLowerCase().trim(),
        subscribedAt: new Date(),
        isActive: true,
        source,
        preferences: preferences || {
          newsletters: true,
          updates: true,
          promotions: false,
          lessonReminders: true
        },
        metadata: {
          userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
          referrer: typeof document !== 'undefined' ? document.referrer : undefined,
          platform: this.getPlatform()
        }
      };

      const docRef = await addDoc(collection(db, this.collectionName), {
        ...subscription,
        subscribedAt: Timestamp.fromDate(subscription.subscribedAt)
      });

      console.log('✅ Email subscription created:', email);
      return { 
        success: true, 
        message: 'Successfully subscribed to email updates', 
        id: docRef.id 
      };

    } catch (error) {
      console.error('❌ Email subscription failed:', error);
      return { 
        success: false, 
        message: 'Failed to subscribe. Please try again later.' 
      };
    }
  }

  // Check if email exists
  private async checkEmailExists(email: string): Promise<EmailSubscription | null> {
    try {
      const q = query(
        collection(db, this.collectionName),
        where('email', '==', email.toLowerCase().trim())
      );
      
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        return null;
      }

      const doc = querySnapshot.docs[0];
      const data = doc.data();
      
      return {
        id: doc.id,
        email: data.email,
        subscribedAt: data.subscribedAt.toDate(),
        isActive: data.isActive,
        source: data.source,
        preferences: data.preferences,
        metadata: data.metadata
      };
    } catch (error) {
      console.error('Error checking email existence:', error);
      return null;
    }
  }

  // Reactivate subscription
  private async reactivateSubscription(subscriptionId: string): Promise<void> {
    const docRef = doc(db, this.collectionName, subscriptionId);
    await updateDoc(docRef, {
      isActive: true,
      subscribedAt: Timestamp.fromDate(new Date())
    });
  }

  // Unsubscribe email
  async unsubscribeEmail(email: string): Promise<{ success: boolean; message: string }> {
    try {
      const subscription = await this.checkEmailExists(email);
      
      if (!subscription) {
        return { success: false, message: 'Email not found in subscriptions' };
      }

      const docRef = doc(db, this.collectionName, subscription.id!);
      await updateDoc(docRef, {
        isActive: false,
        unsubscribedAt: Timestamp.fromDate(new Date())
      });

      console.log('📧 Email unsubscribed:', email);
      return { success: true, message: 'Successfully unsubscribed from email updates' };

    } catch (error) {
      console.error('❌ Email unsubscribe failed:', error);
      return { success: false, message: 'Failed to unsubscribe. Please try again later.' };
    }
  }

  // Get all active subscriptions (admin only)
  async getActiveSubscriptions(limitCount: number = 100): Promise<EmailSubscription[]> {
    try {
      const q = query(
        collection(db, this.collectionName),
        where('isActive', '==', true),
        orderBy('subscribedAt', 'desc'),
        limit(limitCount)
      );

      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          email: data.email,
          subscribedAt: data.subscribedAt.toDate(),
          isActive: data.isActive,
          source: data.source,
          preferences: data.preferences,
          metadata: data.metadata
        };
      });
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
      return [];
    }
  }

  // Get subscription stats
  async getSubscriptionStats(): Promise<{
    total: number;
    active: number;
    bySource: Record<string, number>;
    recentCount: number;
  }> {
    try {
      const allQuery = query(collection(db, this.collectionName));
      const activeQuery = query(
        collection(db, this.collectionName),
        where('isActive', '==', true)
      );
      
      const [allDocs, activeDocs] = await Promise.all([
        getDocs(allQuery),
        getDocs(activeQuery)
      ]);

      const bySource: Record<string, number> = {};
      let recentCount = 0;
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

      activeDocs.forEach(doc => {
        const data = doc.data();
        bySource[data.source] = (bySource[data.source] || 0) + 1;
        
        if (data.subscribedAt.toDate() > oneWeekAgo) {
          recentCount++;
        }
      });

      return {
        total: allDocs.size,
        active: activeDocs.size,
        bySource,
        recentCount
      };
    } catch (error) {
      console.error('Error fetching stats:', error);
      return { total: 0, active: 0, bySource: {}, recentCount: 0 };
    }
  }

  // Validate email format
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  }

  // Get platform info
  private getPlatform(): string {
    if (typeof window === 'undefined') return 'server';
    
    const userAgent = navigator.userAgent.toLowerCase();
    if (userAgent.includes('android')) return 'android';
    if (userAgent.includes('iphone') || userAgent.includes('ipad')) return 'ios';
    if (userAgent.includes('windows')) return 'windows';
    if (userAgent.includes('mac')) return 'mac';
    if (userAgent.includes('linux')) return 'linux';
    return 'unknown';
  }

  // Export emails for marketing (admin only)
  async exportEmailsForMarketing(): Promise<string[]> {
    try {
      const q = query(
        collection(db, this.collectionName),
        where('isActive', '==', true),
        where('preferences.newsletters', '==', true)
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => doc.data().email);
    } catch (error) {
      console.error('Error exporting emails:', error);
      return [];
    }
  }
}

// Export singleton instance
export const emailSubscriptionService = EmailSubscriptionService.getInstance();

// Utility functions
export const subscribeEmail = (email: string, source?: EmailSubscription['source']) => 
  emailSubscriptionService.subscribeEmail(email, source);

export const unsubscribeEmail = (email: string) => 
  emailSubscriptionService.unsubscribeEmail(email);

export const getSubscriptionStats = () => 
  emailSubscriptionService.getSubscriptionStats();

export const exportEmails = () => 
  emailSubscriptionService.exportEmailsForMarketing();
