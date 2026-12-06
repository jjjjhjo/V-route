import type { LocalizedText, Place, ProvinceItem } from '../../types/kroute.ts';

export const HK_CAT_LANDMARK: LocalizedText = {
  ko: '랜드마크 · 전망',
  en: 'Landmark & Skyline',
  ja: 'ランドマーク・展望',
  es: 'Mirador e Icono',
  zh: '地标 · 观景',
  ru: 'Достопримечательность',
};

export const HK_CAT_CULTURE: LocalizedText = {
  ko: '문화 · 예술',
  en: 'Culture & Heritage',
  ja: '文化・アート',
  es: 'Cultura y Arte',
  zh: '文化 · 艺术',
  ru: 'Культура и искусство',
};

export const HK_CAT_NATURE: LocalizedText = {
  ko: '자연 · 해변',
  en: 'Nature & Coast',
  ja: '自然・ビーチ',
  es: 'Naturaleza y Costa',
  zh: '自然 · 海滨',
  ru: 'Природа и побережье',
};

export const HK_CAT_SHOPPING: LocalizedText = {
  ko: '쇼핑 · 스트리트',
  en: 'Shopping & Street',
  ja: 'ショッピング・通り',
  es: 'Compras y Calles',
  zh: '购物 · 街区',
  ru: 'Шопинг и улицы',
};

export const HK_CAT_LEISURE: LocalizedText = {
  ko: '테마 · 레저',
  en: 'Leisure & Harbor',
  ja: 'レジャー・ハーバー',
  es: 'Ocio y Puerto',
  zh: '休闲 · 港湾',
  ru: 'Отдых и гавань',
};

export const HK_CAT_DINING: LocalizedText = {
  ko: '맛집 · 로컬 다이닝',
  en: 'Local Dining & Dim Sum',
  ja: 'ローカルグルメ・飲茶',
  es: 'Gastronomía Local y Dim Sum',
  zh: '美食 · 点心茶餐厅',
  ru: 'Местная кухня и димсам',
};

export const HK_CAT_FINE_DINING: LocalizedText = {
  ko: '레스토랑 · 미식',
  en: 'Fine Dining & Restaurant',
  ja: 'レストラン・美食',
  es: 'Restaurante y Gastronomía',
  zh: '餐厅 · 精选美馔',
  ru: 'Ресторан и гастрономия',
};

export const HK_CAT_CAFE: LocalizedText = {
  ko: '카페 · 커피',
  en: 'Cafe & Specialty Coffee',
  ja: 'カフェ・コーヒー',
  es: 'Café y Especialidad',
  zh: '咖啡 · 手冲',
  ru: 'Кафе и спешелти-кофе',
};

export const HK_CAT_BAKERY: LocalizedText = {
  ko: '카페 · 베이커리',
  en: 'Cafe & Bakery',
  ja: 'カフェ・ベーカリー',
  es: 'Café y Panadería',
  zh: '咖啡 · 烘焙甜点',
  ru: 'Кафе и пекарня',
};

export interface HkPlaceSpec {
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

export function makeHkPlace(spec: HkPlaceSpec, placeIndex: number): Place {
  return {
    id: spec.id,
    countryCode: 'HK',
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

export const HK_PROVINCES_DEF: ProvinceItem[] = [
  {
    id: 'HK_CENTRAL',
    countryCode: 'HK',
    name: {
      ko: '센트럴 · 소호 · 셩완 · 애드미럴티',
      en: 'Central · Soho · Sheung Wan · Admiralty',
      ja: 'セントラル・ソーホー・上環・金鐘',
      es: 'Central · Soho · Sheung Wan · Admiralty',
      zh: '中环 · 苏豪 · 上环 · 金钟',
      ru: 'Централ · Сохо · Шёнвань · Адмиралти',
    },
    pinLat: 22.2816,
    pinLng: 114.1582,
    hubs: [
      { id: 'HK_CENTRAL_HUB', name: { ko: '센트럴 · 피크', en: 'Central & Peak', ja: 'セントラル・ピーク', es: 'Central y Peak', zh: '中环 · 山顶', ru: 'Централ и Пик' }, index: 0 },
      { id: 'HK_SOHO_HUB', name: { ko: '소호 · 미드레벨', en: 'Soho & Mid-Levels', ja: 'ソーホー・ミッドレベルズ', es: 'Soho y Mid-Levels', zh: '苏豪 · 半山', ru: 'Сохо и Мид-Левелс' }, index: 1 },
      { id: 'HK_SHEUNGWAN_HUB', name: { ko: '셩완 · 서부', en: 'Sheung Wan', ja: '上環', es: 'Sheung Wan', zh: '上环', ru: 'Шёнвань' }, index: 2 },
      { id: 'HK_ADMIRALTY_HUB', name: { ko: '애드미럴티', en: 'Admiralty', ja: '金鐘', es: 'Admiralty', zh: '金钟', ru: 'Адмиралти' }, index: 3 },
    ],
  },
  {
    id: 'HK_WANCHAI',
    countryCode: 'HK',
    name: {
      ko: '완차이 · 코즈웨이베이 · 해피밸리',
      en: 'Wan Chai · Causeway Bay · Happy Valley',
      ja: '湾仔・銅鑼湾・ハッピーバレー',
      es: 'Wan Chai · Causeway Bay · Happy Valley',
      zh: '湾仔 · 铜锣湾 · 跑马地',
      ru: 'Ваньчай · Козуэй-Бей · Хэппи-Вэлли',
    },
    pinLat: 22.2797,
    pinLng: 114.1786,
    hubs: [
      { id: 'HK_WANCHAI_HUB', name: { ko: '완차이', en: 'Wan Chai', ja: '湾仔', es: 'Wan Chai', zh: '湾仔', ru: 'Ваньчай' }, index: 0 },
      { id: 'HK_CWB_HUB', name: { ko: '코즈웨이베이', en: 'Causeway Bay', ja: '銅鑼湾', es: 'Causeway Bay', zh: '铜锣湾', ru: 'Козуэй-Бей' }, index: 1 },
      { id: 'HK_HAPPYVALLEY_HUB', name: { ko: '해피밸리 · 타이항', en: 'Happy Valley & Tai Hang', ja: 'ハッピーバレー・大坑', es: 'Happy Valley y Tai Hang', zh: '跑马地 · 大坑', ru: 'Хэппи-Вэлли и Тай-Хан' }, index: 2 },
    ],
  },
  {
    id: 'HK_TST',
    countryCode: 'HK',
    name: {
      ko: '침사추이 · 서구룡 · 조던',
      en: 'Tsim Sha Tsui · West Kowloon · Jordan',
      ja: '尖沙咀・西九龍・佐敦',
      es: 'Tsim Sha Tsui · West Kowloon · Jordan',
      zh: '尖沙咀 · 西九龙 · 佐敦',
      ru: 'Цим-Ша-Цуй · Западный Коулун · Джордан',
    },
    pinLat: 22.2976,
    pinLng: 114.1722,
    hubs: [
      { id: 'HK_TST_HUB', name: { ko: '침사추이 해변', en: 'Tsim Sha Tsui', ja: '尖沙咀', es: 'Tsim Sha Tsui', zh: '尖沙咀', ru: 'Цим-Ша-Цуй' }, index: 0 },
      { id: 'HK_WKOWLOON_HUB', name: { ko: '서구룡 문화지구', en: 'West Kowloon', ja: '西九龍', es: 'West Kowloon', zh: '西九龙', ru: 'Западный Коулун' }, index: 1 },
      { id: 'HK_JORDAN_HUB', name: { ko: '조던 · 템플스트리트', en: 'Jordan & Temple St', ja: '佐敦・廟街', es: 'Jordan y Temple St', zh: '佐敦 · 庙街', ru: 'Джордан и Темпл-стрит' }, index: 2 },
    ],
  },
  {
    id: 'HK_MONGKOK',
    countryCode: 'HK',
    name: {
      ko: '몽콕 · 야우마테이 · 삼수이포 · 구룡동',
      en: 'Mong Kok · Yau Ma Tei · Sham Shui Po · Kowloon East',
      ja: '旺角・油麻地・深水埗・九龍東',
      es: 'Mong Kok · Yau Ma Tei · Sham Shui Po · Kowloon Este',
      zh: '旺角 · 油麻地 · 深水埗 · 九龙东',
      ru: 'Монг-Кок · Яу-Ма-Тей · Шам-Шуй-По · Вост. Коулун',
    },
    pinLat: 22.3193,
    pinLng: 114.1694,
    hubs: [
      { id: 'HK_MK_HUB', name: { ko: '몽콕 · 야우마테이', en: 'Mong Kok & Yau Ma Tei', ja: '旺角・油麻地', es: 'Mong Kok y Yau Ma Tei', zh: '旺角 · 油麻地', ru: 'Монг-Кок и Яу-Ма-Тей' }, index: 0 },
      { id: 'HK_SSP_HUB', name: { ko: '삼수이포', en: 'Sham Shui Po', ja: '深水埗', es: 'Sham Shui Po', zh: '深水埗', ru: 'Шам-Шуй-По' }, index: 1 },
      { id: 'HK_KEAST_HUB', name: { ko: '구룡동 · 황대선', en: 'Kowloon East & Wong Tai Sin', ja: '九龍東・黄大仙', es: 'Kowloon Este y Wong Tai Sin', zh: '九龙东 · 黄大仙', ru: 'Восточный Коулун' }, index: 2 },
    ],
  },
  {
    id: 'HK_SOUTH',
    countryCode: 'HK',
    name: {
      ko: '홍콩섬 동·남부 (쿼리베이 · 스탠리 · 라마섬)',
      en: 'HK Island East & South (Quarry Bay · Stanley · Lamma)',
      ja: '香港島東・南部（鰂魚涌・スタンレー・南丫島）',
      es: 'Isla HK Este y Sur (Quarry Bay · Stanley · Lamma)',
      zh: '港岛东南（鲗鱼涌 · 赤柱 · 浅水湾 · 南丫岛）',
      ru: 'Восток и юг Гонконга (Кворри-Бей · Стэнли · Ламма)',
    },
    pinLat: 22.2266,
    pinLng: 114.1972,
    hubs: [
      { id: 'HK_QUARRY_HUB', name: { ko: '쿼리베이 · 동부', en: 'Quarry Bay & East', ja: '鰂魚涌・東部', es: 'Quarry Bay y Este', zh: '鲗鱼涌 · 港岛东', ru: 'Кворри-Бей' }, index: 0 },
      { id: 'HK_STANLEY_HUB', name: { ko: '스탠리 · 리펄스베이', en: 'Stanley & Repulse Bay', ja: 'スタンレー・レパルスベイ', es: 'Stanley y Repulse Bay', zh: '赤柱 · 浅水湾', ru: 'Стэнли и Рипалс-Бей' }, index: 1 },
      { id: 'HK_LAMMA_HUB', name: { ko: '라마섬', en: 'Lamma Island', ja: '南丫島', es: 'Isla Lamma', zh: '南丫岛', ru: 'Остров Ламма' }, index: 2 },
    ],
  },
  {
    id: 'HK_LANTAU',
    countryCode: 'HK',
    name: {
      ko: '란타우섬 · 디즈니 · 신계 (사이쿵 · 사틴)',
      en: 'Lantau · Disneyland · New Territories (Sai Kung · Sha Tin)',
      ja: 'ランタオ島・ディズニー・新界（西貢・沙田）',
      es: 'Lantau · Disneyland · Nuevos Territorios (Sai Kung · Sha Tin)',
      zh: '大屿山 · 迪士尼 · 新界（西贡 · 沙田）',
      ru: 'Лантау · Диснейленд · Новые Территории (Сай-Кун · Ша-Тин)',
    },
    pinLat: 22.2889,
    pinLng: 113.9438,
    hubs: [
      { id: 'HK_LANTAU_HUB', name: { ko: '란타우 · 디즈니', en: 'Lantau & Disney', ja: 'ランタオ・ディズニー', es: 'Lantau y Disney', zh: '大屿山 · 迪士尼', ru: 'Лантау и Диснейленд' }, index: 0 },
      { id: 'HK_SAIKUNG_HUB', name: { ko: '사이쿵', en: 'Sai Kung', ja: '西貢', es: 'Sai Kung', zh: '西贡', ru: 'Сай-Кун' }, index: 1 },
      { id: 'HK_SHATIN_HUB', name: { ko: '사틴 · 췬완', en: 'Sha Tin & Tsuen Wan', ja: '沙田・荃湾', es: 'Sha Tin y Tsuen Wan', zh: '沙田 · 荃湾', ru: 'Ша-Тин и Цуен-Ван' }, index: 2 },
    ],
  },
];
