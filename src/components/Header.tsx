import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, ChevronDown, Globe, Globe2, Info } from 'lucide-react';
import { COPY, LANGUAGES } from '../data/copy';
import { CONTINENT_COUNTRY_ORDER } from '../data/countryRegistry';
import type { ContinentGroup, CountryCode, LanguageCode } from '../types/kroute';
import { IOS_SPRING, IOS_TAP_SCALE } from '../utils/motionConfig';
import { COUNTRY_CATALOG } from '../utils/multilingualSearch';

interface HeaderProps {
  lang: LanguageCode;
  activeCountry: CountryCode;
  condensed?: boolean;
  onChangeLang: (lang: LanguageCode) => void;
  onSelectCountry: (country: CountryCode) => void;
  onGoLanding: () => void;
  onOpenAppInfo: () => void;
}

export function Header({
  lang,
  activeCountry,
  condensed = false,
  onChangeLang,
  onSelectCountry,
  onGoLanding,
  onOpenAppInfo,
}: HeaderProps) {
  const [langOpen, setLangOpen] = useState(false);
  const [countryOpen, setCountryOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const countryMenuRef = useRef<HTMLDivElement | null>(null);
  const currentLang = LANGUAGES.find((item) => item.id === lang) || LANGUAGES[0];
  const copy = COPY[lang];

  useEffect(() => {
    if (!langOpen && !countryOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (langOpen && langMenuRef.current && !langMenuRef.current.contains(target)) {
        setLangOpen(false);
      }
      if (countryOpen && countryMenuRef.current && !countryMenuRef.current.contains(target)) {
        setCountryOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLangOpen(false);
        setCountryOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [langOpen, countryOpen]);

  return (
    <header className="relative z-50 shrink-0 overflow-x-clip px-2 pt-[max(10px,env(safe-area-inset-top))] pb-2 sm:px-5">
      <div
        data-testid="top-header-dock"
        data-condensed={condensed ? 'true' : 'false'}
        className={`top-header-inner ios-glass-dock mx-auto flex w-full box-border items-center justify-between gap-1 sm:gap-2 rounded-full px-1.5 sm:px-3.5 ${
          condensed
            ? 'is-condensed h-12 max-w-[min(94vw,680px)]'
            : 'h-14 max-w-full'
        }`}
      >
        <span aria-hidden="true" className="glass-host-surface glass-host-surface-pill" />

        {/* 1. Left Fixed Brand Logo */}
        <motion.button
          type="button"
          data-motion="true"
          whileTap={{ scale: IOS_TAP_SCALE }}
          transition={IOS_SPRING}
          onClick={onGoLanding}
          className="glass-interactive glass-elastic flex h-11 shrink-0 items-center gap-1.5 sm:gap-2 rounded-full px-1 sm:px-1.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          aria-label={copy.appTitle}
        >
          <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-[10px] overflow-hidden shadow-sm shadow-sky-500/20">
            <img src="/icon.svg" alt="V.ROUTE" className="h-full w-full object-cover" />
          </span>
          <span className="flex flex-col justify-center leading-tight shrink-0">
            <span className="shrink-0 whitespace-nowrap text-xs sm:text-sm font-bold tracking-tight text-slate-900 leading-none">
              V.ROUTE
            </span>
            {!condensed && (
              <span className="mt-0.5 hidden whitespace-nowrap text-[10.5px] font-medium text-slate-600 md:inline leading-none">
                {copy.brandSubtitle}
              </span>
            )}
          </span>
        </motion.button>

        {/* 2. Middle Adaptive Controls: Country & Language Selectors */}
        <div className="flex flex-1 min-w-0 items-center justify-end sm:justify-center gap-1 sm:gap-2">
          {/* Country Selector */}
          <div className="relative min-w-0 flex-1 max-w-[130px] sm:max-w-[170px]" ref={countryMenuRef}>
            <motion.button
              type="button"
              data-motion="true"
              whileTap={{ scale: IOS_TAP_SCALE }}
              transition={IOS_SPRING}
              data-testid="country-selector-trigger"
              aria-label={copy.countrySelectorTitle}
              aria-expanded={countryOpen}
              aria-haspopup="listbox"
              onClick={() => {
                setCountryOpen((prev) => !prev);
                setLangOpen(false);
              }}
              className="glass-subsurface glass-interactive glass-elastic min-w-0 flex-1 w-full overflow-hidden flex items-center justify-between gap-1 h-11 rounded-full px-2 sm:px-2.5 text-xs sm:text-sm font-bold text-[#1D4ED8] hover:text-blue-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <Globe2 className="h-3.5 w-3.5 shrink-0" />
              <span className="block min-w-0 truncate">
                {activeCountry === 'RU'
                  ? copy.countryRussia
                  : activeCountry === 'JP'
                    ? copy.countryJapan
                    : activeCountry === 'SG'
                      ? copy.countrySingapore
                      : activeCountry === 'HK'
                        ? copy.countryHongKong
                        : activeCountry === 'MO'
                          ? copy.countryMacau
                          : activeCountry === 'TW'
                            ? copy.countryTaiwan
                            : activeCountry === 'TH'
                              ? copy.countryThailand
                              : activeCountry === 'VN'
                                ? copy.countryVietnam
                                : activeCountry === 'PH'
                                  ? copy.countryPhilippines
                                  : activeCountry === 'AU'
                                    ? copy.countryAustralia
                                    : activeCountry === 'FR'
                                      ? copy.countryFrance
                                      : activeCountry === 'IT'
                                        ? copy.countryItaly
                                        : copy.countryKorea}
              </span>
              <ChevronDown
                className={`h-3 w-3 shrink-0 opacity-75 transition-transform duration-300 ease-out ${
                  countryOpen ? 'rotate-180' : ''
                }`}
              />
            </motion.button>

            <motion.div
              role="listbox"
              aria-label={copy.countrySelectorTitle}
              aria-hidden={!countryOpen}
              inert={!countryOpen}
              data-testid="country-selector-dropdown"
              initial={false}
              animate={
                countryOpen
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: -6, scale: 0.97 }
              }
              transition={IOS_SPRING}
              style={{ pointerEvents: countryOpen ? 'auto' : 'none', transformOrigin: 'top left' }}
              className="language-menu ios-glass-sheet is-floating-panel absolute left-0 top-full mt-2 w-64 sm:w-72 max-h-[65dvh] overflow-y-auto rounded-[20px] p-2 z-50 space-y-2"
            >
              {(['EAST_ASIA', 'SOUTHEAST_ASIA', 'EURASIA_EUROPE', 'OCEANIA'] as ContinentGroup[]).map((group) => {
                const groupTitle =
                  group === 'EAST_ASIA'
                    ? copy.continentEastAsia
                    : group === 'SOUTHEAST_ASIA'
                      ? copy.continentSoutheastAsia
                      : group === 'OCEANIA'
                        ? copy.continentOceania
                        : copy.continentEurasiaEurope;
                const countryIds = CONTINENT_COUNTRY_ORDER[group];
                return (
                  <div key={group} data-continent-group={group} className="space-y-1">
                    <div className="px-2.5 pt-1 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                      {groupTitle}
                    </div>
                    {countryIds.map((countryId) => {
                      const country = COUNTRY_CATALOG.find((c) => c.id === countryId);
                      if (!country) return null;
                      const label = country.labelByLang[lang] || country.labelByLang.en;
                      const isSelected = country.id === activeCountry;
                      return (
                        <button
                          key={country.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          data-country-option={country.id}
                          onClick={() => {
                            if (country.active) {
                              onSelectCountry(country.id as CountryCode);
                              setCountryOpen(false);
                            }
                          }}
                          className={`glass-interactive flex min-h-[42px] w-full items-center justify-between gap-2 rounded-[14px] px-3 py-1.5 text-left text-[13px] ${
                            isSelected
                              ? 'bg-[rgba(29,78,216,0.1)] text-[#1D4ED8] font-bold'
                              : 'text-slate-900 font-bold hover:bg-slate-900/5'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span className="whitespace-nowrap">{label}</span>
                          </span>
                          {country.active && (
                            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[#1D4ED8]">
                              <span>{copy.countryActiveBadge}</span>
                              {isSelected && <Check className="h-3.5 w-3.5" />}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </motion.div>
          </div>

          {/* Language Selector */}
          <div className="relative min-w-0 flex-1 max-w-[115px] sm:max-w-[155px]" ref={langMenuRef}>
            <motion.button
              type="button"
              data-motion="true"
              whileTap={{ scale: IOS_TAP_SCALE }}
              transition={IOS_SPRING}
              id="lang-trigger"
              aria-label={copy.language}
              aria-expanded={langOpen}
              aria-haspopup="listbox"
              onClick={() => {
                setLangOpen((prev) => !prev);
                setCountryOpen(false);
              }}
              className="ios-glass-dock glass-interactive glass-elastic min-w-0 flex-1 w-full overflow-hidden flex items-center justify-between gap-1 h-11 rounded-full px-2 sm:px-2.5 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <Globe className="h-3.5 w-3.5 shrink-0 text-sky-700" />
              <span className="block min-w-0 truncate">{currentLang.label}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 text-slate-500 transition-transform duration-300 ease-out ${
                  langOpen ? 'rotate-180' : ''
                }`}
              />
            </motion.button>

            <motion.div
              role="listbox"
              aria-label={copy.language}
              aria-hidden={!langOpen}
              inert={!langOpen}
              initial={false}
              animate={
                langOpen
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: -6, scale: 0.97 }
              }
              transition={IOS_SPRING}
              style={{ pointerEvents: langOpen ? 'auto' : 'none', transformOrigin: 'top right' }}
              className="language-menu ios-glass-sheet is-floating-panel absolute right-0 top-full mt-2 w-44 rounded-[20px] p-1.5 z-50"
            >
              {LANGUAGES.map((item) => {
                const isSelected = item.id === lang;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-lang-option={item.id}
                    onClick={() => {
                      onChangeLang(item.id);
                      setLangOpen(false);
                    }}
                    className={`glass-interactive flex min-h-[44px] w-full items-center justify-between rounded-[14px] px-3 py-2 text-left text-[13px] ${
                      isSelected
                        ? 'bg-[rgba(29,78,216,0.1)] text-[#1D4ED8] font-bold'
                        : 'text-[#0F172A] font-semibold hover:bg-slate-900/5'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold tracking-wider w-5 ${
                          isSelected ? 'text-[#1D4ED8]/80' : 'text-slate-500'
                        }`}
                      >
                        {item.shortLabel}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {isSelected && <Check className="h-3.5 w-3.5 text-[#1D4ED8]" />}
                  </button>
                );
              })}
            </motion.div>
          </div>
        </div>

        {/* 3. Right Fixed Info Button */}
        <motion.button
          type="button"
          data-motion="true"
          whileTap={{ scale: IOS_TAP_SCALE }}
          transition={IOS_SPRING}
          id="app-info-trigger"
          data-action="open-app-info"
          aria-label={copy.appInfoButton}
          onClick={onOpenAppInfo}
          className="ios-glass-dock glass-interactive glass-elastic flex h-11 w-11 aspect-square shrink-0 items-center justify-center rounded-full text-slate-700 hover:text-sky-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          <Info className="h-4 w-4" />
        </motion.button>
      </div>
    </header>
  );
}
