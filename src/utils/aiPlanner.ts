import type { CountryCode, LanguageCode, Place, ProvinceItem, RouteDay, RouteStop } from '../types/kroute.ts';
import { optimizeDayStops } from './routeOptimizer.ts';
import { encodeRouteShareCode } from './routeShareCode.ts';
import { sanitizeDokdoNaming } from './security.ts';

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

export function isCafePlace(place: Pick<Place, 'category' | 'countryCode' | 'provinceCode'>): boolean {
  const enCat = (place.category.en || '').toLowerCase();
  const koCat = place.category.ko || '';
  if (enCat.includes('cafe') || enCat.includes('dessert') || koCat.includes('카페')) return true;
  if (place.countryCode === 'RU' || place.provinceCode?.startsWith('RU_')) {
    return (
      koCat.includes('맛집') ||
      koCat.includes('미식') ||
      koCat.includes('레스토랑') ||
      enCat.includes('dining') ||
      enCat.includes('culinary') ||
      enCat.includes('restaurant') ||
      enCat.includes('bistro')
    );
  }
  return false;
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
  allPlaces: Place[],
  country?: CountryCode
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
    return generateSmartOfflineItinerary('', safeCount, allPlaces, [], getPlaceFn, 'ko', country).days;
  }

  return builtDays.filter((d) => d.stops.length > 0);
}

const REGION_KEYWORDS: { provinceId: string; keywords: string[] }[] = [
  { provinceId: 'SEOUL', keywords: ['서울', '성수', '연남', '홍대', '익선', '북촌', '강남', '명동', 'seoul', 'seongsu', 'ソウル', 'seul', '首尔', 'сеул'] },
  { provinceId: 'BUSAN', keywords: ['부산', '해운대', '광안리', '기장', '영도', '전포', 'busan', 'haeundae', '釜山', 'пусан'] },
  { provinceId: 'JEJU', keywords: ['제주', '애월', '구좌', '서귀포', '표선', '우도', 'jeju', 'aewol', '済州', '济州', 'чеджу'] },
  { provinceId: 'GANGWON', keywords: ['강원', '강릉', '속초', '춘천', '원주', '양양', 'gangwon', 'gangneung', 'sokcho', '江陵', '束草'] },
  { provinceId: 'GYEONGBUK', keywords: ['경북', '경주', '황리단길', '안동', '울릉', '울릉도', '독도', 'dokdo', 'tokto', 'токто', '独島', '独岛', 'gyeongju', 'andong', '慶州', '庆州', 'кёнджу'] },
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
  {
    provinceId: 'RU_MOSCOW',
    keywords: [
      '모스크바', '크렘린', '크레믈린', '붉은광장', '성바실리', '볼쇼이', '아르바트', '트레티야코프', '참새언덕', '이즈마일로보', '자랴디예',
      'moscow', 'kremlin', 'red square', 'bolshoi', 'arbat', 'tretyakov', 'zaryadye',
      'モスクワ', 'クレムリン', 'moscu', '莫斯科', '克里姆林宫', 'москва', 'кремль', 'красная площадь', 'арбат',
    ],
  },
  {
    provinceId: 'RU_SPB',
    keywords: [
      '상트페테르부르크', '상트', '에르미타주', '피의구원', '네프스키', '페테르고프', '카잔성당', '마린스키', '이삭성당', '크론슈타트',
      'saint petersburg', 'st petersburg', 'petersburg', 'hermitage', 'peterhof', 'nevsky', 'mariinsky',
      'サンクトペテルブルク', 'エルミタージュ', 'san petersburgo', '圣彼得堡', '冬宫',
      'санктпетербург', 'петербург', 'питер', 'эрмитаж', 'петергоф', 'невский',
    ],
  },
  {
    provinceId: 'RU_VLADIVOSTOK',
    keywords: [
      '블라디보스토크', '블라디', '아르바트거리', '해양공원', '독수리전망대', '루스키섬', '루스키', '개선문', '잠수함', '해양박물관', '토카레프', '수프라', '주마',
      'vladivostok', 'russky', 'eagle nest', 'tokarev', 'zuma', 'supra',
      'ウラジオストク', '海参崴', '符拉迪沃斯托克', 'владивосток', 'остров русский', 'токарев',
    ],
  },
  {
    provinceId: 'RU_IRKUTSK',
    keywords: [
      '이르쿠츠크', '바이칼', '알혼', '알혼섬', '리스트뱐카', '무르만스크', '테리베르카', '오로라', '카잔', '타타르', '130지구', '앙가라',
      'irkutsk', 'baikal', 'olkhon', 'listvyanka', 'murmansk', 'teriberka', 'kazan', 'aurora', 'shaman rock',
      'イルクーツク', 'バイカル', 'ムルマンスク', 'カザン', '伊尔库茨克', '贝加尔湖', '摩尔曼斯克', '喀山',
      'иркутск', 'байкал', 'ольхон', 'листвянка', 'мурманск', 'териберка', 'казань',
    ],
  },
  {
    provinceId: 'JP_TOKYO',
    keywords: [
      '도쿄', '시부야', '아사쿠사', '센소지', '하라주쿠', '신주쿠', '오모테산도', '스카이트리', '쓰키지', '긴자', '기요스미',
      'tokyo', 'shibuya', 'asakusa', 'sensoji', 'harajuku', 'shinjuku', 'omotesando', 'skytree', 'tsukiji',
      '東京', '渋谷', '浅草', '原宿', '新宿', 'tokio', 'токио', 'сибуя', 'асакуса',
    ],
  },
  {
    provinceId: 'JP_OSAKA',
    keywords: [
      '오사카', '도톤보리', '난바', '우메다', '신사이바시', '유니버설', '오사카성', '구로몬', '신세카이', '텐노지', '나카자키초',
      'osaka', 'dotonbori', 'namba', 'umeda', 'shinsaibashi', 'universal studios', 'kuromon', 'shinsekai',
      '大阪', '道頓堀', '難波', '梅田', 'осака', 'дотонбори',
    ],
  },
  {
    provinceId: 'JP_KYOTO',
    keywords: [
      '교토', '기요미즈', '청수사', '기온', '후시미', '이나리', '금각사', '아라시야마', '니시키', '도게쓰쿄', '우지',
      'kyoto', 'kiyomizu', 'gion', 'fushimi', 'inari', 'kinkaku', 'arashiyama', 'nishiki',
      '京都', '清水寺', '祇園', '嵐山', 'kioto', 'киото', 'гион', 'арасияма',
    ],
  },
  {
    provinceId: 'JP_FUKUOKA',
    keywords: [
      '후쿠오카', '하카타', '텐진', '다자이후', '나카스', '오호리', '모모치', '캐널시티', '이토시마', '모지코', '유후인',
      'fukuoka', 'hakata', 'tenjin', 'dazaifu', 'nakasu', 'ohori', 'itoshima', 'mojiko', 'yufuin',
      '福岡', '博多', '天神', '太宰府', 'фукуока', 'хаката',
    ],
  },
  {
    provinceId: 'JP_HOKKAIDO',
    keywords: [
      '삿포로', '오타루', '홋카이도', '북해도', '비에이', '후라노', '하코다테', '스스키노', '오도리', '청의호수', '르타오',
      'sapporo', 'otaru', 'hokkaido', 'biei', 'furano', 'hakodate', 'susukino', 'odori',
      '札幌', '小樽', '北海道', '富良野', '函館', 'саппоро', 'отару', 'хоккайдо',
    ],
  },
];

export function detectPlannerCountry(prompt: string, fallbackCountry: CountryCode = 'KR'): CountryCode {
  const lower = (prompt || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const hasRussiaHint =
    /러시아|russia|rusia|ロシア|俄罗斯|россия/.test(lower) ||
    REGION_KEYWORDS.filter((r) => r.provinceId.startsWith('RU_')).some((item) =>
      item.keywords.some((kw) => lower.includes(kw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()))
    );
  if (hasRussiaHint) return 'RU';

  const hasJapanHint =
    /일본|japan|japon|日本|япони/.test(lower) ||
    REGION_KEYWORDS.filter((r) => r.provinceId.startsWith('JP_')).some((item) =>
      item.keywords.some((kw) => lower.includes(kw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()))
    );
  if (hasJapanHint) return 'JP';

  const hasKoreaHint =
    /한국|대한민국|korea|corea|韓国|韩国|корея/.test(lower) ||
    REGION_KEYWORDS.filter((r) => !r.provinceId.startsWith('RU_') && !r.provinceId.startsWith('JP_')).some((item) =>
      item.keywords.some((kw) => lower.includes(kw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()))
    );
  if (hasKoreaHint) return 'KR';

  return fallbackCountry;
}

export function generateSmartOfflineItinerary(
  prompt: string,
  daysCount: number,
  allPlaces: Place[],
  _provinces: ProvinceItem[],
  getPlaceFn: (id: string) => Place | undefined,
  lang: LanguageCode = 'ko',
  preferredCountry?: CountryCode
): AiItineraryResult {
  const safeDays = Math.max(1, Math.min(7, Math.round(daysCount || 2)));
  const lower = (prompt || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const activeCountry = detectPlannerCountry(prompt, preferredCountry ?? 'KR');

  const matchedProvinces = REGION_KEYWORDS.filter((item) =>
    item.keywords.some((kw) => lower.includes(kw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()))
  ).map((item) => item.provinceId);

  const cafeOnlyIntent =
    /카페|디저트|베이커리|빵|커피|맛집|레스토랑|cafe|coffee|bakery|dessert|restaurant|food|カフェ|スイーツ|café|咖啡|甜点|кафе|десерт|ресторан/i.test(
      lower
    );

  const oceanIntent = /바다|오션|해변|해수욕장|호수|빙판|ocean|beach|sea|lake|baikal|海|море|байкал/i.test(lower);
  const heritageIntent = /한옥|고궁|역사|사찰|성당|궁전|크렘린|박물관|hanok|palace|temple|heritage|kremlin|cathedral|museum|韓屋|宮|韩屋|дворец|кремль|собор|музей/i.test(lower);

  const targetProvinces =
    matchedProvinces.length > 0
      ? matchedProvinces
      : activeCountry === 'RU'
      ? safeDays <= 2
        ? ['RU_MOSCOW']
        : ['RU_MOSCOW', 'RU_SPB', 'RU_VLADIVOSTOK'].slice(0, Math.min(3, safeDays))
      : activeCountry === 'JP'
      ? safeDays <= 2
        ? ['JP_TOKYO']
        : ['JP_TOKYO', 'JP_OSAKA', 'JP_KYOTO'].slice(0, Math.min(3, safeDays))
      : safeDays <= 2
      ? ['SEOUL']
      : ['SEOUL', 'BUSAN', 'JEJU'].slice(0, Math.min(3, safeDays));

  let pool = allPlaces.filter((p) => targetProvinces.includes(p.provinceCode));
  if (pool.length === 0) {
    const countryPool = allPlaces.filter((p) =>
      activeCountry === 'RU'
        ? p.provinceCode.startsWith('RU_')
        : activeCountry === 'JP'
        ? p.provinceCode.startsWith('JP_')
        : !p.provinceCode.startsWith('RU_') && !p.provinceCode.startsWith('JP_')
    );
    pool = countryPool.length > 0 ? countryPool : allPlaces;
  }

  // Score candidates
  const scored = pool.map((place) => {
    let score = 10;
    const isCafe = isCafePlace(place);
    if (cafeOnlyIntent && isCafe) score += 25;
    if (!cafeOnlyIntent && !isCafe) score += 8;

    const blob = `${place.nameKo} ${place.nameEn} ${place.name.ru || ''} ${place.highlight.ko} ${place.highlight.en} ${place.cityKo}`.toLowerCase();
    if (oceanIntent && /바다|해변|오션|호수|빙판|ocean|beach|coast|lake|island|bay|байкал/.test(blob)) score += 16;
    if (heritageIntent && /한옥|궁|고택|사찰|서원|성당|궁전|크렘린|박물관|hanok|palace|temple|kremlin|cathedral|museum/.test(blob)) score += 16;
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

  const provinceNameFallbacks: Record<string, Record<LanguageCode, string>> = {
    RU_MOSCOW: { ko: '모스크바', en: 'Moscow', ja: 'モスクワ', es: 'Moscú', zh: '莫斯科', ru: 'Москва' },
    RU_SPB: { ko: '상트페테르부르크', en: 'Saint Petersburg', ja: 'サンクトペテルブルク', es: 'San Petersburgo', zh: '圣彼得堡', ru: 'Санкт-Петербург' },
    RU_VLADIVOSTOK: { ko: '블라디보스토크', en: 'Vladivostok', ja: 'ウラジオストク', es: 'Vladivostok', zh: '海参崴', ru: 'Владивосток' },
    RU_IRKUTSK: { ko: '이르쿠츠크·바이칼', en: 'Irkutsk · Baikal', ja: 'イルクーツク・バイカル', es: 'Irkutsk · Baikal', zh: '伊尔库茨克·贝加尔湖', ru: 'Иркутск · Байкал' },
    JP_TOKYO: { ko: '도쿄', en: 'Tokyo', ja: '東京', es: 'Tokio', zh: '东京', ru: 'Токио' },
    JP_OSAKA: { ko: '오사카', en: 'Osaka', ja: '大阪', es: 'Osaka', zh: '大阪', ru: 'Осака' },
    JP_KYOTO: { ko: '교토', en: 'Kyoto', ja: '京都', es: 'Kioto', zh: '京都', ru: 'Киото' },
    JP_FUKUOKA: { ko: '후쿠오카·규슈', en: 'Fukuoka & Kyushu', ja: '福岡・九州', es: 'Fukuoka y Kyushu', zh: '福冈·九州', ru: 'Фукуока и Кюсю' },
    JP_HOKKAIDO: { ko: '홋카이도·삿포로', en: 'Hokkaido & Sapporo', ja: '北海道・札幌', es: 'Hokkaido y Sapporo', zh: '北海道·札幌', ru: 'Хоккайдо и Саппоро' },
  };

  const provinceLabels = targetProvinces.map((provId) => {
    const matched = _provinces.find((p) => p.id === provId);
    if (matched) {
      return matched.name?.[lang] || matched.name?.ko || matched.name?.en || provId;
    }
    return provinceNameFallbacks[provId]?.[lang] ?? provId;
  });

  const summary =
    lang === 'ko'
      ? `${provinceLabels.join(' · ')} 동선 (${days.length}일)`
      : lang === 'ja'
      ? `${provinceLabels.join(' · ')} ルート (${days.length}日間)`
      : lang === 'zh'
      ? `${provinceLabels.join(' · ')} 行程 (${days.length}天)`
      : lang === 'es'
      ? `Ruta por ${provinceLabels.join(' · ')} (${days.length} días)`
      : lang === 'ru'
      ? `Маршрут: ${provinceLabels.join(' · ')} (${days.length} дн.)`
      : `${provinceLabels.join(' · ')} ${days.length}-day itinerary`;

  return {
    source: 'fallback',
    summary: sanitizeDokdoNaming(summary, lang),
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
