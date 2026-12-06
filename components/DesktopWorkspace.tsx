import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  Bot,
  CalendarRange,
  Check,
  Clock,
  Coffee,
  Compass,
  Copy,
  ExternalLink,
  Link2,
  Loader2,
  MapPin,
  Navigation,
  Plus,
  RotateCcw,
  Route,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { COPY, formatCopy, formatDayLabel } from '../data/copy';
import {
  HONG_KONG_GUIDE_BY_LANG,
  JAPAN_GUIDE_BY_LANG,
  MACAU_GUIDE_BY_LANG,
  RUSSIA_GUIDE_BY_LANG,
  SINGAPORE_GUIDE_BY_LANG,
  TAIWAN_GUIDE_BY_LANG,
  THAILAND_GUIDE_BY_LANG,
  VIETNAM_GUIDE_BY_LANG,
  PHILIPPINES_GUIDE_BY_LANG,
} from '../data/countryGuides';
import { ensureAllCountriesLoaded, useCountryCacheVersion } from '../data/countryRegistry';
import { CURATED_ROUTES } from '../data/curatedRoutes';
import {
  ALL_PLACES,
  ALL_PROVINCES,
  getCountryCodeForProvince,
  getPlace,
  getPlaceCategory,
  getPlaceHighlight,
  getPlaceName,
  getPlaceSecondaryName,
  getProvinceLabel,
  inferCountryCodeFromId,
} from '../data/masterData';
import type {
  CountryCode,
  CuratedRoute,
  CuratedRouteDaySpec,
  LanguageCode,
  PlaceItem,
  ProvinceItem,
  RouteDay,
  TravelGuideItem,
} from '../types/kroute';
import {
  generateSmartOfflineItinerary,
  isCafePlace,
  validateAiItineraryDays,
} from '../utils/aiPlanner';
import {
  computeCourseComparison,
  computeItineraryKpis,
  getDesktopPlaceCategoryKind,
  KOREA_GUIDE_BY_LANG,
  type DesktopPlaceFilter,
} from '../utils/desktopWorkspace';
import { buildExternalMapUrl } from '../utils/mapGeometry';
import { IOS_SPRING, IOS_TAP_SCALE } from '../utils/motionConfig';
import { MAX_ROUTE_DAYS } from '../utils/storage';
import { calculateDaySegments, formatTravelDuration } from '../utils/travelTime';
import { CalendarExportPopover } from './CalendarExportPopover';
import { DesktopIconRail, type DesktopInspectorMode } from './DesktopIconRail';
import { DesktopPlaceInspector } from './DesktopPlaceInspector';
import { LiquidSegmentedControl } from './LiquidSegmentedControl';

interface DesktopWorkspaceProps {
  lang: LanguageCode;
  activeCountry: CountryCode;
  activeProvinces: ProvinceItem[];
  currentProvince: ProvinceItem;
  provincePlaces: PlaceItem[];
  activeDistrict: string;
  selectedPlaceId: string;
  days: RouteDay[];
  activeDayIdx: number;
  canUndoOptimize: boolean;
  tripStartDate: string;
  onSelectProvince: (cityId: string) => void;
  onSelectDistrict: (districtId: string) => void;
  onSelectPlace: (placeId: string) => void;
  onSelectDay: (idx: number) => void;
  onAddDay: (count?: number) => void;
  onDeleteDay: (idx: number) => void;
  onAddPlaceToDay: (placeId: string, dayIdx: number) => void;
  onRemoveStop: (dayIdx: number, stopIdx: number) => void;
  onMoveStop: (dayIdx: number, stopIdx: number, direction: -1 | 1) => void;
  onOptimizeDay: (dayIdx: number) => void;
  onUndoOptimize: (dayIdx: number) => void;
  onUpdateStopNote: (dayIdx: number, stopIdx: number, note: string) => void;
  onChangeTripStartDate: (nextDate: string) => void;
  onCalendarExportSuccess: (count: number) => void;
  onCopyShareCode: () => void;
  onCopyShareLink: () => void;
  onApplyAiItinerary: (aiDays: RouteDay[], summary: string, source: 'ai' | 'fallback') => void;
  onApplyRouteDays: (
    daySpecs: CuratedRouteDaySpec[],
    mode: 'replace' | 'append',
    toastMessage: string
  ) => void;
  onOpenGlobe: () => void;
  onOpenSettings: () => void;
  onCopyAddressToast: () => void;
  deepLinkedPlaceId?: string | null;
  onConsumeDeepLinkedPlace?: () => void;
  activeTab?: 'explore' | 'route' | 'share';
  onSelectTab?: (tab: 'explore' | 'route' | 'share') => void;
}

function getCuratedRouteCountry(route: CuratedRoute): CountryCode {
  if (route.countryCode) return route.countryCode;
  const firstId = route.days[0]?.placeIds[0];
  if (firstId) return inferCountryCodeFromId(firstId);
  return getCountryCodeForProvince(route.regionKey);
}

const COLUMN_TRANSITION = {
  duration: 0.24,
  ease: [0.22, 1, 0.36, 1] as const,
};

function DesktopStopNoteInput({
  value,
  placeholder,
  onCommit,
}: {
  value: string;
  placeholder: string;
  onCommit: (next: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const timerRef = useRef<number | null>(null);
  const committedRef = useRef(value);

  useEffect(() => {
    setDraft(value);
    committedRef.current = value;
  }, [value]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const commit = (val: string) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (val !== committedRef.current) {
      committedRef.current = val;
      onCommit(val);
    }
  };

  return (
    <input
      type="text"
      value={draft}
      placeholder={placeholder}
      aria-label={placeholder}
      onChange={(e) => {
        const nextVal = e.target.value;
        setDraft(nextVal);
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => commit(nextVal), 250);
      }}
      onBlur={(e) => commit(e.target.value)}
      className="mt-1.5 w-full rounded-[10px] border border-slate-200/80 bg-white/75 px-2.5 py-1.5 text-[11.5px] text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
    />
  );
}

export function DesktopWorkspace({
  lang,
  activeCountry,
  activeProvinces,
  currentProvince,
  provincePlaces,
  activeDistrict,
  selectedPlaceId,
  days,
  activeDayIdx,
  canUndoOptimize,
  tripStartDate,
  onSelectProvince,
  onSelectDistrict,
  onSelectPlace,
  onSelectDay,
  onAddDay,
  onDeleteDay,
  onAddPlaceToDay,
  onRemoveStop,
  onMoveStop,
  onOptimizeDay,
  onUndoOptimize,
  onUpdateStopNote,
  onChangeTripStartDate,
  onCalendarExportSuccess,
  onCopyShareCode,
  onCopyShareLink,
  onApplyAiItinerary,
  onApplyRouteDays,
  onOpenGlobe,
  onOpenSettings,
  onCopyAddressToast,
  deepLinkedPlaceId = null,
  onConsumeDeepLinkedPlace,
  activeTab = 'explore',
  onSelectTab,
}: DesktopWorkspaceProps) {
  const copy = COPY[lang];
  const countryCacheVersion = useCountryCacheVersion();

  const [rightPanel, setRightPanel] = useState<DesktopInspectorMode>('route');
  const [categoryFilter, setCategoryFilter] = useState<DesktopPlaceFilter>('ALL');
  const [hoveredPlaceId, setHoveredPlaceId] = useState<string | null>(null);
  const [popoverPlaceId, setPopoverPlaceId] = useState<string | null>(null);
  const [inspectorPlaceId, setInspectorPlaceId] = useState<string | null>(null);
  const [previewCourseId, setPreviewCourseId] = useState<string | null>(null);

  const [aiPrompt, setAiPrompt] = useState('');
  const [aiDaysCount, setAiDaysCount] = useState(2);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    void ensureAllCountriesLoaded();
  }, []);

  useEffect(() => {
    if (!deepLinkedPlaceId) return;
    setInspectorPlaceId(deepLinkedPlaceId);
    setPopoverPlaceId(deepLinkedPlaceId);
    setRightPanel('inspector');
    onConsumeDeepLinkedPlace?.();
  }, [deepLinkedPlaceId, onConsumeDeepLinkedPlace]);

  // Reset course preview and category filter on country switch
  useEffect(() => {
    setPreviewCourseId(null);
    setPopoverPlaceId(null);
    setHoveredPlaceId(null);
    setCategoryFilter('ALL');
  }, [activeCountry]);

  useEffect(() => {
    setHoveredPlaceId(null);
    setPopoverPlaceId(null);
  }, [currentProvince.id]);

  // District choices in current province
  const districtFilters = useMemo(() => {
    const seen = new Set<string>();
    const list: { key: string; label: string }[] = [];
    for (const place of provincePlaces) {
      if (seen.has(place.cityKo)) continue;
      seen.add(place.cityKo);
      list.push({
        key: place.cityKo,
        label: lang === 'ko' ? place.cityKo : place.cityEn,
      });
    }
    return list;
  }, [provincePlaces, lang]);

  // Filtered feed places (District + 4-way category)
  const filteredFeedPlaces = useMemo(() => {
    return provincePlaces.filter((place) => {
      const districtOk =
        activeDistrict === 'ALL' ||
        place.cityKo === activeDistrict ||
        place.district === activeDistrict;
      if (!districtOk) return false;
      if (categoryFilter === 'ALL') return true;
      return getDesktopPlaceCategoryKind(place) === categoryFilter;
    });
  }, [provincePlaces, activeDistrict, categoryFilter]);

  // Auto-select first place if none selected or selected is not in filtered list
  useEffect(() => {
    if (filteredFeedPlaces.length > 0) {
      const isSelectedInFeed = filteredFeedPlaces.some(
        (p) => p.id === (inspectorPlaceId || selectedPlaceId)
      );
      if (!isSelectedInFeed) {
        onSelectPlace(filteredFeedPlaces[0].id);
        setInspectorPlaceId(filteredFeedPlaces[0].id);
      }
    }
  }, [filteredFeedPlaces, selectedPlaceId, inspectorPlaceId, onSelectPlace]);

  const activeDay = days[activeDayIdx] || days[0];
  const activeDayLabel = formatDayLabel(lang, activeDayIdx + 1);
  const addedInActiveDay = useMemo(
    () => new Set(activeDay?.stops.map((s) => s.placeId) || []),
    [activeDay]
  );

  const activeDayPlaces = useMemo(
    () =>
      (activeDay?.stops || [])
        .map((stop) => getPlace(stop.placeId))
        .filter((p): p is PlaceItem => Boolean(p)),
    [activeDay?.stops, countryCacheVersion]
  );

  const daySegments = useMemo(
    () => calculateDaySegments(activeDay?.stops || [], getPlace),
    [activeDay?.stops, countryCacheVersion]
  );

  const activeDayRouteMetrics = useMemo(() => {
    const stops = activeDay?.stops || [];
    const segs = calculateDaySegments(stops, getPlace);
    const totalDist = segs.reduce((acc, s) => acc + (s?.distanceKm ?? 0), 0);
    const totalMins = segs.reduce((acc, s) => acc + (s?.durationMinutes ?? 0), 0);
    return { distanceKm: totalDist, durationMinutes: totalMins };
  }, [activeDay?.stops, countryCacheVersion]);

  const emptyNotePlaceholder = useMemo(() => {
    switch (lang) {
      case 'ko':
        return '+ 메모 추가';
      case 'ja':
        return '+ メモを追加';
      case 'zh':
        return '+ 添加备注';
      case 'es':
        return '+ Añadir nota';
      case 'ru':
        return '+ Добавить заметку';
      default:
        return '+ Add note';
    }
  }, [lang]);

  // Curated courses filtered by active country
  const countryCourses = useMemo(
    () => CURATED_ROUTES.filter((route) => getCuratedRouteCountry(route) === activeCountry),
    [activeCountry]
  );

  const previewCourse = useMemo(
    () => countryCourses.find((route) => route.id === previewCourseId) ?? null,
    [countryCourses, previewCourseId]
  );

  const previewStops = useMemo(() => {
    if (!previewCourse) return [];
    return previewCourse.days
      .flatMap((d) => d.placeIds)
      .map((id) => getPlace(id))
      .filter((p): p is PlaceItem => Boolean(p));
  }, [previewCourse, countryCacheVersion]);

  const kpis = useMemo(
    () => computeItineraryKpis(days, activeDayIdx, getPlace),
    [days, activeDayIdx, countryCacheVersion]
  );

  const courseComparison = useMemo(
    () =>
      previewCourse
        ? computeCourseComparison(days, activeDayIdx, previewCourse, getPlace)
        : null,
    [days, activeDayIdx, previewCourse, countryCacheVersion]
  );

  const displayKpis = courseComparison ? courseComparison.preview : kpis;
  const totalStopsAllDays = kpis.totalStops;

  const popoverPlace = useMemo(() => {
    if (!popoverPlaceId) return null;
    return getPlace(popoverPlaceId) ?? null;
  }, [popoverPlaceId, countryCacheVersion]);

  const inspectorPlace = useMemo(() => {
    const id = inspectorPlaceId || selectedPlaceId;
    return id ? getPlace(id) ?? filteredFeedPlaces[0] ?? null : filteredFeedPlaces[0] ?? null;
  }, [inspectorPlaceId, selectedPlaceId, filteredFeedPlaces, countryCacheVersion]);

  const activeGuide = useMemo(() => {
    switch (activeCountry) {
      case 'RU':
        return RUSSIA_GUIDE_BY_LANG[lang];
      case 'JP':
        return JAPAN_GUIDE_BY_LANG[lang];
      case 'SG':
        return SINGAPORE_GUIDE_BY_LANG[lang];
      case 'HK':
        return HONG_KONG_GUIDE_BY_LANG[lang];
      case 'MO':
        return MACAU_GUIDE_BY_LANG[lang];
      case 'TW':
        return TAIWAN_GUIDE_BY_LANG[lang];
      case 'TH':
        return THAILAND_GUIDE_BY_LANG[lang];
      case 'VN':
        return VIETNAM_GUIDE_BY_LANG[lang];
      case 'PH':
        return PHILIPPINES_GUIDE_BY_LANG[lang];
      default:
        return KOREA_GUIDE_BY_LANG[lang];
    }
  }, [activeCountry, lang]);

  const handleOpenInspector = (placeId: string) => {
    onSelectPlace(placeId);
    setInspectorPlaceId(placeId);
  };

  const handleConfirmPreviewCourse = () => {
    if (!previewCourse) return;
    onApplyRouteDays(previewCourse.days, 'replace', copy.curatedRouteAppliedToast);
    setPreviewCourseId(null);
    setRightPanel('route');
  };

  const handleGenerateCompactAi = async () => {
    const trimmed = aiPrompt.trim();
    if (!trimmed || aiLoading) return;
    setAiLoading(true);
    try {
      const response = await fetch('/api/ai-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmed.slice(0, 240),
          daysCount: aiDaysCount,
          lang,
          country: activeCountry,
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as {
          source?: 'ai' | 'fallback';
          summary?: string;
          days?: { placeIds?: unknown; stops?: unknown }[];
        };
        if (Array.isArray(data.days) && data.days.length > 0) {
          const validDays = validateAiItineraryDays(
            data.days,
            aiDaysCount,
            getPlace,
            ALL_PLACES
          );
          if (validDays.length > 0) {
            onApplyAiItinerary(
              validDays,
              (data.summary || '').trim() || trimmed,
              data.source === 'fallback' ? 'fallback' : 'ai'
            );
            setAiPrompt('');
            setPreviewCourseId(null);
            return;
          }
        }
      }
    } catch {
      // Fallback handled cleanly below
    } finally {
      setAiLoading(false);
    }

    const fallback = generateSmartOfflineItinerary(
      trimmed,
      aiDaysCount,
      ALL_PLACES,
      ALL_PROVINCES,
      getPlace,
      lang,
      activeCountry
    );
    onApplyAiItinerary(fallback.days, fallback.summary, 'fallback');
    setAiPrompt('');
    setPreviewCourseId(null);
  };

  return (
    <main
      className="desktop-workspace-shell cinematic-desktop-workspace z-[1]"
      data-testid="desktop-workspace"
      data-experience-scene="destination"
    >
      {/* 0. Left Slim Frosted Icon Rail */}
      <DesktopIconRail
        lang={lang}
        activePanel={rightPanel}
        totalStops={totalStopsAllDays}
        onSelectPanel={(panel) => {
          if (panel === 'inspector' && !inspectorPlaceId && selectedPlaceId) {
            setInspectorPlaceId(selectedPlaceId);
          }
          setRightPanel(panel);
        }}
        onOpenGlobe={onOpenGlobe}
        onOpenSettings={onOpenSettings}
      />

      {/* 1. Column 1: Place Feed */}
      <section
        aria-label={copy.explore}
        data-testid="desktop-col-feed"
        className="desktop-workspace-col glass-frosted-panel rounded-[26px]"
      >
        <div className="shrink-0 space-y-2.5 border-b border-white/65 px-3.5 pb-3 pt-3.5">
          {/* Province / Region Chips */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {copy.desktopProvinceLabel}
            </span>
            <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10.5px] font-bold text-blue-700 tabular-nums">
              {filteredFeedPlaces.length}
            </span>
          </div>

          <div
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
            data-testid="desktop-province-strip"
          >
            {activeProvinces.map((prov) => {
              const isSelected = prov.id === currentProvince.id;
              return (
                <button
                  key={prov.id}
                  type="button"
                  onClick={() => onSelectProvince(prov.id)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-[11.5px] font-bold transition-colors ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25'
                      : 'border border-white/85 bg-white/75 text-slate-700 hover:bg-white hover:text-blue-700'
                  }`}
                >
                  {getProvinceLabel(prov, lang)}
                </button>
              );
            })}
          </div>

          {/* 4-Way Category Capsule Filter */}
          <LiquidSegmentedControl<DesktopPlaceFilter>
            layoutId="desktop-feed-category"
            activeId={categoryFilter}
            onSelect={setCategoryFilter}
            items={[
              {
                id: 'ALL',
                label: copy.filterAll,
                dataAttributes: { 'data-desktop-filter': 'ALL' },
              },
              {
                id: 'ATTRACTIONS',
                label: copy.filterAttractions,
                icon: Compass,
                dataAttributes: { 'data-desktop-filter': 'ATTRACTIONS' },
              },
              {
                id: 'DINING',
                label: copy.filterDining,
                icon: Utensils,
                dataAttributes: { 'data-desktop-filter': 'DINING' },
              },
              {
                id: 'CAFES',
                label: copy.filterCafes,
                icon: Coffee,
                dataAttributes: { 'data-desktop-filter': 'CAFES' },
              },
            ]}
            className="w-full"
            buttonClassName="min-h-[34px] px-1.5 py-1 text-[10.5px] font-bold"
            activeButtonClassName="text-blue-800"
            inactiveButtonClassName="text-slate-600 hover:text-slate-900"
            iconClassName="h-3 w-3 shrink-0"
          />

          {/* District Chips */}
          {districtFilters.length > 1 && (
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pt-0.5 whitespace-nowrap shrink-0">
              <button
                type="button"
                onClick={() => onSelectDistrict('ALL')}
                className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition-colors ${
                  activeDistrict === 'ALL'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white/65 text-slate-600 hover:bg-white'
                }`}
              >
                {copy.all}
              </button>
              {districtFilters.map((dist) => {
                const isSelected = activeDistrict === dist.key;
                return (
                  <button
                    key={dist.key}
                    type="button"
                    onClick={() => onSelectDistrict(dist.key)}
                    className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition-colors ${
                      isSelected
                        ? 'bg-slate-900 text-white'
                        : 'bg-white/65 text-slate-600 hover:bg-white'
                    }`}
                  >
                    {dist.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Scrollable Place Cards */}
        <div
          className="flex-1 space-y-2.5 overflow-y-auto px-3 py-3"
          data-testid="desktop-place-feed"
        >
          {filteredFeedPlaces.length === 0 ? (
            <div className="rounded-[18px] border border-white/80 bg-white/65 p-5 text-center">
              <p className="text-xs font-bold text-slate-800">{copy.noPlaces}</p>
              <p className="mt-1 text-[11px] text-slate-500">{copy.noPlacesHelp}</p>
            </div>
          ) : (
            filteredFeedPlaces.map((place) => {
              const isSelected = place.id === selectedPlaceId;
              const isAdded = addedInActiveDay.has(place.id);
              const isCafe = isCafePlace(place);
              return (
                <div
                  key={place.id}
                  data-desktop-place-card={place.id}
                  onMouseEnter={() => setHoveredPlaceId(place.id)}
                  onMouseLeave={() =>
                    setHoveredPlaceId((curr) => (curr === place.id ? null : curr))
                  }
                  onClick={() => {
                    onSelectPlace(place.id);
                    setInspectorPlaceId(place.id);
                  }}
                  className={`cursor-pointer rounded-[18px] border p-3 transition-all duration-150 ${
                    isSelected
                      ? isCafe
                        ? 'border-orange-400/90 bg-white/95 ring-2 ring-orange-500/25 shadow-[0_10px_24px_rgba(234,88,12,0.16)]'
                        : 'border-blue-500/90 bg-white/95 ring-2 ring-blue-500/25 shadow-[0_10px_24px_rgba(37,99,235,0.16)]'
                      : 'border-white/85 bg-white/72 hover:bg-white/92 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            isCafe ? 'bg-[#EA580C]' : 'bg-[#007AFF]'
                          }`}
                        />
                        <h3 className="truncate text-[13px] font-bold text-slate-900">
                          {getPlaceName(place, lang)}
                        </h3>
                      </div>
                      <p className="mt-0.5 truncate text-[10.5px] font-medium text-slate-500">
                        {getPlaceSecondaryName(place, lang)} · {getPlaceCategory(place, lang)}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-full bg-slate-100/90 px-2 py-0.5 text-[10px] font-bold text-slate-600 tabular-nums">
                      {formatTravelDuration(place.durationMinutes, copy)}
                    </span>
                  </div>

                  <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-snug text-slate-600">
                    {getPlaceHighlight(place, lang)}
                  </p>

                  <div className="mt-2.5 flex items-center justify-end gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: IOS_TAP_SCALE }}
                      transition={IOS_SPRING}
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddPlaceToDay(place.id, activeDayIdx);
                      }}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
                        isAdded
                          ? 'border border-emerald-300 bg-emerald-50 text-emerald-700'
                          : isCafe
                            ? 'bg-orange-500/12 text-[#C2410C] hover:bg-orange-500/20'
                            : 'bg-blue-600 text-white shadow-sm hover:bg-blue-700'
                      }`}
                    >
                      {isAdded ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                      <span>{isAdded ? copy.added : copy.add}</span>
                    </motion.button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* 2. Column 2: Center Liquid Glass Place Inspector + 4-Card KPI Bar */}
      <section
        aria-label={copy.detailsShort}
        data-testid="desktop-col-center"
        className="desktop-workspace-col gap-3 min-w-0"
      >
        {/* Center Inspector Card */}
        <div className="glass-frosted-panel relative flex-1 min-h-0 overflow-hidden rounded-[26px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={inspectorPlace?.id ?? 'empty'}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full overflow-hidden"
            >
              <DesktopPlaceInspector
                lang={lang}
                place={inspectorPlace}
                days={days}
                activeDayIdx={activeDayIdx}
                onAddPlaceToDay={onAddPlaceToDay}
                onCopyAddress={onCopyAddressToast}
                variant="center"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom 4-Card KPI Strip */}
        <div
          className="grid shrink-0 grid-cols-4 gap-2.5"
          data-testid="desktop-kpi-bar"
        >
          <div className="glass-frosted-panel rounded-[18px] px-3 py-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 truncate">
              {copy.kpiTotalStops}
            </div>
            <div className="mt-0.5 text-base font-extrabold text-slate-900 tabular-nums">
              {displayKpis.totalStops}
              <span className="ml-1 text-[11px] font-semibold text-slate-500">
                {copy.kpiUnitStops}
              </span>
            </div>
          </div>

          <div className="glass-frosted-panel rounded-[18px] px-3 py-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 truncate">
              {copy.kpiDistance}
            </div>
            <div className="mt-0.5 text-base font-extrabold text-slate-900 tabular-nums">
              {displayKpis.totalDistanceKm}
              <span className="ml-1 text-[11px] font-semibold text-slate-500">km</span>
            </div>
          </div>

          <div className="glass-frosted-panel rounded-[18px] px-3 py-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 truncate">
              {copy.kpiDuration}
            </div>
            <div className="mt-0.5 text-base font-extrabold text-slate-900 tabular-nums truncate">
              {formatTravelDuration(displayKpis.totalMinutes, copy)}
            </div>
          </div>

          <div
            className={`rounded-[18px] px-3 py-2.5 ${
              previewCourse ? 'glass-smoke-card' : 'glass-frosted-panel'
            }`}
          >
            <div
              className={`text-[10px] font-bold uppercase tracking-wider truncate ${
                previewCourse ? 'text-orange-300' : 'text-slate-500'
              }`}
            >
              {copy.kpiDays}
            </div>
            <div
              className={`mt-0.5 text-base font-extrabold tabular-nums ${
                previewCourse ? 'text-white' : 'text-slate-900'
              }`}
            >
              {displayKpis.tripDays}
              <span
                className={`ml-1 text-[11px] font-semibold ${
                  previewCourse ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                {copy.kpiUnitDays}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Column 3: Smooth Animated Inspector / Route Builder / Courses / Travel Tips */}
      <section
        aria-label={copy.route}
        data-testid="desktop-col-right"
        className="desktop-workspace-col glass-frosted-panel rounded-[26px]"
      >
        <AnimatePresence mode="wait">
          {(rightPanel === 'route' || rightPanel === 'inspector') && (
            <motion.div
              key="panel-route"
              initial={{ opacity: 0, x: 14, filter: 'blur(6px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: -10, filter: 'blur(4px)' }}
              transition={COLUMN_TRANSITION}
              className="flex h-full w-full flex-col overflow-hidden"
              data-testid="desktop-route-panel"
            >
              {/* Route Header & Quick Tools */}
              <div className="shrink-0 space-y-2.5 border-b border-white/65 px-4 pb-3 pt-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                      <CalendarRange className="h-4 w-4 text-blue-600" />
                      <span className="truncate">{copy.step2}</span>
                    </h2>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {activeDayLabel} · {activeDay?.stops.length ?? 0} {copy.kpiUnitStops}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={onCopyShareLink}
                      title={copy.copyShareLink}
                      aria-label={copy.copyShareLink}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/85 bg-white/80 text-blue-700 hover:bg-white"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={onCopyShareCode}
                      title={copy.copyShareCode}
                      aria-label={copy.copyShareCode}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/85 bg-white/80 text-blue-700 hover:bg-white"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <CalendarExportPopover
                      lang={lang}
                      days={days}
                      activeDayIdx={activeDayIdx}
                      tripStartDate={tripStartDate}
                      onChangeStartDate={onChangeTripStartDate}
                      onExportSuccess={onCalendarExportSuccess}
                    />
                  </div>
                </div>

                {/* Day Strip */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {days.map((day, idx) => {
                    const isSelected = idx === activeDayIdx;
                    const label = formatDayLabel(lang, idx + 1);
                    return (
                      <div
                        key={day.id}
                        className={`inline-flex shrink-0 items-center rounded-full border ${
                          isSelected
                            ? 'border-blue-500/80 bg-blue-600 text-white shadow-sm'
                            : 'border-white/85 bg-white/75 text-slate-700'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectDay(idx)}
                          className="px-2.5 py-1 text-[11px] font-bold"
                        >
                          {label} · {day.stops.length}
                        </button>
                        {days.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onDeleteDay(idx)}
                            aria-label={formatCopy(lang, 'deleteDayLabel', { day: label })}
                            className={`pr-2 text-[11px] ${
                              isSelected ? 'text-white/80 hover:text-white' : 'text-slate-400 hover:text-rose-600'
                            }`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    disabled={days.length >= MAX_ROUTE_DAYS}
                    onClick={() => onAddDay(1)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-blue-200 bg-blue-50/90 px-2.5 py-1 text-[11px] font-bold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                  >
                    <Plus className="h-3 w-3" />
                    <span>{copy.addDay.replace(/^\+\s*/, '')}</span>
                  </button>
                </div>

                {/* Compact AI Planner Bar */}
                <div className="flex items-center gap-1.5 rounded-[14px] border border-white/85 bg-white/70 p-1.5">
                  <Bot className="ml-1.5 h-4 w-4 shrink-0 text-blue-600" />
                  <input
                    type="text"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void handleGenerateCompactAi();
                      }
                    }}
                    placeholder={
                      activeCountry === 'RU'
                        ? copy.aiPlannerPlaceholderRussia
                        : activeCountry === 'JP'
                          ? copy.aiPlannerPlaceholderJapan
                          : activeCountry === 'SG'
                            ? copy.aiPlannerPlaceholderSingapore
                            : activeCountry === 'HK'
                              ? copy.aiPlannerPlaceholderHongKong
                              : activeCountry === 'MO'
                                ? copy.aiPlannerPlaceholderMacau
                                : activeCountry === 'TW'
                                  ? copy.aiPlannerPlaceholderTaiwan
                                  : activeCountry === 'TH'
                                    ? copy.aiPlannerPlaceholderThailand
                                    : activeCountry === 'VN'
                                      ? copy.aiPlannerPlaceholderVietnam
                                      : activeCountry === 'PH'
                                        ? copy.aiPlannerPlaceholderPhilippines
                                        : copy.aiPlannerPlaceholder
                    }
                    className="min-w-0 flex-1 bg-transparent px-1 py-1 text-[11.5px] font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                  <select
                    aria-label={copy.aiPlannerDaysLabel}
                    value={aiDaysCount}
                    onChange={(e) => setAiDaysCount(Number(e.target.value) || 2)}
                    className="rounded-lg bg-white/80 px-1.5 py-1 text-[11px] font-bold text-slate-800"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n}D
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={aiLoading || !aiPrompt.trim()}
                    onClick={() => void handleGenerateCompactAi()}
                    className="lg-cta-sky inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1.5 text-[11px] font-bold disabled:opacity-50"
                  >
                    {aiLoading ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Sparkles className="h-3 w-3" />
                    )}
                    <span>{copy.aiPlannerGenerate}</span>
                  </button>
                </div>

                {/* Optimize / Undo Row */}
                {activeDay && activeDay.stops.length >= 2 && (
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="text-[11px] font-semibold text-slate-600">
                      {formatCopy(lang, 'travelEstimate', {
                        duration: formatTravelDuration(activeDayRouteMetrics.durationMinutes, copy),
                        km: activeDayRouteMetrics.distanceKm.toFixed(1),
                      })}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {canUndoOptimize && (
                        <button
                          type="button"
                          onClick={() => onUndoOptimize(activeDayIdx)}
                          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10.5px] font-bold text-slate-700 hover:text-blue-700"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>{copy.undoOptimize}</span>
                        </button>
                      )}
                      {activeDay.stops.length >= 3 && (
                        <button
                          type="button"
                          onClick={() => onOptimizeDay(activeDayIdx)}
                          className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[10.5px] font-bold text-blue-700 hover:bg-blue-100"
                        >
                          <Navigation className="h-3 w-3" />
                          <span>{copy.optimizeRoute}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Stops Timeline List */}
              <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
                {!activeDay || activeDay.stops.length === 0 ? (
                  <div className="rounded-[18px] border border-white/85 bg-white/65 p-5 text-center space-y-2">
                    <p className="text-xs font-bold text-slate-800">{copy.routeEmpty}</p>
                    <p className="text-[11px] leading-relaxed text-slate-500">
                      {copy.routeEmptyHelp}
                    </p>
                  </div>
                ) : (
                  activeDay.stops.map((stop, sIdx) => {
                    const place = getPlace(stop.placeId);
                    if (!place) return null;
                    const seg = sIdx > 0 ? daySegments[sIdx - 1] : null;
                    const isCafe = isCafePlace(place);
                    const externalProvider =
                      inferCountryCodeFromId(place.id) === 'RU'
                        ? 'yandex'
                        : inferCountryCodeFromId(place.id) === 'KR'
                          ? 'naver'
                          : 'google';

                    return (
                      <div key={`${activeDay.id}-${stop.placeId}`} className="space-y-1.5">
                        {seg && (
                          <div className="flex items-center gap-1.5 pl-4 text-[10.5px] font-semibold text-blue-700">
                            <Clock className="h-3 w-3 shrink-0" />
                            <span>
                              {seg.distanceKm} km · {formatTravelDuration(seg.durationMinutes, copy)}
                            </span>
                          </div>
                        )}

                        <div className="rounded-[16px] border border-white/85 bg-white/78 p-3 shadow-xs">
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenInspector(place.id)}
                              className="flex min-w-0 flex-1 items-start gap-2 text-left"
                            >
                              <span
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold text-white ${
                                  isCafe ? 'bg-[#EA580C]' : 'bg-[#1D4ED8]'
                                }`}
                              >
                                {sIdx + 1}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-xs font-bold text-slate-900 hover:text-blue-700">
                                  {getPlaceName(place, lang)}
                                </div>
                                <div className="truncate text-[10.5px] text-slate-500">
                                  {getPlaceCategory(place, lang)} · {place.hours}
                                </div>
                              </div>
                            </button>

                            <div className="flex shrink-0 items-center gap-1">
                              <a
                                href={buildExternalMapUrl(externalProvider, place, lang)}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={copy.external}
                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-blue-700 hover:bg-blue-50"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                              <button
                                type="button"
                                disabled={sIdx === 0}
                                onClick={() => onMoveStop(activeDayIdx, sIdx, -1)}
                                aria-label={copy.moveUp}
                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-slate-600 hover:text-slate-900 disabled:opacity-35"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={sIdx === activeDay.stops.length - 1}
                                onClick={() => onMoveStop(activeDayIdx, sIdx, 1)}
                                aria-label={copy.moveDown}
                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-slate-600 hover:text-slate-900 disabled:opacity-35"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onRemoveStop(activeDayIdx, sIdx)}
                                aria-label={copy.remove}
                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-rose-500 hover:bg-rose-50 hover:text-rose-700"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          <DesktopStopNoteInput
                            value={stop.note}
                            placeholder={emptyNotePlaceholder}
                            onCommit={(nextVal) => onUpdateStopNote(activeDayIdx, sIdx, nextVal)}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}

          {rightPanel === 'courses' && (
            <motion.div
              key="panel-courses"
              initial={{ opacity: 0, x: 14, filter: 'blur(6px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: -10, filter: 'blur(4px)' }}
              transition={COLUMN_TRANSITION}
              className="flex h-full w-full flex-col overflow-hidden"
              data-testid="desktop-courses-panel"
            >
              <div className="shrink-0 border-b border-white/65 px-4 pb-3 pt-3.5">
                <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                  <Route className="h-4 w-4 text-orange-600" />
                  <span>{copy.curatedRoutesTitle}</span>
                </h2>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {copy.curatedRoutesSubtitle}
                </p>
              </div>

              <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
                {countryCourses.map((course) => {
                  const isPreviewing = course.id === previewCourseId;
                  const stopCount = course.days.reduce((sum, d) => sum + d.placeIds.length, 0);
                  return (
                    <div
                      key={course.id}
                      data-desktop-course-card={course.id}
                      onClick={() =>
                        setPreviewCourseId((curr) => (curr === course.id ? null : course.id))
                      }
                      className={`cursor-pointer rounded-[18px] border p-3.5 transition-all ${
                        isPreviewing
                          ? 'border-orange-500/85 bg-orange-50/80 shadow-[0_10px_24px_rgba(234,88,12,0.16)]'
                          : 'border-white/85 bg-white/75 hover:bg-white/95'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            isPreviewing
                              ? 'bg-orange-600 text-white'
                              : 'bg-blue-500/12 text-blue-700'
                          }`}
                        >
                          {course.regionLabel[lang]} · {course.durationLabel[lang]}
                        </span>
                        <span className="text-[10.5px] font-bold text-slate-500 tabular-nums">
                          {stopCount} {copy.kpiUnitStops}
                        </span>
                      </div>

                      <h3 className="mt-2 text-xs font-extrabold text-slate-900">
                        {course.title[lang]}
                      </h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        {course.subtitle[lang]}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Smoked Dark Glass Course Comparison + Confirm CTA Footer */}
              {previewCourse && courseComparison && (
                <div
                  data-testid="desktop-course-comparison"
                  className="glass-smoke-card m-3 mt-0 shrink-0 rounded-[20px] p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-orange-300">
                      {previewCourse.title[lang]}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewCourseId(null)}
                      className="text-[10.5px] font-semibold text-slate-300 hover:text-white"
                    >
                      {copy.cancelPreviewAction}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-[14px] bg-white/10 p-2.5 text-[11px]">
                    <div>
                      <div className="text-[10px] font-semibold text-slate-300">
                        {copy.compareCurrentRouteLabel}
                      </div>
                      <div className="mt-0.5 font-bold text-white tabular-nums">
                        {courseComparison.current.totalStops} {copy.kpiUnitStops} ·{' '}
                        {courseComparison.current.totalDistanceKm} km
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold text-orange-300">
                        {copy.comparePreviewRouteLabel}
                      </div>
                      <div className="mt-0.5 font-bold text-white tabular-nums">
                        {courseComparison.preview.totalStops} {copy.kpiUnitStops} ·{' '}
                        {courseComparison.preview.totalDistanceKm} km
                      </div>
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    data-testid="desktop-confirm-course-btn"
                    whileTap={{ scale: IOS_TAP_SCALE }}
                    transition={IOS_SPRING}
                    onClick={handleConfirmPreviewCourse}
                    className="glass-smoke-cta flex w-full items-center justify-center gap-1.5 rounded-[14px] px-4 py-2.5 text-xs font-extrabold"
                  >
                    <Check className="h-4 w-4 text-emerald-400" />
                    <span>{copy.confirmRouteAction}</span>
                  </motion.button>
                </div>
              )}
            </motion.div>
          )}

          {rightPanel === 'tips' && (
            <motion.div
              key={`panel-tips-${activeCountry}`}
              initial={{ opacity: 0, x: 14, filter: 'blur(6px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: -10, filter: 'blur(4px)' }}
              transition={COLUMN_TRANSITION}
              className="flex h-full w-full flex-col overflow-hidden"
              data-testid="desktop-tips-panel"
            >
              <div className="shrink-0 border-b border-white/65 px-4 pb-3 pt-3.5">
                <h2 className="text-sm font-extrabold text-slate-900">
                  {activeGuide.title}
                </h2>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {activeGuide.subtitle}
                </p>
              </div>

              <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
                {activeGuide.items.map((item: TravelGuideItem) => (
                  <div
                    key={item.id}
                    className="rounded-[18px] border border-white/85 bg-white/75 p-3.5 space-y-1.5"
                  >
                    <div className="text-xs font-extrabold text-blue-800">{item.label}</div>
                    <p className="text-xs leading-relaxed text-slate-700">{item.body}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </main>
  );
}
