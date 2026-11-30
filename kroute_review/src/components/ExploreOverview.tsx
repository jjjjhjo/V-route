import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, MapPin } from 'lucide-react';
import { COPY } from '../data/copy';
import { getProvinceLabel } from '../data/masterData';
import {
  KOREA_ISLANDS_POLYS,
  KOREA_MAINLAND_POLY,
  KOREA_OVERVIEW_BOUNDS,
  KOREA_OVERVIEW_VIEWBOX,
  KOREA_RAIL_SPINES,
  polygonToPath,
} from '../data/provinceGeo';
import { getOverviewProvincePins } from '../utils/mapGeometry';
import type { LanguageCode, ProvinceItem } from '../types/kroute';

interface ExploreOverviewProps {
  lang: LanguageCode;
  provinces: ProvinceItem[];
  selectedCityId: string;
  onSelectProvince: (cityId: string) => void;
}

const SEA_LABELS: Record<LanguageCode, { east: string; west: string; south: string; dokdo: string }> = {
  ko: { east: '동해', west: '서해', south: '남해', dokdo: '울릉·독도' },
  en: { east: 'East Sea', west: 'West Sea', south: 'South Sea', dokdo: 'Ulleung · Dokdo' },
  ja: { east: '東海', west: '黄海', south: '南海', dokdo: '鬱陵・独島' },
  es: { east: 'Mar del Este', west: 'Mar del Oeste', south: 'Mar del Sur', dokdo: 'Ulleung · Dokdo' },
  zh: { east: '东海', west: '黄海', south: '南海', dokdo: '郁陵 · 独岛' },
  ru: { east: 'Восточное море', west: 'Жёлтое море', south: 'Южное море', dokdo: 'Уллын · Токто' },
};

const SHORT_PIN_NAME: Record<string, Partial<Record<LanguageCode, string>>> = {
  SEOUL: { ko: '서울', en: 'Seoul', ja: 'ソウル', es: 'Seúl', zh: '首尔', ru: 'Сеул' },
  BUSAN: { ko: '부산', en: 'Busan', ja: '釜山', es: 'Busan', zh: '釜山', ru: 'Пусан' },
  DAEGU: { ko: '대구', en: 'Daegu', ja: '大邱', es: 'Daegu', zh: '大邱', ru: 'Тэгу' },
  INCHEON: { ko: '인천', en: 'Incheon', ja: '仁川', es: 'Incheon', zh: '仁川', ru: 'Инчхон' },
  GWANGJU: { ko: '광주', en: 'Gwangju', ja: '光州', es: 'Gwangju', zh: '光州', ru: 'Кванджу' },
  DAEJEON: { ko: '대전', en: 'Daejeon', ja: '大田', es: 'Daejeon', zh: '大田', ru: 'Тэджон' },
  ULSAN: { ko: '울산', en: 'Ulsan', ja: '蔚山', es: 'Ulsan', zh: '蔚山', ru: 'Ульсан' },
  SEJONG: { ko: '세종', en: 'Sejong', ja: '世宗', es: 'Sejong', zh: '世宗', ru: 'Седжон' },
  GYEONGGI: { ko: '경기', en: 'Gyeonggi', ja: '京畿', es: 'Gyeonggi', zh: '京畿', ru: 'Кёнги' },
  GANGWON: { ko: '강원', en: 'Gangwon', ja: '江原', es: 'Gangwon', zh: '江原', ru: 'Канвон' },
  CHUNGBUK: { ko: '충북', en: 'Chungbuk', ja: '忠北', es: 'Chungbuk', zh: '忠北', ru: 'Чхунбук' },
  CHUNGNAM: { ko: '충남', en: 'Chungnam', ja: '忠南', es: 'Chungnam', zh: '忠南', ru: 'Чхуннам' },
  JEONBUK: { ko: '전북', en: 'Jeonbuk', ja: '全北', es: 'Jeonbuk', zh: '全北', ru: 'Чонбук' },
  JEONNAM: { ko: '전남', en: 'Jeonnam', ja: '全南', es: 'Jeonnam', zh: '全南', ru: 'Чоннам' },
  GYEONGBUK: { ko: '경북', en: 'Gyeongbuk', ja: '慶北', es: 'Gyeongbuk', zh: '庆北', ru: 'Кёнбук' },
  GYEONGNAM: { ko: '경남', en: 'Gyeongnam', ja: '慶南', es: 'Gyeongnam', zh: '庆南', ru: 'Кённам' },
  JEJU: { ko: '제주', en: 'Jeju', ja: '済州', es: 'Jeju', zh: '济州', ru: 'Чеджу' },
};

function getShortPinLabel(province: ProvinceItem, lang: LanguageCode): string {
  const override = SHORT_PIN_NAME[province.id]?.[lang];
  if (override) return override;
  const full = getProvinceLabel(province, lang);
  return full.replace(/-do$/i, '');
}

export function ExploreOverview({
  lang,
  provinces,
  selectedCityId,
  onSelectProvince,
}: ExploreOverviewProps) {
  const [hoveredCityId, setHoveredCityId] = useState<string | null>(null);
  const [mobileListOpen, setMobileListOpen] = useState(false);
  const gridSectionRef = useRef<HTMLDivElement | null>(null);
  const prevMobileOpenRef = useRef(false);

  useEffect(() => {
    if (mobileListOpen && !prevMobileOpenRef.current) {
      const timer = window.setTimeout(() => {
        const target = gridSectionRef.current;
        if (!target) return;
        const scrollParent = target.closest('.tab-slide-panel') as HTMLElement | null;
        if (scrollParent) {
          const targetRect = target.getBoundingClientRect();
          const parentRect = scrollParent.getBoundingClientRect();
          const desiredTop = scrollParent.scrollTop + (targetRect.top - parentRect.top) - 18;
          scrollParent.scrollTo({
            top: Math.max(0, desiredTop),
            behavior: 'smooth',
          });
        } else {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 140);
      prevMobileOpenRef.current = true;
      return () => window.clearTimeout(timer);
    }
    prevMobileOpenRef.current = mobileListOpen;
    return undefined;
  }, [mobileListOpen]);

  const copy = COPY[lang];
  const sea = SEA_LABELS[lang];

  const overviewGeometry = useMemo(() => {
    const mainlandPath = polygonToPath(
      KOREA_MAINLAND_POLY,
      KOREA_OVERVIEW_BOUNDS,
      KOREA_OVERVIEW_VIEWBOX.width,
      KOREA_OVERVIEW_VIEWBOX.height,
      18
    );

    const islandPaths = KOREA_ISLANDS_POLYS.map((island) => ({
      name: island.name,
      d: polygonToPath(
        island.poly,
        KOREA_OVERVIEW_BOUNDS,
        KOREA_OVERVIEW_VIEWBOX.width,
        KOREA_OVERVIEW_VIEWBOX.height,
        18
      ),
    }));

    const railPaths = KOREA_RAIL_SPINES.map((line) =>
      polygonToPath(
        line,
        KOREA_OVERVIEW_BOUNDS,
        KOREA_OVERVIEW_VIEWBOX.width,
        KOREA_OVERVIEW_VIEWBOX.height,
        18,
        false
      )
    );

    const pins = getOverviewProvincePins(provinces);
    return { mainlandPath, islandPaths, railPaths, pins };
  }, [provinces]);

  const highlightedId = hoveredCityId || selectedCityId;
  const highlightedProvince =
    provinces.find((item) => item.id === highlightedId) || provinces[0];

  return (
    <section className="space-y-5">
      <div className="atlas-card lg-card rounded-3xl p-4 sm:p-6">
        <div className="mb-4 sm:mb-5">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            {copy.overviewTitle}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-700">{copy.overviewSub}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Expanded Korea National Map */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-[24px] map-stage-surface lg-card">
              {/* Floating Clear Liquid Glass Region Hover/Focus Pill */}
              <div className="pointer-events-none absolute top-3 left-3 z-10 flex items-center gap-2">
                <span className="korea-hover-pill lg-refraction inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-slate-900 transition-all duration-200">
                  <MapPin className="h-3.5 w-3.5 text-sky-600" />
                  <span>{getProvinceLabel(highlightedProvince, lang)}</span>
                </span>
              </div>

              <svg
                id="korea-overview-svg"
                viewBox={`0 0 ${KOREA_OVERVIEW_VIEWBOX.width} ${KOREA_OVERVIEW_VIEWBOX.height}`}
                className="w-full h-[390px] sm:h-[450px] lg:h-[540px] block select-none"
                role="img"
                aria-label={copy.overviewTitle}
              >
                <defs>
                  <filter id="koreaLandShadow" x="-10%" y="-10%" width="120%" height="120%">
                    <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#0f172a" floodOpacity="0.08" />
                  </filter>
                </defs>

                {/* Subtle lat/lng grid */}
                <g stroke="rgba(148, 163, 184, 0.16)" strokeWidth="0.7" strokeDasharray="3 4">
                  <line x1="0" y1="90" x2="360" y2="90" />
                  <line x1="0" y1="180" x2="360" y2="180" />
                  <line x1="0" y1="270" x2="360" y2="270" />
                  <line x1="0" y1="350" x2="360" y2="350" />
                  <line x1="90" y1="0" x2="90" y2="400" />
                  <line x1="180" y1="0" x2="180" y2="400" />
                  <line x1="270" y1="0" x2="270" y2="400" />
                </g>

                {/* Sea captions */}
                <text
                  x="275"
                  y="148"
                  fontSize="9.5"
                  fontWeight="600"
                  fill="rgba(2, 132, 199, 0.45)"
                  letterSpacing="1.2"
                >
                  {sea.east}
                </text>
                <text
                  x="28"
                  y="218"
                  fontSize="9.5"
                  fontWeight="600"
                  fill="rgba(2, 132, 199, 0.45)"
                  letterSpacing="1.2"
                >
                  {sea.west}
                </text>
                <text
                  x="208"
                  y="376"
                  fontSize="9.5"
                  fontWeight="600"
                  fill="rgba(2, 132, 199, 0.45)"
                  letterSpacing="1.2"
                >
                  {sea.south}
                </text>

                {/* Mainland & Islands */}
                <g filter="url(#koreaLandShadow)">
                  <path
                    d={overviewGeometry.mainlandPath}
                    fill="rgba(255, 255, 255, 0.18)"
                    stroke="rgba(14, 165, 233, 0.48)"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                  {overviewGeometry.islandPaths.map((island) => (
                    <path
                      key={island.name}
                      d={island.d}
                      fill="rgba(255, 255, 255, 0.18)"
                      stroke="rgba(14, 165, 233, 0.52)"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                  ))}
                </g>

                {/* Subtle Dokdo / Ulleungdo label */}
                <text
                  x="294"
                  y="112"
                  textAnchor="middle"
                  fontSize="7.8"
                  fontWeight="600"
                  fill="rgba(15, 23, 42, 0.56)"
                >
                  {sea.dokdo}
                </text>

                {/* Major Rail Connectors */}
                <g
                  fill="none"
                  stroke="rgba(14, 165, 233, 0.25)"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                  strokeLinecap="round"
                >
                  {overviewGeometry.railPaths.map((d, idx) => (
                    <path key={idx} d={d} />
                  ))}
                </g>

                {/* Real-Coordinate Province Pins */}
                {overviewGeometry.pins.map(({ province, x, y, labelSide }) => {
                  const isActive = highlightedId === province.id;
                  const shortLabel = getShortPinLabel(province, lang);
                  const dx = labelSide === 'left' ? -8 : labelSide === 'right' ? 8 : 0;
                  const dy = labelSide === 'top' ? -9 : labelSide === 'bottom' ? 14 : 3;
                  const textAnchor =
                    labelSide === 'left' ? 'end' : labelSide === 'right' ? 'start' : 'middle';

                  return (
                    <g
                      key={province.id}
                      role="button"
                      tabIndex={0}
                      data-province-pin={province.id}
                      aria-label={getProvinceLabel(province, lang)}
                      transform={`translate(${x}, ${y})`}
                      onClick={() => onSelectProvince(province.id)}
                      onMouseEnter={() => setHoveredCityId(province.id)}
                      onMouseLeave={() => setHoveredCityId(null)}
                      onFocus={() => setHoveredCityId(province.id)}
                      onBlur={() => setHoveredCityId(null)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          onSelectProvince(province.id);
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                    >
                      {/* Invisible generous tap target */}
                      <circle r="13" fill="transparent" />

                      {isActive && (
                        <circle
                          r="10"
                          fill="rgba(14, 165, 233, 0.24)"
                          className="pin-active-halo"
                        />
                      )}

                      <circle
                        r={isActive ? 5.6 : 4.2}
                        fill={isActive ? '#0284c7' : '#ffffff'}
                        stroke={isActive ? '#ffffff' : '#0284c7'}
                        strokeWidth={isActive ? 2 : 1.7}
                        style={{
                          transition: 'all 180ms var(--micro-ease)',
                          filter: 'drop-shadow(0 2px 4px rgba(15, 23, 42, 0.16))',
                        }}
                      />

                      <text
                        x={dx}
                        y={dy}
                        textAnchor={textAnchor}
                        fontSize={isActive ? '9.2' : '8.2'}
                        fontWeight={isActive ? '700' : '600'}
                        fill={isActive ? '#0369a1' : '#334155'}
                        stroke="rgba(255, 255, 255, 0.92)"
                        strokeWidth="2.8"
                        paintOrder="stroke"
                        style={{ transition: 'all 160ms var(--micro-ease)' }}
                      >
                        {shortLabel}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Mobile toggle for region list */}
            <div className="mt-3 lg:hidden">
              <button
                id="toggle-city-list-btn"
                type="button"
                onClick={() => setMobileListOpen((prev) => !prev)}
                aria-expanded={mobileListOpen}
                aria-controls="city-quick-grid"
                className="lg-card glass-interactive w-full min-h-[44px] flex items-center justify-between rounded-2xl px-4 py-3 text-[13px] font-semibold text-slate-800 hover:text-slate-950"
              >
                <span>{mobileListOpen ? copy.hideList : copy.listView}</span>
                <ChevronDown
                  className={`h-4 w-4 text-slate-600 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    mobileListOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Right: Region Selector Cards (Full unclipped grid expansion) */}
          <div
            ref={gridSectionRef}
            className={`lg:col-span-5 quick-grid-accordion ${mobileListOpen ? 'is-open' : ''}`}
          >
            <div className="quick-grid-accordion-inner">
              <div
                id="city-quick-grid"
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5 pt-1 lg:pt-0"
              >
                {provinces.map((province) => {
                  const isActive = highlightedId === province.id;
                  const label = getProvinceLabel(province, lang);

                  return (
                    <button
                      key={province.id}
                      type="button"
                      data-province-card={province.id}
                      onClick={() => onSelectProvince(province.id)}
                      onMouseEnter={() => setHoveredCityId(province.id)}
                      onMouseLeave={() => setHoveredCityId(null)}
                      className={`city-card-btn lg-card glass-interactive group flex min-h-[48px] items-center justify-between gap-2 rounded-2xl px-3.5 py-3 text-left ${
                        isActive
                          ? '!border-sky-400/80 !bg-sky-400/14 shadow-[0_8px_22px_rgba(37,99,235,0.14),inset_0_1.5px_1px_rgba(255,255,255,0.95)]'
                          : ''
                      }`}
                    >
                      <span
                        className={`truncate text-[13px] font-bold ${
                          isActive ? 'text-sky-800' : 'text-slate-900'
                        }`}
                      >
                        {label}
                      </span>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${
                          isActive ? 'text-sky-600' : 'text-slate-500'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
