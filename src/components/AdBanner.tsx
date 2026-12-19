import { useEffect, useMemo, useRef } from 'react';
import { AdBannerConfig } from '../lib/ads';

interface AdBannerProps {
  config: AdBannerConfig;
  className?: string;
  onImpression?: () => void;
}

function buildAdSrcDoc(config: AdBannerConfig): string {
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
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }
</style>
</head>
<body>
  <script type="text/javascript">
    atOptions = {
      'key' : '${config.key}',
      'format' : 'iframe',
      'height' : ${config.height},
      'width' : ${config.width},
      'params' : {}
    };
  </script>
  <script type="text/javascript" src="${config.scriptUrl}"></script>
</body>
</html>`;
}

export function AdBanner({ config, className = '', onImpression }: AdBannerProps) {
  if (typeof window !== 'undefined' && window.location.hash.toLowerCase().includes('admin')) {
    return null;
  }

  const countedRef = useRef(false);
  const srcDoc = useMemo(() => buildAdSrcDoc(config), [config]);

  useEffect(() => {
    if (!countedRef.current && onImpression) {
      countedRef.current = true;
      onImpression();
    }
  }, [onImpression]);

  return (
    <div
      aria-label={config.label}
      className={`relative overflow-hidden flex items-center justify-center my-2 ${className}`}
      style={{
        width: '100%',
        maxWidth: `${config.width}px`,
        minHeight: `${config.height}px`,
        margin: '0 auto',
      }}
    >
      <iframe
        title={config.label}
        srcDoc={srcDoc}
        sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
        width={config.width}
        height={config.height}
        style={{
          width: `${config.width}px`,
          height: `${config.height}px`,
          border: 0,
          overflow: 'hidden',
          display: 'block',
        }}
        loading="lazy"
      />
    </div>
  );
}
