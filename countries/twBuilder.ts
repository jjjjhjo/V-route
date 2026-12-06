import type { LocalizedText, Place, ProvinceItem } from '../../types/kroute.ts';

export const TW_CAT_LANDMARK: LocalizedText = {
  ko: '랜드마크 · 전망',
  en: 'Landmark & Skyline',
  ja: 'ランドマーク・展望',
  es: 'Mirador e Icono',
  zh: '地标 · 观景',
  ru: 'Достопримечательность',
};

export const TW_CAT_CULTURE: LocalizedText = {
  ko: '문화 · 유산',
  en: 'Culture & Heritage',
  ja: '文化・遺産',
  es: 'Cultura y Patrimonio',
  zh: '文化 · 古迹',
  ru: 'Культура и наследие',
};

export const TW_CAT_NATURE: LocalizedText = {
  ko: '자연 · 풍경',
  en: 'Nature & Scenic',
  ja: '自然・景勝地',
  es: 'Naturaleza y Paisaje',
  zh: '自然 · 风景',
  ru: 'Природа и пейзажи',
};

export const TW_CAT_SHOPPING: LocalizedText = {
  ko: '거리 · 쇼핑',
  en: 'Street & Market',
  ja: '街歩き・ショッピング',
  es: 'Calles y Compras',
  zh: '老街 · 商圈',
  ru: 'Улицы и шопинг',
};

export const TW_CAT_LEISURE: LocalizedText = {
  ko: '예술 · 온천',
  en: 'Art & Leisure',
  ja: 'アート・温泉',
  es: 'Arte y Ocio',
  zh: '文创 · 休闲',
  ru: 'Искусство и отдых',
};

export const TW_CAT_DINING: LocalizedText = {
  ko: '맛집 · 로컬 다이닝',
  en: 'Local Dining',
  ja: 'ローカルグルメ',
  es: 'Gastronomía Local',
  zh: '美食 · 经典小吃',
  ru: 'Местная кухня',
};

export const TW_CAT_NIGHTMARKET: LocalizedText = {
  ko: '맛집 · 야시장 미식',
  en: 'Night Market Food',
  ja: '夜市グルメ',
  es: 'Mercado Nocturno y Comida',
  zh: '夜市美食',
  ru: 'Ночной рынок и еда',
};

export const TW_CAT_RESTAURANT: LocalizedText = {
  ko: '레스토랑 · 미식',
  en: 'Restaurant & Dining',
  ja: 'レストラン・美食',
  es: 'Restaurante y Gastronomía',
  zh: '餐厅 · 美馔',
  ru: 'Ресторан и гастрономия',
};

export const TW_CAT_CAFE: LocalizedText = {
  ko: '카페 · 커피',
  en: 'Cafe & Specialty Coffee',
  ja: 'カフェ・コーヒー',
  es: 'Café y Especialidad',
  zh: '咖啡 · 手冲',
  ru: 'Кафе и спешелти-кофе',
};

export const TW_CAT_TEA_DESSERT: LocalizedText = {
  ko: '카페 · 디저트 · 찻집',
  en: 'Cafe, Tea & Dessert',
  ja: 'カフェ・茶芸・スイーツ',
  es: 'Café, Té y Postres',
  zh: '咖啡 · 茶馆 · 甜品',
  ru: 'Кафе, чайная и десерты',
};

export const TW_CAT_BAKERY: LocalizedText = {
  ko: '카페 · 베이커리',
  en: 'Cafe & Bakery',
  ja: 'カフェ・ベーカリー',
  es: 'Café y Panadería',
  zh: '咖啡 · 烘焙',
  ru: 'Кафе и пекарня',
};

export interface TwPlaceSpec {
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

export function makeTwPlace(spec: TwPlaceSpec, placeIndex: number): Place {
  return {
    id: spec.id,
    countryCode: 'TW',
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

export const TW_PROVINCES_DEF: ProvinceItem[] = [
  {
    id: 'TW_TAIPEI',
    countryCode: 'TW',
    name: {
      ko: '타이베이 시내 (신이 · 시먼딩 · 중정 · 스린)',
      en: 'Taipei City (Xinyi · Ximending · Zhongzheng · Shilin)',
      ja: '台北市内（信義・西門町・中正・士林）',
      es: 'Taipéi Ciudad (Xinyi · Ximending · Zhongzheng · Shilin)',
      zh: '台北市区（信义 · 西门町 · 中正 · 士林）',
      ru: 'Тайбэй (Синьи · Симэньдин · Чжунчжэн · Шилинь)',
    },
    pinLat: 25.033,
    pinLng: 121.5654,
    hubs: [
      { id: 'TW_TPE_XINYI_HUB', name: { ko: '신이 · 동구', en: 'Xinyi & East', ja: '信義・東区', es: 'Xinyi y Este', zh: '信义 · 东区', ru: 'Синьи и Восток' }, index: 0 },
      { id: 'TW_TPE_CENTER_HUB', name: { ko: '중정 · 화산 · 융캉', en: 'Zhongzheng & Yongkang', ja: '中正・華山・永康', es: 'Zhongzheng y Yongkang', zh: '中正 · 华山 · 永康', ru: 'Чжунчжэн и Юнкан' }, index: 1 },
      { id: 'TW_TPE_WEST_HUB', name: { ko: '시먼딩 · 완화 · 다다오청', en: 'Ximending · Wanhua · Dadaocheng', ja: '西門町・萬華・大稲埕', es: 'Ximending · Wanhua · Dadaocheng', zh: '西门町 · 万华 · 大稻埕', ru: 'Симэньдин · Ваньхуа · Дадаочэн' }, index: 2 },
      { id: 'TW_TPE_NORTH_HUB', name: { ko: '스린 · 쑹산 · 중산', en: 'Shilin · Songshan · Zhongshan', ja: '士林・松山・中山', es: 'Shilin · Songshan · Zhongshan', zh: '士林 · 松山 · 中山', ru: 'Шилинь · Суншань · Чжуншань' }, index: 3 },
    ],
  },
  {
    id: 'TW_NEWTAIPEI',
    countryCode: 'TW',
    name: {
      ko: '신베이 · 지우펀 · 스펀 · 단수이 · 베이터우',
      en: 'New Taipei · Jiufen · Shifen · Tamsui · Beitou',
      ja: '新北・九份・十分・淡水・北投',
      es: 'Nuevo Taipéi · Jiufen · Shifen · Tamsui · Beitou',
      zh: '新北 · 九份 · 十分 · 淡水 · 北投',
      ru: 'Синьбэй · Цзюфэнь · Шифэнь · Даньшуй · Бэйтоу',
    },
    pinLat: 25.1095,
    pinLng: 121.8452,
    hubs: [
      { id: 'TW_NTP_JIUFEN_HUB', name: { ko: '지우펀 · 진과스 · 스펀', en: 'Jiufen · Jinguashi · Shifen', ja: '九份・金瓜石・十分', es: 'Jiufen · Jinguashi · Shifen', zh: '九份 · 金瓜石 · 十分', ru: 'Цзюфэнь · Цзиньгуаши · Шифэнь' }, index: 0 },
      { id: 'TW_NTP_COAST_HUB', name: { ko: '예류 · 지룽 · 허핑다오', en: 'Yehliu · Keelung · Heping Island', ja: '野柳・基隆・和平島', es: 'Yehliu · Keelung · Heping', zh: '野柳 · 基隆 · 和平岛', ru: 'Елю · Цзилун · Хэпин' }, index: 1 },
      { id: 'TW_NTP_TAMSUI_HUB', name: { ko: '단수이 · 바리', en: 'Tamsui & Bali', ja: '淡水・八里', es: 'Tamsui y Bali', zh: '淡水 · 八里', ru: 'Даньшуй и Бали' }, index: 2 },
      { id: 'TW_NTP_BEITOU_HUB', name: { ko: '베이터우 · 양명산', en: 'Beitou & Yangmingshan', ja: '北投・陽明山', es: 'Beitou y Yangmingshan', zh: '北投 · 阳明山', ru: 'Бэйтоу и Янминшань' }, index: 3 },
    ],
  },
  {
    id: 'TW_TAICHUNG',
    countryCode: 'TW',
    name: {
      ko: '타이중 · 난터우 (궁원안과 · 가오메이 · 일월담 · 칭징)',
      en: 'Taichung & Nantou (Miyahara · Gaomei · Sun Moon Lake)',
      ja: '台中・南投（宮原眼科・高美湿地・日月潭・清境）',
      es: 'Taichung y Nantou (Miyahara · Gaomei · Lago Sol y Luna)',
      zh: '台中 · 南投（宫原眼科 · 高美湿地 · 日月潭 · 清境）',
      ru: 'Тайчжун и Наньтоу (Мияхара · Гаомэй · Озеро Жиюэтань)',
    },
    pinLat: 24.1477,
    pinLng: 120.6736,
    hubs: [
      { id: 'TW_TXG_CENTER_HUB', name: { ko: '타이중 중구 · 서구', en: 'Central & West Taichung', ja: '台中中心・西区', es: 'Centro y Oeste de Taichung', zh: '台中中区 · 西区', ru: 'Центр и Запад Тайчжуна' }, index: 0 },
      { id: 'TW_TXG_WESTCOAST_HUB', name: { ko: '펑자 · 가오메이 · 무지개마을', en: 'Fengjia · Gaomei · Rainbow Village', ja: '逢甲・高美・虹の村', es: 'Fengjia · Gaomei · Aldea Arcoíris', zh: '逢甲 · 高美 · 彩虹眷村', ru: 'Фэнцзя · Гаомэй · Радужная деревня' }, index: 1 },
      { id: 'TW_NANTOU_SML_HUB', name: { ko: '일월담 (르웨탄)', en: 'Sun Moon Lake', ja: '日月潭', es: 'Lago Sol y Luna', zh: '日月潭', ru: 'Озеро Жиюэтань' }, index: 2 },
      { id: 'TW_NANTOU_CINGJING_HUB', name: { ko: '칭징농장 · 푸리', en: 'Cingjing & Puli', ja: '清境農場・埔里', es: 'Cingjing y Puli', zh: '清境农场 · 埔里', ru: 'Цинцзин и Пули' }, index: 3 },
    ],
  },
  {
    id: 'TW_TAINAN',
    countryCode: 'TW',
    name: {
      ko: '타이난 · 자이 · 아리산 (안평 · 선농제 · 치메이)',
      en: 'Tainan & Chiayi · Alishan (Anping · Shennong · Chimei)',
      ja: '台南・嘉義・阿里山（安平・神農街・奇美）',
      es: 'Tainan y Chiayi · Alishan (Anping · Shennong · Chimei)',
      zh: '台南 · 嘉义 · 阿里山（安平 · 神农街 · 奇美）',
      ru: 'Тайнань и Цзяи · Алишань (Аньпин · Шэньнун · Чимэй)',
    },
    pinLat: 22.9997,
    pinLng: 120.227,
    hubs: [
      { id: 'TW_TNN_OLD_HUB', name: { ko: '중시구 · 선농제 · 츠칸러우', en: 'West Central & Shennong St', ja: '中西区・神農街・赤崁楼', es: 'Centro Oeste y Shennong', zh: '中西区 · 神农街 · 赤嵌楼', ru: 'Центр и улица Шэньнун' }, index: 0 },
      { id: 'TW_TNN_ANPING_HUB', name: { ko: '안평 · 쓰차오', en: 'Anping & Sicao', ja: '安平・四草', es: 'Anping y Sicao', zh: '安平 · 四草', ru: 'Аньпин и Сыцао' }, index: 1 },
      { id: 'TW_TNN_SOUTH_HUB', name: { ko: '치메이 · 화위안 야시장', en: 'Chimei & Garden Night Market', ja: '奇美博物館・花園夜市', es: 'Chimei y Mercado Nocturno', zh: '奇美 · 花园夜市', ru: 'Чимэй и ночной рынок' }, index: 2 },
      { id: 'TW_CYI_ALISHAN_HUB', name: { ko: '자이 · 펀치후 · 아리산', en: 'Chiayi · Fenqihu · Alishan', ja: '嘉義・奮起湖・阿里山', es: 'Chiayi · Fenqihu · Alishan', zh: '嘉义 · 奋起湖 · 阿里山', ru: 'Цзяи · Фэньциху · Алишань' }, index: 3 },
    ],
  },
  {
    id: 'TW_KAOHSIUNG',
    countryCode: 'TW',
    name: {
      ko: '가오슝 · 컨딩 · 화롄 · 타이둥 (보얼 · 불광산 · 타이루거)',
      en: 'Kaohsiung · Kenting · Hualien · Taitung (Pier-2 · Taroko)',
      ja: '高雄・墾丁・花蓮・台東（駁二・仏光山・太魯閣）',
      es: 'Kaohsiung · Kenting · Hualien · Taitung (Pier-2 · Taroko)',
      zh: '高雄 · 垦丁 · 花莲 · 台东（驳二 · 佛光山 · 太鲁阁）',
      ru: 'Гаосюн · Кэньдин · Хуалянь · Тайдун (Пирс-2 · Тароко)',
    },
    pinLat: 22.6273,
    pinLng: 120.3014,
    hubs: [
      { id: 'TW_KHH_HARBOR_HUB', name: { ko: '보얼예술특구 · 치진 · 하마싱', en: 'Pier-2 · Cijin · Hamasen', ja: '駁二芸術特区・旗津', es: 'Pier-2 · Cijin · Hamasen', zh: '驳二 · 旗津 · 哈玛星', ru: 'Пирс-2 · Цицзинь' }, index: 0 },
      { id: 'TW_KHH_NORTH_HUB', name: { ko: '연지담 · 류허 · 불광산', en: 'Lotus Pond · Liuhe · Fo Guang Shan', ja: '蓮池潭・六合夜市・仏光山', es: 'Lotus Pond · Liuhe · Fo Guang Shan', zh: '莲池潭 · 六合夜市 · 佛光山', ru: 'Озеро Лотоса · Фогуаншань' }, index: 1 },
      { id: 'TW_KENTING_HUB', name: { ko: '컨딩 · 헝춘', en: 'Kenting & Hengchun', ja: '墾丁・恒春', es: 'Kenting y Hengchun', zh: '垦丁 · 恒春', ru: 'Кэньдин и Хэнчунь' }, index: 2 },
      { id: 'TW_EAST_HUALIEN_HUB', name: { ko: '화롄 타이루거 · 칠성담 · 타이둥', en: 'Hualien Taroko · Qixingtan · Taitung', ja: '花蓮太魯閣・七星潭・台東', es: 'Hualien Taroko · Qixingtan · Taitung', zh: '花莲太鲁阁 · 七星潭 · 台东', ru: 'Хуалянь Тароко · Тайдун' }, index: 3 },
    ],
  },
];
