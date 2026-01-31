import { 
  doc, getDoc, setDoc, updateDoc, collection, query, where, 
  getDocs, orderBy, limit, addDoc, deleteDoc, writeBatch,
  onSnapshot, serverTimestamp, increment 
} from 'firebase/firestore';
import { 
  ref, uploadBytes, getDownloadURL, deleteObject 
} from 'firebase/storage';
import { db, storage } from '../firebase';
import type { User, FeedPost, ApiResponse, GameStateUser } from '../types';
// import types from '../types/community'; // Removed: file missing

export class UserService {
    /**
     * Atomically update user's pulsepoints in Firestore
     */
    static async updateUserPulsepoints(userId: string, incrementValue: number): Promise<void> {
      try {
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, {
          pulsepoints: increment(incrementValue),
          updatedAt: serverTimestamp()
        });
      } catch (error) {
        console.error('Error updating user pulsepoints:', error);
        throw error;
      }
    }

  /**
   * Grant reviewer-level currencies to the epulsepoints@gmail.com account
   * This method provides unlimited access for Play Console review process
   */
  static async grantReviewerCurrencies(userId: string): Promise<void> {
    try {
      console.log('🏆 Granting reviewer currencies to user:', userId);
      
      const reviewerCurrencies = {
        hearts: 999,
        gems: 99999,
        pulsepoints: 99999,
        xp: 999999,
        streak: 999,
        consultationCredits: 999,
        ecgCredits: 999,
        paidAnalysisCount: 999,
        freeAnalysisCount: 999,
        totalPoints: 999999,
        currentStreak: 999,
        longestStreak: 999,
        modulesCompleted: 999,
        lessonsPerfected: 999,
        isReviewer: true,
        hasUnlimitedAccess: true,
        premiumFeatures: {
          unlimitedHearts: true,
          unlimitedPulsepoints: true,
          premiumContent: true,
          ecgAnalysis: true
        },
        updatedAt: serverTimestamp()
      };

      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, reviewerCurrencies);

      console.log('✅ Reviewer currencies granted successfully');
    } catch (error) {
      console.error('❌ Error granting reviewer currencies:', error);
      throw error;
    }
  }

  /**
   * Grant unlimited hearts to user (primarily for reviewer account)
   */
  static async grantUnlimitedHearts(userId: string): Promise<void> {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        hearts: 999,
        premiumFeatures: {
          unlimitedHearts: true
        },
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error granting unlimited hearts:', error);
      throw error;
    }
  }

  /**
   * Grant unlimited gems to user (primarily for reviewer account)
   */
  static async grantUnlimitedGems(userId: string): Promise<void> {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        gems: 99999,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error granting unlimited gems:', error);
      throw error;
    }
  }
  // User Profile Management
  static async getUserProfile(userId: string): Promise<User | null> {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        return { id: userDoc.id, ...userDoc.data() } as User;
      }
      return null;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  }

  static async updateUserProfile(userId: string, updates: Partial<User>): Promise<void> {
    try {
      await updateDoc(doc(db, 'users', userId), {
        ...updates,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }

  static async createUserProfile(userId: string, userData: Omit<User, 'id'>): Promise<void> {
    try {
      await setDoc(doc(db, 'users', userId), {
        ...userData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error creating user profile:', error);
      throw error;
    }
  }

  // Avatar Management
  static async uploadAvatar(userId: string, file: File): Promise<string> {
    try {
      // Use already imported 'storage' object
      // Create unique filename
      const filename = `avatars/${userId}/${Date.now()}-${file.name}`;
      const avatarRef = ref(storage, filename);
      
      // Upload file
      const snapshot = await uploadBytes(avatarRef, file);
      
      // Get download URL
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      // Update user profile with new avatar URL
      await this.updateUserProfile(userId, { avatar: downloadURL });
      
      return downloadURL;
    } catch (error) {
      console.error('Error uploading avatar:', error);
      throw error;
    }
  }

  static async deleteAvatar(userId: string, avatarUrl: string): Promise<void> {
    try {
      // Use already imported 'storage' object
      // Extract file path from URL
      const fileRef = ref(storage, avatarUrl);
      await deleteObject(fileRef);
      
      // Update user profile to remove avatar
      await this.updateUserProfile(userId, { avatar: '' });
    } catch (error) {
      console.error('Error deleting avatar:', error);
      throw error;
    }
  }

  // ECG Image Management
  static async uploadECGImage(userId: string, file: File): Promise<string> {
    try {
      if (!storage) {
        throw new Error('Firebase Storage is not initialized');
      }
      
      // Validate file
      if (!file || !file.type.startsWith('image/')) {
        throw new Error('Please select a valid image file');
      }
      
      // Limit file size to 5MB
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('Image size must be less than 5MB');
      }
      
      const filename = `ecg-uploads/${userId}/${Date.now()}-${file.name}`;
      const imageRef = ref(storage, filename);
      
      console.log('📤 Uploading image:', filename);
      
      const snapshot = await uploadBytes(imageRef, file, {
        customMetadata: {
          uploadedBy: userId,
          uploadedAt: new Date().toISOString()
        }
      });
      
      const downloadURL = await getDownloadURL(snapshot.ref);
      console.log('✅ Image uploaded successfully:', downloadURL);
      
      return downloadURL;
    } catch (error) {
      console.error('❌ Error uploading ECG image:', error);
      throw new Error(`Upload failed: ${error.message}`);
    }
  }

  // User Statistics
  static async updateUserStats(userId: string, statType: string, incrementValue: number = 1): Promise<void> {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        [`stats.${statType}`]: increment(incrementValue),
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating user stats:', error);
      throw error;
    }
  }

  // ❌ ARCHIVED: userActivity tracking moved to Cloudflare
  // Community features including activity tracking now use Cloudflare Workers
  // See: FIRESTORE_ARCHIVAL_COMPLETE.md for details
  static async addUserActivity(userId: string, activity: {
    type: string;
    description: string;
    metadata?: any;
  }): Promise<void> {
    // ARCHIVED: User activity tracking disabled
    // Community features moved to Cloudflare (see COMMUNITY_MIGRATION_COMPLETE.md)
    console.warn('⚠️ addUserActivity archived - community moved to Cloudflare');
    return;
  }

  // User Search and Discovery
  static async searchUsers(searchTerm: string): Promise<User[]> {
    try {
      const usersQuery = query(
        collection(db, 'users'),
        where('displayName', '>=', searchTerm),
        where('displayName', '<=', searchTerm + '\uf8ff'),
        limit(20)
      );
      
      const snapshot = await getDocs(usersQuery);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
    } catch (error) {
      console.error('Error searching users:', error);
      throw error;
    }
  }

  static async getUsersBySpecialty(specialty: string): Promise<User[]> {
    try {
      const usersQuery = query(
        collection(db, 'users'),
        where('specialty', '==', specialty),
        orderBy('xp', 'desc'),
        limit(20)
      );
      
      const snapshot = await getDocs(usersQuery);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
    } catch (error) {
      console.error('Error fetching users by specialty:', error);
      throw error;
    }
  }

  // Achievements Management
  static async unlockAchievement(userId: string, achievementId: string): Promise<void> {
    try {
      const achievementRef = doc(db, 'users', userId, 'achievements', achievementId);
      await setDoc(achievementRef, {
        achievementId,
        unlockedAt: serverTimestamp(),
        userId
      });

      // Update user's achievement count
      await this.updateUserStats(userId, 'achievementsUnlocked');
      
      // ❌ ARCHIVED: Activity tracking disabled (moved to Cloudflare)
      // await this.addUserActivity(userId, {
      //   type: 'achievement',
      //   description: `Unlocked achievement: ${achievementId}`,
      //   metadata: { achievementId }
      // });
    } catch (error) {
      console.error('Error unlocking achievement:', error);
      throw error;
    }
  }

  static async getUserAchievements(userId: string): Promise<any[]> {
    try {
      const achievementsQuery = query(
        collection(db, 'users', userId, 'achievements'),
        orderBy('unlockedAt', 'desc')
      );
      
      const snapshot = await getDocs(achievementsQuery);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Error fetching user achievements:', error);
      throw error;
    }
  }

  // Following System
  static async followUser(followerId: string, followingId: string): Promise<void> {
    try {
      const batch = writeBatch(db);
      
      // Add to follower's following list
      batch.set(doc(db, 'users', followerId, 'following', followingId), {
        userId: followingId,
        followedAt: serverTimestamp()
      });
      
      // Add to following's followers list
      batch.set(doc(db, 'users', followingId, 'followers', followerId), {
        userId: followerId,
        followedAt: serverTimestamp()
      });
      
      await batch.commit();
      
      // Update follower counts
      await this.updateUserStats(followerId, 'following');
      await this.updateUserStats(followingId, 'followers');
    } catch (error) {
      console.error('Error following user:', error);
      throw error;
    }
  }

  static async unfollowUser(followerId: string, followingId: string): Promise<void> {
    try {
      const batch = writeBatch(db);
      
      // Remove from follower's following list
      batch.delete(doc(db, 'users', followerId, 'following', followingId));
      
      // Remove from following's followers list
      batch.delete(doc(db, 'users', followingId, 'followers', followerId));
      
      await batch.commit();
      
      // Update follower counts
      await this.updateUserStats(followerId, 'following', -1);
      await this.updateUserStats(followingId, 'followers', -1);
    } catch (error) {
      console.error('Error unfollowing user:', error);
      throw error;
    }
  }

  static async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    try {
      const followDoc = await getDoc(doc(db, 'users', followerId, 'following', followingId));
      return followDoc.exists();
    } catch (error) {
      console.error('Error checking follow status:', error);
      return false;
    }
  }

  // Real-time User Status
  static subscribeToUserProfile(userId: string, callback: (user: User | null) => void): () => void {
    const unsubscribe = onSnapshot(
      doc(db, 'users', userId),
      (doc) => {
        if (doc.exists()) {
          callback({ id: doc.id, ...doc.data() } as User);
        } else {
          callback(null);
        }
      },
      (error) => {
        console.error('Error subscribing to user profile:', error);
        callback(null);
      }
    );

    return unsubscribe;
  }

  static async updateUserOnlineStatus(userId: string, isOnline: boolean): Promise<void> {
    try {
      await updateDoc(doc(db, 'users', userId), {
        isOnline,
        lastSeen: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating online status:', error);
      throw error;
    }
  }

  // User Feed Management
  static async getUserPosts(userId: string): Promise<FeedPost[]> {
    try {
      const postsQuery = query(
        collection(db, 'posts'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc'),
        limit(20)
      );
      
      const snapshot = await getDocs(postsQuery);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FeedPost));
    } catch (error) {
      console.error('Error fetching user posts:', error);
      throw error;
    }
  }

  // Privacy Settings
  static async updatePrivacySettings(userId: string, settings: {
    showEmail?: boolean;
    showPhone?: boolean;
    showStats?: boolean;
    allowFollows?: boolean;
    showActivity?: boolean;
  }): Promise<void> {
    try {
      await updateDoc(doc(db, 'users', userId), {
        privacySettings: settings,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating privacy settings:', error);
      throw error;
    }
  }
}

export default UserService;