import React, { useEffect, useState } from 'react';
import { Code2, DollarSign, LayoutTemplate, Loader2, PlayCircle, Save } from 'lucide-react';
import { ADSTERRA_SMARTLINK } from '../../lib/ads';
import { saveAdSettings } from '../../services/firestoreService';
import { AdSettings, VALIDATION_LIMITS } from '../../types';

interface AdminAdManagerProps {
  settings: AdSettings;
  adminUid: string;
  onSettingsSaved: (updated: AdSettings) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

export function AdminAdManager({
  settings,
  adminUid,
  onSettingsSaved,
  onNotify,
}: AdminAdManagerProps) {
  const [draft, setDraft] = useState<AdSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const updateField = <K extends keyof AdSettings>(key: K, value: AdSettings[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveAdSettings(draft, adminUid);
      onSettingsSaved(draft);
      onNotify(
        'success',
        'Monetization settings saved',
        'All Adsterra banner, native, direct link, and global script placements are live.'
      );
    } catch (err) {
      onNotify(
        'error',
        'Failed to save ad settings',
        err instanceof Error ? err.message : 'Please check admin permissions.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
        <div>
          <h2 className="font-display text-xl font-bold text-white">
            Adsterra 10-Unit Monetization Manager
          </h2>
          <p className="text-xs sm:text-sm text-[#9ca3af] mt-0.5">
            Manage all Popunder, Social Bar, Native Banner, Iframe Banners (300x250, 728x90, 320x50, 160x600, 160x300, 468x60), and Smartlinks.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#e50914] hover:bg-[#f6121d] disabled:opacity-50 text-white text-sm font-semibold transition-colors whitespace-nowrap self-start"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Configuration</span>
        </button>
      </div>

      <div className="rounded-2xl bg-[#12141c] border border-white/[0.08] p-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <PlayCircle className="w-5 h-5 text-[#e50914] shrink-0" />
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Pre-Roll / Direct Link Smartlink Gate
              </h3>
              <p className="text-xs text-[#8b92a5]">
                Smartlink: <code className="text-amber-400 font-mono">{ADSTERRA_SMARTLINK}</code>
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-white cursor-pointer">
            <input
              type="checkbox"
              checked={draft.preRollEnabled}
              onChange={(e) => updateField('preRollEnabled', e.target.checked)}
              className="w-4 h-4 accent-[#e50914]"
            />
            <span>Enabled</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-1.5 md:col-span-2">
            <span className="text-xs font-semibold text-[#d1d5db]">
              Direct Link URL
            </span>
            <input
              type="url"
              value={draft.directLinkUrl || ADSTERRA_SMARTLINK}
              onChange={(e) => updateField('directLinkUrl', e.target.value)}
              className="w-full bg-[#0b0c10] border border-white/10 focus:border-[#e50914] rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none"
            />
          </label>
        </div>
      </div>

      <div className="rounded-2xl bg-[#12141c] border border-white/[0.08] p-5 space-y-5">
        <div className="flex items-center gap-2.5">
          <LayoutTemplate className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Banner &amp; Native Units (Isolated srcDoc Iframes)
            </h3>
            <p className="text-xs text-[#8b92a5]">
              Includes 300x250, 728x90, 320x50, 160x600, 160x300, 468x60 and Native Banner 8aa0a88b54dbad9c3b77936529484738.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#0b0c10] border border-white/[0.07] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-white">Top 728x90 Banner</span>
              <input
                type="checkbox"
                checked={draft.topLeaderboardEnabled}
                onChange={(e) => updateField('topLeaderboardEnabled', e.target.checked)}
                className="w-4 h-4 accent-[#e50914]"
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#0b0c10] border border-white/[0.07] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-white">Native Banner</span>
              <input
                type="checkbox"
                checked={draft.inFeedNativeEnabled}
                onChange={(e) => updateField('inFeedNativeEnabled', e.target.checked)}
                className="w-4 h-4 accent-[#e50914]"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-[#12141c] border border-white/[0.08] p-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Code2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Global Popunder &amp; Social Bar Scripts
              </h3>
              <p className="text-xs text-[#8b92a5]">
                Injected site-wide in index.html.
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-white cursor-pointer">
            <input
              type="checkbox"
              checked={draft.enableGlobalScripts}
              onChange={(e) => updateField('enableGlobalScripts', e.target.checked)}
              className="w-4 h-4 accent-[#e50914]"
            />
            <span>Active</span>
          </label>
        </div>
      </div>
    </form>
  );
}
