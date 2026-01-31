import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useGameState } from '@/hooks/useGameState';
import { useToast } from '@/components/ui/use-toast';
import { communityService, type CommunityPost, type CommunityComment } from '@/services/communityService';
import { UserBadgeMini } from '@/components/badges/UserBadgeMini';
import { signInWithGoogle } from '@/services/authService';
import { auth } from '@/firebase';
import { addToDownloadHistory } from './DownloadsComponent';
import Profile from './Profile';
import { useAnnouncements } from '@/hooks/useAnnouncements';
import AnnouncementBanner from './community/AnnouncementBanner';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { useInterstitialAd } from '@/hooks/useInterstitialAd';
import { AdMobService, AD_UNITS } from '@/services/admob.service';
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  Plus, 
  Trophy, 
  Zap, 
  Flame, 
  Target,
  Activity,
  BookOpen,
  Award,
  Users,
  Send,
  X,
  ArrowLeft,
  TrendingUp,
  Calendar,
  UserPlus,
  MoreHorizontal,
  ImagePlus,
  Camera,
  Verified,
  Smile,
  Stethoscope,
  Filter,
  Link2,
  Copy,
  Facebook,
  Twitter,
  Linkedin,
  Trash2,
  CheckCircle2,
  Sparkles,
  Instagram,
  Youtube,
  Rss
} from 'lucide-react';
import { cn } from '@/lib/utils';
import RichTextContent from './community/RichTextContent';
import CategoryBadgeSelector from './community/CategoryBadgeSelector';
import CategoryBadgeDisplay from './community/CategoryBadgeDisplay';
import { PostCategory } from '@/types/postCategories';

// Admin emails who can delete any post
const ADMIN_EMAILS = [
  'admin@ecgkid.com',
  'support@ecgkid.com',
  'epulsepoints@gmail.com',
  'ecgkidportal@gmail.com',
  'rajkalalereddy@gmail.com'
];

// Share dialog state
interface ShareDialogState {
  isOpen: boolean;
  post: CommunityPost | null;
}

// Delete dialog state
interface DeleteDialogState {
  isOpen: boolean;
  post: CommunityPost | null;
  isDeleting: boolean;
}

interface CommunityProps {
  onBack?: () => void;
  onNavigate?: (destination: string) => void;
}

const Community: React.FC<CommunityProps> = ({ onBack, onNavigate }) => {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [newPost, setNewPost] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'achievement' | 'milestone' | 'study'>('all');
  const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null);
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);
  const { showAdBeforePost } = useInterstitialAd();
  const [postsSinceLastAd, setPostsSinceLastAd] = useState(0);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string>('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [showSignInDialog, setShowSignInDialog] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [shareDialog, setShareDialog] = useState<ShareDialogState>({ isOpen: false, post: null });
  const [deleteDialog, setDeleteDialog] = useState<DeleteDialogState>({ 
    isOpen: false, 
    post: null, 
    isDeleting: false 
  });
  const [showSocialMenu, setShowSocialMenu] = useState(false);
  const [showPostModal, setShowPostModal] = useState(false);
  const [isSharing, setIsSharing] = useState<string | null>(null); // Track which platform is currently sharing
  const [isAddingComment, setIsAddingComment] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<PostCategory | null>(null);

  // Onboarding state
  const [onboardingStep, setOnboardingStep] = useState<number>(0);
  const [showOnboarding, setShowOnboarding] = useState(false);

  const { gameState } = useGameState();
  const { toast } = useToast();
  const location = useLocation();
  
  // Social media platforms
  const socialMedia = [
    { name: 'Instagram', icon: Instagram, gradient: 'from-purple-600 via-pink-600 to-orange-500', url: 'https://www.instagram.com/epulsepoints/' },
    { name: 'YouTube', icon: Youtube, gradient: 'from-red-600 to-red-500', url: 'https://youtube.com/@ecgkid?si=TC-NstetWhoxopHU' },
    { name: 'Facebook', icon: Facebook, gradient: 'from-blue-600 to-blue-500', url: 'https://www.facebook.com/Ecgkid/' },
    { name: 'X', icon: Twitter, gradient: 'from-gray-800 to-gray-900', url: 'https://x.com/ecgkidportal' },
    { name: 'LinkedIn', icon: Linkedin, gradient: 'from-blue-700 to-blue-600', url: 'https://www.linkedin.com/company/epulsepoints' }
  ];
  
  // Announcements hook
  const { 
    announcements, 
    loading: announcementsLoading,
    dismissAnnouncement,
    handleAnnouncementClick,
    trackView 
  } = useAnnouncements({ onNavigate });
  
  // Debug announcements
  useEffect(() => {
    console.log('📢 Community Announcements:', {
      count: announcements.length,
      loading: announcementsLoading,
      announcements: announcements.map(a => ({ id: a.id, title: a.title, isActive: a.isActive }))
    });
  }, [announcements, announcementsLoading]);

  // Handle pre-filled post from Share Achievement
  useEffect(() => {
    if (location.state?.prefilledPost) {
      setNewPost(location.state.prefilledPost);
      // Clear state to prevent re-population on navigation
      window.history.replaceState({}, document.title);
      // Show toast to inform user
      toast({
        title: "Achievement Ready to Share! 🎉",
        description: "Your post has been pre-filled. Edit and share when ready!",
        duration: 3000,
      });
    }
  }, [location, toast]);

  useEffect(() => {
    let mounted = true;
    let hasData = false;
    
    // BANNER ADS REMOVED: Banner ads are incompatible with Capacitor tab navigation
    // Cause: ViewGroup is null during tab switches, causing NullPointerException
    // Decision: Community tab functions perfectly without banner ads
    
    // Load posts for everyone (authenticated and non-authenticated)
    const unsubscribe = communityService.subscribeToFeed((postsData) => {
      if (mounted) {
        setPosts(postsData);
        hasData = true;
        // Only stop loading if we have data or after initial timeout
        if (postsData.length > 0 || !initialLoad) {
          setLoading(false);
          setInitialLoad(false);
        }
      }
    });

    // Load trending hashtags (removed for compact UI)
    // communityService.getTrendingHashtags(5).then((hashtags) => {
    //   if (mounted) {
    //     setTrendingHashtags(hashtags);
    //   }
    // });

    // Fallback timeout to prevent infinite loading - more conservative
    const timeout = setTimeout(() => {
      if (mounted) {
        setLoading(false);
        setInitialLoad(false);
      }
    }, 6000); // 6 seconds timeout

    return () => {
      mounted = false;
      unsubscribe();
      clearTimeout(timeout);
      // No banner cleanup needed - banners not used in tab navigation
    };
  }, [initialLoad]);

  useEffect(() => {
    // Initialize user profile only for authenticated users
    if (gameState.isAuthenticated && gameState.user) {
      // Temporarily disabled to fix Firebase permission issues
      // communityService.getUserProfile(gameState.user.id).then(profile => {
      //   if (!profile) {
      //     // Create profile if it doesn't exist
      //     communityService.createUserProfile(gameState.user!.id, gameState.user!.userName);
      //   }
      // });
    }
  }, [gameState.isAuthenticated, gameState.user]);

  // Load comments when a post is selected - USE REAL-TIME SUBSCRIPTION
  useEffect(() => {
    if (selectedPost?.id) {
      console.log('📡 [UI] Subscribing to comments for post:', selectedPost.id);
      const unsubscribe = communityService.subscribeToComments(selectedPost.id, (commentsData) => {
        console.log('🔄 [UI] Comments update received:', { count: commentsData.length });
        setComments(commentsData);
      });
      
      return () => {
        console.log('🔌 [UI] Unsubscribing from comments');
        unsubscribe();
      };
    } else {
      setComments([]);
    }
  }, [selectedPost]);

  // Onboarding Tutorial Logic
  useEffect(() => {
    if (!gameState.user) return;

    const userId = gameState.user.id;
    const onboardingKey = `community_onboarding_${userId}`;
    const completed = localStorage.getItem(onboardingKey);

    if (completed) {
      setShowOnboarding(false);
      return;
    }

    // Check progress
    const hasCreatedPost = localStorage.getItem(`${userId}_created_post`) === 'true';
    const hasLikedPost = localStorage.getItem(`${userId}_liked_post`) === 'true';
    const hasFollowedUser = localStorage.getItem(`${userId}_followed_user`) === 'true';

    if (hasFollowedUser) {
      // All steps completed
      localStorage.setItem(onboardingKey, 'true');
      setShowOnboarding(false);
      toast({
        title: "🎉 Community Onboarding Complete!",
        description: "You're now a full member of the E-Pulsepoints community!",
        duration: 5000,
      });
    } else if (hasLikedPost) {
      setOnboardingStep(3);
      setShowOnboarding(true);
    } else if (hasCreatedPost) {
      setOnboardingStep(2);
      setShowOnboarding(true);
    } else {
      setOnboardingStep(1);
      setShowOnboarding(true);
    }
  }, [gameState.user, posts, toast]);

  const createPost = async () => {
    if (!gameState.user || (!newPost.trim() && !selectedImage)) return;
    
    setIsPosting(true);
    
    // Show loading toast
    toast({
      title: "Posting...",
      description: "Your post is being shared with the community.",
      duration: 2000,
    });
    
    try {
      // Check if we should show an ad before posting (every 5th post)
      const newPostCount = postsSinceLastAd + 1;
      if (newPostCount >= 5) {
        try {
          await showAdBeforePost();
          setPostsSinceLastAd(0);
        } catch (error) {
          console.error('❌ Community ad display error:', error);
          setPostsSinceLastAd(0); // Reset even on error
        }
      } else {
        setPostsSinceLastAd(newPostCount);
      }

      const hashtags = newPost.match(/#\w+/g) || [];
      let uploadedImageUrl: string | undefined;

      // Upload image if selected
      if (selectedImage) {
        setIsUploadingImage(true);
        uploadedImageUrl = await communityService.uploadImage(selectedImage, gameState.user!.id);
        setIsUploadingImage(false);
      }
      
      const postData: any = {
        userId: gameState.user.id,
        userName: gameState.user.username,
        content: newPost.trim(),
        category: selectedCategory || 'all',
        type: 'general',
        hashtags: hashtags,
      };
      
      // Use Firebase Auth photoURL as fallback if gameState avatar is empty
      const avatarUrl = gameState.user.avatar && gameState.user.avatar.trim() !== '' 
        ? gameState.user.avatar 
        : auth.currentUser?.photoURL;
      
      if (avatarUrl) {
        postData.userAvatar = avatarUrl;
      }
      
      // Only include image if it exists
      if (uploadedImageUrl) {
        postData.imageUrl = uploadedImageUrl;
      }
      
      await communityService.createPost(postData);

      // Track onboarding progress
      if (gameState.user) {
        localStorage.setItem(`${gameState.user.id}_created_post`, 'true');
      }

      // Clear inputs immediately
      setNewPost('');
      setSelectedImage(null);
      setImagePreviewUrl('');
      setSelectedCategory(null);
      setShowPostModal(false);
      
      // Show success with immediate feedback
      toast({
        title: "✅ Posted!",
        description: "Your post is now live in the community.",
        duration: 3000,
      });
      
      // Feed will auto-update via Firestore subscription
      console.log('✅ Post created - feed subscription will show new post');
    } catch (error) {
      console.error('Error creating post:', error);
      toast({
        title: "Error",
        description: "Failed to create post. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsPosting(false);
      setIsUploadingImage(false);
    }
  };

  const sharePost = (post: CommunityPost) => {
    setShareDialog({ isOpen: true, post });
  };

  // REMOVED: generateShareCard - Using proper social sharing with deep links instead
  const generateShareCardOLD = async (post: CommunityPost): Promise<string> => {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = post.imageUrl ? 1400 : 630;
      const ctx = canvas.getContext('2d')!;

      // Background gradient
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, '#6366f1');
      gradient.addColorStop(0.5, '#8b5cf6');
      gradient.addColorStop(1, '#d946ef');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Add pattern overlay
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      for (let i = 0; i < 50; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        ctx.beginPath();
        ctx.arc(x, y, Math.random() * 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // White content box
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.roundRect(60, 60, canvas.width - 120, canvas.height - 120, 20);
      ctx.fill();

      // Logo/Brand area
      ctx.fillStyle = '#6366f1';
      ctx.font = 'bold 48px Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('E-Pulsepoints', 100, 140);
      
      ctx.fillStyle = '#8b5cf6';
      ctx.font = '24px Arial, sans-serif';
      ctx.fillText('ECG Learning Platform', 100, 180);

      let currentY = 270;

      // Post content
      ctx.fillStyle = '#1f2937';
      ctx.font = '32px Arial, sans-serif';
      const words = post.content.split(' ');
      let line = '';
      const maxWidth = canvas.width - 200;
      
      words.forEach((word) => {
        const testLine = line + word + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && line !== '') {
          ctx.fillText(line, 100, currentY);
          line = word + ' ';
          currentY += 45;
          if (currentY > (post.imageUrl ? 450 : 450)) return;
        } else {
          line = testLine;
        }
      });
      ctx.fillText(line, 100, currentY);
      currentY += 60;

      // Load and draw image if exists
      if (post.imageUrl) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          try {
            const imgHeight = 500;
            const imgWidth = canvas.width - 200;
            const aspectRatio = img.width / img.height;
            let drawWidth = imgWidth;
            let drawHeight = imgHeight;
            
            if (aspectRatio > imgWidth / imgHeight) {
              drawHeight = imgWidth / aspectRatio;
            } else {
              drawWidth = imgHeight * aspectRatio;
            }
            
            const xPos = (canvas.width - drawWidth) / 2;
            ctx.drawImage(img, xPos, currentY, drawWidth, drawHeight);
            currentY += drawHeight + 40;

            // Author info
            ctx.fillStyle = '#6b7280';
            ctx.font = 'italic 24px Arial, sans-serif';
            ctx.fillText(`- ${post.userName}`, 100, currentY);

            // App link at bottom
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(60, canvas.height - 100, canvas.width - 120, 40);
            
            ctx.fillStyle = '#6366f1';
            ctx.font = 'bold 28px Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('🔗 app.ecgkid.com', canvas.width / 2, canvas.height - 68);
            
            ctx.fillStyle = '#8b5cf6';
            ctx.font = '20px Arial, sans-serif';
            ctx.fillText('#ECGLearning #MedicalEducation', canvas.width / 2, canvas.height - 35);

            resolve(canvas.toDataURL('image/png'));
          } catch (error) {
            console.error('Error drawing image:', error);
            reject(error);
          }
        };
        img.onerror = () => {
          // If image fails to load, continue without it
          ctx.fillStyle = '#6b7280';
          ctx.font = 'italic 24px Arial, sans-serif';
          ctx.fillText(`- ${post.userName}`, 100, currentY);

          ctx.fillStyle = '#ffffff';
          ctx.fillRect(60, canvas.height - 100, canvas.width - 120, 40);
          
          ctx.fillStyle = '#6366f1';
          ctx.font = 'bold 28px Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🔗 app.ecgkid.com', canvas.width / 2, canvas.height - 68);
          
          ctx.fillStyle = '#8b5cf6';
          ctx.font = '20px Arial, sans-serif';
          ctx.fillText('#ECGLearning #MedicalEducation', canvas.width / 2, canvas.height - 35);

          resolve(canvas.toDataURL('image/png'));
        };
        img.src = post.imageUrl;
      } else {
        // Author info
        ctx.fillStyle = '#6b7280';
        ctx.font = 'italic 24px Arial, sans-serif';
        ctx.fillText(`- ${post.userName}`, 100, currentY);

        // App link at bottom
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(60, canvas.height - 100, canvas.width - 120, 40);
        
        ctx.fillStyle = '#6366f1';
        ctx.font = 'bold 28px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🔗 app.ecgkid.com', canvas.width / 2, canvas.height - 68);
        
        ctx.fillStyle = '#8b5cf6';
        ctx.font = '20px Arial, sans-serif';
        ctx.fillText('#ECGLearning #MedicalEducation', canvas.width / 2, canvas.height - 35);

        resolve(canvas.toDataURL('image/png'));
      }
    });
  };

  // REMOVED: downloadShareCard - Using proper social sharing instead
  const downloadShareCardOLD = async (post: CommunityPost) => {
    try {
      const dataUrl = await generateShareCardOLD(post);
      
      if (Capacitor.isNativePlatform()) {
        // Mobile: Save to device using Capacitor Filesystem
        const base64Data = dataUrl.split(',')[1]; // Remove data:image/png;base64, prefix
        const fileName = `ecgkid-post-${Date.now()}.png`;
        
        await Filesystem.writeFile({
          path: fileName,
          data: base64Data,
          directory: Directory.Documents
        });
        
        // Add to My Downloads folder for easy access
        addToDownloadHistory({
          id: `share_card_${Date.now()}`,
          name: `Share Card - ${post.content.substring(0, 30)}...`,
          fileSize: '~500 KB',
          description: 'Community Share Card',
          category: 'Share Cards',
          downloadUrl: dataUrl,
          // Required fields for DownloadItem shape
          type: 'digital',
          purchaseDate: new Date().toISOString(),
          price: 0,
          currency: 'free'
        });
        
        toast({ 
          title: "✓ Downloaded!", 
          description: "Share card saved to Documents & Downloads folder" 
        });
      } else {
        // Web: Traditional download
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `ecgkid-post-${Date.now()}.png`;
        link.click();
        toast({ 
          title: "✓ Downloaded!", 
          description: "Share card saved to your device" 
        });
      }
    } catch (error) {
      console.error('Share card generation error:', error);
      toast({ title: "Error", description: "Failed to generate share card", variant: "destructive" });
    }
  };

  // REMOVED: shareToInstagram - Using generic shareWithImage instead
  const shareToInstagramOLD = async (post: CommunityPost) => {
    try {
      const dataUrl = await generateShareCardOLD(post);
      
      if (Capacitor.isNativePlatform()) {
        // Android: Save image first, then share
        const base64Data = dataUrl.split(',')[1];
        const fileName = `ecgkid-post-${Date.now()}.png`;
        
        // Save to cache directory (temporary)
        const savedFile = await Filesystem.writeFile({
          path: fileName,
          data: base64Data,
          directory: Directory.Cache
        });
        
        // Share using Capacitor Share API
        await Share.share({
          title: 'E-Pulsepoints',
          text: `${post.content}\n\n#ECGLearning #MedicalEducation`,
          url: savedFile.uri,
          dialogTitle: 'Share to Instagram'
        });
        
        toast({ title: "✓ Shared!", description: "Opening share options..." });
      } else {
        // Web: Use Web Share API or fallback to download
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], `ecgkid-post-${Date.now()}.png`, { type: 'image/png' });
        
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'E-Pulsepoints',
            text: `${post.content}\n\n#ECGLearning #MedicalEducation`
          });
          toast({ title: "✓ Shared!", description: "Opening share options..." });
        } else {
          // Fallback: download the image
          const link = document.createElement('a');
          link.href = dataUrl;
          link.download = `ecgkid-post-${Date.now()}.png`;
          link.click();
          toast({ 
            title: "Image Downloaded", 
            description: "Open Instagram and upload the image from your gallery",
            duration: 5000
          });
        }
      }
    } catch (error) {
      console.error('Instagram share error:', error);
      toast({ title: "Error", description: "Failed to share. Image downloaded instead.", variant: "destructive" });
    }
  };

  const shareWithImage = async (post: CommunityPost, platform: string) => {
    try {
      setIsSharing(platform);
      
      // Create deep link to post
      const postUrl = `https://ecgkid-pulsepoint.web.app/community/post/${post.id}`;
      const shareTitle = `${post.userName} on ECGKid PulsePoints`;
      const shareText = `${post.content.substring(0, 150)}${post.content.length > 150 ? '...' : ''}\n\n👤 ${post.userName} on ECGKid PulsePoints`;
      const fullText = `${shareText}\n\n🔗 ${postUrl}\n\n#ECGLearning #MedicalEducation #Cardiology`;
      
      // On Android, always use native Share API which opens app picker
      if (Capacitor.isNativePlatform()) {
        try {
          await Share.share({
            title: shareTitle,
            text: fullText,
            url: postUrl,
            dialogTitle: 'Share Post'
          });
          
          toast({ title: "✓ Shared!", description: `Share menu opened` });
          setShareDialog({ isOpen: false, post: null });
          setIsSharing(null);
          return;
        } catch (err: any) {
          // User cancelled or error
          if (err.message !== 'Share canceled') {
            console.error('Native share failed:', err);
          }
          setIsSharing(null);
          return;
        }
      }
      
      // Web sharing
      if (navigator.share) {
        const shareData: any = {
          title: shareTitle,
          text: shareText,
          url: postUrl
        };
        
        // Don't try to fetch images (CORS issues) - just share text and URL
        
        await navigator.share(shareData);
        toast({ title: "✓ Shared!", description: `Opened ${platform}` });
        setShareDialog({ isOpen: false, post: null });
        setIsSharing(null);
      } else {
        // Fallback: Open platform share URLs directly with deep link
        let url = '';
        if (platform === 'WhatsApp') {
          url = `https://wa.me/?text=${encodeURIComponent(fullText)}`;
        } else if (platform === 'Twitter') {
          const twitterText = `${post.content.substring(0, 200)}\n\n🔗 ${postUrl}\n\n#ECGLearning #MedEd #Cardiology`;
          url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(twitterText)}`;
        } else if (platform === 'LinkedIn') {
          url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(postUrl)}`;
        } else if (platform === 'Facebook') {
          url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl)}&quote=${encodeURIComponent(fullText)}`;
        } else if (platform === 'Instagram') {
          // Instagram doesn't support web intent URLs, so just copy to clipboard
          await navigator.clipboard.writeText(`${fullText}\n\nView post: ${postUrl}`);
          toast({ 
            title: "✓ Copied!", 
            description: `Post copied! Open Instagram to share`,
            duration: 3000
          });
        }
        
        if (url) {
          window.open(url, '_blank');
          toast({ 
            title: "✓ Opened!", 
            description: `Share on ${platform}`,
            duration: 3000
          });
        }
        
        setShareDialog({ isOpen: false, post: null });
        setIsSharing(null);
      }
    } catch (error) {
      console.error(`${platform} share error:`, error);
      toast({ title: "Error", description: "Failed to share", variant: "destructive" });
      setIsSharing(null);
    }
  };

  const shareToInstagram = async (post: CommunityPost) => {
    await shareWithImage(post, 'Instagram');
  };

  const shareToWhatsApp = async (post: CommunityPost) => {
    await shareWithImage(post, 'WhatsApp');
  };

  const shareToTwitter = async (post: CommunityPost) => {
    await shareWithImage(post, 'Twitter');
  };

  const shareToLinkedIn = async (post: CommunityPost) => {
    await shareWithImage(post, 'LinkedIn');
  };

  const shareToFacebook = async (post: CommunityPost) => {
    await shareWithImage(post, 'Facebook');
  };

  const copyPostLink = async (post: CommunityPost) => {
    const postUrl = `https://ecgkid-pulsepoint.web.app/community/post/${post.id}`;
    const text = `${post.content}\n\n👤 ${post.userName} on ECGKid PulsePoints\n\n🔗 ${postUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: "✓ Copied!", description: "Post link copied to clipboard" });
      setShareDialog({ isOpen: false, post: null });
    } catch (error) {
      toast({ title: "Error", description: "Failed to copy", variant: "destructive" });
    }
  };

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const isValidType = file.type.startsWith('image/');
    const isValidSize = file.size <= 3 * 1024 * 1024; // 3MB limit (reduced from 5MB)
    
    if (!isValidType) {
      toast({
        title: "Invalid File",
        description: "Please select an image file.",
        variant: "destructive"
      });
      return;
    }

    if (!isValidSize) {
      toast({
        title: "File Too Large",
        description: "Please select an image under 3MB. It will be automatically compressed.",
        variant: "destructive"
      });
      return;
    }

    setSelectedImage(file);
    
    // Generate preview URL
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreviewUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreviewUrl('');
  };

  const handleSignIn = async () => {
    setIsSigningIn(true);
    try {
      const result = await signInWithGoogle();
      if (result.user) {
        setShowSignInDialog(false);
        toast({
          title: "Welcome! 🎉",
          description: "You're now signed in and ready to share with the community!"
        });
      } else {
        toast({
          title: "Sign In Failed",
          description: result.error || "Please try again",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Sign In Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSigningIn(false);
    }
  };

  const canDeletePost = (post: CommunityPost): boolean => {
    if (!gameState.user || !gameState.isAuthenticated) return false;
    
    // Check if user is post creator
    const isCreator = post.userId === gameState.user.id;
    
    // Check if user is admin
    const isAdmin = gameState.user.email && ADMIN_EMAILS.includes(gameState.user.email);
    
    return isCreator || isAdmin;
  };

  const handleDeletePost = async () => {
    if (!deleteDialog.post || !gameState.user) return;
    
    setDeleteDialog(prev => ({ ...prev, isDeleting: true }));
    
    try {
      await communityService.deletePost(
        deleteDialog.post.id!, 
        gameState.user.id
      );
      
      toast({
        title: "✓ Post Deleted",
        description: "Successfully deleted your post"
      });
      
      setDeleteDialog({ isOpen: false, post: null, isDeleting: false });
    } catch (error: any) {
      console.error('Error deleting post:', error);
      
      // Handle 404 - post already deleted
      if (error.message?.includes('404') || error.message?.includes('not found')) {
        toast({
          title: "Already Deleted",
          description: "This post has already been deleted",
          variant: "destructive"
        });
        setDeleteDialog({ isOpen: false, post: null, isDeleting: false });
      } else {
        toast({
          title: "Error",
          description: "Failed to delete post. Please try again.",
          variant: "destructive"
        });
      }
    } finally {
      setDeleteDialog(prev => ({ ...prev, isDeleting: false }));
    }
  };

  const confirmDeletePost = (post: CommunityPost) => {
    setDeleteDialog({ isOpen: true, post, isDeleting: false });
  };

  const viewProfile = (userId: string, username: string) => {
    setSelectedUserId(userId);
    setShowProfile(true);
    
    // Track onboarding progress when viewing another user's profile
    if (gameState.user && userId !== gameState.user.id) {
      localStorage.setItem(`${gameState.user.id}_followed_user`, 'true');
    }
  };

  const closeProfile = () => {
    setShowProfile(false);
    setSelectedUserId(null);
  };

  const handleAddComment = async () => {
    if (!gameState.user || !gameState.isAuthenticated || !selectedPost) {
      toast({
        title: "Sign In Required",
        description: "Please sign in to comment on posts"
      });
      return;
    }

    if (!newComment.trim()) {
      toast({
        title: "Empty Comment",
        description: "Please enter a comment before posting",
        variant: "destructive"
      });
      return;
    }

    setIsAddingComment(true);
    
    try {
      console.log('💬 [UI] Submitting comment:', { postId: selectedPost.id, text: newComment.trim() });
      
      const commentId = await communityService.addComment({
        postId: selectedPost.id!,
        userId: gameState.user.id,
        userName: gameState.user.username,
        content: newComment.trim()
      });

      console.log('✅ [UI] Comment submitted successfully:', commentId);
      console.log('⚡ [UI] Comment will appear via real-time subscription');
      
      // Clear the input
      setNewComment('');
      
      toast({
        title: "✓ Comment Posted!",
        description: "Your comment is now live",
        duration: 2000
      });
    } catch (error) {
      console.error('❌ [UI] Error adding comment:', error);
      toast({
        title: "Error",
        description: "Failed to post comment. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsAddingComment(false);
    }
  };

  const toggleLike = async (post: CommunityPost) => {
    if (!gameState.user || !gameState.isAuthenticated) {
      toast({
        title: "Sign In Required",
        description: "Please sign in to like posts"
      });
      return;
    }

    try {
      // Check if this is a like (not unlike) and if it's not the user's own post
      const wasLiked = post.isLikedByUser;
      const isOwnPost = post.userId === gameState.user.id;
      
      console.log('🔄 [UI] Toggling like for post:', post.id, 'wasLiked:', wasLiked, 'isOwnPost:', isOwnPost);
      console.log('📊 [UI] Current post state:', { likes: post.likesCount, isLikedByUser: post.isLikedByUser });
      
      // Optimistic update
      const optimisticLikes = wasLiked ? post.likesCount - 1 : post.likesCount + 1;
      const optimisticIsLikedByUser = !wasLiked;
      
      setPosts(currentPosts => currentPosts.map(p => 
        p.id === post.id 
          ? { ...p, likesCount: optimisticLikes, isLikedByUser: optimisticIsLikedByUser }
          : p
      ));
      console.log('⚡ [UI] Optimistic update applied:', { optimisticLikes, optimisticIsLikedByUser });
      
      // Use debounced like (reduces Firestore writes)
      await communityService.toggleLikeDebounced(post.id!, gameState.user.id);
      
      console.log('✅ [UI] Like toggled successfully (debounced)');
      
      // Track onboarding progress (only on first like, not unlike)
      if (!wasLiked) {
        localStorage.setItem(`${gameState.user.id}_liked_post`, 'true');
        
        // Show success toast
        toast({
          title: "👍 Liked!",
          description: "Post liked successfully",
          duration: 1500
        });
      }
    } catch (error) {
      console.error('❌ Error toggling like:', error);
      toast({
        title: "Error",
        description: "Failed to like post. Please try again.",
        variant: "destructive"
      });
    }
  };

  const getPostIcon = (type: string) => {
    switch (type) {
      case 'achievement': return <Award className="w-4 h-4 text-yellow-500" />;
      case 'milestone': return <Target className="w-4 h-4 text-green-500" />;
      case 'study': return <BookOpen className="w-4 h-4 text-blue-500" />;
      default: return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  const formatTime = (timestamp: any) => {
    if (!timestamp) return 'Just now';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  const generateMotivationalPosts = (): CommunityPost[] => {
    const samplePosts = [
      {
        username: "Dr. Sarah K.",
        userTitle: "Cardiologist",
        verified: true,
        content: "Just completed Module 3: Arrhythmias! 🎉 The case studies were challenging but so rewarding. Here's a great example of atrial fibrillation I analyzed today. #ECGMaster #Learning #AtrialFibrillation",
        type: "milestone" as const,
        likes: 12,
        comments: 3,
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        image: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDQwMCAxNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMTUwIiBmaWxsPSIjZmZmZmZmIiBzdHJva2U9IiNlNWU1ZTUiLz4KPGC5hdGggZD0iTTAgNzVMMjAgNjVMMzAgNzVMNjAgOTVMOTAgNDVMMTIwIDEyMEwxNTAgMzBMMTgwIDEyMEwyMTAgNzVMMjQwIDUwTDI3MCA5MFozMDAgNjVMMzMwIDc1TDM2MCA1NUwzODAgNzVMNDAwIDc1IiBzdHJva2U9IiNlZjQ0NDQiIHN0cm9rZS13aWR0aD0iMiIgZmlsbD0ibm9uZSIvPgo8dGV4dCB4PSIxMCIgeT0iMjAiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiIgZmlsbD0iIzY2NjY2NiI+U2FtcGxlIEVDRyBUcmFjZTwvdGV4dD4KPC9zdmc+"
      },
      {
        username: "MedStudent Mike",
        userTitle: "Medical Student",
        verified: false,
        content: "Day 15 of my ECG journey! 💪 Finally understanding bundle branch blocks. Thanks to everyone in this community for the support! #StudyStreak #ECG",
        type: "study" as const,
        likes: 8,
        comments: 5,
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000) // 4 hours ago
      },
      {
        username: "Nurse Emma",
        userTitle: "ICU Nurse",
        verified: false,
        content: "🏆 Just earned my 'ECG Expert' badge! From beginner to expert in 3 months. If I can do it, you can too! Check out this perfect sinus rhythm I identified! #Achievement #Motivation #SinusRhythm",
        type: "achievement" as const,
        likes: 25,
        comments: 8,
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
        image: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDQwMCAxNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMTUwIiBmaWxsPSIjZmZmZmZmIiBzdHJva2U9IiNlNWU1ZTUiLz4KPHBhdGggZD0iTTAgNzVMMTAgNzVMMjAgNzBMMzAgNzVMNTAgNDBMNjAgMTIwTDcwIDMwTDgwIDEwMEw5MCA3NUwxMDAgNzVMMTIwIDc1TDEzMCA3NUwxNDAgNzBMMTUwIDc1TDE3MCA0MFExODAgMTIwTDE5MCAzMEwyMDAgMTAwTDIxMCA3NUwyMjAgNzVMMjQwIDc1TDI1MCA3NUwyNjAgNzBMMjcwIDc1TDI5MCA0MEwzMDAgMTIwTDMxMCAzMFEzMjAgMTAwTDMzMCA3NUwzNDAgNzVMMzYwIDc1TDM3MCA3NUwzODAgNzBMNDAwIDc1IiBzdHJva2U9IiMyMmM1NWUiIHN0cm9rZS13aWR0aD0iMiIgZmlsbD0ibm9uZSIvPgo8dGV4dCB4PSIxMCIgeT0iMjAiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiIgZmlsbD0iIzY2NjY2NiI+Tm9ybWFsIFNpbnVzIFJoeXRobTwvdGV4dD4KPC9zdmc+"
      }
    ];

    return samplePosts.map((post, index) => ({
      id: `sample-${index}`,
      userId: `user-${index}`,
      userName: post.username,
      userTitle: post.userTitle,
      verified: post.verified,
      content: post.content,
      type: post.type,
      createdAt: post.timestamp.getTime(),
      updatedAt: post.timestamp.getTime(),
      likesCount: post.likes,
      isLikedByUser: false,
      commentsCount: post.comments,
      hashtags: post.content.match(/#\w+/g) || [],
      imageUrl: post.image || undefined,
      category: 'all'
    }));
  };

  if (showProfile) {
    return <Profile 
      userId={selectedUserId || undefined} 
      onClose={closeProfile}
      onNavigate={(path) => {
        closeProfile();
        // Navigation would be handled by parent component or router
        console.log(`Navigate to: ${path}`);
      }}
    />;
  }

  if (!gameState.isAuthenticated) {
    return (
      <div className="container mx-auto p-4 max-w-2xl">
        <div className="text-center mt-20">
          <Card className="shadow-2xl border-0 bg-white">
            <CardContent className="p-8">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-3">Join the Community!</h2>
              <p className="text-gray-600 text-lg mb-6">
                Share ECG traces, connect with fellow learners, and get motivated by others' achievements.
              </p>
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 mb-6 text-left">
                <h3 className="font-semibold text-gray-900 mb-3">Community Features:</h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <Camera className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">Share ECG traces and medical images</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Heart className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">Share your learning milestones</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <TrendingUp className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">Get motivated by others' progress</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <MessageCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">Connect with study buddies</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Trophy className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">Celebrate achievements together</span>
                  </li>
                </ul>
              </div>
              <Button 
                onClick={() => {
                  toast({
                    title: "Please Sign In",
                    description: "Use the login button in the header to join the community"
                  });
                }}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold py-6 text-lg"
              >
                <Users className="w-5 h-5 mr-2" />
                Sign In to Join Community
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const displayPosts = (() => {
    const basePosts = posts.length > 0 ? posts : generateMotivationalPosts();
    if (activeFilter === 'all') return basePosts;
    return basePosts.filter(post => post.type === activeFilter);
  })();

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="max-w-2xl mx-auto">
        {/* Modern Header with Full-Width Green Gradient */}
        <div className="sticky top-0 z-40 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 shadow-lg">
          <div className="px-4 py-3 flex items-center justify-between gap-3">
            {/* Left: Back + Community Icon */}
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onBack ? onBack() : window.history.back()}
                className="flex-shrink-0 p-2 hover:bg-white/20 rounded-full text-white"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="w-9 h-9 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                <Users className="w-5 h-5 text-white" />
              </div>
            </div>

            {/* Center: Action Icons */}
            <div className="flex items-center gap-2">
              {/* Create Post Button */}
              {gameState.isAuthenticated && (
                <button
                  onClick={() => setShowPostModal(true)}
                  className="w-9 h-9 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-all"
                >
                  <Plus className="w-5 h-5 text-white" />
                </button>
              )}

              {/* Feed Filter Button */}
              <button
                onClick={() => {
                  setActiveFilter('all');
                  toast({ title: "Showing all posts", description: "Feed filter reset" });
                }}
                className="w-9 h-9 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-all"
              >
                <Rss className="w-5 h-5 text-white" />
              </button>

              {/* Social Menu Button */}
              <div className="relative">
                <button
                  onClick={() => setShowSocialMenu(!showSocialMenu)}
                  className="w-9 h-9 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-all"
                >
                  <Share2 className="w-5 h-5 text-white" />
                </button>

                {/* Social Dropdown Menu */}
                {showSocialMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-50"
                  >
                    <div className="p-2 space-y-1">
                      {socialMedia.map((platform) => (
                        <button
                          key={platform.name}
                          onClick={() => {
                            window.open(platform.url, '_blank', 'noopener,noreferrer');
                            setShowSocialMenu(false);
                            toast({
                              title: `Opening ${platform.name}`,
                              description: "Follow us for updates!",
                              duration: 2000
                            });
                          }}
                          className={`w-full bg-gradient-to-r ${platform.gradient} text-white rounded-lg p-2.5 hover:shadow-lg transition-all flex items-center gap-2 justify-center`}
                        >
                          <platform.icon className="w-4 h-4" />
                          <span className="font-semibold text-sm">{platform.name}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
            
            {/* Right: Mascot Avatar */}
            {gameState.isAuthenticated && gameState.user && (
              <button
                onClick={() => {
                  setSelectedUserId(gameState.user!.id);
                  setShowProfile(true);
                }}
                className="flex-shrink-0 w-10 h-10 rounded-full bg-white flex items-center justify-center hover:scale-105 transition-transform shadow-md border-2 border-white/50"
              >
                <img 
                  src="/images/mascots/heart_mascot.png" 
                  alt="Profile" 
                  className="w-7 h-7 object-contain"
                />
              </button>
            )}
            {!gameState.isAuthenticated && <div className="w-9" />}
          </div>
        </div>
        
        {/* Tab Bar - Functional Filters */}
        <div className="bg-white px-4 py-3 border-b border-gray-100">
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button 
              onClick={() => setActiveFilter('all')}
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-full shadow-sm whitespace-nowrap flex-shrink-0 transition-all",
                activeFilter === 'all'
                  ? "bg-gradient-to-r from-[#5DA9FF] to-[#387AFF] text-white"
                  : "bg-[#F2F5FF] text-gray-700 border border-[#E1E7FF] hover:bg-[#E1E7FF]"
              )}
            >
              All Posts
            </button>
            <button 
              onClick={() => setActiveFilter('achievement')}
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-full shadow-sm whitespace-nowrap flex-shrink-0 transition-all",
                activeFilter === 'achievement'
                  ? "bg-gradient-to-r from-[#5DA9FF] to-[#387AFF] text-white"
                  : "bg-[#F2F5FF] text-gray-700 border border-[#E1E7FF] hover:bg-[#E1E7FF]"
              )}
            >
              Achievements
            </button>
            <button 
              onClick={() => setActiveFilter('milestone')}
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-full shadow-sm whitespace-nowrap flex-shrink-0 transition-all",
                activeFilter === 'milestone'
                  ? "bg-gradient-to-r from-[#5DA9FF] to-[#387AFF] text-white"
                  : "bg-[#F2F5FF] text-gray-700 border border-[#E1E7FF] hover:bg-[#E1E7FF]"
              )}
            >
              Milestones
            </button>
            <button 
              onClick={() => setActiveFilter('study')}
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-full shadow-sm whitespace-nowrap flex-shrink-0 transition-all",
                activeFilter === 'study'
                  ? "bg-gradient-to-r from-[#5DA9FF] to-[#387AFF] text-white"
                  : "bg-[#F2F5FF] text-gray-700 border border-[#E1E7FF] hover:bg-[#E1E7FF]"
              )}
            >
              Study Notes
            </button>
            {activeFilter !== 'all' && (
              <button 
                onClick={() => setActiveFilter('all')}
                className="px-3 py-1.5 bg-red-50 text-red-600 text-sm font-medium rounded-full border border-red-200 whitespace-nowrap flex-shrink-0 hover:bg-red-100 transition-all flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Announcements Section */}
        <div className="mx-4 mt-3">
          {announcementsLoading && (
            <div className="text-center py-4 text-gray-500 text-sm">
              Loading announcements...
            </div>
          )}
          {!announcementsLoading && announcements.length === 0 && (
            <div className="text-center py-2 text-gray-400 text-xs">
              No announcements at this time
            </div>
          )}
          {announcements.length > 0 && announcements.map((announcement) => (
            <AnnouncementBanner
              key={announcement.id}
              announcement={announcement}
              onAction={() => handleAnnouncementClick(announcement)}
              onDismiss={() => announcement.id && dismissAnnouncement(announcement.id)}
              onView={() => announcement.id && trackView(announcement.id)}
            />
          ))}
        </div>

        {/* Posts Feed */}
        <div className="px-4 space-y-4 pb-20">
        {loading ? (
          <>
            {/* Loading Message */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <motion.div
                animate={{ 
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full shadow-2xl"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  <Activity className="w-5 h-5 text-white" />
                </motion.div>
                <span className="text-sm font-semibold text-white">Loading amazing cases...</span>
              </motion.div>
            </motion.div>
            
            {/* Skeleton Cards */}
            {[1, 2, 3].map(i => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-lg p-4 overflow-hidden relative border border-gray-100"
              >
                {/* Animated shimmer effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-100/50 to-transparent"
                  animate={{ x: [-500, 500] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                />
                
                <div className="flex gap-3 relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400 rounded-full animate-pulse" />
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="h-4 bg-gradient-to-r from-blue-200 via-purple-200 to-pink-200 rounded w-24 animate-pulse" />
                      <div className="h-3 bg-gradient-to-r from-gray-200 to-gray-300 rounded w-16 animate-pulse" />
                    </div>
                    <div className="space-y-2">
                      <div className="h-4 bg-gradient-to-r from-blue-100 to-purple-100 rounded w-full animate-pulse" />
                      <div className="h-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded w-3/4 animate-pulse" />
                    </div>
                    <div className="h-48 bg-gradient-to-br from-blue-200 via-purple-200 to-pink-200 rounded-2xl animate-pulse shadow-lg" />
                  </div>
                </div>
              </motion.div>
            ))}
          </>
        ) : (
          <>
            {displayPosts.map((post, index) => (
              <motion.div 
                key={post.id} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ 
                  duration: 0.3,
                  delay: Math.min(index * 0.05, 0.3),
                  ease: [0.4, 0, 0.2, 1]
                }}
                className={cn(
                  "bg-white rounded-2xl p-5 border border-gray-50 transition-all duration-200 ease-out hover:scale-[1.01] active:scale-[0.99]",
                  // Elevated shadow for educational/achievement posts
                  post.content.toLowerCase().includes('passed') || 
                  post.content.toLowerCase().includes('algorithm') ||
                  post.content.toLowerCase().includes('completed') ||
                  post.content.toLowerCase().includes('rhythm')
                    ? "shadow-[0_8px_24px_rgba(59,130,246,0.15)]" 
                    : "shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.1)]"
                )}
              >
                {/* Post Header */}
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 flex-shrink-0">
                    {post.userAvatar ? (
                      <img 
                        src={post.userAvatar} 
                        alt={post.userName} 
                        className="w-full h-full rounded-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                    ) : null}
                    <div className={`w-full h-full bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center ${post.userAvatar ? 'hidden' : ''}`}>
                      <span className="text-white font-semibold text-sm">
                        {post.userName[0]?.toUpperCase() || 'U'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => viewProfile(post.userId, post.userName)}
                        className="font-bold text-gray-900 truncate hover:text-blue-600 transition-colors duration-200 ease-out"
                      >
                        {post.userName}
                      </button>
                      {post.verified && <Verified className="w-4 h-4 text-blue-500" />}
                      
                      {/* User's Top Badge */}
                      {post.userId && <UserBadgeMini userId={post.userId} />}
                      
                      {/* Category Badge */}
                      {post.category && post.category !== 'all' && (
                        <CategoryBadgeDisplay category={post.category} size="sm" />
                      )}
                      
                      {/* Educational badges for achievement posts */}
                      {post.content.toLowerCase().includes('passed') && post.content.toLowerCase().includes('algorithm') && (
                        <Badge className="text-[10px] px-2 py-0.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0">
                          <CheckCircle2 className="w-3 h-3 mr-1" /> Algorithm Passed
                        </Badge>
                      )}
                      {(post.content.toLowerCase().includes('rhythm') || post.content.toLowerCase().includes('identified')) && (
                        <Badge className="text-[10px] px-2 py-0.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white border-0">
                          <Activity className="w-3 h-3 mr-1" /> Rhythm ID
                        </Badge>
                      )}
                      {post.content.toLowerCase().includes('completed') && post.content.toLowerCase().includes('lesson') && (
                        <Badge className="text-[10px] px-2 py-0.5 bg-gradient-to-r from-purple-500 to-pink-600 text-white border-0">
                          <BookOpen className="w-3 h-3 mr-1" /> Lesson Complete
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-gray-500">{formatTime(post.createdAt)}</span>
                  </div>
                </div>

                {/* Post Content - with link detection and YouTube embeds */}
                <div 
                  onClick={() => {
                    setSelectedPost(post);
                    setComments([]);
                  }}
                  className="cursor-pointer"
                >
                  <RichTextContent 
                    content={post.content}
                    showYouTubeEmbeds={true}
                    className="mb-3"
                  />
                </div>

                {/* ECG Image */}
                {post.imageUrl && (
                  <div className="mb-4 relative">
                    <img
                      src={post.imageUrl}
                      alt="ECG or medical content"
                      className="w-full h-48 object-cover rounded-[20px] shadow-sm cursor-pointer"
                      onClick={() => window.open(post.imageUrl, '_blank')}
                    />
                    {/* ECG Tag */}
                    <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 flex items-center gap-1">
                      <Activity className="w-3 h-3 text-blue-500" />
                      <span className="text-xs text-gray-700 font-medium">ECG</span>
                    </div>
                  </div>
                )}

                {/* Reaction Buttons */}
                <div className="flex items-center gap-3.5">
                  <Button
                    onClick={() => toggleLike(post)}
                    variant="ghost"
                    size="sm"
                    className={cn(
                      "flex items-center gap-2 hover:bg-gray-50 px-2 py-1.5 h-auto rounded-lg shadow-sm transition-all",
                      post.isLikedByUser && "text-red-500"
                    )}
                  >
                    <Heart 
                      className={cn(
                        "w-5 h-5",
                        post.isLikedByUser && "fill-current text-red-500"
                      )} 
                    />
                    <span className="text-sm font-medium">{post.likesCount || 0}</span>
                  </Button>

                  <Button
                    onClick={() => {
                      setSelectedPost(post);
                      setComments([]);
                    }}
                    variant="ghost"
                    size="sm"
                    className="flex items-center gap-2 hover:bg-gray-50 px-2 py-1.5 h-auto rounded-lg shadow-sm transition-all"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span className="text-sm font-medium">{post.commentsCount || 0}</span>
                  </Button>

                  <Button
                    onClick={() => sharePost(post)}
                    variant="ghost"
                    size="sm"
                    className="flex items-center gap-2 hover:bg-gray-50 px-2 py-1.5 h-auto rounded-lg shadow-sm transition-all"
                  >
                    <Share2 className="w-5 h-5" />
                  </Button>
                  
                  {canDeletePost(post) && (
                    <Button
                      onClick={() => confirmDeletePost(post)}
                      variant="ghost"
                      size="sm"
                      className="flex items-center gap-2 hover:bg-red-50 px-2 py-1.5 h-auto rounded-lg shadow-sm transition-all text-red-500 ml-auto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </motion.div>
            ))}
          </>
        )}

        {!loading && posts.length === 0 && (
          <div className="bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] p-8 text-center">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Activity className="w-8 h-8 text-blue-500" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              Start the Conversation!
            </h3>
            <p className="text-gray-600 text-sm max-w-xs mx-auto">
              Be the first to share your ECG learning journey with the community.
            </p>
          </div>
        )}
        </div>
      
        {/* Post Detail Modal */}
        {selectedPost && (
        <Dialog open={!!selectedPost} onOpenChange={() => setSelectedPost(null)}>
          <DialogContent className="sm:max-w-2xl max-h-[80vh] flex flex-col z-50 bg-white border shadow-xl">
            <DialogHeader>
              <DialogTitle className="text-left flex items-center gap-3">
                <div className="w-10 h-10 flex-shrink-0">
                  {selectedPost.userAvatar ? (
                    <img 
                      src={selectedPost.userAvatar} 
                      alt={selectedPost.userName} 
                      className="w-full h-full rounded-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                  ) : null}
                  <div className={`w-full h-full bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center ${selectedPost.userAvatar ? 'hidden' : ''}`}>
                    <span className="text-white font-semibold text-sm">
                      {selectedPost.userName?.[0]?.toUpperCase() || 'U'}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-gray-900">{selectedPost.userName}</div>
                  <div className="text-xs text-gray-500">{formatTime(selectedPost.createdAt)}</div>
                </div>
              </DialogTitle>
            </DialogHeader>
            
            <div className="flex-1 overflow-y-auto space-y-4">
              {/* Post Content - with link detection and YouTube embeds */}
              <RichTextContent 
                content={selectedPost.content}
                showYouTubeEmbeds={true}
              />
              
              {/* Post Image */}
              {selectedPost.imageUrl && (
                <div className="rounded-lg overflow-hidden">
                  <img
                    src={selectedPost.imageUrl}
                    alt="Post image"
                    className="w-full max-h-64 object-cover"
                  />
                </div>
              )}
              
              {/* Post Stats */}
              <div className="flex items-center gap-6 py-3 border-y border-gray-100">
                <div className="flex items-center gap-2">
                  <Heart className={cn(
                    "w-5 h-5",
                    selectedPost.isLikedByUser && "fill-current text-red-500"
                  )} />
                  <span className="text-sm font-medium">{selectedPost.likesCount} likes</span>
                </div>
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-blue-500" />
                  <span className="text-sm font-medium">{selectedPost.commentsCount} comments</span>
                </div>
              </div>
              
              {/* Comments Section */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900">Comments</h3>
                
                {/* Add Comment Form - Only for authenticated users */}
                {gameState.isAuthenticated && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-semibold text-xs">
                          {gameState.user?.username?.[0]?.toUpperCase() || 'U'}
                        </span>
                      </div>
                      <div className="flex-1">
                        <textarea
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          placeholder="Write a comment..."
                          className="w-full h-16 p-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-gray-50 focus:bg-white transition-colors duration-200"
                        />
                        <div className="flex justify-end mt-2">
                          <Button
                            onClick={handleAddComment}
                            disabled={!newComment.trim() || isAddingComment}
                            size="sm"
                            className="bg-blue-500 hover:bg-blue-600 text-white rounded-full px-4 py-2 text-xs font-medium transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isAddingComment ? (
                              <>
                                <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent mr-1" />
                                Posting...
                              </>
                            ) : (
                              <>
                                <Send className="w-3 h-3 mr-1" />
                                Post
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Existing Comments */}
                <div className="space-y-3">
                  {comments.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <MessageCircle className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                      <p className="text-sm">No comments yet. Be the first to comment!</p>
                      {!gameState.isAuthenticated && (
                        <p className="text-xs mt-1">
                          <button 
                            onClick={() => {
                              setSelectedPost(null);
                              setShowSignInDialog(true);
                            }}
                            className="text-blue-500 hover:underline"
                          >
                            Sign in
                          </button> to join the conversation
                        </p>
                      )}
                    </div>
                  ) : (
                    comments.map((comment) => (
                      <div key={comment.id} className="flex gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-semibold text-xs">
                            {comment.userName?.[0]?.toUpperCase() || 'U'}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="bg-gray-50 rounded-lg px-3 py-2">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-sm text-gray-900">{comment.userName}</span>
                              <span className="text-xs text-gray-500">{formatTime(comment.createdAt)}</span>
                            </div>
                            <p className="text-sm text-gray-800">{comment.content}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
      
      {/* Sign In Dialog */}
      <Dialog open={showSignInDialog} onOpenChange={setShowSignInDialog}>
        <DialogContent className="sm:max-w-md mx-4">
          <DialogHeader>
            <DialogTitle className="text-center text-lg sm:text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Join the Community! 🚀
            </DialogTitle>
            <DialogDescription className="text-center text-gray-600 mt-2 text-sm sm:text-base px-2">
              Sign in to share your ECG learning journey, connect with other learners, and earn gems for helpful contributions!
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 pt-2 sm:pt-4">
            <div className="text-center space-y-3">
              <div className="flex justify-center space-x-3 sm:space-x-6 text-xs sm:text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Heart className="w-3 h-3 sm:w-4 sm:h-4 text-red-500" />
                  <span className="hidden sm:inline">Like posts</span>
                  <span className="sm:hidden">Like</span>
                </span>
                <span className="flex items-center gap-1">
                  <Camera className="w-3 h-3 sm:w-4 sm:h-4 text-blue-500" />
                  <span className="hidden sm:inline">Share content</span>
                  <span className="sm:hidden">Share</span>
                </span>
                <span className="flex items-center gap-1">
                  <Award className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-500" />
                  <span className="hidden sm:inline">Earn gems</span>
                  <span className="sm:hidden">Gems</span>
                </span>
              </div>
              
              <Button
                onClick={handleSignIn}
                disabled={isSigningIn}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-medium py-2.5 shadow-lg transition-all duration-200 text-sm sm:text-base"
              >
                {isSigningIn ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                    <span className="hidden sm:inline">Signing In...</span>
                    <span className="sm:hidden">Signing...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-2" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    <span className="hidden sm:inline">Sign in with Google</span>
                    <span className="sm:hidden">Sign in</span>
                  </>
                )}
              </Button>
              
              <p className="text-xs text-gray-500 px-2">
                <span className="hidden sm:inline">By signing in, you agree to our terms and can start earning gems and badges!</span>
                <span className="sm:hidden">Earn gems and badges when you sign in!</span>
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={shareDialog.isOpen} onOpenChange={() => setShareDialog({ isOpen: false, post: null })}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto p-3 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg">Share Post</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Share this post to your favorite social media platform
            </DialogDescription>
          </DialogHeader>
          {shareDialog.post && (
            <div className="space-y-3">
              {/* Social Share Buttons */}
              <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                <Button
                  onClick={() => shareToInstagram(shareDialog.post!)}
                  className="justify-center sm:justify-start bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 hover:from-purple-600 hover:via-pink-600 hover:to-orange-600 text-white text-xs sm:text-sm py-2 h-auto"
                  size="sm"
                >
                  <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1" />
                  <span className="hidden xs:inline">Instagram</span>
                  <span className="xs:hidden">Insta</span>
                </Button>

                <Button
                  onClick={() => shareToWhatsApp(shareDialog.post!)}
                  className="justify-center sm:justify-start bg-green-500 hover:bg-green-600 text-white text-xs sm:text-sm py-2 h-auto"
                  size="sm"
                >
                  <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1" />
                  <span className="hidden xs:inline">WhatsApp</span>
                  <span className="xs:hidden">WA</span>
                </Button>
                
                <Button
                  onClick={() => shareToTwitter(shareDialog.post!)}
                  className="justify-center sm:justify-start bg-sky-500 hover:bg-sky-600 text-white text-xs sm:text-sm py-2 h-auto"
                  size="sm"
                >
                  <Twitter className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1" />
                  Twitter
                </Button>
                
                <Button
                  onClick={() => shareToLinkedIn(shareDialog.post!)}
                  className="justify-center sm:justify-start bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm py-2 h-auto"
                  size="sm"
                >
                  <Linkedin className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1" />
                  LinkedIn
                </Button>
                
                <Button
                  onClick={() => shareToFacebook(shareDialog.post!)}
                  className="justify-center sm:justify-start bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm py-2 h-auto col-span-2"
                  size="sm"
                >
                  <Facebook className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1" />
                  Facebook
                </Button>
              </div>

              <Button
                onClick={() => copyPostLink(shareDialog.post!)}
                variant="outline"
                className="w-full text-xs sm:text-sm py-2 h-auto"
                size="sm"
              >
                <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1" />
                Copy Post Text
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.isOpen} onOpenChange={(open) => {
        if (!deleteDialog.isDeleting) {
          setDeleteDialog({ isOpen: open, post: deleteDialog.post, isDeleting: false });
        }
      }}>
        <DialogContent className="sm:max-w-md z-50 bg-white border shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-left flex items-center gap-2 text-red-600">
              <Trash2 className="w-5 h-5" />
              Delete Post
            </DialogTitle>
            <DialogDescription className="text-gray-600">
              Are you sure you want to delete this post? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          
          {deleteDialog.post && gameState.user && (
            <div className="space-y-3 px-6 pb-2">
              <div className="bg-gray-100 p-3 rounded-lg">
                <p className="text-sm text-gray-700 line-clamp-3">
                  {deleteDialog.post.content}
                </p>
              </div>
            </div>
          )}
          
          <div className="flex gap-3 mt-4">
            <Button
              onClick={() => setDeleteDialog({ isOpen: false, post: null, isDeleting: false })}
              variant="outline"
              disabled={deleteDialog.isDeleting}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeletePost}
              disabled={deleteDialog.isDeleting}
              variant="destructive"
              className="flex-1"
            >
              {deleteDialog.isDeleting ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Deleting...
                </div>
              ) : (
                "Delete Post"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Post Creation Modal */}
      <Dialog open={showPostModal} onOpenChange={setShowPostModal}>
        <DialogContent className="w-[calc(100vw-2rem)] max-w-[650px] p-0 gap-0 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 border-2 border-blue-200 shadow-2xl overflow-hidden">
          {/* Gradient Header */}
          <div className="relative bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 px-4 sm:px-6 py-3 sm:py-4">
            <DialogHeader className="relative z-10">
              <DialogTitle className="text-lg sm:text-2xl font-bold text-white flex items-center gap-2 sm:gap-3">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
                </motion.div>
                Share Your Case
              </DialogTitle>
              <p className="text-blue-100 text-xs sm:text-sm mt-1">Share your medical insights with the community</p>
            </DialogHeader>
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-white/10 rounded-full -mr-12 sm:-mr-16 -mt-12 sm:-mt-16" />
            <div className="absolute bottom-0 left-0 w-16 h-16 sm:w-24 sm:h-24 bg-white/10 rounded-full -ml-8 sm:-ml-12 -mb-8 sm:-mb-12" />
          </div>

          {/* Content Area */}
          <div className="p-4 sm:p-6 space-y-4 sm:space-y-5 max-h-[70vh] overflow-y-auto">
            <div className="flex gap-3 sm:gap-4">
              <div className="relative flex-shrink-0">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg ring-2 sm:ring-4 ring-white">
                  {gameState.user?.avatar ? (
                    <img 
                      src={gameState.user.avatar} 
                      alt="" 
                      className="w-full h-full rounded-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const parent = e.currentTarget.parentElement;
                        if (parent) {
                          const initial = gameState.user?.username?.[0]?.toUpperCase() || 'U';
                          parent.innerHTML = `<span class="text-white font-bold text-base sm:text-lg">${initial}</span>`;
                        }
                      }}
                    />
                  ) : (
                    <span className="text-white font-bold text-base sm:text-lg">
                      {gameState.user?.username?.[0]?.toUpperCase() || 'U'}
                    </span>
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full border-2 border-white" />
              </div>
              
              <div className="flex-1 min-w-0">
                <textarea
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  placeholder="Share your case... What did you learn today?"
                  className="w-full p-3 sm:p-4 border-2 border-blue-200 bg-white rounded-xl sm:rounded-2xl resize-none focus:outline-none focus:border-purple-400 focus:ring-2 sm:focus:ring-4 focus:ring-purple-100 text-sm sm:text-base placeholder-gray-400 font-medium shadow-sm transition-all"
                  rows={4}
                  maxLength={280}
                  autoFocus
                />
                
                {/* Category Selector */}
                <div className="mt-3 sm:mt-4">
                  <CategoryBadgeSelector
                    selectedCategory={selectedCategory}
                    onSelectCategory={setSelectedCategory}
                  />
                </div>
                
                {imagePreviewUrl && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mt-3 sm:mt-4 relative"
                  >
                    <img
                      src={imagePreviewUrl}
                      alt="Preview"
                      className="w-full h-40 sm:h-56 object-cover rounded-xl sm:rounded-2xl border-2 border-blue-200 shadow-lg"
                    />
                    <Button
                      onClick={removeImage}
                      className="absolute top-2 sm:top-3 right-2 sm:right-3 w-8 h-8 sm:w-10 sm:h-10 rounded-full p-0 bg-red-500 hover:bg-red-600 text-white shadow-xl"
                      size="sm"
                    >
                      <X className="w-4 h-4 sm:w-5 sm:h-5" />
                    </Button>
                  </motion.div>
                )}
                
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-3 sm:mt-4 bg-white/80 backdrop-blur-sm rounded-xl p-2.5 sm:p-3 border border-blue-100">
                  <div className="flex items-center justify-between sm:justify-start gap-3 sm:gap-4">
                    <input
                      type="file"
                      id="modal-image-upload"
                      accept="image/*"
                      onChange={handleImageSelect}
                      className="hidden"
                      disabled={!!selectedImage}
                    />
                    <label
                      htmlFor="modal-image-upload"
                      className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 cursor-pointer transition-all shadow-md hover:shadow-lg hover:scale-105 flex-shrink-0"
                    >
                      <ImagePlus className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                    </label>
                    <div className="flex items-center gap-2">
                      <div className={`text-xs font-bold px-2.5 sm:px-3 py-1 rounded-full ${
                        newPost.length > 250 ? 'bg-red-100 text-red-600' : 
                        newPost.length > 200 ? 'bg-yellow-100 text-yellow-600' : 
                        'bg-blue-100 text-blue-600'
                      }`}>
                        {newPost.length}/280
                      </div>
                    </div>
                  </div>
                  
                  <Button
                    onClick={createPost}
                    disabled={(!newPost.trim() && !selectedImage) || isPosting || isUploadingImage}
                    className="w-full sm:w-auto rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 text-white font-bold px-6 sm:px-8 py-2.5 sm:py-3 h-auto text-sm sm:text-base shadow-xl hover:shadow-2xl hover:scale-105 transition-all"
                  >
                    {isUploadingImage || isPosting ? (
                      <div className="flex items-center gap-2">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white/40 border-t-white rounded-full"
                        />
                        {isUploadingImage ? 'Uploading...' : 'Posting...'}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Send className="w-4 h-4 sm:w-5 sm:h-5" />
                        Post Case
                      </div>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Floating Action Button */}
      {location.pathname === '/community' && gameState.isAuthenticated && !showPostModal && (
        <div className="fixed bottom-24 left-6 z-50">
          {/* Pulsing ring */}
          <motion.div
            className="absolute inset-0 w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full opacity-75"
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.75, 0.3, 0.75]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.15, rotate: 90 }}
            whileTap={{ scale: 0.85 }}
            onClick={() => setShowPostModal(true)}
            className="relative w-12 h-12 bg-gradient-to-br from-blue-500 via-blue-600 to-purple-600 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 text-white rounded-full shadow-2xl flex items-center justify-center border-2 border-white"
          >
            <Plus className="w-6 h-6" strokeWidth={2.5} />
          </motion.button>
        </div>
      )}
      </div>
    </div>
  );
};

export default Community;

