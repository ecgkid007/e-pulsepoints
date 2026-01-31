/**
 * Deep Link Service
 * 
 * Generates shareable deep links for all app content
 * Supports both custom scheme (ecgkid://) and HTTPS App Links (links.ecgkid.com)
 */

export class DeepLinkService {
  private static CUSTOM_SCHEME = 'ecgkid://app';
  private static HTTPS_DOMAIN = 'https://links.ecgkid.com';
  
  /**
   * Generate both custom scheme and HTTPS links
   */
  static generateLink(path: string, params?: Record<string, string>): {
    customScheme: string;
    https: string;
  } {
    const queryString = params 
      ? '?' + new URLSearchParams(params).toString()
      : '';
    
    return {
      customScheme: `${this.CUSTOM_SCHEME}${path}${queryString}`,
      https: `${this.HTTPS_DOMAIN}${path}${queryString}`
    };
  }
  
  /**
   * Generate shareable reel link (HTTPS for social media)
   */
  static shareReel(reelId: string): string {
    return `${this.HTTPS_DOMAIN}/reel/${reelId}`;
  }
  
  /**
   * Generate shareable lesson link
   */
  static shareLesson(lessonNumber: number, source?: string): string {
    const params = source ? `?source=${source}` : '';
    return `${this.HTTPS_DOMAIN}/lesson/${lessonNumber}${params}`;
  }
  
  /**
   * Generate shareable module link
   */
  static shareModule(moduleId: number | string, source?: string): string {
    const params = source ? `?source=${source}` : '';
    return `${this.HTTPS_DOMAIN}/module/${moduleId}${params}`;
  }
  
  /**
   * Generate shareable quiz link
   */
  static shareQuiz(quizId: string, source?: string): string {
    const params = source ? `?source=${source}` : '';
    return `${this.HTTPS_DOMAIN}/quiz/${quizId}${params}`;
  }
  
  /**
   * Generate shareable algorithm link
   */
  static shareAlgorithm(algorithmName: string, source?: string): string {
    const params = source ? `?source=${source}` : '';
    return `${this.HTTPS_DOMAIN}/algorithm/${algorithmName}${params}`;
  }
  
  /**
   * Generate shareable user profile link
   */
  static shareProfile(userId: string): string {
    return `${this.HTTPS_DOMAIN}/profile/${userId}`;
  }
  
  /**
   * Generate shareable post link
   */
  static sharePost(postId: string): string {
    return `${this.HTTPS_DOMAIN}/post/${postId}`;
  }
  
  /**
   * Generate shareable announcement link
   */
  static shareAnnouncement(announcementId: string): string {
    return `${this.HTTPS_DOMAIN}/announcement/${announcementId}`;
  }
  
  /**
   * Generate product link with optional promo code
   */
  static shareProduct(productId: string, promoCode?: string): string {
    const params = promoCode ? `?promo=${promoCode}` : '';
    return `${this.HTTPS_DOMAIN}/product/${productId}${params}`;
  }
  
  /**
   * Generate combo offer link
   */
  static shareComboOffer(offerId: string, promoCode?: string): string {
    const params = promoCode ? `?promo=${promoCode}` : '';
    return `${this.HTTPS_DOMAIN}/combo/${offerId}${params}`;
  }
  
  /**
   * Generate ECG Simulator mode link
   * Modes: 'practice', 'timed', 'exam', 'challenge', 'review'
   */
  static shareSimulatorMode(mode: string, quizId?: string): string {
    const params = quizId ? `?quiz=${quizId}` : '';
    return `${this.HTTPS_DOMAIN}/simulator/${mode}${params}`;
  }
  
  /**
   * Generate Premium Exam link
   */
  static sharePremiumExam(examId: string): string {
    return `${this.HTTPS_DOMAIN}/exam/${examId}`;
  }
  
  /**
   * Generate Daily Task link
   */
  static shareDailyTasks(): string {
    return `${this.HTTPS_DOMAIN}/daily-tasks`;
  }
  
  /**
   * Generate Achievement link
   */
  static shareAchievement(achievementId: string): string {
    return `${this.HTTPS_DOMAIN}/achievement/${achievementId}`;
  }
  
  /**
   * Generate Leaderboard link
   */
  static shareLeaderboard(category?: string): string {
    const params = category ? `?category=${category}` : '';
    return `${this.HTTPS_DOMAIN}/leaderboard${params}`;
  }
  
  /**
   * Generate ALL lesson links (1-84)
   */
  static generateAllLessonLinks(): { lessonNumber: number; url: string }[] {
    const links = [];
    for (let i = 1; i <= 84; i++) {
      links.push({
        lessonNumber: i,
        url: this.shareLesson(i)
      });
    }
    return links;
  }
  
  /**
   * Generate ALL algorithm links
   */
  static generateAllAlgorithmLinks(): { name: string; url: string }[] {
    const algorithms = [
      'acls', 'pals', 'bls', 'nrp', 'atls', 'phtls',
      'stemi', 'stroke', 'sepsis', 'trauma', 'cardiac-arrest',
      'anaphylaxis', 'bradycardia', 'tachycardia', 'vfib-vtach',
      'asystole-pea', 'post-cardiac-arrest', 'acute-coronary-syndrome'
    ];
    
    return algorithms.map(algo => ({
      name: algo,
      url: this.shareAlgorithm(algo)
    }));
  }
  
  /**
   * Store deep link destination for post-login redirect
   */
  static storeDeepLinkDestination(url: string): void {
    try {
      localStorage.setItem('pendingDeepLink', url);
      console.log('💾 Stored deep link destination:', url);
    } catch (error) {
      console.error('Failed to store deep link:', error);
    }
  }
  
  /**
   * Retrieve and clear stored deep link destination
   */
  static retrieveDeepLinkDestination(): string | null {
    try {
      const url = localStorage.getItem('pendingDeepLink');
      if (url) {
        localStorage.removeItem('pendingDeepLink');
        console.log('📥 Retrieved deep link destination:', url);
        return url;
      }
    } catch (error) {
      console.error('Failed to retrieve deep link:', error);
    }
    return null;
  }
  
  /**
   * Parse URL parameters from current location
   */
  static parseCurrentURL(): Record<string, string> {
    const params: Record<string, string> = {};
    const searchParams = new URLSearchParams(window.location.search);
    
    searchParams.forEach((value, key) => {
      params[key] = value;
    });
    
    return params;
  }
  
  /**
   * Generate combo offer link (original method - keeping for backward compatibility)
   */
  static shareComboOfferLegacy(offerId: string, promoCode?: string): string {
    const params = promoCode ? `?promo=${promoCode}` : '';
    return `${this.HTTPS_DOMAIN}/combo/${offerId}${params}`;
  }
  
  /**
   * Generate shop link (heart shop, gems shop, etc.)
   */
  static shareShop(tab?: 'hearts' | 'gems' | 'products'): string {
    const params = tab ? `?tab=${tab}` : '';
    return `${this.HTTPS_DOMAIN}/shop${params}`;
  }
  
  /**
   * Generate referral link with tracking
   */
  static generateReferralLink(
    referralCode: string,
    referrerId?: string,
    source?: string
  ): string {
    const params = new URLSearchParams();
    if (referrerId) params.set('referrer', referrerId);
    if (source) params.set('source', source);
    
    const queryString = params.toString() ? `?${params.toString()}` : '';
    return `${this.HTTPS_DOMAIN}/invite/${referralCode}${queryString}`;
  }
  
  /**
   * Generate app download link (smart redirect to stores)
   */
  static generateDownloadLink(source?: string): string {
    const params = source ? `?source=${source}` : '';
    return `${this.HTTPS_DOMAIN}/download${params}`;
  }
  
  /**
   * Generate link with UTM tracking parameters
   */
  static generateTrackedLink(
    path: string,
    utm: {
      source?: string;
      medium?: string;
      campaign?: string;
      content?: string;
      term?: string;
    }
  ): string {
    const params = new URLSearchParams();
    
    if (utm.source) params.set('utm_source', utm.source);
    if (utm.medium) params.set('utm_medium', utm.medium);
    if (utm.campaign) params.set('utm_campaign', utm.campaign);
    if (utm.content) params.set('utm_content', utm.content);
    if (utm.term) params.set('utm_term', utm.term);
    
    const queryString = params.toString() ? `?${params.toString()}` : '';
    return `${this.HTTPS_DOMAIN}${path}${queryString}`;
  }
  
  /**
   * Validate deep link parameter (prevent injection attacks)
   */
  static validateParameter(param: string, type: 'number' | 'alphanumeric' | 'any'): boolean {
    if (!param || param.trim() === '') return false;
    
    switch (type) {
      case 'number':
        return /^\d+$/.test(param);
      case 'alphanumeric':
        return /^[a-zA-Z0-9-_]+$/.test(param);
      case 'any':
        // Allow most characters but block dangerous ones
        return !/[<>\"'`]/.test(param);
      default:
        return false;
    }
  }
  
  /**
   * Validate lesson number (1-84)
   */
  static isValidLessonNumber(lessonNumber: string | number): boolean {
    const num = typeof lessonNumber === 'string' ? parseInt(lessonNumber) : lessonNumber;
    return !isNaN(num) && num >= 1 && num <= 84;
  }
  
  /**
   * Validate reel ID format (reel-XXX-TIMESTAMP)
   */
  static isValidReelId(reelId: string): boolean {
    return /^reel-\d{3}-\d{10}$/.test(reelId);
  }
  
  /**
   * Validate algorithm name
   */
  static isValidAlgorithm(algorithmName: string): boolean {
    const validAlgorithms = [
      'acls', 'pals', 'bls', 'nrp', 'atls', 'phtls',
      'stemi', 'stroke', 'sepsis', 'trauma', 'cardiac-arrest',
      'anaphylaxis', 'bradycardia', 'tachycardia', 'vfib-vtach',
      'asystole-pea', 'post-cardiac-arrest', 'acute-coronary-syndrome'
    ];
    return validAlgorithms.includes(algorithmName.toLowerCase());
  }
  
  /**
   * Validate simulator mode
   */
  static isValidSimulatorMode(mode: string): boolean {
    const validModes = ['practice', 'timed', 'exam', 'challenge', 'review'];
    return validModes.includes(mode.toLowerCase());
  }
  
  /**
   * Parse UTM parameters from URL
   */
  static parseUTMParams(url: string): {
    source?: string;
    medium?: string;
    campaign?: string;
    content?: string;
    term?: string;
  } {
    try {
      const urlObj = new URL(url);
      return {
        source: urlObj.searchParams.get('utm_source') || undefined,
        medium: urlObj.searchParams.get('utm_medium') || undefined,
        campaign: urlObj.searchParams.get('utm_campaign') || undefined,
        content: urlObj.searchParams.get('utm_content') || undefined,
        term: urlObj.searchParams.get('utm_term') || undefined,
      };
    } catch {
      return {};
    }
  }
  
  /**
   * Parse referral code from URL
   */
  static parseReferralCode(url: string): string | null {
    try {
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/');
      const inviteIndex = pathParts.indexOf('invite');
      
      if (inviteIndex !== -1 && pathParts[inviteIndex + 1]) {
        return pathParts[inviteIndex + 1];
      }
      
      return null;
    } catch {
      return null;
    }
  }
}
