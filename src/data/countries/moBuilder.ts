import type { LocalizedText, Place, ProvinceItem } from '../../types/kroute.ts';

export const MO_CAT_LANDMARK: LocalizedText = {
  ko: '세계유산 · 랜드마크',
  en: 'Heritage & Landmark',
  ja: '世界遺産・ランドマーク',
  es: 'Patrimonio y Mirador',
  zh: '世界遗产 · 地标',
  ru: 'Наследие и символ',
};

export const MO_CAT_CULTURE: LocalizedText = {
  ko: '문화 · 박물관',
  en: 'Culture & Museum',
  ja: '文化・博物館',
  es: 'Cultura y Museo',
  zh: '文化 · 博物馆',
  ru: 'Культура и музей',
};

export const MO_CAT_RESORT: LocalizedText = {
  ko: '테마 · 리조트',
  en: 'Resort & Architecture',
  ja: 'リゾート・建築',
  es: 'Resort y Arquitectura',
  zh: '度假村 · 建筑奇观',
  ru: 'Курорт и архитектура',
};

export const MO_CAT_COAST: LocalizedText = {
  ko: '자연 · 해변 · 마을',
  en: 'Village & Coastline',
  ja: '自然・海辺・集落',
  es: 'Pueblo y Costa',
  zh: '村落 · 海滨自然',
  ru: 'Деревня и побережье',
};

export const MO_CAT_DINING: LocalizedText = {
  ko: '맛집 · 로컬 다이닝',
  en: 'Macanese & Local Dining',
  ja: 'マカオ料理・ローカルグルメ',
  es: 'Gastronomía Macaense',
  zh: '美食 · 澳葡茶餐厅',
  ru: 'Маканская и местная кухня',
};

export const MO_CAT_FINE_DINING: LocalizedText = {
  ko: '레스토랑 · 파인다이닝',
  en: 'Fine Dining Restaurant',
  ja: 'ファインダイニング・レストラン',
  es: 'Restaurante de Autor',
  zh: '餐厅 · 精致美馔',
  ru: 'Высокая кухня и ресторан',
};

export const MO_CAT_CAFE: LocalizedText = {
  ko: '카페 · 스페셜티 커피',
  en: 'Cafe & Specialty Coffee',
  ja: 'カフェ・コーヒー',
  es: 'Café y Especialidad',
  zh: '咖啡 · 手冲',
  ru: 'Кафе и спешелти-кофе',
};

export const MO_CAT_BAKERY: LocalizedText = {
  ko: '카페 · 에그타르트 · 디저트',
  en: 'Cafe, Bakery & Egg Tarts',
  ja: 'カフェ・エッグタルト・スイーツ',
  es: 'Café, Pastelería y Natas',
  zh: '咖啡 · 蛋挞甜点',
  ru: 'Кафе, выпечка и десерты',
};

export interface MoPlaceSpec {
  id: string;
  provinceCode: string;
  cityCode: string;
  cityKo: string;
  cityEn: string;
  hubIndex: number;
  wikiTitle: string;
  lat: number;
  lng: number;
  hours: string;
  price: string;
  durationMinutes: number;
  address: string;
  addressEn: string;
  name: LocalizedText;
  category: LocalizedText;
  highlight: LocalizedText;
  description: LocalizedText;
  highlights: LocalizedText;
  access: LocalizedText;
  localTip: LocalizedText;
}

export function makeMoPlace(spec: MoPlaceSpec, placeIndex: number): Place {
  return {
    id: spec.id,
    countryCode: 'MO',
    provinceCode: spec.provinceCode,
    cityCode: spec.cityCode,
    cityKo: spec.cityKo,
    cityEn: spec.cityEn,
    nameKo: spec.name.ko,
    nameEn: spec.name.en,
    wikiTitle: spec.wikiTitle,
    category: spec.category,
    highlight: spec.highlight,
    description: spec.description,
    highlights: spec.highlights,
    access: spec.access,
    localTip: spec.localTip,
    address: spec.address,
    addressEn: spec.addressEn,
    hours: spec.hours,
    price: spec.price,
    durationMinutes: spec.durationMinutes,
    photos: [],
    lat: spec.lat,
    lng: spec.lng,
    city: spec.provinceCode,
    district: spec.cityCode,
    searchQuery: `${spec.cityKo} ${spec.name.ko}`,
    searchQueryEn: `${spec.name.en} ${spec.cityEn}`,
    name: spec.name,
    hubIndex: spec.hubIndex,
    placeIndex,
  };
}

export const MO_PROVINCES_DEF: ProvinceItem[] = [
  {
    id: 'MO_OLDTOWN',
    countryCode: 'MO',
    name: {
      ko: '구시가지 유산 (세나도 · 성바울 · 아마사원)',
      en: 'Historic Centre (Senado · St. Paul’s · A-Ma)',
      ja: '歴史市街地区（セナド・聖ポール・媽閣廟）',
      es: 'Centro Histórico (Senado · San Pablo · A-Ma)',
      zh: '历史城区（议事亭 · 大三巴 · 妈阁庙）',
      ru: 'Исторический центр (Сенаду · Св. Павел · А-Ма)',
    },
    pinLat: 22.1956,
    pinLng: 113.5411,
    hubs: [
      { id: 'MO_SENADO_HUB', name: { ko: '세나도 · 성바울', en: 'Senado & St. Paul’s', ja: 'セナド・聖ポール', es: 'Senado y San Pablo', zh: '议事亭 · 大三巴', ru: 'Сенаду и Св. Павел' }, index: 0 },
      { id: 'MO_LAZARUS_HUB', name: { ko: '라자루 · 기아', en: 'St. Lazarus & Guia', ja: 'ラザロ・ギア', es: 'San Lázaro y Guia', zh: '望德堂 · 东望洋', ru: 'Св. Лазарь и Гиа' }, index: 1 },
      { id: 'MO_AMA_HUB', name: { ko: '만다린 · 아마사원', en: 'Lilau & A-Ma Temple', ja: 'リラウ・媽閣廟', es: 'Lilau y A-Ma', zh: '亚婆井 · 妈阁庙', ru: 'Лилау и храм А-Ма' }, index: 2 },
    ],
  },
  {
    id: 'MO_HARBOUR',
    countryCode: 'MO',
    name: {
      ko: '마카오 반도 신시가지 · 타워 · 남만/신항만',
      en: 'Peninsula Waterfront · Macau Tower · NAPE',
      ja: '半島ウォーターフロント・マカオタワー・新口岸',
      es: 'Frente Marítimo · Torre de Macao · NAPE',
      zh: '半岛新口岸 · 旅游塔 · 南湾',
      ru: 'Набережная · Башня Макао · NAPE',
    },
    pinLat: 22.1856,
    pinLng: 113.5458,
    hubs: [
      { id: 'MO_TOWER_HUB', name: { ko: '마카오 타워 · 남만', en: 'Macau Tower & Nam Van', ja: 'マカオタワー・南湾', es: 'Torre y Nam Van', zh: '旅游塔 · 南湾', ru: 'Башня и Нам-Ван' }, index: 0 },
      { id: 'MO_NAPE_HUB', name: { ko: '피셔맨즈 워프 · 신항만', en: 'Fisherman’s Wharf & NAPE', ja: 'フィッシャーマンズワーフ', es: 'Fisherman’s Wharf y NAPE', zh: '渔人码头 · 新口岸', ru: 'Рыбацкая пристань' }, index: 1 },
      { id: 'MO_LISBOA_HUB', name: { ko: '리스보아 · 도심', en: 'Lisboa & Waterfront', ja: 'リスボア周辺', es: 'Lisboa y Paseo', zh: '葡京 · 皇朝区', ru: 'Лисбоа и центр' }, index: 2 },
    ],
  },
  {
    id: 'MO_TAIPA',
    countryCode: 'MO',
    name: {
      ko: '타이파 빌리지 (타이파 주택박물관 · 쿤하 거리)',
      en: 'Taipa Village (Taipa Houses · Rua do Cunha)',
      ja: 'タイパ・ビレッジ（龍環葡韻・官也街）',
      es: 'Villa de Taipa (Casas-Museo · Rua do Cunha)',
      zh: '氹仔旧城区（龙环葡韵 · 官也街）',
      ru: 'Деревня Тайпа (Дома-музеи · Руа-ду-Кунья)',
    },
    pinLat: 22.1538,
    pinLng: 113.5568,
    hubs: [
      { id: 'MO_TAIPA_HERITAGE_HUB', name: { ko: '타이파 주택 · 카르멜', en: 'Taipa Houses & Carmo', ja: '龍環葡韻・カルモ', es: 'Casas-Museo y Carmo', zh: '龙环葡韵 · 嘉模', ru: 'Дома Тайпа и Кармо' }, index: 0 },
      { id: 'MO_CUNHA_HUB', name: { ko: '쿤하 거리 · 미식골목', en: 'Rua do Cunha', ja: '官也街', es: 'Rua do Cunha', zh: '官也街', ru: 'Руа-ду-Кунья' }, index: 1 },
      { id: 'MO_TAIPA_NORTH_HUB', name: { ko: '타이파 신도시 · 브로드웨이', en: 'Central Taipa', ja: 'タイパ中心部', es: 'Taipa Centro', zh: '氹仔市区', ru: 'Центр Тайпы' }, index: 2 },
    ],
  },
  {
    id: 'MO_COTAI',
    countryCode: 'MO',
    name: {
      ko: '코타이 스트립 · 콜로안 빌리지',
      en: 'Cotai Strip · Coloane Village',
      ja: 'コタイ・ストリップ・コロアン村',
      es: 'Cotai Strip · Pueblo de Coloane',
      zh: '路氹金光大道 · 路环村',
      ru: 'Котай-Стрип · Деревня Колоан',
    },
    pinLat: 22.1382,
    pinLng: 113.5625,
    hubs: [
      { id: 'MO_COTAI_WEST_HUB', name: { ko: '코타이 웨스트 (베네시안·파리지앵·런더너)', en: 'Venetian · Parisian · Londoner', ja: 'ヴェネチアン・パリジャン・ロンドナー', es: 'Venetian · Parisian · Londoner', zh: '威尼斯人 · 巴黎人 · 伦敦人', ru: 'Венецианский · Парижский · Лондонер' }, index: 0 },
      { id: 'MO_COTAI_EAST_HUB', name: { ko: '코타이 이스트 (윈팰리스·갤럭시·COD)', en: 'Wynn Palace · COD · Galaxy', ja: 'ウィンパレス・COD・ギャラクシー', es: 'Wynn Palace · COD · Galaxy', zh: '永利皇宫 · 新濠天地 · 银河', ru: 'Винн Пэлас · COD · Гэлакси' }, index: 1 },
      { id: 'MO_COLOANE_HUB', name: { ko: '콜로안 · 학사해변', en: 'Coloane & Hac Sa', ja: 'コロアン・ハクサビーチ', es: 'Coloane y Hac Sa', zh: '路环 · 黑沙海滩', ru: 'Колоан и пляж Хак-Са' }, index: 2 },
    ],
  },
];
