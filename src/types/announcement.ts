// Community Announcements System - Type Definitions
import { Timestamp } from 'firebase/firestore';

export type AnnouncementIcon = 
  | 'trophy'      // 🏆 Competitions/Exams
  | 'calendar'    // 📅 Events
  | 'book'        // 📚 Lessons
  | 'heart'       // ❤️ Algorithm
  | 'sparkles'    // ✨ New Feature
  | 'gift'        // 🎁 Rewards
  | 'bell'        // 🔔 General
  | 'rocket'      // 🚀 Launch
  | 'fire';       // 🔥 Hot/Trending

export type ActionType = 
  | 'premium-exam'      // Navigate to Premium Exam
  | 'event'             // Navigate to specific event
  | 'lesson'            // Navigate to ECG Master Hub lesson
  | 'algorithm'         // Navigate to Algorithm
  | 'shop'              // Navigate to Shop
  | 'community'         // Scroll to specific post
  | 'external'          // Open external URL (browser/in-app)
  | 'internal'          // Internal app navigation
  | 'none';             // No action button

export type AnnouncementPriority = 'urgent' | 'high' | 'normal' | 'low';

export type AnnouncementColor = 'blue' | 'purple' | 'pink' | 'orange' | 'green' | 'red';

export interface AnnouncementActionButton {
  text: string;               // "Start Exam", "View Lesson", "Join Event"
  label?: string;             // Deprecated: Use 'text' instead
  type: ActionType;
  destination: string;        // Internal app destination key (e.g., 'ecg-master', 'shop', 'community')
  externalUrl?: string;       // External URL (when type='external')
  openInBrowser?: boolean;    // true=open in device browser, false=in-app webview
  // Legacy fields for backward compatibility
  target?: string;            // Deprecated: Use 'destination'
  targetId?: string;          // Deprecated: Use 'destination'
  route?: string;             // Deprecated
}

export interface AnnouncementNotificationConfig {
  sendNotification: boolean;      // Whether to send push notification
  scheduledFor?: Timestamp | null; // null = immediate, date = scheduled
  notificationSent: boolean;      // Track if notification was sent
  notificationSentAt?: Timestamp | null;
  notificationTitle?: string;     // Override title for notification
  notificationBody?: string;      // Override body for notification
}

export interface AnnouncementStats {
  views: number;
  clicks: number;
  dismisses: number;       // Changed from 'dismissed' to match usage
  dismissed?: number;      // Keep for compatibility
}

export interface CommunityAnnouncement {
  id?: string;
  
  // Content
  title: string;
  message: string;
  imageUrl?: string;
  icon: AnnouncementIcon;
  
  // Styling
  priority: AnnouncementPriority;
  color: AnnouncementColor;       // Color theme for UI
  backgroundColor?: string;        // Optional background color
  
  // Action Button
  actionButton?: AnnouncementActionButton;
  
  // Metadata
  createdBy?: string;                      // Admin user ID
  createdByEmail?: string;                 // Admin email
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  expiresAt?: Timestamp | null | undefined;       // Optional expiry date
  scheduledFor?: Timestamp | null | undefined;    // Optional scheduled send time
  isActive?: boolean;
  isPinned?: boolean;                      // Pin to top of feed
  
  // Notification
  notificationConfig?: AnnouncementNotificationConfig;
  
  // Analytics
  stats?: AnnouncementStats;
  
  // Targeting (future feature)
  targetAudience?: 'all' | 'premium' | 'free';
}

export interface UserAnnouncementInteraction {
  id?: string;
  userId: string;
  announcementId: string;
  viewed: boolean;
  viewedAt?: Timestamp | null;
  clicked: boolean;
  clickedAt?: Timestamp | null;
  dismissed: boolean;
  dismissedAt?: Timestamp | null;
}

// Icon mapping for display
export const ANNOUNCEMENT_ICONS: Record<AnnouncementIcon, string> = {
  trophy: '🏆',
  calendar: '📅',
  book: '📚',
  heart: '❤️',
  sparkles: '✨',
  gift: '🎁',
  bell: '🔔',
  rocket: '🚀',
  fire: '🔥'
};

// Priority colors
export const PRIORITY_COLORS: Record<AnnouncementPriority, string> = {
  urgent: '#DC2626',   // Dark Red
  high: '#EF4444',     // Red
  normal: '#F59E0B',   // Amber
  low: '#3B82F6'       // Blue
};

// Priority gradients for backgrounds
export const PRIORITY_GRADIENTS: Record<AnnouncementPriority, string> = {
  urgent: 'from-red-100 to-rose-100',
  high: 'from-red-50 to-rose-50',
  normal: 'from-amber-50 to-yellow-50',
  low: 'from-blue-50 to-indigo-50'
};
