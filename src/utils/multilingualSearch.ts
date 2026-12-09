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
    id: 'TW',
    active: true,
    labelByLang: {
      ko: '대만',
      en: 'Taiwan',
      ja: '台湾',
      es: 'Taiwán',
      zh: '台湾',
      ru: 'Тайвань',
    },
    aliases: [
      '대만', '타이완', '타이베이', '지우펀', '스펀', '예류', '단수이', '베이터우', '타이중', '일월담', '칭징', '타이난', '아리산', '가오슝', '보얼', '컨딩', '화롄', '타이루거', '타이둥',
      'taiwan', 'taipei', 'new taipei', 'jiufen', 'shifen', 'yehliu', 'tamsui', 'beitou', 'taichung', 'sun moon lake', 'cingjing', 'tainan', 'chiayi', 'alishan', 'kaohsiung', 'kenting', 'hualien', 'taroko', 'taitung',
      '台湾', '台北', '九份', '十分', '野柳', '淡水', '北投', '台中', '日月潭', '清境', '台南', '阿里山', '高雄', '墾丁', '花蓮', '太魯閣',
      'taiwán', 'taipéi', '臺灣', '臺北市', '花蓮', '太鲁阁', '垦丁', '高美湿地', '宫原眼科',
      'тайвань', 'тайбэй', 'цзюфэнь', 'тайчжун', 'тайнань', 'алишань', 'гаосюн', 'кэньдин', 'хуалянь', 'тароко',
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
  {
    id: 'TH',
    active: true,
    labelByLang: {
      ko: '태국',
      en: 'Thailand',
      ja: 'タイ',
      es: 'Tailandia',
      zh: '泰国',
      ru: 'Таиланд',
    },
    aliases: [
      '태국', '방콕', '왕궁', '왓아룬', '왓포', '짜뚜짝', '아이콘시암', '치앙마이', '치앙라이', '도이수텝', '님만해민', '백색사원',
      '푸껫', '푸켓', '빠통', '피피섬', '팡아만', '파타야', '아유타야', '꼬란', '끄라비', '라일레이', '꼬사무이', '후아힌',
      'thailand', 'bangkok', 'wat arun', 'wat pho', 'iconsiam', 'chatuchak', 'chiang mai', 'chiang rai', 'doi suthep', 'nimman',
      'phuket', 'patong', 'phang nga', 'phi phi', 'pattaya', 'ayutthaya', 'koh larn', 'krabi', 'railay', 'koh samui', 'hua hin',
      'タイ', 'バンコク', 'チェンマイ', 'チェンライ', 'プーケット', 'パタヤ', 'アユタヤ', 'クラビ', 'サムイ', 'ホアヒン',
      'tailandia', '泰国', '曼谷', '清迈', '清莱', '普吉岛', '芭堤雅', '大城', '甲米', '苏梅岛', '华欣',
      'таиланд', 'бангкок', 'чиангмай', 'чианграй', 'пхукет', 'паттайя', 'аюттхая', 'краби', 'самуи', 'хуахин',
    ],
  },
  {
    id: 'VN',
    active: true,
    labelByLang: {
      ko: '베트남',
      en: 'Vietnam',
      ja: 'ベトナム',
      es: 'Vietnam',
      zh: '越南',
      ru: 'Вьетнам',
    },
    aliases: [
      '베트남', '다낭', '호이안', '바나힐', '미케비치', '하노이', '사파', '판시판', '호치민', '사이공', '무이네',
      '나트랑', '달랏', '푸꾸옥', '하롱베이', '닌빈', '짱안', '항무아',
      'vietnam', 'da nang', 'danang', 'hoi an', 'ba na hills', 'hanoi', 'sapa', 'ho chi minh', 'saigon', 'mui ne',
      'nha trang', 'da lat', 'dalat', 'phu quoc', 'ha long', 'halong bay', 'ninh binh', 'trang an',
      'ベトナム', 'ダナン', 'ホイアン', 'ハノイ', 'サパ', 'ホーチミン', 'ムイネー', 'ニャチャン', 'ダラット', 'フーコック', 'ハロン湾', 'ニンビン',
      '越南', '岘港', '会安', '河内', '沙巴', '胡志明市', '美奈', '芽庄', '大叻', '富国岛', '下龙湾', '宁平',
      'вьетнам', 'дананг', 'хойан', 'ханой', 'сапа', 'хошимин', 'муйне', 'нячанг', 'далат', 'фукуок', 'халонг', 'ниньбинь',
    ],
  },
  {
    id: 'PH',
    active: true,
    labelByLang: {
      ko: '필리핀',
      en: 'Philippines',
      ja: 'フィリピン',
      es: 'Filipinas',
      zh: '菲律宾',
      ru: 'Филиппины',
    },
    aliases: [
      '필리핀', '세부', '막탄', '오슬롭', '가와산', '보홀', '팡라오', '초콜릿힐', '안경원숭이', '발리카삭',
      '마닐라', '따가이따이', '인트람로스', '보라카이', '화이트비치', '푸카비치', '디몰', '팔라완', '엘니도', '코론', '푸에르토프린세사', '빅라군',
      'philippines', 'cebu', 'mactan', 'oslob', 'kawasan', 'bohol', 'panglao', 'chocolate hills', 'tarsier', 'balicasag',
      'manila', 'tagaytay', 'intramuros', 'boracay', 'white beach', 'puka beach', 'd mall', 'palawan', 'el nido', 'coron', 'puerto princesa', 'big lagoon',
      'フィリピン', 'セブ', 'マクタン', 'ボホール', 'パングラオ', 'マニラ', 'タガイタイ', 'ボラカイ', 'パラワン', 'エルニド', 'コロン',
      'filipinas', '菲律宾', '宿务', '麦克坦', '薄荷岛', '邦劳', '马尼拉', '长滩岛', '巴拉望', '爱妮岛', '科隆',
      'филиппины', 'себу', 'мактан', 'бохол', 'панглао', 'манила', 'тагайтай', 'боракай', 'палаван', 'эль-нидо', 'корон',
    ],
  },
  {
    id: 'AU',
    active: true,
    labelByLang: {
      ko: '호주',
      en: 'Australia',
      ja: 'オーストラリア',
      es: 'Australia',
      zh: '澳大利亚',
      ru: 'Австралия',
    },
    aliases: [
      '호주', '오스트레일리아', '시드니', '오페라하우스', '본다이', '블루마운틴', '멜버른', '그레이트오션로드',
      '브리즈번', '골드코스트', '서퍼스파라다이스', '퍼스', '로트네스트',
      'australia', 'sydney', 'opera house', 'bondi', 'blue mountains', 'melbourne', 'great ocean road',
      'brisbane', 'gold coast', 'surfers paradise', 'perth', 'rottnest',
      'オーストラリア', 'シドニー', 'メルボルン', 'ブリスベン', 'ゴールドコースト', 'パース',
      '澳大利亚', '悉尼', '墨尔本', '布里斯班', '黄金海岸', '珀斯',
      'австралия', 'сидней', 'мельбурн', 'брисбен', 'голд-кост', 'перт',
    ],
  },
  {
    id: 'FR',
    active: true,
    labelByLang: {
      ko: '프랑스',
      en: 'France',
      ja: 'フランス',
      es: 'Francia',
      zh: '法国',
      ru: 'Франция',
    },
    aliases: [
      '프랑스', '파리', '에펠탑', '루브르', '오르세', '몽마르트르', '베르사유', '니스', '코트다쥐르',
      '에즈', '리옹', '스트라스부르', '콜마르', '노르망디', '몽생미셸',
      'france', 'paris', 'eiffel', 'louvre', 'orsay', 'montmartre', 'versailles', 'nice', 'eze',
      'lyon', 'strasbourg', 'colmar', 'normandy', 'mont saint michel',
      'フランス', 'パリ', 'ニース', 'リヨン', 'ストラスブール', 'ノルマンディー', 'モンサンミッシェル',
      'francia', 'parís', 'niza', 'estrasburgo', 'normandía',
      '法国', '巴黎', '尼斯', '里昂', '斯特拉斯堡', '诺曼底', '圣米歇尔山',
      'франция', 'париж', 'ницца', 'лион', 'страсбург', 'нормандия',
    ],
  },
  {
    id: 'IT',
    active: true,
    labelByLang: {
      ko: '이탈리아',
      en: 'Italy',
      ja: 'イタリア',
      es: 'Italia',
      zh: '意大利',
      ru: 'Италия',
    },
    aliases: [
      '이탈리아', '로마', '콜로세움', '바티칸', '트레비', '피렌체', '우피치', '두오모', '밀라노',
      '베네치아', '베니스', '부라노', '나폴리', '포지타노', '아말피', '소렌토',
      'italy', 'italia', 'rome', 'roma', 'colosseum', 'vatican', 'florence', 'firenze', 'milan', 'milano',
      'venice', 'venezia', 'burano', 'naples', 'napoli', 'amalfi', 'positano', 'sorrento',
      'イタリア', 'ローマ', 'フィレンツェ', 'ミラノ', 'ヴェネツィア', 'ナポリ', 'アマルフィ',
      'itália', 'roma', 'florencia', 'milán', 'venecia', 'nápoles',
      '意大利', '罗马', '佛罗伦萨', '米兰', '威尼斯', '那不勒斯', '阿马尔菲',
      'италия', 'рим', 'флоренция', 'милан', 'венеция', 'неаполь', 'амальфи',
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
        subtitle: `${labelEn} · V.ROUTE`,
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
        subtitle: `${labelEn} · V.ROUTE`,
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

