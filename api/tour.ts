import { PLACES, ensureCountryLoaded } from '../src/data/masterData.ts';
import { sanitizeUserTextInput, toHttpsUrl } from '../src/utils/security.ts';
import {
  checkIpRateLimit,
  extractClientIp,
  jsonErrorResponse,
  methodNotAllowedResponse,
} from './_security.ts';

const KTO_BASE_URL = 'https://apis.data.go.kr/B551011/KorService2';
const TOUR_REQUEST_TIMEOUT_MS = 8000;

export const ALLOWED_TOUR_ENDPOINTS = new Set([
  'areaBasedList2',
  'searchKeyword2',
  'detailCommon2',
  'detailIntro2',
  'detailImage2',
  'locationBasedList2',
] as const);

export type TourEndpoint =
  | 'areaBasedList2'
  | 'searchKeyword2'
  | 'detailCommon2'
  | 'detailIntro2'
  | 'detailImage2'
  | 'locationBasedList2';

export interface TourQueryParams {
  endpoint?: unknown;
  keyword?: unknown;
  areaCode?: unknown;
  sigunguCode?: unknown;
  contentId?: unknown;
  contentTypeId?: unknown;
  arrange?: unknown;
  numOfRows?: unknown;
  pageNo?: unknown;
  mapX?: unknown;
  mapY?: unknown;
  radius?: unknown;
}

export interface TourApiResponseData {
  status: number;
  body: Record<string, unknown>;
}

/**
 * Prevents double-encoding (`%25`) on Korea Tourism Organization OpenAPI service keys
 * whether the environment stores an already-encoded key or raw decoded key.
 */
export function normalizeTourApiServiceKey(rawKey: string): string {
  let key = (rawKey || '').trim();
  if (!key) return '';
  if (key.includes('%25')) {
    try {
      key = decodeURIComponent(key);
    } catch {
      // Keep original if malformed escape sequence
    }
  }
  const alreadySingleEncoded = /%[0-9A-Fa-f]{2}/.test(key);
  return alreadySingleEncoded ? key : encodeURIComponent(key);
}

function sanitizeImageFieldsDeep(item: Record<string, unknown>): Record<string, unknown> {
  const clone: Record<string, unknown> = { ...item };
  for (const field of ['firstimage', 'firstimage2', 'originimgurl', 'smallimageurl']) {
    const val = clone[field];
    if (typeof val === 'string' && val.trim()) {
      clone[field] = toHttpsUrl(val);
    }
  }
  return clone;
}

export function parseTourApiResponsePayload(rawText: string): {
  ok: boolean;
  items: Record<string, unknown>[];
} {
  const trimmed = (rawText || '').trim();
  if (!trimmed || trimmed.startsWith('<')) {
    return { ok: false, items: [] };
  }

  try {
    const parsed = JSON.parse(trimmed) as {
      response?: {
        header?: { resultCode?: string };
        body?: {
          items?: '' | { item?: Record<string, unknown> | Record<string, unknown>[] };
        };
      };
    };

    const resultCode = parsed?.response?.header?.resultCode;
    if (resultCode && resultCode !== '0000') {
      return { ok: false, items: [] };
    }

    const itemsContainer = parsed?.response?.body?.items;
    if (!itemsContainer || typeof itemsContainer !== 'object') {
      return { ok: true, items: [] };
    }

    const rawItem = itemsContainer.item;
    if (!rawItem) {
      return { ok: true, items: [] };
    }

    const list = Array.isArray(rawItem) ? rawItem : [rawItem];
    return {
      ok: true,
      items: list
        .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
        .map(sanitizeImageFieldsDeep),
    };
  } catch {
    return { ok: false, items: [] };
  }
}

function buildFallbackLandmarks(keyword: string, limit = 8) {
  const q = sanitizeUserTextInput(keyword, 80).trim().toLowerCase();
  const matched = q
    ? PLACES.filter((p) => {
        const hay = `${p.nameKo} ${p.nameEn} ${p.cityKo} ${p.cityEn} ${p.address}`.toLowerCase();
        return hay.includes(q);
      })
    : PLACES;

  return (matched.length > 0 ? matched : PLACES).slice(0, limit).map((p) => ({
    id: p.id,
    title: p.nameKo,
    titleEn: p.nameEn,
    addr1: p.address,
    mapx: String(p.lng),
    mapy: String(p.lat),
    firstimage: p.photos?.[0] ? toHttpsUrl(p.photos[0]) : '',
  }));
}

function sanitizeDigitsParam(value: unknown, maxLen = 16): string {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  return String(value).replace(/[^0-9]/g, '').slice(0, maxLen);
}

function sanitizeArrangeParam(value: unknown): string {
  if (typeof value !== 'string') return 'O';
  const clean = value.trim().toUpperCase();
  return /^[ABCDEOPQR]$/.test(clean) ? clean : 'O';
}

function parseCoordinate(value: unknown, min: number, max: number): number | null {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= min && parsed <= max ? parsed : null;
}

function sanitizeRadius(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(1, Math.min(2000, Math.round(parsed))) : 1000;
}

export async function handleTourRequest(
  params: TourQueryParams,
  options: {
    fetchImpl?: typeof fetch;
    apiKey?: string;
    timeoutMs?: number;
  } = {}
): Promise<TourApiResponseData> {
  const rawEndpoint = typeof params.endpoint === 'string' ? params.endpoint.trim() : 'searchKeyword2';
  if (!ALLOWED_TOUR_ENDPOINTS.has(rawEndpoint as TourEndpoint)) {
    return {
      status: 400,
      body: {
        error: 'INVALID_ENDPOINT',
        message: 'Unsupported TourAPI KorService2 endpoint.',
      },
    };
  }
  const endpoint = rawEndpoint as TourEndpoint;

  const keyword = typeof params.keyword === 'string'
    ? sanitizeUserTextInput(params.keyword, 100).trim()
    : '';
  const areaCode = sanitizeDigitsParam(params.areaCode, 4);
  const sigunguCode = sanitizeDigitsParam(params.sigunguCode, 4);
  const contentId = sanitizeDigitsParam(params.contentId, 20);
  const contentTypeId = sanitizeDigitsParam(params.contentTypeId, 4);
  const arrange = sanitizeArrangeParam(params.arrange);
  const mapX = parseCoordinate(params.mapX, -180, 180);
  const mapY = parseCoordinate(params.mapY, -90, 90);
  const radius = sanitizeRadius(params.radius);

  const rawRows = Number(params.numOfRows);
  const numOfRows = Number.isFinite(rawRows) ? Math.max(1, Math.min(30, Math.round(rawRows))) : 12;
  const rawPage = Number(params.pageNo);
  const pageNo = Number.isFinite(rawPage) ? Math.max(1, Math.min(20, Math.round(rawPage))) : 1;

  if (endpoint === 'searchKeyword2' && !keyword) {
    return {
      status: 400,
      body: {
        error: 'MISSING_KEYWORD',
        message: 'A keyword parameter is required for searchKeyword2.',
      },
    };
  }

  if (
    endpoint === 'locationBasedList2' &&
    (mapX === null || mapY === null)
  ) {
    return { status: 400, body: { error: 'INVALID_COORDINATES', message: 'Valid mapX and mapY coordinates are required.' } };
  }

  if (
    (endpoint === 'detailCommon2' || endpoint === 'detailIntro2' || endpoint === 'detailImage2') &&
    !contentId
  ) {
    return {
      status: 400,
      body: {
        error: 'MISSING_CONTENT_ID',
        message: `A numeric contentId parameter is required for ${endpoint}.`,
      },
    };
  }

  const rawApiKey = options.apiKey ?? process.env.TOUR_API_KEY ?? '';
  const encodedKey = normalizeTourApiServiceKey(rawApiKey);

  if (!encodedKey) {
    await ensureCountryLoaded('KR');
    return {
      status: 200,
      body: {
        source: 'fallback',
        endpoint,
        items: [],
        fallbackPlaces: buildFallbackLandmarks(keyword, numOfRows),
      },
    };
  }

  const queryParts: string[] = [
    `serviceKey=${encodedKey}`,
    'MobileOS=ETC',
    'MobileApp=VROUTE',
    '_type=json',
    `numOfRows=${numOfRows}`,
    `pageNo=${pageNo}`,
  ];

  if (endpoint === 'searchKeyword2') {
    queryParts.push(`keyword=${encodeURIComponent(keyword)}`, `arrange=${arrange}`);
    if (areaCode) queryParts.push(`areaCode=${areaCode}`);
    if (contentTypeId) queryParts.push(`contentTypeId=${contentTypeId}`);
  } else if (endpoint === 'areaBasedList2') {
    queryParts.push(`arrange=${arrange}`);
    if (areaCode) queryParts.push(`areaCode=${areaCode}`);
    if (sigunguCode) queryParts.push(`sigunguCode=${sigunguCode}`);
    if (contentTypeId) queryParts.push(`contentTypeId=${contentTypeId}`);
  } else if (endpoint === 'detailCommon2') {
    queryParts.push(`contentId=${contentId}`, 'defaultYN=Y', 'firstImageYN=Y', 'addrinfoYN=Y', 'mapinfoYN=Y');
  } else if (endpoint === 'detailIntro2') {
    queryParts.push(`contentId=${contentId}`, `contentTypeId=${contentTypeId || '12'}`);
  } else if (endpoint === 'detailImage2') {
    queryParts.push(`contentId=${contentId}`, 'imageYN=Y', 'subImageYN=Y');
  } else if (endpoint === 'locationBasedList2') {
    queryParts.push(`mapX=${mapX}`, `mapY=${mapY}`, `radius=${radius}`, `arrange=${arrange}`);
    if (contentTypeId) queryParts.push(`contentTypeId=${contentTypeId}`);
  }

  const requestUrl = `${KTO_BASE_URL}/${endpoint}?${queryParts.join('&')}`;
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? TOUR_REQUEST_TIMEOUT_MS;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(requestUrl, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (response.ok) {
      const rawText = await response.text();
      const parsed = parseTourApiResponsePayload(rawText);
      if (parsed.ok) {
        return {
          status: 200,
          body: {
            source: 'tourapi',
            endpoint,
            items: parsed.items,
            response: {
              header: { resultCode: '0000', resultMsg: 'OK' },
              body: { items: parsed.items.length > 0 ? { item: parsed.items } : '' },
            },
          },
        };
      }
    }
  } catch {
    // Timeout or upstream TourAPI issue cleanly falls back below
  } finally {
    clearTimeout(timer);
  }

  await ensureCountryLoaded('KR');
  return {
    status: 200,
    body: {
      source: 'fallback',
      endpoint,
      items: [],
      fallbackPlaces: buildFallbackLandmarks(keyword, numOfRows),
    },
  };
}

export async function GET(request: Request): Promise<Response> {
  const clientIp = extractClientIp(request.headers);
  const limit = checkIpRateLimit(clientIp);
  if (!limit.allowed) {
    return jsonErrorResponse(
      429,
      'RATE_LIMIT_EXCEEDED',
      'Too many requests. Please try again shortly.',
      { 'Retry-After': String(limit.retryAfterSec) }
    );
  }

  try {
    const url = new URL(request.url);
    const params: TourQueryParams = {
      endpoint: url.searchParams.get('endpoint') ?? undefined,
      keyword: url.searchParams.get('keyword') ?? undefined,
      areaCode: url.searchParams.get('areaCode') ?? undefined,
      sigunguCode: url.searchParams.get('sigunguCode') ?? undefined,
      contentId: url.searchParams.get('contentId') ?? undefined,
      contentTypeId: url.searchParams.get('contentTypeId') ?? undefined,
      arrange: url.searchParams.get('arrange') ?? undefined,
      numOfRows: url.searchParams.get('numOfRows') ?? undefined,
      pageNo: url.searchParams.get('pageNo') ?? undefined,
      mapX: url.searchParams.get('mapX') ?? undefined,
      mapY: url.searchParams.get('mapY') ?? undefined,
      radius: url.searchParams.get('radius') ?? undefined,
    };
    const result = await handleTourRequest(params);
    return new Response(JSON.stringify(result.body), {
      status: result.status,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return jsonErrorResponse(500, 'TOUR_PROXY_ERROR', 'Unable to process request.');
  }
}

export function POST(): Response {
  return methodNotAllowedResponse('GET');
}
export function PUT(): Response {
  return methodNotAllowedResponse('GET');
}
export function PATCH(): Response {
  return methodNotAllowedResponse('GET');
}
export function DELETE(): Response {
  return methodNotAllowedResponse('GET');
}
