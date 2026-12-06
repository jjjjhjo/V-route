import type { LocalizedText, Place, ProvinceItem } from '../../types/kroute.ts';

export const PH_CAT_LANDMARK: LocalizedText = {
  ko: '랜드마크 · 성당 · 요새',
  en: 'Landmark & Historic Church',
  ja: 'ランドマーク・歴史建築・教会',
  es: 'Monumento e Iglesia Histórica',
  zh: '地标 · 历史大教堂 · 城堡',
  ru: 'Достопримечательность и собор',
};

export const PH_CAT_CULTURE: LocalizedText = {
  ko: '문화 · 박물관 · 역사 유적',
  en: 'Culture, Museum & Heritage',
  ja: '文化・博物館・歴史遺産',
  es: 'Cultura, Museo y Patrimonio',
  zh: '文化 · 博物馆 · 历史遗迹',
  ru: 'Культура, музей и наследие',
};

export const PH_CAT_NATURE: LocalizedText = {
  ko: '자연 · 해변 · 라군 · 섬',
  en: 'Nature, Lagoon & Beach',
  ja: '自然・ラグーン・ビーチ・島',
  es: 'Naturaleza, Laguna y Playa',
  zh: '自然 · 绝美泻湖 · 海滩 · 海岛',
  ru: 'Природа, лагуны, пляжи и острова',
};

export const PH_CAT_WATER_ADVENTURE: LocalizedText = {
  ko: '해양 액티비티 · 스노클링 · 다이빙',
  en: 'Marine Activity & Snorkeling',
  ja: 'マリンアクティビティ・シュノーケリング',
  es: 'Actividad Marina y Esnórquel',
  zh: '海洋活动 · 浮潜跳岛 · 潜水',
  ru: 'Морские активности и снорклинг',
};

export const PH_CAT_SHOPPING: LocalizedText = {
  ko: '쇼핑몰 · 마켓 · 거리',
  en: 'Shopping Mall & Market',
  ja: 'ショッピングモール・市場・ストリート',
  es: 'Centro Comercial y Mercadillo',
  zh: '购物中心 · 特色集市 · 商业街',
  ru: 'Торговый центр и рынок',
};

export const PH_CAT_VIEWPOINT: LocalizedText = {
  ko: '전망대 · 고원 · 화산 뷰',
  en: 'Viewpoint & Highlands',
  ja: '展望台・高原・火山ビュー',
  es: 'Mirador y Tierras Altas',
  zh: '观景台 · 高原 · 火山胜景',
  ru: 'Смотровая площадка и панорама',
};

export const PH_CAT_DINING: LocalizedText = {
  ko: '레스토랑 · 필리핀 전통 요리',
  en: 'Filipino Cuisine & Dining',
  ja: 'フィリピン料理・ローカルレストラン',
  es: 'Gastronomía Filipina y Tradición',
  zh: '特色餐厅 · 菲律宾传统美食',
  ru: 'Филиппинская кухня и рестораны',
};

export const PH_CAT_SEAFOOD: LocalizedText = {
  ko: '해산물 · 비치프런트 바비큐',
  en: 'Seafood & Beachfront Grill',
  ja: 'シーフード・ビーチバーベキュー',
  es: 'Mariscos y Barbacoa frente al Mar',
  zh: '海鲜料理 · 海滨碳烤',
  ru: 'Морепродукты и пляжный гриль',
};

export const PH_CAT_CAFE: LocalizedText = {
  ko: '카페 · 스페셜티 커피 · 베이커리',
  en: 'Cafe & Specialty Coffee',
  ja: 'カフェ・スペシャリティ珈琲・ベーカリー',
  es: 'Cafetería de Especialidad y Repostería',
  zh: '精品咖啡馆 · 手作烘焙',
  ru: 'Кафе, спешелти-кофе и выпечка',
};

export const PH_CAT_DESSERT_BAR: LocalizedText = {
  ko: '카페 · 망고 디저트 · 선셋 라운지',
  en: 'Cafe, Mango Dessert & Sunset Lounge',
  ja: 'カフェ・マンゴースイーツ・サンセットラウンジ',
  es: 'Café, Postres de Mango y Bar al Atardecer',
  zh: '甜品甜点 · 芒果冰品 · 日落酒吧',
  ru: 'Кафе, манго-десерты и закатный лаунж',
};

export interface PhPlaceSpec {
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

export function makePhPlace(spec: PhPlaceSpec, placeIndex: number): Place {
  return {
    id: spec.id,
    countryCode: 'PH',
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

export const PH_PROVINCES_DEF: ProvinceItem[] = [
  {
    id: 'PH_CEBU',
    countryCode: 'PH',
    name: {
      ko: '세부 · 막탄 (시티 유적 · 오슬롭 · 가와산)',
      en: 'Cebu & Mactan (Heritage · Oslob · Kawasan)',
      ja: 'セブ・マクタン（歴史遺産・オスロブ・カワサン）',
      es: 'Cebú y Mactán (Patrimonio · Oslob · Kawasan)',
      zh: '宿务 · 麦克坦（古迹 · 奥斯洛布 · 嘉华山）',
      ru: 'Себу и Мактан (Наследие · Ослоб · Кавасан)',
    },
    pinLat: 10.3157,
    pinLng: 123.8854,
    hubs: [
      { id: 'PH_CEB_HISTORIC_HUB', name: { ko: '세부 시티 역사 유적', en: 'Cebu City Heritage', ja: 'セブ市歴史地区', es: 'Centro Histórico de Cebú', zh: '宿务市历史城区', ru: 'Исторический центр Себу' }, index: 0 },
      { id: 'PH_CEB_HIGHLANDS_HUB', name: { ko: '탑스힐 · 부사이 고원', en: 'Tops Lookout & Highlands', ja: 'トップス展望台・高地', es: 'Mirador Tops y Colinas', zh: '布塞山顶观景台', ru: 'Смотровая площадка Топс' }, index: 1 },
      { id: 'PH_CEB_MACTAN_HUB', name: { ko: '막탄 섬 · 라푸라푸 해변', en: 'Mactan Island & Coastal', ja: 'マクタン島・ラプラプ', es: 'Isla de Mactán y Costas', zh: '麦克坦岛 · 拉普拉普海滨', ru: 'Остров Мактан и курорты' }, index: 2 },
      { id: 'PH_CEB_SOUTH_HUB', name: { ko: '남부 오슬롭 · 모알보알 · 가와산', en: 'Oslob, Kawasan & Moalboal', ja: '南セブ・オスロブ・モアルボアル', es: 'Sur de Cebú: Oslob y Kawasan', zh: '宿务南部 · 鲸鲨与瀑布', ru: 'Юг Себу: Ослоб и Кавасан' }, index: 3 },
    ],
  },
  {
    id: 'PH_BOHOL',
    countryCode: 'PH',
    name: {
      ko: '보홀 · 팡라오 (초콜릿힐 · 안경원숭이 · 발리카삭)',
      en: 'Bohol & Panglao (Chocolate Hills · Tarsier · Balicasag)',
      ja: 'ボホール・パングラオ（チョコヒル・メガネザル・バリカサグ）',
      es: 'Bohol y Panglao (Colinas de Chocolate · Tarsios · Balicasag)',
      zh: '薄荷岛 · 邦劳（巧克力山 · 眼镜猴 · 巴里卡萨）',
      ru: 'Бохол и Панглао (Шоколадные холмы · Долгопяты · Баликасаг)',
    },
    pinLat: 9.8500,
    pinLng: 124.1435,
    hubs: [
      { id: 'PH_BOH_CHOCOLATE_HUB', name: { ko: '초콜릿힐 · 로복강 · 내륙', en: 'Chocolate Hills & Loboc', ja: 'チョコヒル・ロボック川', es: 'Colinas de Chocolate y Río Loboc', zh: '巧克力山 · 罗博河生态', ru: 'Шоколадные холмы и река Лобок' }, index: 0 },
      { id: 'PH_BOH_PANGLAO_HUB', name: { ko: '팡라오 알로나비치 · 동굴', en: 'Panglao & Alona Beach', ja: 'パングラオ・アロナビーチ', es: 'Panglao y Playa Alona', zh: '邦劳岛 · 阿罗娜海滩', ru: 'Панглао и пляж Алона' }, index: 1 },
      { id: 'PH_BOH_HOPPING_HUB', name: { ko: '발리카삭 호핑 · 버진아일랜드', en: 'Balicasag & Virgin Island', ja: 'バリカサグ島・バージン島', es: 'Islas Balicasag y Virgin', zh: '巴里卡萨跳岛 · 处女岛', ru: 'Острова Баликасаг и Вирджин' }, index: 2 },
      { id: 'PH_BOH_HERITAGE_HUB', name: { ko: '바클레욘 유적 · 비팜 미식', en: 'Heritage & Bohol Bee Farm', ja: '歴史教会・ビーファーム', es: 'Patrimonio y Granja de Abejas', zh: '历史教堂 · 蜜蜂农场美食', ru: 'Исторические соборы и эко-ферма' }, index: 3 },
    ],
  },
  {
    id: 'PH_MANILA',
    countryCode: 'PH',
    name: {
      ko: '마닐라 · 따가이따이 (인트람로스 · BGC · 딸 화산)',
      en: 'Manila & Tagaytay (Intramuros · BGC · Taal Volcano)',
      ja: 'マニラ・タガイタイ（イントラムロス・BGC・タール火山）',
      es: 'Manila y Tagaytay (Intramuros · BGC · Volcán Taal)',
      zh: '马尼拉 · 大雅台（市中市 · BGC · 塔尔火山）',
      ru: 'Манила и Тагайтай (Интрамурос · BGC · Вулкан Тааль)',
    },
    pinLat: 14.5995,
    pinLng: 120.9842,
    hubs: [
      { id: 'PH_MNL_INTRAMUROS_HUB', name: { ko: '인트람로스 역사 지구', en: 'Intramuros Historic Core', ja: 'イントラムロス城塞地区', es: 'Casco Antiguo de Intramuros', zh: '市中市西班牙王城', ru: 'Исторический район Интрамурос' }, index: 0 },
      { id: 'PH_MNL_BAY_HUB', name: { ko: '마닐라 베이 · 리잘 공원 · 몰', en: 'Manila Bay & Rizal Park', ja: 'マニラ湾・リサール公園', es: 'Bahía de Manila y Parque Rizal', zh: '马尼拉海湾 · 黎刹公园', ru: 'Манильский залив и парк Рисаль' }, index: 1 },
      { id: 'PH_MNL_BGC_MAKATI_HUB', name: { ko: 'BGC & 마카티 도심', en: 'BGC & Makati Hubs', ja: 'BGC・マカティ都心部', es: 'BGC y Distrito de Makati', zh: 'BGC高街 · 马卡蒂CBD', ru: 'Районы BGC и Макати' }, index: 2 },
      { id: 'PH_MNL_TAGAYTAY_HUB', name: { ko: '따가이따이 화산 & 고원', en: 'Tagaytay & Taal Volcano', ja: 'タガイタイ・タール火山', es: 'Tagaytay y Volcán Taal', zh: '大雅台 · 塔尔火山口湖', ru: 'Тагайтай и вулкан Тааль' }, index: 3 },
    ],
  },
  {
    id: 'PH_BORACAY',
    countryCode: 'PH',
    name: {
      ko: '보라카이 (화이트비치 · 푸카비치 · 선셋)',
      en: 'Boracay (White Beach · Puka Beach · Sunset)',
      ja: 'ボラカイ（ホワイトビーチ・プカシェル・夕日）',
      es: 'Borácay (Playa Blanca · Playa Puka · Atardecer)',
      zh: '长滩岛（白沙滩 · 普卡海滩 · 绝美日落）',
      ru: 'Боракай (Белый пляж · Пляж Пука · Закаты)',
    },
    pinLat: 11.9674,
    pinLng: 121.9248,
    hubs: [
      { id: 'PH_BOR_STATION1_HUB', name: { ko: '스테이션 1 & 윌리스락', en: 'Station 1 & Willys Rock', ja: 'ステーション1・ウィリーズロック', es: 'Estación 1 y Willys Rock', zh: '1号码头 · 圣母礁岩', ru: 'Станция 1 и скала Вилли' }, index: 0 },
      { id: 'PH_BOR_STATION2_HUB', name: { ko: '스테이션 2 & 디몰 중심가', en: 'Station 2 & DMall Center', ja: 'ステーション2・ディーモール', es: 'Estación 2 y DMall', zh: '2号码头 · D-Mall商圈', ru: 'Станция 2 и центр DMall' }, index: 1 },
      { id: 'PH_BOR_STATION3_HUB', name: { ko: '스테이션 3 & 남부 해변', en: 'Station 3 & South Beach', ja: 'ステーション3・静穏ビーチ', es: 'Estación 3 y Costa Sur', zh: '3号码头 · 南部悠闲海滩', ru: 'Станция 3 и южное побережье' }, index: 2 },
      { id: 'PH_BOR_ISLAND_HUB', name: { ko: '푸카쉘 · 블라복 · 크리스탈코브', en: 'Puka Beach & Water Sports', ja: 'プカビーチ・マリンレジャー', es: 'Playa Puka y Deportes Náuticos', zh: '普卡贝壳海滩 · 东岸水上', ru: 'Пляж Пука и восточное побережье' }, index: 3 },
    ],
  },
  {
    id: 'PH_PALAWAN',
    countryCode: 'PH',
    name: {
      ko: '팔라완 · 엘니도 · 코론 (지하강 · 빅라군 · 카양안호수)',
      en: 'Palawan, El Nido & Coron (Underground River · Lagoons)',
      ja: 'パラワン・エルニド・コロン（地下河川・ラグーン・湖）',
      es: 'Palawan, El Nido y Corón (Río Subterráneo · Lagunas)',
      zh: '巴拉望 · 爱妮岛 · 科隆（地下河 · 秘境泻湖 · 凯央根湖）',
      ru: 'Палаван, Эль-Нидо и Корон (Подземная река · Лагуны)',
    },
    pinLat: 11.1949,
    pinLng: 119.4013,
    hubs: [
      { id: 'PH_PLW_PUERTO_HUB', name: { ko: '푸에르토 프린세사 지하강', en: 'Puerto Princesa & River', ja: 'プエルトプリンセサ・地下河川', es: 'Puerto Princesa y Río Subterráneo', zh: '普林塞萨港 · 地下河公园', ru: 'Пуэрто-Принцеса и река ЮНЕСКО' }, index: 0 },
      { id: 'PH_PLW_ELNIDO_LAGOONS_HUB', name: { ko: '엘니도 빅라군 & 시크릿라군', en: 'El Nido Iconic Lagoons', ja: 'エルニド・秘境ラグーン群', es: 'Lagunas Emblemáticas de El Nido', zh: '爱妮岛 · 经典跳岛泻湖', ru: 'Лагуны острова Эль-Нидо' }, index: 1 },
      { id: 'PH_PLW_ELNIDO_BEACHES_HUB', name: { ko: '낙판 비치 & 라스카바냐스 일몰', en: 'Nacpan Beach & Sunsets', ja: 'ナクパンビーチ・夕日スポット', es: 'Playa Nacpan y Atardeceres', zh: '纳克潘海滩 · 日落海岸', ru: 'Пляж Накпан и закатные бары' }, index: 2 },
      { id: 'PH_PLW_CORON_HUB', name: { ko: '코론 카양안호수 & 트윈라군', en: 'Coron Island & Lakes', ja: 'コロン島・カヤンガン湖', es: 'Isla de Corón y Lago Kayangan', zh: '科隆岛 · 凯央根清澈淡水湖', ru: 'Остров Корон и озеро Каянган' }, index: 3 },
    ],
  },
];
