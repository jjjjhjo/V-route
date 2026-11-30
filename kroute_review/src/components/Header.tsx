import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Compass, Globe, Globe2, Info } from 'lucide-react';
import { COPY, LANGUAGES } from '../data/copy';
import type { LanguageCode } from '../types/kroute';

interface HeaderProps {
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  onGoLanding: () => void;
  onOpenAppInfo: () => void;
  onOpenCountryModal: () => void;
}

export function Header({
  lang,
  onChangeLang,
  onGoLanding,
  onOpenAppInfo,
  onOpenCountryModal,
}: HeaderProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const currentLang = LANGUAGES.find((item) => item.id === lang) || LANGUAGES[0];
  const copy = COPY[lang];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <header className="shrink-0 z-40 px-3 pt-[max(10px,env(safe-area-inset-top))] pb-2 sm:px-5">
      <div className="top-header-inner ios-glass-dock mx-auto max-w-[1440px] rounded-full px-3 py-1.5 sm:px-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onGoLanding}
            className="glass-interactive group flex min-h-[42px] items-center gap-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-full px-1.5 py-1"
            aria-label={copy.appTitle}
          >
            <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-sm shadow-sky-500/25 transition-transform duration-200 group-hover:scale-105">
              <Compass className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={2.1} />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[14px] sm:text-[15px] font-bold tracking-tight text-slate-900">
                V.ROUTE
              </span>
              <span className="text-[10.5px] font-medium text-slate-600 hidden md:inline">
                {copy.overviewTitle}
              </span>
            </span>
          </button>

          <button
            type="button"
            data-testid="country-selector-trigger"
            onClick={onOpenCountryModal}
            aria-label={copy.countrySelectorTitle}
            className="glass-subsurface glass-interactive inline-flex min-h-[36px] items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] sm:text-xs font-bold text-[#1D4ED8] hover:text-blue-900"
          >
            <Globe2 className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate max-w-[84px] sm:max-w-none">{copy.countryKorea}</span>
            <ChevronDown className="h-3 w-3 shrink-0 opacity-75" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            id="app-info-trigger"
            data-action="open-app-info"
            aria-label={copy.appInfoButton}
            onClick={onOpenAppInfo}
            className="ios-glass-dock glass-interactive flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full text-slate-700 hover:text-sky-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <Info className="h-4 w-4" />
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              id="lang-trigger"
              aria-label={copy.language}
              aria-expanded={open}
              aria-haspopup="listbox"
              onClick={() => setOpen((prev) => !prev)}
              className="ios-glass-dock glass-interactive inline-flex min-h-[40px] sm:min-h-[44px] items-center gap-1.5 rounded-full px-3 sm:px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <Globe className="h-3.5 w-3.5 text-sky-600" />
              <span>{currentLang.label}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-slate-500 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  open ? 'rotate-180' : ''
                }`}
              />
            </button>

            <div
              role="listbox"
              aria-label={copy.language}
              aria-hidden={!open}
              inert={!open}
              className={`language-menu ios-glass-sheet is-floating-panel language-menu-panel absolute right-0 mt-2 w-44 rounded-2xl p-1.5 z-50 ${
                open ? 'is-open' : 'is-closed'
              }`}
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
                      setOpen(false);
                    }}
                    className={`glass-interactive flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] ${
                      isSelected
                        ? 'bg-[rgba(37,99,235,0.12)] text-[#1D4ED8] font-bold'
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
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
