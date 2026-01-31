/**
 * TypeScript type definitions for Reels System
 * 
 * Shared types used across components, services, and utilities
 */

import { Timestamp } from 'firebase/firestore';

/**
 * Reel status types
 */
export type ReelStatus = 'published' | 'draft';

/**
 * Main Reel document structure (Firestore collection: reels)
 */
export interface Reel {
  /** Firestore document ID (optional for creation) */
  id?: string;
  
  /** Full CDN URL to video file */
  videoUrl: string;
  
  /** Reel title */
  title: string;
  
  /** Optional description */
  description?: string;
  
  /** Display order (1, 2, 3...) */
  order: number;
  
  /** Video duration in seconds */
  duration: number;
  
  /** Optional thumbnail URL */
  thumbnailUrl?: string;
  
  /** Publication status */
  status: ReelStatus;
  
  /** Series ID (e.g., 'heart-anatomy', 'stemi') */
  series: string;
  
  /** Order within the series */
  seriesOrder: number;
  
  /** Creation timestamp */
  createdAt: Timestamp;
  
  /** Last update timestamp */
  updatedAt: Timestamp;
}

/**
 * Cloudflare Worker request types
 */

/** Request to generate upload URL */
export interface GenerateUploadRequest {
  fileName: string;
  fileType: string;
  fileSize: number;
  title: string;
  order: number;
}

/** Response from generate upload endpoint */
export interface GenerateUploadResponse {
  success: boolean;
  uploadUrl?: string;
  videoUrl?: string;
  token?: string;
  error?: string;
}

/** Upload metadata stored in Worker KV */
export interface UploadMetadata {
  r2Key: string;
  fileType: string;
  fileSize: number;
  expiresAt: number;
}

/**
 * Client-side types
 */

/** Upload progress state */
export interface UploadState {
  isUploading: boolean;
  progress: number;
  stage: 'idle' | 'generating' | 'uploading' | 'saving' | 'complete' | 'error';
  error?: string;
}

/** Time remaining until unlock */
export interface TimeUntilUnlock {
  hours: number;
  minutes: number;
  seconds: number;
}

/**
 * ==================== NEW: REEL SERIES SYSTEM ====================
 */

/** Reel Series definition */
export interface ReelSeries {
  id: string;
  name: string;
  emoji: string;
  description: string;
  totalReels?: number; // Auto-calculated
}

/** User's reel watching progress */
export interface UserReelProgress {
  userId: string;
  today: {
    date: string;              // Format: 'YYYY-MM-DD'
    reelsWatched: string[];    // Array of reel IDs watched today
    count: number;             // Number watched today (max 10)
    rewardClaimed: boolean;    // 250 gems claimed?
  };
  allTimeWatched: string[];    // All reels ever watched by user
  totalGemsEarned: number;     // Total gems earned from reels
  lastWatchDate: Timestamp;    // Last watch timestamp
  seriesProgress: {            // Progress per series
    [seriesId: string]: {
      watched: number;
      total: number;
    };
  };
}

// Daily limits and rewards
export const DAILY_REEL_LIMIT = 10;
export const DAILY_REEL_REWARD = 250; // gems

/** Available reel series */
export const REEL_SERIES: ReelSeries[] = [
  {
    id: 'heart-anatomy',
    name: 'Heart Anatomy Basics',
    emoji: '❤️',
    description: 'Learn the fundamental structures of the heart'
  },
  {
    id: 'stemi',
    name: 'STEMI Recognition',
    emoji: '🚨',
    description: 'Master ST-Elevation Myocardial Infarction patterns'
  },
  {
    id: 'nstemi',
    name: 'NSTEMI Patterns',
    emoji: '⚠️',
    description: 'Identify Non-ST Elevation MI patterns'
  },
  {
    id: 'arrhythmias',
    name: 'Arrhythmia Mastery',
    emoji: '💓',
    description: 'Recognize and interpret cardiac arrhythmias'
  },
  {
    id: 'bundle-blocks',
    name: 'Bundle Branch Blocks',
    emoji: '🔀',
    description: 'Understand LBBB and RBBB patterns'
  },
  {
    id: 'electrolytes',
    name: 'Electrolyte Abnormalities',
    emoji: '⚡',
    description: 'Spot electrolyte imbalances on ECG'
  },
  {
    id: 'advanced-ecg',
    name: 'Advanced ECG Interpretation',
    emoji: '🔬',
    description: 'Complex ECG patterns and interpretations'
  },
  {
    id: 'pediatric-ecg',
    name: 'Pediatric ECG',
    emoji: '👶',
    description: 'ECG interpretation in pediatric patients'
  },
  {
    id: 'pacemakers',
    name: 'Pacemaker ECGs',
    emoji: '⚙️',
    description: 'Pacemaker rhythms and troubleshooting'
  },
  {
    id: 'quick-tips',
    name: 'Quick ECG Tips',
    emoji: '💡',
    description: 'Rapid ECG interpretation shortcuts'
  },
  {
    id: 'case-studies',
    name: 'Real Case Studies',
    emoji: '📋',
    description: 'Real patient cases and interpretations'
  },
  {
    id: 'exam-prep',
    name: 'Exam Preparation',
    emoji: '📝',
    description: 'Prepare for ECG competency exams'
  }
];

// Helper functions
export const getSeriesById = (seriesId: string): ReelSeries | undefined => {
  return REEL_SERIES.find(s => s.id === seriesId);
};

export const getSeriesName = (seriesId: string): string => {
  const series = getSeriesById(seriesId);
  return series ? `${series.emoji} ${series.name}` : 'Unknown Series';
};

/** Cached reel data structure for localStorage */
export interface CachedReelsData {
  reels: Reel[];
  timestamp: number;
}
