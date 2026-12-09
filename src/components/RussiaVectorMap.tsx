import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, LoaderCircle, RefreshCw } from 'lucide-react';
import { getPlaceName, getProvinceLabel } from '../data/masterData';
import { isCafePlace } from '../utils/aiPlanner';
import type { LanguageCode, PlaceItem, ProvinceItem } from '../types/kroute';
import type { RussiaGeoJsonFeature, RussiaGeometryPayload } from '../../api/russia-geometry';

const VIEWBOX = { width: 1000, height: 620 };
const DETAIL_VIEWBOX = { width: 360, height: 250 };
const REGION_ISO_BY_ID: Record<string, string> = {
  RU_MOSCOW: 'RU-MOW',
  RU_SPB: 'RU-SPE',
  RU_VLADIVOSTOK: 'RU-PRI',
  RU_IRKUTSK: 'RU-IRK',
};

let geometryRequest: Promise<RussiaGeometryPayload> | null = null;

async function fetchRussiaGeometry(): Promise<RussiaGeometryPayload> {
  if (!geometryRequest) {
    geometryRequest = fetch('/api/russia-geometry', {
      method: 'GET',
      headers: { Accept: 'application/geo+json, application/json' },
      cache: 'force-cache',
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('Russia map could not be loaded.');
        const payload = (await response.json()) as RussiaGeometryPayload;
        if (
          payload?.outline?.type !== 'FeatureCollection' ||
          payload?.regions?.type !== 'FeatureCollection' ||
          !Array.isArray(payload.outline.features) ||
          !Array.isArray(payload.regions.features) ||
          payload.regions.features.length < 50
        ) {
          throw new Error('Russia map data is incomplete.');
        }
        return payload;
      })
      .catch((error) => {
        geometryRequest = null;
        throw error;
      });
  }
  return geometryRequest;
}

function useRussiaGeometry() {
  const [data, setData] = useState<RussiaGeometryPayload | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    fetchRussiaGeometry()
      .then(setData)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let active = true;
    fetchRussiaGeometry()
      .then((payload) => {
        if (active) setData(payload);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { data, error, loading, retry: load };
}

type Position = [number, number];
type Ring = Position[];

interface FeatureProjection {
  project: (lng: number, lat: number) => { x: number; y: number };
  ringsToPath: (feature: RussiaGeoJsonFeature, simplifyPx?: number) => string;
}

function toRings(feature: RussiaGeoJsonFeature): Ring[] {
  const geometry = feature.geometry;
  if (!geometry || !Array.isArray(geometry.coordinates)) return [];
  const coordinates = geometry.coordinates as unknown;
  const polygons: unknown[] =
    geometry.type === 'Polygon'
      ? [coordinates]
      : Array.isArray(coordinates)
        ? coordinates
        : [];

  const rings: Ring[] = [];
  for (const polygon of polygons) {
    if (!Array.isArray(polygon)) continue;
    for (const ring of polygon) {
      if (!Array.isArray(ring)) continue;
      const positions = ring
        .filter(
          (point): point is Position =>
            Array.isArray(point) &&
            point.length >= 2 &&
            Number.isFinite(point[0]) &&
            Number.isFinite(point[1])
        )
        .map((point) => [Number(point[0]), Number(point[1])] as Position);
      if (positions.length >= 3) rings.push(positions);
    }
  }
  return rings;
}

function normalizeLongitude(lng: number, center: number): number {
  const delta = ((lng - center + 540) % 360) - 180;
  return center + delta;
}

function createProjection(
  features: RussiaGeoJsonFeature[],
  width: number,
  height: number,
  padding = 36,
  preferredCenterLon = 100
): FeatureProjection {
  const positions = features.flatMap(toRings).flat();
  const centerLon = preferredCenterLon;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const [, lat] of positions) {
    minY = Math.min(minY, lat);
    maxY = Math.max(maxY, lat);
  }
  if (!Number.isFinite(minY) || !Number.isFinite(maxY)) {
    minY = 0;
    maxY = 1;
  }
  const centerLat = (minY + maxY) / 2;
  const cosLat = Math.max(0.28, Math.cos((centerLat * Math.PI) / 180));
  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  for (const [lng] of positions) {
    const x = normalizeLongitude(lng, centerLon) * cosLat;
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
  }
  if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
    minX = 0;
    maxX = 1;
    minY = 0;
    maxY = 1;
  }
  const spanX = Math.max(0.001, maxX - minX);
  const spanY = Math.max(0.001, maxY - minY);
  const availableWidth = width - padding * 2;
  const availableHeight = height - padding * 2;
  const scale = Math.min(availableWidth / spanX, availableHeight / spanY);
  const renderedWidth = spanX * scale;
  const renderedHeight = spanY * scale;
  const offsetX = (width - renderedWidth) / 2;
  const offsetY = (height - renderedHeight) / 2;

  const project = (lng: number, lat: number) => ({
    x: offsetX + (normalizeLongitude(lng, centerLon) * cosLat - minX) * scale,
    y: offsetY + (maxY - lat) * scale,
  });

  const ringsToPath = (feature: RussiaGeoJsonFeature, simplifyPx = 0.7) => {
    return toRings(feature)
      .map((ring) => {
        const points = ring.map(([lng, lat]) => project(lng, lat));
        const simplified: { x: number; y: number }[] = [];
        for (let index = 0; index < points.length; index += 1) {
          const point = points[index];
          const last = simplified[simplified.length - 1];
          const isLast = index === points.length - 1;
          if (!last || isLast || Math.hypot(point.x - last.x, point.y - last.y) >= simplifyPx) {
            simplified.push(point);
          }
        }
        if (simplified.length < 3) return '';
        return `${simplified
          .map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)},${point.y.toFixed(1)}`)
          .join(' ')} Z`;
      })
      .filter(Boolean)
      .join(' ');
  };

  return { project, ringsToPath };
}

function getIsoCode(feature: RussiaGeoJsonFeature): string {
  const properties = feature.properties || {};
  return String(properties.iso_3166_2 || properties.iso3166_2 || properties.code || '');
}

function MapLoading({ label }: { label: string }) {
  return (
    <div className="russia-vector-loading text-slate-600" role="status" aria-live="polite">
      <LoaderCircle className="h-5 w-5 animate-spin text-[#0284C7]" />
      <span className="font-mono text-xs">{label}</span>
    </div>
  );
}

function MapError({ onRetry, lang }: { onRetry: () => void; lang: LanguageCode }) {
  const label =
    lang === 'ko'
      ? '러시아 벡터 지도를 불러오지 못했습니다.'
      : lang === 'ja'
        ? 'ロシアのベクター地図を読み込めませんでした。'
        : lang === 'zh'
          ? '无法加载俄罗斯矢量地图。'
          : lang === 'es'
            ? 'No se pudo cargar el mapa vectorial de Rusia.'
            : lang === 'ru'
              ? 'Не удалось загрузить векторную карту России.'
              : 'Could not load the Russia vector map.';
  const retry =
    lang === 'ko'
      ? '다시 시도'
      : lang === 'ja'
        ? '再試行'
        : lang === 'zh'
          ? '重试'
          : lang === 'es'
            ? 'Reintentar'
            : lang === 'ru'
              ? 'Повторить'
              : 'Retry';
  return (
    <div className="russia-vector-error text-slate-700" role="alert">
      <AlertCircle className="h-5 w-5 text-[#0284C7]" />
      <span className="text-xs font-medium">{label}</span>
      <button
        type="button"
        onClick={onRetry}
        className="russia-vector-retry border border-slate-200 bg-white/90 text-slate-800 hover:border-sky-300 hover:text-[#0284C7]"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        {retry}
      </button>
    </div>
  );
}

export interface RussiaVectorMapProps {
  mode: 'overview' | 'region';
  lang: LanguageCode;
  provinces?: ProvinceItem[];
  province?: ProvinceItem;
  places?: PlaceItem[];
  selectedId?: string;
  onSelectRegion?: (provinceId: string) => void;
  onHoverRegion?: (provinceId: string | null) => void;
  onSelectPlace?: (placeId: string) => void;
  onHoverPlace?: (placeId: string | null) => void;
  className?: string;
}

export function RussiaVectorMap({
  mode,
  lang,
  provinces = [],
  province,
  places = [],
  selectedId,
  onSelectRegion,
  onHoverRegion,
  onSelectPlace,
  onHoverPlace,
  className = '',
}: RussiaVectorMapProps) {
  const { data, error, loading, retry } = useRussiaGeometry();

  const overviewFeatures = data?.outline.features ?? [];
  const adminFeatures = data?.regions.features ?? [];
  const isoCode = province ? REGION_ISO_BY_ID[province.id] : undefined;
  const activeRegion = useMemo(
    () => adminFeatures.find((feature) => getIsoCode(feature) === isoCode),
    [adminFeatures, isoCode]
  );

  const overviewProjection = useMemo(
    () =>
      overviewFeatures.length
        ? createProjection(overviewFeatures, VIEWBOX.width, VIEWBOX.height, 42, 100)
        : null,
    [overviewFeatures]
  );
  const detailProjection = useMemo(
    () =>
      activeRegion
        ? createProjection(
            [activeRegion],
            DETAIL_VIEWBOX.width,
            DETAIL_VIEWBOX.height,
            34,
            province?.pinLng ?? 100
          )
        : null,
    [activeRegion, province?.pinLng]
  );

  const overviewPaths = useMemo(() => {
    if (!overviewProjection) return [];
    return overviewFeatures.map((feature, index) => ({
      key: `country-${index}`,
      d: overviewProjection.ringsToPath(feature, 1.05),
    }));
  }, [overviewFeatures, overviewProjection]);

  const detailPath = useMemo(
    () => (activeRegion && detailProjection ? detailProjection.ringsToPath(activeRegion, 0.35) : ''),
    [activeRegion, detailProjection]
  );

  const mapTitle = province ? getProvinceLabel(province, lang) : 'Russia';
  const loadingLabel =
    lang === 'ko'
      ? '러시아 지형 데이터 불러오는 중'
      : lang === 'ja'
        ? 'ロシアの地形データを読み込み中'
        : lang === 'zh'
          ? '正在加载俄罗斯地理数据'
          : lang === 'es'
            ? 'Cargando datos geográficos de Rusia'
            : lang === 'ru'
              ? 'Загрузка географических данных России'
              : 'Loading Russia geography';

  const heightClass =
    mode === 'overview'
      ? 'h-[390px] sm:h-[450px] lg:h-[540px]'
      : 'h-[255px] sm:h-[295px] lg:h-[325px]';

  if (loading) {
    return (
      <div className={`russia-vector-canvas ${heightClass} ${className}`}>
        <MapLoading label={loadingLabel} />
      </div>
    );
  }
  if (error || !data) {
    return (
      <div className={`russia-vector-canvas ${heightClass} ${className}`}>
        <MapError onRetry={retry} lang={lang} />
      </div>
    );
  }

  if (mode === 'region') {
    if (!province || !detailProjection || !detailPath) {
      return (
        <div className={`russia-vector-canvas ${heightClass} ${className}`} role="status">
          <div className="russia-vector-error text-slate-600">
            {lang === 'ko'
              ? '이 지역의 경계 데이터가 아직 준비되지 않았습니다.'
              : 'Boundary data for this region is not available yet.'}
          </div>
        </div>
      );
    }

    const visiblePlaces = places.filter(
      (place) => Number.isFinite(place.lat) && Number.isFinite(place.lng)
    );
    return (
      <div
        className={`russia-vector-canvas ${heightClass} ${className}`}
        data-testid="russia-region-vector-map"
      >
        <svg
          viewBox={`0 0 ${DETAIL_VIEWBOX.width} ${DETAIL_VIEWBOX.height}`}
          className="russia-vector-svg"
          role="img"
          aria-label={mapTitle}
        >
          <g stroke="rgba(100, 116, 139, 0.16)" strokeWidth="0.7" strokeDasharray="3 4">
            {[62, 125, 188].map((y) => (
              <line key={`gy-${y}`} x1="0" y1={y} x2={DETAIL_VIEWBOX.width} y2={y} />
            ))}
            {[90, 180, 270].map((x) => (
              <line key={`gx-${x}`} x1={x} y1="0" x2={x} y2={DETAIL_VIEWBOX.height} />
            ))}
          </g>
          <path
            d={detailPath}
            fill="rgba(255, 255, 255, 0.85)"
            stroke="rgba(37, 99, 235, 0.55)"
            strokeWidth="1.4"
            strokeLinejoin="round"
            fillRule="evenodd"
          />
          {visiblePlaces.map((place) => {
            const point = detailProjection.project(place.lng, place.lat);
            const active = place.id === selectedId;
            const cafePin = isCafePlace(place);
            const pinColor = cafePin ? '#EA580C' : '#2563EB';
            const label = getPlaceName(place, lang);
            return (
              <g
                key={place.id}
                id={active ? 'active-pin' : undefined}
                className="russia-map-pin cursor-pointer focus:outline-none"
                transform={`translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`}
                role="button"
                tabIndex={0}
                aria-label={label}
                aria-pressed={active}
                data-place-pin={place.id}
                onMouseEnter={() => onHoverPlace?.(place.id)}
                onMouseLeave={() => onHoverPlace?.(null)}
                onFocus={() => onHoverPlace?.(place.id)}
                onBlur={() => onHoverPlace?.(null)}
                onClick={() => onSelectPlace?.(place.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelectPlace?.(place.id);
                  }
                }}
              >
                <circle r="11" fill="transparent" />
                {active && (
                  <circle
                    r="10.5"
                    fill={cafePin ? 'rgba(234, 88, 12, 0.24)' : 'rgba(37, 99, 235, 0.24)'}
                    className="pin-active-halo"
                  />
                )}
                {active && (
                  <circle
                    r="7.8"
                    fill="none"
                    stroke={pinColor}
                    strokeWidth="1.25"
                    strokeOpacity="0.62"
                  />
                )}
                <circle
                  r={active ? 5.2 : 3.6}
                  fill={active ? pinColor : '#ffffff'}
                  stroke={active ? '#ffffff' : pinColor}
                  strokeWidth={active ? 1.8 : 1.5}
                />
                {active && (
                  <text
                    x="8"
                    y="-9"
                    fontSize="8.6"
                    fontWeight="700"
                    fill={cafePin ? '#C2410C' : '#1D4ED8'}
                    stroke="rgba(255, 255, 255, 0.95)"
                    strokeWidth="3"
                    paintOrder="stroke"
                  >
                    {label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        <div className="russia-map-caption font-mono text-[10px] text-slate-500">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#2563EB] mr-1.5" />
          {data.source} · {province.name[lang]}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`russia-vector-canvas ${heightClass} ${className}`}
      data-testid="russia-overview-vector-map"
    >
      <svg
        viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`}
        className="russia-vector-svg"
        role="img"
        aria-label="Russia administrative map"
      >
        <g stroke="rgba(100, 116, 139, 0.14)" strokeWidth="1" strokeDasharray="4 6">
          {[100, 200, 300, 400, 500].map((y) => (
            <line key={`gy-${y}`} x1="0" y1={y} x2={VIEWBOX.width} y2={y} />
          ))}
          {[125, 250, 375, 500, 625, 750, 875].map((x) => (
            <line key={`gx-${x}`} x1={x} y1="0" x2={x} y2={VIEWBOX.height} />
          ))}
        </g>
        {overviewPaths.map((item) => (
          <path
            key={item.key}
            d={item.d}
            fill="rgba(255, 255, 255, 0.85)"
            stroke="rgba(37, 99, 235, 0.55)"
            strokeWidth="1.4"
            strokeLinejoin="round"
            fillRule="evenodd"
          />
        ))}
        {provinces.map((item) => {
          const point = overviewProjection?.project(item.pinLng, item.pinLat);
          if (!point) return null;
          const active = item.id === selectedId;
          const label = getProvinceLabel(item, lang);
          const dx = item.id === 'RU_SPB' ? 22 : item.id === 'RU_VLADIVOSTOK' ? -20 : 12;
          const dy = item.id === 'RU_IRKUTSK' ? -16 : -15;
          return (
            <g
              key={item.id}
              data-province-pin={item.id}
              className="russia-map-pin cursor-pointer focus:outline-none"
              transform={`translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`}
              role="button"
              tabIndex={0}
              aria-label={label}
              onMouseEnter={() => onHoverRegion?.(item.id)}
              onMouseLeave={() => onHoverRegion?.(null)}
              onFocus={() => onHoverRegion?.(item.id)}
              onBlur={() => onHoverRegion?.(null)}
              onClick={() => onSelectRegion?.(item.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onSelectRegion?.(item.id);
                }
              }}
            >
              <circle r="13" fill="transparent" />
              {active && <circle r="25" fill="rgba(37, 99, 235, 0.24)" />}
              <circle
                r={active ? 15.5 : 11.5}
                fill={active ? '#2563EB' : '#ffffff'}
                stroke={active ? '#ffffff' : '#2563EB'}
                strokeWidth={active ? 5.2 : 4.5}
              />
              <circle r="5.5" fill={active ? '#ffffff' : '#2563EB'} />
              <text
                x={dx * 2}
                y={dy * 2}
                fontSize={active ? '23' : '20'}
                fontWeight={active ? '700' : '600'}
                fill={active ? '#1D4ED8' : '#0f172a'}
                stroke="rgba(255, 255, 255, 0.95)"
                strokeWidth="7"
                paintOrder="stroke"
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="russia-map-caption font-mono text-[10px] text-slate-500">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#2563EB] mr-1.5" />
        Natural Earth · 86 administrative areas
      </div>
    </div>
  );
}
