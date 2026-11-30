import type { LanguageCode, PlaceItem, ProvinceItem } from '../types/kroute.ts';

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

export interface CountrySearchHit {
  id: string;
  active: boolean;
  title: string;
  subtitle: string;
}

export interface GlobalSearchResults {
  places: PlaceSearchHit[];
  provinces: ProvinceSearchHit[];
  countries: CountrySearchHit[];
}

interface CountryCatalogEntry {
  id: string;
  active: boolean;
  labelByLang: Record<LanguageCode, string>;
  aliases: string[];
}

const COUNTRY_CATALOG: CountryCatalogEntry[] = [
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
    active: false,
    labelByLang: {
      ko: '일본',
      en: 'Japan',
      ja: '日本',
      es: 'Japón',
      zh: '日本',
      ru: 'Япония',
    },
    aliases: ['일본', '도쿄', '오사카', '교토', 'japan', 'tokyo', 'osaka', 'kyoto', '日本', '東京', '大阪', 'japon', 'japón', 'япония', 'токио'],
  },
  {
    id: 'US',
    active: false,
    labelByLang: {
      ko: '미국',
      en: 'United States',
      ja: 'アメリカ',
      es: 'Estados Unidos',
      zh: '美国',
      ru: 'США',
    },
    aliases: ['미국', '뉴욕', '로스앤젤레스', '하와이', 'usa', 'united states', 'america', 'new york', 'アメリカ', '米国', 'estados unidos', 'eeuu', '美国', 'сша', 'америка'],
  },
  {
    id: 'TW',
    active: false,
    labelByLang: {
      ko: '대만',
      en: 'Taiwan',
      ja: '台湾',
      es: 'Taiwán',
      zh: '台湾',
      ru: 'Тайвань',
    },
    aliases: ['대만', '타이베이', 'taiwan', 'taipei', '台湾', '台北', 'taiwán', 'тайвань'],
  },
  {
    id: 'TH',
    active: false,
    labelByLang: {
      ko: '태국',
      en: 'Thailand',
      ja: 'タイ',
      es: 'Tailandia',
      zh: '泰国',
      ru: 'Таиланд',
    },
    aliases: ['태국', '방콕', '치앙마이', 'thailand', 'bangkok', 'タイ', 'バンコク', 'tailandia', '泰国', '曼谷', 'таиланд', 'бангкок'],
  },
  {
    id: 'SG',
    active: false,
    labelByLang: {
      ko: '싱가포르',
      en: 'Singapore',
      ja: 'シンガポール',
      es: 'Singapur',
      zh: '新加坡',
      ru: 'Сингапур',
    },
    aliases: ['싱가포르', 'singapore', 'シンガポール', 'singapur', '新加坡', 'сингапур'],
  },
  {
    id: 'VN',
    active: false,
    labelByLang: {
      ko: '베트남',
      en: 'Vietnam',
      ja: 'ベトナム',
      es: 'Vietnam',
      zh: '越南',
      ru: 'Вьетнам',
    },
    aliases: ['베트남', '다낭', '하노이', '호치민', 'vietnam', 'danang', 'hanoi', 'ベトナム', '越南', 'вьетнам'],
  },
  {
    id: 'FR',
    active: false,
    labelByLang: {
      ko: '프랑스',
      en: 'France',
      ja: 'フランス',
      es: 'Francia',
      zh: '法国',
      ru: 'Франция',
    },
    aliases: ['프랑스', '파리', 'france', 'paris', 'フランス', 'パリ', 'francia', '法国', '巴黎', 'франция', 'париж'],
  },
  {
    id: 'GB',
    active: false,
    labelByLang: {
      ko: '영국',
      en: 'United Kingdom',
      ja: 'イギリス',
      es: 'Reino Unido',
      zh: '英国',
      ru: 'Великобритания',
    },
    aliases: ['영국', '런던', 'uk', 'united kingdom', 'britain', 'london', 'イギリス', 'ロンドン', 'reino unido', '英国', '伦敦', 'великобритания', 'лондон'],
  },
  {
    id: 'IT',
    active: false,
    labelByLang: {
      ko: '이탈리아',
      en: 'Italy',
      ja: 'イタリア',
      es: 'Italia',
      zh: '意大利',
      ru: 'Италия',
    },
    aliases: ['이탈리아', '로마', '밀라노', 'italy', 'rome', 'milan', 'イタリア', 'italia', '意大利', 'италия', 'рим'],
  },
  {
    id: 'ES',
    active: false,
    labelByLang: {
      ko: '스페인',
      en: 'Spain',
      ja: 'スペイン',
      es: 'España',
      zh: '西班牙',
      ru: 'Испания',
    },
    aliases: ['스페인', '바르셀로나', '마드리드', 'spain', 'barcelona', 'madrid', 'スペイン', 'españa', '西班牙', 'испания'],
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
      countries.push({
        id: entry.id,
        active: entry.active,
        title: entry.labelByLang[activeLang] || entry.labelByLang.en,
        subtitle: entry.active ? 'South Korea · V.ROUTE' : 'Global Coming Soon',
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
