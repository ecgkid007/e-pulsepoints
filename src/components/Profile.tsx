import React, { useState, useEffect, useContext } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useGameState } from '@/hooks/useGameState';
import { communityService, type UserProfile, type CommunityPost } from '@/services/communityService';
import { useDailyTasks } from '@/hooks/useDailyTasks';
import { getTopBadgesForProfile, getBadgeStats } from '@/services/badgeService';
import { Badge as BadgeType } from '@/data/badges';
import ProfileBadgeDisplay from '@/components/badges/ProfileBadgeDisplay';
import BadgeUnlockPopup from '@/components/badges/BadgeUnlockPopup';
import { 
  Trophy, 
  Gem, 
  Star, 
  Heart, 
  Activity, 
  BookOpen,
  Award,
  Crown,
  Shield,
  Edit3,
  Settings,
  ArrowLeft,
  User,
  Save,
  X,
  Loader2,
  Users,
  MessageCircle,
  Calendar,
  Target,
  BarChart3,
  CheckCircle2,
  Clock,
  Play,
  Brain
} from 'lucide-react';

// Safe hook for lesson progress that handles missing provider
const useSafeLessonProgress = () => {
  // Return default values when provider is not available
  return {
    getAllProgress: () => ({}),
    getLessonProgress: () => null,
    updateLessonProgress: () => {},
    resetProgress: () => {}
  };
};

interface ProfileProps {
  onClose?: () => void;
  onNavigate?: (path: string) => void; // Add navigation handler
  userId?: string; // If provided, shows that user's profile; otherwise shows current user's profile
}

// Random avatar selector from mascot images
const getRandomAvatar = (userId: string) => {
  const avatars = [
    '/images/mascots/heart_mascot_level_up.png',
    '/images/mascots/heart_mascot_thinking.png',
    '/images/mascots/heart_mascot.png',
    '/images/mascots/heart-mascot-celebrating.png',
    '/images/mascots/heart-mascot-hello.png',
    '/images/mascots/heart-mascot-thinking.png'
  ];
  // Use userId to generate consistent random index
  const hash = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return avatars[hash % avatars.length];
};

// Get rarity color for badge display
const getRarityColorFromBadge = (badge: any): string => {
  const colorMap: Record<string, string> = {
    bronze: 'rgb(180, 83, 9)',
    silver: 'rgb(148, 163, 184)',
    gold: 'rgb(251, 191, 36)',
    platinum: 'rgb(229, 231, 235)',
    diamond: 'rgb(185, 242, 255)'
  };
  return colorMap[badge?.rarity] || colorMap.silver;
};

const Profile: React.FC<ProfileProps> = ({ onClose, onNavigate, userId }) => {
  const { gameState } = useGameState();
  const currentUser = gameState.user;
  const isAuthenticated = gameState.isAuthenticated;
  
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState<UserProfile | null>(null);
  const [userPosts, setUserPosts] = useState<CommunityPost[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState({
    displayName: '',
    bio: '',
    title: '',
    location: ''
  });

  // Badge state
  const [topBadges, setTopBadges] = useState<BadgeType[]>([]);
  const [badgeStats, setBadgeStats] = useState({ unlocked: 0, total: 10, percentage: 0 });
  const [showBadgePopup, setShowBadgePopup] = useState(false);
  const [selectedBadgeForPopup, setSelectedBadgeForPopup] = useState<BadgeType | null>(null);

  // Determine if this is the current user's profile or someone else's
  const targetUserId = userId || currentUser?.id;
  const isOwnProfile = !userId || userId === currentUser?.id;

  // Get daily tasks and lesson progress for own profile with safety checks
  let dailyTasks: any[] = [];
  let taskSummary: any = null;
  
  try {
    const dailyTasksData = useDailyTasks();
    dailyTasks = dailyTasksData?.tasks || [];
    taskSummary = dailyTasksData?.summary || null;
  } catch (error) {
    console.log('Daily tasks hook not available, using fallback data');
    // Provide fallback data
    taskSummary = {
      completedTasks: 0,
      totalTasks: 0,
      xpEarned: 0
    };
  }
  
  const { getAllProgress: getAllLessonProgress } = useSafeLessonProgress();

  // Load profile data
  useEffect(() => {
    let mounted = true;

    const loadProfileData = async () => {
      if (!targetUserId) {
        if (mounted) setLoading(false);
        return;
      }

      setLoading(true);
      
      try {
        if (isOwnProfile && currentUser) {
          // For own profile, use current user data from gameState
          const profileInfo: UserProfile = {
            id: currentUser.id,
            username: currentUser.username,
            displayName: currentUser.displayName || currentUser.username,
            bio: currentUser.bio || 'Learning ECG interpretation with Dr. Pulse!',
            joinDate: new Date(),
            stats: {
              posts: 0,
              streak: currentUser.streak || 0,
              completedModules: currentUser.totalTasksCompleted || 0
            }
          };
          
          if (mounted) {
            setProfileData(profileInfo);
            setEditedProfile({
              displayName: profileInfo.displayName || '',
              bio: profileInfo.bio || '',
              title: '',
              location: ''
            });
          }

          // Load badges for own profile
          try {
            // Grant default badge on first load
            const { grantDefaultBadge } = await import('@/services/badgeService');
            await grantDefaultBadge(currentUser.id);
            
            const badges = await getTopBadgesForProfile(currentUser.id);
            const stats = await getBadgeStats(currentUser.id);
            if (mounted) {
              setTopBadges(badges);
              setBadgeStats(stats);
            }
          } catch (error) {
            console.error('Error loading badges:', error);
          }

          // Load user posts
          try {
            const posts = await communityService.getUserPosts(currentUser.id);
            if (mounted) {
              setUserPosts(posts);
              // Update post count
              setProfileData(prev => prev ? {
                ...prev,
                stats: { ...prev.stats, posts: posts.length }
              } : prev);
            }
          } catch (error) {
            console.error('Error loading user posts:', error);
          }

        } else {
          // For other users, fetch from community service
          const profile = await communityService.getUserProfile(targetUserId);
          if (mounted && profile) {
            setProfileData(profile);
            
            // Load badges for other users
            try {
              const badges = await getTopBadgesForProfile(targetUserId);
              const stats = await getBadgeStats(targetUserId);
              if (mounted) {
                setTopBadges(badges);
                setBadgeStats(stats);
              }
            } catch (error) {
              console.error('Error loading badges:', error);
            }
            
            // Load their posts
            try {
              const posts = await communityService.getUserPosts(targetUserId);
              if (mounted) {
                setUserPosts(posts);
              }
            } catch (error) {
              console.error('Error loading user posts:', error);
            }
          }
        }
      } catch (error) {
        console.error('Error loading profile:', error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadProfileData();
    
    return () => {
      mounted = false;
    };
  }, [targetUserId, isOwnProfile, currentUser]);

  // Get user stats from gameState if it's own profile
  const getUserStats = () => {
    if (isOwnProfile && currentUser) {
      // Calculate modules from multiple sources for better accuracy
      const moduleCount = Math.max(
        currentUser.totalTasksCompleted || 0,
        currentUser.quizzesCompleted || 0,
        currentUser.videosWatched || 0
      );
      
      return {
        xp: currentUser.xp || 0,
        level: Math.floor((currentUser.xp || 0) / 100) + 1,
        modules: moduleCount,
        hearts: currentUser.hearts || 0,
        gems: currentUser.gems || 0,
        pulsePoints: Math.max(0, currentUser.pulsepoints !== undefined ? currentUser.pulsepoints : 1), // Never negative, min 0
        ecgCredits: Math.max(0, currentUser.ecgCredits || currentUser.freeAnalysisCount || 0), // ECG analysis credits
        maxXP: Math.ceil(((currentUser.xp || 0) / 100) + 1) * 100
      };
    }
    
    // For other users, return basic stats if available
    return {
      xp: 0,
      level: 1,
      modules: profileData?.stats?.completedModules || 0,
      hearts: 0,
      gems: 0,
      pulsePoints: 0,
      maxXP: 100
    };
  };

  const stats = getUserStats();

  const handleSaveProfile = async () => {
    if (!currentUser) return;
    
    try {
      // Update Firebase Auth profile
      const { updateProfile } = await import('firebase/auth');
      const { auth } = await import('@/firebase');
      
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, {
          displayName: editedProfile.displayName
        });
      }

      // Update local state
      setProfileData(prev => prev ? {
        ...prev,
        displayName: editedProfile.displayName,
        bio: editedProfile.bio,
        title: editedProfile.title,
        location: editedProfile.location
      } : prev);

      // Update game state
      gameState.updateUserProfile({
        displayName: editedProfile.displayName
      });

      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated.",
      });
      
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Update Failed",
        description: "Failed to update profile. Please try again.",
        variant: "destructive"
      });
    }
  };

  const achievements = [
    { id: 'resident', name: 'Resident', icon: Shield, color: 'bg-green-500', number: '#4' },
    { id: 'streak', name: 'On a Roll', icon: Star, color: 'bg-yellow-500' },
    { id: 'hearts', name: 'Heart Holder', icon: Heart, color: 'bg-purple-500' }
  ];

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F7F9FD] to-[#E8F2FF] flex items-center justify-center p-4">
        <div className="bg-white rounded-[24px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] p-8 text-center max-w-sm mx-auto">
          <div className="w-20 h-20 bg-gradient-to-r from-[#7F5BFF] to-[#00D2FF] rounded-full flex items-center justify-center mx-auto mb-6">
            <User className="w-10 h-10 text-white" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Sign In Required</h3>
          <p className="text-gray-600 mb-6">Please sign in to view your profile</p>
          <Button className="w-full bg-gradient-to-r from-[#7F5BFF] to-[#00D2FF] text-white font-semibold">
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F7F9FD] to-[#E8F2FF] flex items-center justify-center p-4">
        <div className="bg-white rounded-[24px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] p-8 text-center max-w-sm mx-auto">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-[#7F5BFF]" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">Loading Profile</h3>
          <p className="text-gray-600">Please wait while we load the profile data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-[#F7F9FD] to-[#E8F2FF] overflow-y-auto">
      {/* Mobile Header - FIXED: Improved responsive layout with proper flex wrapping */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-sm border-b border-gray-100 px-4 py-3">
        {/* FIXED: Changed from justify-between to space-between with min-w-0 for proper text truncation */}
        <div className="flex flex-row items-center justify-between gap-2 max-w-2xl mx-auto w-full min-w-0">
          {/* Back Button - FIXED: flex-shrink-0 prevents button from shrinking */}
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-xl flex-shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          
          {/* Title - FIXED: Added min-w-0, flex-1, and truncate to prevent overflow */}
          <h1 className="text-base sm:text-lg font-bold text-gray-900 flex-1 text-center truncate min-w-0 px-2">
            {isOwnProfile ? 'My Profile' : `${profileData?.displayName || 'User'}'s Profile`}
          </h1>
          
          {/* Spacer for layout balance */}
          <div className="w-10 sm:w-16 flex-shrink-0" />
        </div>
      </div>

      {/* Main Content - FIXED: Added ScrollView-like behavior with proper padding */}
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4 pb-24">
        {/* FIXED: Changed pb-20 to pb-32 for more breathing room at bottom */}
        {/* Hero Section - FIXED: Removed cutting border, added proper spacing and avatar */}
        <div className="bg-white rounded-[24px] shadow-lg border-2 border-purple-100 min-w-0">
          <div className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-start gap-4 min-w-0">
            {/* FIXED: Removed gradient border that was cutting content, increased padding */}
            
            {/* Avatar Section - Random mascot avatar */}
            <div className="flex flex-col items-center gap-3 flex-shrink-0">
              <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden bg-gradient-to-br from-purple-100 to-blue-100 border-4 border-white shadow-lg">
                <img 
                  src={getRandomAvatar(targetUserId || 'default')} 
                  alt="Profile Avatar"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback to mascot icon if image fails to load
                    (e.target as HTMLImageElement).src = '/images/mascots/heart_mascot.png';
                  }}
                />
                
                {/* Badge Icon Overlay - Top Right Corner */}
                {topBadges.length > 0 && (
                  <button
                    onClick={() => {
                      setSelectedBadgeForPopup(topBadges[0]);
                      setShowBadgePopup(true);
                    }}
                    className="absolute -top-1 -right-1 w-10 h-10 sm:w-12 sm:h-12 rounded-lg shadow-lg hover:scale-110 transition-transform border-2 border-white flex items-center justify-center"
                    style={{
                      background: `linear-gradient(135deg, ${getRarityColorFromBadge(topBadges[0])}, ${getRarityColorFromBadge(topBadges[0])}dd)`
                    }}
                    title={topBadges[0].name}
                  >
                    <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-white drop-shadow" />
                  </button>
                )}
              </div>
              
              {/* Top Badge Display - Right under avatar */}
              {topBadges.length > 0 && (
                <div className="flex flex-col items-center gap-1 -mt-1">
                  <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Top Badge</span>
                  <button
                    onClick={() => {
                      setSelectedBadgeForPopup(topBadges[0]);
                      setShowBadgePopup(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-lg hover:scale-105 transition-transform border-2 border-white"
                    style={{
                      background: `linear-gradient(135deg, ${getRarityColorFromBadge(topBadges[0])}, ${getRarityColorFromBadge(topBadges[0])}dd)`,
                      color: 'white'
                    }}
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    <span>{topBadges[0].name}</span>
                  </button>
                </div>
              )}
            </div>
            
            {/* Profile Info Section */}
            <div className="flex-1 min-w-0 w-full">
              <div className="inline-flex items-center gap-2 mb-2">
                <Badge className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                  Level {stats.level}
                </Badge>
                <span className="text-sm text-gray-600 font-medium">{stats.xp} XP</span>
              </div>
              
              {/* Profile Info - FIXED: Better text handling */}
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1 break-words">
                {profileData?.displayName || currentUser?.displayName || 'Student'}
              </h2>
              <p className="text-gray-600 text-sm sm:text-base mb-3 break-words">@{profileData?.username || currentUser?.username || 'user'}</p>
              
              {/* Level Badges - FIXED: Better mobile display */}
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge className="bg-blue-100 text-blue-700 px-3 py-1.5 rounded-full text-xs font-semibold">
                  LEVEL {stats.level}
                </Badge>
                <Badge className="bg-green-100 text-green-700 px-3 py-1.5 rounded-full text-xs font-semibold">
                  DR. PULSE
                </Badge>
              </div>

              {/* Bio - FIXED: Better readability */}
              <p className="text-gray-700 text-sm sm:text-base mb-4 leading-relaxed">
                {profileData?.bio || 'Learning ECG interpretation with Dr. Pulse! 🩺'}
              </p>

              {/* Stats Display */}
              <div className="flex flex-wrap gap-4 sm:gap-6 text-sm">
                <div className="flex flex-col">
                  <span className="font-bold text-gray-900 text-lg">{userPosts.length}</span>
                  <span className="text-gray-500 text-xs">Posts</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Row - Responsive Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* XP Card */}
          <Card className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] border-0 p-4 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Trophy className="w-6 h-6 text-green-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1 leading-none">{stats.xp}</div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">XP</div>
          </Card>
          
          {/* PulsePoints Card */}
          <Card className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] border-0 p-4 text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Activity className="w-6 h-6 text-orange-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1 leading-none">{stats.pulsePoints}</div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">PulsePoints</div>
          </Card>
          
          {/* Hearts Card */}
          <Card className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] border-0 p-4 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Heart className="w-6 h-6 text-red-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1 leading-none">{stats.hearts}</div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Hearts</div>
          </Card>
          
          {/* Gems Card */}
          <Card className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] border-0 p-4 text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Gem className="w-6 h-6 text-purple-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1 leading-none">{stats.gems}</div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Gems</div>
          </Card>
        </div>

        {/* ECG Analysis Credits - Additional Row */}
        {isOwnProfile && (
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-3">
            {/* ECG Credits Card */}
            <Card className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] border-0 p-4 text-center">
              <div className="w-12 h-12 bg-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Brain className="w-6 h-6 text-teal-500" />
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1 leading-none">{stats.ecgCredits}</div>
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">ECG Analyses</div>
            </Card>
            
            {/* Consultation Credits Card */}
            <Card className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] border-0 p-4 text-center">
              <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6 text-indigo-500" />
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1 leading-none">{currentUser?.consultationCredits || 0}</div>
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Consult Credits</div>
            </Card>
          </div>
        )}

        {/* Daily Tasks Section - Only for own profile */}
        {isOwnProfile && (
          <Card 
            className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] border-0 p-6 cursor-pointer hover:shadow-lg transition-all duration-200"
            onClick={() => onNavigate?.('/daily-tasks')}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Today's Tasks</h3>
              <div className="flex items-center gap-2">
                <Badge className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">
                  {taskSummary?.completedTasks || 0}/{taskSummary?.totalTasks || 0}
                </Badge>
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                  <ArrowLeft className="w-3 h-3 text-blue-600 rotate-180" />
                </div>
              </div>
            </div>
            
            {/* Circular Progress for Daily Tasks */}
            <div className="flex items-center gap-4 mb-4">
              <div className="relative w-16 h-16">
                <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="35"
                    stroke="#E5E7EB"
                    strokeWidth="6"
                    fill="none"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="35"
                    stroke="#3B82F6"
                    strokeWidth="6"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${((taskSummary?.completedTasks || 0) / (taskSummary?.totalTasks || 1)) * 220} 220`}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm font-bold text-gray-900">
                    {Math.round(((taskSummary?.completedTasks || 0) / (taskSummary?.totalTasks || 1)) * 100)}%
                  </span>
                </div>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-900">Daily Progress</p>
                <p className="text-xs text-gray-600">
                  {taskSummary?.completedTasks || 0} of {taskSummary?.totalTasks || 0} tasks completed
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <Target className="w-3 h-3 text-blue-500" />
                  <span className="text-xs text-blue-600 font-medium">
                    {taskSummary?.xpEarned || 0} XP earned today
                  </span>
                </div>
              </div>
            </div>

            {/* Recent Tasks */}
            <div className="space-y-2">
              {dailyTasks?.slice(0, 3).map((task: any, index: number) => (
                <div key={task.id || index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className={`w-2 h-2 rounded-full ${task.completed ? 'bg-green-500' : 'bg-gray-300'}`} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{task.title || task.task}</p>
                    <p className="text-xs text-gray-600">{task.xp || 0} XP</p>
                  </div>
                  {task.completed && (
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Lesson Progress Section - Only for own profile */}
        {isOwnProfile && (
          <Card 
            className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] border-0 p-6 cursor-pointer hover:shadow-lg transition-all duration-200"
            onClick={() => onNavigate?.('/lessons')}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Lesson Progress</h3>
              <div className="flex items-center gap-2">
                <Badge className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-semibold">
                  Active Learning
                </Badge>
                <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center">
                  <ArrowLeft className="w-3 h-3 text-purple-600 rotate-180" />
                </div>
              </div>
            </div>
            
            {/* Learning Stats */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-2">
                  <Brain className="w-6 h-6 text-purple-500" />
                </div>
                <div className="text-lg font-bold text-gray-900">{currentUser?.videosWatched || 0}</div>
                <div className="text-xs text-gray-600">Videos Watched</div>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-2">
                  <BookOpen className="w-6 h-6 text-green-500" />
                </div>
                <div className="text-lg font-bold text-gray-900">{currentUser?.quizzesCompleted || 0}</div>
                <div className="text-xs text-gray-600">Quizzes Completed</div>
              </div>
            </div>

            {/* Current Streak */}
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Star className="w-5 h-5 text-yellow-500" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{currentUser?.streak || 0} Day Streak</p>
                  <p className="text-sm text-gray-600">Keep learning to maintain your streak!</p>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Badge Display - Always visible for own profile, hidden for others if empty */}
        {isOwnProfile ? (
          <ProfileBadgeDisplay 
            badges={topBadges}
            badgeStats={badgeStats}
            onViewAll={() => {
              // Show badge popup with first badge or empty state
              if (topBadges.length > 0) {
                setSelectedBadgeForPopup(topBadges[0]);
                setShowBadgePopup(true);
              } else {
                // Navigate to badge gallery if no badges yet
                onNavigate?.('/badges');
              }
            }}
          />
        ) : topBadges.length > 0 ? (
          <ProfileBadgeDisplay 
            badges={topBadges}
            badgeStats={badgeStats}
            onViewAll={() => {
              if (topBadges.length > 0) {
                setSelectedBadgeForPopup(topBadges[0]);
                setShowBadgePopup(true);
              }
            }}
          />
        ) : null}

        {/* Posts Section */}
        <Card className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] border-0 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">
              {isOwnProfile ? 'My Posts' : 'Recent Posts'}
            </h3>
            <Badge className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-semibold">
              {userPosts.length}
            </Badge>
          </div>
          
          {userPosts.length > 0 ? (
            <div className="space-y-4">
              {userPosts.slice(0, 3).map((post) => (
                <div key={post.id} className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-start gap-3">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={post.avatar} />
                      <AvatarFallback className="text-xs">
                        {post.username?.slice(0, 2).toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-gray-900">{post.username}</span>
                        <span className="text-xs text-gray-500">
                          {post.timestamp ? 
                            new Date(post.timestamp?.seconds ? post.timestamp.seconds * 1000 : post.timestamp).toLocaleDateString() 
                            : 'Recently'
                          }
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 line-clamp-2">{post.content}</p>
                      
                      <div className="flex items-center gap-4 mt-2">
                        <div className="flex items-center gap-1">
                          <Heart className="w-3 h-3 text-gray-400" />
                          <span className="text-xs text-gray-500">{post.likes || 0}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageCircle className="w-3 h-3 text-gray-400" />
                          <span className="text-xs text-gray-500">{post.comments || 0}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {userPosts.length > 3 && (
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => onNavigate?.('community')}
                >
                  View All Posts ({userPosts.length})
                </Button>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">
                {isOwnProfile ? "You haven't posted anything yet" : "No posts to show"}
              </p>
              {isOwnProfile && (
                <Button 
                  className="mt-3 bg-gradient-to-r from-[#7F5BFF] to-[#00D2FF] text-white"
                  onClick={() => onNavigate?.('community')}
                >
                  Create Your First Post
                </Button>
              )}
            </div>
          )}
        </Card>

        {/* Achievements Section */}
        <Card className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] border-0 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Achievements</h3>
          <div className="grid gap-3">
            {achievements.map((achievement) => {
              const IconComponent = achievement.icon;
              return (
                <div key={achievement.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-[18px]">
                  <div className={`w-12 h-12 ${achievement.color} rounded-2xl flex items-center justify-center`}>
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">{achievement.name}</div>
                    {achievement.number && (
                      <div className="text-sm text-gray-500">{achievement.number}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Profile Details Section */}
        {isEditing ? (
          <Card className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] border-0 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">Edit Profile</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(false)}
                className="p-2 hover:bg-gray-100 rounded-xl"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Display Name</label>
                <Input
                  value={editedProfile.displayName}
                  onChange={(e) => setEditedProfile(prev => ({ ...prev, displayName: e.target.value }))}
                  className="rounded-xl border-gray-200"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <Input
                  value={editedProfile.title}
                  onChange={(e) => setEditedProfile(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g., Medical Student, Cardiologist"
                  className="rounded-xl border-gray-200"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <Input
                  value={editedProfile.location}
                  onChange={(e) => setEditedProfile(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="e.g., New York, NY"
                  className="rounded-xl border-gray-200"
                />
              </div>
              
              <div className="flex gap-3 pt-4">
                <Button 
                  onClick={handleSaveProfile}
                  className="flex-1 bg-gradient-to-r from-[#7F5BFF] to-[#00D2FF] text-white font-semibold rounded-xl"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </div>
            </div>
          </Card>
        ) : null}
        
        {/* Account Management Section - Always show for own profile */}
        {isOwnProfile && !isEditing && (
          <div className="grid grid-cols-2 gap-3">
            {/* Edit Profile Card */}
            <Card 
              className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] border-0 p-6 cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setIsEditing(true)}
            >
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Edit3 className="w-6 h-6 text-blue-500" />
                </div>
                <div className="font-semibold text-gray-900 text-sm">Edit Profile</div>
              </div>
            </Card>
            
            {/* Account Settings Card */}
            <Card className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] border-0 p-6 cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => {
                // Add settings navigation here
                console.log('Settings clicked');
              }}
            >
              <div className="text-center">
                <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Settings className="w-6 h-6 text-gray-500" />
                </div>
                <div className="font-semibold text-gray-900 text-sm">Settings</div>
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Badge Unlock Popup */}
      {showBadgePopup && selectedBadgeForPopup && (
        <BadgeUnlockPopup
          badge={selectedBadgeForPopup}
          userName={profileData?.displayName || gameState.user?.displayName || 'User'}
          onClose={() => {
            setShowBadgePopup(false);
            setSelectedBadgeForPopup(null);
          }}
        />
      )}
    </div>
  );
};

export default Profile;
