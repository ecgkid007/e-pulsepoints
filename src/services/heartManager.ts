/**
 * HeartManager - Centralized Heart State Management
 * 
 * Singleton pattern for managing hearts across the entire app.
 * Ensures ONE source of truth and prevents:
 * - Duplicate heart checks
 * - UI desync issues
 * - Memory leaks from multiple listeners
 * 
 * Usage:
 * import { heartManager } from '@/services/heartManager';
 * 
 * // Subscribe to events
 * heartManager.on('heartsUpdated', (count) => { ... });
 * heartManager.on('heartsZero', () => { ... });
 * heartManager.on('heartsRegenerated', () => { ... });
 */

import { doc, setDoc, getDoc, onSnapshot, Unsubscribe } from 'firebase/firestore';
import { db, auth } from '@/firebase';

export interface HeartState {
  count: number;
  lastRegenDate: string | null; // ISO date for midnight check
  maxHearts: number;
}

type HeartEventListener = (count: number) => void;
type HeartZeroListener = () => void;
type HeartRegenListener = () => void;

class HeartManager {
  private static instance: HeartManager;
  private heartState: HeartState = {
    count: 5,
    lastRegenDate: null,
    maxHearts: 5,
  };
  private isInitialized = false;
  private firestoreUnsubscribe: Unsubscribe | null = null;
  private midnightCheckInterval: ReturnType<typeof setInterval> | null = null;
  private currentUserId: string | null = null;
  private currentIsGuest: boolean = false;
  
  // Event listeners
  private listeners: {
    heartsUpdated: HeartEventListener[];
    heartsZero: HeartZeroListener[];
    heartsRegenerated: HeartRegenListener[];
  } = {
    heartsUpdated: [],
    heartsZero: [],
    heartsRegenerated: [],
  };

  private constructor() {
    // Private constructor for singleton
  }

  /**
   * Get singleton instance
   */
  static getInstance(): HeartManager {
    if (!HeartManager.instance) {
      HeartManager.instance = new HeartManager();
    }
    return HeartManager.instance;
  }

  /**
   * Subscribe to events
   */
  on(event: 'heartsUpdated', listener: HeartEventListener): void;
  on(event: 'heartsZero', listener: HeartZeroListener): void;
  on(event: 'heartsRegenerated', listener: HeartRegenListener): void;
  on(event: string, listener: any): void {
    if (this.listeners[event as keyof typeof this.listeners]) {
      this.listeners[event as keyof typeof this.listeners].push(listener);
    }
  }

  /**
   * Unsubscribe from events
   */
  off(event: 'heartsUpdated', listener: HeartEventListener): void;
  off(event: 'heartsZero', listener: HeartZeroListener): void;
  off(event: 'heartsRegenerated', listener: HeartRegenListener): void;
  off(event: string, listener: any): void {
    if (this.listeners[event as keyof typeof this.listeners]) {
      const arr = this.listeners[event as keyof typeof this.listeners];
      const index = arr.indexOf(listener);
      if (index > -1) {
        arr.splice(index, 1);
      }
    }
  }

  /**
   * Emit events
   */
  private emit(event: 'heartsUpdated', count: number): void;
  private emit(event: 'heartsZero'): void;
  private emit(event: 'heartsRegenerated'): void;
  private emit(event: string, ...args: any[]): void {
    if (this.listeners[event as keyof typeof this.listeners]) {
      this.listeners[event as keyof typeof this.listeners].forEach((listener: any) => {
        listener(...args);
      });
    }
  }

  /**
   * Get current heart count (read-only)
   */
  getHearts(): number {
    return this.heartState.count;
  }

  /**
   * Get max hearts (read-only)
   */
  getMaxHearts(): number {
    return this.heartState.maxHearts;
  }

  /**
   * Check if hearts are at max
   */
  isAtMax(): boolean {
    return this.heartState.count >= this.heartState.maxHearts;
  }

  /**
   * Reset HeartManager state (call on logout)
   */
  reset(): void {
    console.log('🔄 Resetting HeartManager state...');
    
    // Stop midnight check interval
    this.stopMidnightCheck();
    
    // Clean up Firebase listener
    if (this.firestoreUnsubscribe) {
      this.firestoreUnsubscribe();
      this.firestoreUnsubscribe = null;
    }
    
    this.heartState = {
      count: 5,
      maxHearts: 5,
      lastRegenDate: null,
    };
    this.isInitialized = false;
    this.currentUserId = null;
    this.currentIsGuest = false;
    console.log('✅ HeartManager reset complete');
  }

  /**
   * Get initialization status
   */
  isReady(): boolean {
    return this.isInitialized;
  }

  /**
   * Initialize hearts from Firebase or localStorage (call once at app launch)
   * Force re-initialization if userId changes (login/logout)
   */
  async initializeHearts(userId: string, isGuest: boolean, forceReinit = false): Promise<void> {
    if (this.isInitialized && !forceReinit) {
      console.log('⚠️ HeartManager already initialized, skipping', { 
        currentHearts: this.heartState.count,
        userId: userId.substring(0, 8) + '...',
        isGuest 
      });
      return;
    }

    console.log('🔄 Initializing HeartManager...', { 
      userId: userId.substring(0, 8) + '...', 
      isGuest,
      forceReinit 
    });

    try {
      if (isGuest) {
        // Guest users: Load from localStorage
        const savedHearts = localStorage.getItem('ecg-guest-hearts');
        const savedRegenDate = localStorage.getItem('ecg-last-heart-reset');
        
        const parsedHearts = savedHearts ? parseInt(savedHearts, 10) : 5;
        this.heartState.count = Math.min(5, Math.max(0, parsedHearts));
        this.heartState.lastRegenDate = savedRegenDate;
        
        console.log('✅ Guest hearts initialized:', {
          hearts: this.heartState.count,
          source: savedHearts ? 'localStorage' : 'default',
          lastRegen: this.heartState.lastRegenDate
        });
      } else {
        // Authenticated users: Load from Firebase
        const userRef = doc(db, 'users', userId);
        console.log('📥 Fetching hearts from Firebase...', { 
          userId: userId.substring(0, 8) + '...' 
        });
        
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const data = userSnap.data();
          const firebaseHearts = data.hearts ?? 5;
          this.heartState.count = Math.min(5, Math.max(0, firebaseHearts));
          this.heartState.lastRegenDate = data.lastHeartReset || null;
          
          console.log('✅ Firebase hearts initialized:', {
            hearts: this.heartState.count,
            rawValue: data.hearts,
            lastReset: data.lastHeartReset,
            userId: userId.substring(0, 8) + '...'
          });
        } else {
          console.log('⚠️ User document not found, creating with 5 hearts');
          this.heartState.count = 5;
          
          // Create user document with default hearts
          await setDoc(userRef, {
            hearts: 5,
            lastHeartReset: null,
            createdAt: new Date().toISOString(),
            lastUpdated: new Date().toISOString()
          }, { merge: true });
          
          console.log('✅ Created user document with default hearts');
        }

        // Setup real-time Firebase listener for authenticated users
        console.log('🔄 Setting up real-time Firebase listener for hearts...');
        
        // Clean up old listener if exists
        if (this.firestoreUnsubscribe) {
          this.firestoreUnsubscribe();
          this.firestoreUnsubscribe = null;
        }

        this.firestoreUnsubscribe = onSnapshot(userRef, (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data();
            const newHeartCount = Math.min(5, Math.max(0, data.hearts ?? 5));
            
            // Only update if value actually changed
            if (newHeartCount !== this.heartState.count) {
              const before = this.heartState.count;
              this.heartState.count = newHeartCount;
              
              console.log('🔥 Real-time Firebase sync: Hearts updated', {
                before,
                after: newHeartCount,
                source: 'Firestore listener',
                timestamp: new Date().toISOString()
              });
              
              this.emit('heartsUpdated', this.heartState.count);
              
              if (this.heartState.count === 0) {
                this.emit('heartsZero');
              }
            }
          }
        }, (error) => {
          console.error('❌ Firebase listener error:', error);
        });
        
        console.log('✅ Real-time Firebase listener active');
      }

      this.isInitialized = true;
      this.currentUserId = userId;
      this.currentIsGuest = isGuest;
      this.emit('heartsUpdated', this.heartState.count);
      
      // Start periodic midnight check (every hour)
      this.startMidnightCheck();
      
      console.log('🎯 HeartManager initialization complete:', {
        hearts: this.heartState.count,
        maxHearts: this.heartState.maxHearts,
        isGuest,
        isInitialized: this.isInitialized,
        midnightCheckActive: !!this.midnightCheckInterval
      });
    } catch (error) {
      console.error('❌ Failed to initialize hearts:', error);
      console.error('Stack trace:', error instanceof Error ? error.stack : 'No stack trace');
      
      // Fallback to 5 hearts
      this.heartState.count = 5;
      this.isInitialized = true;
      this.emit('heartsUpdated', this.heartState.count);
      
      console.log('⚠️ Using fallback: 5 hearts');
    }
  }

  /**
   * Check if midnight has passed and regenerate hearts (ONCE per day)
   * This should be called:
   * - Once at app launch
   * - Once on app resume from background
   * 
   * Returns true if hearts were regenerated
   */
  async checkMidnightRegen(userId: string, isGuest: boolean): Promise<boolean> {
    console.log('🔍 Checking midnight regeneration...', {
      currentHearts: this.heartState.count,
      lastRegenDate: this.heartState.lastRegenDate,
    });

    // Get today's date string (e.g., "Fri Jan 10 2026")
    const today = new Date().toDateString();
    const lastRegenDate = this.heartState.lastRegenDate 
      ? new Date(this.heartState.lastRegenDate).toDateString() 
      : null;

    // Already regenerated today → skip
    if (lastRegenDate === today) {
      console.log('✅ Hearts already regenerated today');
      return false;
    }

    // Already at max hearts → skip
    if (this.heartState.count >= this.heartState.maxHearts) {
      console.log('✅ Already at max hearts, no regeneration needed');
      // Update lastRegenDate to prevent future checks today
      this.heartState.lastRegenDate = new Date().toISOString();
      await this.persistLastRegenDate(userId, isGuest);
      return false;
    }

    // New day detected → regenerate all hearts
    console.log('💖 Midnight detected - regenerating all hearts to', this.heartState.maxHearts);
    
    const before = this.heartState.count;
    this.heartState.count = this.heartState.maxHearts;
    this.heartState.lastRegenDate = new Date().toISOString();

    // Persist to storage
    try {
      if (isGuest) {
        localStorage.setItem('ecg-guest-hearts', this.heartState.count.toString());
        localStorage.setItem('ecg-last-heart-reset', today);
      } else {
        const userRef = doc(db, 'users', userId);
        await setDoc(userRef, {
          hearts: this.heartState.count,
          lastHeartReset: this.heartState.lastRegenDate,
          lastUpdated: new Date().toISOString(),
        }, { merge: true });
      }
      
      console.log(`✅ Hearts regenerated: ${before} → ${this.heartState.count}`);
    } catch (error) {
      console.error('❌ Failed to persist regenerated hearts:', error);
    }

    // Emit events for UI updates
    this.emit('heartsUpdated', this.heartState.count);
    this.emit('heartsRegenerated'); // Special event for celebration popup
    
    return true;
  }

  /**
   * Start periodic midnight check (every hour)
   */
  private startMidnightCheck(): void {
    // Clear any existing interval
    this.stopMidnightCheck();
    
    console.log('⏰ Starting periodic midnight check (every 1 hour)');
    
    // Check every hour for midnight transition
    this.midnightCheckInterval = setInterval(async () => {
      if (this.currentUserId && this.isInitialized) {
        console.log('⏰ Periodic midnight check triggered');
        await this.checkMidnightRegen(this.currentUserId, this.currentIsGuest);
      }
    }, 60 * 60 * 1000); // 1 hour in milliseconds
  }

  /**
   * Stop periodic midnight check
   */
  private stopMidnightCheck(): void {
    if (this.midnightCheckInterval) {
      clearInterval(this.midnightCheckInterval);
      this.midnightCheckInterval = null;
      console.log('⏰ Stopped periodic midnight check');
    }
  }

  /**
   * Lose 1 heart (lesson failure, quiz wrong answer)
   */
  async loseHeart(userId: string, isGuest: boolean): Promise<number> {
    // Never go below 0
    if (this.heartState.count === 0) {
      console.log('⚠️ Already at 0 hearts, cannot lose more');
      this.emit('heartsZero');
      return 0;
    }

    const before = this.heartState.count;
    this.heartState.count = Math.max(0, this.heartState.count - 1);
    const after = this.heartState.count;

    console.log(`💔 Heart lost: ${before} → ${after}`, {
      userId: userId.substring(0, 8) + '...',
      isGuest,
      timestamp: new Date().toISOString()
    });

    // Persist to storage with retry logic
    try {
      if (isGuest) {
        localStorage.setItem('ecg-guest-hearts', this.heartState.count.toString());
        console.log('✅ Guest hearts saved to localStorage');
      } else {
        const userRef = doc(db, 'users', userId);
        await setDoc(userRef, {
          hearts: this.heartState.count,
          lastHeartLossTime: new Date().toISOString(),
          lastUpdated: new Date().toISOString(),
        }, { merge: true });
        console.log('✅ Hearts synced to Firebase');
      }
    } catch (error) {
      console.error('❌ Failed to persist heart loss:', error);
      console.error('Will retry on next operation...');
      // Don't throw - keep local state even if Firebase fails
    }

    // Emit events
    this.emit('heartsUpdated', this.heartState.count);
    
    // Emit zero hearts event if depleted
    if (this.heartState.count === 0) {
      console.log('🚨 Zero hearts reached - emitting heartsZero event');
      this.emit('heartsZero');
    }

    return this.heartState.count;
  }

  /**
   * Add hearts (ad reward, purchase, achievement)
   * Returns the new heart count (capped at maxHearts)
   */
  async addHearts(amount: number, userId: string, isGuest: boolean, reason?: string): Promise<number> {
    const before = this.heartState.count;
    this.heartState.count = Math.min(this.heartState.maxHearts, this.heartState.count + amount);
    const after = this.heartState.count;
    const actualAdded = after - before;

    console.log(`❤️ Hearts added: ${before} → ${after} (+${actualAdded}/${amount})`, {
      reason: reason || 'no reason',
      userId: userId.substring(0, 8) + '...',
      isGuest,
      timestamp: new Date().toISOString()
    });

    // Persist to storage
    try {
      if (isGuest) {
        localStorage.setItem('ecg-guest-hearts', this.heartState.count.toString());
        console.log('✅ Guest hearts saved to localStorage');
      } else {
        const userRef = doc(db, 'users', userId);
        await setDoc(userRef, {
          hearts: this.heartState.count,
          lastUpdated: new Date().toISOString(),
        }, { merge: true });
        console.log('✅ Hearts synced to Firebase');
      }
    } catch (error) {
      console.error('❌ Failed to persist heart addition:', error);
      // Don't throw - keep local state even if Firebase fails
    }

    // Emit event ONLY if hearts actually increased
    if (actualAdded > 0) {
      this.emit('heartsUpdated', this.heartState.count);
    } else if (actualAdded === 0) {
      console.log('ℹ️ No hearts added (already at max)');
    }

    return this.heartState.count;
  }

  /**
   * Set hearts to a specific value (for shop purchases, admin actions)
   */
  async setHearts(count: number, userId: string, isGuest: boolean, reason?: string): Promise<number> {
    const before = this.heartState.count;
    this.heartState.count = Math.min(this.heartState.maxHearts, Math.max(0, count));
    const after = this.heartState.count;

    console.log(`💚 Hearts set: ${before} → ${after} - ${reason || 'no reason'}`);

    // Persist to storage
    try {
      if (isGuest) {
        localStorage.setItem('ecg-guest-hearts', this.heartState.count.toString());
      } else {
        const userRef = doc(db, 'users', userId);
        await setDoc(userRef, {
          hearts: this.heartState.count,
          lastUpdated: new Date().toISOString(),
        }, { merge: true });
      }
    } catch (error) {
      console.error('❌ Failed to persist heart set:', error);
    }

    // Emit event if value changed
    if (before !== after) {
      this.emit('heartsUpdated', this.heartState.count);
      
      // Check for zero hearts
      if (this.heartState.count === 0) {
        this.emit('heartsZero');
      }
    }

    return this.heartState.count;
  }

  /**
   * Reset hearts to max (admin function, testing)
   */
  async resetToMax(userId: string, isGuest: boolean): Promise<number> {
    return this.setHearts(this.heartState.maxHearts, userId, isGuest, 'Manual reset to max');
  }

  /**
   * Persist lastRegenDate without changing heart count
   */
  private async persistLastRegenDate(userId: string, isGuest: boolean): Promise<void> {
    try {
      if (isGuest) {
        localStorage.setItem('ecg-last-heart-reset', new Date().toDateString());
      } else {
        const userRef = doc(db, 'users', userId);
        await setDoc(userRef, {
          lastHeartReset: this.heartState.lastRegenDate,
          lastUpdated: new Date().toISOString(),
        }, { merge: true });
      }
    } catch (error) {
      console.error('❌ Failed to persist lastRegenDate:', error);
    }
  }

  /**
   * Reset initialization state (for testing/logout)
   */
  resetInitialization(): void {
    console.log('🔄 HeartManager cleanup starting...');
    
    // Clean up Firebase listener
    if (this.firestoreUnsubscribe) {
      this.firestoreUnsubscribe();
      this.firestoreUnsubscribe = null;
      console.log('✅ Firebase listener unsubscribed');
    }
    
    // Reset state
    this.isInitialized = false;
    this.heartState = {
      count: 5,
      lastRegenDate: null,
      maxHearts: 5,
    };
    
    console.log('✅ HeartManager reset complete');
  }
}

// Export singleton instance
export const heartManager = HeartManager.getInstance();
