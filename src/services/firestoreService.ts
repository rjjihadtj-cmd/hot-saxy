import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import {
  DEFAULT_AD_SETTINGS,
  DEFAULT_ANALYTICS,
  getStarterCatalog,
  isSafeHttpUrl,
  isSafeThumbnailUrl,
  isSafeVideoUrl,
  sanitizeSlugId,
  SEVEN_DAYS_MS,
} from '../lib/catalog';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  storage,
} from '../lib/firebase';
import {
  AdSettings,
  AnalyticsSummary,
  CleanupReport,
  VALIDATION_LIMITS,
  VideoCategory,
  VideoItem,
} from '../types';

function toDateSafe(val: unknown, fallback = new Date()): Date {
  if (val instanceof Timestamp) return val.toDate();
  if (val instanceof Date) return val;
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate();
  }
  return fallback;
}

function mapVideoDoc(id: string, data: Record<string, unknown>): VideoItem {
  return {
    id,
    title: String(data.title ?? 'Untitled Video'),
    description: String(data.description ?? ''),
    category: (data.category as VideoCategory) || 'Trending',
    videoUrl: String(data.videoUrl ?? ''),
    thumbnailUrl: String(data.thumbnailUrl ?? ''),
    duration: String(data.duration ?? '00:00'),
    views: Number(data.views ?? 0),
    featured: Boolean(data.featured),
    status: data.status === 'archived' ? 'archived' : 'published',
    sourceType:
      data.sourceType === 'storage' || data.sourceType === 'external'
        ? data.sourceType
        : 'demo',
    videoStoragePath: String(data.videoStoragePath ?? ''),
    thumbStoragePath: String(data.thumbStoragePath ?? ''),
    fileSizeBytes: Number(data.fileSizeBytes ?? 0),
    createdAt: toDateSafe(data.createdAt),
    expiresAt: toDateSafe(data.expiresAt, new Date(Date.now() + SEVEN_DAYS_MS)),
    updatedAt: toDateSafe(data.updatedAt),
    createdBy: String(data.createdBy ?? ''),
  };
}

export async function checkIsAdminUser(uid: string, email?: string | null, emailVerified?: boolean): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email && email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch (error) {
    // Non-admins reading their own missing admin doc simply return false unless unexpected
    if (error instanceof Error && error.message.includes('permission')) {
      return false;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchPublishedVideos(): Promise<VideoItem[]> {
  const path = 'videos';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      limit(60)
    );
    const snapshot = await getDocs(q);
    const items = snapshot.docs.map((d) => mapVideoDoc(d.id, d.data()));
    return items.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  } catch (error) {
    console.warn('Firestore fetchPublishedVideos offline/missing fallback:', error);
    return [];
  }
}

export async function fetchAllVideosForAdmin(): Promise<VideoItem[]> {
  const path = 'videos';
  try {
    const q = query(collection(db, path), limit(100));
    const snapshot = await getDocs(q);
    const items = snapshot.docs.map((d) => mapVideoDoc(d.id, d.data()));
    return items.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  } catch (error) {
    console.warn('Firestore fetchAllVideosForAdmin offline/missing fallback:', error);
    return [];
  }
}

export async function fetchAdSettings(): Promise<AdSettings> {
  const path = 'settings/monetization';
  try {
    const snap = await getDoc(doc(db, 'settings', 'monetization'));
    if (!snap.exists()) {
      return { ...DEFAULT_AD_SETTINGS };
    }
    const d = snap.data();
    return {
      preRollEnabled: Boolean(d.preRollEnabled ?? DEFAULT_AD_SETTINGS.preRollEnabled),
      preRollMode: d.preRollMode === 'video' ? 'video' : 'direct_link',
      directLinkUrl: String(d.directLinkUrl ?? DEFAULT_AD_SETTINGS.directLinkUrl),
      preRollCountdownSec: Number(d.preRollCountdownSec ?? DEFAULT_AD_SETTINGS.preRollCountdownSec),
      preRollVideoUrl: String(d.preRollVideoUrl ?? ''),
      preRollVideoClickUrl: String(d.preRollVideoClickUrl ?? ''),
      preRollHeadline: String(d.preRollHeadline ?? DEFAULT_AD_SETTINGS.preRollHeadline),
      topLeaderboardEnabled: Boolean(d.topLeaderboardEnabled ?? true),
      topLeaderboardHtml: String(d.topLeaderboardHtml ?? ''),
      inFeedNativeEnabled: Boolean(d.inFeedNativeEnabled ?? true),
      inFeedFrequency: Number(d.inFeedFrequency ?? 4),
      inFeedNativeHtml: String(d.inFeedNativeHtml ?? ''),
      mobileAnchorEnabled: Boolean(d.mobileAnchorEnabled ?? true),
      mobileAnchorHtml: String(d.mobileAnchorHtml ?? ''),
      abovePlayerEnabled: Boolean(d.abovePlayerEnabled ?? true),
      abovePlayerHtml: String(d.abovePlayerHtml ?? ''),
      belowPlayerEnabled: Boolean(d.belowPlayerEnabled ?? true),
      belowPlayerHtml: String(d.belowPlayerHtml ?? ''),
      globalHeadScript: String(d.globalHeadScript ?? ''),
      globalBodyScript: String(d.globalBodyScript ?? ''),
      enableGlobalScripts: Boolean(d.enableGlobalScripts ?? false),
      updatedAt: toDateSafe(d.updatedAt),
      updatedBy: String(d.updatedBy ?? ''),
    };
  } catch (error) {
    console.warn('Firestore fetchAdSettings offline/missing fallback:', error);
    return { ...DEFAULT_AD_SETTINGS };
  }
}

export async function saveAdSettings(settings: AdSettings, adminUid: string): Promise<void> {
  const path = 'settings/monetization';
  const sanitizeOptionalUrl = (val: string) => {
    const t = val.trim().slice(0, VALIDATION_LIMITS.URL_MAX);
    return t && isSafeHttpUrl(t) ? t : '';
  };
  const clamp = (n: number, min: number, max: number) =>
    Math.min(max, Math.max(min, Math.round(Number.isFinite(n) ? n : min)));

  const payload = {
    preRollEnabled: Boolean(settings.preRollEnabled),
    preRollMode: settings.preRollMode === 'video' ? 'video' : 'direct_link',
    directLinkUrl: sanitizeOptionalUrl(settings.directLinkUrl),
    preRollCountdownSec: clamp(
      settings.preRollCountdownSec,
      VALIDATION_LIMITS.PRE_ROLL_MIN_SEC,
      VALIDATION_LIMITS.PRE_ROLL_MAX_SEC
    ),
    preRollVideoUrl: sanitizeOptionalUrl(settings.preRollVideoUrl),
    preRollVideoClickUrl: sanitizeOptionalUrl(settings.preRollVideoClickUrl),
    preRollHeadline: settings.preRollHeadline.trim().slice(0, VALIDATION_LIMITS.HEADLINE_MAX),
    topLeaderboardEnabled: Boolean(settings.topLeaderboardEnabled),
    topLeaderboardHtml: settings.topLeaderboardHtml.slice(0, VALIDATION_LIMITS.AD_HTML_MAX),
    inFeedNativeEnabled: Boolean(settings.inFeedNativeEnabled),
    inFeedFrequency: clamp(
      settings.inFeedFrequency,
      VALIDATION_LIMITS.IN_FEED_MIN_FREQ,
      VALIDATION_LIMITS.IN_FEED_MAX_FREQ
    ),
    inFeedNativeHtml: settings.inFeedNativeHtml.slice(0, VALIDATION_LIMITS.AD_HTML_MAX),
    mobileAnchorEnabled: Boolean(settings.mobileAnchorEnabled),
    mobileAnchorHtml: settings.mobileAnchorHtml.slice(0, VALIDATION_LIMITS.AD_HTML_MAX),
    abovePlayerEnabled: Boolean(settings.abovePlayerEnabled),
    abovePlayerHtml: settings.abovePlayerHtml.slice(0, VALIDATION_LIMITS.AD_HTML_MAX),
    belowPlayerEnabled: Boolean(settings.belowPlayerEnabled),
    belowPlayerHtml: settings.belowPlayerHtml.slice(0, VALIDATION_LIMITS.AD_HTML_MAX),
    globalHeadScript: settings.globalHeadScript.slice(0, VALIDATION_LIMITS.AD_HTML_MAX),
    globalBodyScript: settings.globalBodyScript.slice(0, VALIDATION_LIMITS.AD_HTML_MAX),
    enableGlobalScripts: Boolean(settings.enableGlobalScripts),
    updatedAt: serverTimestamp(),
    updatedBy: adminUid,
  };

  try {
    await setDoc(doc(db, 'settings', 'monetization'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAnalyticsSummary(): Promise<AnalyticsSummary> {
  const path = 'analytics/summary';
  try {
    const snap = await getDoc(doc(db, 'analytics', 'summary'));
    if (!snap.exists()) {
      return { ...DEFAULT_ANALYTICS };
    }
    const d = snap.data();
    return {
      totalAdUnlockClicks: Number(d.totalAdUnlockClicks ?? 0),
      totalBannerImpressions: Number(d.totalBannerImpressions ?? 0),
      totalCleanupDeleted: Number(d.totalCleanupDeleted ?? 0),
      lastCleanupAt: toDateSafe(d.lastCleanupAt),
      updatedAt: toDateSafe(d.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function ensureAnalyticsDocExists(): Promise<void> {
  const path = 'analytics/summary';
  try {
    const refDoc = doc(db, 'analytics', 'summary');
    const snap = await getDoc(refDoc);
    if (!snap.exists()) {
      await setDoc(refDoc, {
        totalAdUnlockClicks: 0,
        totalBannerImpressions: 0,
        totalCleanupDeleted: 0,
        lastCleanupAt: Timestamp.fromDate(new Date()),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function incrementVideoViews(videoId: string): Promise<void> {
  const path = `videos/${videoId}`;
  try {
    await updateDoc(doc(db, 'videos', videoId), {
      views: increment(1),
    });
  } catch {
    // Non-blocking for demo/unseeded items
  }
}

export async function incrementAdUnlockClick(): Promise<void> {
  try {
    await updateDoc(doc(db, 'analytics', 'summary'), {
      totalAdUnlockClicks: increment(1),
    });
  } catch {
    // Non-blocking if analytics summary has not been initialized yet
  }
}

export async function incrementBannerImpression(): Promise<void> {
  try {
    await updateDoc(doc(db, 'analytics', 'summary'), {
      totalBannerImpressions: increment(1),
    });
  } catch {
    // Non-blocking if analytics summary has not been initialized yet
  }
}

function uploadBlobWithProgress(
  storagePath: string,
  file: Blob,
  contentType: string,
  onProgress?: (pct: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, storagePath);
    const task = uploadBytesResumable(storageRef, file, { contentType });

    task.on(
      'state_changed',
      (snapshot) => {
        if (onProgress && snapshot.totalBytes > 0) {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          onProgress(pct);
        }
      },
      (error) => reject(error),
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export interface CreateVideoInput {
  title: string;
  description: string;
  category: VideoCategory;
  duration: string;
  featured: boolean;
  sourceType: 'storage' | 'external';
  videoFile?: File | null;
  externalVideoUrl?: string;
  thumbnailBlob?: Blob | null;
  customThumbnailUrl?: string;
  adminUid: string;
  onProgress?: (pct: number, stage: string) => void;
}

export async function createVideoEntry(input: CreateVideoInput): Promise<VideoItem> {
  const videoId = sanitizeSlugId('vid');
  const title = input.title.trim().slice(0, VALIDATION_LIMITS.TITLE_MAX);
  const description = input.description.trim().slice(0, VALIDATION_LIMITS.DESCRIPTION_MAX);
  const duration = VALIDATION_LIMITS.DURATION_PATTERN.test(input.duration.trim())
    ? input.duration.trim()
    : '01:00';

  if (!title) {
    throw new Error('Video title is required.');
  }

  let videoUrl = '';
  let videoStoragePath = '';
  let fileSizeBytes = 0;

  if (input.sourceType === 'storage') {
    if (!input.videoFile) {
      throw new Error('Please choose an MP4 or WebM video file to upload.');
    }
    const ext = input.videoFile.name.split('.').pop()?.toLowerCase() === 'webm' ? 'webm' : 'mp4';
    videoStoragePath = `videos/${videoId}.${ext}`;
    fileSizeBytes = input.videoFile.size;
    input.onProgress?.(5, 'Uploading video to Firebase Storage...');
    videoUrl = await uploadBlobWithProgress(
      videoStoragePath,
      input.videoFile,
      input.videoFile.type || `video/${ext}`,
      (pct) => input.onProgress?.(Math.min(82, Math.round(pct * 0.82)), `Uploading video (${pct}%)`)
    );
  } else {
    const extUrl = (input.externalVideoUrl || '').trim();
    if (!isSafeVideoUrl(extUrl)) {
      throw new Error('Please provide a valid https:// MP4 or M3U8 video URL.');
    }
    videoUrl = extUrl;
  }

  let thumbnailUrl = '/src/assets/images/hero_alpine_odyssey_1797503319214.jpg';
  let thumbStoragePath = '';

  if (input.thumbnailBlob) {
    const thumbExt = input.thumbnailBlob.type.includes('webp')
      ? 'webp'
      : input.thumbnailBlob.type.includes('png')
      ? 'png'
      : 'jpg';
    thumbStoragePath = `thumbnails/${videoId}.${thumbExt}`;
    fileSizeBytes += input.thumbnailBlob.size;
    input.onProgress?.(86, 'Uploading auto-generated thumbnail...');
    thumbnailUrl = await uploadBlobWithProgress(
      thumbStoragePath,
      input.thumbnailBlob,
      input.thumbnailBlob.type || 'image/webp',
      (pct) => input.onProgress?.(86 + Math.round(pct * 0.1), 'Uploading thumbnail...')
    );
  } else if (input.customThumbnailUrl && isSafeThumbnailUrl(input.customThumbnailUrl)) {
    thumbnailUrl = input.customThumbnailUrl.trim();
  }

  input.onProgress?.(97, 'Saving metadata to Firestore...');

  const now = new Date();
  const expiresDate = new Date(now.getTime() + SEVEN_DAYS_MS);
  const path = `videos/${videoId}`;

  const docData = {
    title,
    description,
    category: input.category,
    videoUrl,
    thumbnailUrl,
    duration,
    views: 0,
    featured: Boolean(input.featured),
    status: 'published' as const,
    sourceType: input.sourceType,
    videoStoragePath,
    thumbStoragePath,
    fileSizeBytes,
    createdAt: serverTimestamp(),
    expiresAt: Timestamp.fromDate(expiresDate),
    updatedAt: serverTimestamp(),
    createdBy: input.adminUid,
  };

  try {
    await setDoc(doc(db, 'videos', videoId), docData);
    input.onProgress?.(100, 'Published');
    return {
      id: videoId,
      ...docData,
      createdAt: now,
      expiresAt: expiresDate,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function extendVideoExpiry(video: VideoItem): Promise<Date> {
  const path = `videos/${video.id}`;
  const baseMs = Math.max(Date.now(), video.expiresAt.getTime());
  const nextExpiry = new Date(baseMs + SEVEN_DAYS_MS);
  try {
    await updateDoc(doc(db, 'videos', video.id), {
      expiresAt: Timestamp.fromDate(nextExpiry),
      updatedAt: serverTimestamp(),
    });
    return nextExpiry;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleVideoFeatured(videoId: string, featured: boolean): Promise<void> {
  const path = `videos/${videoId}`;
  try {
    await updateDoc(doc(db, 'videos', videoId), {
      featured,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

async function safeDeleteStoragePath(storagePath: string): Promise<void> {
  if (!storagePath) return;
  try {
    await deleteObject(ref(storage, storagePath));
  } catch (error: unknown) {
    const code = (error as { code?: string })?.code || '';
    // Ignore missing storage objects so Firestore cleanup still finishes cleanly
    if (code !== 'storage/object-not-found') {
      throw error;
    }
  }
}

/**
 * Deletes Storage video + thumbnail files first to free space immediately,
 * then deletes the Firestore document.
 */
export async function deleteVideoWithStorage(video: VideoItem): Promise<void> {
  if (video.videoStoragePath) {
    await safeDeleteStoragePath(video.videoStoragePath);
  }
  if (video.thumbStoragePath) {
    await safeDeleteStoragePath(video.thumbStoragePath);
  }
  const path = `videos/${video.id}`;
  try {
    await deleteDoc(doc(db, 'videos', video.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Automated 7-Day Storage Cleanup:
 * Queries expired videos (expiresAt <= now), removes Storage files first,
 * removes Firestore records, and updates analytics/summary cleanup metrics.
 */
export async function runExpiredVideosCleanup(allVideos?: VideoItem[]): Promise<CleanupReport> {
  const videos = allVideos ?? (await fetchAllVideosForAdmin());
  const nowMs = Date.now();
  const expired = videos.filter((v) => v.expiresAt.getTime() <= nowMs);

  let deletedCount = 0;
  let freedBytes = 0;
  const errors: string[] = [];

  for (const video of expired) {
    try {
      await deleteVideoWithStorage(video);
      deletedCount += 1;
      freedBytes += video.fileSizeBytes;
    } catch (error) {
      errors.push(
        `Failed to delete "${video.title}": ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  try {
    await ensureAnalyticsDocExists();
    await updateDoc(doc(db, 'analytics', 'summary'), {
      totalCleanupDeleted: increment(deletedCount),
      lastCleanupAt: Timestamp.fromDate(new Date()),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    errors.push(
      `Analytics cleanup timestamp update skipped: ${error instanceof Error ? error.message : String(error)}`
    );
  }

  return { deletedCount, freedBytes, errors };
}

/**
 * Explicit admin action to seed the starter cinema catalog + default settings/analytics docs.
 */
export async function seedStarterCatalogToFirestore(adminUid: string): Promise<number> {
  const starter = getStarterCatalog();
  const batch = writeBatch(db);
  const now = Date.now();

  for (const item of starter) {
    const expiresDate = new Date(now + SEVEN_DAYS_MS);
    batch.set(doc(db, 'videos', item.id), {
      title: item.title,
      description: item.description,
      category: item.category,
      videoUrl: item.videoUrl,
      thumbnailUrl: item.thumbnailUrl,
      duration: item.duration,
      views: item.views,
      featured: item.featured,
      status: 'published',
      sourceType: 'demo',
      videoStoragePath: '',
      thumbStoragePath: '',
      fileSizeBytes: 0,
      createdAt: serverTimestamp(),
      expiresAt: Timestamp.fromDate(expiresDate),
      updatedAt: serverTimestamp(),
      createdBy: adminUid,
    });
  }

  batch.set(doc(db, 'settings', 'monetization'), {
    ...DEFAULT_AD_SETTINGS,
    updatedAt: serverTimestamp(),
    updatedBy: adminUid,
  });

  batch.set(doc(db, 'analytics', 'summary'), {
    totalAdUnlockClicks: 142,
    totalBannerImpressions: 3890,
    totalCleanupDeleted: 0,
    lastCleanupAt: Timestamp.fromDate(new Date()),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return starter.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'videos (seed batch)');
  }
}
