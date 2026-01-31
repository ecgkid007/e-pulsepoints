/**
 * Canonical Deep Link Service
 * Uses https://links.ecgkid.com as the ONLY canonical domain
 * Firebase Dynamic Links wrap these canonical links for deferred deep linking
 */

import { getFunctions, httpsCallable } from 'firebase/functions';

const functions = getFunctions();

/**
 * CANONICAL LINK BUILDER
 * All shared links use https://links.ecgkid.com
 */
export class CanonicalLinkService {
  private static readonly BASE_URL = 'https://links.ecgkid.com';

  /**
   * Build canonical link (already verified in Play Console)
   */
  static buildCanonicalLink(path: string, queryParams?: Record<string, string>): string {
    let url = `${this.BASE_URL}${path}`;
    
    if (queryParams && Object.keys(queryParams).length > 0) {
      const params = new URLSearchParams(queryParams);
      url += `?${params.toString()}`;
    }
    
    return url;
  }

  /**
   * Generate shareable link with deferred deep linking
   * 
   * Firebase Dynamic Link wraps the canonical link for Play Store → Install → Launch flow
   * The canonical link is what the app receives after install
   * 
   * @returns The Firebase Dynamic Link (only used for sharing, not shown in UI)
   */
  static async generateShareableLink(
    path: string,
    queryParams?: Record<string, string>,
    metadata?: {
      title?: string;
      description?: string;
      imageUrl?: string;
    }
  ): Promise<string> {
    try {
      // Build canonical link
      const canonicalLink = this.buildCanonicalLink(path, queryParams);
      
      console.log('🔗 Canonical link:', canonicalLink);

      // Wrap in Firebase Dynamic Link for deferred deep linking
      const wrapCanonicalLink = httpsCallable<
        {
          canonicalUrl: string;
          socialTitle?: string;
          socialDescription?: string;
          socialImageUrl?: string;
        },
        { dynamicLink: string; canonicalUrl: string }
      >(functions, 'wrapCanonicalLink');

      const result = await wrapCanonicalLink({
        canonicalUrl: canonicalLink,
        socialTitle: metadata?.title,
        socialDescription: metadata?.description,
        socialImageUrl: metadata?.imageUrl
      });

      console.log('✅ Dynamic link generated:', result.data.dynamicLink);
      console.log('📍 Preserves canonical URL:', result.data.canonicalUrl);

      // Return the Firebase Dynamic Link for sharing
      // After Play Store install, the app will receive the canonical link
      return result.data.dynamicLink;

    } catch (error) {
      console.error('❌ Failed to generate shareable link:', error);
      
      // Fallback: Return canonical link directly
      // Will work if app is installed, won't support deferred deep linking
      return this.buildCanonicalLink(path, queryParams);
    }
  }

  /**
   * Generate share link for Exam
   */
  static async shareExam(
    examId: string,
    score?: number,
    userId?: string
  ): Promise<string> {
    return this.generateShareableLink(
      '/exam',
      {
        id: examId,
        ...(score !== undefined && { score: score.toString() }),
        ...(userId && { userId }),
        utm_source: 'exam_share',
        utm_medium: 'social'
      },
      {
        title: score !== undefined 
          ? `I scored ${score}% on ECG Master Exam!` 
          : 'Try this ECG exam!',
        description: 'Can you beat my score?',
        imageUrl: 'https://links.ecgkid.com/images/exam-badge.png'
      }
    );
  }

  /**
   * Generate share link for Quiz
   */
  static async shareQuiz(
    quizId: string,
    quizTitle?: string,
    score?: number
  ): Promise<string> {
    return this.generateShareableLink(
      '/quiz',
      {
        id: quizId,
        ...(score !== undefined && { score: score.toString() }),
        utm_source: 'quiz_share',
        utm_medium: 'social'
      },
      {
        title: score !== undefined
          ? `I scored ${score}% on ${quizTitle || 'this quiz'}!`
          : quizTitle || 'Try this ECG quiz!',
        description: 'Test your ECG knowledge',
        imageUrl: 'https://links.ecgkid.com/images/quiz-badge.png'
      }
    );
  }

  /**
   * Generate share link for Lesson
   */
  static async shareLesson(
    lessonId: string,
    lessonTitle?: string
  ): Promise<string> {
    return this.generateShareableLink(
      '/lesson',
      {
        id: lessonId,
        utm_source: 'lesson_share',
        utm_medium: 'social'
      },
      {
        title: lessonTitle || 'Check out this ECG lesson!',
        description: 'Learn ECG interpretation step by step',
        imageUrl: 'https://links.ecgkid.com/images/lesson-preview.png'
      }
    );
  }

  /**
   * Generate share link for Algorithm
   */
  static async shareAlgorithm(
    algorithmId: string,
    algorithmTitle?: string
  ): Promise<string> {
    return this.generateShareableLink(
      '/algorithm',
      {
        id: algorithmId,
        utm_source: 'algorithm_share',
        utm_medium: 'social'
      },
      {
        title: algorithmTitle || 'ECG Algorithm',
        description: 'Interactive ECG decision algorithm',
        imageUrl: 'https://links.ecgkid.com/images/algorithm-preview.png'
      }
    );
  }

  /**
   * Generate share link for Product
   */
  static async shareProduct(
    productId: string,
    productTitle?: string,
    productDescription?: string,
    productImageUrl?: string
  ): Promise<string> {
    return this.generateShareableLink(
      '/product',
      {
        id: productId,
        utm_source: 'product_share',
        utm_medium: 'social'
      },
      {
        title: productTitle || 'Premium ECG Content',
        description: productDescription || 'Unlock premium ECG learning resources',
        imageUrl: productImageUrl || 'https://links.ecgkid.com/images/product-preview.png'
      }
    );
  }

  /**
   * Generate share link for Achievement
   */
  static async shareAchievement(
    badgeId: string,
    badgeTitle: string,
    badgeDescription?: string,
    badgeImageUrl?: string
  ): Promise<string> {
    return this.generateShareableLink(
      '/achievement',
      {
        badge: badgeId,
        utm_source: 'achievement_share',
        utm_medium: 'social'
      },
      {
        title: `I unlocked ${badgeTitle}!`,
        description: badgeDescription || 'Check out my achievement!',
        imageUrl: badgeImageUrl
      }
    );
  }

  /**
   * Generate share link for Community Post
   */
  static async shareCommunityPost(
    postId: string,
    postTitle?: string
  ): Promise<string> {
    return this.generateShareableLink(
      '/community',
      {
        post: postId,
        utm_source: 'community_share',
        utm_medium: 'social'
      },
      {
        title: postTitle || 'Check out this ECG case!',
        description: 'Join the discussion on ECGKid',
        imageUrl: 'https://links.ecgkid.com/images/community-preview.png'
      }
    );
  }

  /**
   * Generate share link for Reel
   * 
   * CRITICAL: Reels must support:
   * - /reel?id=789 → Auto-scroll to specific reel
   * - /reel → Open Reels feed
   */
  static async shareReel(
    reelId: string,
    reelTitle?: string,
    reelThumbnailUrl?: string
  ): Promise<string> {
    return this.generateShareableLink(
      '/reel',
      {
        id: reelId,
        utm_source: 'reel_share',
        utm_medium: 'social'
      },
      {
        title: reelTitle || 'Watch this ECG Reel!',
        description: 'Learn ECG interpretation in 60 seconds',
        imageUrl: reelThumbnailUrl || 'https://links.ecgkid.com/images/reel-preview.png'
      }
    );
  }

  /**
   * Generate share link for Combo offer
   */
  static async shareCombo(
    offerId: string,
    offerTitle?: string
  ): Promise<string> {
    return this.generateShareableLink(
      '/combo',
      {
        id: offerId,
        utm_source: 'combo_share',
        utm_medium: 'social'
      },
      {
        title: offerTitle || 'Limited Time Offer!',
        description: 'Get this exclusive combo deal',
        imageUrl: 'https://links.ecgkid.com/images/combo-badge.png'
      }
    );
  }

  /**
   * Generate invite link
   */
  static async generateInviteLink(
    referralCode: string,
    userName?: string
  ): Promise<string> {
    return this.generateShareableLink(
      '/invite',
      {
        code: referralCode,
        utm_source: 'referral',
        utm_medium: 'invite'
      },
      {
        title: userName 
          ? `${userName} invited you to ECGKid!` 
          : 'Join ECGKid PulsePoints!',
        description: 'Master ECG interpretation with gamified learning',
        imageUrl: 'https://links.ecgkid.com/images/app-icon.png'
      }
    );
  }

  /**
   * Build direct canonical link (no Firebase wrapping)
   * Use for: Push notifications, email links, in-app navigation
   */
  static buildDirectLink(
    path: string,
    queryParams?: Record<string, string>
  ): string {
    return this.buildCanonicalLink(path, queryParams);
  }
}

/**
 * Example Usage:
 * 
 * ```tsx
 * // Share exam result
 * const shareExam = async () => {
 *   const link = await CanonicalLinkService.shareExam(examId, 95, userId);
 *   await Share.share({
 *     title: 'Beat my score!',
 *     url: link  // Firebase Dynamic Link (wraps canonical link)
 *   });
 * };
 * 
 * // Share reel
 * const shareReel = async () => {
 *   const link = await CanonicalLinkService.shareReel(
 *     reelId,
 *     'ECG Basics - Part 1',
 *     thumbnailUrl
 *   );
 *   await Share.share({ url: link });
 * };
 * 
 * // Push notification (use direct link)
 * const notificationLink = CanonicalLinkService.buildDirectLink('/exam', { id: '123' });
 * // Send: https://links.ecgkid.com/exam?id=123
 * ```
 */
