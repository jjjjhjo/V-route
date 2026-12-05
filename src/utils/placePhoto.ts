import type { CountryCode, LanguageCode, PlaceItem } from '../types/kroute';
import { haversineDistanceKm } from './travelTime';

export const PHOTO_CACHE_KEY = 'k_route_photo_cache_v2';


export type PhotoSourceType = 'tourapi' | 'local' | 'wikimedia';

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

export function getTourApiAttribution(cpyrhtDivCd?: string): string | null {
  const code = (cpyrhtDivCd || '').trim().toLowerCase();
  if (code === 'type1') {
    return '자료제공: 한국관광공사 TourAPI · 공공누리 제1유형';
  }
  if (code === 'type3') {
    return '자료제공: 한국관광공사 TourAPI · 공공누리 제3유형(변경금지)';
  }
  return null;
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
    (entry.sourceType === 'tourapi' ||
      entry.sourceType === 'local' ||
      entry.sourceType === 'wikimedia') &&
    typeof entry.attributionText === 'string' &&
    typeof entry.sourceUrl === 'string'
  ) {
    return {
      hit: true,
      data: {
        imageUrl: entry.imageUrl,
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

interface TourApiItem {
  title?: string;
  contenttypeid?: string | number;
  firstimage?: string;
  firstimage2?: string;
  cpyrhtDivCd?: string;
  mapx?: string | number;
  mapy?: string | number;
}

function normalizeMatchText(raw: string): string {
  return cleanWikiKeyword(raw)
    .replace(/\[[^\]]*\]/g, '')
    .replace(/[·\-\s]+/g, '')
    .toLowerCase()
    .trim();
}

function isFoodOrMarketPlace(placeNameKo: string): boolean {
  return /시장|먹자|포차|음식|맛집|카페|베이커리|식당|횟집|갈비|국밥|빵집|거리/i.test(
    placeNameKo
  );
}

function isBranchOrCommercialSubPoi(title: string, normPlace: string): boolean {
  const cleanTitle = cleanWikiKeyword(title).replace(/\[[^\]]*\]/g, '').trim();
  const normTitle = normalizeMatchText(cleanTitle);
  if (!normTitle || normTitle === normPlace) return false;

  if (/(?:역점|본점|지점|점|스토어|플래그쉽|렌탈|대여|카페|식당|주차장|매표소|안내소)$/i.test(cleanTitle)) {
    return true;
  }
  return false;
}

function extractTourApiItems(json: unknown): TourApiItem[] {
  const body = (
    json as {
      response?: {
        body?: {
          items?: '' | { item?: TourApiItem | TourApiItem[] };
        };
      };
    }
  )?.response?.body;
  if (!body || !body.items || typeof body.items !== 'object') {
    return [];
  }
  const rawItem = body.items.item;
  if (!rawItem) return [];
  return Array.isArray(rawItem) ? rawItem : [rawItem];
}

export function pickClosestTourApiPhoto(
  items: TourApiItem[],
  placeLat: number,
  placeLng: number,
  maxDistanceKm: number,
  placeNameKo = '',
  mode: 'keyword' | 'location' = 'keyword'
): PlacePhotoInfo | null {
  const normPlace = normalizeMatchText(placeNameKo);
  const allowFoodOrShop = isFoodOrMarketPlace(placeNameKo);

  let bestScore = -Infinity;
  let bestPhoto: PlacePhotoInfo | null = null;

  for (const item of items) {
    const rawImg = item.firstimage || item.firstimage2 || '';
    const imageUrl = normalizeHttpsUrl(rawImg);
    if (!imageUrl) continue;

    const attributionText = getTourApiAttribution(item.cpyrhtDivCd);
    if (!attributionText) continue;

    const itemLat = Number(item.mapy);
    const itemLng = Number(item.mapx);
    if (!Number.isFinite(itemLat) || !Number.isFinite(itemLng)) continue;

    const distKm = haversineDistanceKm(placeLat, placeLng, itemLat, itemLng);
    if (distKm > maxDistanceKm) continue;

    const contentType = item.contenttypeid !== undefined ? String(item.contenttypeid) : '';
    const rawTitle = item.title || '';
    const normTitle = normalizeMatchText(rawTitle);
    const isExactTitle = Boolean(normPlace && normTitle && normTitle === normPlace);

    // Filter out mismatched lodging/restaurant/shop POIs unless place itself matches them
    if (contentType === '32' && !isExactTitle) continue;
    if (contentType === '39' && !allowFoodOrShop && !isExactTitle) continue;
    if (contentType === '38' && !allowFoodOrShop && !isExactTitle) continue;
    if (contentType === '15' && !isExactTitle && !/축제|야행|공연|퍼레이드|행사/.test(placeNameKo)) {
      continue;
    }
    if (rawTitle && normPlace && isBranchOrCommercialSubPoi(rawTitle, normPlace)) continue;

    // For locationBasedList2 fallback without keyword, avoid unrelated sub-POIs (events/other venues)
    if (mode === 'location' && contentType && !['12', '14', '28'].includes(contentType) && !allowFoodOrShop) {
      continue;
    }

    let score = -distKm * 20;

    if (normPlace && normTitle) {
      if (normTitle === normPlace) {
        score += 1000;
      } else if (normTitle.startsWith(normPlace)) {
        const suffix = normTitle.slice(normPlace.length);
        const subFacilityMatch = suffix.match(
          /(도서관|역사관|전시관|생과방|별빛야행|야행|퍼레이드|체험관|문화관|홍보관|박물관|기념관|전망대)/
        );
        if (subFacilityMatch && !normPlace.includes(subFacilityMatch[1])) {
          continue;
        }
        score += 220;
      } else if (normTitle.includes(normPlace) || normPlace.includes(normTitle)) {
        score += 120;
      } else if (mode === 'location' && distKm > 0.25) {
        continue;
      }
    }

    if (contentType === '12' || contentType === '14' || contentType === '28') {
      score += 240;
    } else if (contentType === '15') {
      score -= 180;
    } else if (contentType === '38' || contentType === '39') {
      score -= 260;
    }

    if (score > bestScore) {
      bestScore = score;
      bestPhoto = {
        imageUrl,
        sourceType: 'tourapi',
        attributionText,
        sourceUrl: '',
      };
    }
  }

  return bestPhoto;
}

async function queryTourApiPhoto(
  place: Pick<PlaceItem, 'nameKo' | 'lat' | 'lng'>,
  fetchImpl: typeof fetch
): Promise<{ photo: PlacePhotoInfo | null; hadTransientError: boolean }> {
  const keyword = cleanWikiKeyword(place.nameKo);
  let hadTransientError = false;

  const requestProxy = async (params: Record<string, string>) => {
    const query = new URLSearchParams(params);
    const response = await fetchImpl(`/api/tour?${query.toString()}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      if (response.status === 429 || response.status >= 500) hadTransientError = true;
      return [] as TourApiItem[];
    }
    const payload = await response.json();
    return extractTourApiItems(payload);
  };

  if (keyword) {
    try {
      const items = await requestProxy({
        endpoint: 'searchKeyword2',
        keyword,
        arrange: 'O',
        numOfRows: '12',
        pageNo: '1',
      });
      const match = pickClosestTourApiPhoto(items, place.lat, place.lng, 2.0, place.nameKo, 'keyword');
      if (match) return { photo: match, hadTransientError: false };
    } catch {
      hadTransientError = true;
    }
  }

  if (Number.isFinite(place.lat) && Number.isFinite(place.lng)) {
    try {
      const items = await requestProxy({
        endpoint: 'locationBasedList2',
        mapX: String(place.lng),
        mapY: String(place.lat),
        radius: '350',
        arrange: 'E',
        numOfRows: '10',
        pageNo: '1',
      });
      const match = pickClosestTourApiPhoto(items, place.lat, place.lng, 2.0, place.nameKo, 'location');
      if (match) return { photo: match, hadTransientError: false };
    } catch {
      hadTransientError = true;
    }
  }

  return { photo: null, hadTransientError };
}

async function queryLocalIllustration(
  placeId: string,
  fetchImpl: typeof fetch
): Promise<PlacePhotoInfo | null> {
  if (typeof window === 'undefined' && fetchImpl === fetch) {
    return null;
  }

  const localUrl = `/images/places/${encodeURIComponent(placeId)}.webp`;
  try {
    const res = await fetchImpl(localUrl, { method: 'HEAD' });
    if (!res.ok) return null;
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    // Ignore Vite/SPA HTML fallback responses on missing static paths
    if (contentType.includes('text/html')) return null;
    return {
      imageUrl: localUrl,
      sourceType: 'local',
      attributionText: '',
      sourceUrl: '',
    };
  } catch {
    return null;
  }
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
      return {
        pageimage: page.pageimage,
        thumbnailUrl: normalizeHttpsUrl(page.thumbnail?.source || ''),
        wikiHost,
      };
    }
  }
  return null;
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

async function queryWikimediaPipeline(
  place: Pick<PlaceItem, 'nameKo' | 'nameEn'>,
  fetchImpl: typeof fetch
): Promise<{ photo: PlacePhotoInfo | null; hadTransientError: boolean }> {
  const resolveFromWiki = async (
    wikiHost: string,
    title: string
  ): Promise<PlacePhotoInfo | null> => {
    const pageImg = await queryWikipediaPageImage(wikiHost, title, fetchImpl);
    if (!pageImg) return null;

    let meta = await queryCommonsImageInfo(
      'commons.wikimedia.org',
      pageImg.pageimage,
      fetchImpl
    );
    if (!meta && pageImg.wikiHost !== 'commons.wikimedia.org') {
      meta = await queryCommonsImageInfo(pageImg.wikiHost, pageImg.pageimage, fetchImpl);
    }

    const finalUrl = pageImg.thumbnailUrl || meta?.originalUrl || '';
    if (!meta || !finalUrl) return null;

    return {
      imageUrl: finalUrl,
      sourceType: 'wikimedia',
      attributionText: `© ${meta.author} · ${meta.license}`,
      sourceUrl: meta.sourceUrl,
    };
  };

  try {
    let result = await resolveFromWiki('ko.wikipedia.org', place.nameKo);
    if (!result) {
      result = await resolveFromWiki('en.wikipedia.org', place.nameEn);
    }
    return { photo: result, hadTransientError: false };
  } catch {
    return { photo: null, hadTransientError: true };
  }
}

async function queryWorldWikipediaPipeline(
  place: Pick<PlaceItem, 'nameKo' | 'nameEn'> & {
    wikiTitle?: string;
    name?: Partial<Record<LanguageCode, string>>;
  },
  fallbackWikiHost: 'ru.wikipedia.org' | 'ja.wikipedia.org' | null,
  fallbackLangKey: 'ru' | 'ja' | null,
  fetchImpl: typeof fetch
): Promise<{ photo: PlacePhotoInfo | null; hadTransientError: boolean }> {
  const enTitle = (place.wikiTitle || '').trim();
  if (!enTitle) {
    return { photo: null, hadTransientError: false };
  }

  const resolveHost = async (
    wikiHost: string,
    title: string
  ): Promise<PlacePhotoInfo | null> => {
    const pageImg = await queryWikipediaPageImage(wikiHost, title, fetchImpl, 800);
    if (!pageImg || !pageImg.thumbnailUrl) return null;

    let attributionText = 'Wikipedia · Wikimedia Commons';
    let sourceUrl = `https://${wikiHost}/wiki/${encodeURIComponent(title.replace(/\s+/g, '_'))}`;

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
      // Non-fatal: Wikipedia thumbnail URL is still valid when extmetadata lookup fails
    }

    return {
      imageUrl: pageImg.thumbnailUrl,
      sourceType: 'wikimedia',
      attributionText,
      sourceUrl,
    };
  };

  try {
    let result = await resolveHost('en.wikipedia.org', enTitle);
    if (!result && fallbackWikiHost && fallbackLangKey) {
      const localCandidate = (place.name?.[fallbackLangKey] || enTitle).trim();
      if (localCandidate) {
        result = await resolveHost(fallbackWikiHost, localCandidate);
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
  name?: Partial<Record<LanguageCode, string>>;
};

export async function fetchPlacePhoto(
  place: PlacePhotoRequestInput,
  options: FetchPlacePhotoOptions = {}
): Promise<PlacePhotoInfo | null> {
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

  const isInternationalWorld = isRussia || isJapan || isSingapore || isHongKong || isMacau;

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

  const useCustomDeps = Boolean(options.fetchImpl || options.storage);
  if (!useCustomDeps) {
    const existing = inFlightRequests.get(place.id);
    if (existing) return existing;
  }

  const fetchImpl = options.fetchImpl ?? fetch;

  const task = (async (): Promise<PlacePhotoInfo | null> => {
    let hadTransientError = false;

    if (isInternationalWorld) {
      if (!online) return null;
      const worldResult = await queryWorldWikipediaPipeline(
        place,
        isJapan ? 'ja.wikipedia.org' : isRussia ? 'ru.wikipedia.org' : null,
        isJapan ? 'ja' : isRussia ? 'ru' : null,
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

    // 1. TourAPI v4.4 (KorService2): keyword search (<=2km) then location-based (350m)
    if (online) {
      const tourResult = await queryTourApiPhoto(place, fetchImpl);
      if (tourResult.photo) {
        writeCacheEntry(
          place.id,
          { status: 'ok', ...tourResult.photo, cachedAt: Date.now() },
          options.storage
        );
        return tourResult.photo;
      }
      hadTransientError = hadTransientError || tourResult.hadTransientError;
    }

    // 2. Local custom illustration (/images/places/{id}.webp)
    const localPhoto = await queryLocalIllustration(place.id, fetchImpl);
    if (localPhoto) {
      writeCacheEntry(
        place.id,
        { status: 'ok', ...localPhoto, cachedAt: Date.now() },
        options.storage
      );
      return localPhoto;
    }

    if (!online) {
      return null;
    }

    // 3. Wikipedia (ko -> en) + Wikimedia Commons free license thumbnail
    const wikiResult = await queryWikimediaPipeline(place, fetchImpl);
    if (wikiResult.photo) {
      writeCacheEntry(
        place.id,
        { status: 'ok', ...wikiResult.photo, cachedAt: Date.now() },
        options.storage
      );
      return wikiResult.photo;
    }
    hadTransientError = hadTransientError || wikiResult.hadTransientError;

    // 4. Fallback: only cache 'none' when online lookups succeeded cleanly without transient network errors
    if (!hadTransientError) {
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
