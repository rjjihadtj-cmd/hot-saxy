/**
 * Core domain types & validation constants synchronized verbatim with firebase-blueprint.json
 */

export type VideoCategory = 'Trending' | 'Action' | 'Viral' | 'Exclusive' | 'Shorts';

export const VIDEO_CATEGORIES: readonly VideoCategory[] = [
  'Trending',
  'Action',
  'Viral',
  'Exclusive',
  'Shorts',
] as const;

export type VideoSourceType = 'storage' | 'external' | 'demo';
export type VideoStatus = 'published' | 'archived';
export type PreRollMode = 'direct_link' | 'video';

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  category: VideoCategory;
  videoUrl: string;
  thumbnailUrl: string;
  duration: string;
  views: number;
  featured: boolean;
  status: VideoStatus;
  sourceType: VideoSourceType;
  videoStoragePath: string;
  thumbStoragePath: string;
  fileSizeBytes: number;
  createdAt: Date;
  expiresAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface AdSettings {
  preRollEnabled: boolean;
  preRollMode: PreRollMode;
  directLinkUrl: string;
  preRollCountdownSec: number;
  preRollVideoUrl: string;
  preRollVideoClickUrl: string;
  preRollHeadline: string;
  topLeaderboardEnabled: boolean;
  topLeaderboardHtml: string;
  inFeedNativeEnabled: boolean;
  inFeedFrequency: number;
  inFeedNativeHtml: string;
  mobileAnchorEnabled: boolean;
  mobileAnchorHtml: string;
  abovePlayerEnabled: boolean;
  abovePlayerHtml: string;
  belowPlayerEnabled: boolean;
  belowPlayerHtml: string;
  globalHeadScript: string;
  globalBodyScript: string;
  enableGlobalScripts: boolean;
  updatedAt?: Date;
  updatedBy?: string;
}

export interface AnalyticsSummary {
  totalAdUnlockClicks: number;
  totalBannerImpressions: number;
  totalCleanupDeleted: number;
  lastCleanupAt: Date;
  updatedAt: Date;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

export interface CleanupReport {
  deletedCount: number;
  freedBytes: number;
  errors: string[];
}

/**
 * Exact volumetric limits synchronized with firebase-blueprint.json and firestore.rules
 */
export const VALIDATION_LIMITS = {
  TITLE_MAX: 140,
  DESCRIPTION_MAX: 2000,
  URL_MAX: 2048,
  DURATION_MAX: 20,
  STORAGE_PATH_MAX: 512,
  AD_HTML_MAX: 15000,
  HEADLINE_MAX: 140,
  PRE_ROLL_MIN_SEC: 0,
  PRE_ROLL_MAX_SEC: 30,
  IN_FEED_MIN_FREQ: 2,
  IN_FEED_MAX_FREQ: 12,
  DURATION_PATTERN: /^[0-9]{1,2}:[0-5][0-9](:[0-5][0-9])?$/,
  HTTP_URL_PATTERN: /^https?:\/\/.+$/i,
  VIDEO_URL_PATTERN: /^(https?:\/\/|demo:\/\/).+$/i,
  THUMB_URL_PATTERN: /^(https?:\/\/|\/src\/assets\/).+$/i,
} as const;
