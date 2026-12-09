import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { BottomNav } from './components/BottomNav';
import { GlobalSearchBar } from './components/GlobalSearchBar';
import { Header } from './components/Header';
import { ToastBanner, type ToastMessage } from './components/ToastBanner';
import { COPY, formatCopy, formatDayLabel } from './data/copy';
import {
  ensureAllCountriesLoaded,
  ensureCountriesForIds,
  ensureCountryLoaded,
  useCountryCacheVersion,
} from './data/countryRegistry';
import { CURATED_ROUTES } from './data/curatedRoutes';
import {
  getCountryCodeForProvince,
  getPlace,
  getPlaceName,
  getPlacesByCountry,
  getProvince,
  getProvincesByCountry,
  inferCountryCodeFromId,
} from './data/masterData';
import type {
  CountryCode,
  CuratedRouteDaySpec,
  ExploreStage,
  LanguageCode,
  PersistedPlannerState,
  RouteDay,
  RouteStop,
  TabName,
} from './types/kroute';
import { buildRouteShareUrl } from './utils/aiPlanner';
import { getWindowCityForCountry, resolveCountrySkyTheme } from './utils/aircraftWindowSolar';
import { resolveDirectEntry } from './utils/deepLink';
import { resolveSafeCountryCode, shouldUseDesktopWorkspace } from './utils/desktopWorkspace';
import { initGlassPointerPhysics } from './utils/glassPhysics';
import { getSlideTrackTransform, resolveSwipeTargetTab } from './utils/navigation';
import { DEFAULT_WEATHER_STATE, fetchCityWeather, type CityWeatherState } from './utils/openMeteoWeather';
import { optimizeDayStops } from './utils/routeOptimizer';
import {
  buildShareClipboardText,
  encodeRouteShareCode,
} from './utils/routeShareCode';
import { MAX_ROUTE_DAYS, getDefaultPlannerState, loadPlannerState, purgeAllLocalData, savePlannerState } from './utils/storage';

const AppInfoModal = lazy(() => import('./components/AppInfoModal').then((module) => ({ default: module.AppInfoModal })));
const DesktopWorkspace = lazy(() => import('./components/DesktopWorkspace').then((module) => ({ default: module.DesktopWorkspace })));
const ExploreCityStage = lazy(() => import('./components/ExploreCityStage').then((module) => ({ default: module.ExploreCityStage })));
const ExploreOverview = lazy(() => import('./components/ExploreOverview').then((module) => ({ default: module.ExploreOverview })));
const LandingPortal = lazy(() => import('./components/LandingPortal').then((module) => ({ default: module.LandingPortal })));
const PlaceDetailModal = lazy(() => import('./components/PlaceDetailModal').then((module) => ({ default: module.PlaceDetailModal })));
const RoutePlanner = lazy(() => import('./components/RoutePlanner').then((module) => ({ default: module.RoutePlanner })));
const RouteShareView = lazy(() => import('./components/RouteShareView').then((module) => ({ default: module.RouteShareView })));

function LazyPanelFallback() {
  return <div className="min-h-32 w-full animate-pulse rounded-3xl bg-white/35" aria-label="Loading content" />;
}


function useIsDesktopWorkspace(): boolean {
  const [isDesktopWs, setIsDesktopWs] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return shouldUseDesktopWorkspace(window);
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mqDesktop = window.matchMedia('(min-width: 1024px)');
    const mqStandalone = window.matchMedia('(display-mode: standalone)');
    const sync = () => setIsDesktopWs(shouldUseDesktopWorkspace(window));
    sync();
    mqDesktop.addEventListener('change', sync);
    mqStandalone.addEventListener('change', sync);
    return () => {
      mqDesktop.removeEventListener('change', sync);
      mqStandalone.removeEventListener('change', sync);
    };
  }, []);

  return isDesktopWs;
}

function hasDirectEntryIntent(): boolean {
  if (typeof window === 'undefined') return false;
  const search = window.location.search || '';
  const hash = window.location.hash || '';
  const params = new URLSearchParams(search);
  return (
    params.has('place') ||
    params.has('course') ||
    params.get('page')?.trim().toLowerCase() === 'privacy' ||
    hash.includes('KROUTE-') ||
    hash.includes('route=')
  );
}

export default function App() {
  const countryCacheVersion = useCountryCacheVersion();
  const [planner, setPlanner] = useState<PersistedPlannerState>(() => loadPlannerState());
  const [showLanding, setShowLanding] = useState(() => !hasDirectEntryIntent());
  const [activeTab, setActiveTab] = useState<TabName>('explore');
  const [exploreStage, setExploreStage] = useState<ExploreStage>('overview');
  const [selectedCityId, setSelectedCityId] = useState<string>(() =>
    planner.country === 'RU'
      ? 'RU_MOSCOW'
      : planner.country === 'JP'
        ? 'JP_TOKYO'
        : planner.country === 'SG'
          ? 'SG_MARINA'
          : planner.country === 'HK'
            ? 'HK_CENTRAL'
            : planner.country === 'MO'
              ? 'MO_OLDTOWN'
              : planner.country === 'TW'
                ? 'TW_TAIPEI'
                : planner.country === 'TH'
                  ? 'TH_BANGKOK'
                  : planner.country === 'VN'
                    ? 'VN_DANANG'
                    : planner.country === 'PH'
                      ? 'PH_CEBU'
                      : planner.country === 'AU'
                        ? 'AU_SYDNEY'
                        : planner.country === 'FR'
                          ? 'FR_PARIS'
                          : planner.country === 'IT'
                            ? 'IT_ROME'
                            : 'SEOUL'
  );
  const [citySelectionLocked, setCitySelectionLocked] = useState<boolean>(() =>
    hasDirectEntryIntent()
  );
  const [activeDistrict, setActiveDistrict] = useState<string>('ALL');
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>(() =>
    planner.country === 'RU'
      ? 'ru-msk-01'
      : planner.country === 'JP'
        ? 'jp-tyo-01'
        : planner.country === 'SG'
          ? 'sg-mar-01'
          : planner.country === 'HK'
            ? 'hk-cnt-01'
            : planner.country === 'MO'
              ? 'mo-old-01'
              : planner.country === 'TW'
                ? 'tw-tpe-01'
                : planner.country === 'TH'
                  ? 'th-bkk-01'
                  : planner.country === 'VN'
                    ? 'vn-dad-01'
                    : planner.country === 'PH'
                      ? 'ph-ceb-01'
                      : planner.country === 'AU'
                        ? 'au-syd-01'
                        : planner.country === 'FR'
                          ? 'fr-par-01'
                          : planner.country === 'IT'
                            ? 'it-rom-01'
                            : 'sl-001'
  );
  const [placeSelectionLocked, setPlaceSelectionLocked] = useState<boolean>(() =>
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('place')
  );
  const [detailPlaceId, setDetailPlaceId] = useState<string | null>(null);
  const [appInfoOpen, setAppInfoOpen] = useState(false);
  const [appInfoFocus, setAppInfoFocus] = useState<'privacy' | null>(null);
  const [headerCondensed, setHeaderCondensed] = useState(false);
  const [undoOrders, setUndoOrders] = useState<Record<string, RouteStop[]>>({});
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const isDesktopWorkspace = useIsDesktopWorkspace();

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
  const activeCountry: CountryCode = resolveSafeCountryCode(planner.country);

  const [workspaceWeather, setWorkspaceWeather] = useState<CityWeatherState>(DEFAULT_WEATHER_STATE);
  const [skyMinuteTick, setSkyMinuteTick] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setSkyMinuteTick((t) => t + 1), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const city = getWindowCityForCountry(activeCountry);
    const controller = new AbortController();
    let active = true;
    fetchCityWeather(city.lat, city.lng, { signal: controller.signal })
      .then((next) => {
        if (active) setWorkspaceWeather(next);
      })
      .catch(() => {
        if (active) setWorkspaceWeather(DEFAULT_WEATHER_STATE);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [activeCountry]);

  const activeCountrySkyTheme = useMemo(
    () => resolveCountrySkyTheme(activeCountry, new Date()),
    [activeCountry, showLanding, skyMinuteTick]
  );

  const skipNextPersistRef = useRef(false);

  // Persist planner state to localStorage on every state mutation
  useEffect(() => {
    if (skipNextPersistRef.current) {
      skipNextPersistRef.current = false;
      return;
    }
    savePlannerState(planner);
  }, [planner]);

  // Sync document language and title
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = COPY[lang].appTitle;
  }, [lang]);

  // 120fps+ GPU-composited Liquid Glass specular & elastic droplet pointer physics
  useEffect(() => initGlassPointerPhysics(), []);

  // Scroll-driven dynamic header morphing: condense on downward scroll, expand on upward/top scroll
  useEffect(() => {
    if (showLanding) {
      setHeaderCondensed(false);
      return undefined;
    }

    const lastTopByPane = new WeakMap<HTMLElement, number>();
    const onScrollCapture = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (
        !target ||
        !target.classList ||
        (!target.classList.contains('tab-slide-panel') &&
          !target.classList.contains('desktop-split-pane') &&
          !target.classList.contains('desktop-right-panel'))
      ) {
        return;
      }

      const currentTop = target.scrollTop;
      const prevTop = lastTopByPane.get(target) ?? 0;
      lastTopByPane.set(target, currentTop);
      const delta = currentTop - prevTop;

      if (currentTop <= 14) {
        setHeaderCondensed(false);
      } else if (currentTop > 32 && delta > 3) {
        setHeaderCondensed(true);
      } else if (delta < -8) {
        setHeaderCondensed(false);
      }
    };

    document.addEventListener('scroll', onScrollCapture, { capture: true, passive: true });
    return () => document.removeEventListener('scroll', onScrollCapture, { capture: true });
  }, [showLanding]);

  useEffect(() => {
    setHeaderCondensed(false);
  }, [activeTab, exploreStage]);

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

  // Hydrate initial active country, saved itinerary stop countries, and any URL deep links
  useEffect(() => {
    if (initialEntryAppliedRef.current) return;
    initialEntryAppliedRef.current = true;
    let active = true;

    const hydrateInitialState = async () => {
      const directIntent = hasDirectEntryIntent();
      const stopIds = planner.days.flatMap((d) => d.stops.map((s) => s.placeId));
      await Promise.all([
        ensureCountryLoaded(activeCountry),
        ensureCountriesForIds(stopIds),
        directIntent ? ensureAllCountriesLoaded() : Promise.resolve(),
      ]);
      if (!active || typeof window === 'undefined') return;

      const allLoadedPlaces = [
        ...getPlacesByCountry('KR'),
        ...getPlacesByCountry('JP'),
        ...getPlacesByCountry('RU'),
        ...getPlacesByCountry('SG'),
        ...getPlacesByCountry('HK'),
        ...getPlacesByCountry('MO'),
        ...getPlacesByCountry('TW'),
        ...getPlacesByCountry('TH'),
        ...getPlacesByCountry('VN'),
      ];
      const entry = resolveDirectEntry(
        window.location.search,
        window.location.hash,
        allLoadedPlaces,
        CURATED_ROUTES
      );
      if (!entry) {
        if (directIntent) setShowLanding(true);
        return;
      }

      setShowLanding(false);
      if (entry.kind === 'privacy') {
        setAppInfoFocus('privacy');
        setAppInfoOpen(true);
        return;
      }

      if (entry.kind === 'place') {
        const place = getPlace(entry.placeId);
        if (!place) return;
        const entryCountry = getCountryCodeForProvince(entry.provinceId);
        setPlanner((prev) =>
          prev.country === entryCountry ? prev : { ...prev, country: entryCountry }
        );
        setSelectedCityId(entry.provinceId);
        setActiveDistrict('ALL');
        setSelectedPlaceId(place.id);
        setPlaceSelectionLocked(true);
        setExploreStage('city');
        setActiveTab('explore');
        setDetailPlaceId(place.id);
        return;
      }

      const firstPlaceId = entry.days[0]?.[0];
      const firstPlace = firstPlaceId ? getPlace(firstPlaceId) : undefined;
      setPlanner((prev) => {
        let nextId = prev.nextDayId;
        const newDays: RouteDay[] = entry.days.slice(0, MAX_ROUTE_DAYS).map((placeIds) => {
          const day: RouteDay = {
            id: `day-${nextId}`,
            stops: placeIds.map((placeId) => ({ placeId, note: '' })),
          };
          nextId += 1;
          return day;
        });
        const entryCountry = firstPlace
          ? getCountryCodeForProvince(entry.provinceId || firstPlace.city)
          : prev.country;
        return {
          ...prev,
          country: entryCountry,
          days: newDays,
          activeDayIdx: 0,
          nextDayId: nextId,
        };
      });

      if (firstPlace) {
        const targetProvId = entry.provinceId || firstPlace.city;
        setSelectedCityId(targetProvId);
        setActiveDistrict('ALL');
        setSelectedPlaceId(firstPlace.id);
        setExploreStage('city');
      }
      setActiveTab('route');
      if (entry.kind === 'route') {
        showToast(COPY[planner.lang].shareLinkLoadedToast, 'success');
      }
    };

    void hydrateInitialState();
    return () => {
      active = false;
    };
  }, [activeCountry, planner.days, planner.lang, showToast]);

  const activeProvinces = useMemo(
    () => getProvincesByCountry(activeCountry),
    [activeCountry, countryCacheVersion]
  );

  const currentProvince = useMemo(() => {
    const prov = getProvince(selectedCityId);
    if ((prov.countryCode ?? 'KR') === activeCountry) return prov;
    return activeProvinces[0] ?? prov;
  }, [selectedCityId, activeCountry, activeProvinces, countryCacheVersion]);

  const provincePlaces = useMemo(
    () => getPlacesByCountry(activeCountry).filter((place) => place.city === currentProvince.id),
    [activeCountry, currentProvince.id, countryCacheVersion]
  );

  const activeDay: RouteDay = days[activeDayIdx] || days[0];
  const totalStops = useMemo(
    () => days.reduce((sum, day) => sum + day.stops.length, 0),
    [days]
  );

  const detailPlace = useMemo(
    () => (detailPlaceId ? getPlace(detailPlaceId) ?? null : null),
    [detailPlaceId, countryCacheVersion]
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

  const handlePurgeAllData = useCallback(async () => {
    await purgeAllLocalData();
    skipNextPersistRef.current = true;
    setPlanner(getDefaultPlannerState());
    setUndoOrders({});
    setAppInfoOpen(false);
    showToast(COPY[lang].purgeAllDataDone, 'success');
  }, [lang, showToast]);

  const handleGoOverview = useCallback(() => {
    setActiveTab('explore');
    setExploreStage('overview');
  }, []);

  const handleGoLanding = useCallback(() => {
    setDetailPlaceId(null);
    setAppInfoOpen(false);
    setAppInfoFocus(null);
    setShowLanding(true);

    // A deliberate return to the portal clears one-time deep-link parameters.
    // This prevents a refresh from immediately reopening the same shared place/course.
    const url = new URL(window.location.href);
    url.searchParams.delete('place');
    url.searchParams.delete('course');
    url.searchParams.delete('page');
    if (url.hash.includes('route=') || url.hash.includes('KROUTE-')) {
      url.hash = '';
    }
    try {
      window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // The portal still opens when browser history mutation is restricted.
    }
  }, []);

  const handleSelectCountry = useCallback((country: CountryCode) => {
    const safeCountry = resolveSafeCountryCode(country);
    const fallbackCityId =
      safeCountry === 'RU'
        ? 'RU_MOSCOW'
        : safeCountry === 'JP'
          ? 'JP_TOKYO'
          : safeCountry === 'SG'
            ? 'SG_MARINA'
            : safeCountry === 'HK'
              ? 'HK_CENTRAL'
              : safeCountry === 'MO'
                ? 'MO_OLDTOWN'
                : safeCountry === 'TW'
                  ? 'TW_TAIPEI'
                  : safeCountry === 'TH'
                    ? 'TH_BANGKOK'
                    : safeCountry === 'VN'
                      ? 'VN_DANANG'
                      : safeCountry === 'PH'
                        ? 'PH_CEBU'
                        : safeCountry === 'AU'
                          ? 'AU_SYDNEY'
                          : safeCountry === 'FR'
                            ? 'FR_PARIS'
                            : safeCountry === 'IT'
                              ? 'IT_ROME'
                              : 'SEOUL';
    const fallbackPlaceId =
      safeCountry === 'RU'
        ? 'ru-msk-01'
        : safeCountry === 'JP'
          ? 'jp-tyo-01'
          : safeCountry === 'SG'
            ? 'sg-mar-01'
            : safeCountry === 'HK'
              ? 'hk-cnt-01'
              : safeCountry === 'MO'
                ? 'mo-old-01'
                : safeCountry === 'TW'
                  ? 'tw-tpe-01'
                  : safeCountry === 'TH'
                    ? 'th-bkk-01'
                    : safeCountry === 'VN'
                      ? 'vn-dad-01'
                      : safeCountry === 'PH'
                        ? 'ph-ceb-01'
                        : safeCountry === 'AU'
                          ? 'au-syd-01'
                          : safeCountry === 'FR'
                            ? 'fr-par-01'
                            : safeCountry === 'IT'
                              ? 'it-rom-01'
                              : 'sl-001';
    const defaultProvs = getProvincesByCountry(safeCountry);
    const defaultPlaces = getPlacesByCountry(safeCountry);
    const defaultCityId = defaultProvs[0]?.id ?? fallbackCityId;
    const defaultPlaceId =
      defaultPlaces.find((p) => p.city === defaultCityId)?.id ??
      defaultPlaces[0]?.id ??
      fallbackPlaceId;

    setPlanner((prev) => ({ ...prev, country: safeCountry }));
    setSelectedCityId(defaultCityId);
    setSelectedPlaceId(defaultPlaceId);
    setActiveDistrict('ALL');
    setCitySelectionLocked(false);
    setPlaceSelectionLocked(false);
    setExploreStage('overview');
    setActiveTab('explore');
    setShowLanding(false);

    void ensureCountryLoaded(safeCountry).then((entry) => {
      const loadedCityId = entry.provinces[0]?.id ?? defaultCityId;
      const loadedPlaceId =
        entry.places.find((p) => p.city === loadedCityId)?.id ??
        entry.places[0]?.id ??
        defaultPlaceId;
      setSelectedCityId((curr) => (curr === defaultCityId ? loadedCityId : curr));
      setSelectedPlaceId((curr) => (curr === defaultPlaceId ? loadedPlaceId : curr));
    });
  }, []);

  const handleSelectProvince = useCallback((cityId: string) => {
    const nextCountry = inferCountryCodeFromId(cityId);
    const loadedPlaces = getPlacesByCountry(nextCountry);
    const firstPlace = loadedPlaces.find((p) => p.city === cityId);
    setPlanner((prev) =>
      prev.country === nextCountry ? prev : { ...prev, country: nextCountry }
    );
    setSelectedCityId(cityId);
    setCitySelectionLocked(true);
    setActiveDistrict('ALL');
    setPlaceSelectionLocked(false);
    if (firstPlace) {
      setSelectedPlaceId(firstPlace.id);
    }
    setActiveTab('explore');
    setExploreStage('city');

    if (!firstPlace) {
      void ensureCountryLoaded(nextCountry).then((entry) => {
        const asyncFirst = entry.places.find((p) => p.city === cityId);
        if (asyncFirst) {
          setSelectedPlaceId(asyncFirst.id);
        }
      });
    }
  }, []);

  const handleSelectPlaceFromSearch = useCallback((provinceId: string, placeId: string) => {
    const nextCountry = inferCountryCodeFromId(provinceId || placeId);
    setPlanner((prev) =>
      prev.country === nextCountry ? prev : { ...prev, country: nextCountry }
    );
    setSelectedCityId(provinceId);
    setCitySelectionLocked(true);
    setActiveDistrict('ALL');
    setSelectedPlaceId(placeId);
    setPlaceSelectionLocked(true);
    setActiveTab('explore');
    setExploreStage('city');
    void ensureCountryLoaded(nextCountry);
  }, []);

  const handleOpenDetail = useCallback((placeId: string) => {
    void ensureCountryLoaded(inferCountryCodeFromId(placeId));
    setDetailPlaceId(placeId);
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
    (aiDays: RouteDay[], _summary: string, _source: 'ai' | 'fallback') => {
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
      showToast(toastMessage, 'success');
    },
    [showToast]
  );

  const exploreStageStack = (
    <Suspense fallback={<LazyPanelFallback />}>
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
          country={activeCountry}
          provinces={activeProvinces}
          selectedCityId={currentProvince.id}
          citySelectionLocked={citySelectionLocked}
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
          isActiveTab={isDesktopWorkspace || activeTab === 'explore'}
          isStageActive={exploreStage === 'city'}
          placeSelectionLocked={placeSelectionLocked}
          skyTheme={activeCountrySkyTheme}
          weatherKind={workspaceWeather.kind}
          onBackOverview={() => setExploreStage('overview')}
          onSelectDistrict={handleSelectDistrict}
          onSelectPlace={(placeId) => {
            setSelectedPlaceId(placeId);
            setPlaceSelectionLocked(true);
          }}
          onAddPlaceToDay={handleAddPlaceToDay}
          onOpenDetail={handleOpenDetail}
        />
      </div>
    </div>
    </Suspense>
  );

  const handleCalendarExportSuccess = useCallback(
    (count: number) => {
      showToast(formatCopy(lang, 'calendarExportDone', { count }), 'success');
    },
    [lang, showToast]
  );

  const routePlannerNode = (
    <Suspense fallback={<LazyPanelFallback />}>
    <RoutePlanner
      lang={lang}
      activeCountry={activeCountry}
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
      onOpenDetail={handleOpenDetail}
      onGoExplore={handleGoOverview}
      tripStartDate={tripStartDate}
      onChangeTripStartDate={handleChangeTripStartDate}
      onCalendarExportSuccess={handleCalendarExportSuccess}
      onCopyShareCode={() => void handleCopyShareCode()}
      onCopyShareLink={() => void handleCopyShareLink()}
      onApplyAiItinerary={handleApplyAiItinerary}
    />
    </Suspense>
  );

  const routeShareNode = (
    <Suspense fallback={<LazyPanelFallback />}>
    <RouteShareView
      lang={lang}
      days={days}
      activeDayIdx={activeDayIdx}
      tripStartDate={tripStartDate}
      onChangeTripStartDate={handleChangeTripStartDate}
      onCalendarExportSuccess={handleCalendarExportSuccess}
      onApplyDays={handleApplyRouteDays}
      onOpenDetail={handleOpenDetail}
    />
    </Suspense>
  );

  const copy = COPY[lang];

  if (showLanding) {
    return (
      <MotionConfig reducedMotion="user">
        <Suspense fallback={<div className="h-dvh w-full bg-[#e6effa]" aria-label="Loading V.ROUTE" />}>
        <LandingPortal
          lang={lang}
          activeCountry={activeCountry}
          globePaused={Boolean(detailPlaceId) || appInfoOpen}
          onChangeLang={handleChangeLang}
          onExploreKorea={() => handleSelectCountry('KR')}
          onExploreRussia={() => handleSelectCountry('RU')}
          onExploreJapan={() => handleSelectCountry('JP')}
          onExploreSingapore={() => handleSelectCountry('SG')}
          onExploreHongKong={() => handleSelectCountry('HK')}
          onExploreMacau={() => handleSelectCountry('MO')}
          onExploreTaiwan={() => handleSelectCountry('TW')}
          onExploreThailand={() => handleSelectCountry('TH')}
          onExploreVietnam={() => handleSelectCountry('VN')}
          onExplorePhilippines={() => handleSelectCountry('PH')}
          onExploreAustralia={() => handleSelectCountry('AU')}
          onExploreFrance={() => handleSelectCountry('FR')}
          onExploreItaly={() => handleSelectCountry('IT')}
          onSelectPlace={(provinceId, placeId) => {
            setShowLanding(false);
            handleSelectPlaceFromSearch(provinceId, placeId);
          }}
          onSelectProvince={(provinceId) => {
            setShowLanding(false);
            handleSelectProvince(provinceId);
          }}
        />
        </Suspense>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
    <div
      data-sky-theme={activeCountrySkyTheme}
      data-weather-theme={workspaceWeather.kind}
      className={`app-shell app-reveal h-dvh flex flex-col overflow-clip ${
        isDesktopWorkspace ? 'is-desktop-workspace' : 'is-mobile-layout'
      }`}
    >
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
        <div className="ambient-orb ambient-orb-3" />
      </div>

      <Header
        lang={lang}
        activeCountry={activeCountry}
        condensed={headerCondensed}
        onChangeLang={handleChangeLang}
        onSelectCountry={handleSelectCountry}
        onGoLanding={handleGoLanding}
        onOpenAppInfo={() => {
          setAppInfoFocus(null);
          setAppInfoOpen(true);
        }}
      />

      <GlobalSearchBar
        lang={lang}
        variant="header"
        activeCountry={activeCountry}
        onSelectPlace={handleSelectPlaceFromSearch}
        onSelectProvince={handleSelectProvince}
        onSelectKorea={() => handleSelectCountry('KR')}
        onSelectCountry={handleSelectCountry}
      />

      {isDesktopWorkspace ? (
        <Suspense fallback={<LazyPanelFallback />}>
          <DesktopWorkspace
            lang={lang}
            activeCountry={activeCountry}
            activeProvinces={activeProvinces}
            currentProvince={currentProvince}
            provincePlaces={provincePlaces}
            activeDistrict={activeDistrict}
            selectedPlaceId={selectedPlaceId}
            days={days}
            activeDayIdx={activeDayIdx}
            canUndoOptimize={Boolean(activeDay && undoOrders[activeDay.id])}
            tripStartDate={tripStartDate}
            skyTheme={activeCountrySkyTheme}
            weatherKind={workspaceWeather.kind}
            onSelectProvince={handleSelectProvince}
            onSelectDistrict={handleSelectDistrict}
            onSelectPlace={(placeId) => {
              setSelectedPlaceId(placeId);
              setPlaceSelectionLocked(true);
            }}
            onSelectDay={handleSelectDay}
            onAddDay={handleAddDay}
            onDeleteDay={handleDeleteDay}
            onAddPlaceToDay={handleAddPlaceToDay}
            onRemoveStop={handleRemoveStop}
            onMoveStop={handleMoveStop}
            onOptimizeDay={handleOptimizeDay}
            onUndoOptimize={handleUndoOptimize}
            onUpdateStopNote={handleUpdateStopNote}
            onChangeTripStartDate={handleChangeTripStartDate}
            onCalendarExportSuccess={handleCalendarExportSuccess}
            onCopyShareCode={() => void handleCopyShareCode()}
            onCopyShareLink={() => void handleCopyShareLink()}
            onApplyAiItinerary={handleApplyAiItinerary}
            onApplyRouteDays={handleApplyRouteDays}
            onOpenGlobe={handleGoLanding}
            onOpenSettings={() => {
              setAppInfoFocus(null);
              setAppInfoOpen(true);
            }}
            onCopyAddressToast={() => showToast(COPY[lang].addressCopied, 'success')}
            deepLinkedPlaceId={detailPlaceId}
            onConsumeDeepLinkedPlace={() => setDetailPlaceId(null)}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
          />
        </Suspense>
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

            {/* Tab Panel 1: Route Planner + AI Planner */}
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

      {!isDesktopWorkspace && (
        <BottomNav
          lang={lang}
          activeTab={activeTab}
          totalStops={totalStops}
          onSelectTab={setActiveTab}
        />
      )}

      {!isDesktopWorkspace && detailPlace && (
        <Suspense fallback={null}>
          <PlaceDetailModal
            lang={lang}
            place={detailPlace}
            days={days}
            onClose={() => setDetailPlaceId(null)}
            onAddPlaceToDay={handleAddPlaceToDay}
            onCopyAddress={() => showToast(COPY[lang].addressCopied, 'success')}
          />
        </Suspense>
      )}

      {appInfoOpen && (
        <Suspense fallback={null}>
          <AppInfoModal
            isOpen={appInfoOpen}
            lang={lang}
            plannerState={planner}
            focusSection={appInfoFocus}
            onClose={() => {
              setAppInfoOpen(false);
              setAppInfoFocus(null);
            }}
            onRestoreState={handleRestorePlannerState}
            onNotify={showToast}
            onPurgeAllData={handlePurgeAllData}
          />
        </Suspense>
      )}
    </div>
    </MotionConfig>
  );
}
