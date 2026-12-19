import { useEffect } from 'react';
import { AdSettings } from '../types';

interface GlobalScriptInjectorProps {
  settings: AdSettings;
  disabled: boolean;
}

/**
 * Safely parses and mounts admin-configured Global Head/Body ad scripts
 * (e.g. Adsterra Popunder or Social Bar) on public storefront pages only.
 * External script `src` attributes are strictly restricted to https:// URLs.
 */
function injectScriptSnippet(snippet: string, target: HTMLElement): HTMLElement[] {
  const mounted: HTMLElement[] = [];
  const trimmed = snippet.trim();
  if (!trimmed) return mounted;

  const parser = new DOMParser();
  const doc = parser.parseFromString(trimmed, 'text/html');
  const scriptNodes = Array.from(doc.querySelectorAll('script'));

  for (const sourceNode of scriptNodes) {
    const scriptEl = document.createElement('script');
    scriptEl.dataset.cinepulseAdScript = 'true';

    const srcAttr = sourceNode.getAttribute('src');
    if (srcAttr) {
      try {
        const parsedUrl = new URL(srcAttr.trim());
        if (parsedUrl.protocol !== 'https:') {
          continue;
        }
        scriptEl.src = parsedUrl.toString();
      } catch {
        continue;
      }
      if (sourceNode.hasAttribute('async')) scriptEl.async = true;
      if (sourceNode.hasAttribute('defer')) scriptEl.defer = true;
      const cfAsync = sourceNode.getAttribute('data-cfasync');
      if (cfAsync) scriptEl.setAttribute('data-cfasync', cfAsync);
    } else if (sourceNode.textContent && sourceNode.textContent.trim().length > 0) {
      scriptEl.textContent = sourceNode.textContent;
    } else {
      continue;
    }

    target.appendChild(scriptEl);
    mounted.push(scriptEl);
  }

  return mounted;
}

export function GlobalScriptInjector({ settings, disabled }: GlobalScriptInjectorProps) {
  if (typeof window !== 'undefined' && window.location.hash.toLowerCase().includes('admin')) {
    return null;
  }

  useEffect(() => {
    if (disabled || !settings.enableGlobalScripts) {
      return;
    }

    const injected: HTMLElement[] = [];

    if (settings.globalHeadScript.trim()) {
      injected.push(...injectScriptSnippet(settings.globalHeadScript, document.head));
    }

    if (settings.globalBodyScript.trim()) {
      injected.push(...injectScriptSnippet(settings.globalBodyScript, document.body));
    }

    return () => {
      for (const el of injected) {
        if (el.parentNode) {
          el.parentNode.removeChild(el);
        }
      }
    };
  }, [
    disabled,
    settings.enableGlobalScripts,
    settings.globalHeadScript,
    settings.globalBodyScript,
  ]);

  return null;
}
