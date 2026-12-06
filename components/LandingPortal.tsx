import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, ChevronDown, Compass, Globe2, Map, MapPin, Moon, Plane, Sun } from 'lucide-react';
import { COPY, LANGUAGES } from '../data/copy';
import { CONTINENT_COUNTRY_ORDER } from '../data/countryRegistry';
import type { ContinentGroup, CountryCode, LanguageCode } from '../types/kroute';
import { IOS_SPRING, IOS_TAP_SCALE } from '../utils/motionConfig';
import { COUNTRY_CATALOG } from '../utils/multilingualSearch';
import { GlobalSearchBar } from './GlobalSearchBar';
import { LiquidSegmentedControl } from './LiquidSegmentedControl';

type PortalMapMode = 'globe' | 'map';
type PortalSceneMode = 'day' | 'night';

const PORTAL_SCENE_COPY: Record<LanguageCode, {
  dayLabel: string;
  nightLabel: string;
  dayEyebrow: string;
  nightEyebrow: string;
  dayMessage: string;
  nightMessage: string;
  dayHeadline: string;
  nightHeadline: string;
}> = {
  ko: {
    dayLabel: '낮의 하늘', nightLabel: '나이트 윈도',
    dayEyebrow: 'A JOURNEY ABOVE THE CLOUDS', nightEyebrow: 'NIGHT WINDOW',
    dayMessage: '구름 위에서 시작되는 나만의 여행을 만나보세요.',
    nightMessage: '도시의 불빛 너머, 다음 여행지를 발견하세요.',
    dayHeadline: '다음 여행의 지평을 열어보세요.',
    nightHeadline: '도시의 불빛 너머로 떠나보세요.',
  },
  en: {
    dayLabel: 'Day Sky', nightLabel: 'Night Window',
    dayEyebrow: 'A JOURNEY ABOVE THE CLOUDS', nightEyebrow: 'NIGHT WINDOW',
    dayMessage: 'Find your next destination above the clouds.',
    nightMessage: 'Discover the city beyond the lights.',
    dayHeadline: 'Your next horizon starts here.',
    nightHeadline: 'Follow the lights somewhere new.',
  },
  ja: {
    dayLabel: '昼の空', nightLabel: 'ナイトウィンドウ',
    dayEyebrow: 'A JOURNEY ABOVE THE CLOUDS', nightEyebrow: 'NIGHT WINDOW',
    dayMessage: '雲の上から、次の旅を見つけましょう。',
    nightMessage: '街の灯りの向こうに、次の目的地を。',
    dayHeadline: '次の旅の地平線へ。',
    nightHeadline: '街の灯りの向こうへ。',
  },
  es: {
    dayLabel: 'Cielo diurno', nightLabel: 'Ventana nocturna',
    dayEyebrow: 'UN VIAJE SOBRE LAS NUBES', nightEyebrow: 'VENTANA NOCTURNA',
    dayMessage: 'Descubre tu próximo viaje sobre las nubes.',
    nightMessage: 'Descubre tu próximo destino más allá de las luces.',
    dayHeadline: 'Tu próximo horizonte comienza aquí.',
    nightHeadline: 'Sigue las luces hacia otro lugar.',
  },
  zh: {
    dayLabel: '白昼天空', nightLabel: '夜景之窗',
    dayEyebrow: '云端之上的旅程', nightEyebrow: '夜景之窗',
    dayMessage: '从云端开启下一段旅程。',
    nightMessage: '越过城市灯火，发现下一站。',
    dayHeadline: '下一段旅程，从这里启程。',
    nightHeadline: '循着灯火，前往新的远方。',
  },
  ru: {
    dayLabel: 'Дневное небо', nightLabel: 'Ночное окно',
    dayEyebrow: 'ПУТЕШЕСТВИЕ НАД ОБЛАКАМИ', nightEyebrow: 'НОЧНОЕ ОКНО',
    dayMessage: 'Откройте следующее путешествие над облаками.',
    nightMessage: 'Найдите новое направление за огнями города.',
    dayHeadline: 'Ваш новый горизонт начинается здесь.',
    nightHeadline: 'Следуйте за огнями в новое место.',
  },
};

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
  onSelectPlace: (provinceId: string, placeId: string) => void;
  onSelectProvince: (provinceId: string) => void;
}

const KOREA_LON_DEG = 127.77;
const KOREA_LAT_DEG = 35.91;
const JAPAN_LON_DEG = 138.25;
const JAPAN_LAT_DEG = 36.20;
const RUSSIA_LON_DEG = 82.0;
const RUSSIA_LAT_DEG = 60.0;
const SINGAPORE_LON_DEG = 103.8198;
const SINGAPORE_LAT_DEG = 1.3521;
const HONG_KONG_LON_DEG = 114.1694;
const HONG_KONG_LAT_DEG = 22.3193;
const MACAU_LON_DEG = 113.5439;
const MACAU_LAT_DEG = 22.1987;
const TAIWAN_LON_DEG = 120.9605;
const TAIWAN_LAT_DEG = 23.6978;
const THAILAND_LON_DEG = 100.5018;
const THAILAND_LAT_DEG = 13.7563;
const VIETNAM_LON_DEG = 108.2022;
const VIETNAM_LAT_DEG = 16.0544;
const PHILIPPINES_LON_DEG = 121.7740;
const PHILIPPINES_LAT_DEG = 12.8797;

// Simplified continent coastline polygons [lon, lat] for lightweight interactive globe rendering
const CONTINENT_POLYS: [number, number][][] = [
  // North America
  [
    [-168, 65],
    [-140, 70],
    [-95, 72],
    [-62, 54],
    [-68, 43],
    [-81, 25],
    [-90, 20],
    [-84, 10],
    [-96, 15],
    [-106, 22],
    [-123, 38],
    [-132, 54],
    [-168, 65],
  ],
  // South America
  [
    [-78, 10],
    [-62, 10],
    [-35, -6],
    [-40, -22],
    [-56, -35],
    [-68, -54],
    [-74, -44],
    [-71, -18],
    [-81, -4],
    [-78, 10],
  ],
  // Europe
  [
    [-10, 36],
    [3, 43],
    [-5, 48],
    [10, 56],
    [22, 69],
    [42, 66],
    [44, 44],
    [28, 40],
    [15, 38],
    [3, 39],
    [-10, 36],
  ],
  // Africa
  [
    [-17, 15],
    [-6, 35],
    [11, 37],
    [33, 31],
    [43, 12],
    [51, 12],
    [40, -10],
    [28, -33],
    [18, -34],
    [12, -16],
    [8, 4],
    [-17, 15],
  ],
  // Asia + Korean Peninsula bulge
  [
    [38, 42],
    [60, 68],
    [110, 73],
    [172, 66],
    [160, 54],
    [142, 52],
    [131, 43],
    [129, 35],
    [126, 35],
    [122, 39],
    [118, 30],
    [108, 20],
    [102, 4],
    [94, 18],
    [80, 8],
    [66, 24],
    [54, 24],
    [35, 30],
    [38, 42],
  ],
  // Australia
  [
    [114, -22],
    [131, -12],
    [144, -14],
    [153, -28],
    [146, -38],
    [129, -32],
    [115, -34],
    [114, -22],
  ],
];

function projectGlobePoint(
  lonDeg: number,
  latDeg: number,
  rotLonDeg: number,
  rotLatDeg: number,
  cx: number,
  cy: number,
  radius: number
): { x: number; y: number; z: number } {
  const lambda = ((lonDeg - rotLonDeg) * Math.PI) / 180;
  const phi = (latDeg * Math.PI) / 180;
  const phi0 = (rotLatDeg * Math.PI) / 180;

  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const cosPhi0 = Math.cos(phi0);
  const sinPhi0 = Math.sin(phi0);
  const cosLam = Math.cos(lambda);
  const sinLam = Math.sin(lambda);

  const x = radius * cosPhi * sinLam;
  const y = radius * (cosPhi0 * sinPhi - sinPhi0 * cosPhi * cosLam);
  const z = sinPhi0 * sinPhi + cosPhi0 * cosPhi * cosLam;

  return { x: cx + x, y: cy - y, z };
}

function drawGlobePin(
  ctx: CanvasRenderingContext2D,
  pt: { x: number; y: number; z: number },
  label: string,
  isSelected: boolean,
  pulsePhase: number,
  labelSide: 'top' | 'bottom' | 'left' | 'right' = 'top'
) {
  if (pt.z <= 0.05) return;

  if (isSelected) {
    const pulseRadius = 10 + Math.sin(pulsePhase) * 4.2;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pulseRadius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(29, 78, 216, 0.24)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#a9e4ff';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.font = '700 11.5px Pretendard, Inter, system-ui, sans-serif';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(3, 17, 31, 0.92)';
    ctx.fillStyle = '#1D4ED8';
  } else {
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#1D4ED8';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = '#1D4ED8';
    ctx.fill();

    ctx.font = '600 10.5px Pretendard, Inter, system-ui, sans-serif';
    ctx.lineWidth = 3.0;
    ctx.strokeStyle = 'rgba(3, 17, 31, 0.96)';
    ctx.fillStyle = 'rgba(231, 246, 255, 0.98)';
  }

  let lx = pt.x;
  let ly = pt.y - (isSelected ? 11 : 9);
  if (labelSide === 'bottom') {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ly = pt.y + (isSelected ? 11 : 9);
  } else if (labelSide === 'left') {
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    lx = pt.x - (isSelected ? 10 : 8);
    ly = pt.y;
  } else if (labelSide === 'right') {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    lx = pt.x + (isSelected ? 10 : 8);
    ly = pt.y;
  } else {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
  }

  ctx.strokeText(label, lx, ly);
  ctx.fillText(label, lx, ly);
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
  onSelectPlace,
  onSelectProvince,
}: LandingPortalProps) {
  const [languageOpen, setLanguageOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>(activeCountry || 'KR');
  const selectedCountryRef = useRef<CountryCode>(selectedCountry);
  const [mode, setMode] = useState<PortalMapMode>('globe');
  const [sceneMode, setSceneMode] = useState<PortalSceneMode>('day');
  const [isExiting, setIsExiting] = useState(false);
  const portalRootRef = useRef<HTMLElement | null>(null);

  // Always start the landing story at its opening scene. Embedded previews and
  // browsers can restore the previous scroll position of a fixed scroll pane.
  useLayoutEffect(() => {
    const root = portalRootRef.current;
    if (!root) return;
    // Reset before paint so an embedded preview cannot open on the old atlas panel.
    root.scrollTop = 0;
    root.scrollLeft = 0;
  }, []);

  useEffect(() => {
    selectedCountryRef.current = selectedCountry;
  }, [selectedCountry]);

  useEffect(() => {
    if (activeCountry) {
      setSelectedCountry(activeCountry);
    }
  }, [activeCountry]);

  const exitTimerRef = useRef<number | null>(null);
  const languageRef = useRef<HTMLDivElement | null>(null);
  const wireframeRef = useRef<SVGSVGElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasSizeRef = useRef({ width: 320, height: 260 });
  const rotationRef = useRef({ lon: 118, lat: 24 });
  const dragRef = useRef({
    active: false,
    moved: false,
    lastX: 0,
    lastY: 0,
    pendingX: 0,
    pendingY: 0,
    hasPendingMove: false,
    rafId: 0,
    startX: 0,
    startY: 0,
  });
  const koreaScreenRef = useRef<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: true,
  });
  const japanScreenRef = useRef<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: true,
  });
  const russiaScreenRef = useRef<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: true,
  });
  const singaporeScreenRef = useRef<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: true,
  });
  const hongKongScreenRef = useRef<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: true,
  });
  const macauScreenRef = useRef<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: true,
  });
  const taiwanScreenRef = useRef<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: true,
  });
  const thailandScreenRef = useRef<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: true,
  });
  const vietnamScreenRef = useRef<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: true,
  });
  const philippinesScreenRef = useRef<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: true,
  });

  const copy = COPY[lang];
  const sceneCopy = PORTAL_SCENE_COPY[lang];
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
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [languageOpen]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
      if (dragRef.current.rafId) cancelAnimationFrame(dragRef.current.rafId);
    };
  }, []);

  // Background wireframe SVG rotation via deltaTime rAF + rotate3d (zero React re-renders, pauses when hidden/exiting/covered)
  useEffect(() => {
    if (isExiting || globePaused) return;
    const svg = wireframeRef.current;
    if (!svg) return;
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let angle = 0;
    let prevTime = performance.now();

    const tick = (now: number) => {
      const dtSec = Math.min(0.05, Math.max(0, (now - prevTime) / 1000));
      prevTime = now;
      angle = (angle + dtSec * 2.0) % 360;
      svg.style.transform = `rotate3d(0, 0, 1, ${angle.toFixed(3)}deg)`;
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId || document.hidden) return;
      prevTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    startLoop();
    document.addEventListener('visibilitychange', onVisibilityChange, { passive: true });
    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [isExiting, globePaused]);

  const handleEnterWith = (callback: () => void) => {
    if (isExiting) return;
    setIsExiting(true);
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      callback();
      return;
    }
    exitTimerRef.current = window.setTimeout(callback, 300);
  };

  // Cache canvas size via ResizeObserver so rAF drawFrame has zero layout reads per frame
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        canvasSizeRef.current = { width: rect.width, height: rect.height };
      }
    };
    syncSize();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) {
        canvasSizeRef.current = { width, height };
      }
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [mode]);

  // Interactive orthographic globe loop — deltaTime synchronized across 60/120/144/240Hz, paused when hidden/flat-map/covered
  useEffect(() => {
    if (mode !== 'globe' || isExiting) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let pulsePhase = 0;
    let prevTime = performance.now();

    const drawFrame = (now: number, scheduleNext = true) => {
      const dtSec = Math.min(0.05, Math.max(0, (now - prevTime) / 1000));
      prevTime = now;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = Math.max(220, canvasSizeRef.current.width || 320);
      const cssH = Math.max(200, canvasSizeRef.current.height || 260);
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssW, cssH);

      if (!dragRef.current.active) {
        rotationRef.current.lon += dtSec * 8.4;
      }
      pulsePhase = (pulsePhase + dtSec * 2.4) % (Math.PI * 2);

      const cx = cssW / 2;
      const cy = cssH / 2;
      const radius = Math.min(cssW, cssH) * 0.40;
      const rotLon = rotationRef.current.lon;
      const rotLat = rotationRef.current.lat;

      // Sphere atmospheric gradient
      const sphereGrad = ctx.createRadialGradient(
        cx - radius * 0.28,
        cy - radius * 0.28,
        radius * 0.12,
        cx,
        cy,
        radius
      );
      sphereGrad.addColorStop(0, 'rgba(118, 205, 247, 0.34)');
      sphereGrad.addColorStop(0.55, 'rgba(31, 116, 164, 0.42)');
      sphereGrad.addColorStop(1, 'rgba(2, 19, 35, 0.96)');

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = sphereGrad;
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(142, 218, 255, 0.58)';
      ctx.stroke();

      // Clip inside globe
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 1, 0, Math.PI * 2);
      ctx.clip();

      // Subtle latitude / longitude wireframe
      ctx.strokeStyle = 'rgba(114, 205, 249, 0.24)';
      ctx.lineWidth = 0.8;
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 10) {
          const pt = projectGlobePoint(lon, lat, rotLon, rotLat, cx, cy, radius);
          if (pt.z > 0) {
            if (!started) {
              ctx.moveTo(pt.x, pt.y);
              started = true;
            } else {
              ctx.lineTo(pt.x, pt.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }
      for (let lon = -150; lon <= 180; lon += 30) {
        ctx.beginPath();
        let started = false;
        for (let lat = -85; lat <= 85; lat += 10) {
          const pt = projectGlobePoint(lon, lat, rotLon, rotLat, cx, cy, radius);
          if (pt.z > 0) {
            if (!started) {
              ctx.moveTo(pt.x, pt.y);
              started = true;
            } else {
              ctx.lineTo(pt.x, pt.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      // Stylized continent outlines
      for (const poly of CONTINENT_POLYS) {
        ctx.beginPath();
        let started = false;
        for (const [lon, lat] of poly) {
          const pt = projectGlobePoint(lon, lat, rotLon, rotLat, cx, cy, radius);
          if (pt.z > -0.08) {
            if (!started) {
              ctx.moveTo(pt.x, pt.y);
              started = true;
            } else {
              ctx.lineTo(pt.x, pt.y);
            }
          } else {
            started = false;
          }
        }
        ctx.fillStyle = 'rgba(21, 93, 137, 0.32)';
        ctx.strokeStyle = 'rgba(98, 198, 244, 0.68)';
        ctx.lineWidth = 1.1;
        ctx.fill();
        ctx.stroke();
      }

      // Restore sphere clip BEFORE drawing pins so labels along perimeter aren't clipped
      ctx.restore();

      const activeC = selectedCountryRef.current;

      // Russia Pin (82.0, 60.0)
      const ruPt = projectGlobePoint(RUSSIA_LON_DEG, RUSSIA_LAT_DEG, rotLon, rotLat, cx, cy, radius);
      russiaScreenRef.current = { x: ruPt.x, y: ruPt.y, visible: ruPt.z > 0.05 };
      drawGlobePin(ctx, ruPt, copy.countryRussia, activeC === 'RU', pulsePhase + 1.1, 'top');

      // Korea Pin (127.77, 35.91)
      const krPt = projectGlobePoint(KOREA_LON_DEG, KOREA_LAT_DEG, rotLon, rotLat, cx, cy, radius);
      koreaScreenRef.current = { x: krPt.x, y: krPt.y, visible: krPt.z > 0.05 };
      drawGlobePin(ctx, krPt, copy.countryKorea, activeC === 'KR', pulsePhase, 'top');

      // Japan Pin (138.25, 36.20)
      const jpPt = projectGlobePoint(JAPAN_LON_DEG, JAPAN_LAT_DEG, rotLon, rotLat, cx, cy, radius);
      japanScreenRef.current = { x: jpPt.x, y: jpPt.y, visible: jpPt.z > 0.05 };
      drawGlobePin(ctx, jpPt, copy.countryJapan, activeC === 'JP', pulsePhase + 0.5, 'right');

      // Hong Kong Pin (114.1694, 22.3193)
      const hkPt = projectGlobePoint(HONG_KONG_LON_DEG, HONG_KONG_LAT_DEG, rotLon, rotLat, cx, cy, radius);
      hongKongScreenRef.current = { x: hkPt.x, y: hkPt.y, visible: hkPt.z > 0.05 };
      drawGlobePin(ctx, hkPt, copy.countryHongKong, activeC === 'HK', pulsePhase + 2.0, 'bottom');

      // Macau Pin (113.5439, 22.1987)
      const moPt = projectGlobePoint(MACAU_LON_DEG, MACAU_LAT_DEG, rotLon, rotLat, cx, cy, radius);
      macauScreenRef.current = { x: moPt.x, y: moPt.y, visible: moPt.z > 0.05 };
      drawGlobePin(ctx, moPt, copy.countryMacau, activeC === 'MO', pulsePhase + 2.5, 'left');

      // Taiwan Pin (120.9605, 23.6978)
      const twPt = projectGlobePoint(TAIWAN_LON_DEG, TAIWAN_LAT_DEG, rotLon, rotLat, cx, cy, radius);
      taiwanScreenRef.current = { x: twPt.x, y: twPt.y, visible: twPt.z > 0.05 };
      drawGlobePin(ctx, twPt, copy.countryTaiwan, activeC === 'TW', pulsePhase + 0.8, 'right');

      // Thailand Pin (100.5018, 13.7563)
      const thPt = projectGlobePoint(THAILAND_LON_DEG, THAILAND_LAT_DEG, rotLon, rotLat, cx, cy, radius);
      thailandScreenRef.current = { x: thPt.x, y: thPt.y, visible: thPt.z > 0.05 };
      drawGlobePin(ctx, thPt, copy.countryThailand, activeC === 'TH', pulsePhase + 1.3, 'left');

      // Vietnam Pin (108.2022, 16.0544)
      const vnPt = projectGlobePoint(VIETNAM_LON_DEG, VIETNAM_LAT_DEG, rotLon, rotLat, cx, cy, radius);
      vietnamScreenRef.current = { x: vnPt.x, y: vnPt.y, visible: vnPt.z > 0.05 };
      drawGlobePin(ctx, vnPt, copy.countryVietnam, activeC === 'VN', pulsePhase + 1.45, 'right');

      // Philippines Pin (121.7740, 12.8797)
      const phPt = projectGlobePoint(PHILIPPINES_LON_DEG, PHILIPPINES_LAT_DEG, rotLon, rotLat, cx, cy, radius);
      philippinesScreenRef.current = { x: phPt.x, y: phPt.y, visible: phPt.z > 0.05 };
      drawGlobePin(ctx, phPt, copy.countryPhilippines, activeC === 'PH', pulsePhase + 1.75, 'right');

      // Singapore Pin (103.8198, 1.3521)
      const sgPt = projectGlobePoint(SINGAPORE_LON_DEG, SINGAPORE_LAT_DEG, rotLon, rotLat, cx, cy, radius);
      singaporeScreenRef.current = { x: sgPt.x, y: sgPt.y, visible: sgPt.z > 0.05 };
      drawGlobePin(ctx, sgPt, copy.countrySingapore, activeC === 'SG', pulsePhase + 1.6, 'bottom');

      ctx.restore();

      if (scheduleNext && !globePaused && !document.hidden) {
        rafId = requestAnimationFrame((nextNow) => drawFrame(nextNow, true));
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (rafId || globePaused || document.hidden) return;
      prevTime = performance.now();
      rafId = requestAnimationFrame((nextNow) => drawFrame(nextNow, true));
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden || globePaused) stopLoop();
      else startLoop();
    };

    if (globePaused) {
      drawFrame(performance.now(), false);
    } else {
      startLoop();
    }
    document.addEventListener('visibilitychange', onVisibilityChange, { passive: true });
    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [mode, isExiting, globePaused, copy.countryKorea, copy.countryJapan, copy.countryRussia, copy.countrySingapore, copy.countryHongKong, copy.countryMacau, copy.countryTaiwan, copy.countryThailand, copy.countryVietnam, copy.countryPhilippines, selectedCountry]);

  const modes: { id: PortalMapMode; label: string; icon: typeof Globe2 }[] = [
    { id: 'globe', label: copy.countryModeGlobe, icon: Globe2 },
    { id: 'map', label: copy.countryModeMap, icon: Map },
  ];

  const handleExploreSelected = () => {
    if (selectedCountry === 'RU') {
      handleEnterWith(onExploreRussia);
    } else if (selectedCountry === 'JP') {
      if (onExploreJapan) handleEnterWith(onExploreJapan);
    } else if (selectedCountry === 'SG') {
      if (onExploreSingapore) handleEnterWith(onExploreSingapore);
    } else if (selectedCountry === 'HK') {
      if (onExploreHongKong) handleEnterWith(onExploreHongKong);
    } else if (selectedCountry === 'MO') {
      if (onExploreMacau) handleEnterWith(onExploreMacau);
    } else if (selectedCountry === 'TW') {
      if (onExploreTaiwan) handleEnterWith(onExploreTaiwan);
    } else if (selectedCountry === 'TH') {
      if (onExploreThailand) handleEnterWith(onExploreThailand);
    } else if (selectedCountry === 'VN') {
      if (onExploreVietnam) handleEnterWith(onExploreVietnam);
    } else if (selectedCountry === 'PH') {
      if (onExplorePhilippines) handleEnterWith(onExplorePhilippines);
    } else {
      handleEnterWith(onExploreKorea);
    }
  };

  const buttonLabel =
    selectedCountry === 'RU'
      ? copy.countrySelectRussiaAction
      : selectedCountry === 'JP'
        ? copy.countrySelectJapanAction
        : selectedCountry === 'SG'
          ? copy.countrySelectSingaporeAction
          : selectedCountry === 'HK'
            ? copy.countrySelectHongKongAction
            : selectedCountry === 'MO'
              ? copy.countrySelectMacauAction
              : selectedCountry === 'TW'
                ? copy.countrySelectTaiwanAction
                : selectedCountry === 'TH'
                  ? copy.countrySelectThailandAction
                  : selectedCountry === 'VN'
                    ? copy.countrySelectVietnamAction
                    : selectedCountry === 'PH'
                      ? copy.countrySelectPhilippinesAction
                      : copy.countrySelectKoreaAction;

  return (
    <main
      ref={portalRootRef}
      className={`landing-portal landing-scroll-story fixed inset-0 z-[70] flex h-[100dvh] w-full flex-col overflow-y-auto overflow-x-hidden px-4 pt-[max(14px,env(safe-area-inset-top))] pb-[max(16px,env(safe-area-inset-bottom))] sm:px-8 sm:py-6 ${
        sceneMode === 'night' ? 'is-night-window' : 'is-day-sky'
      } ${isExiting ? 'is-exiting' : ''}`}
      data-testid="landing-portal"
      data-experience-scene="departure"
      aria-label="V.ROUTE"
    >
      <div aria-hidden="true" className="landing-mesh landing-mesh-sky" />
      <div aria-hidden="true" className="landing-mesh landing-mesh-indigo" />
      <div aria-hidden="true" className="landing-flight-scene">
        <div className="landing-cloud landing-cloud-one" />
        <div className="landing-cloud landing-cloud-two" />
        <div className="landing-flight-path" />
        <div className="landing-flight-plane"><Plane className="h-full w-full" strokeWidth={1.4} /></div>
        <div className="landing-night-stars" />
      </div>
      <div aria-hidden="true" className="landing-globe-wrap">
        <svg
          ref={wireframeRef}
          className="landing-globe-wireframe"
          viewBox="0 0 600 600"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="landingWireShade" cx="35%" cy="32%" r="68%">
              <stop offset="0%" stopColor="rgba(255, 255, 255, 0.55)" />
              <stop offset="65%" stopColor="rgba(186, 230, 253, 0.16)" />
              <stop offset="100%" stopColor="rgba(96, 165, 250, 0.08)" />
            </radialGradient>
          </defs>
          <circle
            cx="300"
            cy="300"
            r="268"
            fill="url(#landingWireShade)"
            stroke="rgba(255, 255, 255, 0.72)"
            strokeWidth="1.4"
          />
          <circle
            cx="300"
            cy="300"
            r="238"
            stroke="rgba(56, 189, 248, 0.24)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <ellipse cx="300" cy="300" rx="205" ry="268" stroke="rgba(14, 165, 233, 0.22)" strokeWidth="1" />
          <ellipse cx="300" cy="300" rx="132" ry="268" stroke="rgba(14, 165, 233, 0.20)" strokeWidth="1" />
          <ellipse cx="300" cy="300" rx="58" ry="268" stroke="rgba(14, 165, 233, 0.18)" strokeWidth="1" />
          <line x1="300" y1="32" x2="300" y2="568" stroke="rgba(14, 165, 233, 0.20)" strokeWidth="1" />
          <line x1="32" y1="300" x2="568" y2="300" stroke="rgba(14, 165, 233, 0.24)" strokeWidth="1.1" />
          <ellipse cx="300" cy="212" rx="253" ry="52" stroke="rgba(56, 189, 248, 0.22)" strokeWidth="1" />
          <ellipse cx="300" cy="388" rx="253" ry="52" stroke="rgba(56, 189, 248, 0.22)" strokeWidth="1" />
          <ellipse cx="300" cy="130" rx="198" ry="34" stroke="rgba(99, 102, 241, 0.18)" strokeWidth="1" />
          <ellipse cx="300" cy="470" rx="198" ry="34" stroke="rgba(99, 102, 241, 0.18)" strokeWidth="1" />
        </svg>
      </div>

      <section
        className="landing-cinematic-hero"
        data-testid="landing-cinematic-hero"
        aria-label="V.ROUTE cinematic introduction"
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const x = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
          const y = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
          event.currentTarget.style.setProperty('--pointer-x', `${x.toFixed(3)}`);
          event.currentTarget.style.setProperty('--pointer-y', `${y.toFixed(3)}`);
        }}
        onPointerLeave={(event) => {
          event.currentTarget.style.setProperty('--pointer-x', '0');
          event.currentTarget.style.setProperty('--pointer-y', '0');
        }}
      >
        <img
          className="landing-hero-art"
          src="/assets/vroute-flight-hero.webp"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
        />
        <div className="landing-hero-topbar">
          <a className="landing-hero-brand" href="#landing-destinations" onClick={(event) => {
            event.preventDefault();
            document.getElementById('landing-destinations')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }} aria-label="V.ROUTE home">
            <img src="/icon.svg" alt="" />
            <span>V.ROUTE</span>
            <small>TRAVEL, IN MOTION</small>
          </a>
          <div className="landing-hero-top-actions">
            <label className="landing-hero-language">
              <span className="sr-only">{copy.language}</span>
              <Globe2 aria-hidden="true" />
              <select value={lang} onChange={(event) => onChangeLang(event.target.value as LanguageCode)} aria-label={copy.language}>
                {LANGUAGES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
              <ChevronDown aria-hidden="true" />
            </label>
            <button
              type="button"
              className="landing-hero-theme-toggle"
              onClick={() => setSceneMode((current) => current === 'day' ? 'night' : 'day')}
              aria-pressed={sceneMode === 'night'}
              aria-label={sceneMode === 'night' ? sceneCopy.dayLabel : sceneCopy.nightLabel}
              title={sceneMode === 'night' ? sceneCopy.dayLabel : sceneCopy.nightLabel}
            >
              {sceneMode === 'night' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
              <span>{sceneMode === 'night' ? sceneCopy.nightLabel : sceneCopy.dayLabel}</span>
            </button>
          </div>
        </div>
        <div className="landing-hero-atmosphere" aria-hidden="true">
          <div className="landing-hero-cloud landing-hero-cloud-a" />
          <div className="landing-hero-cloud landing-hero-cloud-b" />
          <div className="landing-hero-cloud landing-hero-cloud-c" />
          <div className="landing-hero-orbit landing-hero-orbit-a" />
          <div className="landing-hero-orbit landing-hero-orbit-b" />
          <div className="landing-hero-flight-path" />
          <div className="landing-hero-plane-wrap">
            <div className="landing-hero-plane"><Plane strokeWidth={0.75} /></div>
            <span className="landing-hero-plane-glow" />
          </div>
          <div className="landing-hero-coordinate landing-hero-coordinate-a">37° 27′ N&nbsp; / &nbsp;126° 26′ E<br /><b>ICN · DEPARTURE</b></div>
          <div className="landing-hero-coordinate landing-hero-coordinate-b">01 / 04<br /><b>THE WORLD IS OPEN</b></div>
        </div>
        <div className="landing-hero-copy">
          <span className="landing-hero-overline"><i /> V.ROUTE · {sceneMode === 'night' ? sceneCopy.nightEyebrow : sceneCopy.dayEyebrow}</span>
          <h2>{sceneMode === 'night' ? sceneCopy.nightHeadline : sceneCopy.dayHeadline}</h2>
          <p>{sceneMode === 'night' ? sceneCopy.nightMessage : sceneCopy.dayMessage}</p>
          <button
            type="button"
            className="landing-hero-cta"
            onClick={() => document.getElementById('landing-destinations')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          >
            <span>EXPLORE DESTINATIONS</span><span className="landing-hero-cta-icon">↘</span>
          </button>
          <div className="landing-hero-index"><b>01</b><span /> THE DEPARTURE</div>
        </div>
        <div className="landing-hero-bottomline" aria-hidden="true"><span>CURATED FOR THE CURIOUS</span><span>SCROLL TO BEGIN ↓</span><span>EST. V.ROUTE</span></div>
      </section>

      <motion.div
        id="landing-destinations"
        initial={{ y: 28, opacity: 0, scale: 0.975 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{
          delay: 0.6,
          ...IOS_SPRING,
        }}
        className="landing-experience-shell relative z-10 mx-auto flex w-full max-w-[680px] flex-1 flex-col justify-center gap-3 sm:gap-3.5 pb-6"
      >
        {/* Compact Brand Header + 6-Language Dropdown */}
        <header className="relative z-50 flex h-14 shrink-0 items-center justify-between gap-2 overflow-visible">
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <div className="landing-brand-icon flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-[12px] overflow-hidden shadow-sm shadow-sky-500/20">
              <img src="/icon.svg" alt="V.ROUTE" className="h-full w-full object-cover" />
            </div>
            <h1 className="shrink-0 whitespace-nowrap text-[19px] sm:text-[22px] font-bold tracking-[-0.04em] text-slate-950 leading-none">
              V.ROUTE
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              data-testid="landing-scene-mode"
              data-scene-mode={sceneMode}
              whileTap={{ scale: IOS_TAP_SCALE }}
              transition={IOS_SPRING}
              onClick={() => setSceneMode((current) => current === 'day' ? 'night' : 'day')}
              aria-label={sceneMode === 'night' ? sceneCopy.dayLabel : sceneCopy.nightLabel}
              aria-pressed={sceneMode === 'night'}
              title={sceneMode === 'night' ? sceneCopy.dayLabel : sceneCopy.nightLabel}
              className="landing-scene-toggle ios-glass-dock glass-interactive inline-flex h-10 w-10 items-center justify-center rounded-full"
            >
              {sceneMode === 'night' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </motion.button>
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
              className="ios-glass-dock glass-interactive glass-elastic inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-3 sm:px-3.5 text-xs sm:text-sm font-semibold text-slate-900 whitespace-nowrap"
            >
              <Globe2 className="h-3.5 w-3.5 shrink-0 text-sky-700" />
              <span className="whitespace-nowrap shrink-0">{currentLanguage.label}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 text-slate-500 transition-transform duration-300 ease-out ${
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
                languageOpen
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: -6, scale: 0.97 }
              }
              transition={IOS_SPRING}
              style={{ pointerEvents: languageOpen ? 'auto' : 'none', transformOrigin: 'top right' }}
              className="language-menu ios-glass-sheet is-floating-panel absolute right-0 top-full mt-2 w-44 rounded-2xl p-1.5 z-50"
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
                    className={`glass-interactive flex min-h-11 w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] whitespace-nowrap ${
                      selected
                        ? 'bg-sky-600/10 font-bold text-blue-800'
                        : 'font-semibold text-slate-800 hover:bg-slate-900/5'
                    }`}
                  >
                    <span>{item.label}</span>
                    {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                  </button>
                );
              })}
            </motion.div>
            </div>
          </div>
        </header>

        <div className="landing-story-intro" aria-live="polite">
          <span className="landing-story-eyebrow">V.ROUTE · {sceneMode === 'night' ? sceneCopy.nightEyebrow : sceneCopy.dayEyebrow}</span>
          <h2 className="landing-story-headline">{sceneMode === 'night' ? sceneCopy.nightHeadline : sceneCopy.dayHeadline}</h2>
          <p>{sceneMode === 'night' ? sceneCopy.nightMessage : sceneCopy.dayMessage}</p>
          <div className="landing-story-steps" aria-hidden="true">
            <span><b>01</b> DESTINATION</span>
            <i />
            <span><b>02</b> EXPLORE</span>
            <i />
            <span><b>03</b> JOURNEY</span>
          </div>
        </div>

        {/* Unified 6-Language Search Bar */}
        <div className="landing-search-wrap relative z-30 shrink-0">
          <GlobalSearchBar
            lang={lang}
            activeCountry={selectedCountry}
            variant="modal"
            onSelectKorea={() => {
              setSelectedCountry('KR');
              handleEnterWith(onExploreKorea);
            }}
            onSelectCountry={(countryId) => {
              if (countryId === 'RU') {
                setSelectedCountry('RU');
                handleEnterWith(onExploreRussia);
              } else if (countryId === 'JP') {
                setSelectedCountry('JP');
                if (onExploreJapan) handleEnterWith(onExploreJapan);
              } else if (countryId === 'SG') {
                setSelectedCountry('SG');
                if (onExploreSingapore) handleEnterWith(onExploreSingapore);
              } else if (countryId === 'HK') {
                setSelectedCountry('HK');
                if (onExploreHongKong) handleEnterWith(onExploreHongKong);
              } else if (countryId === 'MO') {
                setSelectedCountry('MO');
                if (onExploreMacau) handleEnterWith(onExploreMacau);
              } else if (countryId === 'TW') {
                setSelectedCountry('TW');
                if (onExploreTaiwan) handleEnterWith(onExploreTaiwan);
              } else if (countryId === 'TH') {
                setSelectedCountry('TH');
                if (onExploreThailand) handleEnterWith(onExploreThailand);
              } else if (countryId === 'VN') {
                setSelectedCountry('VN');
                if (onExploreVietnam) handleEnterWith(onExploreVietnam);
              } else if (countryId === 'PH') {
                setSelectedCountry('PH');
                if (onExplorePhilippines) handleEnterWith(onExplorePhilippines);
              } else {
                setSelectedCountry('KR');
                handleEnterWith(onExploreKorea);
              }
            }}
            onSelectProvince={(provinceId) =>
              handleEnterWith(() => onSelectProvince(provinceId))
            }
            onSelectPlace={(provinceId, placeId) =>
              handleEnterWith(() => onSelectPlace(provinceId, placeId))
            }
          />
        </div>

        {/* 2-Pill Mode Toggle (Globe | Flat Map) */}
        <div className="landing-mode-toggle relative z-20 mx-auto w-full max-w-[320px] shrink-0">
          <LiquidSegmentedControl
            layoutId="portal-mode-droplet"
            activeId={mode}
            items={modes.map((item) => ({
              id: item.id,
              label: item.label,
              icon: item.icon,
              dataAttributes: { 'data-country-mode': item.id },
            }))}
            onSelect={(nextMode) => {
              setMode(nextMode);
            }}
            buttonClassName="min-h-[44px] gap-1.5 px-3.5 py-1.5 text-xs sm:text-[13px] font-bold"
            activeButtonClassName="text-sky-900"
            inactiveButtonClassName="text-slate-700 hover:text-slate-950"
            iconClassName="h-4 w-4 shrink-0"
          />
        </div>

        {/* Main Clear Liquid Glass Stage (Interactive Globe or Flat Map) */}
        <section
          data-glass-draggable="true"
          className="landing-glass-card ios-glass-dock relative z-10 flex w-full flex-col rounded-[32px] p-4 pb-6 sm:p-5 sm:pb-7"
        >
          <div
            data-glass-drag-handle
            aria-hidden="true"
            className="glass-drag-handle"
            title="Drag glass surface"
          />
          <div className="squircle-inner-16 relative h-[250px] sm:h-[295px] md:h-[310px] w-full shrink-0 overflow-hidden isolate rounded-[16px]">
            <motion.div
              className="portal-mode-track"
              initial={false}
              animate={{ x: mode === 'globe' ? '0%' : '-50%' }}
              transition={IOS_SPRING}
            >
              <div
                className={`portal-mode-panel ${
                  mode === 'globe' ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                aria-hidden={mode !== 'globe'}
                inert={mode !== 'globe'}
              >
                <canvas
                  ref={canvasRef}
                  data-testid="country-globe-canvas"
                  onPointerDown={(event) => {
                    if (dragRef.current.rafId) {
                      cancelAnimationFrame(dragRef.current.rafId);
                    }
                    dragRef.current = {
                      active: true,
                      moved: false,
                      lastX: event.clientX,
                      lastY: event.clientY,
                      pendingX: event.clientX,
                      pendingY: event.clientY,
                      hasPendingMove: false,
                      rafId: 0,
                      startX: event.clientX,
                      startY: event.clientY,
                    };
                  }}
                  onPointerMove={(event) => {
                    const drag = dragRef.current;
                    if (!drag.active) return;
                    drag.pendingX = event.clientX;
                    drag.pendingY = event.clientY;
                    drag.hasPendingMove = true;
                    if (drag.rafId) return;
                    drag.rafId = requestAnimationFrame(() => {
                      drag.rafId = 0;
                      if (!drag.active || !drag.hasPendingMove) return;
                      drag.hasPendingMove = false;
                      const dx = drag.pendingX - drag.lastX;
                      const dy = drag.pendingY - drag.lastY;
                      drag.lastX = drag.pendingX;
                      drag.lastY = drag.pendingY;
                      if (
                        Math.hypot(drag.pendingX - drag.startX, drag.pendingY - drag.startY) > 5
                      ) {
                        drag.moved = true;
                      }
                      rotationRef.current.lon -= dx * 0.45;
                      rotationRef.current.lat = Math.max(
                        -55,
                        Math.min(60, rotationRef.current.lat + dy * 0.35)
                      );
                    });
                  }}
                  onPointerUp={(event) => {
                    if (dragRef.current.rafId) {
                      cancelAnimationFrame(dragRef.current.rafId);
                      dragRef.current.rafId = 0;
                    }
                    const wasDrag = dragRef.current.moved;
                    dragRef.current.active = false;
                    if (wasDrag) return;

                    const rect = event.currentTarget.getBoundingClientRect();
                    const clickX = event.clientX - rect.left;
                    const clickY = event.clientY - rect.top;
                    const candidates: { code: CountryCode; ref: { x: number; y: number; visible: boolean } }[] = [
                      { code: 'KR', ref: koreaScreenRef.current },
                      { code: 'JP', ref: japanScreenRef.current },
                      { code: 'RU', ref: russiaScreenRef.current },
                      { code: 'SG', ref: singaporeScreenRef.current },
                      { code: 'HK', ref: hongKongScreenRef.current },
                      { code: 'MO', ref: macauScreenRef.current },
                      { code: 'TW', ref: taiwanScreenRef.current },
                      { code: 'TH', ref: thailandScreenRef.current },
                      { code: 'VN', ref: vietnamScreenRef.current },
                      { code: 'PH', ref: philippinesScreenRef.current },
                    ];
                    let best: { code: CountryCode; dist: number } | null = null;
                    for (const c of candidates) {
                      if (!c.ref.visible) continue;
                      const d = Math.hypot(clickX - c.ref.x, clickY - c.ref.y);
                      if (d <= 32 && (!best || d < best.dist)) {
                        best = { code: c.code, dist: d };
                      }
                    }
                    if (!best) {
                      return;
                    }
                    if (selectedCountryRef.current === best.code) {
                      if (best.code === 'KR') handleEnterWith(onExploreKorea);
                      else if (best.code === 'JP' && onExploreJapan) handleEnterWith(onExploreJapan);
                      else if (best.code === 'RU') handleEnterWith(onExploreRussia);
                      else if (best.code === 'SG' && onExploreSingapore) handleEnterWith(onExploreSingapore);
                      else if (best.code === 'HK' && onExploreHongKong) handleEnterWith(onExploreHongKong);
                      else if (best.code === 'MO' && onExploreMacau) handleEnterWith(onExploreMacau);
                      else if (best.code === 'TW' && onExploreTaiwan) handleEnterWith(onExploreTaiwan);
                      else if (best.code === 'TH' && onExploreThailand) handleEnterWith(onExploreThailand);
                      else if (best.code === 'VN' && onExploreVietnam) handleEnterWith(onExploreVietnam);
                      else if (best.code === 'PH' && onExplorePhilippines) handleEnterWith(onExplorePhilippines);
                    } else {
                      setSelectedCountry(best.code);
                    }
                  }}
                  onPointerCancel={() => {
                    if (dragRef.current.rafId) {
                      cancelAnimationFrame(dragRef.current.rafId);
                      dragRef.current.rafId = 0;
                    }
                    dragRef.current.active = false;
                  }}
                  className="h-full w-full cursor-grab active:cursor-grabbing touch-none select-none rounded-2xl"
                />
              </div>

              <div
                className={`portal-mode-panel ${
                  mode === 'map' ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                aria-hidden={mode !== 'map'}
                inert={mode !== 'map'}
              >
                <svg
                  data-testid="country-flat-map"
                  viewBox="0 0 640 300"
                  preserveAspectRatio="xMidYMid meet"
                  className="h-full w-full rounded-2xl bg-transparent select-none"
                >
                  <g
                    fill="rgba(23, 92, 135, 0.48)"
                    stroke="rgba(113, 205, 249, 0.62)"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  >
                    {/* North America */}
                    <path d="M46,54 L132,38 L206,58 L194,104 L148,128 L120,148 L96,136 L74,104 Z" />
                    {/* South America */}
                    <path d="M160,162 L212,172 L226,214 L198,274 L176,266 L156,212 Z" />
                    {/* Europe */}
                    <path d="M292,52 L356,42 L378,76 L348,104 L298,102 L286,78 Z" />
                    {/* Africa */}
                    <path d="M294,116 L362,118 L392,164 L362,246 L326,244 L298,176 L278,144 Z" />
                    {/* Asia */}
                    <path d="M368,46 L562,48 L586,96 L544,140 L488,164 L436,154 L392,126 L366,86 Z" />
                    {/* Australia */}
                    <path d="M494,196 L564,194 L582,238 L538,258 L496,236 Z" />
                  </g>

                  {/* Korea Pin */}
                  <g
                    data-testid="korea-flat-pin"
                    transform="translate(534, 108)"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (selectedCountry === 'KR') {
                        handleEnterWith(onExploreKorea);
                      } else {
                        setSelectedCountry('KR');
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <circle r="22" fill="transparent" />
                    {selectedCountry === 'KR' ? (
                      <>
                        <circle
                          r="11.5"
                          fill="rgba(29, 78, 216, 0.24)"
                          className="pin-active-halo"
                        />
                        <circle r="6" fill="#1D4ED8" stroke="#ffffff" strokeWidth="2.2" />
                        <text
                          x="0"
                          y="-13"
                          textAnchor="middle"
                          fontSize="11.5"
                          fontWeight="700"
                          fill="#a9e4ff"
                          stroke="rgba(3,17,31,0.96)"
                          strokeWidth="3.2"
                          paintOrder="stroke"
                        >
                          {copy.countryKorea}
                        </text>
                      </>
                    ) : (
                      <>
                        <circle r="5" fill="#ffffff" stroke="#1D4ED8" strokeWidth="1.8" />
                        <circle r="2.2" fill="#1D4ED8" />
                        <text
                          x="0"
                          y="-11"
                          textAnchor="middle"
                          fontSize="10.5"
                          fontWeight="600"
                          fill="rgba(231, 246, 255, 0.98)"
                          stroke="rgba(3,17,31,0.96)"
                          strokeWidth="2.8"
                          paintOrder="stroke"
                        >
                          {copy.countryKorea}
                        </text>
                      </>
                    )}
                  </g>

                  {/* Japan Pin */}
                  <g
                    data-testid="japan-flat-pin"
                    transform="translate(562, 114)"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (selectedCountry === 'JP') {
                        handleExploreSelected();
                      } else {
                        setSelectedCountry('JP');
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <circle r="18" fill="transparent" />
                    {selectedCountry === 'JP' ? (
                      <>
                        <circle
                          r="11.5"
                          fill="rgba(29, 78, 216, 0.24)"
                          className="pin-active-halo"
                        />
                        <circle r="6" fill="#1D4ED8" stroke="#ffffff" strokeWidth="2.2" />
                        <text
                          x="10"
                          y="4"
                          textAnchor="start"
                          fontSize="11.5"
                          fontWeight="700"
                          fill="#a9e4ff"
                          stroke="rgba(3,17,31,0.96)"
                          strokeWidth="3.2"
                          paintOrder="stroke"
                        >
                          {copy.countryJapan}
                        </text>
                      </>
                    ) : (
                      <>
                        <circle r="5" fill="#ffffff" stroke="#1D4ED8" strokeWidth="1.8" />
                        <circle r="2.2" fill="#1D4ED8" />
                        <text
                          x="9"
                          y="3.5"
                          textAnchor="start"
                          fontSize="10.5"
                          fontWeight="600"
                          fill="rgba(231, 246, 255, 0.98)"
                          stroke="rgba(3,17,31,0.96)"
                          strokeWidth="2.8"
                          paintOrder="stroke"
                        >
                          {copy.countryJapan}
                        </text>
                      </>
                    )}
                  </g>

                  {/* Russia Pin */}
                  <g
                    data-testid="russia-flat-pin"
                    transform="translate(466, 72)"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (selectedCountry === 'RU') {
                        handleEnterWith(onExploreRussia);
                      } else {
                        setSelectedCountry('RU');
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <circle r="22" fill="transparent" />
                    {selectedCountry === 'RU' ? (
                      <>
                        <circle
                          r="11.5"
                          fill="rgba(29, 78, 216, 0.22)"
                          className="pin-active-halo"
                        />
                        <circle r="6" fill="#1D4ED8" stroke="#ffffff" strokeWidth="2.2" />
                        <text
                          x="0"
                          y="-13"
                          textAnchor="middle"
                          fontSize="11.5"
                          fontWeight="700"
                          fill="#a9e4ff"
                          stroke="rgba(3,17,31,0.96)"
                          strokeWidth="3.2"
                          paintOrder="stroke"
                        >
                          {copy.countryRussia}
                        </text>
                      </>
                    ) : (
                      <>
                        <circle r="5" fill="#ffffff" stroke="#1D4ED8" strokeWidth="1.8" />
                        <circle r="2.2" fill="#1D4ED8" />
                        <text
                          x="0"
                          y="-11"
                          textAnchor="middle"
                          fontSize="10.5"
                          fontWeight="600"
                          fill="rgba(231, 246, 255, 0.98)"
                          stroke="rgba(3,17,31,0.96)"
                          strokeWidth="2.8"
                          paintOrder="stroke"
                        >
                          {copy.countryRussia}
                        </text>
                      </>
                    )}
                  </g>

                  {/* Hong Kong Pin */}
                  <g
                    data-testid="hongkong-flat-pin"
                    transform="translate(512, 134)"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (selectedCountry === 'HK') {
                        if (onExploreHongKong) handleEnterWith(onExploreHongKong);
                      } else {
                        setSelectedCountry('HK');
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <circle r="14" fill="transparent" />
                    {selectedCountry === 'HK' ? (
                      <>
                        <circle r="11.5" fill="rgba(29, 78, 216, 0.24)" className="pin-active-halo" />
                        <circle r="6" fill="#1D4ED8" stroke="#ffffff" strokeWidth="2.2" />
                        <text x="0" y="16" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#a9e4ff" stroke="rgba(3,17,31,0.96)" strokeWidth="3.2" paintOrder="stroke">{copy.countryHongKong}</text>
                      </>
                    ) : (
                      <>
                        <circle r="5" fill="#ffffff" stroke="#1D4ED8" strokeWidth="1.8" />
                        <circle r="2.2" fill="#1D4ED8" />
                        <text x="0" y="15" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="rgba(231, 246, 255, 0.98)" stroke="rgba(3,17,31,0.96)" strokeWidth="2.8" paintOrder="stroke">{copy.countryHongKong}</text>
                      </>
                    )}
                  </g>

                  {/* Macau Pin */}
                  <g
                    data-testid="macau-flat-pin"
                    transform="translate(501, 136)"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (selectedCountry === 'MO') {
                        if (onExploreMacau) handleEnterWith(onExploreMacau);
                      } else {
                        setSelectedCountry('MO');
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <circle r="14" fill="transparent" />
                    {selectedCountry === 'MO' ? (
                      <>
                        <circle r="11.5" fill="rgba(29, 78, 216, 0.24)" className="pin-active-halo" />
                        <circle r="6" fill="#1D4ED8" stroke="#ffffff" strokeWidth="2.2" />
                        <text x="-10" y="4" textAnchor="end" fontSize="11.5" fontWeight="700" fill="#a9e4ff" stroke="rgba(3,17,31,0.96)" strokeWidth="3.2" paintOrder="stroke">{copy.countryMacau}</text>
                      </>
                    ) : (
                      <>
                        <circle r="5" fill="#ffffff" stroke="#1D4ED8" strokeWidth="1.8" />
                        <circle r="2.2" fill="#1D4ED8" />
                        <text x="-9" y="3.5" textAnchor="end" fontSize="10.5" fontWeight="600" fill="rgba(231, 246, 255, 0.98)" stroke="rgba(3,17,31,0.96)" strokeWidth="2.8" paintOrder="stroke">{copy.countryMacau}</text>
                      </>
                    )}
                  </g>

                  {/* Singapore Pin */}
                  <g
                    data-testid="singapore-flat-pin"
                    transform="translate(492, 166)"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (selectedCountry === 'SG') {
                        if (onExploreSingapore) handleEnterWith(onExploreSingapore);
                      } else {
                        setSelectedCountry('SG');
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <circle r="18" fill="transparent" />
                    {selectedCountry === 'SG' ? (
                      <>
                        <circle r="11.5" fill="rgba(29, 78, 216, 0.24)" className="pin-active-halo" />
                        <circle r="6" fill="#1D4ED8" stroke="#ffffff" strokeWidth="2.2" />
                        <text x="0" y="18" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#a9e4ff" stroke="rgba(3,17,31,0.96)" strokeWidth="3.2" paintOrder="stroke">{copy.countrySingapore}</text>
                      </>
                    ) : (
                      <>
                        <circle r="5" fill="#ffffff" stroke="#1D4ED8" strokeWidth="1.8" />
                        <circle r="2.2" fill="#1D4ED8" />
                        <text x="0" y="16" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="rgba(231, 246, 255, 0.98)" stroke="rgba(3,17,31,0.96)" strokeWidth="2.8" paintOrder="stroke">{copy.countrySingapore}</text>
                      </>
                    )}
                  </g>
                  {/* Taiwan Pin */}
                  <g
                    data-testid="taiwan-flat-pin"
                    transform="translate(534, 127)"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (selectedCountry === 'TW') {
                        if (onExploreTaiwan) handleEnterWith(onExploreTaiwan);
                      } else {
                        setSelectedCountry('TW');
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <circle r="15" fill="transparent" />
                    {selectedCountry === 'TW' ? (
                      <>
                        <circle r="11.5" fill="rgba(29, 78, 216, 0.24)" className="pin-active-halo" />
                        <circle r="6" fill="#1D4ED8" stroke="#ffffff" strokeWidth="2.2" />
                        <text x="10" y="3.5" textAnchor="start" fontSize="11.5" fontWeight="700" fill="#a9e4ff" stroke="rgba(3,17,31,0.96)" strokeWidth="3.2" paintOrder="stroke">{copy.countryTaiwan}</text>
                      </>
                    ) : (
                      <>
                        <circle r="5" fill="#ffffff" stroke="#1D4ED8" strokeWidth="1.8" />
                        <circle r="2.2" fill="#1D4ED8" />
                        <text x="9" y="3" textAnchor="start" fontSize="10.5" fontWeight="600" fill="rgba(231, 246, 255, 0.98)" stroke="rgba(3,17,31,0.96)" strokeWidth="2.8" paintOrder="stroke">{copy.countryTaiwan}</text>
                      </>
                    )}
                  </g>
                  {/* Thailand Pin */}
                  <g
                    data-testid="thailand-flat-pin"
                    transform="translate(476, 146)"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (selectedCountry === 'TH') {
                        if (onExploreThailand) handleEnterWith(onExploreThailand);
                      } else {
                        setSelectedCountry('TH');
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <circle r="15" fill="transparent" />
                    {selectedCountry === 'TH' ? (
                      <>
                        <circle r="11.5" fill="rgba(29, 78, 216, 0.24)" className="pin-active-halo" />
                        <circle r="6" fill="#1D4ED8" stroke="#ffffff" strokeWidth="2.2" />
                        <text x="-10" y="3.5" textAnchor="end" fontSize="11.5" fontWeight="700" fill="#a9e4ff" stroke="rgba(3,17,31,0.96)" strokeWidth="3.2" paintOrder="stroke">{copy.countryThailand}</text>
                      </>
                    ) : (
                      <>
                        <circle r="5" fill="#ffffff" stroke="#1D4ED8" strokeWidth="1.8" />
                        <circle r="2.2" fill="#1D4ED8" />
                        <text x="-9" y="3" textAnchor="end" fontSize="10.5" fontWeight="600" fill="rgba(231, 246, 255, 0.98)" stroke="rgba(3,17,31,0.96)" strokeWidth="2.8" paintOrder="stroke">{copy.countryThailand}</text>
                      </>
                    )}
                  </g>
                  {/* Vietnam Pin */}
                  <g
                    data-testid="vietnam-flat-pin"
                    transform="translate(494, 148)"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (selectedCountry === 'VN') {
                        if (onExploreVietnam) handleEnterWith(onExploreVietnam);
                      } else {
                        setSelectedCountry('VN');
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <circle r="15" fill="transparent" />
                    {selectedCountry === 'VN' ? (
                      <>
                        <circle r="11.5" fill="rgba(29, 78, 216, 0.24)" className="pin-active-halo" />
                        <circle r="6" fill="#1D4ED8" stroke="#ffffff" strokeWidth="2.2" />
                        <text x="9" y="11" textAnchor="start" fontSize="11.5" fontWeight="700" fill="#a9e4ff" stroke="rgba(3,17,31,0.96)" strokeWidth="3.2" paintOrder="stroke">{copy.countryVietnam}</text>
                      </>
                    ) : (
                      <>
                        <circle r="5" fill="#ffffff" stroke="#1D4ED8" strokeWidth="1.8" />
                        <circle r="2.2" fill="#1D4ED8" />
                        <text x="8" y="10" textAnchor="start" fontSize="10.5" fontWeight="600" fill="rgba(231, 246, 255, 0.98)" stroke="rgba(3,17,31,0.96)" strokeWidth="2.8" paintOrder="stroke">{copy.countryVietnam}</text>
                      </>
                    )}
                  </g>
                  {/* Philippines Pin */}
                  <g
                    data-testid="philippines-flat-pin"
                    transform="translate(552, 170)"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (selectedCountry === 'PH') {
                        if (onExplorePhilippines) handleEnterWith(onExplorePhilippines);
                      } else {
                        setSelectedCountry('PH');
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <circle r="15" fill="transparent" />
                    {selectedCountry === 'PH' ? (
                      <>
                        <circle r="11.5" fill="rgba(29, 78, 216, 0.24)" className="pin-active-halo" />
                        <circle r="6" fill="#1D4ED8" stroke="#ffffff" strokeWidth="2.2" />
                        <text x="9" y="11" textAnchor="start" fontSize="11.5" fontWeight="700" fill="#a9e4ff" stroke="rgba(3,17,31,0.96)" strokeWidth="3.2" paintOrder="stroke">{copy.countryPhilippines}</text>
                      </>
                    ) : (
                      <>
                        <circle r="5" fill="#ffffff" stroke="#1D4ED8" strokeWidth="1.8" />
                        <circle r="2.2" fill="#1D4ED8" />
                        <text x="8" y="10" textAnchor="start" fontSize="10.5" fontWeight="600" fill="rgba(231, 246, 255, 0.98)" stroke="rgba(3,17,31,0.96)" strokeWidth="2.8" paintOrder="stroke">{copy.countryPhilippines}</text>
                      </>
                    )}
                  </g>
                </svg>
              </div>
            </motion.div>
          </div>

          {/* Continent-Grouped Destination Quick Picker */}
          <div
            data-testid="landing-continent-groups"
            className="landing-continent-picker mt-3 space-y-1.5 rounded-[20px] border border-white/75 bg-white/45 px-3 py-2.5 backdrop-blur-md"
          >
            {(['EAST_ASIA', 'SOUTHEAST_ASIA', 'EURASIA_EUROPE'] as ContinentGroup[]).map((group) => {
              const groupTitle =
                group === 'EAST_ASIA'
                  ? copy.continentEastAsia
                  : group === 'SOUTHEAST_ASIA'
                    ? copy.continentSoutheastAsia
                    : copy.continentEurasiaEurope;
              const countryIds = CONTINENT_COUNTRY_ORDER[group];
              return (
                <div key={group} data-continent-group={group} className="flex flex-wrap items-center gap-1.5">
                  <span className="min-w-[82px] shrink-0 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                    {groupTitle}
                  </span>
                  {countryIds.map((countryId) => {
                    const entry = COUNTRY_CATALOG.find((c) => c.id === countryId);
                    if (!entry) return null;
                    const label = entry.labelByLang[lang] || entry.labelByLang.en;
                    const isSelected = selectedCountry === countryId;
                    return (
                      <button
                        key={countryId}
                        type="button"
                        data-portal-country={countryId}
                        data-selected={isSelected ? 'true' : 'false'}
                        onClick={() => setSelectedCountry(countryId)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                          isSelected
                            ? 'bg-[#1D4ED8] text-white shadow-xs'
                            : 'border border-white/80 bg-white/75 text-slate-800 hover:bg-white hover:text-[#1D4ED8]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {/* Exactly ONE dynamic primary country entry button */}
          <div className="flex shrink-0 justify-center items-center pt-3 pb-1 min-h-[52px]">
            <motion.button
              key={selectedCountry}
              type="button"
              data-motion="true"
              whileTap={{ scale: IOS_TAP_SCALE }}
              transition={IOS_SPRING}
              data-action="select-country-portal"
              data-selected-country={selectedCountry}
              onClick={handleExploreSelected}
              disabled={isExiting}
              className="landing-primary-button glass-interactive glass-elastic inline-flex min-h-[50px] sm:min-h-[52px] w-full sm:w-auto sm:min-w-[220px] max-w-[280px] items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[13.5px] sm:text-[14px] font-bold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 disabled:cursor-wait shadow-lg shadow-blue-600/25 transition-all duration-200"
            >
              <MapPin className="h-4 w-4 shrink-0" />
              <span className="truncate">{buttonLabel}</span>
            </motion.button>
          </div>
        </section>
      </motion.div>

      <section className="landing-night-window-scene" data-testid="landing-night-window-scene" aria-label="Night Window travel scene">
        <div className="landing-night-window-copy">
          <span className="landing-hero-overline"><i /> 02 · {sceneCopy.nightEyebrow}</span>
          <h2>{sceneCopy.nightHeadline}</h2>
          <p>{sceneCopy.nightMessage}</p>
          <div className="landing-night-window-meta"><span>WINDOW SEAT</span><i /><span>YOUR NEXT DESTINATION</span></div>
          <button type="button" className="landing-hero-cta landing-hero-cta-light" onClick={handleExploreSelected} disabled={isExiting}>
            <span>{buttonLabel}</span><span className="landing-hero-cta-icon">↗</span>
          </button>
        </div>
        <div className="landing-night-window-frame" aria-hidden="true">
          <div className="landing-night-window-glass">
            <div className="landing-night-moon" />
            <div className="landing-night-skyline">
              <i /><i /><i /><i /><i /><i /><i /><i /><i /><i />
            </div>
            <div className="landing-night-reflection" />
          </div>
          <div className="landing-window-rim" />
          <div className="landing-window-label"><span>V.ROUTE</span><b>35° 10′ N · 129° 04′ E</b></div>
        </div>
        <div className="landing-night-footer"><span>THE WORLD, THROUGH YOUR WINDOW.</span><span>V.ROUTE © 2026</span></div>
      </section>
    </main>
  );
}
