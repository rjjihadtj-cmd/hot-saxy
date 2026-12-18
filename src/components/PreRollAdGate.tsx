import { useEffect, useRef, useState } from 'react';
import { ExternalLink, LockOpen, Play, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { ADSTERRA_SMARTLINK } from '../lib/ads';
import { isSafeHttpUrl } from '../lib/catalog';
import { AdSettings, VideoItem } from '../types';

interface PreRollAdGateProps {
  video: VideoItem;
  settings: AdSettings;
  onUnlocked: () => void;
  onUnlockClickTracked: () => void;
}

export function PreRollAdGate({
  video,
  settings,
  onUnlocked,
  onUnlockClickTracked,
}: PreRollAdGateProps) {
  const countdownDuration = Math.max(0, Math.min(30, settings.preRollCountdownSec));
  const [stage, setStage] = useState<'locked' | 'counting'>(() =>
    settings.preRollMode === 'video' ? 'counting' : 'locked'
  );
  const [secondsLeft, setSecondsLeft] = useState<number>(countdownDuration);
  const [muted, setMuted] = useState(true);
  const trackedRef = useRef(false);
  const adVideoRef = useRef<HTMLVideoElement | null>(null);

  const safeDirectLink = isSafeHttpUrl(settings.directLinkUrl)
    ? settings.directLinkUrl.trim()
    : ADSTERRA_SMARTLINK;
  const safePreRollVideo = isSafeHttpUrl(settings.preRollVideoUrl)
    ? settings.preRollVideoUrl.trim()
    : '';
  const safeClickUrl = isSafeHttpUrl(settings.preRollVideoClickUrl)
    ? settings.preRollVideoClickUrl.trim()
    : safeDirectLink;

  useEffect(() => {
    trackedRef.current = false;
    setSecondsLeft(countdownDuration);
    setStage(settings.preRollMode === 'video' ? 'counting' : 'locked');
  }, [video.id, settings.preRollMode, countdownDuration]);

  useEffect(() => {
    if (stage !== 'counting') return;
    if (secondsLeft <= 0) {
      if (settings.preRollMode === 'direct_link') {
        onUnlocked();
      }
      return;
    }

    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [stage, secondsLeft, settings.preRollMode, onUnlocked]);

  const handleDirectLinkTrigger = () => {
    if (!trackedRef.current) {
      trackedRef.current = true;
      onUnlockClickTracked();
    }
    if (countdownDuration === 0) {
      onUnlocked();
      return;
    }
    setSecondsLeft(countdownDuration);
    setStage('counting');
  };

  if (settings.preRollMode === 'video') {
    const canSkip = secondsLeft <= 0;
    return (
      <div className="relative w-full h-full bg-[#090a0f] flex items-center justify-center overflow-hidden">
        {safePreRollVideo ? (
          <video
            ref={adVideoRef}
            src={safePreRollVideo}
            autoPlay
            muted={muted}
            playsInline
            onEnded={onUnlocked}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#171a26] via-[#10121a] to-[#090a0f]">
            <p className="text-xs font-medium text-amber-400 mb-2">
              Sponsored Pre-Roll Spot
            </p>
            <h3 className="font-display text-lg sm:text-2xl font-bold text-white max-w-md text-balance">
              {settings.preRollHeadline || 'Your video begins right after this brief sponsor message'}
            </h3>
            <p className="text-xs sm:text-sm text-[#9ca3af] mt-2 max-w-md">
              Upload or paste a sponsor MP4 URL in Admin → Ad Manager to serve custom video ads here.
            </p>
            {safeClickUrl && (
              <a
                href={safeClickUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (!trackedRef.current) {
                    trackedRef.current = true;
                    onUnlockClickTracked();
                  }
                }}
                className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs sm:text-sm font-medium text-white transition-colors"
              >
                <span>Visit Sponsor</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        )}

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <div className="px-2.5 py-1 rounded bg-black/75 border border-white/10 text-xs text-amber-400 font-medium">
            Sponsored Ad
          </div>
          {safePreRollVideo && (
            <button
              type="button"
              onClick={() => setMuted((prev) => !prev)}
              aria-label={muted ? 'Unmute ad' : 'Mute ad'}
              className="pointer-events-auto min-h-[36px] min-w-[36px] rounded-lg bg-black/75 border border-white/10 text-white flex items-center justify-center hover:bg-black/90 transition-colors"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          )}
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3">
          {safePreRollVideo && safeClickUrl ? (
            <a
              href={safeClickUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                if (!trackedRef.current) {
                  trackedRef.current = true;
                  onUnlockClickTracked();
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-black/75 hover:bg-black/90 border border-white/15 text-xs font-medium text-white transition-colors"
            >
              <span>Learn More</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <span />
          )}

          <button
            type="button"
            disabled={!canSkip}
            onClick={() => {
              if (!trackedRef.current) {
                trackedRef.current = true;
                onUnlockClickTracked();
              }
              onUnlocked();
            }}
            className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
              canSkip
                ? 'bg-[#e50914] hover:bg-[#f6121d] text-white cursor-pointer shadow-lg shadow-black/50'
                : 'bg-black/80 border border-white/15 text-[#cbd2df] cursor-not-allowed tabular-nums'
            }`}
          >
            {canSkip ? (
              <>
                <span>Skip Ad</span>
                <SkipForward className="w-4 h-4" />
              </>
            ) : (
              <span>Skip Ad in {secondsLeft}s</span>
            )}
          </button>
        </div>
      </div>
    );
  }

  const progressRatio =
    countdownDuration > 0 ? (countdownDuration - secondsLeft) / countdownDuration : 1;
  const ringRadius = 28;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference * (1 - progressRatio);

  return (
    <div className="relative w-full h-full bg-[#090a0f] flex items-center justify-center overflow-hidden">
      {video.thumbnailUrl && (
        <img
          src={video.thumbnailUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover scale-105 blur-md opacity-35"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c10]/95 via-[#0b0c10]/70 to-[#0b0c10]/75" />

      <div className="relative z-10 max-w-md w-full mx-4 text-center space-y-4">
        {stage === 'locked' ? (
          <>
            <p className="text-xs font-medium text-amber-400">
              Sponsored Unlock · Free HD Stream
            </p>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-white leading-snug text-balance">
              {settings.preRollHeadline || 'Click below to unlock and play this video'}
            </h2>
            <p className="text-xs sm:text-sm text-[#b3bac8]">
              Opening our sponsor page starts a brief {countdownDuration}-second unlock timer, then your video plays automatically with full controls.
            </p>

            <div className="pt-1 flex justify-center">
              <a
                href={safeDirectLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleDirectLinkTrigger}
                className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-xl bg-[#e50914] hover:bg-[#f6121d] active:scale-[0.98] text-white text-sm sm:text-base font-semibold shadow-xl shadow-[#e50914]/30 transition-all whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Click to Unlock &amp; Play Video</span>
                <ExternalLink className="w-4 h-4 opacity-80" />
              </a>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center space-y-3">
            <div className="relative w-20 h-20 flex items-center justify-center">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 72 72" aria-hidden="true">
                <circle
                  cx="36"
                  cy="36"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="4"
                />
                <circle
                  cx="36"
                  cy="36"
                  r={ringRadius}
                  fill="none"
                  stroke="#e50914"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-700 ease-linear"
                />
              </svg>
              <span className="absolute font-mono text-2xl font-bold text-white tabular-nums">
                {secondsLeft}
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-sm sm:text-base font-semibold text-white flex items-center justify-center gap-2">
                <LockOpen className="w-4 h-4 text-emerald-400" />
                <span>Unlocking Stream...</span>
              </p>
              <p className="text-xs text-[#9ca3af] tabular-nums">
                Playback starts automatically in {secondsLeft} second{secondsLeft === 1 ? '' : 's'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
