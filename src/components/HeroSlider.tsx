import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Film, Play } from 'lucide-react';
import { ADSTERRA_SMARTLINK } from '../lib/ads';
import { formatRelativeAge, formatViews } from '../lib/catalog';
import { VideoItem } from '../types';

interface HeroSliderProps {
  videos: VideoItem[];
  onWatch: (video: VideoItem) => void;
}

export function HeroSlider({ videos, onWatch }: HeroSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const slides = videos.slice(0, 5);
  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;
  const current = slides[safeIndex];

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  if (!current) return null;

  const hasImageError = Boolean(imgErrors[current.id]);

  return (
    <section
      aria-label="Featured showcase"
      className="relative w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#12141c]"
    >
      <div className="relative aspect-[16/10] sm:aspect-[16/8] lg:aspect-[21/9] min-h-[340px] sm:min-h-[410px] max-h-[540px] w-full">
        {!hasImageError && current.thumbnailUrl ? (
          <img
            key={current.id}
            src={current.thumbnailUrl}
            alt={current.title}
            referrerPolicy="no-referrer"
            onError={() =>
              setImgErrors((prev) => ({ ...prev, [current.id]: true }))
            }
            className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#1b1f2e] via-[#12141c] to-[#0b0c10] flex items-center justify-center">
            <Film className="w-16 h-16 text-white/15" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c10] via-[#0b0c10]/55 to-black/15" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0c10]/90 via-[#0b0c10]/45 to-transparent" />

        <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-8 lg:p-11">
          <div className="max-w-2xl space-y-3 sm:space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#d1d5db]">
              <span className="text-[#f87171] font-semibold">Featured</span>
              <span aria-hidden="true" className="text-white/40">·</span>
              <span>{current.category}</span>
              <span aria-hidden="true" className="text-white/40">·</span>
              <span className="font-mono tabular-nums">{current.duration}</span>
              <span aria-hidden="true" className="text-white/40">·</span>
              <span className="tabular-nums">{formatViews(current.views)} views</span>
              <span aria-hidden="true" className="text-white/40 hidden sm:inline">·</span>
              <span className="hidden sm:inline text-[#9ca3af]">
                {formatRelativeAge(current.createdAt)}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl lg:text-[44px] font-bold text-white leading-[1.12] tracking-tight text-balance">
              {current.title}
            </h1>

            <p className="text-sm sm:text-base text-[#cbd2df] leading-relaxed line-clamp-2 max-w-xl">
              {current.description}
            </p>

            <div className="pt-1 flex items-center gap-3.5 flex-wrap">
              <button
                type="button"
                onClick={() => onWatch(current)}
                className="inline-flex items-center justify-center gap-2.5 min-h-[46px] px-6 py-2.5 rounded-xl bg-[#e50914] hover:bg-[#f6121d] active:scale-[0.98] text-white text-sm sm:text-base font-semibold shadow-lg shadow-[#e50914]/25 transition-all whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Watch Now</span>
              </button>

              <a
                href={ADSTERRA_SMARTLINK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-medium transition-colors whitespace-nowrap"
              >
                <span>HD Mirror (Direct Link)</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {slides.length > 1 && (
          <>
            <div className="hidden sm:flex items-center gap-2 absolute top-6 right-6 z-10">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)
                }
                aria-label="Previous featured video"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full bg-black/50 hover:bg-black/75 border border-white/15 text-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev + 1) % slides.length)}
                aria-label="Next featured video"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full bg-black/50 hover:bg-black/75 border border-white/15 text-white transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="absolute bottom-5 right-5 sm:bottom-8 sm:right-8 z-10 flex items-center gap-2">
              {slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show slide ${idx + 1}: ${slide.title}`}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    idx === safeIndex
                      ? 'w-7 bg-[#e50914]'
                      : 'w-2 bg-white/35 hover:bg-white/65'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
