import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  AlertCircle,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatDurationFromSeconds } from '../lib/catalog';
import { VideoItem } from '../types';

interface VideoPlayerProps {
  video: VideoItem;
  autoPlay?: boolean;
}

function DemoCinemaPlayer({ video, autoPlay = true }: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [playing, setPlaying] = useState(autoPlay);
  const [muted, setMuted] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const totalSec = 90;

  useEffect(() => {
    setCurrentSec(0);
    setPlaying(autoPlay);
  }, [video.id, autoPlay]);

  useEffect(() => {
    if (!playing) return;
    const interval = window.setInterval(() => {
      setCurrentSec((prev) => {
        if (prev + 1 >= totalSec) {
          setPlaying(false);
          return totalSec;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [playing]);

  const progressPct = (currentSec / totalSec) * 100;

  const handleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void containerRef.current.requestFullscreen?.();
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-black overflow-hidden select-none group"
    >
      <img
        src={video.thumbnailUrl}
        alt={video.title}
        referrerPolicy="no-referrer"
        style={{
          transform: playing
            ? `scale(${1.02 + (currentSec / totalSec) * 0.08})`
            : 'scale(1.0)',
        }}
        className="w-full h-full object-cover transition-transform duration-1000 ease-linear"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/35 pointer-events-none" />

      <div className="absolute top-3 left-4 right-4 flex items-center justify-between text-xs text-white/80 pointer-events-none">
        <span className="font-medium truncate pr-4">{video.title}</span>
        <span className="font-mono text-[11px] text-white/70 shrink-0">
          Preview Reel · Upload MP4 in Admin
        </span>
      </div>

      <button
        type="button"
        onClick={() => {
          if (currentSec >= totalSec) {
            setCurrentSec(0);
            setPlaying(true);
          } else {
            setPlaying((p) => !p);
          }
        }}
        aria-label={playing ? 'Pause video' : 'Play video'}
        className="absolute inset-0 flex items-center justify-center focus-visible:outline-none"
      >
        {!playing && (
          <span className="w-16 h-16 rounded-full bg-[#e50914] text-white flex items-center justify-center shadow-2xl shadow-black/60">
            {currentSec >= totalSec ? (
              <RotateCcw className="w-7 h-7" />
            ) : (
              <Play className="w-7 h-7 fill-current ml-1" />
            )}
          </span>
        )}
      </button>

      <div className="absolute inset-x-0 bottom-0 px-4 pb-3 pt-6 bg-gradient-to-t from-black/95 to-transparent space-y-2">
        <input
          type="range"
          min={0}
          max={totalSec}
          value={currentSec}
          aria-label="Seek timeline"
          onChange={(e) => setCurrentSec(Number(e.target.value))}
          style={{
            background: `linear-gradient(to right, #e50914 ${progressPct}%, rgba(255,255,255,0.25) ${progressPct}%)`,
          }}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-[#e50914]"
        />

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (currentSec >= totalSec) setCurrentSec(0);
                setPlaying((p) => !p);
              }}
              aria-label={playing ? 'Pause' : 'Play'}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-white hover:bg-white/15 transition-colors"
            >
              {playing ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'Unmute' : 'Mute'}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-white hover:bg-white/15 transition-colors"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <span className="text-xs font-mono tabular-nums text-white/85">
              {formatDurationFromSeconds(currentSec)} / {formatDurationFromSeconds(totalSec)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleFullscreen}
            aria-label="Toggle fullscreen"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-white hover:bg-white/15 transition-colors"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function VideoPlayer({ video, autoPlay = true }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playbackError, setPlaybackError] = useState<string | null>(null);

  const isDemoStream = video.videoUrl.startsWith('demo://');
  const isHlsStream = /\.m3u8(\?.*)?$/i.test(video.videoUrl);

  useEffect(() => {
    setPlaybackError(null);
    if (isDemoStream) return;

    const el = videoRef.current;
    if (!el) return;

    let hlsInstance: Hls | null = null;

    if (isHlsStream) {
      if (el.canPlayType('application/vnd.apple.mpegurl')) {
        el.src = video.videoUrl;
      } else if (Hls.isSupported()) {
        hlsInstance = new Hls({ enableWorker: true });
        hlsInstance.loadSource(video.videoUrl);
        hlsInstance.attachMedia(el);
        hlsInstance.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) {
            setPlaybackError('This HLS stream could not be loaded. Check CORS or stream URL.');
          }
        });
      } else {
        setPlaybackError('Your browser does not support HLS (.m3u8) playback.');
      }
    } else {
      el.src = video.videoUrl;
    }

    if (autoPlay) {
      void el.play().catch(() => {});
    }

    return () => {
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    };
  }, [video.videoUrl, isDemoStream, isHlsStream, autoPlay]);

  if (isDemoStream) {
    return <DemoCinemaPlayer video={video} autoPlay={autoPlay} />;
  }

  if (playbackError) {
    return (
      <div className="w-full h-full bg-[#090a0f] flex flex-col items-center justify-center p-6 text-center space-y-3">
        <AlertCircle className="w-8 h-8 text-[#e50914]" />
        <p className="text-sm font-semibold text-white">Stream Playback Error</p>
        <p className="text-xs text-[#9ca3af] max-w-md">{playbackError}</p>
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      poster={video.thumbnailUrl}
      controls
      playsInline
      controlsList="nodownload"
      onError={() =>
        setPlaybackError(
          'Unable to play this video source. Verify the MP4/WebM/M3U8 link is publicly accessible.'
        )
      }
      className="w-full h-full bg-black object-contain"
    />
  );
}
