import { useState } from 'react';
import { ExternalLink, Search, Shield, X } from 'lucide-react';
import { ADSTERRA_SMARTLINK } from '../lib/ads';
import { VideoCategory } from '../types';

interface HeaderProps {
  activeCategory: 'All' | VideoCategory;
  searchQuery: string;
  onSelectCategory: (cat: 'All' | VideoCategory) => void;
  onSearchChange: (value: string) => void;
  onNavigateHome: () => void;
  onOpenAdmin: () => void;
}

const NAV_ITEMS: readonly { label: string; value: 'All' | VideoCategory }[] = [
  { label: 'Home', value: 'All' },
  { label: 'Trending', value: 'Trending' },
  { label: 'Action', value: 'Action' },
  { label: 'Exclusive', value: 'Exclusive' },
  { label: 'Shorts', value: 'Shorts' },
];

export function Header({
  activeCategory,
  searchQuery,
  onSelectCategory,
  onSearchChange,
  onNavigateHome,
  onOpenAdmin,
}: HeaderProps) {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-[#0b0c10]/90 backdrop-blur-md border-b border-white/[0.07]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={onNavigateHome}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e50914] rounded"
        >
          Cine<span className="text-[#e50914]">Pulse</span>
        </button>

        {/* Navigation Links */}
        <nav
          aria-label="Primary categories"
          className="hidden lg:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeCategory === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onSelectCategory(item.value)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e50914] rounded ${
                  isActive
                    ? 'text-white'
                    : 'text-[#9ca3af] hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#e50914]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Search, Smartlink & Admin Portal */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 flex-1 lg:flex-initial justify-end max-w-md">
          <div className="hidden sm:flex items-center relative flex-1 max-w-[240px]">
            <Search className="w-4 h-4 text-[#8b92a5] absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search titles..."
              aria-label="Search videos"
              className="w-full bg-[#141720] border border-white/[0.08] focus:border-[#e50914]/70 rounded-lg pl-9 pr-8 py-2 text-sm text-white placeholder-[#7a8194] focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 text-[#8b92a5] hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <a
            href={ADSTERRA_SMARTLINK}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#161923] hover:bg-[#1e2230] border border-white/[0.09] text-xs font-medium text-amber-400 hover:text-amber-300 transition-colors whitespace-nowrap"
          >
            <span>Watch Mirror</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            aria-label={mobileSearchOpen ? 'Close search' : 'Search videos'}
            className="sm:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#d1d5db] hover:bg-white/10 transition-colors shrink-0"
          >
            {mobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>


        </div>
      </div>

      {mobileSearchOpen && (
        <div className="sm:hidden px-4 pb-3 pt-1 border-t border-white/[0.06] bg-[#0b0c10]">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8b92a5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search movies, shorts..."
              aria-label="Search videos"
              className="w-full bg-[#141720] border border-white/10 focus:border-[#e50914]/70 rounded-lg pl-9 pr-9 py-2.5 text-sm text-white placeholder-[#7a8194] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8b92a5] hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
