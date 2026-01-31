/**
 * ShareButton Component
 * Universal share button with Firebase Dynamic Links support
 * Generates short shareable links for any content type
 */

import React, { useState } from 'react';
import { Share as CapacitorShare } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';
import { Button } from '@/components/ui/button';
import { Share2, Link as LinkIcon, Copy, Check } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { CanonicalLinkService } from '@/services/canonicalLinkService';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export interface ShareButtonProps {
  /** Type of content being shared */
  contentType: 'exam' | 'quiz' | 'achievement' | 'community' | 'product' | 'algorithm' | 'lesson' | 'reel';
  
  /** Unique identifier for the content */
  contentId: string;
  
  /** Title for social sharing (Open Graph) */
  title: string;
  
  /** Description for social sharing */
  description?: string;
  
  /** Image URL for social preview */
  imageUrl?: string;
  
  /** Additional UTM parameters for tracking */
  additionalParams?: Record<string, string>;
  
  /** Button variant */
  variant?: 'default' | 'outline' | 'ghost' | 'secondary';
  
  /** Button size */
  size?: 'default' | 'sm' | 'lg' | 'icon';
  
  /** Show icon only */
  iconOnly?: boolean;
  
  /** Custom button text */
  buttonText?: string;
  
  /** Callback after successful share */
  onShareSuccess?: (shortLink: string) => void;
  
  /** Callback on share error */
  onShareError?: (error: Error) => void;
}

export const ShareButton: React.FC<ShareButtonProps> = ({
  contentType,
  contentId,
  title,
  description = 'Check this out on ECGKid PulsePoints!',
  imageUrl,
  additionalParams = {},
  variant = 'outline',
  size = 'default',
  iconOnly = false,
  buttonText = 'Share',
  onShareSuccess,
  onShareError
}) => {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);

  /**
   * Generate dynamic link using CanonicalLinkService
   */
  const generateLink = async (): Promise<string> => {
    // Check if link already generated
    if (generatedLink) {
      return generatedLink;
    }

    try {
      console.log('🔗 Generating share link for:', contentType, contentId);

      let link: string;

      // Use specific share methods for each content type
      switch (contentType) {
        case 'exam':
          link = await CanonicalLinkService.shareExam(contentId);
          break;
        case 'quiz':
          link = await CanonicalLinkService.shareQuiz(contentId, title);
          break;
        case 'achievement':
          link = await CanonicalLinkService.shareAchievement(contentId, title, description, imageUrl);
          break;
        case 'community':
          link = await CanonicalLinkService.shareCommunityPost(contentId, title);
          break;
        case 'reel':
          link = await CanonicalLinkService.shareReel(contentId, title, imageUrl);
          break;
        case 'product':
          link = await CanonicalLinkService.shareProduct(contentId, title, description, imageUrl);
          break;
        case 'lesson':
          link = await CanonicalLinkService.shareLesson(contentId, title);
          break;
        case 'algorithm':
          link = await CanonicalLinkService.shareAlgorithm(contentId, title);
          break;
        default:
          // Generic fallback
          link = await CanonicalLinkService.generateShareableLink(
            `/${contentType}`,
            { id: contentId, ...additionalParams },
            { title, description, imageUrl }
          );
      }

      console.log('✅ Generated link:', link);
      setGeneratedLink(link);
      return link;

    } catch (error) {
      console.error('❌ Failed to generate link:', error);
      // Fallback to direct canonical link
      const fallbackLink = CanonicalLinkService.buildDirectLink(`/${contentType}`, { id: contentId });
      setGeneratedLink(fallbackLink);
      return fallbackLink;
    }
  };

  /**
   * Share via native share sheet
   */
  const handleNativeShare = async () => {
    try {
      setLoading(true);

      const link = await generateLink();

      await CapacitorShare.share({
        title,
        text: description,
        url: link,
        dialogTitle: 'Share with friends'
      });

      console.log('✅ Share completed');
      
      if (onShareSuccess) {
        onShareSuccess(link);
      }

      toast({
        title: 'Shared successfully!',
        description: 'Your link has been shared',
        duration: 2000
      });

    } catch (error: any) {
      console.error('❌ Share failed:', error);
      
      if (onShareError) {
        onShareError(error);
      }

      // Share cancelled is not an error
      if (error?.message !== 'Share cancelled') {
        toast({
          title: 'Share failed',
          description: 'Could not share content',
          variant: 'destructive',
          duration: 3000
        });
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Copy link to clipboard
   */
  const handleCopyLink = async () => {
    try {
      setLoading(true);

      const link = await generateLink();

      await navigator.clipboard.writeText(link);

      setCopied(true);
      setTimeout(() => setCopied(false), 2000);

      toast({
        title: 'Link copied!',
        description: 'Share it with your friends',
        duration: 2000
      });

      if (onShareSuccess) {
        onShareSuccess(link);
      }

    } catch (error: any) {
      console.error('❌ Copy failed:', error);
      
      toast({
        title: 'Copy failed',
        description: 'Could not copy link',
        variant: 'destructive',
        duration: 3000
      });

      if (onShareError) {
        onShareError(error);
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Get shareable link without sharing
   */
  const handleGetLink = async () => {
    try {
      setLoading(true);
      const link = await generateLink();
      
      toast({
        title: 'Link generated!',
        description: link,
        duration: 5000
      });

      if (onShareSuccess) {
        onShareSuccess(link);
      }

    } catch (error: any) {
      console.error('❌ Get link failed:', error);
      
      if (onShareError) {
        onShareError(error);
      }
    } finally {
      setLoading(false);
    }
  };

  // Native platform with Share API
  if (Capacitor.isNativePlatform()) {
    return (
      <Button
        onClick={handleNativeShare}
        disabled={loading}
        variant={variant}
        size={size}
      >
        <Share2 className={iconOnly ? '' : 'mr-2 h-4 w-4'} />
        {!iconOnly && (loading ? 'Generating...' : buttonText)}
      </Button>
    );
  }

  // Web platform with dropdown menu
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          disabled={loading}
          variant={variant}
          size={size}
        >
          <Share2 className={iconOnly ? '' : 'mr-2 h-4 w-4'} />
          {!iconOnly && (loading ? 'Generating...' : buttonText)}
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleCopyLink}>
          {copied ? (
            <>
              <Check className="mr-2 h-4 w-4 text-green-500" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="mr-2 h-4 w-4" />
              Copy Link
            </>
          )}
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={handleGetLink}>
          <LinkIcon className="mr-2 h-4 w-4" />
          Get Link
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

/**
 * Example Usage:
 * 
 * ```tsx
 * // In ExamResults.tsx
 * <ShareButton
 *   contentType="exam"
 *   contentId={examId}
 *   title={`I scored ${score}% on ECG Master Exam!`}
 *   description="Can you beat my score?"
 *   imageUrl="https://ecgkid.com/exam-badge.png"
 *   additionalParams={{
 *     score: score.toString(),
 *     userId: currentUser.uid
 *   }}
 *   onShareSuccess={(link) => {
 *     console.log('Shared:', link);
 *     analytics.logEvent('share_exam', { examId, score });
 *   }}
 * />
 * 
 * // In Achievement popup
 * <ShareButton
 *   contentType="achievement"
 *   contentId={badge.id}
 *   title={`I unlocked ${badge.title}!`}
 *   description={badge.description}
 *   imageUrl={badge.imageUrl}
 *   variant="ghost"
 *   size="sm"
 *   iconOnly
 * />
 * 
 * // In Community post
 * <ShareButton
 *   contentType="community"
 *   contentId={postId}
 *   title="Interesting ECG case!"
 *   description={postContent.substring(0, 100)}
 *   buttonText="Share Post"
 * />
 * ```
 */
