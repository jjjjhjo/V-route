import type { CountryCode, LanguageCode, PlaceItem, ProvinceItem } from '../types/kroute.ts';
import type { SearchIndexPlace, SearchIndexProvince } from '../data/searchIndex.ts';

const ALL_LANGS: LanguageCode[] = ['ko', 'en', 'ja', 'es', 'zh', 'ru'];

export function normalizeMultilingualText(value: string): string {
  return (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-z0-9가-힣ぁ-んァ-ヶ一-龯а-я]/gi, '');
}

export interface PlaceSearchHit {
  place: PlaceItem;
  province: ProvinceItem;
  matchedLang: LanguageCode | null;
  matchedTerm: string;
  dualLabel: string;
  score: number;
}

export interface ProvinceSearchHit {
  province: ProvinceItem;
  matchedLang: LanguageCode | null;
  matchedTerm: string;
  dualLabel: string;
  score: number;
}

export interface IndexPlaceSearchHit {
  place: SearchIndexPlace;
  province?: SearchIndexProvince;
  matchedLang: LanguageCode | null;
  matchedTerm: string;
  dualLabel: string;
  score: number;
}

export interface IndexProvinceSearchHit {
  province: SearchIndexProvince;
  matchedLang: LanguageCode | null;
  matchedTerm: string;
  dualLabel: string;
  score: number;
}

export interface CountrySearchHit {
  id: CountryCode;
  active: boolean;
  title: string;
  subtitle: string;
}

export interface GlobalSearchResults {
  places: PlaceSearchHit[];
  provinces: ProvinceSearchHit[];
  countries: CountrySearchHit[];
}

export interface GlobalIndexSearchResults {
  places: IndexPlaceSearchHit[];
  provinces: IndexProvinceSearchHit[];
  countries: CountrySearchHit[];
}

export interface CountryCatalogEntry {
  id: CountryCode;
  active: boolean;
  labelByLang: Record<LanguageCode, string>;
  aliases: string[];
}

export const COUNTRY_CATALOG: CountryCatalogEntry[] = [
  {
    id: 'KR',
    active: true,
    labelByLang: {
      ko: '대한민국',
      en: 'South Korea',
      ja: '大韓民国',
      es: 'Corea del Sur',
      zh: '韩国',
      ru: 'Южная Корея',
    },
    aliases: [
      '대한민국',
      '한국',
      'korea',
      'south korea',
      'republic of korea',
      '韓国',
      '大韓民国',
      'corea',
      'corea del sur',
      '韩国',
      '南韩',
      'корея',
      'южная корея',
    ],
  },
  {
    id: 'JP',
    active: true,
    labelByLang: {
      ko: '일본',
      en: 'Japan',
      ja: '日本',
      es: 'Japón',
      zh: '日本',
      ru: 'Япония',
    },
    aliases: [
      '일본',
      '도쿄',
      '오사카',
      '교토',
      '후쿠오카',
      '삿포로',
      '홋카이도',
      '오타루',
      'japan',
      'tokyo',
      'osaka',
      'kyoto',
      'fukuoka',
      'sapporo',
      'hokkaido',
      '日本',
      '東京',
      '大阪',
      '京都',
      '福岡',
      '札幌',
      '北海道',
      'japon',
      'japón',
      'tokio',
      'япония',
      'токио',
      'осака',
      'киото',
      'фукуока',
      'саппоро',
      'хоккайдо',
    ],
  },
  {
    id: 'SG',
    active: true,
    labelByLang: {
      ko: '싱가포르',
      en: 'Singapore',
      ja: 'シンガポール',
      es: 'Singapur',
      zh: '新加坡',
      ru: 'Сингапур',
    },
    aliases: [
      '싱가포르', '마리나베이', '센토사', '차이나타운', '오차드', '부기스', '캄퐁글램', '주치앗',
      'singapore', 'marina bay', 'sentosa', 'chinatown', 'orchard', 'bugis', 'kampong glam', 'joo chiat',
      'シンガポール', 'マリーナベイ', 'セントーサ', 'チャイナタウン', 'オーチャード',
      'singapur', '新加坡', '滨海湾', '圣淘沙', '牛车水', 'Сингапур', 'Марина-Бей', 'Сентоза',
    ],
  },
  {
    id: 'HK',
    active: true,
    labelByLang: {
      ko: '홍콩',
      en: 'Hong Kong',
      ja: '香港',
      es: 'Hong Kong',
      zh: '香港',
      ru: 'Гонконг',
    },
    aliases: [
      '홍콩', '센트럴', '소호', '셩완', '애드미럴티', '완차이', '코즈웨이베이', '침사추이', '서구룡', '몽콕', '야우마테이', '삼수이포', '스탠리', '리펄스베이', '라마섬', '란타우', '옹핑', '디즈니랜드', '사이쿵',
      'hong kong', 'hongkong', 'central', 'soho', 'sheung wan', 'wan chai', 'causeway bay', 'tsim sha tsui', 'west kowloon', 'mong kok', 'stanley', 'lantau', 'disneyland', 'victoria peak',
      '香港', 'セントラル', '中環', '尖沙咀', '旺角', '銅鑼灣', '大嶼山', '太平山', '迪士尼',
      'гонконг', 'сентрал', 'цим ша цуй', 'монк кок', 'лантау',
    ],
  },
  {
    id: 'MO',
    active: true,
    labelByLang: {
      ko: '마카오',
      en: 'Macau',
      ja: 'マカオ',
      es: 'Macao',
      zh: '澳门',
      ru: 'Макао',
    },
    aliases: [
      '마카오', '세나도', '성바울', '아마사원', '마카오타워', '피셔맨즈워프', '타이파', '쿤하거리', '코타이', '베네시안', '파리지앵', '런더너', '윈팰리스', '콜로안',
      'macau', 'macao', 'senado', 'st paul', 'a-ma', 'macau tower', 'taipa', 'rua do cunha', 'cotai', 'venetian', 'coloane',
      'マカオ', 'セナド', '聖ポール', 'タイパ', 'コタイ', 'コロアン',
      '澳門', '澳门', '议事亭', '大三巴', '妈阁庙', '氹仔', '官也街', '路氹', '路环',
      'макао', 'сенаду', 'тайпа', 'котай', 'колоан',
    ],
  },
  {
    id: 'RU',
    active: true,
    labelByLang: {
      ko: '러시아',
      en: 'Russia',
      ja: 'ロシア',
      es: 'Rusia',
      zh: '俄罗斯',
      ru: 'Россия',
    },
    aliases: [
      '러시아',
      '모스크바',
      '블라디보스토크',
      '상트페테르부르크',
      '이르쿠츠크',
      '바이칼',
      '알혼섬',
      '무르만스크',
      '카잔',
      'russia',
      'moscow',
      'vladivostok',
      'saint petersburg',
      'st petersburg',
      'irkutsk',
      'baikal',
      'olkhon',
      'murmansk',
      'kazan',
      'ロシア',
      'モスクワ',
      'ウラジオストク',
      'サンクトペテルブルク',
      'バイカル',
      'rusia',
      'moscú',
      'san petersburgo',
      '俄罗斯',
      '莫斯科',
      '圣彼得堡',
      '海参崴',
      '贝加尔湖',
      'россия',
      'москва',
      'владивосток',
      'санкт-петербург',
      'питер',
      'иркутск',
      'байкал',
      'ольхон',
      'мурманск',
      'казань',
    ],
  },
];

function findBestLangMatch(
  record: Record<LanguageCode, string>,
  queryNorm: string
): { lang: LanguageCode | null; term: string; score: number } {
  let bestLang: LanguageCode | null = null;
  let bestTerm = '';
  let bestScore = 0;

  for (const lang of ALL_LANGS) {
    const candidate = record[lang] || '';
    const norm = normalizeMultilingualText(candidate);
    if (!norm) continue;
    if (norm === queryNorm) {
      return { lang, term: candidate, score: 120 };
    }
    if (norm.startsWith(queryNorm)) {
      if (92 > bestScore) {
        bestScore = 92;
        bestLang = lang;
        bestTerm = candidate;
      }
    } else if (norm.includes(queryNorm)) {
      if (74 > bestScore) {
        bestScore = 74;
        bestLang = lang;
        bestTerm = candidate;
      }
    }
  }

  return { lang: bestLang, term: bestTerm, score: bestScore };
}

export function formatDualPlaceLabel(place: PlaceItem, matchedLang: LanguageCode | null, activeLang: LanguageCode): string {
  const koName = place.name.ko;
  if (matchedLang && matchedLang !== 'ko') {
    const matched = place.name[matchedLang];
    if (matched && matched !== koName) {
      return `${koName} · ${matched}`;
    }
  }
  const activeName = place.name[activeLang];
  if (activeLang !== 'ko' && activeName && activeName !== koName) {
    return `${koName} · ${activeName}`;
  }
  return koName;
}

export function searchGlobalMultilingual(
  query: string,
  places: PlaceItem[],
  provinces: ProvinceItem[],
  activeLang: LanguageCode,
  limit = 10
): GlobalSearchResults {
  const queryNorm = normalizeMultilingualText(query.trim());
  if (!queryNorm) {
    return { places: [], provinces: [], countries: [] };
  }

  const provinceMap = new Map<string, ProvinceItem>();
  for (const p of provinces) {
    provinceMap.set(p.id, p);
  }

  // 1. Countries
  const countries: CountrySearchHit[] = [];
  for (const entry of COUNTRY_CATALOG) {
    const matchedAlias = entry.aliases.some((alias) => {
      const n = normalizeMultilingualText(alias);
      return n.includes(queryNorm) || (queryNorm.length >= 2 && queryNorm.includes(n));
    });
    if (matchedAlias) {
      const labelEn = entry.labelByLang.en || entry.id;
      countries.push({
        id: entry.id,
        active: entry.active,
        title: entry.labelByLang[activeLang] || entry.labelByLang.en,
        subtitle: entry.active ? `${labelEn} · V.ROUTE` : 'Global Coming Soon',
      });
    }
  }

  // 2. Provinces across 6 languages
  const provinceHits: ProvinceSearchHit[] = [];
  for (const province of provinces) {
    const nameMatch = findBestLangMatch(province.name, queryNorm);
    let hubMatchLang: LanguageCode | null = nameMatch.lang;
    let hubMatchTerm = nameMatch.term;
    let score = nameMatch.score;

    if (score === 0) {
      for (const hub of province.hubs) {
        const hm = findBestLangMatch(hub.name, queryNorm);
        if (hm.score > 0) {
          score = Math.max(score, hm.score - 20);
          hubMatchLang = hm.lang;
          hubMatchTerm = hm.term;
          break;
        }
      }
    }

    if (score > 0) {
      const koLabel = province.name.ko;
      const foreign =
        hubMatchLang && hubMatchLang !== 'ko'
          ? province.name[hubMatchLang]
          : activeLang !== 'ko'
          ? province.name[activeLang]
          : '';
      const dualLabel = foreign && foreign !== koLabel ? `${koLabel} · ${foreign}` : koLabel;

      provinceHits.push({
        province,
        matchedLang: hubMatchLang,
        matchedTerm: hubMatchTerm || province.name[activeLang],
        dualLabel,
        score,
      });
    }
  }
  provinceHits.sort((a, b) => b.score - a.score);

  // 3. Places across all 6 languages + category + province + city/district
  const placeHits: PlaceSearchHit[] = [];
  for (const place of places) {
    const province = provinceMap.get(place.provinceCode) || provinces[0];
    const nameMatch = findBestLangMatch(place.name, queryNorm);
    let score = nameMatch.score;
    let matchedLang = nameMatch.lang;
    let matchedTerm = nameMatch.term;

    if (score === 0) {
      const catMatch = findBestLangMatch(place.category, queryNorm);
      if (catMatch.score > 0) {
        score = 56;
        matchedLang = catMatch.lang;
        matchedTerm = place.name[catMatch.lang || activeLang];
      }
    }

    if (score === 0) {
      const provMatch = findBestLangMatch(province.name, queryNorm);
      if (provMatch.score > 0) {
        score = 48;
        matchedLang = provMatch.lang;
        matchedTerm = place.name[provMatch.lang || activeLang];
      }
    }

    if (score === 0) {
      const extraHaystack = normalizeMultilingualText(
        [
          place.cityKo,
          place.cityEn,
          place.searchQuery,
          place.searchQueryEn,
          place.address,
          place.addressEn,
          ...ALL_LANGS.map((l) => place.highlight[l] || ''),
        ].join(' ')
      );
      if (extraHaystack.includes(queryNorm)) {
        score = 40;
        matchedLang = activeLang;
        matchedTerm = place.name[activeLang];
      }
    }

    if (score > 0) {
      placeHits.push({
        place,
        province,
        matchedLang,
        matchedTerm,
        dualLabel: formatDualPlaceLabel(place, matchedLang, activeLang),
        score,
      });
    }
  }

  placeHits.sort((a, b) => b.score - a.score);

  return {
    places: placeHits.slice(0, limit),
    provinces: provinceHits.slice(0, 6),
    countries: countries.slice(0, 5),
  };
}

export function searchGlobalIndex(
  query: string,
  indexPlaces: SearchIndexPlace[],
  indexProvinces: SearchIndexProvince[],
  activeLang: LanguageCode,
  limit = 10
): GlobalIndexSearchResults {
  const queryNorm = normalizeMultilingualText(query.trim());
  if (!queryNorm) {
    return { places: [], provinces: [], countries: [] };
  }

  const provinceMap = new Map<string, SearchIndexProvince>();
  for (const p of indexProvinces) {
    provinceMap.set(p.id, p);
  }

  const countries: CountrySearchHit[] = [];
  for (const entry of COUNTRY_CATALOG) {
    const matchedAlias = entry.aliases.some((alias) => {
      const n = normalizeMultilingualText(alias);
      return n.includes(queryNorm) || (queryNorm.length >= 2 && queryNorm.includes(n));
    });
    if (matchedAlias) {
      const labelEn = entry.labelByLang.en || entry.id;
      countries.push({
        id: entry.id,
        active: entry.active,
        title: entry.labelByLang[activeLang] || entry.labelByLang.en,
        subtitle: entry.active ? `${labelEn} · V.ROUTE` : 'Global Coming Soon',
      });
    }
  }

  const provinceHits: IndexProvinceSearchHit[] = [];
  for (const province of indexProvinces) {
    const nameMatch = findBestLangMatch(province.name, queryNorm);
    let hubMatchLang: LanguageCode | null = nameMatch.lang;
    let hubMatchTerm = nameMatch.term;
    let score = nameMatch.score;

    if (score === 0) {
      for (const hubName of province.hubNames) {
        const hm = findBestLangMatch(hubName, queryNorm);
        if (hm.score > 0) {
          score = Math.max(score, hm.score - 20);
          hubMatchLang = hm.lang;
          hubMatchTerm = hm.term;
          break;
        }
      }
    }

    if (score > 0) {
      const koLabel = province.name.ko;
      const foreign =
        hubMatchLang && hubMatchLang !== 'ko'
          ? province.name[hubMatchLang]
          : activeLang !== 'ko'
          ? province.name[activeLang]
          : '';
      const dualLabel = foreign && foreign !== koLabel ? `${koLabel} · ${foreign}` : koLabel;

      provinceHits.push({
        province,
        matchedLang: hubMatchLang,
        matchedTerm: hubMatchTerm || province.name[activeLang],
        dualLabel,
        score,
      });
    }
  }
  provinceHits.sort((a, b) => b.score - a.score);

  const placeHits: IndexPlaceSearchHit[] = [];
  for (const place of indexPlaces) {
    const province = provinceMap.get(place.provinceCode);
    const nameMatch = findBestLangMatch(place.name, queryNorm);
    let score = nameMatch.score;
    let matchedLang = nameMatch.lang;
    let matchedTerm = nameMatch.term;

    if (score === 0 && province) {
      const provMatch = findBestLangMatch(province.name, queryNorm);
      if (provMatch.score > 0) {
        score = 48;
        matchedLang = provMatch.lang;
        matchedTerm = place.name[provMatch.lang || activeLang];
      }
    }

    if (score === 0) {
      const cityNorm = normalizeMultilingualText(`${place.cityKo} ${place.cityEn}`);
      if (cityNorm.includes(queryNorm)) {
        score = 40;
        matchedLang = activeLang;
        matchedTerm = place.name[activeLang];
      }
    }

    if (score > 0) {
      const koName = place.name.ko;
      const foreign =
        matchedLang && matchedLang !== 'ko'
          ? place.name[matchedLang]
          : activeLang !== 'ko'
          ? place.name[activeLang]
          : '';
      const dualLabel = foreign && foreign !== koName ? `${koName} · ${foreign}` : koName;

      placeHits.push({
        place,
        province,
        matchedLang,
        matchedTerm,
        dualLabel,
        score,
      });
    }
  }
  placeHits.sort((a, b) => b.score - a.score);

  return {
    places: placeHits.slice(0, limit),
    provinces: provinceHits.slice(0, 6),
    countries: countries.slice(0, 5),
  };
}

