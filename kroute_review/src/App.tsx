import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarRange, Share2 } from 'lucide-react';
import { AppInfoModal } from './components/AppInfoModal';
import { BottomNav } from './components/BottomNav';
import { CalendarExportModal } from './components/CalendarExportModal';
import { CountrySelectorModal } from './components/CountrySelectorModal';
import { ExploreCityStage } from './components/ExploreCityStage';
import { ExploreOverview } from './components/ExploreOverview';
import { GlobalSearchBar } from './components/GlobalSearchBar';
import { Header } from './components/Header';
import { LandingPortal } from './components/LandingPortal';
import { LiquidGlassFilter } from './components/LiquidGlassFilter';
import { PlaceDetailModal } from './components/PlaceDetailModal';
import { RoutePlanner } from './components/RoutePlanner';
import { RouteShareView } from './components/RouteShareView';
import { ToastBanner, type ToastMessage } from './components/ToastBanner';
import { COPY, formatCopy, formatDayLabel } from './data/copy';
import { CURATED_ROUTES } from './data/curatedRoutes';
import { PLACES, PROVINCES, getPlace, getPlaceName, getProvince } from './data/masterData';
import type {
  CuratedRouteDaySpec,
  ExploreStage,
  LanguageCode,
  PersistedPlannerState,
  RouteDay,
  RouteStop,
  TabName,
} from './types/kroute';
import { buildRouteShareUrl } from './utils/aiPlanner';
import { resolveDirectEntry } from './utils/deepLink';
import { getSlideTrackTransform, resolveSwipeTargetTab } from './utils/navigation';
import { optimizeDayStops } from './utils/routeOptimizer';
import {
  buildShareClipboardText,
  encodeRouteShareCode,
} from './utils/routeShareCode';
import { MAX_ROUTE_DAYS, loadPlannerState, savePlannerState } from './utils/storage';

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

export default function App() {
  const [initialEntry] = useState(() =>
    typeof window === 'undefined'
      ? null
      : resolveDirectEntry(window.location.search, window.location.hash, PLACES, CURATED_ROUTES)
  );
  const [planner, setPlanner] = useState<PersistedPlannerState>(() => {
    const saved = loadPlannerState();
    if (!initialEntry || initialEntry.kind === 'place') return saved;

    let nextId = saved.nextDayId;
    const days: RouteDay[] = initialEntry.days.slice(0, MAX_ROUTE_DAYS).map((placeIds) => {
      const day: RouteDay = {
        id: `day-${nextId}`,
        stops: placeIds.map((placeId) => ({ placeId, note: '' })),
      };
      nextId += 1;
      return day;
    });
    return { ...saved, days, activeDayIdx: 0, nextDayId: nextId };
  });
  const [showLanding, setShowLanding] = useState(() => !initialEntry);
  const [activeTab, setActiveTab] = useState<TabName>('explore');
  const [desktopRightTab, setDesktopRightTab] = useState<'route' | 'share'>('route');
  const [exploreStage, setExploreStage] = useState<ExploreStage>('overview');
  const [selectedCityId, setSelectedCityId] = useState<string>('SEOUL');
  const [activeDistrict, setActiveDistrict] = useState<string>('ALL');
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>('sl-001');
  const [detailPlaceId, setDetailPlaceId] = useState<string | null>(null);
  const [calendarModalOpen, setCalendarModalOpen] = useState(false);
  const [appInfoOpen, setAppInfoOpen] = useState(false);
  const [countryModalOpen, setCountryModalOpen] = useState(false);
  const [undoOrders, setUndoOrders] = useState<Record<string, RouteStop[]>>({});
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const isDesktop = useIsDesktop();

  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDraggingTrack, setIsDraggingTrack] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const toastSeqRef = useRef(0);
  const initialEntryAppliedRef = useRef(false);
  const swipeRef = useRef<{
    x: number;
    y: number;
    axis: 'pending' | 'horizontal' | 'vertical';
    ignore: boolean;
  } | null>(null);

  const { lang, days, activeDayIdx, tripStartDate } = planner;

  // Persist planner state to localStorage on every state mutation
  useEffect(() => {
    savePlannerState(planner);
  }, [planner]);

  // Sync document language and title
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = COPY[lang].appTitle;
  }, [lang]);

  // Track pointer position across .glass-interactive controls for Liquid Glass sheen
  useEffect(() => {
    const updateGlassPointer = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      const interactive = target?.closest<HTMLElement>('.glass-interactive');
      if (!interactive) return;
      const rect = interactive.getBoundingClientRect();
      interactive.style.setProperty('--glass-x', `${(event.clientX - rect.left).toFixed(1)}px`);
      interactive.style.setProperty('--glass-y', `${(event.clientY - rect.top).toFixed(1)}px`);
    };

    document.addEventListener('pointermove', updateGlassPointer, { passive: true });
    document.addEventListener('pointerdown', updateGlassPointer, { passive: true });
    return () => {
      document.removeEventListener('pointermove', updateGlassPointer);
      document.removeEventListener('pointerdown', updateGlassPointer);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((text: string, tone: 'success' | 'info' = 'success') => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastSeqRef.current += 1;
    setToast({ id: toastSeqRef.current, text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  // Resolve route/course/place links before showing the landing portal.
  // The target is parsed during the initial state setup, so direct links never flash the landing screen.
  useEffect(() => {
    if (initialEntryAppliedRef.current) return;
    initialEntryAppliedRef.current = true;
    if (!initialEntry) return;

    if (initialEntry.kind === 'place') {
      const place = getPlace(initialEntry.placeId);
      if (!place) return;
      setSelectedCityId(initialEntry.provinceId);
      setActiveDistrict('ALL');
      setSelectedPlaceId(place.id);
      setExploreStage('city');
      setActiveTab('explore');
      setDetailPlaceId(place.id);
      return;
    }

    const firstPlaceId = initialEntry.days[0]?.[0];
    const firstPlace = firstPlaceId ? getPlace(firstPlaceId) : undefined;
    if (firstPlace) {
      setSelectedCityId(initialEntry.provinceId || firstPlace.city);
      setActiveDistrict('ALL');
      setSelectedPlaceId(firstPlace.id);
      setExploreStage('city');
    }
    setActiveTab('route');
    setDesktopRightTab('route');
    if (initialEntry.kind === 'route') {
      showToast(COPY[planner.lang].shareLinkLoadedToast, 'success');
    }
  }, [initialEntry, showToast]);

  const currentProvince = useMemo(() => getProvince(selectedCityId), [selectedCityId]);
  const provincePlaces = useMemo(
    () => PLACES.filter((place) => place.city === currentProvince.id),
    [currentProvince.id]
  );

  const activeDay: RouteDay = days[activeDayIdx] || days[0];
  const totalStops = useMemo(
    () => days.reduce((sum, day) => sum + day.stops.length, 0),
    [days]
  );

  const detailPlace = useMemo(
    () => (detailPlaceId ? getPlace(detailPlaceId) ?? null : null),
    [detailPlaceId]
  );

  const handleChangeLang = useCallback((nextLang: LanguageCode) => {
    setPlanner((prev) => ({ ...prev, lang: nextLang }));
  }, []);

  const handleChangeTripStartDate = useCallback((nextDate: string) => {
    setPlanner((prev) => ({ ...prev, tripStartDate: nextDate }));
  }, []);

  const handleRestorePlannerState = useCallback((nextState: PersistedPlannerState) => {
    setPlanner(nextState);
    setUndoOrders({});
  }, []);

  const handleGoOverview = useCallback(() => {
    setActiveTab('explore');
    setExploreStage('overview');
  }, []);

  const handleGoLanding = useCallback(() => {
    setDetailPlaceId(null);
    setCalendarModalOpen(false);
    setAppInfoOpen(false);
    setCountryModalOpen(false);
    setShowLanding(true);

    // A deliberate return to the portal clears one-time deep-link parameters.
    // This prevents a refresh from immediately reopening the same shared place/course.
    const url = new URL(window.location.href);
    url.searchParams.delete('place');
    url.searchParams.delete('course');
    if (url.hash.includes('route=') || url.hash.includes('KROUTE-')) {
      url.hash = '';
    }
    try {
      window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // The portal still opens when browser history mutation is restricted.
    }
  }, []);

  const handleSelectProvince = useCallback((cityId: string) => {
    const firstPlace = PLACES.find((p) => p.city === cityId);
    setSelectedCityId(cityId);
    setActiveDistrict('ALL');
    if (firstPlace) {
      setSelectedPlaceId(firstPlace.id);
    }
    setActiveTab('explore');
    setExploreStage('city');
  }, []);

  const handleSelectPlaceFromSearch = useCallback((provinceId: string, placeId: string) => {
    setSelectedCityId(provinceId);
    setActiveDistrict('ALL');
    setSelectedPlaceId(placeId);
    setActiveTab('explore');
    setExploreStage('city');
  }, []);

  const handleSelectDistrict = useCallback(
    (districtId: string) => {
      setActiveDistrict(districtId);
      const matching =
        districtId === 'ALL'
          ? provincePlaces
          : provincePlaces.filter(
              (p) => p.cityKo === districtId || p.district === districtId
            );
      if (matching.length > 0 && !matching.some((p) => p.id === selectedPlaceId)) {
        setSelectedPlaceId(matching[0].id);
      }
    },
    [provincePlaces, selectedPlaceId]
  );

  const handleSelectDay = useCallback((idx: number) => {
    setPlanner((prev) => ({
      ...prev,
      activeDayIdx: Math.max(0, Math.min(prev.days.length - 1, idx)),
    }));
  }, []);

  const handleAddDay = useCallback(
    (count = 1) => {
      const requested = Math.max(1, Math.trunc(count));
      if (planner.days.length >= MAX_ROUTE_DAYS) {
        showToast(COPY[lang].maxDays, 'info');
        return;
      }

      const availableSlots = MAX_ROUTE_DAYS - planner.days.length;
      const toAdd = Math.min(requested, availableSlots);
      const startNum = planner.days.length + 1;

      setPlanner((prev) => {
        const created: RouteDay[] = [];
        let nextId = prev.nextDayId;
        for (let i = 0; i < toAdd; i += 1) {
          created.push({ id: `day-${nextId}`, stops: [] });
          nextId += 1;
        }
        const nextDays = [...prev.days, ...created];
        return {
          ...prev,
          days: nextDays,
          activeDayIdx: nextDays.length - 1,
          nextDayId: nextId,
        };
      });

      const dayLabel = formatDayLabel(lang, startNum + toAdd - 1);
      showToast(formatCopy(lang, 'dayAdded', { day: dayLabel }), 'success');
    },
    [lang, planner.days.length, showToast]
  );

  const clearDayUndo = useCallback((dayId: string | undefined) => {
    if (!dayId) return;
    setUndoOrders((prev) => {
      if (!(dayId in prev)) return prev;
      const next = { ...prev };
      delete next[dayId];
      return next;
    });
  }, []);

  const handleDeleteDay = useCallback(
    (dayIdx: number) => {
      if (planner.days.length <= 1) return;
      const deletedDayId = planner.days[dayIdx]?.id;
      const deletedLabel = formatDayLabel(lang, dayIdx + 1);

      setPlanner((prev) => {
        if (prev.days.length <= 1) return prev;
        const nextDays = prev.days.filter((_, idx) => idx !== dayIdx);
        const nextActive = Math.max(
          0,
          Math.min(
            nextDays.length - 1,
            prev.activeDayIdx >= dayIdx ? prev.activeDayIdx - 1 : prev.activeDayIdx
          )
        );
        return {
          ...prev,
          days: nextDays,
          activeDayIdx: nextActive,
        };
      });
      clearDayUndo(deletedDayId);

      showToast(formatCopy(lang, 'dayRemoved', { day: deletedLabel }), 'info');
    },
    [clearDayUndo, lang, planner.days, showToast]
  );

  const handleAddPlaceToDay = useCallback(
    (placeId: string, dayIdx: number) => {
      const place = getPlace(placeId);
      if (!place) return;
      const targetDayIdx = Math.max(0, Math.min(planner.days.length - 1, dayIdx));
      const targetDay = planner.days[targetDayIdx];
      const dayLabel = formatDayLabel(lang, targetDayIdx + 1);

      if (targetDay.stops.some((stop) => stop.placeId === placeId)) {
        showToast(formatCopy(lang, 'alreadyAdded', { day: dayLabel }), 'info');
        return;
      }

      setPlanner((prev) => {
        const nextDays = prev.days.map((day, idx) =>
          idx === targetDayIdx
            ? { ...day, stops: [...day.stops, { placeId, note: '' }] }
            : day
        );
        return { ...prev, days: nextDays };
      });
      clearDayUndo(targetDay.id);

      showToast(
        formatCopy(lang, 'placeAdded', {
          place: getPlaceName(place, lang),
          day: dayLabel,
        }),
        'success'
      );
    },
    [clearDayUndo, lang, planner.days, showToast]
  );

  const handleRemoveStop = useCallback(
    (dayIdx: number, stopIdx: number) => {
      const targetDay = planner.days[dayIdx];
      const targetStop = targetDay?.stops[stopIdx];
      const place = targetStop ? getPlace(targetStop.placeId) : undefined;

      setPlanner((prev) => ({
        ...prev,
        days: prev.days.map((day, idx) =>
          idx === dayIdx
            ? { ...day, stops: day.stops.filter((_, sIdx) => sIdx !== stopIdx) }
            : day
        ),
      }));
      clearDayUndo(targetDay?.id);

      if (place) {
        showToast(
          formatCopy(lang, 'placeRemoved', { place: getPlaceName(place, lang) }),
          'info'
        );
      }
    },
    [clearDayUndo, lang, planner.days, showToast]
  );

  const handleMoveStop = useCallback(
    (dayIdx: number, stopIdx: number, direction: -1 | 1) => {
      const targetDay = planner.days[dayIdx];
      setPlanner((prev) => {
        const day = prev.days[dayIdx];
        if (!day) return prev;
        const targetIdx = stopIdx + direction;
        if (targetIdx < 0 || targetIdx >= day.stops.length) return prev;

        const nextStops = [...day.stops];
        const [moved] = nextStops.splice(stopIdx, 1);
        nextStops.splice(targetIdx, 0, moved);

        return {
          ...prev,
          days: prev.days.map((d, idx) => (idx === dayIdx ? { ...d, stops: nextStops } : d)),
        };
      });
      clearDayUndo(targetDay?.id);
    },
    [clearDayUndo, planner.days]
  );

  const handleOptimizeDay = useCallback(
    (dayIdx: number) => {
      const day = planner.days[dayIdx];
      if (!day || day.stops.length < 3) {
        showToast(COPY[lang].routeAlreadyOptimal, 'info');
        return;
      }

      const result = optimizeDayStops(day.stops, getPlace);
      if (!result.changed) {
        showToast(COPY[lang].routeAlreadyOptimal, 'info');
        return;
      }

      setUndoOrders((prev) => ({
        ...prev,
        [day.id]: day.stops.map((stop) => ({ ...stop })),
      }));

      setPlanner((prev) => ({
        ...prev,
        days: prev.days.map((d, idx) => (idx === dayIdx ? { ...d, stops: result.stops } : d)),
      }));

      showToast(
        formatCopy(lang, 'routeOptimized', { minutes: Math.max(1, result.savedMinutes) }),
        'success'
      );
    },
    [lang, planner.days, showToast]
  );

  const handleUndoOptimize = useCallback(
    (dayIdx: number) => {
      const day = planner.days[dayIdx];
      if (!day) return;
      const savedOrder = undoOrders[day.id];
      if (!savedOrder) return;

      const latestNotes = new Map(day.stops.map((stop) => [stop.placeId, stop.note]));
      const restoredStops = savedOrder.map((stop) => ({
        placeId: stop.placeId,
        note: latestNotes.get(stop.placeId) ?? stop.note,
      }));

      setPlanner((prev) => ({
        ...prev,
        days: prev.days.map((d, idx) => (idx === dayIdx ? { ...d, stops: restoredStops } : d)),
      }));
      clearDayUndo(day.id);
      showToast(COPY[lang].routeUndone, 'info');
    },
    [clearDayUndo, lang, planner.days, showToast, undoOrders]
  );

  const handleUpdateStopNote = useCallback((dayIdx: number, stopIdx: number, note: string) => {
    setPlanner((prev) => ({
      ...prev,
      days: prev.days.map((day, dIdx) =>
        dIdx === dayIdx
          ? {
              ...day,
              stops: day.stops.map((stop, sIdx) =>
                sIdx === stopIdx ? { ...stop, note } : stop
              ),
            }
          : day
      ),
    }));
  }, []);

  const handleCopyShareCode = useCallback(async () => {
    const code = encodeRouteShareCode(planner.days);
    if (!code) {
      showToast(COPY[lang].shareCodeEmptyToast, 'info');
      return;
    }

    const clipboardMessage = buildShareClipboardText(code, lang);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(clipboardMessage);
      }
    } catch {
      // Clipboard may be restricted in non-HTTPS frames; still notify user
    }
    showToast(COPY[lang].shareCodeCopied, 'success');
  }, [lang, planner.days, showToast]);

  const handleCopyShareLink = useCallback(async () => {
    const url = buildRouteShareUrl(planner.days);
    if (!url) {
      showToast(COPY[lang].shareCodeEmptyToast, 'info');
      return;
    }

    try {
      if (window.history?.replaceState) {
        window.history.replaceState(null, '', url.slice(url.indexOf('#')));
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      }
    } catch {
      // Clipboard or history may be restricted in non-HTTPS frames; still notify user
    }
    showToast(COPY[lang].shareLinkCopied, 'success');
  }, [lang, planner.days, showToast]);

  const handleApplyAiItinerary = useCallback(
    (aiDays: RouteDay[], _summary: string, _source: 'gemini' | 'fallback') => {
      if (aiDays.length === 0) return;

      setPlanner((prev) => {
        let nextId = prev.nextDayId;
        const assigned: RouteDay[] = aiDays.slice(0, MAX_ROUTE_DAYS).map((day) => {
          const item: RouteDay = {
            id: `day-${nextId}`,
            stops: day.stops.map((s) => ({ ...s })),
          };
          nextId += 1;
          return item;
        });
        return {
          ...prev,
          days: assigned,
          activeDayIdx: 0,
          nextDayId: nextId,
        };
      });

      setUndoOrders({});
      showToast(COPY[lang].aiPlannerAppliedToast, 'success');
    },
    [lang, showToast]
  );

  const handleApplyRouteDays = useCallback(
    (
      daySpecs: CuratedRouteDaySpec[],
      mode: 'replace' | 'append',
      toastMessage: string
    ) => {
      const validSpecs = daySpecs
        .map((spec) => ({
          placeIds: spec.placeIds.filter((id) => Boolean(getPlace(id))),
        }))
        .filter((spec) => spec.placeIds.length > 0);

      if (validSpecs.length === 0) return;

      setPlanner((prev) => {
        let nextId = prev.nextDayId;
        const createdDays: RouteDay[] = validSpecs.map((spec) => {
          const day: RouteDay = {
            id: `day-${nextId}`,
            stops: spec.placeIds.map((placeId) => ({ placeId, note: '' })),
          };
          nextId += 1;
          return day;
        });

        const hasExistingStops = prev.days.some((d) => d.stops.length > 0);
        if (mode === 'replace' || !hasExistingStops) {
          const capped = createdDays.slice(0, MAX_ROUTE_DAYS);
          return {
            ...prev,
            days: capped,
            activeDayIdx: 0,
            nextDayId: nextId,
          };
        }

        const available = Math.max(0, MAX_ROUTE_DAYS - prev.days.length);
        const toAppend = createdDays.slice(0, available);
        if (toAppend.length === 0) return prev;

        const nextDays = [...prev.days, ...toAppend];
        return {
          ...prev,
          days: nextDays,
          activeDayIdx: prev.days.length,
          nextDayId: nextId,
        };
      });

      setUndoOrders({});
      setActiveTab('route');
      setDesktopRightTab('route');
      showToast(toastMessage, 'success');
    },
    [showToast]
  );

  const exploreStageStack = (
    <div className="explore-stage-stack">
      <div
        aria-hidden={exploreStage !== 'overview'}
        inert={exploreStage !== 'overview'}
        className={`explore-stage-layer ${
          exploreStage === 'overview' ? 'is-active' : 'is-overview-hidden'
        }`}
      >
        <ExploreOverview
          lang={lang}
          provinces={PROVINCES}
          selectedCityId={selectedCityId}
          onSelectProvince={handleSelectProvince}
        />
      </div>

      <div
        aria-hidden={exploreStage !== 'city'}
        inert={exploreStage !== 'city'}
        className={`explore-stage-layer ${
          exploreStage === 'city' ? 'is-active' : 'is-city-hidden'
        }`}
      >
        <ExploreCityStage
          lang={lang}
          province={currentProvince}
          provincePlaces={provincePlaces}
          activeDistrict={activeDistrict}
          selectedPlaceId={selectedPlaceId}
          activeDay={activeDay}
          activeDayIdx={activeDayIdx}
          isActiveTab={isDesktop || activeTab === 'explore'}
          isStageActive={exploreStage === 'city'}
          onBackOverview={() => setExploreStage('overview')}
          onSelectDistrict={handleSelectDistrict}
          onSelectPlace={setSelectedPlaceId}
          onAddPlaceToDay={handleAddPlaceToDay}
          onOpenDetail={setDetailPlaceId}
        />
      </div>
    </div>
  );

  const routePlannerNode = (
    <RoutePlanner
      lang={lang}
      days={days}
      activeDayIdx={activeDayIdx}
      canUndoOptimize={Boolean(activeDay && undoOrders[activeDay.id])}
      onSelectDay={handleSelectDay}
      onAddDay={handleAddDay}
      onDeleteDay={handleDeleteDay}
      onAddPlaceToDay={handleAddPlaceToDay}
      onRemoveStop={handleRemoveStop}
      onMoveStop={handleMoveStop}
      onOptimizeDay={handleOptimizeDay}
      onUndoOptimize={handleUndoOptimize}
      onUpdateStopNote={handleUpdateStopNote}
      onOpenDetail={setDetailPlaceId}
      onGoExplore={handleGoOverview}
      onCopyShareCode={() => void handleCopyShareCode()}
      onCopyShareLink={() => void handleCopyShareLink()}
      onApplyAiItinerary={handleApplyAiItinerary}
      onOpenCalendarModal={() => {
        if (totalStops === 0) {
          showToast(COPY[lang].calendarEmptyToast, 'info');
          return;
        }
        setCalendarModalOpen(true);
      }}
    />
  );

  const routeShareNode = (
    <RouteShareView
      lang={lang}
      onApplyDays={handleApplyRouteDays}
      onOpenDetail={setDetailPlaceId}
    />
  );

  const copy = COPY[lang];

  if (showLanding) {
    return (
      <>
        <LiquidGlassFilter />
        <LandingPortal
          lang={lang}
          onChangeLang={handleChangeLang}
          onExploreKorea={() => {
            setShowLanding(false);
            handleGoOverview();
          }}
          onOpenGlobal={() => setCountryModalOpen(true)}
        />
        <CountrySelectorModal
          isOpen={countryModalOpen}
          lang={lang}
          onClose={() => setCountryModalOpen(false)}
          onSelectKorea={() => {
            setShowLanding(false);
            handleGoOverview();
          }}
          onSelectPlace={(provinceId, placeId) => {
            setShowLanding(false);
            handleSelectPlaceFromSearch(provinceId, placeId);
          }}
          onSelectProvince={(provinceId) => {
            setShowLanding(false);
            handleSelectProvince(provinceId);
          }}
        />
      </>
    );
  }

  return (
    <div className="app-shell app-reveal h-dvh flex flex-col overflow-hidden">
      <LiquidGlassFilter />
      <div aria-hidden="true" className="ambient-orb ambient-orb-1" />
      <div aria-hidden="true" className="ambient-orb ambient-orb-2" />
      <div aria-hidden="true" className="ambient-orb ambient-orb-3" />

      <Header
        lang={lang}
        onChangeLang={handleChangeLang}
        onGoLanding={handleGoLanding}
        onOpenAppInfo={() => setAppInfoOpen(true)}
        onOpenCountryModal={() => setCountryModalOpen(true)}
      />

      <GlobalSearchBar
        lang={lang}
        variant="header"
        onSelectPlace={handleSelectPlaceFromSearch}
        onSelectProvince={handleSelectProvince}
        onSelectKorea={handleGoOverview}
      />

      {isDesktop ? (
        <main className="desktop-split-shell z-[1]" data-testid="desktop-split-layout">
          {/* Desktop Left Pane: Interactive Korea & Province Exploration */}
          <div className="desktop-split-pane pt-2" data-desktop-pane="explore">
            {exploreStageStack}
          </div>

          {/* Desktop Right Pane: Route + AI Planner & Share Courses Switcher */}
          <div className="desktop-split-pane pt-2 space-y-4" data-desktop-pane="planner">
            <div className="ios-glass-dock grid grid-cols-2 gap-1.5 rounded-full p-1.5">
              <button
                type="button"
                data-desktop-tab="route"
                onClick={() => setDesktopRightTab('route')}
                className={`glass-interactive min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold ${
                  desktopRightTab === 'route'
                    ? 'ios-glass-dock lg-chip-active text-sky-900'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                <CalendarRange className="h-3.5 w-3.5 shrink-0" />
                <span>{copy.route}</span>
                {totalStops > 0 && (
                  <span className="tabular-nums rounded-full bg-sky-600/15 px-1.5 py-0.5 text-[10px] font-bold text-sky-900">
                    {totalStops}
                  </span>
                )}
              </button>
              <button
                type="button"
                data-desktop-tab="share"
                onClick={() => setDesktopRightTab('share')}
                className={`glass-interactive min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold ${
                  desktopRightTab === 'share'
                    ? 'ios-glass-dock lg-chip-active text-sky-900'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                <Share2 className="h-3.5 w-3.5 shrink-0" />
                <span>{copy.share}</span>
              </button>
            </div>

            {desktopRightTab === 'route' ? routePlannerNode : routeShareNode}
          </div>
        </main>
      ) : (
        <main
          className="tab-slide-viewport z-[1]"
          onTouchStart={(event) => {
            if (event.touches.length !== 1) return;
            const target = event.target as HTMLElement | null;
            const ignore = Boolean(
              target?.closest('input, textarea, select, .no-scrollbar, [role="dialog"]')
            );
            swipeRef.current = {
              x: event.touches[0].clientX,
              y: event.touches[0].clientY,
              axis: 'pending',
              ignore,
            };
          }}
          onTouchMove={(event) => {
            const swipe = swipeRef.current;
            if (!swipe || swipe.ignore || event.touches.length !== 1) return;

            const dx = event.touches[0].clientX - swipe.x;
            const dy = event.touches[0].clientY - swipe.y;

            if (swipe.axis === 'pending') {
              if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
              if (Math.abs(dx) > Math.abs(dy) * 1.25) {
                swipe.axis = 'horizontal';
                setIsDraggingTrack(true);
              } else {
                swipe.axis = 'vertical';
                return;
              }
            }

            if (swipe.axis !== 'horizontal') return;

            const isBlockedEdge =
              (activeTab === 'explore' && dx > 0) || (activeTab === 'share' && dx < 0);
            const damped = isBlockedEdge ? dx * 0.25 : dx;
            const maxOffset = window.innerWidth * 0.72;
            setDragOffsetPx(Math.max(-maxOffset, Math.min(maxOffset, damped)));
          }}
          onTouchEnd={(event) => {
            const swipe = swipeRef.current;
            swipeRef.current = null;
            setIsDraggingTrack(false);
            setDragOffsetPx(0);

            if (
              !swipe ||
              swipe.ignore ||
              swipe.axis === 'vertical' ||
              event.changedTouches.length !== 1
            ) {
              return;
            }

            const dx = event.changedTouches[0].clientX - swipe.x;
            const dy = event.changedTouches[0].clientY - swipe.y;
            const nextTab = resolveSwipeTargetTab(activeTab, dx, dy, 52);
            if (nextTab) {
              setActiveTab(nextTab);
            }
          }}
          onTouchCancel={() => {
            swipeRef.current = null;
            setIsDraggingTrack(false);
            setDragOffsetPx(0);
          }}
        >
          <div
            data-testid="tab-slide-track"
            className={`tab-slide-track ${isDraggingTrack ? 'is-dragging' : ''}`}
            style={{ transform: getSlideTrackTransform(activeTab, dragOffsetPx) }}
          >
            {/* Tab Panel 0: Explore */}
            <div
              data-tab-panel="explore"
              aria-hidden={activeTab !== 'explore'}
              inert={activeTab !== 'explore'}
              className="tab-slide-panel"
            >
              <div className="mx-auto w-full max-w-[1180px] px-3 pt-2 sm:px-5 sm:pt-3">
                {exploreStageStack}
              </div>
            </div>

            {/* Tab Panel 1: Route Planner + Free AI Planner */}
            <div
              data-tab-panel="route"
              aria-hidden={activeTab !== 'route'}
              inert={activeTab !== 'route'}
              className="tab-slide-panel"
            >
              <div className="mx-auto w-full max-w-[1180px] px-3 pt-2 sm:px-5 sm:pt-3">
                {routePlannerNode}
              </div>
            </div>

            {/* Tab Panel 2: Route Share & Curated Courses */}
            <div
              data-tab-panel="share"
              aria-hidden={activeTab !== 'share'}
              inert={activeTab !== 'share'}
              className="tab-slide-panel"
            >
              <div className="mx-auto w-full max-w-[1180px] px-3 pt-2 sm:px-5 sm:pt-3">
                {routeShareNode}
              </div>
            </div>
          </div>
        </main>
      )}

      <ToastBanner toast={toast} />

      <BottomNav
        lang={lang}
        activeTab={activeTab}
        totalStops={totalStops}
        onSelectTab={setActiveTab}
      />

      <PlaceDetailModal
        lang={lang}
        place={detailPlace}
        days={days}
        onClose={() => setDetailPlaceId(null)}
        onAddPlaceToDay={handleAddPlaceToDay}
        onCopyAddress={() => showToast(COPY[lang].addressCopied, 'success')}
      />

      <CalendarExportModal
        isOpen={calendarModalOpen}
        lang={lang}
        days={days}
        activeDayIdx={activeDayIdx}
        tripStartDate={tripStartDate}
        onChangeStartDate={handleChangeTripStartDate}
        onClose={() => setCalendarModalOpen(false)}
        onExportSuccess={(count) => {
          showToast(formatCopy(lang, 'calendarExportDone', { count }), 'success');
        }}
      />

      <AppInfoModal
        isOpen={appInfoOpen}
        lang={lang}
        plannerState={planner}
        onClose={() => setAppInfoOpen(false)}
        onRestoreState={handleRestorePlannerState}
        onNotify={showToast}
      />

      <CountrySelectorModal
        isOpen={countryModalOpen}
        lang={lang}
        onClose={() => setCountryModalOpen(false)}
        onSelectKorea={handleGoOverview}
        onSelectPlace={handleSelectPlaceFromSearch}
        onSelectProvince={handleSelectProvince}
      />
    </div>
  );
}
