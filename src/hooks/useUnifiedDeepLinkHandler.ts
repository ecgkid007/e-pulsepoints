/**
 * Unified Deep Link Handler
 * Handles ALL deep link entry points with one-time consumption
 * Supports: Initial launch, appUrlOpen, push notifications, shared reels
 */

import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { PushNotifications } from '@capacitor/push-notifications';
import { toast } from '@/components/ui/use-toast';

const CONSUMED_LINKS_KEY = 'ecgkid_consumed_links';
const LINK_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes

interface ConsumedLink {
  url: string;
  timestamp: number;
}

/**
 * Deep Link Manager - Ensures one-time consumption
 */
class DeepLinkManager {
  private consumedLinks: ConsumedLink[] = [];

  constructor() {
    this.load();
    this.cleanup();
  }

  private load() {
    try {
      const stored = localStorage.getItem(CONSUMED_LINKS_KEY);
      if (stored) {
        this.consumedLinks = JSON.parse(stored);
      }
    } catch (error) {
      console.error('❌ Failed to load consumed links:', error);
    }
  }

  private save() {
    try {
      localStorage.setItem(CONSUMED_LINKS_KEY, JSON.stringify(this.consumedLinks));
    } catch (error) {
      console.error('❌ Failed to save consumed links:', error);
    }
  }

  private cleanup() {
    const now = Date.now();
    this.consumedLinks = this.consumedLinks.filter(
      link => now - link.timestamp < LINK_EXPIRY_MS
    );
    this.save();
  }

  isConsumed(url: string): boolean {
    this.cleanup();
    return this.consumedLinks.some(link => link.url === url);
  }

  markConsumed(url: string) {
    if (!this.isConsumed(url)) {
      this.consumedLinks.push({ url, timestamp: Date.now() });
      this.save();
      console.log('✅ Link consumed:', url);
    }
  }

  clearAll() {
    this.consumedLinks = [];
    localStorage.removeItem(CONSUMED_LINKS_KEY);
  }
}

const deepLinkManager = new DeepLinkManager();

/**
 * Parse canonical deep link
 * 
 * Handles:
 * - https://links.ecgkid.com/exam?id=123
 * - ecgkid://app/exam?id=123
 * - /exam?id=123
 */
export function parseCanonicalLink(url: string): { path: string; queryParams: Record<string, string> } | null {
  try {
    console.log('🔍 Parsing deep link:', url);

    let path = '';
    let queryParams: Record<string, string> = {};

    // Handle custom scheme: ecgkid://app/exam?id=123
    if (url.includes('ecgkid://app')) {
      const withoutScheme = url.replace('ecgkid://app', '');
      const [pathPart, queryPart] = withoutScheme.split('?');
      path = pathPart;
      if (queryPart) {
        const params = new URLSearchParams(queryPart);
        params.forEach((value, key) => queryParams[key] = value);
      }
    }
    // Handle HTTPS: https://links.ecgkid.com/exam?id=123
    else if (url.includes('http')) {
      const urlObj = new URL(url);
      path = urlObj.pathname;
      urlObj.searchParams.forEach((value, key) => queryParams[key] = value);
    }
    // Handle relative: /exam?id=123
    else {
      const [pathPart, queryPart] = url.split('?');
      path = pathPart;
      if (queryPart) {
        const params = new URLSearchParams(queryPart);
        params.forEach((value, key) => queryParams[key] = value);
      }
    }

    console.log('✅ Parsed:', { path, queryParams });
    return { path, queryParams };

  } catch (error) {
    console.error('❌ Parse error:', error);
    return null;
  }
}

/**
 * Route deep link to internal screen
 */
export function routeDeepLink(
  navigate: any,
  url: string,
  source: 'initial' | 'url_open' | 'notification'
): boolean {
  const route = parseCanonicalLink(url);
  if (!route) return false;

  const { path, queryParams } = route;
  let navigationPath = '/';

  console.log(`🎯 Routing ${source}:`, path, queryParams);

  // Route based on path
  if (path === '/exam' || path.startsWith('/exam/')) {
    const examId = queryParams.id || path.split('/exam/')[1]?.split('?')[0];
    navigationPath = `/?tab=premium-exam${examId ? `&exam=${examId}` : ''}`;
    if (queryParams.score) navigationPath += `&score=${queryParams.score}`;
    if (queryParams.userId) navigationPath += `&userId=${queryParams.userId}`;
  }
  else if (path === '/achievement' || path.startsWith('/achievement/')) {
    const badge = queryParams.badge || queryParams.id || path.split('/achievement/')[1]?.split('?')[0];
    navigationPath = `/?tab=achievements${badge ? `&badge=${badge}` : ''}`;
  }
  else if (path === '/community' || path.startsWith('/community/')) {
    const postId = queryParams.post || queryParams.id;
    navigationPath = `/?tab=community${postId ? `&post=${postId}` : ''}`;
  }
  else if (path === '/reel' || path.startsWith('/reel/')) {
    // CRITICAL: Reel deep linking with auto-scroll
    const reelId = queryParams.id || path.split('/reel/')[1]?.split('?')[0];
    navigationPath = `/?tab=reels${reelId ? `&reel=${reelId}` : ''}`;
    console.log('🎬 Routing to reel:', reelId || 'feed');
  }
  else if (path === '/daily-tasks') {
    navigationPath = '/?tab=daily-tasks';
  }
  else if (path === '/leaderboard') {
    navigationPath = '/?tab=leaderboard';
  }
  else if (path === '/combo' || path.startsWith('/combo/')) {
    const offerId = queryParams.id || path.split('/combo/')[1]?.split('?')[0];
    navigationPath = `/?shop=true${offerId ? `&combo=${offerId}` : ''}`;
  }
  else if (path === '/invite' || path.startsWith('/invite/')) {
    const code = queryParams.code || path.split('/invite/')[1]?.split('?')[0];
    navigationPath = `/?referral=${code}`;
  }
  else if (path === '/algorithm' || path.startsWith('/algorithm/')) {
    const algoName = queryParams.name || path.split('/algorithm/')[1]?.split('?')[0];
    navigationPath = `/?tab=algorithms${algoName ? `&algorithm=${algoName}` : ''}`;
  }
  else if (path === '/quiz' || path.startsWith('/quiz/')) {
    const quizId = queryParams.id || path.split('/quiz/')[1]?.split('?')[0];
    navigationPath = `/?tab=ecg-simulator${quizId ? `&quiz=${quizId}` : ''}`;
  }
  else if (path === '/lesson' || path.startsWith('/lesson/')) {
    const lessonId = queryParams.id || path.split('/lesson/')[1]?.split('?')[0];
    navigationPath = `/?tab=learn${lessonId ? `&lesson=${lessonId}` : ''}`;
  }
  else {
    console.warn('⚠️ Unknown path:', path);
    return false;
  }

  console.log('✅ Navigating to:', navigationPath);
  navigate(navigationPath, { replace: true });

  // Show toast based on source
  if (source === 'initial') {
    toast({
      title: 'Welcome!',
      description: 'Opening your content...',
      duration: 2000
    });
  }

  return true;
}

/**
 * Unified Deep Link Hook
 * 
 * Handles ALL entry points:
 * - Initial launch URL (deferred deep linking)
 * - appUrlOpen events (shared links)
 * - Push notification clicks
 */
export function useUnifiedDeepLinkHandler() {
  const navigate = useNavigate();
  const initialHandled = useRef(false);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let appUrlListener: any;
    let notificationListener: any;
    let customEventListener: ((event: any) => void) | null = null;

    const handleDeepLink = (url: string, source: 'initial' | 'url_open' | 'notification') => {
      console.log(`🔗 Deep link from ${source}:`, url);

      // Check if already consumed
      if (deepLinkManager.isConsumed(url)) {
        console.log('⏭️ Already consumed, skipping');
        return;
      }

      // Route the link
      const success = routeDeepLink(navigate, url, source);

      if (success) {
        deepLinkManager.markConsumed(url);
      } else {
        toast({
          title: 'Invalid link',
          variant: 'destructive',
          duration: 2000
        });
      }
    };

    const setup = async () => {
      console.log('🔗 Setting up unified deep link handler...');

      // 1. Handle initial launch URL (DEFERRED DEEP LINKING)
      if (!initialHandled.current) {
        try {
          const launchUrl = await App.getLaunchUrl();
          if (launchUrl?.url) {
            console.log('🚀 Launch URL detected:', launchUrl.url);
            setTimeout(() => handleDeepLink(launchUrl.url, 'initial'), 500);
          }
        } catch (error) {
          console.error('❌ Error getting launch URL:', error);
        }
        initialHandled.current = true;
      }

      // 2. Handle appUrlOpen (shared links while app running)
      appUrlListener = await App.addListener('appUrlOpen', (data: any) => {
        console.log('📱 App URL open:', data);
        if (data.url) {
          setTimeout(() => handleDeepLink(data.url, 'url_open'), 300);
        }
      });

      // 3. Handle push notification clicks (Capacitor listener)
      notificationListener = await PushNotifications.addListener(
        'pushNotificationActionPerformed',
        (action: any) => {
          console.log('🔔 Notification tapped (Capacitor):', action);
          const actionUrl = action.notification?.data?.actionUrl || action.notification?.data?.click_action;
          if (actionUrl) {
            setTimeout(() => handleDeepLink(actionUrl, 'notification'), 500);
          }
        }
      );

      // 4. Handle notification deep links from custom event (pushNotificationService)
      // This handles the event dispatched by pushNotificationService.ts
      customEventListener = (event: any) => {
        console.log('🔔 Notification deep link event:', event.detail);
        if (event.detail?.url) {
          setTimeout(() => handleDeepLink(event.detail.url, 'notification'), 200);
        }
      };
      window.addEventListener('notificationDeepLink', customEventListener);

      console.log('✅ Unified deep link handler ready (3 entry points + custom event)');
    };

    setup();

    return () => {
      if (appUrlListener) appUrlListener.remove();
      if (notificationListener) notificationListener.remove();
      if (customEventListener) {
        window.removeEventListener('notificationDeepLink', customEventListener);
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
 *   useUnifiedDeepLinkHandler();
 *   
 *   return <Routes>...</Routes>;
 * }
 * ```
 * 
 * Flow:
 * 1. User clicks: https://ecgkid.page.link/abc123
 * 2. If app NOT installed → Play Store
 * 3. After install → App launches
 * 4. App.getLaunchUrl() returns: https://links.ecgkid.com/exam?id=123
 * 5. parseCanonicalLink() extracts: { path: '/exam', queryParams: { id: '123' } }
 * 6. routeDeepLink() navigates to: /?tab=premium-exam&exam=123
 * 7. Link marked as consumed (won't re-trigger on restart)
 */
