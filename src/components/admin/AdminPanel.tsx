import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  ArrowLeft,
  CalendarPlus,
  Clock,
  Database,
  DollarSign,
  Film,
  HardDrive,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Rocket,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  formatBytes,
  formatExpiryCountdown,
  formatViews,
} from '../../lib/catalog';
import { auth, googleProvider } from '../../lib/firebase';
import {
  deleteVideoWithStorage,
  extendVideoExpiry,
  fetchAllVideosForAdmin,
  fetchAnalyticsSummary,
  runExpiredVideosCleanup,
  seedStarterCatalogToFirestore,
  toggleVideoFeatured,
} from '../../services/firestoreService';
import { AdSettings, AnalyticsSummary, VideoItem } from '../../types';
import { AdminAdManager } from './AdminAdManager';
import { AdminUploadForm } from './AdminUploadForm';

interface AdminPanelProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adSettings: AdSettings;
  onExitAdmin: () => void;
  onCatalogMutated: () => Promise<void>;
  onAdSettingsSaved: (updated: AdSettings) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

type AdminTab = 'overview' | 'videos' | 'upload' | 'ads' | 'deploy';

const FREE_STORAGE_TIER_BYTES = 5 * 1024 * 1024 * 1024;

export function AdminPanel({
  user,
  authReady,
  isAdmin,
  adSettings,
  onExitAdmin,
  onCatalogMutated,
  onAdSettingsSaved,
  onNotify,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [adminVideos, setAdminVideos] = useState<VideoItem[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [cleaningUp, setCleaningUp] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyVideoId, setBusyVideoId] = useState<string | null>(null);

  const [authMode, setAuthMode] = useState<'google' | 'email' | 'passcode'>('passcode');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [passcodeInput, setPasscodeInput] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [localAdminUnlocked, setLocalAdminUnlocked] = useState(
    () => localStorage.getItem('cinepulse_admin_unlocked') === 'true'
  );

  const effectiveIsAdmin = isAdmin || localAdminUnlocked;
  const currentAdminUid = user?.uid || 'passcode_admin';

  const autoCleanupRanRef = useRef(false);

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [videos, summary] = await Promise.all([
        fetchAllVideosForAdmin(),
        fetchAnalyticsSummary(),
      ]);
      setAdminVideos(videos);
      setAnalytics(summary);

      if (!autoCleanupRanRef.current) {
        autoCleanupRanRef.current = true;
        const hasExpired = videos.some((v) => v.expiresAt.getTime() <= Date.now());
        if (hasExpired) {
          const report = await runExpiredVideosCleanup(videos);
          if (report.deletedCount > 0) {
            const refreshed = await fetchAllVideosForAdmin();
            const refreshedAnalytics = await fetchAnalyticsSummary();
            setAdminVideos(refreshed);
            setAnalytics(refreshedAnalytics);
            await onCatalogMutated();
            onNotify(
              'info',
              'Auto-cleanup completed',
              `Purged ${report.deletedCount} expired video(s).`
            );
          }
        }
      }
    } catch (err) {
      onNotify('error', 'Could not load admin data', err instanceof Error ? err.message : 'Error.');
    } finally {
      setLoadingData(false);
    }
  }, [onCatalogMutated, onNotify]);

  useEffect(() => {
    if (authReady && effectiveIsAdmin) {
      void loadAdminData();
    }
  }, [authReady, effectiveIsAdmin, loadAdminData]);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      onNotify('error', 'Sign-in failed', err instanceof Error ? err.message : 'Popup error.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !passwordInput) return;
    setSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, emailInput.trim(), passwordInput);
    } catch (err) {
      onNotify('error', 'Sign-in failed', err instanceof Error ? err.message : 'Invalid login.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleManualCleanup = async () => {
    setCleaningUp(true);
    try {
      const report = await runExpiredVideosCleanup(adminVideos);
      const [videos, summary] = await Promise.all([
        fetchAllVideosForAdmin(),
        fetchAnalyticsSummary(),
      ]);
      setAdminVideos(videos);
      setAnalytics(summary);
      await onCatalogMutated();
      onNotify('success', `Cleaned ${report.deletedCount} video(s)`, `Freed ${formatBytes(report.freedBytes)}.`);
    } catch (err) {
      onNotify('error', 'Cleanup failed', err instanceof Error ? err.message : 'Error.');
    } finally {
      setCleaningUp(false);
    }
  };

  const handleSeedStarter = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      const count = await seedStarterCatalogToFirestore(user.uid);
      await loadAdminData();
      await onCatalogMutated();
      onNotify('success', 'Starter catalog seeded', `Added ${count} titles.`);
    } catch (err) {
      onNotify('error', 'Seeding failed', err instanceof Error ? err.message : 'Error.');
    } finally {
      setSeeding(false);
    }
  };

  const handleExtend = async (video: VideoItem) => {
    setBusyVideoId(video.id);
    try {
      const nextExpiry = await extendVideoExpiry(video);
      setAdminVideos((prev) =>
        prev.map((v) => (v.id === video.id ? { ...v, expiresAt: nextExpiry } : v))
      );
      await onCatalogMutated();
      onNotify('success', 'Expiry extended +7 days', video.title);
    } catch (err) {
      onNotify('error', 'Extension failed', err instanceof Error ? err.message : 'Error.');
    } finally {
      setBusyVideoId(null);
    }
  };

  const handleToggleFeatured = async (video: VideoItem) => {
    setBusyVideoId(video.id);
    try {
      await toggleVideoFeatured(video.id, !video.featured);
      setAdminVideos((prev) =>
        prev.map((v) => (v.id === video.id ? { ...v, featured: !v.featured } : v))
      );
      await onCatalogMutated();
      onNotify('info', video.featured ? 'Removed from Hero' : 'Pinned to Hero', video.title);
    } catch (err) {
      onNotify('error', 'Update failed', err instanceof Error ? err.message : 'Error.');
    } finally {
      setBusyVideoId(null);
    }
  };

  const handleDelete = async (video: VideoItem) => {
    setBusyVideoId(video.id);
    try {
      await deleteVideoWithStorage(video);
      setAdminVideos((prev) => prev.filter((v) => v.id !== video.id));
      setConfirmDeleteId(null);
      await onCatalogMutated();
      onNotify('success', 'Video deleted', video.title);
    } catch (err) {
      onNotify('error', 'Delete failed', err instanceof Error ? err.message : 'Error.');
    } finally {
      setBusyVideoId(null);
    }
  };

  const stats = useMemo(() => {
    const nowMs = Date.now();
    const totalViews = adminVideos.reduce((sum, v) => sum + v.views, 0);
    const totalBytes = adminVideos.reduce((sum, v) => sum + v.fileSizeBytes, 0);
    const expiredCount = adminVideos.filter((v) => v.expiresAt.getTime() <= nowMs).length;
    const storagePct = Math.min(100, (totalBytes / FREE_STORAGE_TIER_BYTES) * 100);
    return {
      activeCount: adminVideos.length - expiredCount,
      totalViews,
      totalBytes,
      expiredCount,
      storagePct,
    };
  }, [adminVideos]);

  const filteredVideos = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    if (!q) return adminVideos;
    return adminVideos.filter(
      (v) =>
        v.title.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.sourceType.toLowerCase().includes(q)
    );
  }, [adminVideos, searchFilter]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#0b0c10] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#e50914]" />
      </div>
    );
  }

  if (!effectiveIsAdmin) {
    return (
      <div className="min-h-screen bg-[#0b0c10] flex flex-col items-center justify-center px-4 py-12">
        <div className="max-w-md w-full space-y-6">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-2 text-sm text-[#9ca3af] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to CinePulse</span>
            </button>
            <span className="font-display text-lg font-bold text-white">
              Cine<span className="text-[#e50914]">Pulse</span>
            </span>
          </div>

          <div className="rounded-2xl bg-[#12141c] border border-white/10 p-6 sm:p-8 space-y-6">
            <div className="space-y-1.5">
              <div className="w-11 h-11 rounded-xl bg-[#e50914]/15 text-[#e50914] flex items-center justify-center mb-3">
                <Lock className="w-5 h-5" />
              </div>
              <h1 className="font-display text-2xl font-bold text-white">Admin Console</h1>
              <p className="text-sm text-[#9ca3af]">
                Enter admin password <code className="text-amber-400 font-mono">admin123</code> to access video uploads and Adsterra ad units manager.
              </p>
            </div>

            <div className="grid grid-cols-3 p-1 rounded-xl bg-[#0b0c10] border border-white/[0.08]">
              <button
                type="button"
                onClick={() => setAuthMode('passcode')}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                  authMode === 'passcode' ? 'bg-[#1c202e] text-white' : 'text-[#8b92a5]'
                }`}
              >
                Passcode
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('google')}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                  authMode === 'google' ? 'bg-[#1c202e] text-white' : 'text-[#8b92a5]'
                }`}
              >
                Google
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('email')}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                  authMode === 'email' ? 'bg-[#1c202e] text-white' : 'text-[#8b92a5]'
                }`}
              >
                Email
              </button>
            </div>

            {authMode === 'passcode' ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (passcodeInput.trim() === 'admin123') {
                    localStorage.setItem('cinepulse_admin_unlocked', 'true');
                    setLocalAdminUnlocked(true);
                    onNotify('success', 'Admin unlocked', 'Welcome to the Admin Panel.');
                  } else {
                    onNotify('error', 'Incorrect passcode', 'Default passcode is admin123');
                  }
                }}
                className="space-y-3.5"
              >
                <div className="p-3 rounded-xl bg-[#161923] border border-white/10 text-xs text-amber-400 space-y-1">
                  <p className="font-semibold">Quick Passcode Access:</p>
                  <p className="font-mono text-white">Password: <span className="bg-black px-2 py-0.5 rounded text-amber-300">admin123</span></p>
                </div>
                <input
                  type="password"
                  required
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter admin passcode (admin123)"
                  className="w-full bg-[#0b0c10] border border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none font-mono"
                />
                <button
                  type="submit"
                  className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#e50914] hover:bg-[#f6121d] text-white text-sm font-semibold"
                >
                  Unlock Admin Panel
                </button>
              </form>
            ) : authMode === 'google' ? (
              <button
                type="button"
                disabled={signingIn}
                onClick={handleGoogleSignIn}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-[#e50914] hover:bg-[#f6121d] disabled:opacity-50 text-white text-sm font-semibold transition-colors"
              >
                {signingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Continue with Google</span>}
              </button>
            ) : (
              <form onSubmit={handleEmailSignIn} className="space-y-3.5">
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="admin@yourdomain.com"
                  className="w-full bg-[#0b0c10] border border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none"
                />
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#0b0c10] border border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={signingIn}
                  className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#e50914] hover:bg-[#f6121d] text-white text-sm font-semibold"
                >
                  {signingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign In'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  const navTabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'videos', label: `Videos (${adminVideos.length})`, icon: Film },
    { id: 'upload', label: 'Upload Video', icon: Upload },
    { id: 'ads', label: 'Ad Units Manager', icon: DollarSign },
    { id: 'deploy', label: 'Deploy Guide', icon: Rocket },
  ];

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#f4f5f7] flex flex-col">
      <header className="sticky top-0 z-30 h-16 bg-[#0f1118]/95 backdrop-blur-md border-b border-white/[0.08] px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onExitAdmin}
            className="inline-flex items-center gap-1.5 text-sm text-[#9ca3af] hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Storefront</span>
          </button>
          <span aria-hidden="true" className="text-white/20">/</span>
          <span className="font-display text-base sm:text-lg font-bold text-white truncate">
            Cine<span className="text-[#e50914]">Pulse</span> Admin
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden md:inline text-xs text-[#9ca3af] truncate max-w-[200px]">
            {user?.email || 'Passcode Admin'}
          </span>
          <button
            type="button"
            onClick={() => void signOut(auth)}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-[#161923] hover:bg-[#1f2433] border border-white/10 text-xs font-medium text-[#e5e7eb] transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <div className="flex-1 max-w-[1380px] w-full mx-auto flex flex-col lg:flex-row">
        <aside className="lg:w-60 shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#0d0f15] p-3 lg:p-4">
          <nav aria-label="Admin sections" className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2.5 min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#e50914] text-white'
                      : 'text-[#9ca3af] hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-bold text-white">Dashboard Overview</h1>
                  <p className="text-sm text-[#9ca3af] mt-0.5">Real-time catalog metrics and 7-day storage health.</p>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={handleSeedStarter}
                    className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#161923] hover:bg-[#1f2433] border border-white/10 text-xs sm:text-sm font-semibold text-white transition-colors"
                  >
                    {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-400" />}
                    <span>Seed Starter Catalog</span>
                  </button>

                  <button
                    type="button"
                    disabled={cleaningUp}
                    onClick={handleManualCleanup}
                    className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#e50914] hover:bg-[#f6121d] text-xs sm:text-sm font-semibold text-white"
                  >
                    {cleaningUp ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    <span>Run Cleanup Now</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl bg-[#12141c] border border-white/[0.08] p-4 space-y-1.5">
                  <span className="text-xs text-[#8b92a5]">Active Videos</span>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                    {loadingData ? '—' : stats.activeCount}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#12141c] border border-white/[0.08] p-4 space-y-1.5">
                  <span className="text-xs text-[#8b92a5]">Total Views</span>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                    {loadingData ? '—' : formatViews(stats.totalViews)}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#12141c] border border-white/[0.08] p-4 space-y-1.5">
                  <span className="text-xs text-[#8b92a5]">Ad Unlock Clicks</span>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                    {formatViews(analytics?.totalAdUnlockClicks ?? 0)}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#12141c] border border-white/[0.08] p-4 space-y-1.5">
                  <span className="text-xs text-[#8b92a5]">Storage Used</span>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                    {formatBytes(stats.totalBytes)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'videos' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-white">Video Library</h2>
                  <p className="text-xs sm:text-sm text-[#9ca3af]">Manage expiration schedules.</p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-[#8b92a5] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    placeholder="Filter library..."
                    className="w-full bg-[#12141c] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-[#12141c] border border-white/[0.08] overflow-hidden divide-y divide-white/[0.06]">
                {filteredVideos.map((video) => {
                  const expiry = formatExpiryCountdown(video.expiresAt);
                  const isBusy = busyVideoId === video.id;
                  return (
                    <div key={video.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        <img
                          src={video.thumbnailUrl}
                          alt={video.title}
                          referrerPolicy="no-referrer"
                          className="w-28 sm:w-32 aspect-video rounded-lg object-cover bg-[#0b0c10]"
                        />
                        <div className="min-w-0 space-y-1">
                          <p className="text-sm font-semibold text-white line-clamp-1">{video.title}</p>
                          <div className="flex items-center gap-2 text-xs text-[#9ca3af]">
                            <span>{video.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{formatViews(video.views)} views</span>
                          </div>
                          <p className="text-xs font-mono tabular-nums text-emerald-400 inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{expiry.label}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleFeatured(video)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${
                            video.featured ? 'bg-amber-500/15 border-amber-500/40 text-amber-300' : 'bg-[#0b0c10] border-white/10 text-[#9ca3af]'
                          }`}
                        >
                          <Star className={`w-3.5 h-3.5 inline mr-1 ${video.featured ? 'fill-current' : ''}`} />
                          {video.featured ? 'Featured' : 'Feature'}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleExtend(video)}
                          className="px-3 py-1.5 rounded-lg bg-[#1a1e2b] border border-white/10 text-xs font-semibold text-white"
                        >
                          <CalendarPlus className="w-3.5 h-3.5 inline mr-1 text-emerald-400" />
                          Extend +7D
                        </button>
                        {confirmDeleteId === video.id ? (
                          <div className="inline-flex gap-1">
                            <button
                              type="button"
                              onClick={() => void handleDelete(video)}
                              className="px-3 py-1.5 rounded-lg bg-[#e50914] text-xs font-semibold text-white"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1.5 rounded-lg bg-[#0b0c10] text-xs text-[#9ca3af]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(video.id)}
                            className="px-3 py-1.5 rounded-lg bg-[#0b0c10] border border-white/10 text-xs text-[#f87171]"
                          >
                            <Trash2 className="w-3.5 h-3.5 inline mr-1" />
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'upload' && (
            <AdminUploadForm
              adminUid={currentAdminUid}
              onVideoCreated={async (created) => {
                setAdminVideos((prev) => [created, ...prev]);
                await onCatalogMutated();
                setActiveTab('videos');
              }}
              onNotify={onNotify}
            />
          )}

          {activeTab === 'ads' && (
            <AdminAdManager
              settings={adSettings}
              adminUid={currentAdminUid}
              onSettingsSaved={onAdSettingsSaved}
              onNotify={onNotify}
            />
          )}

          {activeTab === 'deploy' && (
            <div className="space-y-4 max-w-3xl">
              <h2 className="font-display text-xl font-bold text-white">Deployment &amp; Adsterra 10-Unit Guide</h2>
              <p className="text-sm text-[#9ca3af]">
                All 10 Adsterra units (Popunder, Social Bar, Native Banner, 6 Iframe Banners, and Smartlink Direct Link) are fully integrated into CinePulse.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
