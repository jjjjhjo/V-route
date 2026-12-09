import type { CountryCode, LanguageCode, PlaceItem } from '../types/kroute';

export const PHOTO_CACHE_KEY = 'k_route_photo_cache_v5';

export type PhotoSourceType = 'local' | 'wikimedia';

export interface PlacePhotoInfo {
  imageUrl: string;
  rawImageUrl: string;
  fullUrl?: string;
  rawFullUrl?: string;
  sourceType: PhotoSourceType;
  attributionText: string;
  sourceUrl: string;
}

function makePhotoInfo(
  thumb: string,
  full: string | undefined,
  sourceType: PhotoSourceType,
  attributionText: string,
  sourceUrl: string
): PlacePhotoInfo {
  const normThumb = normalizeHttpsUrl(thumb);
  const normFull = full ? normalizeHttpsUrl(full) : undefined;
  return {
    imageUrl: toProxyUrl(normThumb),
    rawImageUrl: normThumb,
    fullUrl: normFull ? toProxyUrl(normFull) : undefined,
    rawFullUrl: normFull,
    sourceType,
    attributionText,
    sourceUrl,
  };
}

interface CachedPhotoEntry {
  status: 'ok' | 'none';
  imageUrl?: string;
  fullUrl?: string;
  sourceType?: PhotoSourceType;
  attributionText?: string;
  sourceUrl?: string;
  cachedAt: number;
}

export type CachedPhotoLookup =
  | { hit: true; data: PlacePhotoInfo | null }
  | { hit: false };

const memoryPhotoCache = new Map<string, PlacePhotoInfo | null>();
const inFlightRequests = new Map<string, Promise<PlacePhotoInfo | null>>();

export function clearMemoryPhotoCache(): void {
  memoryPhotoCache.clear();
}

export const WIKIMEDIA_HEADERS: Record<string, string> = {};

export function normalizeHttpsUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('//')) {
    return `https:${trimmed}`;
  }
  return trimmed.replace(/^http:\/\//i, 'https://');
}

export function toProxyUrl(url: string): string {
  const normalized = normalizeHttpsUrl(url);
  if (!normalized) return '';
  if (normalized.startsWith('/')) return normalized;
  try {
    const parsed = new URL(normalized);
    if (parsed.hostname === 'upload.wikimedia.org' || parsed.hostname === 'thumb.wikimedia.org') {
      return `/api/photo?u=${encodeURIComponent(normalized)}`;
    }
  } catch {
    // ignore
  }
  return normalized;
}

async function fetchWithTimeout(
  fetchImpl: typeof fetch,
  url: string,
  timeoutMs = 6000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(url, { signal: controller.signal });
    if (res.status === 429 || res.status >= 500 || !res.ok) {
      throw new Error(`Transient or non-ok HTTP ${res.status}`);
    }
    return res;
  } finally {
    clearTimeout(timer);
  }
}

export function resolvePlaceStaticPhotoUrl(place: {
  photos?: readonly string[];
  image?: string;
  imageUrl?: string;
  photo?: string;
  thumbnail?: string;
}): string {
  const candidates = [
    place.photos?.[0],
    place.image,
    place.imageUrl,
    place.photo,
    place.thumbnail,
  ];
  for (const candidate of candidates) {
    const normalized = normalizeHttpsUrl(typeof candidate === 'string' ? candidate : '');
    if (normalized) return normalized;
  }
  return '';
}

export function cleanWikiKeyword(raw: string): string {
  return (raw || '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/（[^）]*）/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripHtmlTags(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

const NON_PHOTO_EXT_REGEX = /\.(?:svg|pdf|ogg|ogv|webm|wav|mp3|flac|mid|midi|djvu)(?:$|\?)/i;
const NON_PHOTO_TOKEN_REGEX =
  /(?:^|[^a-z0-9])(?:logo|logos|icon|icons|flag|flags|map|maps|locator|coat_?of_?arms|emblem|diagram|chart)(?:$|[^a-z0-9])/i;

export function isValidPhotoFileCandidate(titleOrUrl: string): boolean {
  const raw = (titleOrUrl || '').trim();
  if (!raw) return false;
  if (NON_PHOTO_EXT_REGEX.test(raw)) return false;
  const decoded = (() => {
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  })();
  if (NON_PHOTO_EXT_REGEX.test(decoded)) return false;
  if (NON_PHOTO_TOKEN_REGEX.test(decoded)) return false;
  return true;
}

export function isAllowedFreeLicense(licenseShortName: string): boolean {
  const normalized = stripHtmlTags(licenseShortName);
  if (!normalized) return false;

  if (
    /(?:^|[\s\-_/])nc(?:$|[\s\-_/])|(?:^|[\s\-_/])nd(?:$|[\s\-_/])|non[- ]?commercial|no[- ]?deriv|copyright|all rights reserved|fair use|\bkogl[\s-]*(?:type[\s-]*)?[234]\b|제[234]유형/i.test(
      normalized
    )
  ) {
    return false;
  }

  return /\bcc[\s-]?by(?:[\s-]?sa)?\b|\bcc0\b|\bpublic[\s-]?domain\b|\bpd(?:-[a-z0-9]+)?\b|\bkogl[\s-]*(?:type[\s-]*)?1\b|공공누리\s*제?\s*1\s*유형/i.test(
    normalized
  );
}

function readCacheStore(
  storage?: Pick<Storage, 'getItem'> | null
): Record<string, CachedPhotoEntry> {
  const target =
    storage ?? (typeof window !== 'undefined' ? window.sessionStorage : null);
  if (!target) return {};
  try {
    const raw = target.getItem(PHOTO_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    return parsed as Record<string, CachedPhotoEntry>;
  } catch {
    return {};
  }
}

function writeCacheEntry(
  placeId: string,
  entry: CachedPhotoEntry,
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null
): void {
  const target =
    storage ?? (typeof window !== 'undefined' ? window.sessionStorage : null);
  if (!target) return;
  try {
    const store = readCacheStore(target);
    store[placeId] = entry;
    target.setItem(PHOTO_CACHE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota / privacy mode failures
  }
}

export function getCachedPlacePhoto(
  placeId: string,
  storage?: Pick<Storage, 'getItem'> | null
): CachedPhotoLookup {
  if (!storage && memoryPhotoCache.has(placeId)) {
    return { hit: true, data: memoryPhotoCache.get(placeId) ?? null };
  }

  const store = readCacheStore(storage);
  const entry = store[placeId];
  if (!entry) return { hit: false };

  if (
    entry.status === 'ok' &&
    typeof entry.imageUrl === 'string' &&
    entry.imageUrl &&
    (entry.sourceType === 'local' || entry.sourceType === 'wikimedia') &&
    typeof entry.attributionText === 'string' &&
    typeof entry.sourceUrl === 'string'
  ) {
    const data = makePhotoInfo(
      entry.imageUrl,
      entry.fullUrl,
      entry.sourceType,
      entry.attributionText,
      entry.sourceUrl
    );
    if (!storage) {
      memoryPhotoCache.set(placeId, data);
    }
    return { hit: true, data };
  }

  if (entry.status === 'none') {
    if (!storage) {
      memoryPhotoCache.set(placeId, null);
    }
    return { hit: true, data: null };
  }

  return { hit: false };
}

interface CommonsSearchImageInfo {
  thumburl?: string;
  url?: string;
  descriptionurl?: string;
  descriptionshorturl?: string;
  extmetadata?: {
    Artist?: { value?: string };
    LicenseShortName?: { value?: string };
  };
}

interface CommonsSearchPage {
  index?: number;
  title?: string;
  missing?: string;
  imageinfo?: CommonsSearchImageInfo[];
}

/**
 * Stage 1: GPS Coordinates based Wikimedia Commons Geosearch (`generator=geosearch`)
 */
async function queryCommonsGeosearch(
  lat: number,
  lng: number,
  fetchImpl: typeof fetch,
  radiusMeters = 600,
  thumbSize = 800
): Promise<PlacePhotoInfo | null> {
  if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng)) {
    return null;
  }
  const url =
    `https://commons.wikimedia.org/w/api.php?action=query&generator=geosearch` +
    `&ggscoord=${lat}|${lng}&ggsradius=${radiusMeters}&ggsnamespace=6&ggslimit=5` +
    `&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=${thumbSize}&format=json&origin=*`;

  const res = await fetchWithTimeout(fetchImpl, url);
  if (res.status === 429 || res.status >= 500) {
    throw new Error(`Transient Commons Geosearch HTTP ${res.status}`);
  }
  if (!res.ok) return null;

  const json = (await res.json()) as {
    query?: { pages?: Record<string, CommonsSearchPage> };
  };

  const pages = Object.values(json?.query?.pages || {}).sort(
    (a, b) => (a.index ?? 999) - (b.index ?? 999)
  );

  for (const page of pages) {
    if (!page || 'missing' in page) continue;
    const title = page.title || '';
    if (title && !isValidPhotoFileCandidate(title)) continue;

    const info = page.imageinfo?.[0];
    if (!info) continue;

    const rawThumb = info.thumburl || info.url || '';
    const rawFull = info.url || info.thumburl || '';
    const candidateUrl = normalizeHttpsUrl(rawThumb);
    if (!candidateUrl || !isValidPhotoFileCandidate(candidateUrl)) continue;

    const license = stripHtmlTags(info.extmetadata?.LicenseShortName?.value || '');
    if (license && !isAllowedFreeLicense(license)) {
      continue;
    }

    const author =
      stripHtmlTags(info.extmetadata?.Artist?.value || '') ||
      'Wikimedia Commons Contributor';
    const attributionText = license ? `© ${author} · ${license}` : 'Wikimedia Commons';
    const sourceUrl = normalizeHttpsUrl(
      info.descriptionurl ||
        info.descriptionshorturl ||
        (title ? `https://commons.wikimedia.org/wiki/${encodeURIComponent(title.replace(/\s+/g, '_'))}` : '')
    );

    return makePhotoInfo(
      candidateUrl,
      rawFull,
      'wikimedia',
      attributionText,
      sourceUrl
    );
  }

  return null;
}

/**
 * Search Wikimedia Commons files (`gsrnamespace=6`) filtering out non-photo media.
 */
async function queryCommonsFileSearch(
  query: string,
  fetchImpl: typeof fetch,
  thumbSize = 800
): Promise<PlacePhotoInfo | null> {
  const keyword = cleanWikiKeyword(query);
  if (!keyword) return null;

  const url =
    `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6` +
    `&gsrsearch=${encodeURIComponent(keyword)}&gsrlimit=5&prop=imageinfo` +
    `&iiprop=url|extmetadata&iiurlwidth=${thumbSize}&format=json&origin=*`;

  const res = await fetchWithTimeout(fetchImpl, url);
  if (res.status === 429 || res.status >= 500) {
    throw new Error(`Transient Commons HTTP ${res.status}`);
  }
  if (!res.ok) return null;

  const json = (await res.json()) as {
    query?: { pages?: Record<string, CommonsSearchPage> };
  };

  const pages = Object.values(json?.query?.pages || {}).sort(
    (a, b) => (a.index ?? 999) - (b.index ?? 999)
  );

  for (const page of pages) {
    if (!page || 'missing' in page) continue;
    const title = page.title || '';
    if (title && !isValidPhotoFileCandidate(title)) continue;

    const info = page.imageinfo?.[0];
    if (!info) continue;

    const rawThumb = info.thumburl || info.url || '';
    const rawFull = info.url || info.thumburl || '';
    const candidateUrl = normalizeHttpsUrl(rawThumb);
    if (!candidateUrl || !isValidPhotoFileCandidate(candidateUrl)) continue;

    const license = stripHtmlTags(info.extmetadata?.LicenseShortName?.value || '');
    if (license && !isAllowedFreeLicense(license)) {
      continue;
    }

    const author =
      stripHtmlTags(info.extmetadata?.Artist?.value || '') ||
      'Wikimedia Commons Contributor';
    const attributionText = license ? `© ${author} · ${license}` : 'Wikimedia Commons';
    const sourceUrl = normalizeHttpsUrl(
      info.descriptionurl ||
        info.descriptionshorturl ||
        (title ? `https://commons.wikimedia.org/wiki/${encodeURIComponent(title.replace(/\s+/g, '_'))}` : '')
    );

    return makePhotoInfo(
      candidateUrl,
      rawFull,
      'wikimedia',
      attributionText,
      sourceUrl
    );
  }

  return null;
}

interface WikiPageImageResult {
  pageimage: string;
  thumbnailUrl: string;
  originalUrl?: string;
  wikiHost: string;
  pageTitle?: string;
}

async function queryWikipediaGeneratorPageImage(
  wikiHost: string,
  searchQuery: string,
  fetchImpl: typeof fetch,
  thumbSize = 800
): Promise<WikiPageImageResult | null> {
  const keyword = cleanWikiKeyword(searchQuery);
  if (!keyword) return null;

  const url =
    `https://${wikiHost}/w/api.php?action=query&generator=search` +
    `&gsrsearch=${encodeURIComponent(keyword)}&gsrlimit=6&prop=pageimages` +
    `&piprop=thumbnail|original|name&pithumbsize=${thumbSize}&format=json&origin=*`;

  const res = await fetchWithTimeout(fetchImpl, url);
  if (res.status === 429 || res.status >= 500) {
    throw new Error(`Transient Wikipedia HTTP ${res.status}`);
  }
  if (!res.ok) return null;

  const json = (await res.json()) as {
    query?: {
      pages?: Record<
        string,
        {
          index?: number;
          title?: string;
          missing?: string;
          pageimage?: string;
          thumbnail?: { source?: string };
          original?: { source?: string };
        }
      >;
    };
  };

  const pages = Object.values(json?.query?.pages || {}).sort(
    (a, b) => (a.index ?? 999) - (b.index ?? 999)
  );

  for (const page of pages) {
    if (!page || 'missing' in page) continue;
    const thumbnailUrl = normalizeHttpsUrl(page.thumbnail?.source || '');
    const originalUrl = normalizeHttpsUrl(page.original?.source || '');
    if (
      !thumbnailUrl ||
      (page.pageimage && !isValidPhotoFileCandidate(page.pageimage)) ||
      !isValidPhotoFileCandidate(thumbnailUrl)
    ) {
      continue;
    }
    return {
      pageimage: page.pageimage || page.title || 'placeholder.jpg',
      thumbnailUrl,
      originalUrl,
      wikiHost,
      pageTitle: page.title,
    };
  }

  return null;
}

async function queryWikipediaExactPageImage(
  wikiHost: string,
  title: string,
  fetchImpl: typeof fetch,
  thumbSize = 800
): Promise<WikiPageImageResult | null> {
  const keyword = cleanWikiKeyword(title);
  if (!keyword) return null;

  const url =
    `https://${wikiHost}/w/api.php?action=query&prop=pageimages` +
    `&piprop=thumbnail|original|name&pithumbsize=${thumbSize}&redirects=1&format=json&origin=*` +
    `&titles=${encodeURIComponent(keyword)}`;

  const res = await fetchWithTimeout(fetchImpl, url);
  if (res.status === 429 || res.status >= 500) {
    throw new Error(`Transient Wikipedia HTTP ${res.status}`);
  }
  if (!res.ok) return null;

  const json = (await res.json()) as {
    query?: {
      pages?: Record<
        string,
        {
          title?: string;
          missing?: string;
          pageimage?: string;
          thumbnail?: { source?: string };
          original?: { source?: string };
        }
      >;
    };
  };

  const pages = Object.values(json?.query?.pages || {});
  for (const page of pages) {
    if (page && !('missing' in page)) {
      const thumbnailUrl = normalizeHttpsUrl(page.thumbnail?.source || '');
      const originalUrl = normalizeHttpsUrl(page.original?.source || '');
      if (
        !thumbnailUrl ||
        (page.pageimage && !isValidPhotoFileCandidate(page.pageimage)) ||
        !isValidPhotoFileCandidate(thumbnailUrl)
      ) {
        continue;
      }
      return {
        pageimage: page.pageimage || page.title || 'placeholder.jpg',
        thumbnailUrl,
        originalUrl,
        wikiHost,
        pageTitle: page.title || keyword,
      };
    }
  }
  return null;
}

async function queryWikipediaRestSummary(
  wikiHost: string,
  title: string,
  fetchImpl: typeof fetch
): Promise<PlacePhotoInfo | null> {
  const keyword = cleanWikiKeyword(title);
  if (!keyword) return null;

  const slug = encodeURIComponent(keyword.replace(/\s+/g, '_'));
  const url = `https://${wikiHost}/api/rest_v1/page/summary/${slug}`;

  const res = await fetchWithTimeout(fetchImpl, url);
  if (res.status === 429 || res.status >= 500) {
    throw new Error(`Transient Wikipedia REST HTTP ${res.status}`);
  }
  if (!res.ok) return null;

  const json = (await res.json()) as {
    type?: string;
    thumbnail?: { source?: string };
    originalimage?: { source?: string };
    content_urls?: { desktop?: { page?: string } };
  };

  if (json.type === 'disambiguation') return null;

  const rawThumb = json.thumbnail?.source || '';
  const rawOrig = json.originalimage?.source || '';
  const candidate = rawThumb || rawOrig;
  if (!candidate || !isValidPhotoFileCandidate(candidate)) return null;

  const thumbUrl = normalizeHttpsUrl(rawThumb || rawOrig);
  const fullUrl = normalizeHttpsUrl(rawOrig || rawThumb);

  const sourceUrl = normalizeHttpsUrl(
    json.content_urls?.desktop?.page ||
      `https://${wikiHost}/wiki/${slug}`
  );

  return makePhotoInfo(
    thumbUrl,
    fullUrl,
    'wikimedia',
    'Wikipedia · Wikimedia Commons',
    sourceUrl
  );
}

interface ImageInfoResult {
  author: string;
  license: string;
  sourceUrl: string;
  originalUrl: string;
}

async function queryCommonsImageInfo(
  host: string,
  pageimage: string,
  fetchImpl: typeof fetch
): Promise<ImageInfoResult | null> {
  const cleanFile = pageimage.replace(/^File:/i, '');
  const fileTitle = `File:${cleanFile}`;
  const url =
    `https://${host}/w/api.php?action=query&prop=imageinfo` +
    `&iiprop=extmetadata|url&format=json&origin=*` +
    `&titles=${encodeURIComponent(fileTitle)}`;

  const res = await fetchWithTimeout(fetchImpl, url);
  if (res.status === 429 || res.status >= 500) {
    throw new Error(`Transient Commons HTTP ${res.status}`);
  }
  if (!res.ok) return null;

  const json = (await res.json()) as {
    query?: {
      pages?: Record<
        string,
        {
          missing?: string;
          imageinfo?: Array<{
            url?: string;
            descriptionurl?: string;
            descriptionshorturl?: string;
            extmetadata?: {
              Artist?: { value?: string };
              LicenseShortName?: { value?: string };
            };
          }>;
        }
      >;
    };
  };

  const pages = Object.values(json?.query?.pages || {});
  for (const page of pages) {
    const info = page?.imageinfo?.[0];
    if (!info) continue;

    const license = stripHtmlTags(info.extmetadata?.LicenseShortName?.value || '');
    if (!isAllowedFreeLicense(license)) {
      return null;
    }

    const author =
      stripHtmlTags(info.extmetadata?.Artist?.value || '') ||
      'Wikimedia Commons Contributor';
    const sourceUrl =
      info.descriptionurl ||
      info.descriptionshorturl ||
      `https://commons.wikimedia.org/wiki/${encodeURIComponent(fileTitle)}`;

    return {
      author,
      license,
      sourceUrl,
      originalUrl: normalizeHttpsUrl(info.url || ''),
    };
  }

  return null;
}

async function resolveWikipediaSearchCandidate(
  wikiHost: string,
  keywordRaw: string,
  fetchImpl: typeof fetch,
  thumbSize = 800
): Promise<PlacePhotoInfo | null> {
  const keyword = cleanWikiKeyword(keywordRaw);
  if (!keyword) return null;

  const pageImg = await queryWikipediaGeneratorPageImage(wikiHost, keyword, fetchImpl, thumbSize);

  if (pageImg && pageImg.thumbnailUrl) {
    const slugTitle = (pageImg.pageTitle || keyword).replace(/\s+/g, '_');
    let attributionText = 'Wikipedia · Wikimedia Commons';
    let sourceUrl = `https://${wikiHost}/wiki/${encodeURIComponent(slugTitle)}`;
    let fullUrl = pageImg.originalUrl || pageImg.thumbnailUrl;

    try {
      let meta = await queryCommonsImageInfo(
        'commons.wikimedia.org',
        pageImg.pageimage,
        fetchImpl
      );
      if (!meta && pageImg.wikiHost !== 'commons.wikimedia.org') {
        meta = await queryCommonsImageInfo(pageImg.wikiHost, pageImg.pageimage, fetchImpl);
      }
      if (meta) {
        attributionText = `© ${meta.author} · ${meta.license}`;
        sourceUrl = meta.sourceUrl;
        if (meta.originalUrl) {
          fullUrl = meta.originalUrl;
        }
      }
    } catch {
      // Non-fatal: Wikipedia thumbnail URL remains valid when extmetadata lookup fails
    }

    return makePhotoInfo(
      pageImg.thumbnailUrl,
      fullUrl,
      'wikimedia',
      attributionText,
      sourceUrl
    );
  }

  const restSummary = await queryWikipediaRestSummary(wikiHost, keyword, fetchImpl);
  if (restSummary) {
    return restSummary;
  }

  return null;
}

export interface FetchPlacePhotoOptions {
  fetchImpl?: typeof fetch;
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null;
  isOnline?: boolean;
}

export type PlacePhotoRequestInput = Pick<
  PlaceItem,
  'id' | 'nameKo' | 'nameEn' | 'lat' | 'lng'
> & {
  countryCode?: CountryCode;
  provinceCode?: string;
  city?: string;
  wikiQuery?: string;
  wikiTitle?: string;
  searchQueryEn?: string;
  name?: Partial<Record<LanguageCode, string>>;
  photos?: readonly string[];
  image?: string;
  imageUrl?: string;
  photo?: string;
  thumbnail?: string;
};

export async function fetchPlacePhoto(
  place: PlacePhotoRequestInput,
  options: FetchPlacePhotoOptions = {}
): Promise<PlacePhotoInfo | null> {
  // 0. Curated static image URL takes top priority (works offline & avoids redundant lookups)
  const staticUrl = resolvePlaceStaticPhotoUrl(place);
  if (staticUrl) {
    const isLocal = staticUrl.startsWith('/');
    const staticInfo = makePhotoInfo(
      staticUrl,
      staticUrl,
      isLocal ? 'local' : 'wikimedia',
      isLocal ? '' : 'Wikimedia Commons',
      ''
    );
    if (!options.storage) {
      memoryPhotoCache.set(place.id, staticInfo);
    }
    return staticInfo;
  }

  const cached = getCachedPlacePhoto(place.id, options.storage);
  if (cached.hit) {
    return cached.data;
  }

  const online =
    options.isOnline ??
    (typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean'
      ? navigator.onLine
      : true);

  if (!online) {
    return null;
  }

  const useCustomDeps = Boolean(options.fetchImpl || options.storage);
  if (!useCustomDeps) {
    const existing = inFlightRequests.get(place.id);
    if (existing) return existing;
  }

  const fetchImpl = options.fetchImpl ?? fetch;

  const task = (async (): Promise<PlacePhotoInfo | null> => {
    let hadTransientError = false;

    const persistSuccess = (photo: PlacePhotoInfo): PlacePhotoInfo => {
      if (!options.storage) {
        memoryPhotoCache.set(place.id, photo);
      }
      writeCacheEntry(
        place.id,
        { status: 'ok', ...photo, cachedAt: Date.now() },
        options.storage
      );
      return photo;
    };

    const stage1Queries: string[] = [];
    const pushStage1 = (raw?: string) => {
      const cleaned = cleanWikiKeyword(raw || '');
      if (cleaned && !stage1Queries.includes(cleaned)) {
        stage1Queries.push(cleaned);
      }
    };
    pushStage1(place.wikiQuery);
    pushStage1(place.nameEn);
    pushStage1(place.searchQueryEn);
    pushStage1(place.wikiTitle);
    pushStage1(place.name?.en);

    for (const q of stage1Queries) {
      try {
        const enWikiPhoto = await resolveWikipediaSearchCandidate(
          'en.wikipedia.org',
          q,
          fetchImpl,
          800
        );
        if (enWikiPhoto) {
          return persistSuccess(enWikiPhoto);
        }
      } catch {
        hadTransientError = true;
      }
    }

    const stage2Queries: string[] = [];
    const pushStage2 = (raw?: string) => {
      const cleaned = cleanWikiKeyword(raw || '');
      if (cleaned && !stage2Queries.includes(cleaned) && !stage1Queries.includes(cleaned)) {
        stage2Queries.push(cleaned);
      }
    };
    pushStage2(place.name?.ko);
    pushStage2(place.nameKo);

    for (const q of stage2Queries) {
      try {
        const koWikiPhoto = await resolveWikipediaSearchCandidate(
          'ko.wikipedia.org',
          q,
          fetchImpl,
          800
        );
        if (koWikiPhoto) {
          return persistSuccess(koWikiPhoto);
        }
      } catch {
        hadTransientError = true;
      }
    }

    const stage3Queries: string[] = [];
    const pushStage3 = (raw?: string) => {
      const cleaned = cleanWikiKeyword(raw || '');
      if (cleaned && !stage3Queries.includes(cleaned)) {
        stage3Queries.push(cleaned);
      }
    };
    pushStage3(place.wikiQuery);
    pushStage3(place.nameEn);
    pushStage3(place.searchQueryEn);
    pushStage3(place.wikiTitle);
    pushStage3(place.name?.en);
    pushStage3(place.name?.ko);
    pushStage3(place.nameKo);

    for (const q of stage3Queries) {
      try {
        const commonsPhoto = await queryCommonsFileSearch(q, fetchImpl, 800);
        if (commonsPhoto) {
          return persistSuccess(commonsPhoto);
        }
      } catch {
        hadTransientError = true;
      }
    }

    if (!hadTransientError) {
      if (!options.storage) {
        memoryPhotoCache.set(place.id, null);
      }
      writeCacheEntry(place.id, { status: 'none', cachedAt: Date.now() }, options.storage);
    }

    return null;
  })().finally(() => {
    if (!useCustomDeps) {
      inFlightRequests.delete(place.id);
    }
  });

  if (!useCustomDeps) {
    inFlightRequests.set(place.id, task);
  }

  return task;
}
