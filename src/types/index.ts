// Core application types to replace 'any' types
export interface User {
  id: string;
  email: string;
  displayName: string;
  avatar?: string;
  xp: number;
  hearts: number;
  gems: number;
  pulsepoints: number;
  level: number;
  specialty?: string;
  isOnline?: boolean;
  lastSeen?: Date;
  createdAt: Date;
  updatedAt: Date;
  privacySettings?: {
    showEmail?: boolean;
    showPhone?: boolean;
    showStats?: boolean;
    allowFollows?: boolean;
    showActivity?: boolean;
  };
  stats?: {
    achievementsUnlocked?: number;
    following?: number;
    followers?: number;
    [key: string]: number | undefined;
  };
}

export interface FeedPost {
  id: string;
  userId: string;
  content: string;
  imageUrl?: string;
  likes: number;
  comments: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface StudyGroup {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  isPrivate: boolean;
  createdBy: string;
  createdAt: Date;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  completed: boolean;
  createdAt: Date;
}

export interface NotificationData {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  data?: Record<string, unknown>;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface TaskData {
  id: string;
  title: string;
  description: string;
  type: string;
  completed: boolean;
  progress?: number;
  metadata?: Record<string, unknown>;
}

export interface GameStateUser {
  id: string;
  email: string;
  displayName: string;
  hearts: number;
  gems: number;
  xp: number;
  pulsepoints: number;
  level: number;
  [key: string]: unknown;
}

export interface MediaMetadata {
  duration?: number;
  size?: number;
  format?: string;
  quality?: string;
  [key: string]: unknown;
}

export interface EventData {
  id: string;
  title: string;
  description: string;
  date: Date;
  location?: string;
  participants?: number;
  [key: string]: unknown;
}