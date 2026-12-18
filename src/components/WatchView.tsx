import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Clock, ExternalLink, Share2 } from 'lucide-react';
import { ADSTERRA_SMARTLINK, AD_BANNER_UNITS } from '../lib/ads';
import { formatExpiryCountdown, formatRelativeAge, formatViews } from '../lib/catalog';
import { AdSettings, VideoItem } from '../types';
import { AdBanner } from './AdBanner';
import { NativeBannerAd } from './NativeBannerAd';
import { PreRollAdGate } from './PreRollAdGate';
import { VideoCard } from './VideoCard';
import { VideoPlayer } from './VideoPlayer';

interface WatchViewProps {
  video: VideoItem;
  relatedVideos: VideoItem[];
  adSettings: AdSettings;
  onBack: () => void;
  onSelectVideo: (video: VideoItem) => void;
  onVideoPlayed: (video: VideoItem) => void;
  onAdUnlockClick: () => void;
  onBannerImpression: () => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

export function WatchView({
  video,
  relatedVideos,
  adSettings,
  onBack,
  onSelectVideo,
  onVideoPlayed,
  onAdUnlockClick,
  onBannerImpression,
  onNotify,
}: WatchViewProps) {
  const [unlocked, setUnlocked] = useState(!adSettings.preRollEnabled);
  const [copied, setCopied] = useState(false);
  const viewCountedForId = useRef<string | null>(null);

  useEffect(() => {
    setUnlocked(!adSettings.preRollEnabled);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [video.id, adSettings.preRollEnabled]);

  useEffect(() => {
    if (unlocked && viewCountedForId.current !== video.id) {
      viewCountedForId.current = video.id;
      onVideoPlayed(video);
    }
  }, [unlocked, video, onVideoPlayed]);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/watch/${video.id}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${video.title} — CinePulse`,
          text: video.description.slice(0, 120),
          url: shareUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      onNotify('success', 'Watch link copied', 'Share this link anywhere to drive views.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('info', 'Share URL ready', shareUrl);
    }
  };

  const expiry = formatExpiryCountdown(video.expiresAt);

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-4 pb-20 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[40px] text-sm font-medium text-[#b3bac8] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Browse</span>
        </button>

        <a
          href={ADSTERRA_SMARTLINK}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#161923] hover:bg-[#1e2230] border border-white/10 text-xs font-medium text-amber-400 transition-colors whitespace-nowrap"
        >
          <span>Watch Mirror Link</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Banner 728x90 (Desktop) / 320x50 (Mobile) */}
      <div className="flex justify-center">
        <div className="hidden md:block">
          <AdBanner config={AD_BANNER_UNITS.banner728x90} onImpression={onBannerImpression} />
        </div>
        <div className="block md:hidden">
          <AdBanner config={AD_BANNER_UNITS.banner320x50} onImpression={onBannerImpression} />
        </div>
      </div>

      {/* Theater Video Player */}
      <section aria-label="Video player" className="w-full">
        <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/10 shadow-2xl shadow-black/70">
          {!unlocked && adSettings.preRollEnabled ? (
            <PreRollAdGate
              video={video}
              settings={adSettings}
              onUnlocked={() => setUnlocked(true)}
              onUnlockClickTracked={onAdUnlockClick}
            />
          ) : (
            <VideoPlayer video={video} autoPlay />
          )}
        </div>
      </section>

      {/* Video Details */}
      <section className="space-y-4 pb-2 border-b border-white/[0.08]">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <h1 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold text-white leading-tight text-balance">
              {video.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#9ca3af]">
              <span className="text-[#f87171] font-medium">{video.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatViews(video.views)} views</span>
              <span aria-hidden="true">·</span>
              <span>{formatRelativeAge(video.createdAt)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{video.duration}</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[#8b92a5] tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                {expiry.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-start">
            <a
              href={ADSTERRA_SMARTLINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#e50914] hover:bg-[#f6121d] text-sm font-semibold text-white transition-colors"
            >
              <span>Download / Stream Mirror</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#161923] hover:bg-[#1f2332] border border-white/10 text-sm font-medium text-white transition-colors whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>
        </div>

        {video.description && (
          <p className="text-sm sm:text-[15px] text-[#cbd2df] leading-relaxed max-w-3xl pb-4">
            {video.description}
          </p>
        )}
      </section>

      {/* Banner 300x250 Below Player */}
      <div className="flex justify-center py-2">
        <AdBanner config={AD_BANNER_UNITS.banner300x250} onImpression={onBannerImpression} />
      </div>

      {/* Native Banner Ad */}
      <NativeBannerAd onImpression={onBannerImpression} />

      {/* Related Videos */}
      {relatedVideos.length > 0 && (
        <section aria-label="Related videos" className="pt-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
              Related Videos
            </h2>
            <span className="text-xs text-[#8b92a5] tabular-nums">
              {relatedVideos.length} titles
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {relatedVideos.map((item) => (
              <VideoCard key={item.id} video={item} onSelect={onSelectVideo} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
