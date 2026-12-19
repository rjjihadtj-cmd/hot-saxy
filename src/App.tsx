import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AdBanner } from './components/AdBanner';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroSlider } from './components/HeroSlider';
import { NativeBannerAd } from './components/NativeBannerAd';
import { ToastContainer } from './components/ToastContainer';
import { VideoCard, VideoCardSkeleton } from './components/VideoCard';
import { WatchView } from './components/WatchView';
import { AdminPanel } from './components/admin/AdminPanel';
import { AD_BANNER_UNITS } from './lib/ads';
import {
  CATEGORY_FILTER_OPTIONS,
  DEFAULT_AD_SETTINGS,
  getStarterCatalog,
} from './lib/catalog';
import { auth } from './lib/firebase';
import {
  checkIsAdminUser,
  fetchAdSettings,
  fetchPublishedVideos,
  incrementAdUnlockClick,
  incrementBannerImpression,
  incrementVideoViews,
  runExpiredVideosCleanup,
} from './services/firestoreService';
import { AdSettings, ToastMessage, VideoCategory, VideoItem } from './types';

type AppRoute =
  | { view: 'home' }
  | { view: 'watch'; videoId: string }
  | { view: 'admin' };

function parseHashRoute(hash: string): AppRoute {
  const clean = hash.replace(/^#/, '');
  if (clean === 'admin' || clean.startsWith('/admin')) {
    return { view: 'admin' };
  }
  const watchMatch = clean.match(/^\/watch\/([a-zA-Z0-9_-]+)/);
  if (watchMatch) {
    return { view: 'watch', videoId: watchMatch[1] };
  }
  return { view: 'home' };
}

function CinePulseApp() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseHashRoute(window.location.hash)
  );
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [firestoreVideos, setFirestoreVideos] = useState<VideoItem[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [adSettings, setAdSettings] = useState<AdSettings>(DEFAULT_AD_SETTINGS);
  const [activeCategory, setActiveCategory] = useState<'All' | VideoCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const lazyCleanupAttemptedRef = useRef(false);

  const notify = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((hashPath: string) => {
    window.location.hash = hashPath;
    setRoute(parseHashRoute(hashPath));
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const adminStatus = await checkIsAdminUser(
          nextUser.uid,
          nextUser.email,
          nextUser.emailVerified
        );
        setIsAdmin(adminStatus);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadStorefrontData = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const [videos, settings] = await Promise.all([
        fetchPublishedVideos(),
        fetchAdSettings(),
      ]);
      setFirestoreVideos(videos);
      setAdSettings(settings);
    } catch (error) {
      console.error('Storefront sync warning:', error);
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    void loadStorefrontData();
  }, [loadStorefrontData]);

  useEffect(() => {
    if (!authReady || !isAdmin || lazyCleanupAttemptedRef.current || firestoreVideos.length === 0) {
      return;
    }
    const hasExpired = firestoreVideos.some((v) => v.expiresAt.getTime() <= Date.now());
    if (hasExpired) {
      lazyCleanupAttemptedRef.current = true;
      void runExpiredVideosCleanup(firestoreVideos).then((report) => {
        if (report.deletedCount > 0) {
          void loadStorefrontData();
        }
      });
    }
  }, [authReady, isAdmin, firestoreVideos, loadStorefrontData]);

  const catalogVideos = useMemo(() => {
    const nowMs = Date.now();
    return firestoreVideos.filter((v) => v.expiresAt.getTime() > nowMs);
  }, [firestoreVideos]);

  const isUsingFirestoreCatalog = firestoreVideos.length > 0;

  const featuredVideos = useMemo(() => {
    const flagged = catalogVideos.filter((v) => v.featured);
    return flagged.length > 0 ? flagged : catalogVideos.slice(0, 3);
  }, [catalogVideos]);

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalogVideos.filter((v) => {
      const matchesCat = activeCategory === 'All' || v.category === activeCategory;
      const matchesQuery =
        !q ||
        v.title.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [catalogVideos, activeCategory, searchQuery]);

  const currentWatchVideo = useMemo(() => {
    if (route.view !== 'watch') return null;
    return catalogVideos.find((v) => v.id === route.videoId) || null;
  }, [route, catalogVideos]);

  const relatedVideos = useMemo(() => {
    if (!currentWatchVideo) return [];
    const sameCat = catalogVideos.filter(
      (v) => v.id !== currentWatchVideo.id && v.category === currentWatchVideo.category
    );
    const others = catalogVideos.filter(
      (v) => v.id !== currentWatchVideo.id && v.category !== currentWatchVideo.category
    );
    return [...sameCat, ...others].slice(0, 8);
  }, [catalogVideos, currentWatchVideo]);

  const handleWatchSelect = useCallback(
    (video: VideoItem) => {
      navigate(`#/watch/${video.id}`);
    },
    [navigate]
  );

  const handleVideoPlayed = useCallback(
    (video: VideoItem) => {
      if (isUsingFirestoreCatalog) {
        void incrementVideoViews(video.id);
        setFirestoreVideos((prev) =>
          prev.map((v) => (v.id === video.id ? { ...v, views: v.views + 1 } : v))
        );
      }
    },
    [isUsingFirestoreCatalog]
  );

  const handleAdUnlockClick = useCallback(() => {
    void incrementAdUnlockClick();
  }, []);

  const handleBannerImpression = useCallback(() => {
    void incrementBannerImpression();
  }, []);

  const feedRowsWithAds = useMemo(() => {
    const chunks: VideoItem[][] = [];
    for (let i = 0; i < filteredVideos.length; i += 4) {
      chunks.push(filteredVideos.slice(i, i + 4));
    }
    return chunks;
  }, [filteredVideos]);

  if (route.view === 'admin') {
    return (
      <>
        <AdminPanel
          user={user}
          authReady={authReady}
          isAdmin={isAdmin}
          adSettings={adSettings}
          onExitAdmin={() => navigate('#/')}
          onCatalogMutated={loadStorefrontData}
          onAdSettingsSaved={(updated) => setAdSettings(updated)}
          onNotify={notify}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#f4f5f7] flex flex-col">
      <Header
        activeCategory={activeCategory}
        searchQuery={searchQuery}
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          if (route.view !== 'home') navigate('#/');
        }}
        onSearchChange={(val) => {
          setSearchQuery(val);
          if (route.view !== 'home' && val.trim()) navigate('#/');
        }}
        onNavigateHome={() => {
          setActiveCategory('All');
          setSearchQuery('');
          navigate('#/');
        }}
        onOpenAdmin={() => navigate('#/admin')}
      />

      {route.view === 'watch' && currentWatchVideo ? (
        <WatchView
          video={currentWatchVideo}
          relatedVideos={relatedVideos}
          adSettings={adSettings}
          onBack={() => navigate('#/')}
          onSelectVideo={handleWatchSelect}
          onVideoPlayed={handleVideoPlayed}
          onAdUnlockClick={handleAdUnlockClick}
          onBannerImpression={handleBannerImpression}
          onNotify={notify}
        />
      ) : (
        <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-16 space-y-6">
          {/* Top Banner Ads: 728x90 (Desktop) / 320x50 (Mobile) */}
          <div className="flex justify-center">
            <div className="hidden md:block">
              <AdBanner config={AD_BANNER_UNITS.banner728x90} onImpression={handleBannerImpression} />
            </div>
            <div className="block md:hidden">
              <AdBanner config={AD_BANNER_UNITS.banner320x50} onImpression={handleBannerImpression} />
            </div>
          </div>

          {!searchQuery.trim() && activeCategory === 'All' && (
            loadingCatalog ? (
              <div className="aspect-[16/10] sm:aspect-[16/8] lg:aspect-[21/9] min-h-[340px] max-h-[540px] w-full rounded-2xl bg-[#141720] animate-pulse" />
            ) : (
              <HeroSlider videos={featuredVideos} onWatch={handleWatchSelect} />
            )
          )}

          {/* Native Banner Unit */}
          <NativeBannerAd onImpression={handleBannerImpression} />

          <section aria-label="Filter catalog" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Video categories"
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0"
              >
                {CATEGORY_FILTER_OPTIONS.map((cat) => {
                  const selected = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      role="tab"
                      aria-selected={selected}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        selected
                          ? 'bg-[#e50914] text-white'
                          : 'bg-[#141720] text-[#b3bac8] hover:text-white border border-white/[0.06]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-[#8b92a5] tabular-nums whitespace-nowrap">
                {filteredVideos.length} title{filteredVideos.length === 1 ? '' : 's'}
              </p>
            </div>

            {loadingCatalog ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-5">
                {Array.from({ length: 10 }).map((_, idx) => (
                  <VideoCardSkeleton key={idx} />
                ))}
              </div>
            ) : filteredVideos.length === 0 ? (
              <div className="rounded-2xl bg-[#12141c] border border-white/[0.08] py-14 px-6 text-center space-y-3">
                <p className="text-sm font-semibold text-white">No matching videos found</p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('All');
                    setSearchQuery('');
                  }}
                  className="px-5 py-2 rounded-xl bg-[#e50914] text-white text-sm font-semibold"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {feedRowsWithAds.map((chunk, chunkIdx) => (
                  <React.Fragment key={`chunk-${chunkIdx}`}>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-5">
                      {chunk.map((video) => (
                        <VideoCard
                          key={video.id}
                          video={video}
                          onSelect={handleWatchSelect}
                        />
                      ))}
                    </div>

                    {/* Inject 300x250 Banner in-feed */}
                    {chunkIdx === 0 && (
                      <div className="flex justify-center py-2">
                        <AdBanner config={AD_BANNER_UNITS.banner300x250} onImpression={handleBannerImpression} />
                      </div>
                    )}
                    {/* Inject 468x60 Banner in-feed */}
                    {chunkIdx === 1 && (
                      <div className="flex justify-center py-2">
                        <AdBanner config={AD_BANNER_UNITS.banner468x60} onImpression={handleBannerImpression} />
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </section>
        </main>
      )}

      <footer className="border-t border-white/[0.07] bg-[#090a0e]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8b92a5]">
          <p>© {new Date().getFullYear()} CinePulse. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigate('#/')}
              className="hover:text-white transition-colors"
            >
              Browse
            </button>
            <button
              type="button"
              onClick={() => navigate('#/admin')}
              className="hover:text-white transition-colors"
            >
              Admin Console
            </button>
          </div>
        </div>
      </footer>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CinePulseApp />
    </ErrorBoundary>
  );
}
