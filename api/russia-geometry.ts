import {
  checkIpRateLimit,
  extractClientIp,
  jsonErrorResponse,
  methodNotAllowedResponse,
} from './_security.ts';

const RUSSIA_OUTLINE_URL =
  'https://maps.pispace.eu/data-download/?file=russia-boundary.geojson&set=russia';
const RUSSIA_REGIONS_URL =
  'https://maps.pispace.eu/data-download/?file=russia-regions.geojson&set=russia';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const UPSTREAM_TIMEOUT_MS = 12_000;

export interface RussiaGeoJsonFeature {
  type: 'Feature';
  properties?: Record<string, unknown>;
  geometry?: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: unknown;
  } | null;
}

export interface RussiaGeoJsonCollection {
  type: 'FeatureCollection';
  features: RussiaGeoJsonFeature[];
}

export interface RussiaGeometryPayload {
  outline: RussiaGeoJsonCollection;
  regions: RussiaGeoJsonCollection;
  source: 'Natural Earth via PiSpace';
  generatedAt: string;
}

let cachedPayload: RussiaGeometryPayload | null = null;
let cachedAt = 0;
let pendingLoad: Promise<RussiaGeometryPayload> | null = null;

function isCoordinatePair(value: unknown): value is [number, number] {
  return (
    Array.isArray(value) &&
    value.length >= 2 &&
    Number.isFinite(value[0]) &&
    Number.isFinite(value[1]) &&
    Math.abs(value[0] as number) <= 180.0001 &&
    Math.abs(value[1] as number) <= 90.0001
  );
}

function hasValidGeometry(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const geometry = value as { type?: unknown; coordinates?: unknown };
  if (geometry.type !== 'Polygon' && geometry.type !== 'MultiPolygon') return false;
  const coordinates = geometry.coordinates;
  if (!Array.isArray(coordinates) || coordinates.length === 0) return false;

  const visit = (node: unknown, depth: number): boolean => {
    if (depth === 0) return isCoordinatePair(node);
    return Array.isArray(node) && node.length > 0 && node.every((part) => visit(part, depth - 1));
  };

  return geometry.type === 'Polygon'
    ? visit(coordinates, 2)
    : visit(coordinates, 3);
}

export function validateRussiaGeoJson(value: unknown, expectedMinFeatures = 1): value is RussiaGeoJsonCollection {
  if (!value || typeof value !== 'object') return false;
  const collection = value as { type?: unknown; features?: unknown };
  if (collection.type !== 'FeatureCollection' || !Array.isArray(collection.features)) return false;
  if (collection.features.length < expectedMinFeatures || collection.features.length > 200) return false;
  return collection.features.every((feature) => {
    if (!feature || typeof feature !== 'object') return false;
    const item = feature as RussiaGeoJsonFeature;
    return item.type === 'Feature' && hasValidGeometry(item.geometry);
  });
}

async function fetchGeoJson(
  url: string,
  fetchImpl: typeof fetch,
  signal: AbortSignal
): Promise<RussiaGeoJsonCollection> {
  const response = await fetchImpl(url, {
    method: 'GET',
    headers: { Accept: 'application/geo+json, application/json;q=0.9' },
    signal,
  });
  if (!response.ok) throw new Error(`Russia map data source returned ${response.status}.`);
  const payload: unknown = await response.json();
  if (!validateRussiaGeoJson(payload)) throw new Error('Russia map data source returned invalid GeoJSON.');
  return payload;
}

export async function loadRussiaGeometry(
  fetchImpl: typeof fetch = fetch,
  now = Date.now(),
  timeoutMs = UPSTREAM_TIMEOUT_MS
): Promise<RussiaGeometryPayload> {
  if (cachedPayload && now - cachedAt < CACHE_TTL_MS) return cachedPayload;
  if (pendingLoad) return pendingLoad;

  pendingLoad = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const [outline, regions] = await Promise.all([
        fetchGeoJson(RUSSIA_OUTLINE_URL, fetchImpl, controller.signal),
        fetchGeoJson(RUSSIA_REGIONS_URL, fetchImpl, controller.signal),
      ]);
      if (regions.features.length < 50) {
        throw new Error('Russia administrative boundary data is incomplete.');
      }
      const payload: RussiaGeometryPayload = {
        outline,
        regions,
        source: 'Natural Earth via PiSpace',
        generatedAt: new Date().toISOString(),
      };
      cachedPayload = payload;
      cachedAt = now;
      return payload;
    } finally {
      clearTimeout(timer);
      pendingLoad = null;
    }
  })();

  return pendingLoad;
}

export function resetRussiaGeometryCacheForTests(): void {
  cachedPayload = null;
  cachedAt = 0;
  pendingLoad = null;
}

export async function GET(request: Request): Promise<Response> {
  if (request.method !== 'GET') return methodNotAllowedResponse('GET');
  const limit = checkIpRateLimit(extractClientIp(request.headers), Date.now(), 40, 60_000);
  if (!limit.allowed) {
    return jsonErrorResponse(429, 'RATE_LIMIT_EXCEEDED', 'Too many map requests. Please try again shortly.', {
      'Retry-After': String(limit.retryAfterSec),
    });
  }

  try {
    const payload = await loadRussiaGeometry();
    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return jsonErrorResponse(503, 'RUSSIA_MAP_UNAVAILABLE', 'Russia vector map data is temporarily unavailable. Please retry.', {
      'Retry-After': '60',
    });
  }
}

export function POST(): Response { return methodNotAllowedResponse('GET'); }
export function PUT(): Response { return methodNotAllowedResponse('GET'); }
export function PATCH(): Response { return methodNotAllowedResponse('GET'); }
export function DELETE(): Response { return methodNotAllowedResponse('GET'); }
