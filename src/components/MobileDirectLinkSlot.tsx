import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ExternalLink, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { isSafeHttpUrl } from '../lib/catalog';
import { AdSettings } from '../types';

interface MobileDirectLinkSlotProps {
  settings: AdSettings;
  onUnlockClickTracked: () => void;
}

export function MobileDirectLinkSlot({
  settings,
  onUnlockClickTracked,
}: MobileDirectLinkSlotProps) {
  if (typeof window !== 'undefined' && window.location.hash.toLowerCase().includes('admin')) {
    return null;
  }

  const countdownDuration = Math.max(0, Math.min(30, settings.preRollCountdownSec));
  const [stage, setStage] = useState<'ready' | 'counting' | 'done'>('ready');
  const [secondsLeft, setSecondsLeft] = useState<number>(countdownDuration);
  const [muted, setMuted] = useState(true);
  const trackedRef = useRef(false);

  const safeDirectLink = isSafeHttpUrl(settings.directLinkUrl)
    ? settings.directLinkUrl.trim()
    : '';
  const safePreRollVideo = isSafeHttpUrl(settings.preRollVideoUrl)
    ? settings.preRollVideoUrl.trim()
    : '';
  const safeClickUrl = isSafeHttpUrl(settings.preRollVideoClickUrl)
    ? settings.preRollVideoClickUrl.trim()
    : safeDirectLink;

  useEffect(() => {
    setSecondsLeft(countdownDuration);
    setStage(settings.preRollMode === 'video' ? 'counting' : 'ready');
    trackedRef.current = false;
  }, [settings.preRollMode, countdownDuration]);

  useEffect(() => {
    if (stage !== 'counting') return;
    if (secondsLeft <= 0) {
      setStage('done');
      return;
    }
    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [stage, secondsLeft]);

  if (!settings.preRollEnabled) return null;

  const trackOnce = () => {
    if (!trackedRef.current) {
      trackedRef.current = true;
      onUnlockClickTracked();
    }
  };

  if (settings.preRollMode === 'video') {
    const canSkip = secondsLeft <= 0;
    return (
      <section
        aria-label="Video Ad Slot"
        className="relative aspect-video w-full rounded-xl overflow-hidden bg-[#12141d] border border-white/[0.08]"
      >
        {safePreRollVideo ? (
          <video
            src={safePreRollVideo}
            autoPlay
            loop
            muted={muted}
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center gap-1.5 border border-dashed border-white/[0.08] rounded-xl">
            <span className="text-[11px] font-medium text-amber-400">
              Sponsored Video Ad Slot
            </span>
            <p className="text-sm font-semibold text-white">
              {settings.preRollHeadline || 'Custom Pre-Roll Video Ad'}
            </p>
            <span className="text-[11px] font-mono text-[#8b92a5]">
              16:9 · MP4 / WebM Sponsor Slot
            </span>
          </div>
        )}

        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
          <span className="px-2 py-0.5 rounded bg-black/75 text-[11px] font-medium text-amber-400">
            Ad
          </span>
          {safePreRollVideo && (
            <button
              type="button"
              onClick={() => setMuted((prev) => !prev)}
              aria-label={muted ? 'Unmute ad' : 'Mute ad'}
              className="pointer-events-auto min-h-[34px] min-w-[34px] rounded-lg bg-black/75 text-white flex items-center justify-center"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          )}
        </div>

        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
          {safeClickUrl ? (
            <a
              href={safeClickUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={trackOnce}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-black/80 text-[11px] font-medium text-white border border-white/15"
            >
              <span>Visit</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          ) : (
            <span />
          )}

          <button
            type="button"
            disabled={!canSkip}
            onClick={() => {
              trackOnce();
              setStage('done');
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums ${
              canSkip
                ? 'bg-[#e50914] text-white'
                : 'bg-black/80 text-[#cbd2df] border border-white/15'
            }`}
          >
            {canSkip ? (
              <>
                <span>Skip Ad</span>
                <SkipForward className="w-3.5 h-3.5" />
              </>
            ) : (
              <span>Skip in {secondsLeft}s</span>
            )}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Direct Link Ad Slot"
      className="w-full rounded-xl bg-[#12141d] border border-white/[0.08] p-4 text-center space-y-3"
    >
      <div className="space-y-1">
        <span className="text-[11px] font-medium text-amber-400">
          Sponsored Direct Link Slot
        </span>
        <p className="text-sm font-semibold text-white text-balance">
          {settings.preRollHeadline || 'Tap below to continue via Direct Link'}
        </p>
      </div>

      {stage === 'counting' ? (
        <div className="py-2 text-xs font-mono tabular-nums text-[#cbd2df]">
          Verifying ad click... {secondsLeft}s
        </div>
      ) : stage === 'done' ? (
        <div className="py-1.5 flex items-center justify-center gap-2 text-xs font-medium text-emerald-400">
          <CheckCircle2 className="w-4 h-4" />
          <span>Direct Link Completed</span>
          <button
            type="button"
            onClick={() => {
              setStage('ready');
              setSecondsLeft(countdownDuration);
              trackedRef.current = false;
            }}
            className="ml-2 text-[#9ca3af] hover:text-white underline"
          >
            Reset
          </button>
        </div>
      ) : safeDirectLink ? (
        <a
          href={safeDirectLink}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            trackOnce();
            if (countdownDuration > 0) {
              setSecondsLeft(countdownDuration);
              setStage('counting');
            } else {
              setStage('done');
            }
          }}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#e50914] hover:bg-[#f6121d] active:scale-[0.98] text-white text-sm font-semibold transition-all"
        >
          <span>Open Sponsored Link</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      ) : (
        <button
          type="button"
          onClick={() => {
            trackOnce();
            setStage(countdownDuration > 0 ? 'counting' : 'done');
          }}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#e50914] hover:bg-[#f6121d] text-white text-sm font-semibold transition-colors"
        >
          <span>Direct Link Ad CTA</span>
        </button>
      )}
    </section>
  );
}
