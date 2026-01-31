/**
 * Deep Link Router
 * Centralized routing logic for all deep links
 * Handles deferred deep linking, push notifications, and shared links
 */

import { NavigateFunction } from 'react-router-dom';

export interface DeepLinkRoute {
  path: string;
  queryParams: Record<string, string>;
}

/**
 * Parse deep link URL into route and params
 */
export function parseDeepLink(url: string): DeepLinkRoute | null {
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
        params.forEach((value, key) => {
          queryParams[key] = value;
        });
      }
    }
    // Handle HTTPS links: https://links.ecgkid.com/exam?id=123
    else if (url.includes('http')) {
      const urlObj = new URL(url);
      path = urlObj.pathname;
      
      urlObj.searchParams.forEach((value, key) => {
        queryParams[key] = value;
      });
    }
    // Handle relative paths: /exam?id=123
    else {
      const [pathPart, queryPart] = url.split('?');
      path = pathPart;
      
      if (queryPart) {
        const params = new URLSearchParams(queryPart);
        params.forEach((value, key) => {
          queryParams[key] = value;
        });
      }
    }

    console.log('✅ Parsed route:', { path, queryParams });
    
    return { path, queryParams };

  } catch (error) {
    console.error('❌ Failed to parse deep link:', error);
    return null;
  }
}

/**
 * Route deep link to appropriate screen
 * 
 * @param navigate - React Router navigate function
 * @param url - Deep link URL
 * @param options - Routing options
 * @returns true if routed successfully, false otherwise
 */
export function routeDeepLink(
  navigate: NavigateFunction,
  url: string,
  options?: {
    replace?: boolean;
    onNavigate?: (path: string) => void;
  }
): boolean {
  try {
    const route = parseDeepLink(url);
    if (!route) {
      console.warn('⚠️ Could not parse deep link');
      return false;
    }

    const { path, queryParams } = route;
    const replace = options?.replace ?? true; // Default to replace to avoid back button issues

    // Build query string for navigation
    const buildQueryString = (params: Record<string, string>) => {
      if (Object.keys(params).length === 0) return '';
      const searchParams = new URLSearchParams(params);
      return `?${searchParams.toString()}`;
    };

    let navigationPath = '/';

    // Route based on path
    if (path.startsWith('/exam')) {
      const examId = path.split('/exam/')[1]?.split('?')[0] || queryParams.id;
      navigationPath = `/?tab=premium-exam${examId ? `&exam=${examId}` : ''}`;
      Object.keys(queryParams).forEach(key => {
        if (key !== 'id') navigationPath += `&${key}=${queryParams[key]}`;
      });
    }
    else if (path.startsWith('/quiz')) {
      const quizId = path.split('/quiz/')[1]?.split('?')[0] || queryParams.id;
      navigationPath = `/?tab=ecg-simulator${quizId ? `&quiz=${quizId}` : ''}`;
    }
    else if (path.startsWith('/achievement')) {
      const achievementId = path.split('/achievement/')[1]?.split('?')[0] || queryParams.id || queryParams.badge;
      navigationPath = `/?tab=achievements${achievementId ? `&id=${achievementId}` : ''}`;
    }
    else if (path.startsWith('/community')) {
      const postId = queryParams.post || queryParams.postId;
      navigationPath = `/?tab=community${postId ? `&post=${postId}` : ''}`;
    }
    else if (path.startsWith('/algorithm')) {
      const algorithmName = path.split('/algorithm/')[1]?.split('?')[0] || queryParams.name;
      navigationPath = `/?tab=algorithms${algorithmName ? `&algorithm=${algorithmName}` : ''}`;
    }
    else if (path.startsWith('/reel')) {
      const reelId = path.split('/reel/')[1]?.split('?')[0] || queryParams.id;
      navigationPath = `/?tab=reels${reelId ? `&reel=${reelId}` : ''}`;
    }
    else if (path.startsWith('/lesson')) {
      const lessonNumber = path.split('/lesson/')[1]?.split('?')[0] || queryParams.id;
      navigationPath = `/?tab=learn${lessonNumber ? `&lesson=${lessonNumber}` : ''}`;
    }
    else if (path.startsWith('/module')) {
      const moduleId = path.split('/module/')[1]?.split('?')[0] || queryParams.id;
      navigationPath = `/?tab=learn${moduleId ? `&module=${moduleId}` : ''}`;
    }
    else if (path.startsWith('/simulator')) {
      const mode = path.split('/simulator/')[1]?.split('?')[0] || queryParams.mode;
      navigationPath = `/?tab=ecg-simulator${mode ? `&mode=${mode}` : ''}`;
    }
    else if (path.startsWith('/daily-tasks')) {
      navigationPath = '/?tab=daily-tasks';
    }
    else if (path.startsWith('/leaderboard')) {
      navigationPath = '/?tab=leaderboard';
    }
    else if (path.startsWith('/profile')) {
      const userId = path.split('/profile/')[1]?.split('?')[0] || queryParams.id || queryParams.userId;
      navigationPath = `/?tab=community${userId ? `&profile=${userId}` : ''}`;
    }
    else if (path.startsWith('/post')) {
      const postId = path.split('/post/')[1]?.split('?')[0] || queryParams.id;
      navigationPath = `/?tab=community${postId ? `&post=${postId}` : ''}`;
    }
    else if (path.startsWith('/announcement')) {
      const announcementId = path.split('/announcement/')[1]?.split('?')[0] || queryParams.id;
      navigationPath = `/?tab=community${announcementId ? `&announcement=${announcementId}` : ''}`;
    }
    else if (path.startsWith('/product')) {
      const productId = path.split('/product/')[1]?.split('?')[0] || queryParams.id;
      navigationPath = `/?shop=true${productId ? `&product=${productId}` : ''}`;
    }
    else if (path.startsWith('/combo')) {
      const offerId = path.split('/combo/')[1]?.split('?')[0] || queryParams.id;
      navigationPath = `/?shop=true${offerId ? `&combo=${offerId}` : ''}`;
    }
    else if (path.startsWith('/shop')) {
      navigationPath = '/?shop=true';
    }
    else if (path.startsWith('/invite')) {
      const referralCode = path.split('/invite/')[1]?.split('?')[0] || queryParams.code;
      navigationPath = `/?referral=${referralCode}`;
    }
    else if (path === '/download' || path === '/') {
      // Default to home
      navigationPath = '/';
    }
    else {
      console.warn('⚠️ Unknown deep link path:', path);
      return false;
    }

    console.log('🎯 Routing to:', navigationPath);
    
    navigate(navigationPath, { replace });
    
    if (options?.onNavigate) {
      options.onNavigate(navigationPath);
    }

    return true;

  } catch (error) {
    console.error('❌ Error routing deep link:', error);
    return false;
  }
}

/**
 * Example Usage:
 * 
 * ```typescript
 * // In App.tsx
 * import { routeDeepLink } from '@/utils/deepLinkRouter';
 * 
 * const DeepLinkHandler = () => {
 *   const navigate = useNavigate();
 * 
 *   useEffect(() => {
 *     const handleDeepLink = async (url: string) => {
 *       const success = routeDeepLink(navigate, url, {
 *         replace: true,
 *         onNavigate: (path) => {
 *           console.log('Navigated to:', path);
 *           toast({ title: 'Opening content...' });
 *         }
 *       });
 *       
 *       if (!success) {
 *         toast({ title: 'Invalid link', variant: 'destructive' });
 *       }
 *     };
 *     
 *     // Handle initial launch URL (deferred deep link)
 *     DynamicLinksService.getInitialDeepLink().then(url => {
 *       if (url) handleDeepLink(url);
 *     });
 *     
 *     // Handle URL open events
 *     const listener = App.addListener('appUrlOpen', (data) => {
 *       if (data.url) handleDeepLink(data.url);
 *     });
 *     
 *     return () => listener.remove();
 *   }, [navigate]);
 * };
 * ```
 */
