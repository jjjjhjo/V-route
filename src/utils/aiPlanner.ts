import type { LanguageCode, Place, ProvinceItem, RouteDay, RouteStop } from '../types/kroute.ts';
import { optimizeDayStops } from './routeOptimizer.ts';
import { encodeRouteShareCode } from './routeShareCode.ts';

export interface AiItineraryDay {
  title?: string;
  placeIds: string[];
}

export interface AiItineraryResult {
  source: 'ai' | 'fallback';
  summary: string;
  days: RouteDay[];
}

export interface CatalogEntryForPrompt {
  id: string;
  p: string; // provinceCode
  c: string; // cityEn
  cat: 'cafe' | 'spot';
  ko: string;
  en: string;
}

export function isCafePlace(place: Pick<Place, 'category'>): boolean {
  const enCat = (place.category.en || '').toLowerCase();
  return enCat.includes('cafe') || enCat.includes('dessert');
}

export function buildCompactCatalogForPrompt(places: Place[]): CatalogEntryForPrompt[] {
  return places.map((place) => ({
    id: place.id,
    p: place.provinceCode,
    c: place.cityEn,
    cat: isCafePlace(place) ? 'cafe' : 'spot',
    ko: place.nameKo,
    en: place.nameEn,
  }));
}

export function validateAiItineraryDays(
  rawDays: { placeIds?: unknown; stops?: unknown }[],
  targetDaysCount: number,
  getPlaceFn: (id: string) => Place | undefined,
  allPlaces: Place[]
): RouteDay[] {
  const safeCount = Math.max(1, Math.min(7, Math.round(targetDaysCount || 1)));
  const usedIds = new Set<string>();
  const builtDays: RouteDay[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    const raw = Array.isArray(rawDays) ? rawDays[i] : undefined;
    const rawIds = Array.isArray(raw?.placeIds)
      ? raw.placeIds
      : Array.isArray(raw?.stops)
      ? raw.stops.map((s) =>
          s && typeof s === 'object' ? (s as { placeId?: unknown }).placeId : undefined
        )
      : [];
    const stops: RouteStop[] = [];

    for (const candidate of rawIds) {
      if (typeof candidate !== 'string') continue;
      const cleanId = candidate.trim();
      if (!cleanId || usedIds.has(cleanId)) continue;
      if (!getPlaceFn(cleanId)) continue;
      usedIds.add(cleanId);
      stops.push({ placeId: cleanId, note: '' });
      if (stops.length >= 6) break;
    }

    if (stops.length >= 3) {
      const optimized = optimizeDayStops(stops, getPlaceFn);
      builtDays.push({ id: `day-${i + 1}`, stops: optimized.stops });
    } else {
      builtDays.push({ id: `day-${i + 1}`, stops });
    }
  }

  // Ensure no completely empty days when valid places exist
  const totalStops = builtDays.reduce((sum, d) => sum + d.stops.length, 0);
  if (totalStops === 0 && allPlaces.length > 0) {
    return generateSmartOfflineItinerary('', safeCount, allPlaces, [], getPlaceFn).days;
  }

  return builtDays.filter((d) => d.stops.length > 0);
}

const REGION_KEYWORDS: { provinceId: string; keywords: string[] }[] = [
  { provinceId: 'SEOUL', keywords: ['서울', '성수', '연남', '홍대', '익선', '북촌', '강남', '명동', 'seoul', 'seongsu', 'ソウル', 'seul', '首尔', 'сеул'] },
  { provinceId: 'BUSAN', keywords: ['부산', '해운대', '광안리', '기장', '영도', '전포', 'busan', 'haeundae', '釜山', 'пусан'] },
  { provinceId: 'JEJU', keywords: ['제주', '애월', '구좌', '서귀포', '표선', '우도', 'jeju', 'aewol', '済州', '济州', 'чеджу'] },
  { provinceId: 'GANGWON', keywords: ['강원', '강릉', '속초', '춘천', '원주', '양양', 'gangwon', 'gangneung', 'sokcho', '江陵', '束草'] },
  { provinceId: 'GYEONGBUK', keywords: ['경북', '경주', '황리단길', '안동', '울릉', 'gyeongju', 'andong', '慶州', '庆州', 'кёнджу'] },
  { provinceId: 'JEONBUK', keywords: ['전북', '전주', '한옥마을', '완주', 'jeonju', '全州'] },
  { provinceId: 'JEONNAM', keywords: ['전남', '여수', '순천', '담양', '보성', 'yeosu', 'suncheon', '麗水', '丽水'] },
  { provinceId: 'INCHEON', keywords: ['인천', '강화', '송도', '영종도', 'incheon', 'songdo', '仁川'] },
  { provinceId: 'GYEONGGI', keywords: ['경기', '수원', '파주', '용인', '남양주', '가평', 'suwon', 'paju', '水原'] },
  { provinceId: 'DAEJEON', keywords: ['대전', '성심당', 'daejeon', '大田'] },
  { provinceId: 'CHUNGBUK', keywords: ['충북', '단양', '청주', 'danyang', 'cheongju'] },
  { provinceId: 'CHUNGNAM', keywords: ['충남', '공주', '태안', '부여', '보령', 'gongju', 'taean'] },
  { provinceId: 'GYEONGNAM', keywords: ['경남', '통영', '거제', '남해', '진주', 'tongyeong', 'geoje'] },
  { provinceId: 'DAEGU', keywords: ['대구', '군위', '사유원', 'daegu', '大邱'] },
  { provinceId: 'ULSAN', keywords: ['울산', '간절곶', '대왕암', 'ulsan'] },
  { provinceId: 'GWANGJU', keywords: ['광주', '무등산', 'gwangju'] },
  { provinceId: 'SEJONG', keywords: ['세종', 'sejong'] },
];

export function generateSmartOfflineItinerary(
  prompt: string,
  daysCount: number,
  allPlaces: Place[],
  _provinces: ProvinceItem[],
  getPlaceFn: (id: string) => Place | undefined,
  lang: LanguageCode = 'ko'
): AiItineraryResult {
  const safeDays = Math.max(1, Math.min(7, Math.round(daysCount || 2)));
  const lower = (prompt || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  const matchedProvinces = REGION_KEYWORDS.filter((item) =>
    item.keywords.some((kw) => lower.includes(kw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()))
  ).map((item) => item.provinceId);

  const cafeOnlyIntent =
    /카페|디저트|베이커리|빵|커피|cafe|coffee|bakery|dessert|カフェ|スイーツ|café|咖啡|甜点|кафе|десерт/i.test(
      lower
    );

  const oceanIntent = /바다|오션|해변|해수욕장|ocean|beach|sea|海|море/i.test(lower);
  const heritageIntent = /한옥|고궁|역사|사찰|hanok|palace|temple|heritage|韓屋|宮|韩屋|дворец/i.test(lower);

  const targetProvinces =
    matchedProvinces.length > 0
      ? matchedProvinces
      : safeDays <= 2
      ? ['SEOUL']
      : ['SEOUL', 'BUSAN', 'JEJU'].slice(0, Math.min(3, safeDays));

  let pool = allPlaces.filter((p) => targetProvinces.includes(p.provinceCode));
  if (pool.length === 0) {
    pool = allPlaces;
  }

  // Score candidates
  const scored = pool.map((place) => {
    let score = 10;
    const isCafe = isCafePlace(place);
    if (cafeOnlyIntent && isCafe) score += 25;
    if (!cafeOnlyIntent && !isCafe) score += 8;

    const blob = `${place.nameKo} ${place.nameEn} ${place.highlight.ko} ${place.highlight.en} ${place.cityKo}`.toLowerCase();
    if (oceanIntent && /바다|해변|오션|ocean|beach|coast/.test(blob)) score += 16;
    if (heritageIntent && /한옥|궁|고택|사찰|서원|hanok|palace|temple/.test(blob)) score += 16;
    if (lower.includes(place.cityKo.toLowerCase()) || lower.includes(place.cityEn.toLowerCase())) {
      score += 30;
    }

    return { place, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const cafes = scored.filter((item) => isCafePlace(item.place)).map((item) => item.place);
  const spots = scored.filter((item) => !isCafePlace(item.place)).map((item) => item.place);

  const used = new Set<string>();
  const days: RouteDay[] = [];

  for (let d = 0; d < safeDays; d += 1) {
    const picks: Place[] = [];
    const targetStops = cafeOnlyIntent ? 3 : 4;

    // Balance attractions & viral cafes per day
    const pickFrom = (list: Place[]) => {
      const next = list.find((item) => !used.has(item.id));
      if (next) {
        used.add(next.id);
        picks.push(next);
        return true;
      }
      return false;
    };

    if (cafeOnlyIntent) {
      while (picks.length < targetStops && pickFrom(cafes)) {
        /* fill cafes */
      }
    } else {
      pickFrom(spots);
      pickFrom(cafes);
      pickFrom(spots);
      if (picks.length < targetStops) pickFrom(cafes) || pickFrom(spots);
    }

    while (picks.length < targetStops) {
      const fallback = scored.find((item) => !used.has(item.place.id))?.place;
      if (!fallback) break;
      used.add(fallback.id);
      picks.push(fallback);
    }

    if (picks.length > 0) {
      const rawStops: RouteStop[] = picks.map((p) => ({ placeId: p.id, note: '' }));
      const optimized = optimizeDayStops(rawStops, getPlaceFn);
      days.push({ id: `day-${d + 1}`, stops: optimized.stops });
    }
  }

  const summary =
    lang === 'ko'
      ? `${targetProvinces.join(' · ')} 동선 (${days.length}일)`
      : `${targetProvinces.join(' · ')} ${days.length}-day itinerary`;

  return {
    source: 'fallback',
    summary,
    days,
  };
}

export function buildRouteShareUrl(days: RouteDay[], originUrl?: string): string {
  const code = encodeRouteShareCode(days);
  if (!code) return '';
  const base =
    originUrl ??
    (typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://k-route.app/');
  return `${base}#route=${code}`;
}

export function extractRouteCodeFromHash(hash: string): string {
  if (!hash) return '';
  const cleaned = hash.startsWith('#') ? hash.slice(1) : hash;
  if (cleaned.startsWith('route=')) {
    return decodeURIComponent(cleaned.slice('route='.length)).trim();
  }
  const match = cleaned.match(/(KROUTE-[A-Za-z0-9_-]+)/);
  return match ? match[1] : '';
}
