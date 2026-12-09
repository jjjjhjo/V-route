import { useEffect, useMemo, useRef, useState } from 'react';
import { Coffee, Compass, Globe2, MapPin, Search, X } from 'lucide-react';
import { COPY } from '../data/copy';
import { PROVINCE_SEARCH_SUMMARIES, SEARCH_INDEX_PLACES } from '../data/searchIndex';
import { searchGlobalIndex } from '../utils/multilingualSearch';
import type { CountryCode, LanguageCode } from '../types/kroute';
import type { SearchIndexPlace, SearchIndexProvince } from '../data/searchIndex';

interface GlobalSearchBarProps {
  lang: LanguageCode;
  variant?: 'header' | 'modal';
  autoFocus?: boolean;
  activeCountry?: CountryCode;
  onSelectPlace: (provinceId: string, placeId: string) => void;
  onSelectProvince: (provinceId: string) => void;
  onSelectKorea?: () => void;
  onSelectCountry?: (countryId: CountryCode) => void;
}

export function GlobalSearchBar({
  lang,
  variant = 'header',
  autoFocus = false,
  activeCountry = 'KR',
  onSelectPlace,
  onSelectProvince,
  onSelectKorea,
  onSelectCountry,
}: GlobalSearchBarProps) {
  const copy = COPY[lang];
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [singaporeIndex, setSingaporeIndex] = useState<{
    places: SearchIndexPlace[];
    provinces: SearchIndexProvince[];
  } | null>(null);
  const [hongKongIndex, setHongKongIndex] = useState<{
    places: SearchIndexPlace[];
    provinces: SearchIndexProvince[];
  } | null>(null);
  const [macauIndex, setMacauIndex] = useState<{
    places: SearchIndexPlace[];
    provinces: SearchIndexProvince[];
  } | null>(null);
  const [taiwanIndex, setTaiwanIndex] = useState<{
    places: SearchIndexPlace[];
    provinces: SearchIndexProvince[];
  } | null>(null);
  const [thailandIndex, setThailandIndex] = useState<{
    places: SearchIndexPlace[];
    provinces: SearchIndexProvince[];
  } | null>(null);
  const [vietnamIndex, setVietnamIndex] = useState<{
    places: SearchIndexPlace[];
    provinces: SearchIndexProvince[];
  } | null>(null);
  const [philippinesIndex, setPhilippinesIndex] = useState<{
    places: SearchIndexPlace[];
    provinces: SearchIndexProvince[];
  } | null>(null);
  const [australiaIndex, setAustraliaIndex] = useState<{
    places: SearchIndexPlace[];
    provinces: SearchIndexProvince[];
  } | null>(null);
  const [franceIndex, setFranceIndex] = useState<{
    places: SearchIndexPlace[];
    provinces: SearchIndexProvince[];
  } | null>(null);
  const [italyIndex, setItalyIndex] = useState<{
    places: SearchIndexPlace[];
    provinces: SearchIndexProvince[];
  } | null>(null);
  const shouldLoadSingaporeIndex = activeCountry === 'SG' || query.trim().length >= 2;
  const shouldLoadHongKongIndex = activeCountry === 'HK' || query.trim().length >= 2;
  const shouldLoadMacauIndex = activeCountry === 'MO' || query.trim().length >= 2;
  const shouldLoadTaiwanIndex = activeCountry === 'TW' || query.trim().length >= 2;
  const shouldLoadThailandIndex = activeCountry === 'TH' || query.trim().length >= 2;
  const shouldLoadVietnamIndex = activeCountry === 'VN' || query.trim().length >= 2;
  const shouldLoadPhilippinesIndex = activeCountry === 'PH' || query.trim().length >= 2;
  const shouldLoadAustraliaIndex = activeCountry === 'AU' || query.trim().length >= 2;
  const shouldLoadFranceIndex = activeCountry === 'FR' || query.trim().length >= 2;
  const shouldLoadItalyIndex = activeCountry === 'IT' || query.trim().length >= 2;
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

  useEffect(() => {
    if (!shouldLoadSingaporeIndex || singaporeIndex) return;
    let active = true;
    void import('../data/countries/sgSearchIndex')
      .then(({ SG_SEARCH_INDEX_PLACES, SG_PROVINCE_SEARCH_SUMMARIES }) => {
        if (!active) return;
        setSingaporeIndex({
          places: SG_SEARCH_INDEX_PLACES,
          provinces: SG_PROVINCE_SEARCH_SUMMARIES,
        });
      })
      .catch(() => {
        // Keep search functional if chunk loading fails.
      });
    return () => {
      active = false;
    };
  }, [shouldLoadSingaporeIndex, singaporeIndex]);

  useEffect(() => {
    if (!shouldLoadHongKongIndex || hongKongIndex) return;
    let active = true;
    void import('../data/countries/hkSearchIndex')
      .then(({ HK_SEARCH_INDEX_PLACES, HK_PROVINCE_SEARCH_SUMMARIES }) => {
        if (!active) return;
        setHongKongIndex({
          places: HK_SEARCH_INDEX_PLACES,
          provinces: HK_PROVINCE_SEARCH_SUMMARIES,
        });
      })
      .catch(() => {
        // Keep search functional if chunk loading fails.
      });
    return () => {
      active = false;
    };
  }, [shouldLoadHongKongIndex, hongKongIndex]);

  useEffect(() => {
    if (!shouldLoadMacauIndex || macauIndex) return;
    let active = true;
    void import('../data/countries/moSearchIndex')
      .then(({ MO_SEARCH_INDEX_PLACES, MO_PROVINCE_SEARCH_SUMMARIES }) => {
        if (!active) return;
        setMacauIndex({
          places: MO_SEARCH_INDEX_PLACES,
          provinces: MO_PROVINCE_SEARCH_SUMMARIES,
        });
      })
      .catch(() => {
        // Keep search functional if chunk loading fails.
      });
    return () => {
      active = false;
    };
  }, [shouldLoadMacauIndex, macauIndex]);

  useEffect(() => {
    if (!shouldLoadTaiwanIndex || taiwanIndex) return;
    let active = true;
    void import('../data/countries/twSearchIndex')
      .then(({ TW_SEARCH_INDEX_PLACES, TW_PROVINCE_SEARCH_SUMMARIES }) => {
        if (!active) return;
        setTaiwanIndex({
          places: TW_SEARCH_INDEX_PLACES,
          provinces: TW_PROVINCE_SEARCH_SUMMARIES,
        });
      })
      .catch(() => {
        // Keep search functional if chunk loading fails.
      });
    return () => {
      active = false;
    };
  }, [shouldLoadTaiwanIndex, taiwanIndex]);

  useEffect(() => {
    if (!shouldLoadThailandIndex || thailandIndex) return;
    let active = true;
    void import('../data/countries/thSearchIndex')
      .then(({ TH_SEARCH_INDEX_PLACES, TH_PROVINCE_SEARCH_SUMMARIES }) => {
        if (!active) return;
        setThailandIndex({
          places: TH_SEARCH_INDEX_PLACES,
          provinces: TH_PROVINCE_SEARCH_SUMMARIES,
        });
      })
      .catch(() => {
        // Keep search functional if chunk loading fails.
      });
    return () => {
      active = false;
    };
  }, [shouldLoadThailandIndex, thailandIndex]);

  useEffect(() => {
    if (!shouldLoadVietnamIndex || vietnamIndex) return;
    let active = true;
    void import('../data/countries/vnSearchIndex')
      .then(({ VN_SEARCH_INDEX_PLACES, VN_PROVINCE_SEARCH_SUMMARIES }) => {
        if (!active) return;
        setVietnamIndex({
          places: VN_SEARCH_INDEX_PLACES,
          provinces: VN_PROVINCE_SEARCH_SUMMARIES,
        });
      })
      .catch(() => {
        // Keep search functional if chunk loading fails.
      });
    return () => {
      active = false;
    };
  }, [shouldLoadVietnamIndex, vietnamIndex]);

  useEffect(() => {
    if (!shouldLoadPhilippinesIndex || philippinesIndex) return;
    let active = true;
    void import('../data/countries/phSearchIndex')
      .then(({ PH_SEARCH_INDEX_PLACES, PH_PROVINCE_SEARCH_SUMMARIES }) => {
        if (!active) return;
        setPhilippinesIndex({
          places: PH_SEARCH_INDEX_PLACES,
          provinces: PH_PROVINCE_SEARCH_SUMMARIES,
        });
      })
      .catch(() => {
        // Keep search functional if chunk loading fails.
      });
    return () => {
      active = false;
    };
  }, [shouldLoadPhilippinesIndex, philippinesIndex]);

  useEffect(() => {
    if (!shouldLoadAustraliaIndex || australiaIndex) return;
    let active = true;
    void import('../data/countries/auSearchIndex')
      .then(({ AU_SEARCH_INDEX_PLACES, AU_PROVINCE_SEARCH_SUMMARIES }) => {
        if (!active) return;
        setAustraliaIndex({
          places: AU_SEARCH_INDEX_PLACES,
          provinces: AU_PROVINCE_SEARCH_SUMMARIES,
        });
      })
      .catch(() => {
        // Keep search functional if chunk loading fails.
      });
    return () => {
      active = false;
    };
  }, [shouldLoadAustraliaIndex, australiaIndex]);

  useEffect(() => {
    if (!shouldLoadFranceIndex || franceIndex) return;
    let active = true;
    void import('../data/countries/frSearchIndex')
      .then(({ FR_SEARCH_INDEX_PLACES, FR_PROVINCE_SEARCH_SUMMARIES }) => {
        if (!active) return;
        setFranceIndex({
          places: FR_SEARCH_INDEX_PLACES,
          provinces: FR_PROVINCE_SEARCH_SUMMARIES,
        });
      })
      .catch(() => {
        // Keep search functional if chunk loading fails.
      });
    return () => {
      active = false;
    };
  }, [shouldLoadFranceIndex, franceIndex]);

  useEffect(() => {
    if (!shouldLoadItalyIndex || italyIndex) return;
    let active = true;
    void import('../data/countries/itSearchIndex')
      .then(({ IT_SEARCH_INDEX_PLACES, IT_PROVINCE_SEARCH_SUMMARIES }) => {
        if (!active) return;
        setItalyIndex({
          places: IT_SEARCH_INDEX_PLACES,
          provinces: IT_PROVINCE_SEARCH_SUMMARIES,
        });
      })
      .catch(() => {
        // Keep search functional if chunk loading fails.
      });
    return () => {
      active = false;
    };
  }, [shouldLoadItalyIndex, italyIndex]);

  const searchablePlaces = useMemo(
    () => [
      ...SEARCH_INDEX_PLACES,
      ...(singaporeIndex?.places ?? []),
      ...(hongKongIndex?.places ?? []),
      ...(macauIndex?.places ?? []),
      ...(taiwanIndex?.places ?? []),
      ...(thailandIndex?.places ?? []),
      ...(vietnamIndex?.places ?? []),
      ...(philippinesIndex?.places ?? []),
      ...(australiaIndex?.places ?? []),
      ...(franceIndex?.places ?? []),
      ...(italyIndex?.places ?? []),
    ],
    [
      singaporeIndex,
      hongKongIndex,
      macauIndex,
      taiwanIndex,
      thailandIndex,
      vietnamIndex,
      philippinesIndex,
      australiaIndex,
      franceIndex,
      italyIndex,
    ]
  );
  const searchableProvinces = useMemo(
    () => [
      ...PROVINCE_SEARCH_SUMMARIES,
      ...(singaporeIndex?.provinces ?? []),
      ...(hongKongIndex?.provinces ?? []),
      ...(macauIndex?.provinces ?? []),
      ...(taiwanIndex?.provinces ?? []),
      ...(thailandIndex?.provinces ?? []),
      ...(vietnamIndex?.provinces ?? []),
      ...(philippinesIndex?.provinces ?? []),
      ...(australiaIndex?.provinces ?? []),
      ...(franceIndex?.provinces ?? []),
      ...(italyIndex?.provinces ?? []),
    ],
    [
      singaporeIndex,
      hongKongIndex,
      macauIndex,
      taiwanIndex,
      thailandIndex,
      vietnamIndex,
      philippinesIndex,
      australiaIndex,
      franceIndex,
      italyIndex,
    ]
  );
  const results = useMemo(
    () => searchGlobalIndex(query, searchablePlaces, searchableProvinces, lang, 10),
    [query, lang, searchablePlaces, searchableProvinces]
  );

  const trimmed = query.trim();
  const hasAnyHit =
    results.places.length > 0 || results.provinces.length > 0 || results.countries.length > 0;
  const showDropdown = isOpen && trimmed.length > 0;

  const handleClear = () => {
    setQuery('');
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
      <div className="acrylic-3d-pill flex min-h-[46px] items-center gap-2 rounded-full px-3.5 py-1 sm:px-4">
        <Search className="h-4 w-4 shrink-0 text-[#007AFF]" aria-hidden="true" />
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
            setIsOpen(true);
          }}
          onFocus={() => {
            if (trimmed.length > 0) setIsOpen(true);
          }}
          placeholder={copy.globalSearchPlaceholder}
          className="w-full min-w-0 bg-transparent py-2 text-[13px] sm:text-sm font-medium text-slate-900 placeholder:text-slate-600 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {query.length > 0 && (
          <button
            type="button"
            data-testid={variant === 'modal' ? 'modal-search-clear' : 'global-search-clear'}
            aria-label={copy.globalSearchClear}
            onClick={handleClear}
            className="glass-elastic -mr-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-700 hover:bg-slate-900/8 hover:text-slate-950"
          >
            <X className="h-4 w-4" />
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
            <div
              data-testid="global-search-empty-state"
              className="glass-subsurface rounded-[16px] px-4 py-5 text-center space-y-1.5"
            >
              <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                <Search className="h-4 w-4" />
              </div>
              <p className="text-xs sm:text-[13px] font-bold text-slate-900">
                {copy.globalSearchNoMatch}
              </p>
              <p className="text-[11px] font-medium text-slate-600">
                {copy.globalSearchEmptyHint}
              </p>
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
                            if (onSelectCountry) {
                              onSelectCountry(country.id as CountryCode);
                            } else if (country.id === 'KR') {
                              onSelectKorea?.();
                            }
                          }
                        }}
                        className="glass-pastel-blue glass-elastic w-full min-h-[44px] flex items-center justify-between gap-2 rounded-[14px] px-3.5 py-2 text-left"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Globe2
                            className={`h-4 w-4 shrink-0 ${
                              country.active ? 'text-[#2563EB]' : 'text-slate-500'
                            }`}
                          />
                          <span className="truncate text-[13px] font-bold text-slate-900">
                            {country.title}
                          </span>
                        </div>
                        {country.active && (
                          <span className="shrink-0 text-[11px] font-semibold text-[#2563EB]">
                            {copy.countryActiveBadge}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Provinces */}
              {results.provinces.length > 0 && (
                <div>
                  <div className="mb-1.5 px-1 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    {copy.globalSearchProvincesGroup}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {results.provinces.map((hit) => {
                      const provLabel = hit.province.name[lang] || hit.province.name.en;
                      return (
                        <button
                          key={hit.province.id}
                          type="button"
                          data-search-province={hit.province.id}
                          onClick={() => {
                            setIsOpen(false);
                            setQuery('');
                            onSelectProvince(hit.province.id);
                          }}
                          className="glass-pastel-mint glass-elastic min-h-[44px] flex items-center justify-between gap-2 rounded-[14px] px-3.5 py-2 text-left"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <Compass className="h-4 w-4 shrink-0 text-[#059669]" />
                            <span className="truncate text-[13px] font-bold text-slate-900">
                              {hit.dualLabel}
                            </span>
                          </div>
                          <span className="shrink-0 text-[11px] font-semibold text-[#047857]">
                            {provLabel}
                          </span>
                        </button>
                      );
                    })}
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
                      const cafe = hit.place.isCafe;
                      const provLabel = hit.province
                        ? hit.province.name[lang] || hit.province.name.en
                        : hit.place.provinceCode;
                      return (
                        <button
                          key={hit.place.id}
                          type="button"
                          data-search-place={hit.place.id}
                          onClick={() => {
                            setIsOpen(false);
                            setQuery('');
                            onSelectPlace(hit.place.provinceCode, hit.place.id);
                          }}
                          className={`${
                            cafe ? 'glass-pastel-peach' : 'glass-pastel-blue'
                          } glass-elastic w-full min-h-[48px] flex items-center justify-between gap-2.5 rounded-[14px] px-3.5 py-2 text-left`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {cafe ? (
                              <Coffee className="h-4 w-4 shrink-0 text-[#EA580C]" />
                            ) : (
                              <MapPin className="h-4 w-4 shrink-0 text-[#2563EB]" />
                            )}
                            <div className="min-w-0">
                              <div className="truncate text-[13px] font-bold text-slate-900">
                                {hit.dualLabel}
                              </div>
                              <div className="truncate text-[11px] text-slate-600">
                                {provLabel} ·{' '}
                                {lang === 'ko' ? hit.place.cityKo : hit.place.cityEn} ·{' '}
                                <span
                                  className={
                                    cafe
                                      ? 'text-[#EA580C] font-semibold'
                                      : 'text-[#007AFF] font-semibold'
                                  }
                                >
                                  {cafe ? copy.categoryCafes : copy.categoryAttractions}
                                </span>
                              </div>
                            </div>
                          </div>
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
