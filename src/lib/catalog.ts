import { AdSettings, AnalyticsSummary, VALIDATION_LIMITS, VideoCategory, VideoItem } from '../types';

export const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
export const FORTY_EIGHT_HOURS_MS = 48 * 60 * 60 * 1000;

/**
 * Curated family-friendly starter catalog using generated cinema artwork.
 * Displayed cleanly as an instant preview before first admin upload, and can be
 * seeded into Firestore in one click from the Admin Panel.
 */
export function getStarterCatalog(): VideoItem[] {
  const now = Date.now();
  return [
    {
      id: 'cine-alpine-odyssey',
      title: 'Summit Beyond Dusk: The Alpine Ridge Crossing',
      description:
        'Follow an expedition team traversing a snowbound high-altitude ridge at twilight as distant alpine valleys light up below. Filmed in wide anamorphic 4K with immersive natural sound.',
      category: 'Trending',
      videoUrl: 'demo://alpine-odyssey',
      thumbnailUrl: '/src/assets/images/hero_alpine_odyssey_1797503319214.jpg',
      duration: '18:42',
      views: 48290,
      featured: true,
      status: 'published',
      sourceType: 'demo',
      videoStoragePath: '',
      thumbStoragePath: '',
      fileSizeBytes: 0,
      createdAt: new Date(now - 6 * 3600 * 1000),
      expiresAt: new Date(now + 6.75 * 86400 * 1000),
      updatedAt: new Date(now - 6 * 3600 * 1000),
      createdBy: 'starter_catalog',
    },
    {
      id: 'cine-midnight-expressway',
      title: 'Midnight Loop: Rain Over the Tokyo Expressway',
      description:
        'A high-precision night driving film capturing rain-slicked expressway bends, neon-amber reflections, and twin-turbo acoustics through central Tokyo after midnight.',
      category: 'Action',
      videoUrl: 'demo://midnight-expressway',
      thumbnailUrl: '/src/assets/images/thumb_midnight_expressway_1797503319598.jpg',
      duration: '12:15',
      views: 36410,
      featured: true,
      status: 'published',
      sourceType: 'demo',
      videoStoragePath: '',
      thumbStoragePath: '',
      fileSizeBytes: 0,
      createdAt: new Date(now - 14 * 3600 * 1000),
      expiresAt: new Date(now + 6.4 * 86400 * 1000),
      updatedAt: new Date(now - 14 * 3600 * 1000),
      createdBy: 'starter_catalog',
    },
    {
      id: 'cine-orbital-horizon',
      title: 'First Light in Low Orbit: Earthrise 70mm',
      description:
        'An atmospheric sci-fi documentary short peering through the observation deck of an orbital research station as sunrise arcs across Earth’s upper atmosphere.',
      category: 'Exclusive',
      videoUrl: 'demo://orbital-horizon',
      thumbnailUrl: '/src/assets/images/thumb_orbital_horizon_1797503318978.jpg',
      duration: '22:08',
      views: 29850,
      featured: true,
      status: 'published',
      sourceType: 'demo',
      videoStoragePath: '',
      thumbStoragePath: '',
      fileSizeBytes: 0,
      createdAt: new Date(now - 22 * 3600 * 1000),
      expiresAt: new Date(now + 6.08 * 86400 * 1000),
      updatedAt: new Date(now - 22 * 3600 * 1000),
      createdBy: 'starter_catalog',
    },
    {
      id: 'cine-sahara-rally',
      title: 'Dune Crest 42: Full Throttle Across the Erg',
      description:
        'Raw onboard telemetry and long-lens desert cinematography from an off-road rally crew charging across towering golden dunes at sunset.',
      category: 'Action',
      videoUrl: 'demo://sahara-rally',
      thumbnailUrl: '/src/assets/images/thumb_sahara_rally_1797503317216.jpg',
      duration: '09:54',
      views: 61920,
      featured: false,
      status: 'published',
      sourceType: 'demo',
      videoStoragePath: '',
      thumbStoragePath: '',
      fileSizeBytes: 0,
      createdAt: new Date(now - 30 * 3600 * 1000),
      expiresAt: new Date(now + 5.75 * 86400 * 1000),
      updatedAt: new Date(now - 30 * 3600 * 1000),
      createdBy: 'starter_catalog',
    },
    {
      id: 'cine-abyssal-expedition',
      title: 'Athena Descent: 3,200 Meters Below the Ridge',
      description:
        'Board deep-sea submersible Athena on a rare dive into pitch-black volcanic trenches illuminated only by twin halogen beams and bioluminescent currents.',
      category: 'Exclusive',
      videoUrl: 'demo://abyssal-expedition',
      thumbnailUrl: '/src/assets/images/thumb_abyssal_expedition_1797503319006.jpg',
      duration: '27:30',
      views: 19440,
      featured: false,
      status: 'published',
      sourceType: 'demo',
      videoStoragePath: '',
      thumbStoragePath: '',
      fileSizeBytes: 0,
      createdAt: new Date(now - 52 * 3600 * 1000),
      expiresAt: new Date(now + 4.8 * 86400 * 1000),
      updatedAt: new Date(now - 52 * 3600 * 1000),
      createdBy: 'starter_catalog',
    },
    {
      id: 'cine-ember-kitchen',
      title: 'Live Fire Craft: One Night on the Charcoal Line',
      description:
        'A tightly paced culinary short stepping behind the open-flame hearth where timing, oak embers, and split-second teamwork shape an entire evening service.',
      category: 'Shorts',
      videoUrl: 'demo://ember-kitchen',
      thumbnailUrl: '/src/assets/images/thumb_ember_kitchen_1797503319780.jpg',
      duration: '04:18',
      views: 53180,
      featured: false,
      status: 'published',
      sourceType: 'demo',
      videoStoragePath: '',
      thumbStoragePath: '',
      fileSizeBytes: 0,
      createdAt: new Date(now - 8 * 3600 * 1000),
      expiresAt: new Date(now + 6.65 * 86400 * 1000),
      updatedAt: new Date(now - 8 * 3600 * 1000),
      createdBy: 'starter_catalog',
    },
    {
      id: 'cine-viral-drift-cut',
      title: '60 Seconds in the Rain: Wangan Cornering Cut',
      description:
        'Rapid-cut vertical-friendly highlight reel capturing wet-track counter-steering and crisp exhaust echoes along the elevated bayshore expressway.',
      category: 'Viral',
      videoUrl: 'demo://midnight-expressway',
      thumbnailUrl: '/src/assets/images/thumb_midnight_expressway_1797503319598.jpg',
      duration: '01:08',
      views: 94120,
      featured: false,
      status: 'published',
      sourceType: 'demo',
      videoStoragePath: '',
      thumbStoragePath: '',
      fileSizeBytes: 0,
      createdAt: new Date(now - 3 * 3600 * 1000),
      expiresAt: new Date(now + 6.87 * 86400 * 1000),
      updatedAt: new Date(now - 3 * 3600 * 1000),
      createdBy: 'starter_catalog',
    },
    {
      id: 'cine-shorts-dune-jump',
      title: 'Airborne Over the Crest: Sahara Slow-Mo Clip',
      description:
        'Shot at 240 frames per second, watch a desert trophy truck launch clean over a razorback sand dune into golden twilight dust.',
      category: 'Shorts',
      videoUrl: 'demo://sahara-rally',
      thumbnailUrl: '/src/assets/images/thumb_sahara_rally_1797503317216.jpg',
      duration: '01:45',
      views: 72650,
      featured: false,
      status: 'published',
      sourceType: 'demo',
      videoStoragePath: '',
      thumbStoragePath: '',
      fileSizeBytes: 0,
      createdAt: new Date(now - 18 * 3600 * 1000),
      expiresAt: new Date(now + 6.25 * 86400 * 1000),
      updatedAt: new Date(now - 18 * 3600 * 1000),
      createdBy: 'starter_catalog',
    },
  ];
}

export const DEFAULT_AD_SETTINGS: AdSettings = {
  preRollEnabled: true,
  preRollMode: 'direct_link',
  directLinkUrl: 'https://www.google.com',
  preRollCountdownSec: 5,
  preRollVideoUrl: '',
  preRollVideoClickUrl: '',
  preRollHeadline: 'Tap below to unlock HD playback in 5 seconds',
  topLeaderboardEnabled: true,
  topLeaderboardHtml: '',
  inFeedNativeEnabled: true,
  inFeedFrequency: 4,
  inFeedNativeHtml: '',
  mobileAnchorEnabled: true,
  mobileAnchorHtml: '',
  abovePlayerEnabled: true,
  abovePlayerHtml: '',
  belowPlayerEnabled: true,
  belowPlayerHtml: '',
  globalHeadScript: '',
  globalBodyScript: '',
  enableGlobalScripts: false,
};

export const DEFAULT_ANALYTICS: AnalyticsSummary = {
  totalAdUnlockClicks: 0,
  totalBannerImpressions: 0,
  totalCleanupDeleted: 0,
  lastCleanupAt: new Date(),
  updatedAt: new Date(),
};

export function isSafeHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.length > VALIDATION_LIMITS.URL_MAX) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeVideoUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > VALIDATION_LIMITS.URL_MAX) return false;
  if (trimmed.startsWith('demo://')) return true;
  return isSafeHttpUrl(trimmed);
}

export function isSafeThumbnailUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > VALIDATION_LIMITS.URL_MAX) return false;
  if (trimmed.startsWith('/src/assets/')) return true;
  return isSafeHttpUrl(trimmed);
}

export function formatViews(views: number): string {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M`;
  if (views >= 1_000) return `${(views / 1_000).toFixed(1)}K`;
  return String(Math.max(0, Math.floor(views)));
}

export function formatRelativeAge(date: Date): string {
  const diffMs = Math.max(0, Date.now() - date.getTime());
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function isVideoNew(createdAt: Date): boolean {
  return Date.now() - createdAt.getTime() <= FORTY_EIGHT_HOURS_MS;
}

export function formatExpiryCountdown(expiresAt: Date): {
  label: string;
  isExpired: boolean;
  urgency: 'nominal' | 'warning' | 'expired';
} {
  const diffMs = expiresAt.getTime() - Date.now();
  if (diffMs <= 0) {
    return { label: 'Expired — Ready for cleanup', isExpired: true, urgency: 'expired' };
  }
  const totalHours = Math.floor(diffMs / 3600000);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const mins = Math.floor((diffMs % 3600000) / 60000);
  const label =
    days > 0 ? `Expires in ${days}d ${hours}h` : `Expires in ${hours}h ${mins}m`;
  const urgency = days <= 1 ? 'warning' : 'nominal';
  return { label, isExpired: false, urgency };
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 100 ? val.toFixed(0) : val.toFixed(1)} ${units[idx]}`;
}

export function formatDurationFromSeconds(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '00:30';
  const rounded = Math.round(totalSeconds);
  const hrs = Math.floor(rounded / 3600);
  const mins = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export function sanitizeSlugId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export interface GeneratedThumbnailResult {
  blob: Blob;
  previewUrl: string;
  durationFormatted: string;
  durationSeconds: number;
  width: number;
  height: number;
  mimeType: string;
}

/**
 * Automatic Browser-Side Thumbnail Generator (HTML5 <video> + <canvas>).
 * Seeks to `seekSeconds` (default 2.5s), draws a crisp compressed WebP/JPEG frame,
 * and returns a lightweight Blob ready for Firebase Storage upload + live preview URL.
 */
export async function generateThumbnailFromVideoFile(
  file: File,
  seekSeconds = 2.5
): Promise<GeneratedThumbnailResult> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = 'anonymous';
    video.src = objectUrl;

    const cleanup = () => {
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(objectUrl);
    };

    const failTimer = window.setTimeout(() => {
      cleanup();
      reject(new Error('Thumbnail generation timed out. You can upload a custom thumbnail instead.'));
    }, 15000);

    video.onloadedmetadata = () => {
      const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 10;
      const targetTime = Math.min(Math.max(0.2, seekSeconds), Math.max(0.2, duration - 0.3));
      try {
        video.currentTime = targetTime;
      } catch {
        video.currentTime = 0;
      }
    };

    video.onseeked = () => {
      window.clearTimeout(failTimer);
      try {
        const vw = video.videoWidth || 1280;
        const vh = video.videoHeight || 720;
        const maxWidth = 960;
        const scale = vw > maxWidth ? maxWidth / vw : 1;
        const canvasWidth = Math.max(320, Math.round(vw * scale));
        const canvasHeight = Math.max(180, Math.round(vh * scale));

        const canvas = document.createElement('canvas');
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          cleanup();
          reject(new Error('Canvas 2D context unavailable in this browser.'));
          return;
        }
        ctx.drawImage(video, 0, 0, canvasWidth, canvasHeight);

        const tryEncode = (mimeType: string, quality: number) => {
          canvas.toBlob(
            (blob) => {
              if (!blob && mimeType === 'image/webp') {
                tryEncode('image/jpeg', 0.82);
                return;
              }
              if (!blob) {
                cleanup();
                reject(new Error('Could not compress captured video frame.'));
                return;
              }
              const previewUrl = URL.createObjectURL(blob);
              const durationSeconds = Number.isFinite(video.duration) ? video.duration : 0;
              cleanup();
              resolve({
                blob,
                previewUrl,
                durationFormatted: formatDurationFromSeconds(durationSeconds),
                durationSeconds,
                width: canvasWidth,
                height: canvasHeight,
                mimeType: blob.type || mimeType,
              });
            },
            mimeType,
            quality
          );
        };

        tryEncode('image/webp', 0.8);
      } catch (err) {
        cleanup();
        reject(err instanceof Error ? err : new Error('Failed to capture video frame.'));
      }
    };

    video.onerror = () => {
      window.clearTimeout(failTimer);
      cleanup();
      reject(new Error('Could not decode this video format in browser. Please choose an MP4 or WebM file.'));
    };
  });
}

export async function generateThumbnailFromExternalVideoUrl(
  videoUrl: string,
  seekSeconds = 2.5
): Promise<GeneratedThumbnailResult> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = 'anonymous';
    video.src = videoUrl;

    const cleanup = () => {
      video.removeAttribute('src');
      video.load();
    };

    const failTimer = window.setTimeout(() => {
      cleanup();
      reject(new Error('External video thumbnail generation timed out.'));
    }, 12000);

    video.onloadedmetadata = () => {
      const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 10;
      const targetTime = Math.min(Math.max(0.2, seekSeconds), Math.max(0.2, duration * 0.15));
      try {
        video.currentTime = targetTime;
      } catch {
        video.currentTime = 0;
      }
    };

    video.onseeked = () => {
      window.clearTimeout(failTimer);
      try {
        const vw = video.videoWidth || 1280;
        const vh = video.videoHeight || 720;
        const maxWidth = 800;
        const scale = vw > maxWidth ? maxWidth / vw : 1;
        const canvasWidth = Math.max(320, Math.round(vw * scale));
        const canvasHeight = Math.max(180, Math.round(vh * scale));

        const canvas = document.createElement('canvas');
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          cleanup();
          reject(new Error('Canvas 2D context unavailable.'));
          return;
        }
        ctx.drawImage(video, 0, 0, canvasWidth, canvasHeight);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              cleanup();
              reject(new Error('Canvas tainted by CORS.'));
              return;
            }
            const previewUrl = URL.createObjectURL(blob);
            const durationSeconds = Number.isFinite(video.duration) ? video.duration : 0;
            cleanup();
            resolve({
              blob,
              previewUrl,
              durationFormatted: formatDurationFromSeconds(durationSeconds),
              durationSeconds,
              width: canvasWidth,
              height: canvasHeight,
              mimeType: blob.type || 'image/jpeg',
            });
          },
          'image/jpeg',
          0.78
        );
      } catch (err) {
        cleanup();
        reject(err instanceof Error ? err : new Error('CORS restriction on external video.'));
      }
    };

    video.onerror = () => {
      window.clearTimeout(failTimer);
      cleanup();
      reject(new Error('Could not load external video stream.'));
    };
  });
}

export const CATEGORY_FILTER_OPTIONS: readonly ('All' | VideoCategory)[] = [
  'All',
  'Trending',
  'Action',
  'Viral',
  'Exclusive',
  'Shorts',
] as const;
