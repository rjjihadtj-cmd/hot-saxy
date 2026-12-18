import { useEffect, useMemo, useRef } from 'react';
import { X } from 'lucide-react';

export type AdSlotVariant =
  | 'leaderboard'
  | 'in-feed'
  | 'mobile-anchor'
  | 'above-player'
  | 'below-player';

interface AdBannerSlotProps {
  variant: AdSlotVariant;
  enabled: boolean;
  htmlCode: string;
  onImpression?: () => void;
  onCloseMobileAnchor?: () => void;
}

const SLOT_METADATA: Record<
  AdSlotVariant,
  { label: string; sizeHint: string; iframeHeight: number; minHeightClass: string }
> = {
  leaderboard: {
    label: 'Top Banner Ad Slot',
    sizeHint: '320 × 50 · Top Banner',
    iframeHeight: 60,
    minHeightClass: 'min-h-[60px]',
  },
  'in-feed': {
    label: 'Native Ad Slot',
    sizeHint: '300 × 250 · Native / Rectangle',
    iframeHeight: 250,
    minHeightClass: 'min-h-[140px]',
  },
  'above-player': {
    label: 'Mid Banner Ad Slot',
    sizeHint: '320 × 100 · Large Mobile Banner',
    iframeHeight: 100,
    minHeightClass: 'min-h-[100px]',
  },
  'below-player': {
    label: 'Bottom Native Ad Slot',
    sizeHint: 'Responsive Native Banner',
    iframeHeight: 120,
    minHeightClass: 'min-h-[110px]',
  },
  'mobile-anchor': {
    label: 'Sticky Bottom Anchor',
    sizeHint: '320 × 50 · Sticky Anchor',
    iframeHeight: 50,
    minHeightClass: 'h-[50px]',
  },
};

function buildSandboxedSrcDoc(rawHtml: string): string {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<style>
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    background: transparent;
    color: #e5e7eb;
    font-family: system-ui, -apple-system, sans-serif;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }
  img, iframe, div {
    max-width: 100%;
  }
</style>
</head>
<body>${rawHtml}</body>
</html>`;
}

export function AdBannerSlot({
  variant,
  enabled,
  htmlCode,
  onImpression,
  onCloseMobileAnchor,
}: AdBannerSlotProps) {
  const countedRef = useRef(false);
  const meta = SLOT_METADATA[variant];
  const trimmedHtml = htmlCode.trim();

  const srcDoc = useMemo(
    () => (trimmedHtml ? buildSandboxedSrcDoc(trimmedHtml) : ''),
    [trimmedHtml]
  );

  useEffect(() => {
    if (enabled && !countedRef.current && onImpression) {
      countedRef.current = true;
      onImpression();
    }
  }, [enabled, onImpression]);

  if (!enabled) return null;

  if (variant === 'mobile-anchor') {
    return (
      <div
        role="complementary"
        aria-label={meta.label}
        className="w-full shrink-0 bg-[#11131b]/95 backdrop-blur-md border-t border-white/10 px-2.5 py-2 flex items-center justify-between gap-2"
      >
        <div className="flex-1 min-w-0 flex items-center justify-center overflow-hidden h-[50px]">
          {trimmedHtml ? (
            <iframe
              title={meta.label}
              srcDoc={srcDoc}
              sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
              className="w-full h-[50px] border-0 overflow-hidden"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-[46px] rounded-lg bg-[#161924] border border-dashed border-white/15 flex items-center justify-between px-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#e5e7eb] truncate">
                  {meta.label}
                </p>
                <p className="text-[11px] font-mono text-[#8b92a5] truncate">
                  {meta.sizeHint}
                </p>
              </div>
              <span className="text-[11px] font-medium text-amber-400 shrink-0 ml-2">
                Ad
              </span>
            </div>
          )}
        </div>
        {onCloseMobileAnchor && (
          <button
            type="button"
            onClick={onCloseMobileAnchor}
            aria-label="Close sticky ad"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#9ca3af] hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  }

  return (
    <aside aria-label={meta.label} className="w-full overflow-hidden">
      <div className="rounded-xl bg-[#12141d] border border-white/[0.08] overflow-hidden">
        {trimmedHtml ? (
          <div className="relative w-full">
            <span className="sr-only">Advertisement</span>
            <iframe
              title={meta.label}
              srcDoc={srcDoc}
              sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
              style={{ height: `${meta.iframeHeight}px` }}
              className="w-full border-0 block overflow-hidden"
              loading="lazy"
            />
          </div>
        ) : (
          <div
            className={`w-full ${meta.minHeightClass} px-4 py-3.5 border border-dashed border-white/[0.07] rounded-xl flex flex-col items-center justify-center text-center gap-1`}
          >
            <span className="text-[11px] font-medium text-amber-400">
              Sponsored
            </span>
            <p className="text-xs sm:text-sm font-semibold text-[#e5e7eb]">
              {meta.label}
            </p>
            <span className="text-[11px] font-mono text-[#8b92a5]">
              {meta.sizeHint}
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}
