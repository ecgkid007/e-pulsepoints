import { auth } from '@/firebase';
import { PostCategory } from '@/types/postCategories';

// Worker API URL
const WORKER_URL = 'https://ecgkid-community-upload.rajkalalereddy.workers.dev';

export interface CommunityPost {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  userTitle?: string;
  verified: boolean;
  content: string;
  type: string;
  category: PostCategory | 'all';
  imageUrl?: string;
  likesCount: number;
  commentsCount: number;
  hashtags: string[];
  createdAt: number;
  updatedAt: number;
  isLikedByUser?: boolean;
}

export interface CommunityComment {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  likesCount: number;
  createdAt: number;
  isLikedByUser?: boolean;
}

export interface UserProfile {
  userId: string;
  userName: string;
  displayName?: string;
  prefix?: string;
  avatar?: string;
  bio?: string;
  title?: string;
  institution?: string;
  verified: boolean;
  joinDate: number;
  postsCount: number;
  followersCount: number;
  followingCount: number;
  streak: number;
  completedModules: number;
}

class CommunityService {
  // Caching
  private postCache: Map<string, { posts: CommunityPost[], timestamp: number }> = new Map();
  private commentsCache: Map<string, { comments: CommunityComment[], timestamp: number }> = new Map();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes
  
  // Debouncing
  private pendingLikes: Map<string, { postId: string; userId: string; timer: any }> = new Map();
  private pendingCommentLikes: Map<string, { commentId: string; userId: string; timer: any }> = new Map();
  
  // Helper to get current user ID
  private getCurrentUserId(): string | null {
    return auth.currentUser?.uid || null;
  }
  
  // Helper to get user display name
  private async getUserDisplayName(): Promise<string> {
    const user = auth.currentUser;
    return user?.displayName || user?.email?.split('@')[0] || 'Anonymous';
  }

  /**
   * Get Firebase ID token for authenticated requests
   * WHY: Cloudflare Worker needs to verify user identity via Firebase Admin SDK
   * Returns null if user not authenticated (for guest access to read-only endpoints)
   */
  private async getAuthToken(): Promise<string | null> {
    try {
      const user = auth.currentUser;
      if (!user) {
        console.log('🔓 No authenticated user - guest access');
        return null;
      }
      
      const token = await user.getIdToken();
      console.log('🔐 Got Firebase ID token for user:', user.uid);
      return token;
    } catch (error) {
      console.error('❌ Error getting Firebase ID token:', error);
      return null;
    }
  }

  /**
   * Build headers for authenticated API requests
   * WHY: Cloudflare Worker needs Authorization header to verify user identity
   */
  private async getAuthHeaders(): Promise<Record<string, string>> {
    const token = await this.getAuthToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
  }

  // Image upload to R2 via Cloudflare Worker
  async uploadImage(file: File, userId: string): Promise<string> {
    try {
      // Compress the image before uploading
      const compressedFile = await this.compressImage(file);
      
      // 1. Get upload URL from Cloudflare Worker
      const response = await fetch(`${WORKER_URL}/generate-upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          userId: userId,
          imageType: 'post'
        })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to get upload URL');
      }
      
      const { uploadUrl, imageUrl } = await response.json();
      
      // 2. Upload compressed image to R2
      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': compressedFile.type || 'image/webp'
        },
        body: compressedFile
      });
      
      if (!uploadResponse.ok) {
        throw new Error('Failed to upload image to R2');
      }
      
      // 3. Return CDN URL
      console.log('✅ Image uploaded to R2:', imageUrl);
      return imageUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  }

  // Image compression utility
  private async compressImage(file: File, maxWidth = 600, maxHeight = 600, quality = 0.7): Promise<File> {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const img = new Image();
      
      img.onload = () => {
        let { width, height } = img;
        
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);
        
        const outputType = this.supportsWebP() ? 'image/webp' : 'image/jpeg';
        
        canvas.toBlob((blob) => {
          if (blob) {
            const compressedFile = new File([blob], file.name, {
              type: outputType,
              lastModified: Date.now()
            });
            resolve(compressedFile);
          } else {
            resolve(file);
          }
        }, outputType, quality);
      };
      
      img.src = URL.createObjectURL(file);
    });
  }

  private supportsWebP(): boolean {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    return canvas.toDataURL('image/webp').indexOf('webp') > 0;
  }

  // Posts
  async createPost(postData: {
    userId: string;
    userName: string;
    userAvatar?: string;
    userTitle?: string;
    verified?: boolean;
    content: string;
    type?: string;
    category?: string;
    imageUrl?: string;
    hashtags?: string[];
  }): Promise<CommunityPost> {
    try {
      console.log('📝 Creating post...');
      
      // Get auth headers (includes Firebase ID token)
      const headers = await this.getAuthHeaders();
      
      // WHY: Send only content data, NOT user identity
      // Worker will extract userId, userName, avatar from verified Firebase token
      const requestBody = {
        content: postData.content,
        type: postData.type || 'general',
        category: postData.category || 'all',
        imageUrl: postData.imageUrl,
        hashtags: postData.hashtags || [],
      };
      
      console.log('📤 Request:', { url: `${WORKER_URL}/posts`, body: requestBody });
      
      const response = await fetch(`${WORKER_URL}/posts`, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody)
      });
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('❌ Post creation failed:', response.status, error);
        throw new Error(error.error || `Failed to create post (${response.status})`);
      }
      
      const { post } = await response.json();
      console.log('✅ Post created:', post.id);
      
      // Clear cache
      this.clearCache();
      
      return post;
    } catch (error) {
      console.error('❌ Error creating post:', error);
      throw error;
    }
  }

  async getPosts(limit = 20, offset = 0): Promise<CommunityPost[]> {
    try {
      // Check cache first
      const cacheKey = `feed-${limit}-${offset}`;
      const cached = this.postCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
        console.log('💾 Serving posts from cache');
        return cached.posts;
      }
      
      const userId = this.getCurrentUserId();
      const url = new URL(`${WORKER_URL}/posts`);
      url.searchParams.set('limit', String(limit));
      url.searchParams.set('offset', String(offset));
      if (userId) url.searchParams.set('userId', userId);
      
      const response = await fetch(url.toString());
      
      if (!response.ok) {
        throw new Error('Failed to fetch posts');
      }
      
      const { posts } = await response.json();
      
      // Cache results
      this.postCache.set(cacheKey, { posts, timestamp: Date.now() });
      
      return posts;
    } catch (error) {
      console.error('Error fetching posts:', error);
      return [];
    }
  }

  async deletePost(postId: string, userId: string): Promise<void> {
    try {
      console.log('🗑️ Deleting post:', postId);
      
      // Get auth headers with Firebase token
      const headers = await this.getAuthHeaders();
      
      const response = await fetch(`${WORKER_URL}/posts/${postId}`, {
        method: 'DELETE',
        headers
      });
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('❌ Delete post failed:', response.status, error);
        throw new Error(error.error || `Failed to delete post (${response.status})`);
      }
      
      // Clear cache
      this.clearCache();
      
      console.log('✅ Post deleted successfully');
    } catch (error) {
      console.error('❌ Error deleting post:', error);
      throw error;
    }
  }

  // Comments
  async getComments(postId: string): Promise<CommunityComment[]> {
    try {
      // Check cache first
      const cached = this.commentsCache.get(postId);
      if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
        console.log('💾 Serving comments from cache');
        return cached.comments;
      }
      
      const userId = this.getCurrentUserId();
      const url = new URL(`${WORKER_URL}/posts/${postId}/comments`);
      if (userId) url.searchParams.set('userId', userId);
      
      const response = await fetch(url.toString());
      
      if (!response.ok) {
        throw new Error('Failed to fetch comments');
      }
      
      const { comments } = await response.json();
      
      // Cache results
      this.commentsCache.set(postId, { comments, timestamp: Date.now() });
      
      return comments;
    } catch (error) {
      console.error('Error fetching comments:', error);
      return [];
    }
  }

  async addComment(commentData: {
    postId: string;
    userId: string;
    userName: string;
    userAvatar?: string;
    content: string;
  }): Promise<CommunityComment> {
    try {
      console.log('💬 Creating comment for post:', commentData.postId);
      
      // Get auth headers (includes Firebase ID token)
      const headers = await this.getAuthHeaders();
      
      // WHY: Send only content, NOT user identity
      // Worker will extract userId, userName, avatar from verified token
      const requestBody = {
        content: commentData.content,
      };
      
      console.log('📤 Request:', { url: `${WORKER_URL}/posts/${commentData.postId}/comments`, body: requestBody });
      
      const response = await fetch(`${WORKER_URL}/posts/${commentData.postId}/comments`, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody)
      });
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('❌ Comment creation failed:', response.status, error);
        throw new Error(error.error || `Failed to add comment (${response.status})`);
      }
      
      const { comment } = await response.json();
      console.log('✅ Comment created:', comment.id);
      
      // Clear comments cache for this post
      this.commentsCache.delete(commentData.postId);
      // Clear posts cache to update comment count
      this.clearCache();
      
      return comment;
    } catch (error) {
      console.error('❌ Error adding comment:', error);
      throw error;
    }
  }

  // Likes
  async toggleLikeDebounced(postId: string, userId: string): Promise<void> {
    const key = `${postId}-${userId}`;
    
    const existing = this.pendingLikes.get(key);
    if (existing) {
      clearTimeout(existing.timer);
    }
    
    const timer = setTimeout(async () => {
      await this.toggleLike(postId, userId);
      this.pendingLikes.delete(key);
    }, 1000);
    
    this.pendingLikes.set(key, { postId, userId, timer });
  }
  
  async toggleLike(postId: string, userId: string): Promise<void> {
    try {
      console.log('🔄 Toggling like for post:', postId);
      
      // Get auth headers
      const headers = await this.getAuthHeaders();
      
      const response = await fetch(`${WORKER_URL}/posts/${postId}/like`, {
        method: 'POST',
        headers,
        body: JSON.stringify({}) // Empty body, user from token
      });
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('❌ Toggle like failed:', response.status, error);
        throw new Error(error.error || `Failed to toggle like (${response.status})`);
      }
      
      const { liked } = await response.json();
      
      // Clear cache
      this.clearCache();
      
      console.log(`✅ ${liked ? 'Liked' : 'Unliked'} post`);
    } catch (error) {
      console.error('❌ Error toggling like:', error);
      throw error;
    }
  }

  async toggleCommentLikeDebounced(commentId: string, userId: string): Promise<void> {
    const key = `${commentId}-${userId}`;
    
    const existing = this.pendingCommentLikes.get(key);
    if (existing) {
      clearTimeout(existing.timer);
    }
    
    const timer = setTimeout(async () => {
      await this.toggleCommentLike(commentId, userId);
      this.pendingCommentLikes.delete(key);
    }, 1000);
    
    this.pendingCommentLikes.set(key, { commentId, userId, timer });
  }
  
  async toggleCommentLike(commentId: string, userId: string): Promise<void> {
    try {
      console.log('💓 Toggling comment like:', commentId);
      
      // Get auth headers with Firebase token
      const headers = await this.getAuthHeaders();
      
      const response = await fetch(`${WORKER_URL}/comments/${commentId}/like`, {
        method: 'POST',
        headers,
        body: JSON.stringify({}) // Empty body, user from token
      });
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('❌ Toggle comment like failed:', response.status, error);
        throw new Error(error.error || `Failed to toggle comment like (${response.status})`);
      }
      
      const { liked } = await response.json();
      
      // Clear comments cache
      this.commentsCache.clear();
      
      console.log(`✅ ${liked ? 'Liked' : 'Unliked'} comment`);
    } catch (error) {
      console.error('❌ Error toggling comment like:', error);
      throw error;
    }
  }

  // Real-time simulation with polling
  subscribeToFeed(callback: (posts: CommunityPost[]) => void, limitCount = 20): () => void {
    console.log('📡 Starting feed polling...');
    
    // Initial load
    this.getPosts(limitCount).then(callback);
    
    // Poll every 30 seconds for updates
    const interval = setInterval(async () => {
      const posts = await this.getPosts(limitCount);
      callback(posts);
    }, 30000);
    
    // Return cleanup function
    return () => {
      console.log('🛑 Stopping feed polling');
      clearInterval(interval);
    };
  }

  subscribeToComments(postId: string, callback: (comments: CommunityComment[]) => void): () => void {
    // Initial load
    this.getComments(postId).then(callback);
    
    // Poll every 10 seconds for new comments
    const interval = setInterval(async () => {
      const comments = await this.getComments(postId);
      callback(comments);
    }, 10000);
    
    return () => clearInterval(interval);
  }

  // Cache management
  clearCache(): void {
    this.postCache.clear();
    this.commentsCache.clear();
    console.log('💾 Cache cleared');
  }

  // Legacy methods (simplified, no Firestore)
  async createAchievementPost(userId: string, username: string, achievement: any): Promise<void> {
    let content = '';
    let hashtags = ['#Achievement'];

    switch (achievement.type) {
      case 'module_completion':
        content = `🎉 Just completed ${achievement.moduleName}! Another step closer to becoming an ECG expert!`;
        hashtags.push('#Learning', '#ECGMaster');
        break;
      case 'streak':
        content = `🔥 ${achievement.days} day study streak! Consistency is key to mastering ECG analysis!`;
        hashtags.push('#StudyStreak', '#Consistency');
        break;
      case 'badge_earned':
        content = `🏆 Earned the "${achievement.badgeName}" badge! Hard work pays off!`;
        hashtags.push('#Badge', '#Progress');
        break;
      case 'level_up':
        content = `⬆️ Level ${achievement.level} achieved! Each level brings new knowledge and skills!`;
        hashtags.push('#LevelUp', '#Growth');
        break;
      default:
        content = `🌟 Achieved something amazing in my ECG learning journey!`;
        hashtags.push('#Progress');
    }

    await this.createPost({
      userId,
      userName: username,
      content,
      type: 'achievement',
      hashtags
    });
  }

  async createStudyMilestone(userId: string, username: string, milestone: any): Promise<void> {
    let content = '';
    let hashtags = ['#Milestone', '#Study'];

    if (milestone.type === 'hours_studied') {
      content = `📚 Reached ${milestone.hours} hours of study time! Knowledge builds with every hour!`;
      hashtags.push('#StudyTime', '#Dedication');
    } else if (milestone.type === 'questions_answered') {
      content = `❓ Answered ${milestone.count} questions correctly! Practice makes perfect!`;
      hashtags.push('#Practice', '#Questions');
    } else if (milestone.type === 'perfect_score') {
      content = `💯 Perfect score on ${milestone.topic}! All that studying paid off!`;
      hashtags.push('#PerfectScore', '#Excellence');
    }

    await this.createPost({
      userId,
      userName: username,
      content,
      type: 'milestone',
      hashtags
    });
  }

  // Placeholder methods (not implemented yet in D1)
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    console.warn('getUserProfile not yet implemented in D1');
    return null;
  }

  async updateUserProfile(userId: string, profileData: Partial<UserProfile>): Promise<void> {
    console.warn('updateUserProfile not yet implemented in D1');
  }

  async createUserProfile(userId: string, username: string): Promise<void> {
    console.warn('createUserProfile not yet implemented in D1');
  }

  async getUserPosts(userId: string, limitCount = 20): Promise<CommunityPost[]> {
    console.warn('getUserPosts not yet implemented in D1');
    return [];
  }

  async followUser(followerId: string, followingId: string): Promise<void> {
    console.warn('followUser not yet implemented in D1');
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    console.warn('unfollowUser not yet implemented in D1');
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    console.warn('isFollowing not yet implemented in D1');
    return false;
  }

  async getUserFollowStats(userId: string): Promise<{ followers: number; following: number }> {
    console.warn('getUserFollowStats not yet implemented in D1');
    return { followers: 0, following: 0 };
  }

  async getTrendingHashtags(limitCount = 10): Promise<{ tag: string; count: number }[]> {
    console.warn('getTrendingHashtags not yet implemented in D1');
    return [];
  }

  async getPostsPaginated(lastDocId?: string, limit = 10): Promise<{ posts: CommunityPost[], hasMore: boolean }> {
    console.warn('getPostsPaginated - using offset-based pagination instead');
    const offset = lastDocId ? parseInt(lastDocId) : 0;
    const posts = await this.getPosts(limit + 1, offset);
    return {
      posts: posts.slice(0, limit),
      hasMore: posts.length > limit
    };
  }

  async getPostCount(): Promise<number> {
    console.warn('getPostCount not yet implemented in D1');
    return 0;
  }

  subscribeToPostCount(callback: (count: number) => void): () => void {
    console.warn('subscribeToPostCount not yet implemented in D1');
    callback(0);
    return () => {};
  }
}

export const communityService = new CommunityService();
export default communityService;
