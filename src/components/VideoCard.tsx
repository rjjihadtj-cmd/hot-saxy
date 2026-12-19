import { useState } from 'react';
import { Film, Play } from 'lucide-react';
import { formatRelativeAge, formatViews, isVideoNew } from '../lib/catalog';
import { VideoItem } from '../types';

interface VideoCardProps {
  video: VideoItem;
  onSelect: (video: VideoItem) => void;
}

export function VideoCard({ video, onSelect }: VideoCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const fresh = isVideoNew(video.createdAt);

  return (
    <article className="group flex flex-col">
      <button
        type="button"
        onClick={() => onSelect(video)}
        className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e50914] rounded-xl"
      >
        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[#141720] border border-white/[0.07]">
          {!imgFailed && video.thumbnailUrl ? (
            <img
              src={video.thumbnailUrl}
              alt={video.title}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.04]"
            />
          ) : video.videoUrl && video.videoUrl.startsWith('http') ? (
            <video
              src={`${video.videoUrl}#t=2.5`}
              preload="metadata"
              muted
              playsInline
              className="w-full h-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#1b1f2e] via-[#12141c] to-[#0d0f15] flex flex-col items-center justify-center p-3 text-center">
              <Film className="w-7 h-7 text-white/25 mb-1.5" />
              <span className="text-[11px] text-white/40 line-clamp-1">{video.category}</span>
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/75 to-transparent pointer-events-none" />

          <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
            <span className="w-11 h-11 rounded-full bg-[#e50914] text-white flex items-center justify-center shadow-lg shadow-black/50 transform scale-95 group-hover:scale-100 transition-transform duration-200">
              <Play className="w-5 h-5 fill-current ml-0.5" />
            </span>
          </div>

          {fresh && (
            <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-[#e50914] text-[10px] font-semibold tracking-wide text-white leading-none shadow-sm">
              New
            </span>
          )}

          <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-[11px] font-mono tabular-nums font-medium text-white leading-tight">
            {video.duration}
          </span>
        </div>

        <div className="pt-2.5 px-0.5 space-y-1">
          <h3 className="text-sm sm:text-[15px] font-semibold text-[#f3f4f6] group-hover:text-white leading-snug line-clamp-2 transition-colors">
            {video.title}
          </h3>
          <div className="flex items-center flex-wrap gap-1.5 text-xs text-[#8b92a5]">
            <span>{video.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatViews(video.views)} views</span>
            <span aria-hidden="true">·</span>
            <span>{formatRelativeAge(video.createdAt)}</span>
          </div>
        </div>
      </button>
    </article>
  );
}

export function VideoCardSkeleton() {
  return (
    <div className="flex flex-col animate-pulse" aria-hidden="true">
      <div className="aspect-video w-full rounded-xl bg-[#161923] border border-white/[0.05]" />
      <div className="pt-2.5 px-0.5 space-y-2">
        <div className="h-4 bg-[#1b1f2c] rounded w-11/12" />
        <div className="h-3 bg-[#161923] rounded w-2/3" />
      </div>
    </div>
  );
}
