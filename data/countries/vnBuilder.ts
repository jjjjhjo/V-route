import type { LocalizedText, Place, ProvinceItem } from '../../types/kroute.ts';

export const VN_CAT_LANDMARK: LocalizedText = {
  ko: '랜드마크 · 성당 · 사원',
  en: 'Landmark & Heritage',
  ja: 'ランドマーク・歴史建築',
  es: 'Monumento y Patrimonio',
  zh: '地标 · 古迹 · 寺庙',
  ru: 'Достопримечательность и наследие',
};

export const VN_CAT_CULTURE: LocalizedText = {
  ko: '문화 · 박물관 · 유적',
  en: 'Culture & Museum',
  ja: '文化・博物館・遺跡',
  es: 'Cultura y Museo',
  zh: '文化 · 博物馆 · 遗址',
  ru: 'Культура и музей',
};

export const VN_CAT_NATURE: LocalizedText = {
  ko: '자연 · 해변 · 섬 · 산',
  en: 'Nature, Beach & Island',
  ja: '自然・ビーチ・島・山',
  es: 'Naturaleza, Playa e Isla',
  zh: '自然 · 海滩 · 海岛 · 山岳',
  ru: 'Природа, пляж и острова',
};

export const VN_CAT_SHOPPING: LocalizedText = {
  ko: '거리 · 시장 · 야시장',
  en: 'Market & Street',
  ja: '市場・街歩き・ナイトマーケット',
  es: 'Mercado y Calle',
  zh: '老街 · 市场 · 夜市',
  ru: 'Рынок и прогулочная улица',
};

export const VN_CAT_LEISURE: LocalizedText = {
  ko: '전망 · 테마 · 레저',
  en: 'Viewpoint & Leisure',
  ja: '展望・テーマパーク・レジャー',
  es: 'Mirador y Ocio',
  zh: '观景 · 乐园 · 体验',
  ru: 'Панорама и отдых',
};

export const VN_CAT_DINING: LocalizedText = {
  ko: '맛집 · 베트남 요리',
  en: 'Vietnamese Dining',
  ja: 'ベトナム料理・ローカルグルメ',
  es: 'Gastronomía Vietnamita',
  zh: '美食 · 越南风味',
  ru: 'Вьетнамская кухня',
};

export const VN_CAT_SEAFOOD: LocalizedText = {
  ko: '레스토랑 · 시푸드',
  en: 'Restaurant & Seafood',
  ja: 'レストラン・シーフード',
  es: 'Restaurante y Mariscos',
  zh: '餐厅 · 海鲜料理',
  ru: 'Ресторан и морепродукты',
};

export const VN_CAT_CAFE: LocalizedText = {
  ko: '카페 · 스페셜티 커피',
  en: 'Cafe & Egg/Coconut Coffee',
  ja: 'カフェ・ベトナム珈琲',
  es: 'Café y Especialidad',
  zh: '咖啡 · 特色手冲',
  ru: 'Кафе и вьетнамский кофе',
};

export const VN_CAT_TEA_DESSERT: LocalizedText = {
  ko: '카페 · 루프탑 · 디저트',
  en: 'Cafe, Rooftop & Dessert',
  ja: 'カフェ・ルーフトップ・スイーツ',
  es: 'Café, Terraza y Postres',
  zh: '咖啡 · 露台 · 甜品',
  ru: 'Кафе, терраса и десерты',
};

export interface VnPlaceSpec {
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

export function makeVnPlace(spec: VnPlaceSpec, placeIndex: number): Place {
  return {
    id: spec.id,
    countryCode: 'VN',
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

export const VN_PROVINCES_DEF: ProvinceItem[] = [
  {
    id: 'VN_DANANG',
    countryCode: 'VN',
    name: {
      ko: '다낭 · 호이안 (바나힐 · 미케비치 · 올드타운)',
      en: 'Da Nang & Hoi An (Ba Na Hills · My Khe · Old Town)',
      ja: 'ダナン・ホイアン（バーナーヒルズ・ミーケー・旧市街）',
      es: 'Da Nang y Hoi An (Ba Na Hills · My Khe · Casco Antiguo)',
      zh: '岘港 · 会安（巴拿山 · 美溪海滩 · 会安古城）',
      ru: 'Дананг и Хойан (Ба На Хиллс · Ми Кхе · Старый город)',
    },
    pinLat: 16.0544,
    pinLng: 108.2022,
    hubs: [
      { id: 'VN_DAD_CENTER_HUB', name: { ko: '다낭 시내 · 한강', en: 'Da Nang Center & Han River', ja: 'ダナン中心・ハン川', es: 'Centro de Da Nang y Río Han', zh: '岘港市区 · 汉江', ru: 'Центр Дананга и река Хан' }, index: 0 },
      { id: 'VN_DAD_COAST_HUB', name: { ko: '미케 비치 · 선짜 · 오행산', en: 'My Khe, Son Tra & Marble Mts', ja: 'ミーケー・ソンチャ・五行山', es: 'My Khe, Son Tra y Montañas de Mármol', zh: '美溪海滩 · 山茶半岛 · 五行山', ru: 'Ми Кхе, Шонча и Мраморные горы' }, index: 1 },
      { id: 'VN_DAD_BANAHILLS_HUB', name: { ko: '바나힐 · 하이반 · 서부', en: 'Ba Na Hills & Highlands', ja: 'バーナーヒルズ・高原', es: 'Ba Na Hills y Montañas', zh: '巴拿山 · 佛手金桥', ru: 'Ба На Хиллс и горы' }, index: 2 },
      { id: 'VN_HOIAN_OLD_HUB', name: { ko: '호이안 올드타운 · 안방', en: 'Hoi An Old Town & An Bang', ja: 'ホイアン旧市街・アンバン', es: 'Hoi An Antiguo y An Bang', zh: '会安古城 · 安邦海滩', ru: 'Старый Хойан и Ан Банг' }, index: 3 },
    ],
  },
  {
    id: 'VN_HANOI',
    countryCode: 'VN',
    name: {
      ko: '하노이 · 사파 (호안끼엠 · 기찻길 · 판시판)',
      en: 'Hanoi & Sapa (Hoan Kiem · Train Street · Fansipan)',
      ja: 'ハノイ・サパ（ホアンキエム湖・線路通り・ファンシーパン）',
      es: 'Hanói y Sapa (Hoan Kiem · Calle del Tren · Fansipan)',
      zh: '河内 · 沙巴（还剑湖 · 火车街 · 番西邦峰）',
      ru: 'Ханой и Сапа (Хоанкьем · Улица поездов · Фаншипан)',
    },
    pinLat: 21.0285,
    pinLng: 105.8542,
    hubs: [
      { id: 'VN_HAN_OLD_HUB', name: { ko: '호안끼엠 · 구시가지', en: 'Hoan Kiem & Old Quarter', ja: 'ホアンキエム・旧市街', es: 'Hoan Kiem y Casco Antiguo', zh: '还剑湖 · 三十六行街', ru: 'Хоанкьем и Старый квартал' }, index: 0 },
      { id: 'VN_HAN_BADINH_HUB', name: { ko: '바딘 · 문묘 · 호찌민 묘소', en: 'Ba Dinh & Temple of Literature', ja: 'バーディン・文廟', es: 'Ba Dinh y Templo de Literatura', zh: '巴亭广场 · 文庙 · 皇城', ru: 'Бадинь и Храм Литературы' }, index: 1 },
      { id: 'VN_HAN_WESTLAKE_HUB', name: { ko: '서호(떠이호) · 쩐꾸옥 사원', en: 'West Lake (Tay Ho)', ja: 'タイ湖・西湖エリア', es: 'Lago del Oeste (Tay Ho)', zh: '西湖 · 镇国寺', ru: 'Западное озеро (Тай Хо)' }, index: 2 },
      { id: 'VN_SAPA_HUB', name: { ko: '사파 · 판시판 · 깟깟 마을', en: 'Sapa, Fansipan & Cat Cat', ja: 'サパ・ファンシーパン・カットカット村', es: 'Sapa, Fansipan y Cat Cat', zh: '沙巴 · 番西邦峰 · 猫猫村', ru: 'Сапа, Фаншипан и Кат-Кат' }, index: 3 },
    ],
  },
  {
    id: 'VN_HOCHIMINH',
    countryCode: 'VN',
    name: {
      ko: '호치민 · 무이네 (노트르담 · 통일궁 · 사막)',
      en: 'Ho Chi Minh City & Mui Ne (Saigon · Sand Dunes)',
      ja: 'ホーチミン・ムイネー（サイゴン中心・砂丘）',
      es: 'Ho Chi Minh y Mui Ne (Saigón · Dunas de Arena)',
      zh: '胡志明市 · 美奈（西贡地标 · 红白沙丘）',
      ru: 'Хошимин и Муйне (Сайгон · Дюны Муйне)',
    },
    pinLat: 10.7769,
    pinLng: 106.7009,
    hubs: [
      { id: 'VN_SGN_D1_HUB', name: { ko: '1군 중심 (노트르담·벤탄)', en: 'District 1 Core', ja: '1区中心部', es: 'Distrito 1 Centro', zh: '第一郡核心区', ru: 'Район 1 Центр' }, index: 0 },
      { id: 'VN_SGN_TAN_HUB', name: { ko: '떤딘 · 빈탄 · 타오디엔', en: 'Tan Dinh, Binh Thanh & Thao Dien', ja: 'タンディン・タオディエン', es: 'Tan Dinh y Thao Dien', zh: '粉红教堂 · 平盛 · 草田', ru: 'Тан Динь и Тхао Дьен' }, index: 1 },
      { id: 'VN_SGN_HERITAGE_HUB', name: { ko: '전쟁박물관 · 쩌런 차이나타운', en: 'Museums & Cholon', ja: '博物館・チョロン', es: 'Museos y Cholon', zh: '博物馆 · 堤岸唐人街', ru: 'Музеи и Чолон' }, index: 2 },
      { id: 'VN_MUINE_HUB', name: { ko: '무이네 화이트·레드 샌드듄', en: 'Mui Ne Sand Dunes & Coast', ja: 'ムイネー砂丘・海岸', es: 'Dunas y Costa de Mui Ne', zh: '美奈沙丘 · 仙女溪', ru: 'Дюны и побережье Муйне' }, index: 3 },
    ],
  },
  {
    id: 'VN_NHATRANG',
    countryCode: 'VN',
    name: {
      ko: '나트랑 · 달랏 (포나가르 · 빈원더스 · 크레이지하우스)',
      en: 'Nha Trang & Da Lat (Po Nagar · VinWonders · Highlands)',
      ja: 'ニャチャン・ダラット（ポーナガル・高原リゾート）',
      es: 'Nha Trang y Da Lat (Po Nagar · VinWonders · Tierras Altas)',
      zh: '芽庄 · 大叻（占婆塔 · 珍珠乐园 · 高原花城）',
      ru: 'Нячанг и Далат (По Нагар · Винвондерс · Далат)',
    },
    pinLat: 12.2388,
    pinLng: 109.1967,
    hubs: [
      { id: 'VN_CXR_CITY_HUB', name: { ko: '나트랑 시내 · 포나가르', en: 'Nha Trang City & Po Nagar', ja: 'ニャチャン市内・ポーナガル', es: 'Centro de Nha Trang y Po Nagar', zh: '芽庄市区 · 占婆塔', ru: 'Центр Нячанга и По Нагар' }, index: 0 },
      { id: 'VN_CXR_ISLAND_HUB', name: { ko: '빈원더스 · 혼땀 · 혼총', en: 'VinWonders & Hon Chong Coast', ja: 'ヴィンワンダーズ・ホンチョン岬', es: 'VinWonders y Cabo Hon Chong', zh: '珍珠岛 · 钟屿石岬角', ru: 'Винвондерс и мыс Хон Чонг' }, index: 1 },
      { id: 'VN_DLI_CENTER_HUB', name: { ko: '달랏 시내 · 기차역 · 야시장', en: 'Da Lat Center & Night Market', ja: 'ダラット市内・駅・夜市', es: 'Centro de Da Lat y Mercado Nocturno', zh: '大叻市区 · 火车站 · 夜市', ru: 'Центр Далата, вокзал и рынок' }, index: 2 },
      { id: 'VN_DLI_HIGHLAND_HUB', name: { ko: '다딴라 폭포 · 랑비앙 · 쑤언흐엉', en: 'Datanla, Langbiang & Lakes', ja: 'ダタンラ滝・ランビアン山', es: 'Cascada Datanla y Langbiang', zh: '达坦拉瀑布 · 郎平山', ru: 'Водопад Датанла и Лангбианг' }, index: 3 },
    ],
  },
  {
    id: 'VN_PHUQUOC',
    countryCode: 'VN',
    name: {
      ko: '푸꾸옥 · 하롱베이 · 닌빈 (키스브릿지 · 짱안 · 크루즈)',
      en: 'Phu Quoc, Ha Long Bay & Ninh Binh',
      ja: 'フーコック・ハロン湾・ニンビン',
      es: 'Phu Quoc, Bahía de Ha Long y Ninh Binh',
      zh: '富国岛 · 下龙湾 · 宁平',
      ru: 'Фукуок, бухта Халонг и Ниньбинь',
    },
    pinLat: 10.2270,
    pinLng: 103.9630,
    hubs: [
      { id: 'VN_PQC_NORTH_HUB', name: { ko: '푸꾸옥 북부 (그랜드월드·즈엉동)', en: 'North Phu Quoc & Duong Dong', ja: 'フーコック北部・陽東夜市', es: 'Norte de Phu Quoc y Duong Dong', zh: '富国岛北部 · 阳东夜市', ru: 'Север Фукуока и Зыонгдонг' }, index: 0 },
      { id: 'VN_PQC_SOUTH_HUB', name: { ko: '푸꾸옥 남부 (선셋타운·혼똔)', en: 'South Phu Quoc & Hon Thom', ja: 'フーコック南部・ホントム島', es: 'Sur de Phu Quoc y Hon Thom', zh: '富国岛南部 · 日落小镇 · 香岛', ru: 'Юг Фукуока и остров Хон Тхом' }, index: 1 },
      { id: 'VN_HALONG_HUB', name: { ko: '하롱베이 (승솟동굴·티톱섬)', en: 'Ha Long Bay Cruise Spots', ja: 'ハロン湾（ティートップ島・鍾乳洞）', es: 'Bahía de Ha Long', zh: '下龙湾（惊喜洞 · 英雄岛）', ru: 'Бухта Халонг и острова' }, index: 2 },
      { id: 'VN_NINHBINH_HUB', name: { ko: '닌빈 (짱안·항무아·바이딘)', en: 'Ninh Binh (Trang An & Hang Mua)', ja: 'ニンビン（チャンアン・ムア洞窟）', es: 'Ninh Binh (Trang An y Hang Mua)', zh: '宁平（长安 · 舞洞 · 拜订寺）', ru: 'Ниньбинь (Чанг Ан и Ханг Муа)' }, index: 3 },
    ],
  },
];
