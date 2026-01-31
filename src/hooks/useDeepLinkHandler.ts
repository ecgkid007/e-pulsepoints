/**
 * useDeepLinkHandler
 * React hook for handling deep links with one-time consumption
 * Prevents duplicate navigation on app restart or state changes
 */

import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { PushNotifications } from '@capacitor/push-notifications';
import { DynamicLinksService } from '@/services/dynamicLinksService';
import { routeDeepLink } from '@/utils/deepLinkRouter';
import { toast } from '@/components/ui/use-toast';

const DEEP_LINK_STORAGE_KEY = 'ecgkid_consumed_deep_links';
const DEEP_LINK_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes

interface ConsumedLink {
  url: string;
  timestamp: number;
}

/**
 * Deep Link Manager
 * Ensures each deep link is consumed only once
 */
class DeepLinkManager {
  private consumedLinks: ConsumedLink[] = [];

  constructor() {
    this.loadConsumedLinks();
    this.cleanupExpiredLinks();
  }

  /**
   * Load consumed links from localStorage
   */
  private loadConsumedLinks() {
    try {
      const stored = localStorage.getItem(DEEP_LINK_STORAGE_KEY);
      if (stored) {
        this.consumedLinks = JSON.parse(stored);
      }
    } catch (error) {
      console.error('❌ Failed to load consumed links:', error);
      this.consumedLinks = [];
    }
  }

  /**
   * Save consumed links to localStorage
   */
  private saveConsumedLinks() {
    try {
      localStorage.setItem(DEEP_LINK_STORAGE_KEY, JSON.stringify(this.consumedLinks));
    } catch (error) {
      console.error('❌ Failed to save consumed links:', error);
    }
  }

  /**
   * Remove expired links (older than 5 minutes)
   */
  private cleanupExpiredLinks() {
    const now = Date.now();
    this.consumedLinks = this.consumedLinks.filter(
      link => now - link.timestamp < DEEP_LINK_EXPIRY_MS
    );
    this.saveConsumedLinks();
  }

  /**
   * Check if link has been consumed
   */
  isConsumed(url: string): boolean {
    this.cleanupExpiredLinks();
    return this.consumedLinks.some(link => link.url === url);
  }

  /**
   * Mark link as consumed
   */
  markConsumed(url: string) {
    if (!this.isConsumed(url)) {
      this.consumedLinks.push({
        url,
        timestamp: Date.now()
      });
      this.saveConsumedLinks();
      console.log('✅ Deep link marked as consumed:', url);
    }
  }

  /**
   * Clear all consumed links (for testing)
   */
  clearAll() {
    this.consumedLinks = [];
    localStorage.removeItem(DEEP_LINK_STORAGE_KEY);
    console.log('🗑️ All consumed deep links cleared');
  }
}

// Singleton instance
const deepLinkManager = new DeepLinkManager();

/**
 * Hook for handling deep links
 * Automatically handles:
 * - Initial launch URL (deferred deep linking)
 * - appUrlOpen events (shared links)
 * - Push notification clicks
 * - One-time consumption
 */
export function useDeepLinkHandler() {
  const navigate = useNavigate();
  const initialLinkHandled = useRef(false);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    let appUrlListener: any;
    let notificationListener: any;

    const handleDeepLink = (url: string, source: 'initial' | 'url_open' | 'notification') => {
      console.log(`🔗 Deep link received from ${source}:`, url);

      // Check if already consumed
      if (deepLinkManager.isConsumed(url)) {
        console.log('⏭️ Deep link already consumed, skipping:', url);
        return;
      }

      // Route the deep link
      const success = routeDeepLink(navigate, url, {
        replace: true,
        onNavigate: (path) => {
          console.log('✅ Navigated to:', path);
          
          // Show toast based on source
          if (source === 'initial') {
            toast({
              title: 'Welcome back!',
              description: 'Opening your content...',
              duration: 2000
            });
          } else if (source === 'notification') {
            toast({
              title: 'Notification opened',
              duration: 2000
            });
          }
        }
      });

      if (success) {
        // Mark as consumed
        deepLinkManager.markConsumed(url);
      } else {
        console.warn('⚠️ Failed to route deep link');
        toast({
          title: 'Invalid link',
          description: 'Could not open the requested content',
          variant: 'destructive',
          duration: 3000
        });
      }
    };

    const setupDeepLinkHandlers = async () => {
      console.log('🔗 Setting up deep link handlers...');

      // 1. Handle initial launch URL (deferred deep linking)
      // This is CRITICAL for Play Store → Install → Launch flow
      if (!initialLinkHandled.current) {
        try {
          const initialUrl = await DynamicLinksService.getInitialDeepLink();
          
          if (initialUrl) {
            console.log('🚀 Initial launch URL detected:', initialUrl);
            
            // Small delay to ensure app is fully ready
            setTimeout(() => {
              handleDeepLink(initialUrl, 'initial');
            }, 500);
          } else {
            console.log('ℹ️ No initial launch URL');
          }
        } catch (error) {
          console.error('❌ Error getting initial deep link:', error);
        }
        
        initialLinkHandled.current = true;
      }

      // 2. Handle URL open events (when app is already installed)
      appUrlListener = await App.addListener('appUrlOpen', (data: any) => {
        console.log('📱 App URL open event:', data);
        
        if (data.url) {
          // Small delay to ensure navigation is ready
          setTimeout(() => {
            handleDeepLink(data.url, 'url_open');
          }, 300);
        }
      });

      // 3. Handle push notification taps
      notificationListener = await PushNotifications.addListener(
        'pushNotificationActionPerformed',
        (action: any) => {
          console.log('🔔 Push notification tapped:', action);
          
          const data = action.notification?.data;
          if (!data) return;
          
          const actionUrl = data.actionUrl || data.click_action;
          if (actionUrl) {
            console.log('📱 Notification action URL:', actionUrl);
            
            // Small delay to ensure app is ready
            setTimeout(() => {
              handleDeepLink(actionUrl, 'notification');
            }, 500);
          }
        }
      );

      console.log('✅ Deep link handlers set up successfully');
    };

    setupDeepLinkHandlers();

    // Cleanup
    return () => {
      if (appUrlListener) {
        appUrlListener.remove();
      }
      if (notificationListener) {
        notificationListener.remove();
      }
    };
  }, [navigate]);

  return {
    clearConsumedLinks: () => deepLinkManager.clearAll()
  };
}

/**
 * Example Usage:
 * 
 * ```tsx
 * // In App.tsx
 * function App() {
 *   const { clearConsumedLinks } = useDeepLinkHandler();
 *   
 *   // For testing: clear consumed links
 *   useEffect(() => {
 *     if (process.env.NODE_ENV === 'development') {
 *       clearConsumedLinks();
 *     }
 *   }, []);
 *   
 *   return <Routes>...</Routes>;
 * }
 * ```
 */
