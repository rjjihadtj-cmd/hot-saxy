import { useEffect, useRef } from 'react';
import { NATIVE_BANNER_UNIT } from '../lib/ads';

interface NativeBannerAdProps {
  className?: string;
  onImpression?: () => void;
}

export function NativeBannerAd({ className = '', onImpression }: NativeBannerAdProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    if (loadedRef.current) return;
    const container = containerRef.current;
    if (!container) return;

    loadedRef.current = true;
    if (onImpression) {
      onImpression();
    }

    // Create and attach the Adsterra native banner script securely
    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.src = NATIVE_BANNER_UNIT.scriptUrl;
    container.appendChild(script);

    return () => {
      // Cleanup script on unmount if needed
    };
  }, [onImpression]);

  return (
    <div
      aria-label="Native Banner Ad"
      className={`w-full overflow-hidden flex flex-col items-center justify-center my-3 ${className}`}
    >
      <div
        ref={containerRef}
        id={NATIVE_BANNER_UNIT.containerId}
        className="w-full flex justify-center items-center min-h-[120px] rounded-xl bg-[#12141c]/50 border border-white/[0.06] p-2"
      />
    </div>
  );
}
