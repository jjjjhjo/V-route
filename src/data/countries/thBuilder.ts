import type { LocalizedText, Place, ProvinceItem } from '../../types/kroute.ts';

export const TH_CAT_LANDMARK: LocalizedText = {
  ko: '랜드마크 · 왕궁 · 사원',
  en: 'Landmark & Temple',
  ja: 'ランドマーク・王宮・寺院',
  es: 'Monumento y Templo',
  zh: '地标 · 宫殿 · 寺庙',
  ru: 'Достопримечательность и храм',
};

export const TH_CAT_CULTURE: LocalizedText = {
  ko: '문화 · 유산',
  en: 'Culture & Heritage',
  ja: '文化・遺産',
  es: 'Cultura y Patrimonio',
  zh: '文化 · 古迹',
  ru: 'Культура и наследие',
};

export const TH_CAT_NATURE: LocalizedText = {
  ko: '자연 · 해변 · 섬',
  en: 'Beach, Island & Nature',
  ja: '自然・ビーチ・島',
  es: 'Playa, Isla y Naturaleza',
  zh: '自然 · 海滩 · 海岛',
  ru: 'Пляж, острова и природа',
};

export const TH_CAT_SHOPPING: LocalizedText = {
  ko: '거리 · 야시장 · 쇼핑',
  en: 'Market & Street',
  ja: '市場・街歩き・ショッピング',
  es: 'Mercado y Compras',
  zh: '老街 · 夜市 · 商圈',
  ru: 'Рынок, улицы и шопинг',
};

export const TH_CAT_LEISURE: LocalizedText = {
  ko: '예술 · 공원 · 레저',
  en: 'Art, Park & Leisure',
  ja: 'アート・公園・レジャー',
  es: 'Arte, Parque y Ocio',
  zh: '艺术 · 公园 · 休闲',
  ru: 'Искусство, парк и отдых',
};

export const TH_CAT_DINING: LocalizedText = {
  ko: '맛집 · 태국 요리',
  en: 'Local Thai Dining',
  ja: 'タイ料理・ローカルグルメ',
  es: 'Gastronomía Tailandesa',
  zh: '美食 · 泰式经典',
  ru: 'Тайская кухня',
};

export const TH_CAT_SEAFOOD: LocalizedText = {
  ko: '레스토랑 · 시푸드',
  en: 'Restaurant & Seafood',
  ja: 'レストラン・シーフード',
  es: 'Restaurante y Mariscos',
  zh: '餐厅 · 海鲜料理',
  ru: 'Ресторан и морепродукты',
};

export const TH_CAT_CAFE: LocalizedText = {
  ko: '카페 · 스페셜티 커피',
  en: 'Cafe & Specialty Coffee',
  ja: 'カフェ・スペシャルティコーヒー',
  es: 'Café y Especialidad',
  zh: '咖啡 · 精品手冲',
  ru: 'Кафе и спешелти-кофе',
};

export const TH_CAT_TEA_DESSERT: LocalizedText = {
  ko: '카페 · 디저트 · 브런치',
  en: 'Cafe, Brunch & Dessert',
  ja: 'カフェ・ブランチ・スイーツ',
  es: 'Café, Brunch y Postres',
  zh: '咖啡 · 早午餐 · 甜品',
  ru: 'Кафе, бранч и десерты',
};

export interface ThPlaceSpec {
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

export function makeThPlace(spec: ThPlaceSpec, placeIndex: number): Place {
  return {
    id: spec.id,
    countryCode: 'TH',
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

export const TH_PROVINCES_DEF: ProvinceItem[] = [
  {
    id: 'TH_BANGKOK',
    countryCode: 'TH',
    name: {
      ko: '방콕 시내 (왕궁 · 왓 아룬 · 시암 · 야오와랏)',
      en: 'Bangkok (Grand Palace · Wat Arun · Siam · Yaowarat)',
      ja: 'バンコク市内（王宮・ワットアルン・サイアム・ヤワラート）',
      es: 'Bangkok (Gran Palacio · Wat Arun · Siam · Yaowarat)',
      zh: '曼谷市区（大皇宫 · 郑王庙 · 暹罗 · 唐人街）',
      ru: 'Бангкок (Большой дворец · Ват Арун · Сиам · Яоварат)',
    },
    pinLat: 13.7563,
    pinLng: 100.5018,
    hubs: [
      { id: 'TH_BKK_RATTANAKOSIN_HUB', name: { ko: '구시가지 · 리버사이드', en: 'Old Town & Riverside', ja: '旧市街・リバーサイド', es: 'Casco Antiguo y Río', zh: '老城区 · 湄南河畔', ru: 'Старый город и река' }, index: 0 },
      { id: 'TH_BKK_SIAM_HUB', name: { ko: '시암 · 룸피니 · 실롬', en: 'Siam, Lumphini & Silom', ja: 'サイアム・ルンピニー', es: 'Siam, Lumphini y Silom', zh: '暹罗 · 是隆 · 伦披尼', ru: 'Сиам, Люмпини и Силом' }, index: 1 },
      { id: 'TH_BKK_CHINATOWN_HUB', name: { ko: '야오와랏 · 딸랏 너이', en: 'Yaowarat & Talat Noi', ja: 'ヤワラート・タラートノイ', es: 'Yaowarat y Talat Noi', zh: '唐人街 · 哒叻仔', ru: 'Яоварат и Талат Ной' }, index: 2 },
      { id: 'TH_BKK_NORTH_HUB', name: { ko: '짜뚜짝 · 아리 · 수쿰윗', en: 'Chatuchak, Ari & Sukhumvit', ja: 'チャトゥチャック・スクンビット', es: 'Chatuchak, Ari y Sukhumvit', zh: '乍都乍 · 阿里 · 素坤逸', ru: 'Чатучак, Ари и Сукхумвит' }, index: 3 },
    ],
  },
  {
    id: 'TH_CHIANGMAI',
    countryCode: 'TH',
    name: {
      ko: '치앙마이 · 치앙라이 (도이수텝 · 님만해민 · 백색사원)',
      en: 'Chiang Mai & Chiang Rai (Doi Suthep · Nimman · White Temple)',
      ja: 'チェンマイ・チェンライ（ドイステープ・ニマン・白い寺院）',
      es: 'Chiang Mai y Chiang Rai (Doi Suthep · Nimman · Templo Blanco)',
      zh: '清迈 · 清莱（素贴寺 · 宁曼路 · 白庙 · 蓝庙）',
      ru: 'Чиангмай и Чианграй (Дои Сутхеп · Нимман · Белый храм)',
    },
    pinLat: 18.7883,
    pinLng: 98.9853,
    hubs: [
      { id: 'TH_CNX_OLD_HUB', name: { ko: '올드타운 · 타패', en: 'Old City & Tha Phae', ja: '旧市街・ターペー', es: 'Ciudad Antigua y Tha Phae', zh: '清迈古城 · 塔佩门', ru: 'Старый город и Тха Пэ' }, index: 0 },
      { id: 'TH_CNX_NIMMAN_HUB', name: { ko: '님만해민 · 수텝', en: 'Nimman & Doi Suthep', ja: 'ニマンヘミン・ステープ', es: 'Nimman y Doi Suthep', zh: '宁曼路 · 素贴山', ru: 'Нимман и Дои Сутхеп' }, index: 1 },
      { id: 'TH_CNX_MOUNTAIN_HUB', name: { ko: '몬쨈 · 도이인타논', en: 'Mon Jam & Doi Inthanon', ja: 'モンチェム・ドイインタノン', es: 'Mon Jam y Doi Inthanon', zh: '蒙占山 · 因他农山', ru: 'Мон-Джам и Интханон' }, index: 2 },
      { id: 'TH_CEI_TEMPLE_HUB', name: { ko: '치앙라이 백색·청색사원', en: 'Chiang Rai Temples', ja: 'チェンライ寺院群', es: 'Templos de Chiang Rai', zh: '清莱白庙与蓝庙', ru: 'Храмы Чианграя' }, index: 3 },
    ],
  },
  {
    id: 'TH_PHUKET',
    countryCode: 'TH',
    name: {
      ko: '푸껫 · 팡아만 (올드타운 · 빠통 · 프롬텝 · 피피섬)',
      en: 'Phuket & Phang Nga (Old Town · Patong · Promthep · Phi Phi)',
      ja: 'プーケット・パンガー湾（オールドタウン・パトン・ピピ島）',
      es: 'Phuket y Phang Nga (Casco Antiguo · Patong · Phi Phi)',
      zh: '普吉岛 · 攀牙湾（普吉老镇 · 芭东 · 神仙半岛 · 皮皮岛）',
      ru: 'Пхукет и Пханг-Нга (Старый город · Патонг · Пхи-Пхи)',
    },
    pinLat: 7.8804,
    pinLng: 98.3923,
    hubs: [
      { id: 'TH_HKT_TOWN_HUB', name: { ko: '올드 푸껫 타운', en: 'Old Phuket Town', ja: 'オールドプーケットタウン', es: 'Casco Antiguo de Phuket', zh: '普吉老城区', ru: 'Старый Пхукет' }, index: 0 },
      { id: 'TH_HKT_WEST_HUB', name: { ko: '빠통 · 카론 · 카타', en: 'Patong, Karon & Kata', ja: 'パトン・カロン・カタ', es: 'Patong, Karon y Kata', zh: '芭东 · 卡伦 · 卡塔海滩', ru: 'Патонг, Карон и Ката' }, index: 1 },
      { id: 'TH_HKT_SOUTH_HUB', name: { ko: '프롬텝 곶 · 찰롱 · 빅 부다', en: 'Promthep, Chalong & Big Buddha', ja: 'プロンテープ岬・ビッグブッダ', es: 'Promthep y Gran Buda', zh: '神仙半岛 · 查龙寺 · 大佛', ru: 'Промтеп и Большой Будда' }, index: 2 },
      { id: 'TH_PHANGNGA_HUB', name: { ko: '팡아만 · 피피섬', en: 'Phang Nga Bay & Phi Phi', ja: 'パンガー湾・ピピ島', es: 'Bahía Phang Nga y Phi Phi', zh: '攀牙湾 · 皮皮岛', ru: 'Залив Пханг-Нга и Пхи-Пхи' }, index: 3 },
    ],
  },
  {
    id: 'TH_PATTAYA',
    countryCode: 'TH',
    name: {
      ko: '파타야 · 아유타야 · 촌부리 (진리의 성전 · 꼬란 · 유적지)',
      en: 'Pattaya, Ayutthaya & Chonburi (Sanctuary · Koh Larn · Heritage)',
      ja: 'パタヤ・アユタヤ・チョンブリー（サンクチュアリ・ラン島・遺跡）',
      es: 'Pattaya, Ayutthaya y Chonburi (Santuario · Koh Larn · Ruinas)',
      zh: '芭堤雅 · 大城 · 春武里（真理寺 · 格兰岛 · 大城遗址）',
      ru: 'Паттайя, Аюттхая и Чонбури (Храм Истины · Ко Лан · Руины)',
    },
    pinLat: 13.05,
    pinLng: 100.92,
    hubs: [
      { id: 'TH_UTX_NORTH_HUB', name: { ko: '나끌루아 · 터미널 21', en: 'Naklua & Terminal 21', ja: 'ナクルア・ターミナル21', es: 'Naklua y Terminal 21', zh: '那库阿 · 21航站楼', ru: 'Наклуа и Терминал 21' }, index: 0 },
      { id: 'TH_UTX_ISLAND_HUB', name: { ko: '파타야 남부 · 꼬란 · 농눅', en: 'South Pattaya, Koh Larn & Nong Nooch', ja: '南パタヤ・ラン島・ノンヌック', es: 'Sur de Pattaya y Koh Larn', zh: '芭堤雅南部 · 格兰岛 · 东芭乐园', ru: 'Южная Паттайя и Ко Лан' }, index: 1 },
      { id: 'TH_AYT_HERITAGE_HUB', name: { ko: '아유타야 유적지', en: 'Ayutthaya Historical Park', ja: 'アユタヤ遺跡公園', es: 'Parque Histórico de Ayutthaya', zh: '大城历史公园', ru: 'Исторический парк Аюттхая' }, index: 2 },
      { id: 'TH_CBI_COAST_HUB', name: { ko: '방파인 · 촌부리 해안', en: 'Bang Pa-In & Chonburi', ja: 'バンパイン・チョンブリー', es: 'Bang Pa-In y Chonburi', zh: '挽巴茵夏宫 · 春武里', ru: 'Бангпаин и Чонбури' }, index: 3 },
    ],
  },
  {
    id: 'TH_KRABI',
    countryCode: 'TH',
    name: {
      ko: '끄라비 · 꼬사무이 · 후아힌 (라일레이 · 앙통 · 시카다)',
      en: 'Krabi, Koh Samui & Hua Hin (Railay · Ang Thong · Cicada)',
      ja: 'クラビ・サムイ島・ホアヒン（ライレイ・アントン・シカダ）',
      es: 'Krabi, Koh Samui y Hua Hin (Railay · Ang Thong · Cicada)',
      zh: '甲米 · 苏梅岛 · 华欣（莱利海滩 · 安通海洋公园 · 蝉鸣市集）',
      ru: 'Краби, Самуи и Хуахин (Рейли · Анг Тхонг · Цикада)',
    },
    pinLat: 9.25,
    pinLng: 99.55,
    hubs: [
      { id: 'TH_KBV_BEACH_HUB', name: { ko: '라일레이 · 아오낭 · 끄라비', en: 'Railay, Ao Nang & Krabi', ja: 'ライレイ・アオナン・クラビ', es: 'Railay, Ao Nang y Krabi', zh: '莱利 · 奥南 · 甲米', ru: 'Рейли, Ао Нанг и Краби' }, index: 0 },
      { id: 'TH_USM_SAMUI_HUB', name: { ko: '꼬사무이 차웽 · 보풋', en: 'Koh Samui Chaweng & Bophut', ja: 'サムイ島チャウエン・ボプット', es: 'Koh Samui Chaweng y Bophut', zh: '苏梅岛查汶 · 渔夫村', ru: 'Самуи: Чавенг и Бопхут' }, index: 1 },
      { id: 'TH_USM_ANGTHONG_HUB', name: { ko: '앙통 해양공원 · 남부 해안', en: 'Ang Thong & South Samui', ja: 'アントン海洋公園・南サムイ', es: 'Ang Thong y Sur de Samui', zh: '安通国家海洋公园', ru: 'Анг Тхонг и юг Самуи' }, index: 2 },
      { id: 'TH_HHQ_HUAHIN_HUB', name: { ko: '후아힌 기차역 · 야시장', en: 'Hua Hin Station & Markets', ja: 'ホアヒン駅・ナイトマーケット', es: 'Estación y Mercados de Hua Hin', zh: '华欣火车站 · 夜市', ru: 'Вокзал и рынки Хуахина' }, index: 3 },
    ],
  },
];
