import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bot,
  Calendar,
  CalendarPlus,
  ChevronDown,
  Copy,
  ExternalLink,
  Link2,
  Loader2,
  MapPinned,
  Navigation,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { COPY, formatCopy, formatDayLabel } from '../data/copy';
import {
  PLACES,
  PROVINCES,
  getHubLabel,
  getPlace,
  getPlaceCategory,
  getPlaceName,
  getProvince,
  getProvinceLabel,
} from '../data/masterData';
import {
  generateSmartOfflineItinerary,
  validateAiItineraryDays,
} from '../utils/aiPlanner';
import { buildExternalMapUrl, searchPlaces } from '../utils/mapGeometry';
import { MAX_ROUTE_DAYS } from '../utils/storage';
import {
  calculateDaySegments,
  calculateTotalTravel,
  formatTravelDuration,
} from '../utils/travelTime';
import type { LanguageCode, RouteDay } from '../types/kroute';

interface RoutePlannerProps {
  lang: LanguageCode;
  days: RouteDay[];
  activeDayIdx: number;
  canUndoOptimize: boolean;
  onSelectDay: (idx: number) => void;
  onAddDay: (count?: number) => void;
  onDeleteDay: (idx: number) => void;
  onAddPlaceToDay: (placeId: string, dayIdx: number) => void;
  onRemoveStop: (dayIdx: number, stopIdx: number) => void;
  onMoveStop: (dayIdx: number, stopIdx: number, direction: -1 | 1) => void;
  onOptimizeDay: (dayIdx: number) => void;
  onUndoOptimize: (dayIdx: number) => void;
  onUpdateStopNote: (dayIdx: number, stopIdx: number, note: string) => void;
  onOpenDetail: (placeId: string) => void;
  onGoExplore: () => void;
  onOpenCalendarModal: () => void;
  onCopyShareCode: () => void;
  onCopyShareLink: () => void;
  onApplyAiItinerary: (aiDays: RouteDay[], summary: string, source: 'gemini' | 'fallback') => void;
}

const AI_PRESETS: Record<LanguageCode, string[]> = {
  ko: ['성수 카페 + 경복궁 2일', '부산 오션뷰 2일', '제주 핫플 카페 3일'],
  en: ['Seongsu cafes & palace 2d', 'Busan ocean view 2d', 'Jeju cafe tour 3d'],
  ja: ['聖水カフェ＋景福宮 2日', '釜山オーシャンビュー 2日', '済州カフェ巡り 3日'],
  es: ['Seúl cafés y palacio 2d', 'Busan costa 2d', 'Jeju cafés 3d'],
  zh: ['圣水咖啡 + 景福宫 2天', '釜山海景 2天', '济州咖啡 3天'],
  ru: ['Сеул кафе и дворец 2д', 'Пусан океан 2д', 'Чеджу кафе 3д'],
};

interface StopMemoInputProps {
  value: string;
  placeholder: string;
  onCommit: (nextValue: string) => void;
}

function StopMemoInput({ value, placeholder, onCommit }: StopMemoInputProps) {
  const [draft, setDraft] = useState(value);
  const timerRef = useRef<number | null>(null);
  const lastCommittedRef = useRef(value);

  useEffect(() => {
    setDraft(value);
    lastCommittedRef.current = value;
  }, [value]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const flushCommit = (nextVal: string) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (nextVal !== lastCommittedRef.current) {
      lastCommittedRef.current = nextVal;
      onCommit(nextVal);
    }
  };

  return (
    <input
      type="text"
      value={draft}
      placeholder={placeholder}
      aria-label={placeholder}
      onChange={(event) => {
        const nextVal = event.target.value;
        setDraft(nextVal);
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
          flushCommit(nextVal);
        }, 250);
      }}
      onBlur={(event) => flushCommit(event.target.value)}
      className="glass-subsurface-subtle w-full rounded-xl px-3 py-2 text-xs sm:text-[13px] text-slate-900 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 transition-all"
    />
  );
}

export function RoutePlanner({
  lang,
  days,
  activeDayIdx,
  canUndoOptimize,
  onSelectDay,
  onAddDay,
  onDeleteDay,
  onAddPlaceToDay,
  onRemoveStop,
  onMoveStop,
  onOptimizeDay,
  onUndoOptimize,
  onUpdateStopNote,
  onOpenDetail,
  onGoExplore,
  onOpenCalendarModal,
  onCopyShareCode,
  onCopyShareLink,
  onApplyAiItinerary,
}: RoutePlannerProps) {
  const copy = COPY[lang];
  const [searchQuery, setSearchQuery] = useState('');
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkDaysCount, setBulkDaysCount] = useState(2);
  const [exitingStopKeys, setExitingStopKeys] = useState<Record<string, boolean>>({});
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiDaysCount, setAiDaysCount] = useState(2);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiLastResult, setAiLastResult] = useState<{
    source: 'gemini' | 'fallback';
    summary: string;
  } | null>(null);

  const dayStripRef = useRef<HTMLDivElement | null>(null);
  const hasMountedDayScrollRef = useRef(false);
  const dayTabRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const stopCardRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const prevStopTopsRef = useRef<Map<string, number>>(new Map());
  const prevDayIdRef = useRef<string>('');

  const activeDay = days[activeDayIdx] || days[0];
  const totalStops = useMemo(
    () => days.reduce((sum, day) => sum + day.stops.length, 0),
    [days]
  );
  const activeDayLabel = formatDayLabel(lang, activeDayIdx + 1);
  const addedPlaceIds = useMemo(
    () => new Set(activeDay?.stops.map((stop) => stop.placeId) || []),
    [activeDay]
  );

  const searchResults = useMemo(
    () => searchPlaces(searchQuery, PLACES, getProvince, getHubLabel, lang),
    [searchQuery, lang]
  );

  const daySegments = useMemo(
    () => calculateDaySegments(activeDay?.stops || [], getPlace),
    [activeDay?.stops]
  );

  const totalTravel = useMemo(() => calculateTotalTravel(daySegments), [daySegments]);

  // Smoothly center the selected day pill inside its own strip without scrolling outer containers
  useEffect(() => {
    const strip = dayStripRef.current;
    const activePill = dayTabRefs.current.get(activeDayIdx);
    if (!strip || !activePill) return;
    if (!hasMountedDayScrollRef.current) {
      hasMountedDayScrollRef.current = true;
      if (activeDayIdx === 0) return;
    }
    const targetLeft =
      activePill.offsetLeft - strip.clientWidth / 2 + activePill.offsetWidth / 2;
    strip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [activeDayIdx, days.length]);

  // Capture vertical card positions before reordering / removal for smooth FLIP motion
  const snapshotStopPositions = () => {
    const tops = new Map<string, number>();
    for (const [key, el] of stopCardRefs.current.entries()) {
      tops.set(key, el.getBoundingClientRect().top);
    }
    prevStopTopsRef.current = tops;
  };

  useLayoutEffect(() => {
    const currentDayId = activeDay?.id || '';
    const prevTops = prevStopTopsRef.current;

    if (prevDayIdRef.current !== currentDayId) {
      prevDayIdRef.current = currentDayId;
      prevStopTopsRef.current = new Map();
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (!reducedMotion && prevTops.size > 0) {
      const animatedEls: HTMLDivElement[] = [];
      for (const [key, el] of stopCardRefs.current.entries()) {
        const oldTop = prevTops.get(key);
        if (oldTop === undefined) continue;
        const newTop = el.getBoundingClientRect().top;
        const deltaY = oldTop - newTop;
        if (Math.abs(deltaY) < 1) continue;

        el.style.transition = 'none';
        el.style.transform = `translate3d(0, ${deltaY}px, 0)`;
        animatedEls.push(el);
      }

      if (animatedEls.length > 0) {
        // Force synchronous style/layout flush before springing cards to their final slot
        void animatedEls[0].offsetHeight;
        requestAnimationFrame(() => {
          for (const el of animatedEls) {
            el.style.transition = 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1)';
            el.style.transform = 'translate3d(0, 0, 0)';
          }
        });
      }
    }

    prevStopTopsRef.current = new Map();
  }, [activeDay?.id, activeDay?.stops]);

  const handleAnimatedMoveStop = (stopIdx: number, direction: -1 | 1) => {
    snapshotStopPositions();
    onMoveStop(activeDayIdx, stopIdx, direction);
  };

  const handleAnimatedOptimize = () => {
    snapshotStopPositions();
    onOptimizeDay(activeDayIdx);
  };

  const handleAnimatedUndoOptimize = () => {
    snapshotStopPositions();
    onUndoOptimize(activeDayIdx);
  };

  const handleAnimatedRemoveStop = (placeId: string, stopIdx: number) => {
    const key = `${activeDay.id}-${placeId}`;
    if (exitingStopKeys[key]) return;
    setExitingStopKeys((prev) => ({ ...prev, [key]: true }));
    window.setTimeout(() => {
      snapshotStopPositions();
      onRemoveStop(activeDayIdx, stopIdx);
      setExitingStopKeys((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }, 210);
  };

  const isSearchActive = searchQuery.trim().length > 0;

  const handleGenerateAiPlan = async (overridePrompt?: string) => {
    const promptToUse = (overridePrompt ?? aiPrompt).trim() || AI_PRESETS[lang][0];
    if (aiLoading) return;
    setAiLoading(true);

    try {
      const response = await fetch('/api/ai-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptToUse.slice(0, 240),
          daysCount: aiDaysCount,
          lang,
        }),
      });

      if (response.ok) {
        const data = (await response.json()) as {
          source?: 'gemini';
          summary?: string;
          days?: { title?: string; placeIds?: unknown }[];
        };
        if (Array.isArray(data.days) && data.days.length > 0) {
          const validDays = validateAiItineraryDays(
            data.days,
            aiDaysCount,
            getPlace,
            PLACES
          );
          if (validDays.length > 0) {
            const summary = (data.summary || '').trim() || promptToUse;
            setAiLastResult({ source: 'gemini', summary });
            onApplyAiItinerary(validDays, summary, 'gemini');
            return;
          }
        }
      }
    } catch {
      // Network/serverless fallback handled cleanly below
    } finally {
      setAiLoading(false);
    }

    const fallback = generateSmartOfflineItinerary(
      promptToUse,
      aiDaysCount,
      PLACES,
      PROVINCES,
      getPlace,
      lang
    );
    setAiLastResult({ source: 'fallback', summary: fallback.summary });
    onApplyAiItinerary(fallback.days, fallback.summary, 'fallback');
  };

  return (
    <section className="space-y-5">
      {/* Free Serverless AI Route Planner Card */}
      <div
        data-testid="ai-planner-card"
        className="planner-box ios-glass-card rounded-3xl p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-sm">
              <Bot className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  {copy.aiPlannerTitle}
                </h2>
                <span className="rounded-full bg-sky-500/14 border border-sky-400/35 px-2 py-0.5 text-[10px] font-bold text-sky-800">
                  {copy.aiPlannerBadge}
                </span>
              </div>
            </div>
          </div>

          {aiLastResult && (
            <span
              data-testid="ai-planner-source-badge"
              className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                aiLastResult.source === 'gemini'
                  ? 'bg-indigo-500/14 text-indigo-800 border border-indigo-300/60'
                  : 'bg-sky-500/12 text-sky-800 border border-sky-300/60'
              }`}
            >
              {aiLastResult.source === 'gemini'
                ? copy.aiPlannerGeminiBadge
                : copy.aiPlannerFallbackBadge}
            </span>
          )}
        </div>

        {/* Preset Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {AI_PRESETS[lang].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setAiPrompt(preset);
                void handleGenerateAiPlan(preset);
              }}
              className="glass-subsurface glass-interactive rounded-full px-3 py-1 text-[11px] font-semibold text-slate-800 hover:text-sky-800"
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="text"
            data-testid="ai-planner-input"
            aria-label={copy.aiPlannerTitle}
            maxLength={240}
            value={aiPrompt}
            onChange={(event) => setAiPrompt(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                void handleGenerateAiPlan();
              }
            }}
            placeholder={copy.aiPlannerPlaceholder}
            className="glass-subsurface flex-1 min-w-0 rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] font-medium text-slate-900 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
          />

          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label={copy.aiPlannerDaysLabel}
              data-testid="ai-planner-days-select"
              value={aiDaysCount}
              onChange={(event) => setAiDaysCount(Number(event.target.value) || 2)}
              className="glass-subsurface min-h-[42px] rounded-2xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {formatDayLabel(lang, n)} ({n})
                </option>
              ))}
            </select>

            <button
              type="button"
              data-action="generate-ai-plan"
              disabled={aiLoading}
              onClick={() => void handleGenerateAiPlan()}
              className="lg-cta-sky glass-interactive min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-bold disabled:opacity-60"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{copy.aiPlannerGenerating}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{copy.aiPlannerGenerate}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {aiLastResult?.summary && (
          <p
            data-testid="ai-planner-summary"
            className="glass-subsurface-subtle rounded-xl px-3 py-2 text-xs font-medium text-slate-700"
          >
            {aiLastResult.summary}
          </p>
        )}
      </div>

      <div className="planner-box ios-glass-card rounded-3xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/65">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              {copy.step2}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-700 tabular-nums">
              {activeDayLabel}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-action="copy-share-link"
              onClick={onCopyShareLink}
              className="glass-subsurface glass-interactive min-h-[42px] inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-sky-800"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>{copy.copyShareLink}</span>
            </button>
            <button
              type="button"
              data-action="copy-route-code"
              onClick={onCopyShareCode}
              className="glass-subsurface glass-interactive min-h-[42px] inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-sky-800"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{copy.copyShareCode}</span>
            </button>
            <button
              type="button"
              data-action="open-calendar-export"
              disabled={totalStops === 0}
              onClick={onOpenCalendarModal}
              className="glass-subsurface glass-interactive min-h-[42px] inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-sky-800 disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>{copy.addToCalendar}</span>
            </button>
            <button
              type="button"
              data-action="add-day"
              disabled={days.length >= MAX_ROUTE_DAYS}
              onClick={() => onAddDay(1)}
              className="lg-cta-sky glass-interactive min-h-[42px] inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{copy.addDay.replace(/^\+\s*/, '')}</span>
            </button>
          </div>
        </div>

        {/* Day Selector Strip */}
        <div
          ref={dayStripRef}
          className="relative mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {days.map((day, idx) => {
            const isSelected = idx === activeDayIdx;
            const label = formatDayLabel(lang, idx + 1);
            return (
              <div
                key={day.id}
                ref={(el) => {
                  if (el) {
                    dayTabRefs.current.set(idx, el);
                  } else {
                    dayTabRefs.current.delete(idx);
                  }
                }}
                className={`glass-interactive inline-flex items-center rounded-full shrink-0 ${
                  isSelected
                    ? 'lg-refraction lg-chip-active font-bold'
                    : 'day-pill lg-card text-slate-800'
                }`}
              >
                <button
                  type="button"
                  data-day-tab={idx}
                  onClick={() => onSelectDay(idx)}
                  className="min-h-[44px] px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 focus:outline-none"
                >
                  <span>{label}</span>
                  <span
                    className={`tabular-nums rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold ${
                      isSelected
                        ? 'bg-sky-600/18 text-sky-900'
                        : 'bg-slate-900/8 text-slate-700'
                    }`}
                  >
                    {day.stops.length}
                  </span>
                </button>
                {days.length > 1 && (
                  <button
                    type="button"
                    data-delete-day={idx}
                    aria-label={formatCopy(lang, 'deleteDayLabel', { day: label })}
                    onClick={() => onDeleteDay(idx)}
                    className={`mr-1 flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                      isSelected
                        ? 'text-sky-800/80 hover:bg-sky-500/18 hover:text-sky-950'
                        : 'text-slate-500 hover:bg-rose-500/14 hover:text-rose-600'
                    }`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Smooth Bulk Add Days Disclosure (subsurface inside card) */}
        <div className="mt-3 glass-subsurface rounded-2xl px-3.5 py-2.5 text-xs text-slate-700">
          <button
            type="button"
            aria-expanded={bulkOpen}
            aria-controls="bulk-days-panel"
            onClick={() => setBulkOpen((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 font-semibold text-slate-800 select-none text-left focus:outline-none"
          >
            <span className="inline-flex items-center gap-1.5">
              <CalendarPlus className="h-3.5 w-3.5 text-sky-600" />
              <span>{copy.addDaysMore}</span>
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-slate-500 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                bulkOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <div
            id="bulk-days-panel"
            aria-hidden={!bulkOpen}
            inert={!bulkOpen}
            className={`smooth-disclosure ${bulkOpen ? 'is-open' : ''}`}
          >
            <div className="smooth-disclosure-inner">
              <div className="pt-2.5 flex flex-wrap items-center gap-2">
                <label htmlFor="bulk-days-input" className="text-xs font-medium text-slate-700">
                  {copy.addDaysLabel}
                </label>
                <input
                  id="bulk-days-input"
                  type="number"
                  min={1}
                  max={14}
                  value={bulkDaysCount}
                  onChange={(event) =>
                    setBulkDaysCount(Math.max(1, Math.min(14, Number(event.target.value) || 1)))
                  }
                  className="glass-subsurface-subtle w-16 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-900 tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => onAddDay(bulkDaysCount)}
                  className="glass-subsurface-subtle glass-interactive rounded-full px-3 py-1 text-xs font-semibold text-sky-700"
                >
                  +{bulkDaysCount} {copy.addDaysButton}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Search Bar + Smooth Height Results Panel */}
        <div className="mt-4">
          <label htmlFor="route-search-input" className="sr-only">
            {copy.routeSearchTitle}
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              id="route-search-input"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={copy.routeSearchPlaceholder}
              className="glass-subsurface w-full rounded-2xl pl-10 pr-4 py-2.5 text-[13px] text-slate-900 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 transition-all"
            />
          </div>

          <div
            aria-hidden={!isSearchActive}
            inert={!isSearchActive}
            className={`smooth-disclosure ${isSearchActive ? 'is-open' : ''}`}
          >
            <div className="smooth-disclosure-inner">
              <div className="mt-2 rounded-2xl glass-subsurface p-2.5 space-y-1.5">
                {searchResults.length === 0 ? (
                  <p className="py-3 text-center text-xs font-medium text-slate-600">
                    {copy.searchNoResults}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {searchResults.map((place) => {
                      const isAdded = addedPlaceIds.has(place.id);
                      const province = getProvince(place.city);
                      return (
                        <div
                          key={place.id}
                          className="glass-subsurface-subtle flex items-center justify-between gap-2 rounded-xl px-3 py-2"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-slate-900">
                              {getPlaceName(place, lang)}
                            </div>
                            <div className="truncate text-[11px] text-slate-600">
                              {getProvinceLabel(province, lang)} ·{' '}
                              {lang === 'ko' ? place.cityKo : place.cityEn}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onAddPlaceToDay(place.id, activeDayIdx)}
                            className={`glass-interactive shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                              isAdded ? 'lg-pill-added' : 'lg-cta-sky'
                            }`}
                          >
                            {isAdded ? copy.added : copy.add}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Route Travel Summary & Optimization Controls */}
        {activeDay && activeDay.stops.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            {daySegments.some(Boolean) ? (
              <div
                data-testid="route-summary-pill"
                className="lg-card inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 tabular-nums"
              >
                <Navigation className="h-3.5 w-3.5 text-sky-600" />
                <span>
                  {formatCopy(lang, 'routeSummaryTotal', {
                    duration: formatTravelDuration(totalTravel.totalMinutes, copy),
                    km: totalTravel.totalDistanceKm,
                  })}
                </span>
              </div>
            ) : (
              <div />
            )}

            <div className="flex flex-wrap items-center gap-2">
              {canUndoOptimize && (
                <button
                  type="button"
                  data-action="undo-optimize"
                  onClick={handleAnimatedUndoOptimize}
                  className="lg-card glass-interactive min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-950"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{copy.undoOptimize}</span>
                </button>
              )}

              <button
                type="button"
                data-action="optimize-route"
                disabled={activeDay.stops.length < 3}
                onClick={handleAnimatedOptimize}
                className="lg-card glass-interactive min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-sky-700 disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{copy.optimizeRoute}</span>
              </button>
            </div>
          </div>
        )}

        {/* Active Day Timeline */}
        <div className="mt-4">
          {!activeDay || activeDay.stops.length === 0 ? (
            <div className="planner-box lg-card rounded-2xl border-dashed border-sky-300/60 p-8 text-center">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/14 text-sky-600">
                <MapPinned className="h-5 w-5" />
              </div>
              <p className="text-sm font-bold text-slate-900">{copy.routeEmpty}</p>
              <p className="mt-1 text-xs text-slate-600 max-w-md mx-auto">{copy.routeEmptyHelp}</p>
              <button
                type="button"
                onClick={onGoExplore}
                className="lg-cta-sky glass-interactive mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
              >
                <span>{copy.goExplore}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {activeDay.stops.map((stop, stopIdx) => {
                const place = getPlace(stop.placeId);
                if (!place) return null;
                const province = getProvince(place.city);
                const cardKey = `${activeDay.id}-${stop.placeId}`;
                const isExiting = Boolean(exitingStopKeys[cardKey]);
                const segment = daySegments[stopIdx] ?? null;

                return (
                  <div key={cardKey} className="space-y-2">
                    <div
                      ref={(el) => {
                        if (el) {
                          stopCardRefs.current.set(cardKey, el);
                        } else {
                          stopCardRefs.current.delete(cardKey);
                        }
                      }}
                      data-route-stop={stop.placeId}
                      className={`glass-subsurface stage-enter rounded-2xl p-4 ${
                        isExiting ? 'stop-card-exiting' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="lg-cta-sky flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white tabular-nums">
                            {stopIdx + 1}
                          </span>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onOpenDetail(place.id)}
                              className="text-left text-[15px] font-bold text-slate-900 hover:text-sky-700 transition-colors"
                            >
                              {getPlaceName(place, lang)}
                            </button>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-600">
                              <span className="font-semibold text-sky-700">
                                {getProvinceLabel(province, lang)}
                                <span aria-hidden="true" className="ml-1.5 font-normal text-slate-400">
                                  ·
                                </span>
                              </span>
                              <span>
                                {lang === 'ko' ? place.cityKo : place.cityEn}
                                <span aria-hidden="true" className="ml-1.5 text-slate-400">
                                  ·
                                </span>
                              </span>
                              <span className="font-medium text-slate-700">
                                {getPlaceCategory(place, lang)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            aria-label={copy.moveUp}
                            disabled={stopIdx === 0 || isExiting}
                            onClick={() => handleAnimatedMoveStop(stopIdx, -1)}
                            className="glass-subsurface-subtle glass-interactive flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:text-sky-700 disabled:opacity-35"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            aria-label={copy.moveDown}
                            disabled={stopIdx === activeDay.stops.length - 1 || isExiting}
                            onClick={() => handleAnimatedMoveStop(stopIdx, 1)}
                            className="glass-subsurface-subtle glass-interactive flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:text-sky-700 disabled:opacity-35"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            data-remove-stop={stop.placeId}
                            aria-label={copy.remove}
                            disabled={isExiting}
                            onClick={() => handleAnimatedRemoveStop(stop.placeId, stopIdx)}
                            className="glass-subsurface-subtle glass-interactive flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-rose-500/14 hover:border-rose-300 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 pl-10 space-y-2.5">
                        <StopMemoInput
                          value={stop.note}
                          placeholder={copy.note}
                          onCommit={(nextVal) => onUpdateStopNote(activeDayIdx, stopIdx, nextVal)}
                        />

                        <div className="flex flex-wrap items-center gap-1.5">
                          <a
                            href={buildExternalMapUrl('naver', place, lang)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="glass-subsurface-subtle glass-interactive min-h-[38px] inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold text-emerald-700 hover:border-emerald-300"
                          >
                            <span>{copy.naver}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                          <a
                            href={buildExternalMapUrl('kakao', place, lang)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="glass-subsurface-subtle glass-interactive min-h-[38px] inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold text-amber-700 hover:border-amber-300"
                          >
                            <span>{copy.kakao}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                          <a
                            href={buildExternalMapUrl('google', place, lang)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="glass-subsurface-subtle glass-interactive min-h-[38px] inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold text-sky-700 hover:border-sky-300"
                          >
                            <span>{copy.google}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    </div>

                    {segment && stopIdx < activeDay.stops.length - 1 && (
                      <div className="flex flex-col items-center py-0.5" data-testid="route-segment-pill">
                        <div className="h-2 w-px bg-sky-400/45" />
                        <div className="glass-subsurface inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-slate-700 tabular-nums">
                          <ArrowDown className="h-3 w-3 text-sky-600" />
                          <span>
                            {formatCopy(lang, 'travelEstimate', {
                              duration: formatTravelDuration(segment.durationMinutes, copy),
                              km: segment.distanceKm,
                            })}
                          </span>
                        </div>
                        <div className="h-2 w-px bg-sky-400/45" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
