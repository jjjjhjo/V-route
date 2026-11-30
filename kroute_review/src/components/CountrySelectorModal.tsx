import { useEffect, useRef, useState } from 'react';
import { Globe2, Map, MapPin, Search, X } from 'lucide-react';
import { COPY } from '../data/copy';
import { GlobalSearchBar } from './GlobalSearchBar';
import type { LanguageCode } from '../types/kroute';

type SelectorMode = 'globe' | 'map' | 'search';

interface CountrySelectorModalProps {
  isOpen: boolean;
  lang: LanguageCode;
  onClose: () => void;
  onSelectKorea: () => void;
  onSelectPlace: (provinceId: string, placeId: string) => void;
  onSelectProvince: (provinceId: string) => void;
}

const KOREA_LON_DEG = 127.77;
const KOREA_LAT_DEG = 35.91;

// Simplified continent coastline polygons [lon, lat] for lightweight interactive 3D globe rendering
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

export function CountrySelectorModal({
  isOpen,
  lang,
  onClose,
  onSelectKorea,
  onSelectPlace,
  onSelectProvince,
}: CountrySelectorModalProps) {
  const copy = COPY[lang];
  const [rendered, setRendered] = useState(isOpen);
  const [visible, setVisible] = useState(isOpen);
  const [mode, setMode] = useState<SelectorMode>('globe');
  const [comingSoonVisible, setComingSoonVisible] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotationRef = useRef({ lon: KOREA_LON_DEG - 8, lat: 24 });
  const dragRef = useRef({
    active: false,
    moved: false,
    lastX: 0,
    lastY: 0,
    startX: 0,
    startY: 0,
  });
  const koreaScreenRef = useRef<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: true,
  });
  const comingSoonTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      setVisible(false);
      setComingSoonVisible(false);
      rotationRef.current = { lon: KOREA_LON_DEG - 8, lat: 24 };
      let activated = false;
      const activate = () => {
        if (activated) return;
        activated = true;
        setVisible(true);
      };
      const rafId = requestAnimationFrame(() => requestAnimationFrame(activate));
      const fallbackTimer = window.setTimeout(activate, 32);
      return () => {
        activated = true;
        cancelAnimationFrame(rafId);
        window.clearTimeout(fallbackTimer);
      };
    }

    setVisible(false);
    const exitTimer = window.setTimeout(() => {
      setRendered(false);
    }, 420);
    return () => window.clearTimeout(exitTimer);
  }, [isOpen]);

  useEffect(() => {
    if (!rendered) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [rendered, onClose]);

  useEffect(() => {
    return () => {
      if (comingSoonTimerRef.current) {
        window.clearTimeout(comingSoonTimerRef.current);
      }
    };
  }, []);

  const triggerComingSoon = () => {
    setComingSoonVisible(true);
    if (comingSoonTimerRef.current) {
      window.clearTimeout(comingSoonTimerRef.current);
    }
    comingSoonTimerRef.current = window.setTimeout(() => {
      setComingSoonVisible(false);
    }, 2400);
  };

  // Interactive 3D orthographic globe loop — strictly active only when modal & globe tab are open
  useEffect(() => {
    if (!rendered || mode !== 'globe') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let pulsePhase = 0;

    const drawFrame = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = Math.max(240, rect.width || 320);
      const cssH = Math.max(220, rect.height || 260);

      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssW, cssH);

      if (!dragRef.current.active) {
        rotationRef.current.lon += 0.14;
      }
      pulsePhase = (pulsePhase + 0.04) % (Math.PI * 2);

      const cx = cssW / 2;
      const cy = cssH / 2;
      const radius = Math.min(cssW, cssH) * 0.41;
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
      sphereGrad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
      sphereGrad.addColorStop(0.55, 'rgba(186, 230, 253, 0.42)');
      sphereGrad.addColorStop(1, 'rgba(56, 189, 248, 0.22)');

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = sphereGrad;
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.stroke();

      // Clip inside globe
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 1, 0, Math.PI * 2);
      ctx.clip();

      // Subtle latitude / longitude wireframe
      ctx.strokeStyle = 'rgba(2, 132, 199, 0.16)';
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

      // Stylized continent outlines (rendered cleanly without other country pins/labels)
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
        ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.48)';
        ctx.lineWidth = 1.1;
        ctx.fill();
        ctx.stroke();
      }

      // Active South Korea Pin (#1D4ED8)
      const krPt = projectGlobePoint(
        KOREA_LON_DEG,
        KOREA_LAT_DEG,
        rotLon,
        rotLat,
        cx,
        cy,
        radius
      );
      koreaScreenRef.current = { x: krPt.x, y: krPt.y, visible: krPt.z > 0.05 };

      if (krPt.z > 0.05) {
        const pulseRadius = 9 + Math.sin(pulsePhase) * 4;
        ctx.beginPath();
        ctx.arc(krPt.x, krPt.y, pulseRadius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(29, 78, 216, 0.22)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(krPt.x, krPt.y, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = '#1D4ED8';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
      }

      ctx.restore();
      ctx.restore();

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [rendered, mode]);

  if (!rendered) return null;

  const modes: { id: SelectorMode; label: string; icon: typeof Globe2 }[] = [
    { id: 'globe', label: copy.countryModeGlobe, icon: Globe2 },
    { id: 'map', label: copy.countryModeMap, icon: Map },
    { id: 'search', label: copy.countryModeSearch, icon: Search },
  ];

  const handleKoreaSelected = () => {
    onSelectKorea();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="country-selector-title"
      data-testid="country-selector-modal"
      className={`sheet-overlay fixed inset-0 z-[80] flex items-end sm:items-center justify-center overflow-hidden p-0 sm:p-4 ${
        visible ? 'is-open' : 'is-closing'
      }`}
      onClick={onClose}
    >
      <div
        className={`sheet-card ios-glass-sheet is-responsive-modal w-full sm:max-w-[620px] p-5 pb-[max(20px,env(safe-area-inset-bottom))] sm:p-6 max-h-[90vh] overflow-y-auto ${
          visible ? 'is-open' : 'is-closing'
        }`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-400/50 sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1D4ED8] mb-1">
              <Globe2 className="h-3.5 w-3.5" />
              <span>V.ROUTE GLOBAL</span>
            </div>
            <h2
              id="country-selector-title"
              className="text-lg sm:text-xl font-bold text-slate-900"
            >
              {copy.countrySelectorTitle}
            </h2>
            <p className="mt-0.5 text-xs sm:text-[13px] text-slate-700">
              {copy.countrySelectorSubtitle}
            </p>
          </div>

          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="ios-glass-dock glass-interactive flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-700 hover:text-slate-950"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Always-visible 6-language search bar inside Country Selector Modal */}
        <div className="mt-4">
          <GlobalSearchBar
            lang={lang}
            variant="modal"
            autoFocus={mode === 'search'}
            onSelectKorea={handleKoreaSelected}
            onSelectProvince={(provinceId) => {
              onSelectProvince(provinceId);
              onClose();
            }}
            onSelectPlace={(provinceId, placeId) => {
              onSelectPlace(provinceId, placeId);
              onClose();
            }}
          />
        </div>

        {/* 3-Mode Switcher */}
        <div className="mt-3.5 grid grid-cols-3 gap-2">
          {modes.map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-country-mode={item.id}
                onClick={() => {
                  setMode(item.id);
                  setComingSoonVisible(false);
                }}
                className={`glass-interactive min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold ${
                  active
                    ? 'ios-glass-dock lg-chip-active text-sky-900'
                    : 'glass-subsurface text-slate-700 hover:text-slate-950'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Mode Content */}
        <div className="mt-4">
          {mode === 'globe' && (
            <div className="glass-subsurface relative overflow-hidden rounded-3xl p-3">
              <div className="flex items-center justify-between gap-2 mb-2 px-1">
                <span className="text-[11px] font-medium text-slate-600">
                  {copy.countryGlobeHint}
                </span>
                <button
                  type="button"
                  data-action="select-korea-globe"
                  onClick={handleKoreaSelected}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1D4ED8] px-3 py-1 text-[11px] font-bold text-white shadow-sm hover:bg-blue-800 transition-colors"
                >
                  <MapPin className="h-3 w-3" />
                  <span>{copy.countryKorea}</span>
                </button>
              </div>

              <div className="relative flex items-center justify-center">
                <canvas
                  ref={canvasRef}
                  data-testid="country-globe-canvas"
                  onPointerDown={(event) => {
                    dragRef.current = {
                      active: true,
                      moved: false,
                      lastX: event.clientX,
                      lastY: event.clientY,
                      startX: event.clientX,
                      startY: event.clientY,
                    };
                  }}
                  onPointerMove={(event) => {
                    if (!dragRef.current.active) return;
                    const dx = event.clientX - dragRef.current.lastX;
                    const dy = event.clientY - dragRef.current.lastY;
                    dragRef.current.lastX = event.clientX;
                    dragRef.current.lastY = event.clientY;
                    if (
                      Math.hypot(
                        event.clientX - dragRef.current.startX,
                        event.clientY - dragRef.current.startY
                      ) > 5
                    ) {
                      dragRef.current.moved = true;
                    }
                    rotationRef.current.lon -= dx * 0.45;
                    rotationRef.current.lat = Math.max(
                      -55,
                      Math.min(60, rotationRef.current.lat + dy * 0.35)
                    );
                  }}
                  onPointerUp={(event) => {
                    const wasDrag = dragRef.current.moved;
                    dragRef.current.active = false;
                    if (wasDrag) return;

                    const rect = event.currentTarget.getBoundingClientRect();
                    const clickX = event.clientX - rect.left;
                    const clickY = event.clientY - rect.top;
                    const kr = koreaScreenRef.current;
                    if (kr.visible && Math.hypot(clickX - kr.x, clickY - kr.y) <= 28) {
                      handleKoreaSelected();
                    } else {
                      triggerComingSoon();
                    }
                  }}
                  onPointerCancel={() => {
                    dragRef.current.active = false;
                  }}
                  className="w-full h-[250px] sm:h-[280px] cursor-grab active:cursor-grabbing touch-none select-none rounded-2xl"
                />

                {comingSoonVisible && (
                  <div
                    data-testid="global-coming-soon-badge"
                    className="ios-glass-dock pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 text-xs font-bold text-slate-900 shadow-lg"
                  >
                    {copy.globalComingSoon}
                  </div>
                )}
              </div>
            </div>
          )}

          {mode === 'map' && (
            <div className="glass-subsurface relative overflow-hidden rounded-3xl p-3">
              <div className="flex items-center justify-between gap-2 mb-2 px-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1D4ED8]">
                  <span className="h-2 w-2 rounded-full bg-[#1D4ED8]" />
                  <span>{copy.countryKorea} · {copy.countryActiveBadge}</span>
                </span>
                <button
                  type="button"
                  data-action="select-korea-map"
                  onClick={handleKoreaSelected}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1D4ED8] px-3 py-1 text-[11px] font-bold text-white shadow-sm hover:bg-blue-800 transition-colors"
                >
                  <span>{copy.countrySelectKoreaAction}</span>
                </button>
              </div>

              <div className="relative">
                <svg
                  data-testid="country-flat-map"
                  viewBox="0 0 640 300"
                  onClick={triggerComingSoon}
                  className="w-full h-[230px] sm:h-[260px] rounded-2xl bg-sky-50/45 select-none cursor-pointer"
                >
                  <g
                    fill="rgba(255, 255, 255, 0.52)"
                    stroke="rgba(14, 165, 233, 0.45)"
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

                  {/* ONLY South Korea pin active */}
                  <g
                    data-testid="korea-flat-pin"
                    transform="translate(534, 108)"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleKoreaSelected();
                    }}
                    className="cursor-pointer"
                  >
                    <circle r="18" fill="transparent" />
                    <circle
                      r="11"
                      fill="rgba(29, 78, 216, 0.24)"
                      className="pin-active-halo"
                    />
                    <circle r="6" fill="#1D4ED8" stroke="#ffffff" strokeWidth="2.2" />
                    <text
                      x="0"
                      y="-13"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#1D4ED8"
                      stroke="rgba(255,255,255,0.92)"
                      strokeWidth="3"
                      paintOrder="stroke"
                    >
                      {copy.countryKorea}
                    </text>
                  </g>
                </svg>

                {comingSoonVisible && (
                  <div
                    data-testid="global-coming-soon-badge"
                    className="ios-glass-dock pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 text-xs font-bold text-slate-900 shadow-lg"
                  >
                    {copy.globalComingSoon}
                  </div>
                )}
              </div>
            </div>
          )}

          {mode === 'search' && (
            <div className="space-y-2.5">
              <button
                type="button"
                data-action="select-korea-search-card"
                onClick={handleKoreaSelected}
                className="glass-subsurface glass-interactive w-full flex items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#1D4ED8]/12 text-[#1D4ED8]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900">{copy.countryKorea}</div>
                    <div className="text-xs text-slate-600">{copy.overviewSub}</div>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[#1D4ED8] px-3 py-1 text-[11px] font-bold text-white">
                  {copy.countryActiveBadge}
                </span>
              </button>

              <div className="glass-subsurface-subtle rounded-2xl px-4 py-3 text-xs font-semibold text-slate-600 text-center">
                {copy.globalComingSoon}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
