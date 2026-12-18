import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Film,
  Image as ImageIcon,
  Link2,
  Loader2,
  RefreshCw,
  Upload,
} from 'lucide-react';
import {
  formatBytes,
  generateThumbnailFromVideoFile,
  isSafeThumbnailUrl,
  isSafeVideoUrl,
} from '../../lib/catalog';
import { createVideoEntry } from '../../services/firestoreService';
import {
  VALIDATION_LIMITS,
  VIDEO_CATEGORIES,
  VideoCategory,
  VideoItem,
} from '../../types';

interface AdminUploadFormProps {
  adminUid: string;
  onVideoCreated: (video: VideoItem) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

export function AdminUploadForm({
  adminUid,
  onVideoCreated,
  onNotify,
}: AdminUploadFormProps) {
  const [sourceType, setSourceType] = useState<'storage' | 'external'>('storage');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<VideoCategory>('Trending');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('02:30');
  const [featured, setFeatured] = useState(false);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [externalVideoUrl, setExternalVideoUrl] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const [thumbBlob, setThumbBlob] = useState<Blob | null>(null);
  const [thumbPreviewUrl, setThumbPreviewUrl] = useState<string>('');
  const [customThumbUrl, setCustomThumbUrl] = useState<string>('');
  const [thumbInfo, setThumbInfo] = useState<string>('');
  const [seekSeconds, setSeekSeconds] = useState<number>(2.5);
  const [detectedDurationSec, setDetectedDurationSec] = useState<number>(0);
  const [capturingThumb, setCapturingThumb] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [progressStage, setProgressStage] = useState('');

  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const customThumbInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (thumbPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(thumbPreviewUrl);
      }
    };
  }, [thumbPreviewUrl]);

  const captureFrame = async (file: File, targetSec: number) => {
    setCapturingThumb(true);
    try {
      const result = await generateThumbnailFromVideoFile(file, targetSec);
      setThumbPreviewUrl((prev) => {
        if (prev.startsWith('blob:')) URL.revokeObjectURL(prev);
        return result.previewUrl;
      });
      setThumbBlob(result.blob);
      setDuration(result.durationFormatted);
      setDetectedDurationSec(result.durationSeconds);
      setThumbInfo(
        `${result.width}×${result.height} · ${formatBytes(result.blob.size)} (${result.mimeType.replace('image/', '').toUpperCase()})`
      );
    } catch (err) {
      onNotify(
        'error',
        'Auto-thumbnail skipped',
        err instanceof Error ? err.message : 'Upload a custom thumbnail instead.'
      );
    } finally {
      setCapturingThumb(false);
    }
  };

  const handleVideoFileSelected = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      onNotify('error', 'Unsupported file', 'Please select an MP4 or WebM video file.');
      return;
    }
    setVideoFile(file);
    if (!title.trim()) {
      const cleanName = file.name
        .replace(/\.[^/.]+$/, '')
        .replace(/[_-]+/g, ' ')
        .trim()
        .slice(0, VALIDATION_LIMITS.TITLE_MAX);
      setTitle(cleanName);
    }
    setSeekSeconds(2.5);
    void captureFrame(file, 2.5);
  };

  const handleCustomThumbFile = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('error', 'Unsupported image', 'Please choose a JPEG, WebP, or PNG thumbnail.');
      return;
    }
    const url = URL.createObjectURL(file);
    setThumbPreviewUrl((prev) => {
      if (prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return url;
    });
    setThumbBlob(file);
    setThumbInfo(`Custom image · ${formatBytes(file.size)}`);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleVideoFileSelected(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onNotify('error', 'Title required', 'Enter a video title before publishing.');
      return;
    }
    if (sourceType === 'storage' && !videoFile) {
      onNotify('error', 'Video file required', 'Choose an MP4 or WebM file to upload.');
      return;
    }
    if (sourceType === 'external' && !isSafeVideoUrl(externalVideoUrl)) {
      onNotify('error', 'Invalid URL', 'Enter a valid https:// MP4 or M3U8 stream URL.');
      return;
    }

    setSubmitting(true);
    setProgressPct(2);
    setProgressStage('Preparing upload...');

    try {
      const created = await createVideoEntry({
        title,
        description,
        category,
        duration,
        featured,
        sourceType,
        videoFile,
        externalVideoUrl,
        thumbnailBlob: thumbBlob,
        customThumbnailUrl: customThumbUrl,
        adminUid,
        onProgress: (pct, stage) => {
          setProgressPct(pct);
          setProgressStage(stage);
        },
      });

      onVideoCreated(created);
      onNotify('success', 'Video published', `"${created.title}" is live.`);

      setTitle('');
      setDescription('');
      setDuration('02:30');
      setFeatured(false);
      setVideoFile(null);
      setExternalVideoUrl('');
      setThumbBlob(null);
      setThumbPreviewUrl('');
      setCustomThumbUrl('');
      setThumbInfo('');
      setDetectedDurationSec(0);
      setProgressPct(0);
      setProgressStage('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed.';
      onNotify('error', 'Publish failed', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
        <div>
          <h2 className="font-display text-xl font-bold text-white">Upload New Video</h2>
          <p className="text-xs sm:text-sm text-[#9ca3af] mt-0.5">
            Automatically captures a thumbnail and sets 7-day auto-expiry schedule.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#161923] border border-white/[0.08] self-start">
          <button
            type="button"
            onClick={() => setSourceType('storage')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              sourceType === 'storage'
                ? 'bg-[#e50914] text-white'
                : 'text-[#9ca3af] hover:text-white'
            }`}
          >
            Firebase Storage
          </button>
          <button
            type="button"
            onClick={() => setSourceType('external')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              sourceType === 'external'
                ? 'bg-[#e50914] text-white'
                : 'text-[#9ca3af] hover:text-white'
            }`}
          >
            External URL (MP4 / M3U8)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          {sourceType === 'storage' ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => videoInputRef.current?.click()}
              className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
                dragActive
                  ? 'border-[#e50914] bg-[#e50914]/10'
                  : 'border-white/15 hover:border-white/30 bg-[#12141c]'
              }`}
            >
              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/webm,video/*"
                className="hidden"
                onChange={(e) => handleVideoFileSelected(e.target.files?.[0] || null)}
              />
              <div className="w-12 h-12 rounded-xl bg-[#1a1e2b] text-[#e50914] flex items-center justify-center mx-auto mb-3">
                <Upload className="w-6 h-6" />
              </div>
              {videoFile ? (
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-white truncate px-2">
                    {videoFile.name}
                  </p>
                  <p className="text-xs text-[#9ca3af] font-mono tabular-nums">
                    {formatBytes(videoFile.size)} · Click to change file
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-white">
                    Drop MP4 / WebM video or tap to browse
                  </p>
                  <p className="text-xs text-[#8b92a5]">
                    Instant HTML5 canvas thumbnail extraction
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#12141c] border border-white/[0.08] p-4 space-y-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#d1d5db] flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-[#e50914]" />
                  Direct Video Stream URL (MP4 / WebM / M3U8)
                </span>
                <input
                  type="url"
                  value={externalVideoUrl}
                  onChange={(e) => setExternalVideoUrl(e.target.value)}
                  placeholder="https://cdn.example.com/streams/movie.m3u8"
                  className="w-full bg-[#0b0c10] border border-white/10 focus:border-[#e50914] rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none"
                />
              </label>
            </div>
          )}

          <div className="rounded-2xl bg-[#12141c] border border-white/[0.08] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#e5e7eb]">
                Thumbnail Preview
              </span>
              <input
                ref={customThumbInputRef}
                type="file"
                accept="image/jpeg,image/webp,image/png"
                className="hidden"
                onChange={(e) => handleCustomThumbFile(e.target.files?.[0] || null)}
              />
              <button
                type="button"
                onClick={() => customThumbInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#f87171] hover:text-white transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Custom Image</span>
              </button>
            </div>

            <div className="relative aspect-video rounded-xl overflow-hidden bg-[#0b0c10] border border-white/[0.07] flex items-center justify-center">
              {capturingThumb ? (
                <div className="flex flex-col items-center gap-2 text-xs text-[#9ca3af]">
                  <Loader2 className="w-6 h-6 animate-spin text-[#e50914]" />
                  <span>Capturing frame...</span>
                </div>
              ) : thumbPreviewUrl || (customThumbUrl && isSafeThumbnailUrl(customThumbUrl)) ? (
                <img
                  src={thumbPreviewUrl || customThumbUrl}
                  alt="Thumbnail"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-center px-4 text-[#6b7280]">
                  <Film className="w-7 h-7 opacity-40" />
                  <span className="text-xs">Select video to auto-capture frame</span>
                </div>
              )}
            </div>

            {thumbInfo && (
              <p className="text-[11px] font-mono tabular-nums text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{thumbInfo}</span>
              </p>
            )}

            {videoFile && detectedDurationSec > 1 && (
              <div className="pt-1 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-[#9ca3af]">
                  <span>Frame timestamp</span>
                  <span className="font-mono tabular-nums text-white">
                    {seekSeconds.toFixed(1)}s
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0.5}
                    max={Math.max(1, Math.floor(detectedDurationSec - 0.5))}
                    step={0.5}
                    value={seekSeconds}
                    onChange={(e) => setSeekSeconds(Number(e.target.value))}
                    className="flex-1 accent-[#e50914]"
                  />
                  <button
                    type="button"
                    disabled={capturingThumb}
                    onClick={() => void captureFrame(videoFile, seekSeconds)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1a1e2b] text-xs text-white"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Recapture</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-[#12141c] border border-white/[0.08] p-5 space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#d1d5db]">
              Video Title <span className="text-[#e50914]">*</span>
            </span>
            <input
              type="text"
              required
              maxLength={VALIDATION_LIMITS.TITLE_MAX}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Summit Beyond Dusk"
              className="w-full bg-[#0b0c10] border border-white/10 focus:border-[#e50914] rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#d1d5db]">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as VideoCategory)}
                className="w-full bg-[#0b0c10] border border-white/10 focus:border-[#e50914] rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none"
              >
                {VIDEO_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#d1d5db]">Duration (MM:SS)</span>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="04:30"
                className="w-full bg-[#0b0c10] border border-white/10 focus:border-[#e50914] rounded-lg px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#d1d5db]">Description</span>
            <textarea
              rows={4}
              maxLength={VALIDATION_LIMITS.DESCRIPTION_MAX}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write synopsis..."
              className="w-full bg-[#0b0c10] border border-white/10 focus:border-[#e50914] rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none resize-y"
            />
          </label>

          <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#0b0c10] border border-white/[0.07] cursor-pointer">
            <div>
              <span className="text-sm font-semibold text-white block">Feature in Hero</span>
              <span className="text-xs text-[#8b92a5]">Pin to homepage carousel</span>
            </div>
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="w-5 h-5 accent-[#e50914] rounded cursor-pointer"
            />
          </label>

          {submitting && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#d1d5db] font-medium">{progressStage}</span>
                <span className="font-mono tabular-nums text-white font-semibold">
                  {progressPct}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  style={{ width: `${progressPct}%` }}
                  className="h-full bg-[#e50914] transition-all duration-200"
                />
              </div>
            </div>
          )}

          <div className="pt-2 flex items-center justify-between gap-3">
            <span className="text-xs text-[#8b92a5]">7-day auto-expiry schedule</span>
            <button
              type="submit"
              disabled={submitting || capturingThumb}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#e50914] hover:bg-[#f6121d] disabled:opacity-50 text-white text-sm font-semibold transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Publish Video</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
