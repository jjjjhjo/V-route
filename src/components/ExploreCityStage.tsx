import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Check, Coffee, Compass, LoaderCircle, MapPin, Plus, Sparkles } from 'lucide-react';
import { COPY, formatCopy, formatDayLabel } from '../data/copy';
import {
  getPlaceCategory,
  getPlaceHighlight,
  getPlaceName,
  getPlaceSecondaryName,
  getProvinceLabel,
} from '../data/masterData';
import { polygonToPath, type ProvinceGeoShape } from '../utils/geoProjector';
import { buildSingaporeRegionShape } from '../data/singaporeGeo';
import { buildHongKongRegionShape } from '../data/hongKongGeo';
import { buildMacauRegionShape } from '../data/macauGeo';
import { buildTaiwanRegionShape } from '../data/taiwanGeo';
import { buildThailandRegionShape } from '../data/thailandGeo';
import { buildVietnamRegionShape } from '../data/vietnamGeo';
import { buildPhilippinesRegionShape } from '../data/philippinesGeo';
import { isCafePlace } from '../utils/aiPlanner';
import {
  isPlaceRecommendedForAtmosphere,
  type SkyThemeBucket,
} from '../utils/aircraftWindowSolar';
import {
  computeBridgePaths,
  computePinRatioX,
  getProvincePlacePositions,
} from '../utils/mapGeometry';
import { IOS_SPRING } from '../utils/motionConfig';
import type { WeatherKind } from '../utils/openMeteoWeather';
import { RussiaVectorMap } from './RussiaVectorMap';
import type { LanguageCode, PlaceItem, ProvinceItem, RouteDay } from '../types/kroute';

type CategoryFilter = 'ALL' | 'ATTRACTIONS' | 'CAFES';
const DEFAULT_CITY_VIEWBOX = { width: 360, height: 250 };

interface ExploreCityStageProps {
  lang: LanguageCode;
  province: ProvinceItem;
  provincePlaces: PlaceItem[];
  activeDistrict: string;
  selectedPlaceId: string;
  activeDay: RouteDay;
  activeDayIdx: number;
  isActiveTab?: boolean;
  isStageActive?: boolean;
  placeSelectionLocked?: boolean;
  skyTheme?: SkyThemeBucket;
  weatherKind?: WeatherKind;
  onBackOverview: () => void;
  onSelectDistrict: (districtId: string) => void;
  onSelectPlace: (placeId: string) => void;
  onAddPlaceToDay: (placeId: string, dayIdx: number) => void;
  onOpenDetail: (placeId: string) => void;
}

const INSET_ISLAND_LABELS: Record<string, Record<LanguageCode, string>> = {
  'gb-007b': {
    ko: '울릉도',
    en: 'Ulleungdo',
    ja: '鬱陵島',
    es: 'Ulleungdo',
    zh: '郁陵岛',
    ru: 'Уллындо',
  },
  'gb-007c': {
    ko: '독도',
    en: 'Dokdo',
    ja: '独島（トクト）',
    es: 'Dokdo',
    zh: '独岛',
    ru: 'Токто',
  },
};

function estimateSvgLabelWidth(text: string, fontSize: number): number {
  let width = 0;
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code >= 0x3000) {
      width += fontSize * 0.94;
    } else if (ch === ' ') {
      width += fontSize * 0.34;
    } else {
      width += fontSize * 0.56;
    }
  }
  return Math.max(24, width + 6);
}

interface LabelPlacement {
  dx: number;
  dy: number;
  anchor: 'start' | 'middle' | 'end';
}

export function ExploreCityStage({
  lang,
  province,
  provincePlaces,
  activeDistrict,
  selectedPlaceId,
  activeDay,
  activeDayIdx,
  isActiveTab = true,
  isStageActive = true,
  placeSelectionLocked = false,
  skyTheme = 'day',
  weatherKind = 'clear',
  onBackOverview,
  onSelectDistrict,
  onSelectPlace,
  onAddPlaceToDay,
  onOpenDetail,
}: ExploreCityStageProps) {
  const copy = COPY[lang];
  const isRussia = province.countryCode === 'RU' || province.id.startsWith('RU_');
  const isJapan = province.countryCode === 'JP' || province.id.startsWith('JP_');
  const isSingapore = province.countryCode === 'SG' || province.id.startsWith('SG_');
  const isHongKong = province.countryCode === 'HK' || province.id.startsWith('HK_');
  const isMacau = province.countryCode === 'MO' || province.id.startsWith('MO_');
  const isTaiwan = province.countryCode === 'TW' || province.id.startsWith('TW_');
  const isThailand = province.countryCode === 'TH' || province.id.startsWith('TH_');
  const isVietnam = province.countryCode === 'VN' || province.id.startsWith('VN_');
  const isPhilippines = province.countryCode === 'PH' || province.id.startsWith('PH_');
  const isAustralia = province.countryCode === 'AU' || province.id.startsWith('AU_');
  const isFrance = province.countryCode === 'FR' || province.id.startsWith('FR_');
  const isItaly = province.countryCode === 'IT' || province.id.startsWith('IT_');
  const dayLabel = formatDayLabel(lang, activeDayIdx + 1);
  const addedInDaySet = useMemo(() => new Set(activeDay.stops.map((s) => s.placeId)), [activeDay]);

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('ALL');
  const [hoveredPlaceId, setHoveredPlaceId] = useState<string | null>(null);
  const [hasLockedPlace, setHasLockedPlace] = useState(placeSelectionLocked);
  const [krShapes, setKrShapes] = useState<Record<string, ProvinceGeoShape> | null>(null);
  const [jpShapes, setJpShapes] = useState<Record<string, ProvinceGeoShape> | null>(null);

  useEffect(() => {
    let active = true;
    const isKorea =
      !isRussia &&
      !isJapan &&
      !isSingapore &&
      !isHongKong &&
      !isMacau &&
      !isTaiwan &&
      !isThailand &&
      !isVietnam &&
      !isPhilippines &&
      !isAustralia &&
      !isFrance &&
      !isItaly;
    if (isKorea && !krShapes) {
      void import('../data/provinceGeo').then((mod) => {
        if (active) setKrShapes(mod.PROVINCE_GEO_SHAPES);
      });
    } else if (isJapan && !jpShapes) {
      void import('../data/japanGeo').then((mod) => {
        if (active) setJpShapes(mod.JAPAN_PROVINCE_SHAPES);
      });
    }
    return () => {
      active = false;
    };
  }, [
    isRussia,
    isJapan,
    isSingapore,
    isHongKong,
    isMacau,
    isTaiwan,
    isThailand,
    isVietnam,
    isPhilippines,
    isAustralia,
    isFrance,
    isItaly,
    krShapes,
    jpShapes,
  ]);

  useEffect(() => {
    setCategoryFilter('ALL');
    setHoveredPlaceId(null);
  }, [province.id]);

  useEffect(() => {
    setHasLockedPlace(placeSelectionLocked);
  }, [province.id, placeSelectionLocked]);

  useEffect(() => {
    if (!selectedPlaceId || categoryFilter === 'ALL') return;
    const picked = provincePlaces.find((p) => p.id === selectedPlaceId);
    if (!picked) return;
    const isCafe = isCafePlace(picked);
    if ((categoryFilter === 'CAFES' && !isCafe) || (categoryFilter === 'ATTRACTIONS' && isCafe)) {
      setCategoryFilter('ALL');
    }
  }, [selectedPlaceId, provincePlaces, categoryFilter]);

  const matchesCategory = useCallback(
    (place: PlaceItem) => {
      if (categoryFilter === 'ALL') return true;
      const cafe = isCafePlace(place);
      return categoryFilter === 'CAFES' ? cafe : !cafe;
    },
    [categoryFilter]
  );

  const cityFilters = useMemo(() => {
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

  const filteredPlaces = useMemo(() => {
    return provincePlaces.filter((place) => {
      const districtOk =
        activeDistrict === 'ALL' ||
        place.cityKo === activeDistrict ||
        place.district === activeDistrict;
      return districtOk && matchesCategory(place);
    });
  }, [provincePlaces, activeDistrict, matchesCategory]);

  const selectedPlace = useMemo(() => {
    return (
      filteredPlaces.find((p) => p.id === selectedPlaceId) ||
      provincePlaces.find((p) => p.id === selectedPlaceId) ||
      filteredPlaces[0] ||
      provincePlaces[0]
    );
  }, [filteredPlaces, provincePlaces, selectedPlaceId]);

  const activePlace = useMemo(() => {
    if (!hasLockedPlace && hoveredPlaceId) {
      const hovered =
        filteredPlaces.find((p) => p.id === hoveredPlaceId) ||
        provincePlaces.find((p) => p.id === hoveredPlaceId);
      if (hovered) return hovered;
    }
    return selectedPlace;
  }, [hasLockedPlace, hoveredPlaceId, filteredPlaces, provincePlaces, selectedPlace]);

  const singaporeShapes = useMemo(() => {
    const shape = isSingapore ? buildSingaporeRegionShape(provincePlaces) : undefined;
    return shape ? { [province.id]: shape } : null;
  }, [isSingapore, province.id, provincePlaces]);
  const hongKongShapes = useMemo(() => {
    const shape = isHongKong ? buildHongKongRegionShape(provincePlaces) : undefined;
    return shape ? { [province.id]: shape } : null;
  }, [isHongKong, province.id, provincePlaces]);
  const macauShapes = useMemo(() => {
    const shape = isMacau ? buildMacauRegionShape(provincePlaces) : undefined;
    return shape ? { [province.id]: shape } : null;
  }, [isMacau, province.id, provincePlaces]);
  const taiwanShapes = useMemo(() => {
    const shape = isTaiwan ? buildTaiwanRegionShape(provincePlaces) : undefined;
    return shape ? { [province.id]: shape } : null;
  }, [isTaiwan, province.id, provincePlaces]);
  const thailandShapes = useMemo(() => {
    const shape = isThailand ? buildThailandRegionShape(provincePlaces) : undefined;
    return shape ? { [province.id]: shape } : null;
  }, [isThailand, province.id, provincePlaces]);
  const vietnamShapes = useMemo(() => {
    const shape = isVietnam ? buildVietnamRegionShape(provincePlaces) : undefined;
    return shape ? { [province.id]: shape } : null;
  }, [isVietnam, province.id, provincePlaces]);
  const philippinesShapes = useMemo(() => {
    const shape =
      isPhilippines || isAustralia || isFrance || isItaly
        ? buildPhilippinesRegionShape(provincePlaces)
        : undefined;
    return shape ? { [province.id]: shape } : null;
  }, [isPhilippines, isAustralia, isFrance, isItaly, province.id, provincePlaces]);

  const activeShapesMap = isRussia
    ? undefined
    : isJapan
      ? jpShapes
      : isSingapore
        ? singaporeShapes
        : isHongKong
          ? hongKongShapes
          : isMacau
            ? macauShapes
            : isTaiwan
              ? taiwanShapes
              : isThailand
                ? thailandShapes
                : isVietnam
                  ? vietnamShapes
                  : isPhilippines || isAustralia || isFrance || isItaly
                    ? philippinesShapes
                    : krShapes;

  const projectedPins = useMemo(
    () =>
      isRussia || !activeShapesMap
        ? []
        : getProvincePlacePositions(province.id, provincePlaces, activeShapesMap),
    [isRussia, activeShapesMap, province.id, provincePlaces]
  );

  const shape = activeShapesMap?.[province.id];
  const geoPaths = useMemo(() => {
    if (!shape) return { polygons: [], cutouts: [], rivers: [] };
    return {
      polygons: shape.polygons.map((poly) =>
        polygonToPath(
          poly,
          shape.bounds,
          DEFAULT_CITY_VIEWBOX.width,
          DEFAULT_CITY_VIEWBOX.height,
          24
        )
      ),
      cutouts: (shape.cutouts || []).map((poly) =>
        polygonToPath(
          poly,
          shape.bounds,
          DEFAULT_CITY_VIEWBOX.width,
          DEFAULT_CITY_VIEWBOX.height,
          24
        )
      ),
      rivers: (shape.rivers || []).map((line) =>
        polygonToPath(
          line,
          shape.bounds,
          DEFAULT_CITY_VIEWBOX.width,
          DEFAULT_CITY_VIEWBOX.height,
          24,
          false
        )
      ),
    };
  }, [shape]);

  const labelPlacements = useMemo(() => {
    const visiblePins = projectedPins.filter(
      (pin) =>
        (activeDistrict === 'ALL' ||
          pin.place.cityKo === activeDistrict ||
          pin.place.district === activeDistrict) &&
        matchesCategory(pin.place)
    );
    const activeId = activePlace?.id;
    const placements = new Map<string, LabelPlacement>();
    const occupiedBoxes: { x1: number; y1: number; x2: number; y2: number }[] = [];

    const buildCandidateBox = (
      pinX: number,
      pinY: number,
      dx: number,
      dy: number,
      anchor: 'start' | 'middle' | 'end',
      w: number,
      h: number
    ) => {
      const x1 =
        anchor === 'start' ? pinX + dx : anchor === 'end' ? pinX + dx - w : pinX + dx - w / 2;
      const x2 = x1 + w;
      const y2 = pinY + dy + 2;
      const y1 = y2 - h;
      return { x1, y1, x2, y2 };
    };

    const getCandidates = (preferredSide: string): LabelPlacement[] => {
      const mapBySide: Record<string, LabelPlacement> = {
        top: { dx: 0, dy: -10, anchor: 'middle' },
        bottom: { dx: 0, dy: 15, anchor: 'middle' },
        right: { dx: 8, dy: 3, anchor: 'start' },
        left: { dx: -8, dy: 3, anchor: 'end' },
      };
      const extras: LabelPlacement[] = [
        { dx: 7, dy: -9, anchor: 'start' },
        { dx: -7, dy: -9, anchor: 'end' },
        { dx: 7, dy: 14, anchor: 'start' },
        { dx: -7, dy: 14, anchor: 'end' },
      ];
      const ordered = [
        mapBySide[preferredSide],
        mapBySide.top,
        mapBySide.bottom,
        mapBySide.right,
        mapBySide.left,
        ...extras,
      ].filter(Boolean) as LabelPlacement[];
      const seen = new Set<string>();
      return ordered.filter((item) => {
        const key = `${item.dx},${item.dy},${item.anchor}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    };

    const fitsCleanly = (
      pinId: string,
      box: { x1: number; y1: number; x2: number; y2: number },
      allowPinDotOverlap: boolean
    ) => {
      if (box.x1 < 6 || box.x2 > 354 || box.y1 < 6 || box.y2 > 244) {
        return false;
      }
      const overlapsLabel = occupiedBoxes.some(
        (b) => !(box.x2 + 2 < b.x1 || box.x1 - 2 > b.x2 || box.y2 + 2 < b.y1 || box.y1 - 2 > b.y2)
      );
      if (overlapsLabel) return false;

      if (!allowPinDotOverlap) {
        for (const other of visiblePins) {
          if (other.place.id === pinId) continue;
          if (
            other.x >= box.x1 - 6 &&
            other.x <= box.x2 + 6 &&
            other.y >= box.y1 - 6 &&
            other.y <= box.y2 + 6
          ) {
            return false;
          }
        }
      }
      return true;
    };

    const prioritized = [...projectedPins].sort((a, b) => {
      if (a.place.id === activeId) return -1;
      if (b.place.id === activeId) return 1;
      return 0;
    });

    for (const pin of prioritized) {
      const isPrimary = pin.place.id === activeId;
      const inFilter =
        (activeDistrict === 'ALL' ||
          pin.place.cityKo === activeDistrict ||
          pin.place.district === activeDistrict) &&
        matchesCategory(pin.place);

      if (!isPrimary && (!inFilter || visiblePins.length > 14)) {
        continue;
      }

      const labelText =
        (pin.isInset && INSET_ISLAND_LABELS[pin.place.id]?.[lang]) ||
        getPlaceName(pin.place, lang);
      const fontSize = isPrimary ? 8.6 : 7.5;
      const w = estimateSvgLabelWidth(labelText, fontSize);
      const h = 11.5;

      const candidates = getCandidates(pin.labelSide);
      let chosen: LabelPlacement | null = null;
      let chosenBox: { x1: number; y1: number; x2: number; y2: number } | null = null;

      for (const cand of candidates) {
        const box = buildCandidateBox(pin.x, pin.y, cand.dx, cand.dy, cand.anchor, w, h);
        if (fitsCleanly(pin.place.id, box, false)) {
          chosen = cand;
          chosenBox = box;
          break;
        }
      }

      if (!chosen && isPrimary) {
        for (const cand of candidates) {
          const box = buildCandidateBox(pin.x, pin.y, cand.dx, cand.dy, cand.anchor, w, h);
          if (fitsCleanly(pin.place.id, box, true)) {
            chosen = cand;
            chosenBox = box;
            break;
          }
        }
      }

      if (!chosen && isPrimary) {
        const fallbackAnchor: 'start' | 'middle' | 'end' =
          pin.x < 70 ? 'start' : pin.x > 290 ? 'end' : 'middle';
        const fallbackDy = pin.y < 32 ? 15 : -10;
        const fallbackDx = fallbackAnchor === 'start' ? 7 : fallbackAnchor === 'end' ? -7 : 0;
        chosen = { dx: fallbackDx, dy: fallbackDy, anchor: fallbackAnchor };
        chosenBox = buildCandidateBox(pin.x, pin.y, fallbackDx, fallbackDy, fallbackAnchor, w, h);
      }

      if (chosen && chosenBox) {
        placements.set(pin.place.id, chosen);
        occupiedBoxes.push(chosenBox);
      }
    }

    return placements;
  }, [projectedPins, activeDistrict, matchesCategory, activePlace?.id, lang]);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const pinRefsMap = useRef<Map<string, SVGGElement>>(new Map());
  const animatedStartXRef = useRef<number>(180);
  const rafRef = useRef<number | null>(null);
  const [animatedStartX, setAnimatedStartX] = useState<number>(180);

  const animateBridgeTo = useCallback((targetX: number) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const fromX = animatedStartXRef.current;
    if (reducedMotion || Math.abs(targetX - fromX) < 0.4) {
      animatedStartXRef.current = targetX;
      setAnimatedStartX(targetX);
      return;
    }

    const duration = 230;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const nextX = fromX + (targetX - fromX) * eased;
      animatedStartXRef.current = nextX;
      setAnimatedStartX(nextX);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        animatedStartXRef.current = targetX;
        setAnimatedStartX(targetX);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, []);

  const drawConnectorBridge = useCallback(() => {
    if (!activePlace) return;
    const containerEl = mapContainerRef.current;
    if (!containerEl) return;
    const pinEl =
      pinRefsMap.current.get(activePlace.id) ||
      containerEl.querySelector<SVGGElement>('#active-pin');
    if (!pinEl) return;

    const containerRect = containerEl.getBoundingClientRect();
    const pinRect = pinEl.getBoundingClientRect();
    const targetX = computePinRatioX(pinRect, containerRect);
    animateBridgeTo(targetX);
  }, [activePlace, animateBridgeTo]);

  useLayoutEffect(() => {
    if (!isActiveTab || !isStageActive) return;
    const id = requestAnimationFrame(() => drawConnectorBridge());
    const settleTimer = window.setTimeout(() => drawConnectorBridge(), 160);
    const slideTimer = window.setTimeout(() => drawConnectorBridge(), 420);
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(settleTimer);
      window.clearTimeout(slideTimer);
    };
  }, [
    drawConnectorBridge,
    province.id,
    activeDistrict,
    categoryFilter,
    isActiveTab,
    isStageActive,
    activeShapesMap,
  ]);

  useEffect(() => {
    const containerEl = mapContainerRef.current;
    if (!containerEl) return;

    const handleResize = () => drawConnectorBridge();
    window.addEventListener('resize', handleResize, { passive: true });

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => drawConnectorBridge());
      observer.observe(containerEl);
    }

    const mutationObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => drawConnectorBridge())
        : null;
    mutationObserver?.observe(containerEl, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['id'],
    });

    return () => {
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
      mutationObserver?.disconnect();
    };
  }, [drawConnectorBridge]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const bridge = useMemo(() => computeBridgePaths(animatedStartX), [animatedStartX]);

  const activePlaceIsAdded = activePlace ? addedInDaySet.has(activePlace.id) : false;
  const activePlaceIsCafe = activePlace ? isCafePlace(activePlace) : false;
  const bridgeAccent = activePlaceIsCafe ? '#EA580C' : '#2563EB';
  const bridgeGlow = activePlaceIsCafe ? 'rgba(234, 88, 12, 0.24)' : 'rgba(37, 99, 235, 0.24)';

  const backOverviewLabel = isRussia
    ? copy.russiaMap
    : isJapan
      ? copy.japanMap
      : isSingapore
        ? copy.singaporeMap
        : isHongKong
          ? copy.hongKongMap
          : isMacau
            ? copy.macauMap
            : isTaiwan
              ? copy.taiwanMap
              : isThailand
                ? copy.thailandMap
                : isVietnam
                  ? copy.vietnamMap
                  : isPhilippines
                    ? copy.philippinesMap
                    : isAustralia
                      ? copy.australiaMap
                      : isFrance
                        ? copy.franceMap
                        : isItaly
                          ? copy.italyMap
                          : copy.koreaMap;

  return (
    <section className="space-y-5">
      <div className="glass-frosted-panel rounded-[24px] p-4 sm:p-6 text-slate-900">
        {/* Top Region Header + Map Legend */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/70">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              id="back-to-overview-btn"
              onClick={onBackOverview}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/85 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-sky-300 hover:text-[#0284C7] transition-colors cursor-pointer shadow-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#0284C7]" />
              <span>{backOverviewLabel}</span>
            </button>
            <div className="min-w-0">
              <h1 className="font-serif text-xl sm:text-2xl font-semibold text-slate-900 leading-snug">
                {getProvinceLabel(province, lang)}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-full border border-white/90 bg-white/80 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-700 shadow-xs">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
              <span>{copy.categoryAttractions}</span>
            </span>
            <span className="text-slate-300">·</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#EA580C]" />
              <span>{copy.categoryCafes}</span>
            </span>
          </div>
        </div>

        {/* Main 2-column responsive layout */}
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Cartographic Liquid Glass Vector Stage + Connector Bridge + Tooltip Card */}
          <div className="lg:col-span-7 flex flex-col">
            <div
              ref={mapContainerRef}
              id="province-map-container"
              className="relative overflow-hidden rounded-[18px] border border-white/90 bg-[#eef2f6] shadow-inner"
            >
              {isRussia ? (
                <RussiaVectorMap
                  mode="region"
                  lang={lang}
                  province={province}
                  places={filteredPlaces}
                  selectedId={activePlace?.id}
                  onSelectPlace={(placeId) => {
                    setHasLockedPlace(true);
                    onSelectPlace(placeId);
                  }}
                  onHoverPlace={(placeId) => {
                    if (!hasLockedPlace) setHoveredPlaceId(placeId);
                  }}
                  className="w-full"
                />
              ) : !activeShapesMap ? (
                <div className="russia-vector-loading h-[255px] sm:h-[295px] lg:h-[325px] text-slate-600">
                  <LoaderCircle className="h-5 w-5 animate-spin text-[#0284C7]" />
                  <span className="font-mono text-xs">{copy.loadingRegionLabel}</span>
                </div>
              ) : (
                <svg
                  id="province-detail-svg"
                  viewBox={`0 0 ${DEFAULT_CITY_VIEWBOX.width} ${DEFAULT_CITY_VIEWBOX.height}`}
                  className="w-full h-[255px] sm:h-[295px] lg:h-[325px] block select-none"
                  role="img"
                  aria-label={getProvinceLabel(province, lang)}
                >
                  {/* Cartographic coordinate grid */}
                  <g stroke="rgba(100, 116, 139, 0.16)" strokeWidth="0.7" strokeDasharray="3 4">
                    <line x1="0" y1="62" x2="360" y2="62" />
                    <line x1="0" y1="125" x2="360" y2="125" />
                    <line x1="0" y1="188" x2="360" y2="188" />
                    <line x1="90" y1="0" x2="90" y2="250" />
                    <line x1="180" y1="0" x2="180" y2="250" />
                    <line x1="270" y1="0" x2="270" y2="250" />
                  </g>

                  {/* Administrative Polygons */}
                  <g>
                    {geoPaths.polygons.map((d, idx) => (
                      <path
                        key={`poly-${idx}`}
                        d={d}
                        fill="rgba(255, 255, 255, 0.9)"
                        stroke="rgba(37, 99, 235, 0.52)"
                        strokeWidth="1.4"
                        strokeLinejoin="round"
                      />
                    ))}
                    {geoPaths.cutouts.map((d, idx) => (
                      <path
                        key={`cutout-${idx}`}
                        d={d}
                        fill="rgba(238, 242, 246, 0.92)"
                        stroke="rgba(100, 116, 139, 0.35)"
                        strokeWidth="1"
                        strokeDasharray="2.5 2.5"
                        strokeLinejoin="round"
                      />
                    ))}
                  </g>

                  {/* Waterways / Rivers */}
                  <g
                    fill="none"
                    stroke="rgba(56, 189, 248, 0.45)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {geoPaths.rivers.map((d, idx) => (
                      <path key={`river-${idx}`} d={d} />
                    ))}
                  </g>

                  {/* East Sea Inset (Gyeongbuk: Ulleungdo & Dokdo) */}
                  {shape?.eastSeaInset && (
                    <g>
                      <rect
                        x={shape.eastSeaInset.box.x}
                        y={shape.eastSeaInset.box.y}
                        width={shape.eastSeaInset.box.w}
                        height={shape.eastSeaInset.box.h}
                        rx="10"
                        fill="rgba(255, 255, 255, 0.78)"
                        stroke="rgba(37, 99, 235, 0.44)"
                        strokeWidth="1"
                        strokeDasharray="3 2"
                      />
                      {shape.eastSeaInset.islands.map((isl) => (
                        <circle
                          key={isl.id}
                          cx={isl.x}
                          cy={isl.y}
                          r={isl.r}
                          fill="rgba(255, 255, 255, 0.96)"
                          stroke="rgba(37, 99, 235, 0.62)"
                          strokeWidth="1.1"
                        />
                      ))}
                    </g>
                  )}

                  {/* Semantic Blue (Attractions) & Orange (Cafes) Pins */}
                  {projectedPins.map((pin) => {
                    const isInFilter =
                      (activeDistrict === 'ALL' ||
                        pin.place.cityKo === activeDistrict ||
                        pin.place.district === activeDistrict) &&
                      matchesCategory(pin.place);
                    const isSelected = activePlace?.id === pin.place.id;
                    const cafePin = isCafePlace(pin.place);
                    const pinColor = cafePin ? '#EA580C' : '#2563EB';
                    const placement = labelPlacements.get(pin.place.id);
                    const showLabel = Boolean(placement);
                    const fullLabel =
                      (pin.isInset && INSET_ISLAND_LABELS[pin.place.id]?.[lang]) ||
                      getPlaceName(pin.place, lang);

                    return (
                      <g
                        key={pin.place.id}
                        id={isSelected ? 'active-pin' : undefined}
                        ref={(el) => {
                          if (el) pinRefsMap.current.set(pin.place.id, el);
                          else pinRefsMap.current.delete(pin.place.id);
                        }}
                        data-place-pin={pin.place.id}
                        role="button"
                        tabIndex={0}
                        aria-label={fullLabel}
                        aria-pressed={isSelected}
                        transform={`translate(${pin.x}, ${pin.y})`}
                        onClick={() => {
                          setHasLockedPlace(true);
                          if (!isInFilter) {
                            onSelectDistrict(pin.place.cityKo);
                          }
                          onSelectPlace(pin.place.id);
                        }}
                        onMouseEnter={() => {
                          if (!hasLockedPlace) {
                            setHoveredPlaceId(pin.place.id);
                          }
                        }}
                        onFocus={() => {
                          if (!hasLockedPlace) {
                            setHoveredPlaceId(pin.place.id);
                          }
                        }}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            setHasLockedPlace(true);
                            if (!isInFilter) onSelectDistrict(pin.place.cityKo);
                            onSelectPlace(pin.place.id);
                          }
                        }}
                        className="cursor-pointer focus:outline-none"
                        style={{ opacity: isInFilter || isSelected ? 1 : 0.35 }}
                      >
                        <circle r="11" fill="transparent" />

                        {isSelected && (
                          <circle
                            r="10.5"
                            fill={
                              cafePin ? 'rgba(234, 88, 12, 0.24)' : 'rgba(37, 99, 235, 0.24)'
                            }
                            className="pin-active-halo"
                          />
                        )}

                        {isSelected && (
                          <circle
                            key={`ring-${pin.place.id}`}
                            r="7.8"
                            fill="none"
                            stroke={pinColor}
                            strokeWidth="1.25"
                            strokeOpacity="0.62"
                            className="pin-ring-pop"
                          />
                        )}

                        <circle
                          r={isSelected ? 5.2 : 3.6}
                          fill={isSelected ? pinColor : '#ffffff'}
                          stroke={isSelected ? '#ffffff' : pinColor}
                          strokeWidth={isSelected ? 1.8 : 1.5}
                        />

                        {showLabel && placement && (
                          <text
                            x={placement.dx}
                            y={placement.dy}
                            textAnchor={placement.anchor}
                            fontSize={isSelected ? '8.6' : '7.5'}
                            fontWeight={isSelected ? '700' : '600'}
                            fill={
                              isSelected
                                ? cafePin
                                  ? '#C2410C'
                                  : '#1D4ED8'
                                : '#0f172a'
                            }
                            stroke="rgba(255, 255, 255, 0.95)"
                            strokeWidth="2.8"
                            paintOrder="stroke"
                          >
                            {fullLabel}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              )}
            </div>

            {/* Connector bridge links active map pin to tooltip summary card */}
            <svg
              id="connector-bridge-svg"
              viewBox="0 0 360 33"
              preserveAspectRatio="none"
              data-bridge-start-x={bridge.startX}
              aria-hidden="true"
              className="relative z-10 w-full h-[34px] block overflow-visible -my-[2px]"
            >
              <path
                id="bridge-glow-path"
                d={bridge.glowPath}
                fill="none"
                stroke={bridgeGlow}
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                id="bridge-main-path"
                d={bridge.mainPath}
                fill="none"
                stroke={bridgeAccent}
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle
                id="bridge-top-dot"
                cx={bridge.startX}
                cy="2"
                r="4"
                fill={bridgeAccent}
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              <circle
                id="bridge-bottom-dot"
                cx="180"
                cy="31"
                r="3.4"
                fill={bridgeAccent}
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            </svg>

            {/* Liquid Glass Map Tooltip Card */}
            {activePlace && (
              <div
                id="active-place-card"
                data-place-id={activePlace.id}
                className="rounded-[18px] border border-white/95 bg-white/85 p-4 sm:p-5 shadow-sm backdrop-blur-md"
              >
                <div id="active-place-panel" key={activePlace.id} className="active-panel-swap">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5 font-mono text-[10px] uppercase tracking-[0.14em]">
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold ${
                          activePlaceIsCafe ? 'text-[#EA580C]' : 'text-[#2563EB]'
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            activePlaceIsCafe ? 'bg-[#FB923C]' : 'bg-[#38BDF8]'
                          }`}
                        />
                        {getPlaceCategory(activePlace, lang)}
                      </span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className="text-slate-600">
                        {lang === 'ko' ? activePlace.cityKo : activePlace.cityEn}
                      </span>
                    </div>
                    <h2 className="font-serif text-xl sm:text-2xl font-semibold text-slate-900 leading-snug">
                      {getPlaceName(activePlace, lang)}
                    </h2>
                    <p className="font-mono text-[11px] text-slate-500 mt-0.5">
                      {getPlaceSecondaryName(activePlace, lang)}
                    </p>
                  </div>

                  <p className="mt-2.5 text-[13px] leading-relaxed text-slate-700">
                    {getPlaceHighlight(activePlace, lang)}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      data-action="add-active-to-day"
                      onClick={() => onAddPlaceToDay(activePlace.id, activeDayIdx)}
                      className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer ${
                        activePlaceIsAdded
                          ? 'lg-pill-added border'
                          : 'lg-cta-sky'
                      }`}
                    >
                      {activePlaceIsAdded ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>
                            {formatCopy(lang, 'addedToDay', { day: dayLabel }).replace(
                              /^[✓+]\s*/,
                              ''
                            )}
                          </span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          <span>
                            {formatCopy(lang, 'addToDay', { day: dayLabel }).replace(
                              /^[✓+]\s*/,
                              ''
                            )}
                          </span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      data-action="open-active-detail"
                      onClick={() => onOpenDetail(activePlace.id)}
                      className="min-h-[42px] inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/90 px-4 py-2 text-xs sm:text-[13px] font-semibold text-slate-800 hover:border-sky-300 hover:text-[#0284C7] transition-colors cursor-pointer"
                    >
                      <Compass className="h-3.5 w-3.5 text-[#0284C7]" />
                      <span>{copy.details}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right: Semantic Category Tabs (All / Attractions / Cafes) + City Filter + Place List */}
          <div className="lg:col-span-5">
            <div
              className="grid grid-cols-3 gap-1.5 rounded-t-[16px] border border-b-0 border-white/90 bg-white/75 p-1.5"
              role="tablist"
              aria-label={copy.categoryAttractions}
            >
              {(
                [
                  { id: 'ALL' as CategoryFilter, label: copy.all },
                  { id: 'ATTRACTIONS' as CategoryFilter, label: copy.categoryAttractions },
                  { id: 'CAFES' as CategoryFilter, label: copy.categoryCafes },
                ] as const
              ).map((catTab) => {
                const active = categoryFilter === catTab.id;
                return (
                  <button
                    key={catTab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-category-filter={catTab.id}
                    onClick={() => {
                      setCategoryFilter(catTab.id);
                      const nextList = provincePlaces.filter((place) => {
                        const dOk =
                          activeDistrict === 'ALL' ||
                          place.cityKo === activeDistrict ||
                          place.district === activeDistrict;
                        if (!dOk) return false;
                        if (catTab.id === 'ALL') return true;
                        const cafe = isCafePlace(place);
                        return catTab.id === 'CAFES' ? cafe : !cafe;
                      });
                      if (nextList.length > 0 && !nextList.some((p) => p.id === selectedPlaceId)) {
                        onSelectPlace(nextList[0].id);
                      }
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-[12px] min-h-[38px] px-2 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/80'
                    }`}
                  >
                    {catTab.id === 'CAFES' && (
                      <Coffee className={`h-3 w-3 shrink-0 ${active ? 'text-white' : 'text-[#EA580C]'}`} />
                    )}
                    {catTab.id === 'ATTRACTIONS' && (
                      <Compass className={`h-3 w-3 shrink-0 ${active ? 'text-white' : 'text-[#2563EB]'}`} />
                    )}
                    <span className="truncate">{catTab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-b-[18px] border border-white/90 bg-white/65 p-3 sm:p-3.5 space-y-3 overflow-hidden">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                <button
                  type="button"
                  data-hub-filter="ALL"
                  onClick={() => onSelectDistrict('ALL')}
                  className={`shrink-0 min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    activeDistrict === 'ALL'
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'border border-slate-200/80 bg-white/85 text-slate-700 hover:border-sky-300 hover:text-[#0284C7]'
                  }`}
                >
                  {copy.all}
                </button>
                {cityFilters.map((cityFilter) => {
                  const isActive = activeDistrict === cityFilter.key;
                  return (
                    <button
                      key={cityFilter.key}
                      type="button"
                      data-hub-filter={cityFilter.key}
                      onClick={() => onSelectDistrict(cityFilter.key)}
                      className={`shrink-0 min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#2563EB] text-white shadow-xs'
                          : 'border border-slate-200/80 bg-white/85 text-slate-700 hover:border-sky-300 hover:text-[#0284C7]'
                      }`}
                    >
                      {cityFilter.label}
                    </button>
                  );
                })}
              </div>

              <motion.div
                key={`${province.id}-${categoryFilter}`}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={IOS_SPRING}
              >
                {filteredPlaces.length === 0 ? (
                  <div className="rounded-[16px] border border-slate-200/80 bg-white/80 p-6 text-center">
                    <p className="text-sm font-semibold text-slate-800">{copy.noPlaces}</p>
                    <p className="mt-1 text-xs text-slate-500">{copy.noPlacesHelp}</p>
                  </div>
                ) : (
                  <div className="space-y-2.5 lg:max-h-[540px] lg:overflow-y-auto lg:pr-1 no-scrollbar">
                    {filteredPlaces.map((place) => {
                      const isSelected = activePlace?.id === place.id;
                      const isAdded = addedInDaySet.has(place.id);
                      const isCafe = isCafePlace(place);
                      const isRecommended = isPlaceRecommendedForAtmosphere(
                        place,
                        skyTheme,
                        weatherKind
                      );
                      const isWarmHighlight = skyTheme === 'night' || skyTheme === 'twilight';
                      const singleCityName = lang === 'ko' ? place.cityKo : place.cityEn;

                      return (
                        <div
                          key={`${province.id}-${activeDistrict}-${place.id}`}
                          data-place-card={place.id}
                          onClick={() => {
                            setHasLockedPlace(true);
                            onSelectPlace(place.id);
                          }}
                          onMouseEnter={() => {
                            if (!hasLockedPlace) {
                              setHoveredPlaceId(place.id);
                            }
                          }}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              setHasLockedPlace(true);
                              onSelectPlace(place.id);
                            }
                          }}
                          role="button"
                          tabIndex={0}
                          className={`rounded-[16px] border p-3.5 cursor-pointer transition-colors ${
                            isSelected
                              ? isCafe
                                ? 'border-[#FB923C] bg-[#FFF7ED] shadow-xs'
                                : 'border-[#38BDF8] bg-[#EFF6FF] shadow-xs'
                              : isRecommended
                                ? isWarmHighlight
                                  ? 'border-amber-300/80 bg-amber-50/45 shadow-[0_0_18px_-5px_rgba(251,191,36,0.34)] hover:border-amber-400'
                                  : 'border-sky-300/80 bg-sky-50/45 shadow-[0_0_18px_-5px_rgba(56,189,248,0.28)] hover:border-sky-400'
                                : 'border-slate-200/80 bg-white/85 hover:border-sky-300'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2.5">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                {isCafe ? (
                                  <Coffee className="h-3.5 w-3.5 shrink-0 text-[#EA580C]" />
                                ) : (
                                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                                )}
                                <h3 className="text-[14px] font-semibold leading-snug text-slate-900">
                                  {getPlaceName(place, lang)}
                                </h3>
                                {isRecommended && (
                                  <Sparkles
                                    className={`h-3.5 w-3.5 shrink-0 ${
                                      isWarmHighlight ? 'text-amber-500' : 'text-sky-500'
                                    }`}
                                    aria-hidden="true"
                                  />
                                )}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em]">
                                <span
                                  className={`font-semibold ${
                                    isCafe ? 'text-[#EA580C]' : 'text-[#2563EB]'
                                  }`}
                                >
                                  {getPlaceCategory(place, lang)}
                                </span>
                                <span className="text-slate-300" aria-hidden="true">·</span>
                                <span className="text-slate-500">{singleCityName}</span>
                              </div>
                              <p className="mt-1.5 line-clamp-2 text-xs text-slate-600 leading-relaxed">
                                {getPlaceHighlight(place, lang)}
                              </p>
                            </div>

                            <div
                              className="flex flex-col items-end gap-1.5 shrink-0"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                data-add-place={place.id}
                                onClick={() => onAddPlaceToDay(place.id, activeDayIdx)}
                                className={`min-h-[36px] min-w-[68px] whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                  isAdded
                                    ? 'lg-pill-added border'
                                    : 'lg-cta-sky'
                                }`}
                              >
                                {isAdded ? copy.added : copy.add}
                              </button>

                              <button
                                type="button"
                                data-open-detail={place.id}
                                onClick={() => onOpenDetail(place.id)}
                                className="min-h-[36px] min-w-[68px] whitespace-nowrap rounded-full border border-slate-200/80 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-sky-300 hover:text-[#0284C7] transition-colors cursor-pointer"
                              >
                                {copy.detailsShort}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
