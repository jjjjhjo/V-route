import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Compass, Globe2 } from 'lucide-react';
import { LANGUAGES } from '../data/copy';
import type { LanguageCode } from '../types/kroute';

interface LandingPortalProps {
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  onExploreKorea: () => void;
  onOpenGlobal: () => void;
}

const LANDING_COPY: Record<LanguageCode, { subtitle: string; explore: string; language: string }> = {
  ko: { subtitle: '글로벌 여행 동선 지도', explore: '대한민국 탐색하기', language: '언어 선택' },
  en: { subtitle: 'Global Travel Route Map', explore: 'Explore South Korea', language: 'Select language' },
  ja: { subtitle: 'グローバル旅行ルートマップ', explore: '韓国を探索する', language: '言語を選択' },
  es: { subtitle: 'Mapa global de rutas de viaje', explore: 'Explorar Corea del Sur', language: 'Elegir idioma' },
  zh: { subtitle: '全球旅行路线地图', explore: '探索韩国', language: '选择语言' },
  ru: { subtitle: 'Глобальная карта маршрутов путешествий', explore: 'Исследовать Южную Корею', language: 'Выбрать язык' },
};

export function LandingPortal({ lang, onChangeLang, onExploreKorea, onOpenGlobal }: LandingPortalProps) {
  const [languageOpen, setLanguageOpen] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const exitTimerRef = useRef<number | null>(null);
  const languageRef = useRef<HTMLDivElement | null>(null);
  const copy = LANDING_COPY[lang];
  const currentLanguage = LANGUAGES.find((item) => item.id === lang) ?? LANGUAGES[0];

  useEffect(() => {
    if (!languageOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (languageRef.current && !languageRef.current.contains(event.target as Node)) {
        setLanguageOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLanguageOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [languageOpen]);

  useEffect(() => () => {
    if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
  }, []);

  const handleExplore = () => {
    if (isExiting) return;
    setIsExiting(true);
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      onExploreKorea();
      return;
    }
    exitTimerRef.current = window.setTimeout(onExploreKorea, 380);
  };

  return (
    <main
      className={`landing-portal fixed inset-0 z-[70] flex min-h-[100dvh] w-full items-center justify-center overflow-hidden px-5 py-8 ${isExiting ? 'is-exiting' : ''}`}
      data-testid="landing-portal"
      aria-label="V.ROUTE landing"
    >
      <div aria-hidden="true" className="landing-mesh landing-mesh-sky" />
      <div aria-hidden="true" className="landing-mesh landing-mesh-indigo" />
      <div aria-hidden="true" className="landing-globe-wrap">
        <svg className="landing-globe-wireframe" viewBox="0 0 600 600" fill="none">
          <defs>
            <radialGradient id="landing-globe-fill" cx="35%" cy="28%" r="74%">
              <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.34" />
              <stop offset="0.64" stopColor="#BAE6FD" stopOpacity="0.10" />
              <stop offset="1" stopColor="#818CF8" stopOpacity="0.06" />
            </radialGradient>
          </defs>
          <circle cx="300" cy="300" r="238" fill="url(#landing-globe-fill)" stroke="white" strokeOpacity="0.62" strokeWidth="1.4" />
          <g stroke="#60A5FA" strokeOpacity="0.36" strokeWidth="1.05">
            <ellipse cx="300" cy="300" rx="238" ry="78" />
            <ellipse cx="300" cy="300" rx="238" ry="154" />
            <ellipse cx="300" cy="300" rx="238" ry="210" />
            <ellipse cx="300" cy="300" rx="88" ry="238" />
            <ellipse cx="300" cy="300" rx="164" ry="238" />
            <ellipse cx="300" cy="300" rx="210" ry="238" />
          </g>
          <g stroke="white" strokeOpacity="0.54" strokeWidth="1.1">
            <path d="M62 300H538M300 62V538" />
            <path d="M132 132C222 222 378 378 468 468M468 132C378 222 222 378 132 468" strokeOpacity="0.24" />
          </g>
        </svg>
      </div>

      <div className="landing-language-wrap absolute right-4 top-[max(16px,env(safe-area-inset-top))] z-20 sm:right-8 sm:top-8" ref={languageRef}>
        <button
          type="button"
          aria-label={copy.language}
          aria-haspopup="listbox"
          aria-expanded={languageOpen}
          onClick={() => setLanguageOpen((open) => !open)}
          className="ios-glass-dock glass-interactive inline-flex min-h-11 items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-800"
        >
          <Globe2 className="h-4 w-4 text-sky-700" />
          <span>{currentLanguage.label}</span>
          <ChevronDown className={`h-3.5 w-3.5 text-slate-500 transition-transform ${languageOpen ? 'rotate-180' : ''}`} />
        </button>
        <div
          role="listbox"
          aria-label={copy.language}
          aria-hidden={!languageOpen}
          inert={!languageOpen}
          className={`language-menu ios-glass-sheet is-floating-panel language-menu-panel absolute right-0 mt-2 w-44 rounded-2xl p-1.5 ${languageOpen ? 'is-open' : 'is-closed'}`}
        >
          {LANGUAGES.map((item) => {
            const selected = item.id === lang;
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChangeLang(item.id);
                  setLanguageOpen(false);
                }}
                className={`glass-interactive flex min-h-11 w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] ${selected ? 'bg-sky-600/10 font-bold text-blue-800' : 'font-semibold text-slate-800 hover:bg-slate-900/5'}`}
              >
                <span>{item.label}</span>
                {selected && <Check className="h-3.5 w-3.5" />}
              </button>
            );
          })}
        </div>
      </div>

      <section className="landing-glass-card ios-glass-dock glass-interactive relative z-10 mx-auto flex w-full max-w-[420px] flex-col items-center rounded-[32px] px-7 py-9 text-center sm:px-10 sm:py-11">
        <div className="landing-brand-icon mb-5 flex h-[68px] w-[68px] items-center justify-center rounded-[21px] bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 text-white shadow-[0_12px_28px_rgba(37,99,235,0.28)]">
          <Compass className="h-9 w-9" strokeWidth={1.9} />
        </div>
        <h1 className="text-[32px] font-bold tracking-[-0.055em] text-slate-950 sm:text-[36px]">V.ROUTE</h1>
        <p className="mt-2 text-sm font-medium tracking-[-0.01em] text-slate-700 sm:text-[15px]">{copy.subtitle}</p>

        <button
          type="button"
          onClick={handleExplore}
          disabled={isExiting}
          className="landing-primary-button glass-interactive mt-9 inline-flex min-h-[54px] w-full items-center justify-center rounded-full px-6 py-3 text-[14px] font-bold text-white shadow-[0_12px_28px_rgba(37,99,235,0.24)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_rgba(37,99,235,0.30)] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 disabled:cursor-wait"
        >
          {copy.explore}
        </button>

        <button
          type="button"
          onClick={onOpenGlobal}
          className="ios-glass-dock glass-interactive mt-3 inline-flex min-h-10 items-center justify-center rounded-full px-5 py-2 text-xs font-semibold text-slate-700 transition hover:text-blue-800"
        >
          Global Coming Soon
        </button>
      </section>
    </main>
  );
}
