// ❌❌❌ ENTIRE FILE ARCHIVED ❌❌❌
// Community Announcements moved to Cloudflare Workers
// See: FIRESTORE_ARCHIVAL_COMPLETE.md and COMMUNITY_MIGRATION_COMPLETE.md
// All Firebase operations in this file are no longer active
// 
// Migration Details:
// - Old: Firebase Firestore 'communityAnnouncements' collection
// - New: Cloudflare Workers + D1 Database
// - Date: December 2025
// ❌❌❌ ENTIRE FILE ARCHIVED ❌❌❌

// Community Announcements Service
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit as firestoreLimit,
  onSnapshot,
  serverTimestamp,
  increment,
  writeBatch,
  Timestamp,
  setDoc
} from 'firebase/firestore';
import { db, auth } from '@/firebase';
import type {
  CommunityAnnouncement,
  UserAnnouncementInteraction,
  ActionType
} from '@/types/announcement';
import { NavigateFunction } from 'react-router-dom';

// Admin users who can manage announcements
const ADMIN_USERS = [
  'admin@ecgkid.com',
  'support@ecgkid.com',
  'epulsepoints@gmail.com',
  'ecgkidportal@gmail.com',
  'rajkalalereddy@gmail.com'
];

class AnnouncementService {
  // ============================================
  // ADMIN OPERATIONS
  // ============================================

  isAdminUser(userId: string, userEmail?: string): boolean {
    return ADMIN_USERS.includes(userId) || (userEmail && ADMIN_USERS.includes(userEmail));
  }

  async createAnnouncement(
    announcementData: Omit<CommunityAnnouncement, 'id' | 'createdAt' | 'stats' | 'updatedAt'>
  ): Promise<string> {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('Must be authenticated to create announcements');
      }

      // Verify admin permissions
      if (!this.isAdminUser(currentUser.uid, currentUser.email || undefined)) {
        throw new Error('Unauthorized: Only admins can create announcements');
      }

      // Create announcement document
      const announcementRef = await addDoc(collection(db, 'communityAnnouncements'), {
        ...announcementData,
        createdBy: currentUser.uid,
        createdByEmail: currentUser.email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        stats: {
          views: 0,
          clicks: 0,
          dismissed: 0
        }
      });

      console.log('✅ Announcement created:', announcementRef.id);
      return announcementRef.id;
    } catch (error) {
      console.error('❌ Error creating announcement:', error);
      throw error;
    }
  }

  async updateAnnouncement(
    id: string,
    updates: Partial<CommunityAnnouncement>
  ): Promise<void> {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('Must be authenticated to update announcements');
      }

      if (!this.isAdminUser(currentUser.uid, currentUser.email || undefined)) {
        throw new Error('Unauthorized: Only admins can update announcements');
      }

      const announcementRef = doc(db, 'communityAnnouncements', id);
      await updateDoc(announcementRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });

      console.log('✅ Announcement updated:', id);
    } catch (error) {
      console.error('❌ Error updating announcement:', error);
      throw error;
    }
  }

  async deleteAnnouncement(id: string): Promise<void> {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('Must be authenticated to delete announcements');
      }

      if (!this.isAdminUser(currentUser.uid, currentUser.email || undefined)) {
        throw new Error('Unauthorized: Only admins can delete announcements');
      }

      const batch = writeBatch(db);

      // Delete announcement
      const announcementRef = doc(db, 'communityAnnouncements', id);
      batch.delete(announcementRef);

      // Delete all user interactions
      const interactionsQuery = query(
        collection(db, 'userAnnouncementInteractions'),
        where('announcementId', '==', id)
      );
      const interactionsSnapshot = await getDocs(interactionsQuery);
      interactionsSnapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
      });

      await batch.commit();
      console.log('✅ Announcement deleted:', id);
    } catch (error) {
      console.error('❌ Error deleting announcement:', error);
      throw error;
    }
  }

  async toggleAnnouncementStatus(id: string, isActive: boolean): Promise<void> {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('Must be authenticated');
      }

      if (!this.isAdminUser(currentUser.uid, currentUser.email || undefined)) {
        throw new Error('Unauthorized');
      }

      const announcementRef = doc(db, 'communityAnnouncements', id);
      await updateDoc(announcementRef, {
        isActive,
        updatedAt: serverTimestamp()
      });

      console.log(`✅ Announcement ${isActive ? 'activated' : 'deactivated'}:`, id);
    } catch (error) {
      console.error('❌ Error toggling announcement status:', error);
      throw error;
    }
  }

  async getAllAnnouncements(): Promise<CommunityAnnouncement[]> {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser || !this.isAdminUser(currentUser.uid, currentUser.email || undefined)) {
        throw new Error('Unauthorized: Admin only');
      }

      const announcementsQuery = query(
        collection(db, 'communityAnnouncements'),
        orderBy('createdAt', 'desc')
      );

      const snapshot = await getDocs(announcementsQuery);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as CommunityAnnouncement));
    } catch (error) {
      console.error('❌ Error getting all announcements:', error);
      throw error;
    }
  }

  subscribeToAllAnnouncements(
    callback: (announcements: CommunityAnnouncement[]) => void
  ): () => void {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser || !this.isAdminUser(currentUser.uid, currentUser.email || undefined)) {
        console.error('❌ Unauthorized: Admin only');
        callback([]);
        return () => {};
      }

      const announcementsQuery = query(
        collection(db, 'communityAnnouncements'),
        orderBy('createdAt', 'desc')
      );

      const unsubscribe = onSnapshot(
        announcementsQuery,
        (snapshot) => {
          const announcements = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          } as CommunityAnnouncement));
          callback(announcements);
        },
        (error) => {
          console.error('❌ All announcements subscription error:', error);
          callback([]);
        }
      );

      // Return proper cleanup function
      return () => {
        try {
          unsubscribe();
        } catch (err) {
          console.error('Error unsubscribing from all announcements:', err);
        }
      };
    } catch (error) {
      console.error('❌ Error subscribing to all announcements:', error);
      callback([]);
      return () => {};
    }
  }

  // ============================================
  // USER OPERATIONS
  // ============================================

  subscribeToActiveAnnouncements(
    callback: (announcements: CommunityAnnouncement[]) => void
  ): () => void {
    try {
      const now = Timestamp.now();
      
      // Simplified query - only filter by isActive, sort client-side
      const announcementsQuery = query(
        collection(db, 'communityAnnouncements'),
        where('isActive', '==', true),
        firestoreLimit(20)
      );

      const unsubscribe = onSnapshot(
        announcementsQuery,
        (snapshot) => {
          const announcements = snapshot.docs
            .map(doc => ({
              id: doc.id,
              ...doc.data()
            } as CommunityAnnouncement))
            .filter(announcement => {
              // Filter out expired announcements
              if (!announcement.expiresAt) return true;
              return announcement.expiresAt.toMillis() > now.toMillis();
            })
            // Sort client-side: pinned first, then by creation date
            .sort((a, b) => {
              if (a.isPinned !== b.isPinned) {
                return a.isPinned ? -1 : 1;
              }
              const aTime = a.createdAt?.toMillis() || 0;
              const bTime = b.createdAt?.toMillis() || 0;
              return bTime - aTime;
            })
            .slice(0, 10); // Limit to 10 announcements

          callback(announcements);
        },
        (error) => {
          console.error('❌ Announcement subscription error:', error);
          callback([]);
        }
      );

      // Return proper cleanup function
      return () => {
        try {
          unsubscribe();
        } catch (err) {
          console.error('Error unsubscribing from announcements:', err);
        }
      };
    } catch (error) {
      console.error('❌ Error subscribing to announcements:', error);
      callback([]);
      return () => {};
    }
  }

  async trackView(announcementId: string, userId: string): Promise<void> {
    try {
      if (!userId) return;

      const interactionId = `${userId}_${announcementId}`;
      const interactionRef = doc(db, 'userAnnouncementInteractions', interactionId);
      const interactionSnap = await getDoc(interactionRef);

      if (interactionSnap.exists() && interactionSnap.data().viewed) {
        // Already viewed, don't increment again
        return;
      }

      const batch = writeBatch(db);

      // Create or update interaction
      batch.set(interactionRef, {
        userId,
        announcementId,
        viewed: true,
        viewedAt: serverTimestamp(),
        clicked: interactionSnap.exists() ? interactionSnap.data().clicked : false,
        dismissed: interactionSnap.exists() ? interactionSnap.data().dismissed : false
      }, { merge: true });

      // Increment view count
      const announcementRef = doc(db, 'communityAnnouncements', announcementId);
      batch.update(announcementRef, {
        'stats.views': increment(1)
      });

      await batch.commit();
    } catch (error: any) {
      // Silently handle permission errors (not critical)
      if (error?.code !== 'permission-denied') {
        console.error('❌ Error tracking view:', error);
      }
    }
  }

  async trackClick(announcementId: string, userId: string): Promise<void> {
    try {
      if (!userId) return;

      const interactionId = `${userId}_${announcementId}`;
      const interactionRef = doc(db, 'userAnnouncementInteractions', interactionId);
      const interactionSnap = await getDoc(interactionRef);

      if (interactionSnap.exists() && interactionSnap.data().clicked) {
        // Already clicked, don't increment again
        return;
      }

      const batch = writeBatch(db);

      // Update interaction
      batch.set(interactionRef, {
        userId,
        announcementId,
        viewed: true,
        viewedAt: interactionSnap.exists() ? interactionSnap.data().viewedAt : serverTimestamp(),
        clicked: true,
        clickedAt: serverTimestamp(),
        dismissed: interactionSnap.exists() ? interactionSnap.data().dismissed : false
      }, { merge: true });

      // Increment click count
      const announcementRef = doc(db, 'communityAnnouncements', announcementId);
      batch.update(announcementRef, {
        'stats.clicks': increment(1)
      });

      await batch.commit();
    } catch (error) {
      console.error('❌ Error tracking click:', error);
    }
  }

  async dismissAnnouncement(announcementId: string, userId: string): Promise<void> {
    try {
      if (!userId) return;

      const interactionId = `${userId}_${announcementId}`;
      const interactionRef = doc(db, 'userAnnouncementInteractions', interactionId);
      const interactionSnap = await getDoc(interactionRef);

      if (interactionSnap.exists() && interactionSnap.data().dismissed) {
        // Already dismissed
        return;
      }

      const batch = writeBatch(db);

      // Update interaction - only include fields that have values
      const existingData = interactionSnap.exists() ? interactionSnap.data() : null;
      const interactionData: any = {
        userId,
        announcementId,
        viewed: true,
        viewedAt: existingData?.viewedAt || serverTimestamp(),
        clicked: existingData?.clicked || false,
        dismissed: true,
        dismissedAt: serverTimestamp()
      };
      
      // Only include clickedAt if it exists (not null/undefined)
      if (existingData?.clickedAt) {
        interactionData.clickedAt = existingData.clickedAt;
      }

      batch.set(interactionRef, interactionData, { merge: true });

      // Increment dismissed count
      const announcementRef = doc(db, 'communityAnnouncements', announcementId);
      batch.update(announcementRef, {
        'stats.dismissed': increment(1)
      });

      await batch.commit();
    } catch (error) {
      console.error('❌ Error dismissing announcement:', error);
    }
  }

  async getUserDismissedAnnouncements(userId: string): Promise<string[]> {
    try {
      if (!userId) return [];

      const interactionsQuery = query(
        collection(db, 'userAnnouncementInteractions'),
        where('userId', '==', userId),
        where('dismissed', '==', true)
      );

      const snapshot = await getDocs(interactionsQuery);
      return snapshot.docs.map(doc => doc.data().announcementId);
    } catch (error) {
      console.error('❌ Error getting dismissed announcements:', error);
      return [];
    }
  }

  // ============================================
  // ROUTING & NAVIGATION - Internal Only
  // ============================================

  /**
   * Handle announcement action button click
   * Navigates internally using destination keys
   * NO external URLs or deep links
   */
  handleAnnouncementAction(
    announcement: CommunityAnnouncement,
    navigate: NavigateFunction,
    onNavigate?: (destination: string) => void
  ): void {
    console.log('🎯 handleAnnouncementAction called');
    console.log('📦 Announcement:', announcement);
    
    if (!announcement.actionButton) {
      console.error('❌ No action button configured in announcement');
      return;
    }

    console.log('🔍 Action button details:', announcement.actionButton);

    // Use new destination field, fallback to legacy fields for backward compatibility
    const destination = announcement.actionButton.destination || 
                        announcement.actionButton.target || 
                        announcement.actionButton.targetId || '';

    console.log('📍 Raw destination value:', destination);

    if (!destination) {
      console.error('❌ No destination specified in action button');
      console.error('Available fields:', {
        destination: announcement.actionButton.destination,
        target: announcement.actionButton.target,
        targetId: announcement.actionButton.targetId
      });
      return;
    }

    // Tab-based navigation mapping (for MainDuolingoLayout activeTab state)
    const tabMap: Record<string, string> = {
      'ecg-master': 'learn',
      'shop': 'home', // Shop is accessed via home tab
      'community': 'community',
      'profile': 'progress',
      'achievements': 'progress',
      'leaderboard': 'progress',
      'simulator': 'ecg-simulator',
      'algorithm': 'algorithms',
      'daily-tasks': 'daily-tasks',
      'favorites': 'downloads',
      'downloads': 'downloads',
      'settings': 'progress',
    };

    // If onNavigate callback is provided, use tab-based navigation
    if (onNavigate && tabMap[destination]) {
      console.log(`✅ Tab-based navigation: ${destination} → ${tabMap[destination]}`);
      console.log('🚀 Calling onNavigate()...');
      onNavigate(tabMap[destination]);
      console.log('✅ onNavigate called successfully');
      return;
    }

    // Fallback to React Router navigation (for routes outside MainDuolingoLayout)
    const routeMap: Record<string, string> = {
      'ecg-master': '/ecg-master-hub',
      'shop': '/shop',
      'community': '/community',
      'profile': '/profile',
      'achievements': '/achievements',
      'leaderboard': '/leaderboard',
      'simulator': '/ecg-simulator',
      'algorithm': '/algorithm',
      'daily-tasks': '/daily-tasks',
      'favorites': '/favorites',
      'downloads': '/downloads',
      'settings': '/settings',
    };

    // Navigate to mapped destination
    const route = routeMap[destination];
    
    if (route) {
      console.log('✅ Route-based navigation:', destination, '→', route);
      console.log('🚀 Calling navigate()...');
      try {
        navigate(route);
        console.log('✅ Navigate called successfully');
      } catch (error) {
        console.error('❌ Navigation error:', error);
      }
    } else {
      console.warn('⚠️ Unknown destination:', destination);
      console.warn('Available destinations:', Object.keys(tabMap));
      // Fallback to home
      console.log('🏠 Falling back to home route');
      if (onNavigate) {
        onNavigate('home');
      } else {
        navigate('/');
      }
    }
  }

  // Manually resend notification for an announcement (admin only)
  async resendNotification(announcementId: string): Promise<void> {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser || !this.isAdminUser(currentUser.uid, currentUser.email || undefined)) {
        throw new Error('Unauthorized: Admin only');
      }

      // Check if Cloud Functions are available
      try {
        // Import Cloud Functions
        const { getFunctions, httpsCallable } = await import('firebase/functions');
        const functions = getFunctions();
        const resendFunction = httpsCallable(functions, 'resendAnnouncementNotification');

        await resendFunction({ announcementId });
        console.log('✅ Notification resent:', announcementId);
      } catch (funcError: any) {
        // Cloud Function not deployed - this is expected
        if (funcError?.code === 'functions/not-found') {
          console.warn('⚠️ Cloud Function "resendAnnouncementNotification" not deployed. Notifications are sent automatically on announcement creation.');
          throw new Error('Push notifications require Cloud Functions deployment. Announcements are already visible to users.');
        }
        throw funcError;
      }
    } catch (error) {
      console.error('❌ Error resending notification:', error);
      throw error;
    }
  }

  // ============================================
  // ANALYTICS
  // ============================================

  async getAnnouncementAnalytics(announcementId: string): Promise<CommunityAnnouncement | null> {
    try {
      const announcementRef = doc(db, 'communityAnnouncements', announcementId);
      const announcementSnap = await getDoc(announcementRef);

      if (!announcementSnap.exists()) {
        return null;
      }

      return {
        id: announcementSnap.id,
        ...announcementSnap.data()
      } as CommunityAnnouncement;
    } catch (error) {
      console.error('❌ Error getting announcement analytics:', error);
      return null;
    }
  }
}

export const announcementService = new AnnouncementService();
export default announcementService;
