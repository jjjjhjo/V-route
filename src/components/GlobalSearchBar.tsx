import { useEffect, useMemo, useRef, useState } from 'react';
import { Coffee, Compass, Globe2, MapPin, Search, X } from 'lucide-react';
import { COPY } from '../data/copy';
import { getPlaceCategory, getProvinceLabel, PLACES, PROVINCES } from '../data/masterData';
import { isCafePlace } from '../utils/aiPlanner';
import { searchGlobalMultilingual } from '../utils/multilingualSearch';
import type { LanguageCode } from '../types/kroute';

interface GlobalSearchBarProps {
  lang: LanguageCode;
  variant?: 'header' | 'modal';
  autoFocus?: boolean;
  onSelectPlace: (provinceId: string, placeId: string) => void;
  onSelectProvince: (provinceId: string) => void;
  onSelectKorea?: () => void;
}

export function GlobalSearchBar({
  lang,
  variant = 'header',
  autoFocus = false,
  onSelectPlace,
  onSelectProvince,
  onSelectKorea,
}: GlobalSearchBarProps) {
  const copy = COPY[lang];
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [comingSoonCountry, setComingSoonCountry] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (autoFocus) {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 160);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [autoFocus]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', handleOutside, { passive: true });
    document.addEventListener('touchstart', handleOutside, { passive: true });
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const results = useMemo(
    () => searchGlobalMultilingual(query, PLACES, PROVINCES, lang, 10),
    [query, lang]
  );

  const trimmed = query.trim();
  const hasAnyHit =
    results.places.length > 0 || results.provinces.length > 0 || results.countries.length > 0;
  const showDropdown = isOpen && trimmed.length > 0;

  const handleClear = () => {
    setQuery('');
    setComingSoonCountry(null);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  return (
    <div
      ref={containerRef}
      data-testid={variant === 'modal' ? 'modal-global-search' : 'global-search-bar'}
      className={
        variant === 'header'
          ? 'relative z-30 mx-auto w-full max-w-[1440px] overflow-visible px-3 sm:px-5 pb-2.5'
          : 'relative z-30 w-full overflow-visible'
      }
    >
      <div className="ios-glass-dock flex items-center gap-2 rounded-full px-3.5 py-2 sm:px-4">
        <Search className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={showDropdown}
          aria-label={copy.globalSearchPlaceholder}
          data-testid={variant === 'modal' ? 'modal-search-input' : 'global-search-input'}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setComingSoonCountry(null);
            setIsOpen(true);
          }}
          onFocus={() => {
            if (trimmed.length > 0) setIsOpen(true);
          }}
          placeholder={copy.globalSearchPlaceholder}
          className="w-full min-w-0 bg-transparent text-[13px] sm:text-sm font-medium text-slate-900 placeholder:text-slate-600 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {query.length > 0 && (
          <button
            type="button"
            data-testid={variant === 'modal' ? 'modal-search-clear' : 'global-search-clear'}
            aria-label={copy.globalSearchClear}
            onClick={handleClear}
            className="glass-interactive flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900/8 text-slate-700 hover:bg-slate-900/14 hover:text-slate-950"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div
          data-testid={variant === 'modal' ? 'modal-search-results' : 'global-search-results'}
          className={`ios-glass-sheet is-floating-panel tab-fade-in absolute z-50 mt-2 max-h-[62vh] overflow-y-auto p-3 ${
            variant === 'header' ? 'left-3 right-3 sm:left-5 sm:right-5' : 'left-0 right-0'
          }`}
        >
          {!hasAnyHit ? (
            <div className="glass-subsurface rounded-2xl px-4 py-4 text-center text-xs sm:text-[13px] font-medium text-slate-700">
              {copy.globalSearchNoMatch}
            </div>
          ) : (
            <div className="space-y-3">
              {/* Countries */}
              {results.countries.length > 0 && (
                <div>
                  <div className="mb-1.5 px-1 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    {copy.globalSearchCountryGroup}
                  </div>
                  <div className="space-y-1.5">
                    {results.countries.map((country) => (
                      <button
                        key={country.id}
                        type="button"
                        data-search-country={country.id}
                        onClick={() => {
                          if (country.active) {
                            setIsOpen(false);
                            setQuery('');
                            onSelectKorea?.();
                          } else {
                            setComingSoonCountry(country.title);
                          }
                        }}
                        className="glass-subsurface glass-interactive w-full min-h-[42px] flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2 text-left"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Globe2
                            className={`h-4 w-4 shrink-0 ${
                              country.active ? 'text-[#1D4ED8]' : 'text-slate-500'
                            }`}
                          />
                          <span className="truncate text-[13px] font-bold text-slate-900">
                            {country.title}
                          </span>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            country.active
                              ? 'bg-[#1D4ED8]/14 text-[#1D4ED8] border border-[#1D4ED8]/25'
                              : 'bg-slate-900/8 text-slate-600 border border-slate-900/10'
                          }`}
                        >
                          {country.active ? copy.countryActiveBadge : copy.globalComingSoon}
                        </span>
                      </button>
                    ))}
                  </div>
                  {comingSoonCountry && (
                    <div className="mt-1.5 rounded-xl bg-sky-500/10 border border-white/80 px-3 py-2 text-[11px] font-semibold text-sky-900">
                      {comingSoonCountry} — {copy.globalComingSoon}
                    </div>
                  )}
                </div>
              )}

              {/* Provinces */}
              {results.provinces.length > 0 && (
                <div>
                  <div className="mb-1.5 px-1 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    {copy.globalSearchProvincesGroup}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {results.provinces.map((hit) => (
                      <button
                        key={hit.province.id}
                        type="button"
                        data-search-province={hit.province.id}
                        onClick={() => {
                          setIsOpen(false);
                          setQuery('');
                          onSelectProvince(hit.province.id);
                        }}
                        className="glass-subsurface glass-interactive min-h-[42px] flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2 text-left"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Compass className="h-4 w-4 shrink-0 text-sky-600" />
                          <span className="truncate text-[13px] font-bold text-slate-900">
                            {hit.dualLabel}
                          </span>
                        </div>
                        <span className="shrink-0 text-[11px] font-semibold text-sky-700">
                          {getProvinceLabel(hit.province, lang)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Places */}
              {results.places.length > 0 && (
                <div>
                  <div className="mb-1.5 px-1 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    {copy.globalSearchPlacesGroup}
                  </div>
                  <div className="space-y-1.5">
                    {results.places.map((hit) => {
                      const cafe = isCafePlace(hit.place);
                      return (
                        <button
                          key={hit.place.id}
                          type="button"
                          data-search-place={hit.place.id}
                          onClick={() => {
                            setIsOpen(false);
                            setQuery('');
                            onSelectPlace(hit.province.id, hit.place.id);
                          }}
                          className="glass-subsurface glass-interactive w-full min-h-[46px] flex items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2 text-left"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {cafe ? (
                              <Coffee className="h-4 w-4 shrink-0 text-amber-600" />
                            ) : (
                              <MapPin className="h-4 w-4 shrink-0 text-sky-600" />
                            )}
                            <div className="min-w-0">
                              <div className="truncate text-[13px] font-bold text-slate-900">
                                {hit.dualLabel}
                              </div>
                              <div className="truncate text-[11px] text-slate-600">
                                {getProvinceLabel(hit.province, lang)} ·{' '}
                                {lang === 'ko' ? hit.place.cityKo : hit.place.cityEn}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              cafe
                                ? 'bg-amber-500/14 text-amber-800 border border-amber-400/35'
                                : 'bg-sky-500/12 text-sky-800 border border-sky-400/30'
                            }`}
                          >
                            {getPlaceCategory(hit.place, lang)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
