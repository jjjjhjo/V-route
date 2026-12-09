import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Check, ChevronDown, Globe2, MapPin, Search, X } from 'lucide-react';
import { COPY, LANGUAGES } from '../data/copy';
import { ensureCountryLoaded, getCountryRegistryEntry, useCountryCacheVersion } from '../data/countryRegistry';
import {
  PROVINCE_SEARCH_SUMMARIES,
  SEARCH_INDEX_PLACES,
  type SearchIndexPlace,
  type SearchIndexProvince,
} from '../data/searchIndex';
import type { CountryCode, LanguageCode } from '../types/kroute';
import {
  clamp,
  classifySolarPhase,
  computeSolarPosition,
  computeTimeTransition,
  computeVisualSolarAltitude,
  formatCityLabel,
  formatMinutesHHMM,
  formatTimezoneHHMM,
  formatUtcOffset,
  getLiveLocalMinutes,
  getSkyRibbonGradient,
  getSkyThemeBucket,
  getTimezoneOffsetMinutes,
  getWindowCityForCountry,
  quinticEase,
  SEOUL_CITY,
  WINDOW_CITIES_BY_ID,
  WINDOW_COUNTRIES,
  type SkyPhase,
  type WindowCityConfig,
} from '../utils/aircraftWindowSolar';
import { IOS_SPRING, IOS_TAP_SCALE } from '../utils/motionConfig';
import { COUNTRY_CATALOG, searchGlobalIndex } from '../utils/multilingualSearch';
import {
  DEFAULT_WEATHER_STATE,
  fetchCityWeather,
  formatWeatherTelemetry,
  type CityWeatherState,
} from '../utils/openMeteoWeather';
import { AircraftWindow, type AircraftWindowFrameState } from './AircraftWindow';
import { MinimalWorldMapSvg, SHORT_COUNTRY_LABELS_KO } from './MinimalWorldMapSvg';

interface LandingPortalProps {
  lang: LanguageCode;
  activeCountry?: CountryCode;
  globePaused?: boolean;
  onChangeLang: (lang: LanguageCode) => void;
  onExploreKorea: () => void;
  onExploreRussia: () => void;
  onExploreJapan?: () => void;
  onExploreSingapore?: () => void;
  onExploreHongKong?: () => void;
  onExploreMacau?: () => void;
  onExploreTaiwan?: () => void;
  onExploreThailand?: () => void;
  onExploreVietnam?: () => void;
  onExplorePhilippines?: () => void;
  onExploreAustralia?: () => void;
  onExploreFrance?: () => void;
  onExploreItaly?: () => void;
  onSelectPlace: (provinceId: string, placeId: string) => void;
  onSelectProvince: (provinceId: string) => void;
}

const LOCALE_BY_LANG: Record<LanguageCode, string> = {
  ko: 'ko-KR',
  en: 'en-US',
  ja: 'ja-JP',
  es: 'es-ES',
  zh: 'zh-CN',
  ru: 'ru-RU',
};

const WINDOW_COPY: Record<
  LanguageCode,
  {
    kicker: string;
    myLocalLabel: string;
    vsLocal: string;
    sameTime: string;
    hourUnit: string;
    selectedRegionLabel: string;
    localDateLabel: string;
    searchLabel: string;
    searchPlaceholder: string;
    citiesGroup: string;
    placesGroup: string;
    windowAria: string;
    blindAria: string;
    ribbonAria: string;
    mapAria: string;
    enterRegionHint: string;
    phases: Record<SkyPhase, string>;
  }
> = {
  ko: {
    kicker: '현지 시각',
    myLocalLabel: '내 현지 시각',
    vsLocal: '기준 시차',
    sameTime: '동일',
    hourUnit: '시간',
    selectedRegionLabel: '선택 권역',
    localDateLabel: '현지 날짜',
    searchLabel: '검색',
    searchPlaceholder: '도시·국가·명소 검색 (예: 도쿄, 파리, 시드니)',
    citiesGroup: '도시 선택',
    placesGroup: '명소·카페 바로 탐색',
    windowAria: '항공기 객실 창문',
    blindAria: '항공기 창문 블라인드',
    ribbonAria: '0~24시 타임라인 스크러버',
    mapAria: '세계 여행지 지도',
    enterRegionHint: '워크스페이스 열기',
    phases: { day: '낮', sunset: '노을', twilight: '노을', dawn: '새벽', night: '밤' },
  },
  en: {
    kicker: 'LOCAL TIME',
    myLocalLabel: 'My local',
    vsLocal: 'TIME SHIFT',
    sameTime: 'Same',
    hourUnit: 'h',
    selectedRegionLabel: 'REGION',
    localDateLabel: 'LOCAL DATE',
    searchLabel: 'SEARCH',
    searchPlaceholder: 'Search cities, countries, or places',
    citiesGroup: 'Select city',
    placesGroup: 'Jump to place',
    windowAria: 'Aircraft cabin window',
    blindAria: 'Aircraft window shade',
    ribbonAria: '24-hour timeline scrubber',
    mapAria: 'Destination world map',
    enterRegionHint: 'Open workspace',
    phases: { day: 'Daylight', sunset: 'Sunset', twilight: 'Twilight', dawn: 'Dawn', night: 'Night' },
  },
  ja: {
    kicker: '現地時刻',
    myLocalLabel: '現在地時刻',
    vsLocal: '基準時差',
    sameTime: '時差なし',
    hourUnit: '時間',
    selectedRegionLabel: '選択エリア',
    localDateLabel: '現地日付',
    searchLabel: '検索',
    searchPlaceholder: '都市・国・スポットを検索',
    citiesGroup: '都市を選択',
    placesGroup: 'スポット詳細へ',
    windowAria: '航空機客室の窓',
    blindAria: '航空機の窓ブラインド',
    ribbonAria: '0〜24時タイムラインスク러バー',
    mapAria: '世界旅先マップ',
    enterRegionHint: 'ワークスペースを開く',
    phases: { day: '昼', sunset: '夕暮れ', twilight: '黄昏', dawn: '夜明け', night: '夜' },
  },
  es: {
    kicker: 'HORA LOCAL',
    myLocalLabel: 'Mi hora',
    vsLocal: 'DIF. HORARIA',
    sameTime: 'Igual',
    hourUnit: 'h',
    selectedRegionLabel: 'REGIÓN',
    localDateLabel: 'FECHA LOCAL',
    searchLabel: 'BUSCAR',
    searchPlaceholder: 'Buscar ciudades, países o lugares',
    citiesGroup: 'Seleccionar ciudad',
    placesGroup: 'Ir al lugar',
    windowAria: 'Ventanilla de cabina',
    blindAria: 'Persiana de la ventanilla',
    ribbonAria: 'Selector de 24 horas',
    mapAria: 'Mapa de destinos',
    enterRegionHint: 'Abrir guía',
    phases: { day: 'Día', sunset: 'Atardecer', twilight: 'Crepúsculo', dawn: 'Alba', night: 'Noche' },
  },
  zh: {
    kicker: '当地时间',
    myLocalLabel: '我的时间',
    vsLocal: '基准时差',
    sameTime: '同步',
    hourUnit: '小时',
    selectedRegionLabel: '所选区域',
    localDateLabel: '当地日期',
    searchLabel: '搜索',
    searchPlaceholder: '搜索城市、国家或景点咖啡馆',
    citiesGroup: '选择城市',
    placesGroup: '直达景点详情',
    windowAria: '飞机客舱舷窗',
    blindAria: '客舱舷窗遮阳帘',
    ribbonAria: '0~24小时时间轴滑块',
    mapAria: '目的地世界简图',
    enterRegionHint: '进入行程工作区',
    phases: { day: '白昼', sunset: '日落', twilight: '暮光', dawn: '黎明', night: '夜晚' },
  },
  ru: {
    kicker: 'МЕСТНОЕ ВРЕМЯ',
    myLocalLabel: 'Моё время',
    vsLocal: 'РАЗНИЦА',
    sameTime: 'Совпадает',
    hourUnit: 'ч',
    selectedRegionLabel: 'РЕГИОН',
    localDateLabel: 'ДАТА',
    searchLabel: 'ПОИСК',
    searchPlaceholder: 'Поиск городов, стран и мест',
    citiesGroup: 'Выбрать город',
    placesGroup: 'Перейти к месту',
    windowAria: 'Иллюминатор самолёта',
    blindAria: 'Шторка иллюминатора',
    ribbonAria: 'Шкала времени 0–24 ч',
    mapAria: 'Карта направлений',
    enterRegionHint: 'Открыть маршрут',
    phases: { day: 'День', sunset: 'Закат', twilight: 'Сумерки', dawn: 'Рассвет', night: 'Ночь' },
  },
};

interface TextSnapshot {
  hhmm: string;
  utcOffset: string;
  dateLabel: string;
  shortDateLabel: string;
  phase: SkyPhase;
  diffText: string;
  userHHMM: string;
  userPercent: number;
  destPercent: number;
}

interface TimeAnimState {
  from: number;
  delta: number;
  t0: number;
  dur: number;
}

const SKY_RIBBON_CELLS = Array.from({ length: 24 }, (_, i) => getSkyRibbonGradient(i + 0.5));

function detectBrowserTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz) {
      new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date());
      return tz;
    }
  } catch {
    // Fallback cleanly if environment restricts resolvedOptions
  }
  return 'UTC';
}

function isCafeCategoryLabel(label: string): boolean {
  const lower = label.toLowerCase();
  return (
    lower.includes('카페') ||
    lower.includes('cafe') ||
    lower.includes('디저트') ||
    lower.includes('bakery') ||
    lower.includes('coffee') ||
    lower.includes('tea')
  );
}

export function LandingPortal({
  lang,
  activeCountry,
  globePaused = false,
  onChangeLang,
  onExploreKorea,
  onExploreRussia,
  onExploreJapan,
  onExploreSingapore,
  onExploreHongKong,
  onExploreMacau,
  onExploreTaiwan,
  onExploreThailand,
  onExploreVietnam,
  onExplorePhilippines,
  onExploreAustralia,
  onExploreFrance,
  onExploreItaly,
  onSelectPlace,
  onSelectProvince,
}: LandingPortalProps) {
  const countryCacheVersion = useCountryCacheVersion();
  const copy = COPY[lang];
  const wcopy = WINDOW_COPY[lang];
  const locale = LOCALE_BY_LANG[lang];
  const currentLanguage = LANGUAGES.find((item) => item.id === lang) ?? LANGUAGES[0];
  const userTz = useMemo(() => detectBrowserTimezone(), []);

  const [selectedCity, setSelectedCity] = useState<WindowCityConfig>(() =>
    activeCountry ? getWindowCityForCountry(activeCountry) : SEOUL_CITY
  );
  const [weather, setWeather] = useState<CityWeatherState>(DEFAULT_WEATHER_STATE);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [arrivalSeq, setArrivalSeq] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [extraIndexes, setExtraIndexes] = useState<{
    places: SearchIndexPlace[];
    provinces: SearchIndexProvince[];
  }>({ places: [], provinces: [] });
  const loadedIndexesRef = useRef(false);

  const languageRef = useRef<HTMLDivElement | null>(null);
  const searchWrapRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  // Refs for smooth 60fps animation & 0~24h scrubber without React 60Hz re-renders
  const selectedCityRef = useRef<WindowCityConfig>(selectedCity);
  selectedCityRef.current = selectedCity;
  const weatherRef = useRef<CityWeatherState>(weather);
  weatherRef.current = weather;
  const langRef = useRef<LanguageCode>(lang);
  langRef.current = lang;

  const animRef = useRef<TimeAnimState | null>(null);
  const scrubMinutesRef = useRef<number | null>(null);
  const dispMinutesRef = useRef<number>(getLiveLocalMinutes(selectedCity.tz, new Date()));

  const initialDate = useMemo(() => new Date(), []);
  const initialSolar = useMemo(() => {
    const off = getTimezoneOffsetMinutes(selectedCity.tz, initialDate);
    return computeSolarPosition(
      initialDate,
      dispMinutesRef.current,
      selectedCity.lat,
      selectedCity.lng,
      off
    );
  }, [initialDate, selectedCity]);

  const initialVisualAlt = computeVisualSolarAltitude(initialSolar.alt, dispMinutesRef.current);

  const windowFrameRef = useRef<AircraftWindowFrameState>({
    solarAlt: initialVisualAlt,
    solarHa: initialSolar.ha,
    nightFactor: clamp((-3.5 - initialVisualAlt) / 9.5, 0, 1),
    isAnimating: false,
    cityLat: selectedCity.lat,
    weatherKind: weather.kind,
    cloudCover: weather.cloudCover,
    isThunderstorm: weather.isThunderstorm,
  });

  const buildSnapshot = useCallback(
    (d: Date, dispMin: number, city: WindowCityConfig, curLang: LanguageCode): TextSnapshot => {
      const wc = WINDOW_COPY[curLang];
      const loc = LOCALE_BY_LANG[curLang];
      const off = getTimezoneOffsetMinutes(city.tz, d);
      const userOff = getTimezoneOffsetMinutes(userTz, d);
      const dm = off - userOff;
      const diffHours = Math.abs(dm) / 60;
      const diffText =
        dm === 0
          ? wc.sameTime
          : `${dm > 0 ? '+' : '−'}${Number.isInteger(diffHours) ? diffHours : diffHours.toFixed(1)}${wc.hourUnit}`;

      const solar = computeSolarPosition(d, dispMin, city.lat, city.lng, off);
      const phase = classifySolarPhase(solar.alt, solar.ha, dispMin);
      const userMin = getLiveLocalMinutes(userTz, d);

      return {
        hhmm: formatMinutesHHMM(dispMin),
        utcOffset: formatUtcOffset(off),
        dateLabel: new Intl.DateTimeFormat(loc, {
          timeZone: city.tz,
          month: 'long',
          day: 'numeric',
          weekday: 'short',
        }).format(d),
        shortDateLabel: new Intl.DateTimeFormat(loc, {
          timeZone: city.tz,
          month: 'long',
          day: 'numeric',
        }).format(d),
        phase,
        diffText,
        userHHMM: formatTimezoneHHMM(userTz, d),
        userPercent: clamp((userMin / 1440) * 100, 0, 100),
        destPercent: clamp((dispMin / 1440) * 100, 0, 100),
      };
    },
    [userTz]
  );

  const [snapshot, setSnapshot] = useState<TextSnapshot>(() =>
    buildSnapshot(initialDate, dispMinutesRef.current, selectedCity, lang)
  );

  // Sync if external activeCountry prop changes
  useEffect(() => {
    if (activeCountry && selectedCityRef.current.cc !== activeCountry) {
      const next = getWindowCityForCountry(activeCountry);
      setSelectedCity(next);
      scrubMinutesRef.current = null;
      dispMinutesRef.current = getLiveLocalMinutes(next.tz, new Date());
      animRef.current = null;
    }
  }, [activeCountry]);

  // Preload real country catalog for currently viewed country so localized names stay synced
  useEffect(() => {
    void ensureCountryLoaded(selectedCity.cc);
  }, [selectedCity.cc]);

  // Fetch free Open-Meteo real-time weather for active landing city with silent fallback
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    fetchCityWeather(selectedCity.lat, selectedCity.lng, { signal: controller.signal })
      .then((nextWeather) => {
        if (!active) return;
        setWeather(nextWeather);
        weatherRef.current = nextWeather;
      })
      .catch(() => {
        if (!active) return;
        setWeather(DEFAULT_WEATHER_STATE);
        weatherRef.current = DEFAULT_WEATHER_STATE;
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedCity.id, selectedCity.lat, selectedCity.lng]);

  // Close language / search popovers on outside click or Escape
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (languageOpen && languageRef.current && !languageRef.current.contains(target)) {
        setLanguageOpen(false);
      }
      if (searchFocused && searchWrapRef.current && !searchWrapRef.current.contains(target)) {
        setSearchFocused(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLanguageOpen(false);
        setSearchFocused(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [languageOpen, searchFocused]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    };
  }, []);

  // Load remaining search indexes on first search input
  useEffect(() => {
    if (searchQuery.trim().length < 2 || loadedIndexesRef.current) return;
    loadedIndexesRef.current = true;
    let active = true;
    Promise.all([
      import('../data/countries/sgSearchIndex'),
      import('../data/countries/hkSearchIndex'),
      import('../data/countries/moSearchIndex'),
      import('../data/countries/twSearchIndex'),
      import('../data/countries/thSearchIndex'),
      import('../data/countries/vnSearchIndex'),
      import('../data/countries/phSearchIndex'),
      import('../data/countries/auSearchIndex'),
      import('../data/countries/frSearchIndex'),
      import('../data/countries/itSearchIndex'),
    ])
      .then(([sg, hk, mo, tw, th, vn, ph, au, fr, it]) => {
        if (!active) return;
        setExtraIndexes({
          places: [
            ...sg.SG_SEARCH_INDEX_PLACES,
            ...hk.HK_SEARCH_INDEX_PLACES,
            ...mo.MO_SEARCH_INDEX_PLACES,
            ...tw.TW_SEARCH_INDEX_PLACES,
            ...th.TH_SEARCH_INDEX_PLACES,
            ...vn.VN_SEARCH_INDEX_PLACES,
            ...ph.PH_SEARCH_INDEX_PLACES,
            ...au.AU_SEARCH_INDEX_PLACES,
            ...fr.FR_SEARCH_INDEX_PLACES,
            ...it.IT_SEARCH_INDEX_PLACES,
          ],
          provinces: [
            ...sg.SG_PROVINCE_SEARCH_SUMMARIES,
            ...hk.HK_PROVINCE_SEARCH_SUMMARIES,
            ...mo.MO_PROVINCE_SEARCH_SUMMARIES,
            ...tw.TW_PROVINCE_SEARCH_SUMMARIES,
            ...th.TH_PROVINCE_SEARCH_SUMMARIES,
            ...vn.VN_PROVINCE_SEARCH_SUMMARIES,
            ...ph.PH_PROVINCE_SEARCH_SUMMARIES,
            ...au.AU_PROVINCE_SEARCH_SUMMARIES,
            ...fr.FR_PROVINCE_SEARCH_SUMMARIES,
            ...it.IT_PROVINCE_SEARCH_SUMMARIES,
          ],
        });
      })
      .catch(() => {
        // Keep base index operational if a chunk fails
      });
    return () => {
      active = false;
    };
  }, [searchQuery]);

  // Unified soft-motion time + solar + 3D sky RAF loop
  useEffect(() => {
    let rafId = 0;
    let lastUiSync = 0;

    const tick = (now: number) => {
      const d = new Date();
      const city = selectedCityRef.current;
      const curLang = langRef.current;
      const anim = animRef.current;

      let m: number;
      if (scrubMinutesRef.current !== null) {
        m = scrubMinutesRef.current;
      } else if (anim) {
        const p = Math.min(1, (now - anim.t0) / anim.dur);
        const e = quinticEase(p);
        m = anim.from + anim.delta * e;
        if (p >= 1) {
          animRef.current = null;
        }
      } else {
        m = getLiveLocalMinutes(city.tz, d);
      }

      const disp = ((m % 1440) + 1440) % 1440;
      dispMinutesRef.current = disp;

      const off = getTimezoneOffsetMinutes(city.tz, d);
      const solar = computeSolarPosition(d, disp, city.lat, city.lng, off);
      const visualAlt = computeVisualSolarAltitude(solar.alt, disp);

      const curWeather = weatherRef.current;
      windowFrameRef.current = {
        solarAlt: visualAlt,
        solarHa: solar.ha,
        nightFactor: clamp((-3.5 - visualAlt) / 9.5, 0, 1),
        isAnimating: Boolean(animRef.current),
        cityLat: city.lat,
        weatherKind: curWeather.kind,
        cloudCover: curWeather.cloudCover,
        isThunderstorm: curWeather.isThunderstorm,
      };

      if (now - lastUiSync > 90) {
        lastUiSync = now;
        const nextSnap = buildSnapshot(d, disp, city, curLang);
        setSnapshot((prev) => {
          if (
            prev.hhmm === nextSnap.hhmm &&
            prev.utcOffset === nextSnap.utcOffset &&
            prev.dateLabel === nextSnap.dateLabel &&
            prev.phase === nextSnap.phase &&
            prev.diffText === nextSnap.diffText &&
            prev.userHHMM === nextSnap.userHHMM &&
            Math.abs(prev.destPercent - nextSnap.destPercent) < 0.08
          ) {
            return prev;
          }
          return nextSnap;
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [buildSnapshot]);

  // Force immediate snapshot sync when language or selected city changes
  useEffect(() => {
    setSnapshot(buildSnapshot(new Date(), dispMinutesRef.current, selectedCity, lang));
  }, [lang, selectedCity, buildSnapshot]);

  const selectWindowCity = useCallback((nextCity: WindowCityConfig) => {
    if (!nextCity) return;
    scrubMinutesRef.current = null;
    if (nextCity.id === selectedCityRef.current.id) return;
    const now = new Date();
    const from = dispMinutesRef.current;
    const target = getLiveLocalMinutes(nextCity.tz, now);
    const { deltaMinutes, durationMs } = computeTimeTransition(from, target);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || durationMs === 0) {
      animRef.current = null;
      dispMinutesRef.current = target;
    } else {
      animRef.current = {
        from,
        delta: deltaMinutes,
        t0: performance.now(),
        dur: durationMs,
      };
    }

    selectedCityRef.current = nextCity;
    setSelectedCity(nextCity);
    setArrivalSeq((seq) => seq + 1);
  }, []);

  const handleEnterWith = useCallback(
    (callback: () => void) => {
      if (isExiting) return;
      setIsExiting(true);
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        callback();
        return;
      }
      exitTimerRef.current = window.setTimeout(callback, 220);
    },
    [isExiting]
  );

  const handleExploreCountryWorkspace = useCallback(
    (code: CountryCode) => {
      const handlerMap: Record<CountryCode, (() => void) | undefined> = {
        KR: onExploreKorea,
        RU: onExploreRussia,
        JP: onExploreJapan,
        SG: onExploreSingapore,
        HK: onExploreHongKong,
        MO: onExploreMacau,
        TW: onExploreTaiwan,
        TH: onExploreThailand,
        VN: onExploreVietnam,
        PH: onExplorePhilippines,
        AU: onExploreAustralia,
        FR: onExploreFrance,
        IT: onExploreItaly,
      };
      const fn = handlerMap[code];
      if (fn) {
        fn();
      } else {
        onSelectProvince(getWindowCityForCountry(code).id);
      }
    },
    [
      onExploreAustralia,
      onExploreFrance,
      onExploreHongKong,
      onExploreItaly,
      onExploreJapan,
      onExploreKorea,
      onExploreMacau,
      onExplorePhilippines,
      onExploreRussia,
      onExploreSingapore,
      onExploreTaiwan,
      onExploreThailand,
      onExploreVietnam,
      onSelectProvince,
    ]
  );

  const handleWorldMapPinClick = useCallback(
    (code: CountryCode) => {
      if (code === selectedCityRef.current.cc) {
        handleEnterWith(() => handleExploreCountryWorkspace(code));
      } else {
        selectWindowCity(getWindowCityForCountry(code));
      }
    },
    [handleEnterWith, handleExploreCountryWorkspace, selectWindowCity]
  );

  // Interactive 0~24h timeline scrubber handler
  const handleScrubMinutes = useCallback(
    (minutesValue: number) => {
      const clamped = clamp(minutesValue, 0, 1439);
      animRef.current = null;
      scrubMinutesRef.current = clamped;
      dispMinutesRef.current = clamped;
      const now = new Date();
      const city = selectedCityRef.current;
      const curWeather = weatherRef.current;
      const off = getTimezoneOffsetMinutes(city.tz, now);
      const solar = computeSolarPosition(now, clamped, city.lat, city.lng, off);
      const visualAlt = computeVisualSolarAltitude(solar.alt, clamped);
      windowFrameRef.current = {
        solarAlt: visualAlt,
        solarHa: solar.ha,
        nightFactor: clamp((-3.5 - visualAlt) / 9.5, 0, 1),
        isAnimating: false,
        cityLat: city.lat,
        weatherKind: curWeather.kind,
        cloudCover: curWeather.cloudCover,
        isThunderstorm: curWeather.isThunderstorm,
      };
      setSnapshot(buildSnapshot(now, clamped, city, langRef.current));
    },
    [buildSnapshot]
  );

  // Live registry lookup for active country localized names
  const registryEntry = useMemo(
    () => getCountryRegistryEntry(selectedCity.cc),
    [selectedCity.cc, countryCacheVersion]
  );

  const provinceMap = useMemo(() => {
    const map = new Map<string, (typeof registryEntry.provinces)[number]>();
    for (const prov of registryEntry.provinces) {
      map.set(prov.id, prov);
    }
    return map;
  }, [registryEntry]);

  const activeProvinceObj = provinceMap.get(selectedCity.id);
  const activeCityLabel = formatCityLabel(selectedCity, lang, activeProvinceObj);
  const activeCountryLabel = useMemo(() => {
    if (lang === 'ko' && SHORT_COUNTRY_LABELS_KO[selectedCity.cc]) {
      return SHORT_COUNTRY_LABELS_KO[selectedCity.cc]!;
    }
    const cat = COUNTRY_CATALOG.find((item) => item.id === selectedCity.cc);
    return cat?.labelByLang[lang] || cat?.labelByLang.en || selectedCity.cc;
  }, [lang, selectedCity.cc]);

  // Search results combining Window Cities/Countries + Multilingual Place Index
  const searchablePlaces = useMemo(
    () => [...SEARCH_INDEX_PLACES, ...extraIndexes.places],
    [extraIndexes.places]
  );
  const searchableProvinces = useMemo(
    () => [...PROVINCE_SEARCH_SUMMARIES, ...extraIndexes.provinces],
    [extraIndexes.provinces]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim();
    if (!q)
      return {
        windowCities: [] as WindowCityConfig[],
        places: [] as ReturnType<typeof searchGlobalIndex>['places'],
      };

    const qLower = q.toLocaleLowerCase(locale);
    const matchedCities: WindowCityConfig[] = [];
    const seen = new Set<string>();

    for (const country of WINDOW_COUNTRIES) {
      const cat = COUNTRY_CATALOG.find((c) => c.id === country.code);
      const cName = cat?.labelByLang[lang] || cat?.labelByLang.en || country.code;
      const cAliases = cat
        ? [cName, cat.labelByLang.ko, cat.labelByLang.en, ...cat.aliases].join(' ')
        : cName;
      for (const city of country.cities) {
        const hay = `${city.labelKo} ${city.labelEn} ${city.fullKo} ${city.fullEn} ${city.id} ${cAliases}`.toLocaleLowerCase(
          locale
        );
        if (hay.includes(qLower) && !seen.has(city.id)) {
          seen.add(city.id);
          matchedCities.push(city);
        }
      }
    }

    const indexHits = searchGlobalIndex(q, searchablePlaces, searchableProvinces, lang, 8);
    for (const hit of indexHits.provinces) {
      const wc = WINDOW_CITIES_BY_ID[hit.province.id];
      if (wc && !seen.has(wc.id)) {
        seen.add(wc.id);
        matchedCities.push(wc);
      }
    }
    for (const ch of indexHits.countries) {
      const def = getWindowCityForCountry(ch.id);
      if (!seen.has(def.id)) {
        seen.add(def.id);
        matchedCities.unshift(def);
      }
    }

    return {
      windowCities: matchedCities.slice(0, 8),
      places: indexHits.places.slice(0, 6),
    };
  }, [searchQuery, locale, lang, searchablePlaces, searchableProvinces]);

  const showSearchPanel =
    searchQuery.trim().length > 0 &&
    (searchFocused || searchResults.windowCities.length > 0 || searchResults.places.length > 0);
  const skyTheme = getSkyThemeBucket(snapshot.phase);
  const weatherTelemetry = formatWeatherTelemetry(weather, lang);
  const nightClearFactor = useMemo(() => {
    if (skyTheme !== 'night' || weather.kind === 'rain' || weather.kind === 'snow') {
      return 0;
    }
    const t = clamp((weather.cloudCover - 0.46) / 0.38, 0, 1);
    const smooth = t * t * (3 - 2 * t);
    return clamp(1 - smooth, 0, 1);
  }, [skyTheme, weather.cloudCover, weather.kind]);
  const isHighLatAurora = Math.abs(selectedCity.lat) >= 50 ? 1 : 0;

  return (
    <main
      data-sky-theme={skyTheme}
      data-weather-theme={weather.kind}
      style={
        {
          '--night-clear': nightClearFactor.toFixed(3),
          '--is-aurora': String(isHighLatAurora),
        } as CSSProperties
      }
      className={`vroute-landing-root fixed inset-0 z-[70] h-[100dvh] w-full overflow-y-auto overflow-x-hidden transition-opacity duration-300 ${
        isExiting ? 'opacity-0' : 'opacity-100'
      }`}
      data-testid="landing-portal"
      aria-label="V.ROUTE"
    >
      {/* Ambient Night Backdrop Layer: twinkling stars, aurora / Milky Way nebula & bottom city bokeh */}
      <div
        className="vroute-night-atmosphere pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="vroute-bg-stars-far" />
        <div className="vroute-bg-stars-near" />
        <div className="vroute-bg-aurora" />
        <div className="vroute-bg-milkyway" />
        <div className="vroute-bg-city-bokeh" />
      </div>

      <div className="vroute-landing-wrap relative z-10">
        {/* Top HUD Bar */}
        <header className="flex items-center justify-between gap-2">
          <div className="vroute-landing-pill">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full overflow-hidden border border-[var(--vw-line)] bg-[#0f172a]">
              <img src="/icon.svg" alt="V.ROUTE" className="h-full w-full object-cover" />
            </span>
            <b className="font-bold tracking-tight text-[var(--vw-ink)]">V.ROUTE</b>
          </div>

          <div className="relative shrink-0" ref={languageRef}>
            <motion.button
              type="button"
              data-motion="true"
              whileTap={{ scale: IOS_TAP_SCALE }}
              transition={IOS_SPRING}
              aria-label={copy.language}
              aria-haspopup="listbox"
              aria-expanded={languageOpen}
              onClick={() => setLanguageOpen((open) => !open)}
              className="vroute-landing-pill cursor-pointer hover:border-[#38BDF8]/50 transition-colors"
            >
              <Globe2 className="h-3.5 w-3.5 shrink-0 text-[var(--vw-sky)]" />
              <span>{currentLanguage.label}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 text-[var(--vw-muted)] transition-transform duration-200 ${
                  languageOpen ? 'rotate-180' : ''
                }`}
              />
            </motion.button>

            <motion.div
              role="listbox"
              aria-label={copy.language}
              aria-hidden={!languageOpen}
              inert={!languageOpen}
              initial={false}
              animate={
                languageOpen ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: -6, scale: 0.97 }
              }
              transition={IOS_SPRING}
              style={{ pointerEvents: languageOpen ? 'auto' : 'none', transformOrigin: 'top right' }}
              className="vroute-popover-themed absolute right-0 top-full mt-2 w-44 p-1.5 z-50"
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
                    className={`flex min-h-[40px] w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-[13px] cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#38BDF8]/18 text-[var(--vw-sky)] font-semibold'
                        : 'text-[var(--vw-ink)] hover:bg-[var(--vw-hover-tint)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {selected && <Check className="h-3.5 w-3.5 shrink-0 text-[var(--vw-sky)]" />}
                  </button>
                );
              })}
            </motion.div>
          </div>
        </header>

        {/* Main Hero Stage: Fixed 3D Aircraft Window + Right Time & Summary */}
        <section className="vroute-landing-stage">
          <AircraftWindow
            arrivalSeq={arrivalSeq}
            paused={isExiting || globePaused}
            frameRef={windowFrameRef}
            skyTheme={skyTheme}
            weatherKind={weather.kind}
            ariaLabel={wcopy.windowAria}
            blindAriaLabel={wcopy.blindAria}
          />

          <div className="flex flex-col gap-3 min-w-0">
            {/* Clickable Country · Region Title Area -> enters detailed travel workspace */}
            <button
              type="button"
              data-testid="enter-country-cta"
              title={wcopy.enterRegionHint}
              onClick={() => handleEnterWith(() => onSelectProvince(selectedCity.id))}
              className="group flex items-center justify-between gap-2 text-left rounded-2xl -mx-2 px-2 py-1.5 transition-colors hover:bg-[var(--vw-hover-tint)] cursor-pointer"
            >
              <h1 className="m-0 text-[clamp(22px,3.8vw,30px)] font-bold tracking-[-0.02em] text-[var(--vw-ink)] group-hover:text-[var(--vw-sky)] transition-colors text-balance">
                {activeCountryLabel}{' '}
                <span className="font-normal text-[var(--vw-muted)]" aria-hidden="true">
                  ·
                </span>{' '}
                {activeCityLabel}
              </h1>
              <ArrowUpRight
                className="h-5 w-5 shrink-0 text-[var(--vw-muted)] group-hover:text-[var(--vw-sky)] transition-colors"
                aria-hidden="true"
              />
            </button>

            <div className="font-mono-meta text-[11px] text-[var(--vw-muted)]">
              {snapshot.dateLabel}
            </div>

            <div className="font-mono-meta text-[10px] text-[var(--vw-sky)] font-semibold">
              {wcopy.kicker}
            </div>

            <div className="flex items-baseline gap-2.5">
              <b
                data-testid="window-local-time"
                className="text-[clamp(56px,8.2vw,92px)] font-extralight tracking-[-0.04em] leading-[0.9] tabular-nums text-[var(--vw-ink)]"
              >
                {snapshot.hhmm}
              </b>
              <small className="font-mono-meta text-[11px] text-[var(--vw-muted)] normal-case">
                {snapshot.utcOffset}
              </small>
            </div>

            <p className="m-0 text-sm text-[var(--vw-ink)]/85 font-medium tabular-nums">
              {activeCityLabel} · {wcopy.phases[snapshot.phase]} ·{' '}
              <span className="text-[var(--vw-muted)] font-normal">{weatherTelemetry}</span>
            </p>

            {/* Interactive 0~24h Timeline Scrubber */}
            <div className="vroute-sky-ribbon" aria-label={wcopy.ribbonAria}>
              <div className="vroute-sky-bar">
                {SKY_RIBBON_CELLS.map((bg, idx) => (
                  <span key={idx} style={{ background: bg }} />
                ))}
              </div>
              <input
                type="range"
                min={0}
                max={1439}
                step={1}
                value={Math.round(dispMinutesRef.current)}
                aria-label={wcopy.ribbonAria}
                data-testid="timeline-scrubber"
                onChange={(e) => handleScrubMinutes(Number(e.target.value))}
                className="vroute-sky-scrubber-input"
              />
              <span
                className="vroute-sky-mk is-seoul"
                style={{
                  left: `${snapshot.userPercent}%`,
                  transform:
                    snapshot.userPercent < 14
                      ? 'translateX(0%)'
                      : snapshot.userPercent > 82
                        ? 'translateX(-100%)'
                        : 'translateX(-50%)',
                }}
              >
                {wcopy.myLocalLabel} {snapshot.userHHMM} ▼
              </span>
              <span
                className="vroute-sky-mk is-dest"
                style={{
                  left: `${snapshot.destPercent}%`,
                  transform:
                    snapshot.destPercent < 14
                      ? 'translateX(0%)'
                      : snapshot.destPercent > 82
                        ? 'translateX(-100%)'
                        : 'translateX(-50%)',
                }}
              >
                {snapshot.destPercent > 82
                  ? `${activeCityLabel} ${snapshot.hhmm} ▲`
                  : `▲ ${activeCityLabel} ${snapshot.hhmm}`}
              </span>
              <div className="vroute-sky-axis" aria-hidden="true">
                <span>0</span>
                <span>6</span>
                <span>12</span>
                <span>18</span>
                <span>24</span>
              </div>
            </div>

            {/* 3-Column Hairline Summary Grid (기준 시차 · 선택 권역 · 현지 날짜) */}
            <div className="grid grid-cols-3 border border-[var(--vw-line)] rounded-[14px] divide-x divide-[var(--vw-line)] bg-[var(--vw-card-sub)] transition-colors">
              <div className="min-w-0 px-3 py-2.5">
                <small className="block font-mono-meta text-[9px] text-[var(--vw-muted)] mb-1 truncate">
                  {wcopy.vsLocal}
                </small>
                <b className="text-[14px] font-semibold tabular-nums whitespace-nowrap text-[var(--vw-ink)]">
                  {snapshot.diffText}
                </b>
              </div>
              <div className="min-w-0 px-3 py-2.5">
                <small className="block font-mono-meta text-[9px] text-[var(--vw-muted)] mb-1 truncate">
                  {wcopy.selectedRegionLabel}
                </small>
                <b className="text-[14px] font-semibold whitespace-nowrap text-[var(--vw-sky)] truncate block">
                  {activeCityLabel}
                </b>
              </div>
              <div className="min-w-0 px-3 py-2.5">
                <small className="block font-mono-meta text-[9px] text-[var(--vw-muted)] mb-1 truncate">
                  {wcopy.localDateLabel}
                </small>
                <b className="text-[14px] font-semibold tabular-nums whitespace-nowrap text-[var(--vw-ink)] truncate block">
                  {snapshot.shortDateLabel}
                </b>
              </div>
            </div>
          </div>
        </section>

        {/* Simple Geometric Polygon Flat World Map SVG */}
        <MinimalWorldMapSvg
          lang={lang}
          activeCountry={selectedCity.cc}
          skyTheme={skyTheme}
          onSelectCountryPin={handleWorldMapPinClick}
          ariaLabel={wcopy.mapAria}
        />

        {/* Multilingual Search Bar */}
        <div ref={searchWrapRef} data-testid="modal-global-search" className="flex flex-col gap-2">
          <label className="vroute-landing-search">
            <Search className="h-4 w-4 shrink-0 text-[var(--vw-sky)]" aria-hidden="true" />
            <span className="font-mono-meta text-[10px] text-[var(--vw-muted)] shrink-0">
              {wcopy.searchLabel}
            </span>
            <input
              ref={searchInputRef}
              type="search"
              data-testid="modal-search-input"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setSearchFocused(true);
              }}
              placeholder={wcopy.searchPlaceholder}
              aria-label={wcopy.searchPlaceholder}
              autoComplete="off"
              className="flex-1 min-w-0 bg-transparent border-0 outline-0 text-[15px] text-[var(--vw-ink)] placeholder:text-[var(--vw-muted)] [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                data-testid="modal-search-clear"
                aria-label={copy.globalSearchClear}
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--vw-muted)] hover:bg-[var(--vw-hover-tint)] hover:text-[var(--vw-ink)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </label>

          {showSearchPanel && (
            <div
              data-testid="modal-search-results"
              aria-live="polite"
              className="vroute-search-results-anim flex flex-col gap-2 px-1"
            >
              {searchResults.windowCities.length === 0 && searchResults.places.length === 0 ? (
                <span className="text-xs text-[var(--vw-muted)] px-2">{copy.globalSearchNoMatch}</span>
              ) : (
                <>
                  {searchResults.windowCities.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono-meta text-[9px] text-[var(--vw-sky)] font-semibold mr-1">
                        {wcopy.citiesGroup}
                      </span>
                      {searchResults.windowCities.map((city) => {
                        const cat = COUNTRY_CATALOG.find((c) => c.id === city.cc);
                        const cName =
                          lang === 'ko' && SHORT_COUNTRY_LABELS_KO[city.cc]
                            ? SHORT_COUNTRY_LABELS_KO[city.cc]!
                            : cat?.labelByLang[lang] || cat?.labelByLang.en || city.cc;
                        const cLabel = formatCityLabel(city, lang);
                        return (
                          <button
                            key={city.id}
                            type="button"
                            data-search-province={city.id}
                            onClick={() => {
                              selectWindowCity(city);
                              setSearchQuery('');
                              setSearchFocused(false);
                            }}
                            className="vroute-search-chip"
                          >
                            <span>
                              {cName} · {cLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {searchResults.places.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono-meta text-[9px] text-[var(--vw-muted)] mr-1">
                        {wcopy.placesGroup}
                      </span>
                      {searchResults.places.map((hit) => {
                        const isCafe = isCafeCategoryLabel(`${hit.dualLabel} ${hit.matchedTerm}`);
                        return (
                          <button
                            key={hit.place.id}
                            type="button"
                            data-search-place={hit.place.id}
                            onClick={() => {
                              setSearchQuery('');
                              setSearchFocused(false);
                              handleEnterWith(() =>
                                onSelectPlace(hit.place.provinceCode, hit.place.id)
                              );
                            }}
                            className="vroute-search-chip"
                          >
                            <MapPin
                              className={`h-3 w-3 shrink-0 ${
                                isCafe ? 'text-[#EA580C]' : 'text-[#0284C7]'
                              }`}
                              aria-hidden="true"
                            />
                            <span>{hit.dualLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
