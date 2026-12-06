import type { CountryCode, LanguageCode, PlaceItem } from '../types/kroute';

export const PHOTO_CACHE_KEY = 'k_route_photo_cache_v3';

export type PhotoSourceType = 'local' | 'wikimedia';

export interface PlacePhotoInfo {
  imageUrl: string;
  sourceType: PhotoSourceType;
  attributionText: string;
  sourceUrl: string;
}

interface CachedPhotoEntry {
  status: 'ok' | 'none';
  imageUrl?: string;
  sourceType?: PhotoSourceType;
  attributionText?: string;
  sourceUrl?: string;
  cachedAt: number;
}

export type CachedPhotoLookup =
  | { hit: true; data: PlacePhotoInfo | null }
  | { hit: false };

const inFlightRequests = new Map<string, Promise<PlacePhotoInfo | null>>();

export function normalizeHttpsUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://')) {
    return `https://${trimmed.slice('http://'.length)}`;
  }
  return trimmed;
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
    return {
      hit: true,
      data: {
        imageUrl: normalizeHttpsUrl(entry.imageUrl),
        sourceType: entry.sourceType,
        attributionText: entry.attributionText,
        sourceUrl: entry.sourceUrl,
      },
    };
  }

  if (entry.status === 'none') {
    return { hit: true, data: null };
  }

  return { hit: false };
}

interface WikiPageImageResult {
  pageimage: string;
  thumbnailUrl: string;
  wikiHost: string;
}

async function queryWikipediaPageImage(
  wikiHost: string,
  title: string,
  fetchImpl: typeof fetch,
  thumbSize = 900
): Promise<WikiPageImageResult | null> {
  const keyword = cleanWikiKeyword(title);
  if (!keyword) return null;

  const url =
    `https://${wikiHost}/w/api.php?action=query&prop=pageimages` +
    `&piprop=thumbnail|name&pithumbsize=${thumbSize}&redirects=1&format=json&origin=*` +
    `&titles=${encodeURIComponent(keyword)}`;

  const res = await fetchImpl(url);
  if (res.status === 429 || res.status >= 500) {
    throw new Error(`Transient Wikipedia HTTP ${res.status}`);
  }
  if (!res.ok) return null;

  const json = (await res.json()) as {
    query?: {
      pages?: Record<
        string,
        {
          missing?: string;
          pageimage?: string;
          thumbnail?: { source?: string };
        }
      >;
    };
  };

  const pages = Object.values(json?.query?.pages || {});
  for (const page of pages) {
    if (page && !('missing' in page) && page.pageimage) {
      const thumbnailUrl = normalizeHttpsUrl(page.thumbnail?.source || '');
      if (!thumbnailUrl) continue;
      return {
        pageimage: page.pageimage,
        thumbnailUrl,
        wikiHost,
      };
    }
  }
  return null;
}

async function queryWikipediaRestSummary(
  wikiHost: string,
  title: string,
  fetchImpl: typeof fetch
): Promise<{ imageUrl: string; sourceUrl: string } | null> {
  const keyword = cleanWikiKeyword(title);
  if (!keyword) return null;

  const slug = encodeURIComponent(keyword.replace(/\s+/g, '_'));
  const url = `https://${wikiHost}/api/rest_v1/page/summary/${slug}`;

  const res = await fetchImpl(url);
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

  const imageUrl = normalizeHttpsUrl(
    json.thumbnail?.source || json.originalimage?.source || ''
  );
  if (!imageUrl) return null;

  const sourceUrl = normalizeHttpsUrl(
    json.content_urls?.desktop?.page ||
      `https://${wikiHost}/wiki/${slug}`
  );

  return { imageUrl, sourceUrl };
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

  const res = await fetchImpl(url);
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

async function resolveWikiHostCandidate(
  wikiHost: string,
  title: string,
  fetchImpl: typeof fetch,
  thumbSize = 900
): Promise<PlacePhotoInfo | null> {
  const keyword = cleanWikiKeyword(title);
  if (!keyword) return null;

  const pageImg = await queryWikipediaPageImage(wikiHost, keyword, fetchImpl, thumbSize);
  if (pageImg && pageImg.thumbnailUrl) {
    let attributionText = 'Wikipedia · Wikimedia Commons';
    let sourceUrl = `https://${wikiHost}/wiki/${encodeURIComponent(keyword.replace(/\s+/g, '_'))}`;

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
      }
    } catch {
      // Non-fatal: Wikipedia thumbnail URL remains valid when extmetadata lookup fails
    }

    return {
      imageUrl: pageImg.thumbnailUrl,
      sourceType: 'wikimedia',
      attributionText,
      sourceUrl,
    };
  }

  const restSummary = await queryWikipediaRestSummary(wikiHost, keyword, fetchImpl);
  if (restSummary) {
    return {
      imageUrl: restSummary.imageUrl,
      sourceType: 'wikimedia',
      attributionText: 'Wikipedia · Wikimedia Commons',
      sourceUrl: restSummary.sourceUrl,
    };
  }

  return null;
}

async function queryKoreaWikimediaPipeline(
  place: Pick<PlaceItem, 'nameKo' | 'nameEn'> & {
    wikiTitle?: string;
    searchQueryEn?: string;
  },
  fetchImpl: typeof fetch
): Promise<{ photo: PlacePhotoInfo | null; hadTransientError: boolean }> {
  const candidates: Array<{ host: string; title: string }> = [];
  const seen = new Set<string>();

  const pushCandidate = (host: string, rawTitle?: string) => {
    const clean = cleanWikiKeyword(rawTitle || '');
    if (!clean) return;
    const key = `${host}::${clean.toLowerCase()}`;
    if (seen.has(key)) return;
    seen.add(key);
    candidates.push({ host, title: clean });
  };

  if (place.wikiTitle?.trim()) {
    pushCandidate('en.wikipedia.org', place.wikiTitle);
  }
  pushCandidate('ko.wikipedia.org', place.nameKo);
  pushCandidate('en.wikipedia.org', place.nameEn);
  if (place.searchQueryEn?.trim()) {
    pushCandidate('en.wikipedia.org', place.searchQueryEn);
  }

  let hadTransientError = false;
  for (const candidate of candidates) {
    try {
      const result = await resolveWikiHostCandidate(
        candidate.host,
        candidate.title,
        fetchImpl,
        900
      );
      if (result) {
        return { photo: result, hadTransientError: false };
      }
    } catch {
      hadTransientError = true;
    }
  }

  return { photo: null, hadTransientError };
}

async function queryWorldWikipediaPipeline(
  place: Pick<PlaceItem, 'nameKo' | 'nameEn'> & {
    wikiTitle?: string;
    name?: Partial<Record<LanguageCode, string>>;
  },
  fallbackWikiHost: 'ru.wikipedia.org' | 'ja.wikipedia.org' | 'zh.wikipedia.org' | 'vi.wikipedia.org' | null,
  fallbackLangKey: 'ru' | 'ja' | 'zh' | 'en' | null,
  fetchImpl: typeof fetch
): Promise<{ photo: PlacePhotoInfo | null; hadTransientError: boolean }> {
  const enTitle = (place.wikiTitle || '').trim();
  if (!enTitle) {
    return { photo: null, hadTransientError: false };
  }

  try {
    let result = await resolveWikiHostCandidate('en.wikipedia.org', enTitle, fetchImpl, 800);
    if (!result && fallbackWikiHost && fallbackLangKey) {
      const localCandidate = (place.name?.[fallbackLangKey] || enTitle).trim();
      if (localCandidate) {
        result = await resolveWikiHostCandidate(
          fallbackWikiHost,
          localCandidate,
          fetchImpl,
          800
        );
      }
    }
    return { photo: result, hadTransientError: false };
  } catch {
    return { photo: null, hadTransientError: true };
  }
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
    return {
      imageUrl: staticUrl,
      sourceType: isLocal ? 'local' : 'wikimedia',
      attributionText: isLocal ? '' : 'Wikimedia Commons',
      sourceUrl: '',
    };
  }

  const isRussia =
    place.countryCode === 'RU' ||
    Boolean(place.provinceCode?.startsWith('RU_')) ||
    Boolean(place.city?.startsWith('RU_')) ||
    place.id.startsWith('ru-');

  const isJapan =
    place.countryCode === 'JP' ||
    Boolean(place.provinceCode?.startsWith('JP_')) ||
    Boolean(place.city?.startsWith('JP_')) ||
    place.id.startsWith('jp-');

  const isSingapore =
    place.countryCode === 'SG' ||
    Boolean(place.provinceCode?.startsWith('SG_')) ||
    Boolean(place.city?.startsWith('SG_')) ||
    place.id.startsWith('sg-');

  const isHongKong =
    place.countryCode === 'HK' ||
    Boolean(place.provinceCode?.startsWith('HK_')) ||
    Boolean(place.city?.startsWith('HK_')) ||
    place.id.startsWith('hk-');

  const isMacau =
    place.countryCode === 'MO' ||
    Boolean(place.provinceCode?.startsWith('MO_')) ||
    Boolean(place.city?.startsWith('MO_')) ||
    place.id.startsWith('mo-');

  const isTaiwan =
    place.countryCode === 'TW' ||
    Boolean(place.provinceCode?.startsWith('TW_')) ||
    Boolean(place.city?.startsWith('TW_')) ||
    place.id.startsWith('tw-');

  const isThailand =
    place.countryCode === 'TH' ||
    Boolean(place.provinceCode?.startsWith('TH_')) ||
    Boolean(place.city?.startsWith('TH_')) ||
    place.id.startsWith('th-');

  const isVietnam =
    place.countryCode === 'VN' ||
    Boolean(place.provinceCode?.startsWith('VN_')) ||
    Boolean(place.city?.startsWith('VN_')) ||
    place.id.startsWith('vn-');

  const isPhilippines =
    place.countryCode === 'PH' ||
    Boolean(place.provinceCode?.startsWith('PH_')) ||
    Boolean(place.city?.startsWith('PH_')) ||
    place.id.startsWith('ph-');

  const isInternationalWorld = isRussia || isJapan || isSingapore || isHongKong || isMacau || isTaiwan || isThailand || isVietnam || isPhilippines;

  if (isInternationalWorld && (!place.wikiTitle || !place.wikiTitle.trim())) {
    return null;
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
    if (isInternationalWorld) {
      const worldResult = await queryWorldWikipediaPipeline(
        place,
        isJapan
          ? 'ja.wikipedia.org'
          : isRussia
          ? 'ru.wikipedia.org'
          : isTaiwan
          ? 'zh.wikipedia.org'
          : isVietnam
          ? 'vi.wikipedia.org'
          : null,
        isJapan ? 'ja' : isRussia ? 'ru' : isTaiwan ? 'zh' : (isVietnam || isPhilippines) ? 'en' : null,
        fetchImpl
      );
      if (worldResult.photo) {
        writeCacheEntry(
          place.id,
          { status: 'ok', ...worldResult.photo, cachedAt: Date.now() },
          options.storage
        );
        return worldResult.photo;
      }
      if (!worldResult.hadTransientError) {
        writeCacheEntry(place.id, { status: 'none', cachedAt: Date.now() }, options.storage);
      }
      return null;
    }

    // Unified KR Wikimedia Commons / Wikipedia pipeline (API-key-free)
    const krResult = await queryKoreaWikimediaPipeline(place, fetchImpl);
    if (krResult.photo) {
      writeCacheEntry(
        place.id,
        { status: 'ok', ...krResult.photo, cachedAt: Date.now() },
        options.storage
      );
      return krResult.photo;
    }

    if (!krResult.hadTransientError) {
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
