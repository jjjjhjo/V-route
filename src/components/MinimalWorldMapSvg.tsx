import { useEffect, useRef, useState, type PointerEvent, type WheelEvent } from 'react';
import type { CountryCode, LanguageCode } from '../types/kroute';
import { type SkyThemeBucket, WINDOW_COUNTRIES } from '../utils/aircraftWindowSolar';
import { COUNTRY_CATALOG } from '../utils/multilingualSearch';

interface MinimalWorldMapSvgProps {
  lang: LanguageCode;
  activeCountry: CountryCode;
  skyTheme?: SkyThemeBucket;
  onSelectCountryPin: (country: CountryCode) => void;
  ariaLabel: string;
}

interface CountryPinSpec {
  code: CountryCode;
  cx: number;
  cy: number;
  lx: number;
  ly: number;
  anchor: 'start' | 'middle' | 'end';
  leader?: boolean;
}

interface ViewBoxRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type ContinentTabKey = 'all' | 'eastAsia' | 'southeastAsia' | 'europe' | 'oceania';

const CONTINENT_PRESETS: Record<ContinentTabKey, ViewBoxRect> = {
  // Tightened global view centered on destination corridor (Europe -> Eurasia -> SE Asia -> Australia)
  all: { x: 380, y: 20, w: 590, h: 370 },
  eastAsia: { x: 775, y: 95, w: 165, h: 125 },
  southeastAsia: { x: 735, y: 165, w: 145, h: 115 },
  europe: { x: 415, y: 35, w: 225, h: 120 },
  oceania: { x: 775, y: 240, w: 180, h: 150 },
};

const CONTINENT_TABS: Array<{ key: ContinentTabKey; labelByLang: Record<LanguageCode, string> }> = [
  {
    key: 'all',
    labelByLang: {
      ko: '전체',
      en: 'All',
      ja: '全体',
      zh: '全部',
      es: 'Todo',
      ru: 'Все',
    },
  },
  {
    key: 'eastAsia',
    labelByLang: {
      ko: '동아시아',
      en: 'East Asia',
      ja: '東アジア',
      zh: '东亚',
      es: 'Asia Oriental',
      ru: 'Вост. Азия',
    },
  },
  {
    key: 'southeastAsia',
    labelByLang: {
      ko: '동남아',
      en: 'SE Asia',
      ja: '東南アジア',
      zh: '东南亚',
      es: 'Sudeste Asiático',
      ru: 'ЮВА',
    },
  },
  {
    key: 'europe',
    labelByLang: {
      ko: '유럽',
      en: 'Europe',
      ja: 'ヨーロッパ',
      zh: '欧洲',
      es: 'Europa',
      ru: 'Европа',
    },
  },
  {
    key: 'oceania',
    labelByLang: {
      ko: '오세아니아',
      en: 'Oceania',
      ja: 'オセアニア',
      zh: '大洋洲',
      es: 'Oceanía',
      ru: 'Океания',
    },
  },
];

// Geometric straight-edged polygon outlines for major landmasses (equirectangular 1000x420 projection)
const CONTINENT_POLYGONS: string[] = [
  // North America
  '72,56 168,38 256,42 292,76 266,118 228,152 198,176 210,196 184,186 154,158 134,118 82,84',
  // Greenland
  '298,20 356,16 374,40 342,64 304,54',
  // South America
  '214,204 256,208 296,238 286,282 254,328 232,374 218,366 218,308 202,256',
  // Europe
  '446,66 494,48 552,52 566,76 542,102 518,112 496,108 476,120 452,114 446,90',
  // United Kingdom
  '438,76 450,74 452,92 438,94',
  // Africa
  '446,126 502,126 534,142 568,172 582,194 562,238 544,274 518,306 496,302 486,252 468,214 434,186 432,152',
  // Madagascar
  '576,254 588,248 584,278 572,276',
  // Eurasia (Russia + Central/East/South/SE Asia)
  '552,50 662,34 794,38 912,48 938,66 882,88 864,116 842,124 838,144 824,168 796,184 792,208 778,224 766,204 748,186 722,190 698,216 680,188 648,164 612,174 586,154 570,126 546,104 562,76',
  // Japan Archipelago
  '884,114 898,110 896,134 878,152 870,144 882,126',
  // Taiwan
  '836,162 843,162 841,176 835,174',
  // Philippines
  '832,184 842,188 844,212 833,210 829,196',
  // Maritime SE Asia (Sumatra / Borneo / Java / Sulawesi)
  '766,228 784,242 780,252 762,238',
  '796,226 816,224 818,244 798,246',
  '784,256 814,258 814,266 784,264',
  // Oceania / Australia
  '816,282 868,274 904,296 914,328 892,354 854,344 814,334 804,306',
  // New Zealand
  '944,342 958,334 952,366 936,374',
];

const COUNTRY_PINS: CountryPinSpec[] = [
  { code: 'FR', cx: 472, cy: 88, lx: 432, ly: 76, anchor: 'end', leader: true },
  { code: 'IT', cx: 506, cy: 103, lx: 528, ly: 122, anchor: 'start', leader: true },
  { code: 'RU', cx: 604, cy: 78, lx: 618, ly: 82, anchor: 'start' },
  { code: 'KR', cx: 853, cy: 132, lx: 844, ly: 116, anchor: 'end' },
  { code: 'JP', cx: 888, cy: 137, lx: 901, ly: 141, anchor: 'start' },
  { code: 'HK', cx: 821, cy: 173, lx: 794, ly: 148, anchor: 'end', leader: true },
  { code: 'MO', cx: 809, cy: 179, lx: 780, ly: 174, anchor: 'end', leader: true },
  { code: 'TW', cx: 839, cy: 168, lx: 857, ly: 170, anchor: 'start', leader: true },
  { code: 'TH', cx: 779, cy: 202, lx: 755, ly: 202, anchor: 'end', leader: true },
  { code: 'VN', cx: 801, cy: 196, lx: 775, ly: 227, anchor: 'end', leader: true },
  { code: 'PH', cx: 836, cy: 199, lx: 855, ly: 204, anchor: 'start', leader: true },
  { code: 'SG', cx: 788, cy: 240, lx: 788, ly: 263, anchor: 'middle', leader: true },
  { code: 'AU', cx: 862, cy: 312, lx: 862, ly: 368, anchor: 'middle', leader: true },
];

export const SHORT_COUNTRY_LABELS_KO: Partial<Record<CountryCode, string>> = {
  KR: '대한민국',
  RU: '러시아',
  JP: '일본',
  TW: '대만',
  HK: '홍콩',
  MO: '마카오',
  SG: '싱가포르',
  TH: '태국',
  VN: '베트남',
  PH: '필리핀',
  AU: '호주',
  FR: '프랑스',
  IT: '이탈리아',
};

export function MinimalWorldMapSvg({
  lang,
  activeCountry,
  skyTheme = 'day',
  onSelectCountryPin,
  ariaLabel,
}: MinimalWorldMapSvgProps) {
  const isNight = skyTheme === 'night';
  const getCountryLabel = (code: CountryCode): string => {
    if (lang === 'ko' && SHORT_COUNTRY_LABELS_KO[code]) {
      return SHORT_COUNTRY_LABELS_KO[code]!;
    }
    const cat = COUNTRY_CATALOG.find((item) => item.id === code);
    return cat?.labelByLang[lang] || cat?.labelByLang.en || code;
  };

  const [activeTab, setActiveTab] = useState<ContinentTabKey>('all');
  const [viewBox, setViewBox] = useState<ViewBoxRect>({ ...CONTINENT_PRESETS.all });
  const currentBoxRef = useRef<ViewBoxRect>({ ...CONTINENT_PRESETS.all });
  const targetBoxRef = useRef<ViewBoxRect>({ ...CONTINENT_PRESETS.all });
  const animFrameRef = useRef<number | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<{ clientX: number; clientY: number; startBox: ViewBoxRect }>({
    clientX: 0,
    clientY: 0,
    startBox: { ...CONTINENT_PRESETS.all },
  });
  const activePointersRef = useRef<Map<number, { clientX: number; clientY: number }>>(new Map());
  const pinchStartDistRef = useRef<number | null>(null);

  const startAnimation = () => {
    if (animFrameRef.current !== null) return;
    const animate = () => {
      const cur = currentBoxRef.current;
      const tgt = targetBoxRef.current;
      const factor = 0.18; // smooth snappy lerp
      cur.x += (tgt.x - cur.x) * factor;
      cur.y += (tgt.y - cur.y) * factor;
      cur.w += (tgt.w - cur.w) * factor;
      cur.h += (tgt.h - cur.h) * factor;

      const diff =
        Math.abs(tgt.x - cur.x) +
        Math.abs(tgt.y - cur.y) +
        Math.abs(tgt.w - cur.w) +
        Math.abs(tgt.h - cur.h);

      if (diff < 0.3) {
        cur.x = tgt.x;
        cur.y = tgt.y;
        cur.w = tgt.w;
        cur.h = tgt.h;
        setViewBox({ ...cur });
        animFrameRef.current = null;
        return;
      }

      setViewBox({ ...cur });
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animFrameRef.current = requestAnimationFrame(animate);
  };

  const handleSelectTab = (key: ContinentTabKey) => {
    setActiveTab(key);
    targetBoxRef.current = { ...CONTINENT_PRESETS[key] };
    startAnimation();
  };

  // Pointer drag/pan handlers
  const handlePointerDown = (e: PointerEvent<SVGSVGElement>) => {
    // Only drag with primary mouse click or touch
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    activePointersRef.current.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });

    if (activePointersRef.current.size === 1) {
      isDraggingRef.current = true;
      dragStartRef.current = {
        clientX: e.clientX,
        clientY: e.clientY,
        startBox: { ...currentBoxRef.current },
      };
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    } else if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[0].clientX - pts[1].clientX, pts[0].clientY - pts[1].clientY);
      pinchStartDistRef.current = dist;
    }
  };

  const handlePointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });

    const svgEl = svgRef.current;
    if (!svgEl) return;

    if (activePointersRef.current.size === 2 && pinchStartDistRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[0].clientX - pts[1].clientX, pts[0].clientY - pts[1].clientY);
      const ratio = pinchStartDistRef.current / Math.max(dist, 10);
      pinchStartDistRef.current = dist;

      const newW = Math.min(Math.max(currentBoxRef.current.w * ratio, 120), 800);
      const newH = (newW / currentBoxRef.current.w) * currentBoxRef.current.h;
      const dw = newW - currentBoxRef.current.w;
      const dh = newH - currentBoxRef.current.h;

      currentBoxRef.current.x = Math.max(0, Math.min(1000 - newW, currentBoxRef.current.x - dw * 0.5));
      currentBoxRef.current.y = Math.max(0, Math.min(408 - newH, currentBoxRef.current.y - dh * 0.5));
      currentBoxRef.current.w = newW;
      currentBoxRef.current.h = newH;
      targetBoxRef.current = { ...currentBoxRef.current };
      setViewBox({ ...currentBoxRef.current });
      return;
    }

    if (isDraggingRef.current && activePointersRef.current.size === 1) {
      const dx = e.clientX - dragStartRef.current.clientX;
      const dy = e.clientY - dragStartRef.current.clientY;
      const scaleX = currentBoxRef.current.w / svgEl.clientWidth;
      const scaleY = currentBoxRef.current.h / svgEl.clientHeight;

      const newX = dragStartRef.current.startBox.x - dx * scaleX;
      const newY = dragStartRef.current.startBox.y - dy * scaleY;

      // Clamped to map boundaries
      currentBoxRef.current.x = Math.max(0, Math.min(1000 - currentBoxRef.current.w, newX));
      currentBoxRef.current.y = Math.max(0, Math.min(408 - currentBoxRef.current.h, newY));
      targetBoxRef.current = { ...currentBoxRef.current };
      setViewBox({ ...currentBoxRef.current });
    }
  };

  const handlePointerUp = (e: PointerEvent<SVGSVGElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size === 0) {
      isDraggingRef.current = false;
      pinchStartDistRef.current = null;
    }
  };

  // Wheel zoom centered on cursor
  const handleWheel = (e: WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const zoomFactor = e.deltaY < 0 ? 0.88 : 1.14;
    const cur = currentBoxRef.current;
    const newW = Math.min(Math.max(cur.w * zoomFactor, 120), 800);
    const newH = (newW / cur.w) * cur.h;

    const rect = svgEl.getBoundingClientRect();
    const cursorNormX = (e.clientX - rect.left) / rect.width;
    const cursorNormY = (e.clientY - rect.top) / rect.height;

    const newX = cur.x + (cur.w - newW) * cursorNormX;
    const newY = cur.y + (cur.h - newH) * cursorNormY;

    targetBoxRef.current = {
      x: Math.max(0, Math.min(1000 - newW, newX)),
      y: Math.max(0, Math.min(408 - newH, newY)),
      w: newW,
      h: newH,
    };
    startAnimation();
  };

  useEffect(() => {
    return () => {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  // Preserve order of registered countries
  const registeredSet = new Set(WINDOW_COUNTRIES.map((c) => c.code));
  const pins = COUNTRY_PINS.filter((p) => registeredSet.has(p.code));

  const gridStroke = isNight ? 'rgba(56, 189, 248, 0.12)' : 'rgba(2, 132, 199, 0.10)';
  const polyFill = isNight ? 'rgba(56, 189, 248, 0.09)' : 'rgba(56, 189, 248, 0.13)';
  const polyStroke = isNight ? 'rgba(56, 189, 248, 0.62)' : 'rgba(2, 132, 199, 0.52)';
  const haloColor = isNight ? '#050c1d' : 'rgba(255, 255, 255, 0.92)';
  const accentColor = isNight ? '#38BDF8' : '#0284C7';
  const pinCenterBg = isNight ? '#091428' : '#ffffff';
  const inactiveText = isNight ? 'rgba(248, 250, 252, 0.92)' : 'rgba(15, 23, 42, 0.88)';
  const leaderActive = isNight ? 'rgba(56, 189, 248, 0.82)' : 'rgba(2, 132, 199, 0.78)';
  const leaderIdle = isNight ? 'rgba(56, 189, 248, 0.42)' : 'rgba(2, 132, 199, 0.36)';

  const formattedViewBox = `${viewBox.x.toFixed(1)} ${viewBox.y.toFixed(1)} ${viewBox.w.toFixed(1)} ${viewBox.h.toFixed(1)}`;

  return (
    <section
      id="portal-explorer"
      aria-label={ariaLabel}
      className="vroute-worldmap-card relative min-h-[275px] sm:min-h-[310px] rounded-[24px] overflow-hidden p-2 sm:p-3 select-none"
    >
      {/* Liquid Glass Minimal Continent Zoom Focus Tabs */}
      <div className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 z-20 flex items-center gap-1 overflow-x-auto max-w-[calc(100%-20px)] no-scrollbar p-1 rounded-full bg-white/45 dark:bg-slate-900/55 backdrop-blur-md border border-white/40 dark:border-white/10 shadow-sm">
        {CONTINENT_TABS.map((tab) => {
          const isTabActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleSelectTab(tab.key)}
              className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-all duration-200 ${
                isTabActive
                  ? 'bg-[#0284C7] text-white shadow-sm'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-white/40 dark:hover:bg-white/10'
              }`}
            >
              {tab.labelByLang[lang] || tab.labelByLang.en}
            </button>
          );
        })}
      </div>

      <svg
        ref={svgRef}
        viewBox={formattedViewBox}
        className="w-full h-full min-h-[265px] sm:min-h-[295px] block select-none cursor-grab active:cursor-grabbing touch-none"
        role="img"
        aria-label={ariaLabel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
      >
        <defs>
          <radialGradient id="vroute-map-glow" cx="76%" cy="44%" r="54%">
            <stop offset="0%" stopColor={isNight ? 'rgba(56, 189, 248, 0.12)' : 'rgba(56, 189, 248, 0.16)'} />
            <stop offset="100%" stopColor="rgba(56, 189, 248, 0)" />
          </radialGradient>
        </defs>

        <rect x="0" y="0" width="1000" height="408" rx="14" fill="url(#vroute-map-glow)" />

        {/* Subtle minimalist latitude/longitude hairlines */}
        <g stroke={gridStroke} strokeWidth="1">
          <line x1="0" y1="100" x2="1000" y2="100" />
          <line x1="0" y1="200" x2="1000" y2="200" />
          <line x1="0" y1="300" x2="1000" y2="300" />
          <line x1="250" y1="0" x2="250" y2="408" />
          <line x1="500" y1="0" x2="500" y2="408" />
          <line x1="750" y1="0" x2="750" y2="408" />
        </g>

        {/* Geometric polygon continental outlines */}
        <g
          fill={polyFill}
          stroke={polyStroke}
          strokeWidth="1.25"
          strokeLinejoin="round"
        >
          {CONTINENT_POLYGONS.map((points, idx) => (
            <polygon key={idx} points={points} />
          ))}
        </g>

        {/* 13 Destination Country Pins */}
        <g>
          {pins.map((pin) => {
            const isSelected = pin.code === activeCountry;
            const label = getCountryLabel(pin.code);
            const labelLineX =
              pin.anchor === 'end' ? pin.lx + 3 : pin.anchor === 'start' ? pin.lx - 3 : pin.lx;
            const labelLineY = pin.ly - 3;

            return (
              <g
                key={pin.code}
                role="button"
                tabIndex={0}
                data-country-pill={pin.code}
                aria-pressed={isSelected}
                aria-label={label}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectCountryPin(pin.code);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectCountryPin(pin.code);
                  }
                }}
                className="cursor-pointer outline-none group"
              >
                {/* Generous touch target area (r=18) for mobile ease of clicking */}
                <circle cx={pin.cx} cy={pin.cy} r={18} fill="transparent" />

                {/* Fine leader line for dense SE/East Asia cluster */}
                {pin.leader && (
                  <line
                    x1={pin.cx}
                    y1={pin.cy}
                    x2={labelLineX}
                    y2={labelLineY}
                    stroke={isSelected ? leaderActive : leaderIdle}
                    strokeWidth="0.95"
                  />
                )}

                {isSelected ? (
                  <>
                    <circle cx={pin.cx} cy={pin.cy} r={11} fill="rgba(56, 189, 248, 0.24)" />
                    <circle
                      cx={pin.cx}
                      cy={pin.cy}
                      r={5.5}
                      fill={accentColor}
                      stroke="#ffffff"
                      strokeWidth="1.6"
                    />
                  </>
                ) : (
                  <>
                    <circle
                      cx={pin.cx}
                      cy={pin.cy}
                      r={5.5}
                      fill={pinCenterBg}
                      stroke={accentColor}
                      strokeWidth="1.5"
                      className="transition-colors group-hover:stroke-[#38BDF8]"
                    />
                    <circle cx={pin.cx} cy={pin.cy} r={2.1} fill={accentColor} />
                  </>
                )}

                <text
                  x={pin.lx}
                  y={pin.ly}
                  textAnchor={pin.anchor}
                  fontSize={isSelected ? '12.5' : '11'}
                  fontWeight={isSelected ? '700' : '600'}
                  fill={isSelected ? accentColor : inactiveText}
                  stroke={haloColor}
                  strokeWidth="3.2"
                  paintOrder="stroke"
                  className="transition-colors group-hover:fill-[#0284C7]"
                >
                  {label}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </section>
  );
}
