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
  {
    provinceId: 'SG_MARINA',
    keywords: ['마리나베이', '가든스바이더베이', '머라이언', '클락키', 'marina bay', 'gardens by the bay', 'merlion', 'clarke quay', 'マリーナベイ', '滨海湾', 'маринабей'],
  },
  {
    provinceId: 'SG_ORCHARD',
    keywords: ['오차드', '부기스', '캄퐁글램', '하지레인', '리틀인디아', 'orchard', 'bugis', 'kampong glam', 'haji lane', 'little india', 'オーチャード', '乌节路'],
  },
  {
    provinceId: 'SG_SENTOSA',
    keywords: ['센토사', '유니버설스튜디오싱가포르', '실로소', 'sentosa', 'siloso', 'セントーサ', '圣淘沙', 'сентоза'],
  },
  {
    provinceId: 'SG_CHINATOWN',
    keywords: ['티옹바루', '차이나타운싱가포르', '막스웰', 'tiong bahru', 'maxwell', 'ann siang', '牛车水'],
  },
  {
    provinceId: 'SG_KAMPONG',
    keywords: ['보타닉가든', '뎀프시힐', 'botanic gardens', 'dempsey', '植物园'],
  },
  {
    provinceId: 'SG_EASTCOAST',
    keywords: ['주치앗', '카통', '창이', '쥬얼창이', 'joo chiat', 'katong', 'changi', 'jewel', '樟宜'],
  },
  {
    provinceId: 'HK_CENTRAL',
    keywords: [
      '센트럴', '소호', '셩완', '애드미럴티', '빅토리아피크', '피크트램', '타이퀀', '미드레벨', '할리우드로드',
      'central', 'soho', 'sheung wan', 'admiralty', 'victoria peak', 'peak tram', 'tai kwun', 'mid-levels',
      'セントラル', '中環', '中环', '上環', '上环', '太平山', 'сентрал',
    ],
  },
  {
    provinceId: 'HK_WANCHAI',
    keywords: [
      '완차이', '코즈웨이베이', '해피밸리', '타이항', '타임스퀘어', '빅토리아공원', '스타스트리트',
      'wan chai', 'causeway bay', 'happy valley', 'tai hang', 'star street', 'times square',
      '湾仔', '銅鑼灣', '铜锣湾', '跑馬地', 'ваньчай',
    ],
  },
  {
    provinceId: 'HK_TST',
    keywords: [
      '침사추이', '서구룡', '조던', '스타의거리', '시계탑', '하버시티', '구룡공원', '템플스트리트',
      'tsim sha tsui', 'west kowloon', 'jordan', 'avenue of stars', 'harbour city', 'k11 musea', 'temple street',
      '尖沙咀', '西九龍', '西九龙', '佐敦', 'цим ша цуй',
    ],
  },
  {
    provinceId: 'HK_MONGKOK',
    keywords: [
      '몽콕', '야우마테이', '삼수이포', '구룡동', '레이디스마켓', '템플스트리트 야시장', '몽콕 야시장', '황대선', '난리안',
      'mong kok', 'yau ma tei', 'sham shui po', 'ladies market', 'wong tai sin', 'nan lian',
      '旺角', '油麻地', '深水埗', '黄大仙', 'монгкок',
    ],
  },
  {
    provinceId: 'HK_SOUTH',
    keywords: [
      '스탠리', '리펄스베이', '쿼리베이', '익청빌딩', '오션파크', '애버딘', '라마섬', '섹오',
      'stanley', 'repulse bay', 'quarry bay', 'yick cheong', 'ocean park', 'aberdeen', 'lamma', 'shek o',
      '赤柱', '浅水湾', '鰂魚涌', '南丫島', 'стэнли',
    ],
  },
  {
    provinceId: 'HK_LANTAU',
    keywords: [
      '란타우', '옹핑', '디즈니랜드', '홍콩디즈니', '타이오', '청차우', '사이쿵', '사틴', '천단대불',
      'lantau', 'ngong ping', 'hong kong disneyland', 'tai o', 'cheung chau', 'sai kung', 'sha tin', 'tian tan',
      'ランタオ', '大嶼山', '大屿山', '昂坪', '西貢', 'лантау',
    ],
  },
  {
    provinceId: 'MO_OLDTOWN',
    keywords: [
      '세나도', '성바울', '아마사원', '몬테요새', '기아등대', '라자루', '만다린하우스', '구시가지',
      'senado', 'st paul', 'ruins of st', 'a-ma', 'monte fort', 'guia', 'lazarus', 'lilau',
      'セナド', '聖ポール', '议事亭', '大三巴', '妈阁庙', '东望洋', 'сенаду',
    ],
  },
  {
    provinceId: 'MO_HARBOUR',
    keywords: [
      '마카오타워', '피셔맨즈워프', '남만', '신항만', '리스보아', '그랜드리스보아', '사이반', '관음상',
      'macau tower', 'fisherman', 'nam van', 'grand lisboa', 'kun iam', 'macau science',
      'マカオタワー', '旅游塔', '渔人码头', '葡京', 'башня макао',
    ],
  },
  {
    provinceId: 'MO_TAIPA',
    keywords: [
      '타이파', '쿤하거리', '타이파주택', '카르멜', '브로드웨이', '올드타이파',
      'taipa', 'rua do cunha', 'taipa houses', 'carmo', 'broadway macau',
      'タイパ', '龍環葡韻', '官也街', '氹仔', 'тайпа',
    ],
  },
  {
    provinceId: 'MO_COTAI',
    keywords: [
      '코타이', '베네시안', '파리지앵', '런더너', '윈팰리스', '갤럭시', '스튜디오시티', '콜로안', '학사해변', '로드스토우',
      'cotai', 'venetian', 'parisian', 'londoner', 'wynn palace', 'galaxy', 'studio city', 'coloane', 'hac sa', 'lord stow',
      'コタイ', 'コロアン', '路氹', '威尼斯人', '路环', '黑沙', 'котай', 'колоан',
    ],
  },
  {
    provinceId: 'TW_TAIPEI',
    keywords: [
      '타이베이', '타이페이', '타이베이101', '시먼딩', '중정기념당', '용산사', '디화제', '다다오청', '국립고궁박물원', '스린', '라오허제', '딘타이펑', '융캉제', '상산',
      'taipei', 'taipei 101', 'ximending', 'chiang kai-shek', 'lungshan', 'dihua', 'dadaocheng', 'palace museum', 'shilin', 'raohe', 'din tai fung', 'yongkang', 'xiangshan',
      '台北', '西門町', '中正紀念堂', '龍山寺', '迪化街', '大稲埕', '士林夜市', '饒河街', '永康街', 'тайбэй', 'симэньдин',
    ],
  },
  {
    provinceId: 'TW_NEWTAIPEI',
    keywords: [
      '신베이', '지우펀', '스펀', '예류', '진과스', '단수이', '베이터우', '양명산', '지룽', '허핑다오', '정빈어항', '천등',
      'new taipei', 'jiufen', 'shifen', 'yehliu', 'jinguashi', 'tamsui', 'beitou', 'yangmingshan', 'keelung', 'heping island', 'zhengbin',
      '新北', '九份', '十分', '野柳', '金瓜石', '淡水', '北投', '陽明山', '基隆', 'цзюфэнь', 'шифэнь', 'даньшуй', 'бэйтоу',
    ],
  },
  {
    provinceId: 'TW_TAICHUNG',
    keywords: [
      '타이중', '난터우', '궁원안과', '일월담', '르웨탄', '칭징', '칭징농장', '가오메이', '가오메이습지', '펑자', '심계신촌', '춘수당', '무지개마을',
      'taichung', 'nantou', 'miyahara', 'sun moon lake', 'cingjing', 'gaomei', 'fengjia', 'shenji', 'chun shui tang', 'rainbow village',
      '台中', '南投', '宮原眼科', '日月潭', '清境', '高美湿地', '高美濕地', '逢甲', '審計新村', '春水堂', 'тайчжун', 'наньтоу', 'жиюэтань',
    ],
  },
  {
    provinceId: 'TW_TAINAN',
    keywords: [
      '타이난', '자이', '아리산', '안평', '안평고보', '선농제', '치메이', '츠칸러우', '쓰차오', '하야시', '펀치후', '단자이멘',
      'tainan', 'chiayi', 'alishan', 'anping', 'shennong', 'chimei', 'chihkan', 'sicao', 'hayashi', 'fenqihu', 'du hsiao yueh',
      '台南', '嘉義', '嘉义', '阿里山', '安平', '神農街', '奇美', '赤崁樓', '四草', '林百貨', '奮起湖', 'тайнань', 'цзяи', 'алишань',
    ],
  },
  {
    provinceId: 'TW_KAOHSIUNG',
    keywords: [
      '가오슝', '컨딩', '화롄', '타이루거', '타이둥', '보얼', '치진', '연지담', '용호탑', '불광산', '미려도', '류허', '루이펑', '어롼비', '칠성담', '동대문야시장',
      'kaohsiung', 'kenting', 'hualien', 'taroko', 'taitung', 'pier-2', 'cijin', 'lotus pond', 'fo guang shan', 'formosa boulevard', 'liuhe', 'ruifeng', 'eluanbi', 'qixingtan',
      '高雄', '墾丁', '垦丁', '花蓮', '花莲', '太魯閣', '太鲁阁', '台東', '駁二', '旗津', '蓮池潭', '佛光山', '美麗島', '六合夜市', '七星潭', 'гаосюн', 'кэньдин', 'хуалянь', 'тароко',
    ],
  },
  {
    provinceId: 'TH_BANGKOK',
    keywords: [
      '방콕', '왕궁', '왓아룬', '왓포', '아이콘시암', '짜뚜짝', '아시아티크', '룸피니', '카오산', '딸랏너이', '마하나콘', '야오와랏', '팁싸마이', '째오출라',
      'bangkok', 'grand palace', 'wat arun', 'wat pho', 'iconsiam', 'chatuchak', 'asiatique', 'lumphini', 'khao san', 'talat noi', 'mahanakhon', 'yaowarat',
      'バンコク', '王宮', 'ワットアルン', 'チャトゥチャック', '曼谷', '大皇宫', '郑王庙', '暹罗天地', 'бангкок', 'ват арун', 'чатучак',
    ],
  },
  {
    provinceId: 'TH_CHIANGMAI',
    keywords: [
      '치앙마이', '치앙라이', '도이수텝', '타패', '님만해민', '원님만', '반캉왓', '몬쨈', '백색사원', '청색사원', '도이인타논', '카오소이',
      'chiang mai', 'chiang rai', 'doi suthep', 'tha phae', 'nimman', 'baan kang wat', 'mon jam', 'white temple', 'blue temple', 'doi inthanon',
      'チェンマイ', 'チェンライ', 'ドイステープ', 'ニマンヘミン', '清迈', '清莱', '素贴寺', '宁曼路', '白庙', '蓝庙', 'чиангмай', 'чианграй', 'дои сутхеп',
    ],
  },
  {
    provinceId: 'TH_PHUKET',
    keywords: [
      '푸껫', '푸켓', '올드푸껫', '빠통', '카론', '카타', '프롬텝', '빅부다', '왓찰롱', '제임스본드섬', '팡아만', '마야베이', '피피섬', '사멧낭셰', '방라로드',
      'phuket', 'patong', 'karon', 'kata', 'promthep', 'wat chalong', 'phang nga', 'james bond island', 'maya bay', 'phi phi', 'samet nangshe', 'bangla',
      'プーケット', 'パトン', 'ピピ島', 'パンガー湾', '普吉岛', '芭东', '攀牙湾', '皮皮岛', 'пхукет', 'патонг', 'пхипхи', 'пхангнга',
    ],
  },
  {
    provinceId: 'TH_PATTAYA',
    keywords: [
      '파타야', '아유타야', '촌부리', '진리의성전', '농눅', '꼬란', '산호섬', '방파인', '왓마하탓', '왓차이왓타나람', '방센', '프라탐낙',
      'pattaya', 'ayutthaya', 'chonburi', 'sanctuary of truth', 'nong nooch', 'koh larn', 'bang pa-in', 'wat chaiwatthanaram', 'bang saen',
      'パタヤ', 'アユタヤ', 'ラン島', 'サンクチュアリ', '芭堤雅', '大城', '真理寺', '格兰岛', '挽巴茵', 'паттайя', 'аюттхая', 'ко лан',
    ],
  },
  {
    provinceId: 'TH_KRABI',
    keywords: [
      '끄라비', '크라비', '라일레이', '아오낭', '에메랄드풀', '호랑이동굴사원', '꼬사무이', '사무이', '차웽', '보풋', '앙통', '후아힌', '시카다마켓', '프라야나콘',
      'krabi', 'railay', 'ao nang', 'emerald pool', 'tiger cave', 'koh samui', 'samui', 'chaweng', 'bophut', 'ang thong', 'hua hin', 'cicada market', 'phraya nakhon',
      'クラビ', 'ライレイ', 'サムイ島', 'ホアヒン', '甲米', '莱利', '苏梅岛', '安通', '华欣', 'краби', 'рейли', 'самуи', 'хуахин',
    ],
  },
  {
    provinceId: 'VN_DANANG',
    keywords: [
      '다낭', '호이안', '바나힐', '골든브릿지', '미케비치', '오행산', '용다리', '선짜', '한시장', '올드타운', '바구니배', '안방비치', '콩카페',
      'da nang', 'danang', 'hoi an', 'ba na hills', 'golden bridge', 'my khe', 'marble mountains', 'dragon bridge', 'han market', 'linh ung', 'an bang',
      'ダナン', 'ホイアン', 'バーナーヒルズ', 'ミーケービーチ', '五行山', '岘港', '会安', '巴拿山', '美溪海滩', '佛手金桥', 'дананг', 'хойан', 'ба на хиллс', 'ми кхе',
    ],
  },
  {
    provinceId: 'VN_HANOI',
    keywords: [
      '하노이', '사파', '호안끼엠', '성요셉성당', '기찻길마을', '문묘', '호치민묘소', '탕롱황성', '동쑤언', '서호', '판시판', '깟깟마을', '에그커피',
      'hanoi', 'sapa', 'hoan kiem', 'train street', 'temple of literature', 'ho chi minh mausoleum', 'fansipan', 'cat cat', 'egg coffee',
      'ハノイ', 'サパ', 'ホアンキエム湖', 'ファンシーパン', '河内', '沙巴', '还剑湖', '火车街', '番西邦峰', 'ханой', 'сапа', 'хоанкьем', 'фаншипан',
    ],
  },
  {
    provinceId: 'VN_HOCHIMINH',
    keywords: [
      '호치민', '사이공', '무이네', '벤탄시장', '노트르담성당', '중앙우체국', '통일궁', '전쟁잔존물박물관', '부이비엔', '카페아파트', '랜드마크81', '비텍스코', '화이트샌드듄', '요정의샘',
      'ho chi minh', 'saigon', 'mui ne', 'ben thanh', 'independence palace', 'war remnants', 'bui vien', 'cafe apartment', 'landmark 81', 'sand dunes', 'fairy stream',
      'ホーチミン', 'サイゴン', 'ムイネー', 'ベンタイン市場', '胡志明市', '西贡', '美奈', '滨城市场', '红白沙丘', 'хошимин', 'сайгон', 'муйне', 'бен тхань',
    ],
  },
  {
    provinceId: 'VN_NHATRANG',
    keywords: [
      '나트랑', '냐짱', '달랏', '포나가르', '롱선사', '빈원더스', '혼총', '담시장', '크레이지하우스', '달랏기차역', '다딴라폭포', '랑비앙', '쑤언흐엉',
      'nha trang', 'nhatrang', 'da lat', 'dalat', 'po nagar', 'long son', 'vinwonders', 'hon chong', 'crazy house', 'datanla', 'langbiang',
      'ニャチャン', 'ダラット', 'ポーナガル', 'クレイジーハウス', '芽庄', '大叻', '占婆塔', '疯狂屋', '다딴라', 'нячанг', 'далат', 'по нагар',
    ],
  },
  {
    provinceId: 'VN_PHUQUOC',
    keywords: [
      '푸꾸옥', '하롱베이', '닌빈', '그랜드월드', '사파리', '혼똔섬', '사오비치', '선셋타운', '키스브릿지', '즈엉동', '승솟동굴', '티톱섬', '짱안', '항무아', '바이딘',
      'phu quoc', 'ha long', 'halong bay', 'ninh binh', 'grand world', 'hon thom', 'sao beach', 'sunset town', 'kiss bridge', 'sung sot', 'ti top', 'trang an', 'hang mua', 'bai dinh',
      'フーコック', 'ハロン湾', 'ニンビン', 'チャンアン', '富国岛', '下龙湾', '宁平', '长安', '舞洞', 'фукуок', 'халонг', 'ниньбинь', 'чанг ан',
    ],
  },
  {
    provinceId: 'PH_CEBU',
    keywords: [
      '세부', '막탄', '오슬롭', '가와산', '캐녀닝', '산페드로', '마젤란', '탑스힐', '부사이', '시라오', '라푸라푸', '모알보알', '페스카도르', '고래상어', '아얄라몰', 'sm몰',
      'cebu', 'mactan', 'oslob', 'kawasan', 'magellan', 'san pedro', 'tops lookout', 'sirao', 'moalboal', 'pescador', 'whale shark', 'lapu-lapu',
      'セブ', 'マクタン', 'オスロブ', 'カワサン', 'モアルボアル', '宿务', '麦克坦', '奥斯洛布', '嘉华山', '墨宝', 'себу', 'мактан', 'ослоб', 'кавасан',
    ],
  },
  {
    provinceId: 'PH_BOHOL',
    keywords: [
      '보홀', '팡라오', '초콜릿힐', '초콜렛힐', '타르시어', '안경원숭이', '로복강', '발리카삭', '버진아일랜드', '알로나비치', '알로나', '히낙다난', '바클레욘', '보홀비팜', '돌핀왓칭',
      'bohol', 'panglao', 'chocolate hills', 'tarsier', 'loboc', 'balicasag', 'virgin island', 'alona beach', 'hinagdanan', 'baclayon', 'bee farm',
      'ボホール', 'パングラオ', 'チョコレートヒルズ', 'メガネザル', '薄荷岛', '邦劳', '巧克力山', '眼镜猴', '罗博河', '巴里卡萨', 'бохол', 'панглао', 'шоколадные холмы',
    ],
  },
  {
    provinceId: 'PH_MANILA',
    keywords: [
      '마닐라', '따가이따이', '인트람로스', '산티아고요새', '산아구스틴', '리잘공원', '마닐라베이', 'bgc', '보니파시오', '마카티', '몰오브아시아', '딸화산', '따알화산', '피플스파크', '소피텔선셋',
      'manila', 'tagaytay', 'intramuros', 'fort santiago', 'san agustin', 'rizal park', 'manila bay', 'bgc', 'bonifacio', 'makati', 'mall of asia', 'taal', 'taal volcano',
      'マニラ', 'タガイタイ', 'イントラムロス', '马尼拉', '大雅台', '市中市', '圣地亚哥城堡', '黎刹公园', '塔尔火山', 'манила', 'тагайтай', 'интрамурос',
    ],
  },
  {
    provinceId: 'PH_BORACAY',
    keywords: [
      '보라카이', '화이트비치', '푸카비치', '푸카쉘', '블라복', '디몰', '디탤리파파', '윌리스락', '스테이션1', '스테이션2', '스테이션3', '선셋세일링', '패러세일링', '크리스탈코브', '루호산',
      'boracay', 'white beach', 'puka beach', 'bulabog', 'd mall', 'dmall', 'willys rock', 'station 1', 'station 2', 'station 3', 'sunset sailing', 'crystal cove', 'mount luho',
      'ボラカイ', 'ホワイトビーチ', 'プカシェル', '长滩岛', '白沙滩', '普卡海滩', '波罗客', 'боракай', 'белый пляж', 'пляж пука',
    ],
  },
  {
    provinceId: 'PH_PALAWAN',
    keywords: [
      '팔라완', '엘니도', '코론', '푸에르토프린세사', '지하강', '빅라군', '스몰라군', '시크릿라군', '낙판비치', '시미즈섬', '카양안호수', '트윈라군', '바라쿠다호수', '말카푸야', '라스카바냐스',
      'palawan', 'el nido', 'coron', 'puerto princesa', 'underground river', 'big lagoon', 'small lagoon', 'secret lagoon', 'nacpan beach', 'kayangan lake', 'twin lagoon', 'barracuda', 'malcapuya',
      'パラワン', 'エルニド', 'コロン', '地下河川', '巴拉望', '爱妮岛', '科隆', '地下河', '大泻湖', '凯央根湖', 'палаван', 'эль-нидо', 'корон', 'подземная река',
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

  const hasMacauHint =
    /마카오|macau|macao|マカオ|澳門|澳门|макао/.test(lower) ||
    REGION_KEYWORDS.filter((r) => r.provinceId.startsWith('MO_')).some((item) =>
      item.keywords.some((kw) => lower.includes(kw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()))
    );
  if (hasMacauHint) return 'MO';

  const hasHongKongHint =
    /홍콩|hong kong|hongkong|ホンコン|香港|гонконг/.test(lower) ||
    REGION_KEYWORDS.filter((r) => r.provinceId.startsWith('HK_')).some((item) =>
      item.keywords.some((kw) => lower.includes(kw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()))
    );
  if (hasHongKongHint) return 'HK';

  const hasSingaporeHint =
    /싱가포르|싱가폴|singapore|singapur|シンガポール|新加坡|сингапур/.test(lower) ||
    REGION_KEYWORDS.filter((r) => r.provinceId.startsWith('SG_')).some((item) =>
      item.keywords.some((kw) => lower.includes(kw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()))
    );
  if (hasSingaporeHint) return 'SG';

  const hasTaiwanHint =
    /대만|타이완|taiwan|taiwan|taiwán|台湾|臺灣|тайвань/.test(lower) ||
    REGION_KEYWORDS.filter((r) => r.provinceId.startsWith('TW_')).some((item) =>
      item.keywords.some((kw) => lower.includes(kw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()))
    );
  if (hasTaiwanHint) return 'TW';

  const hasThailandHint =
    /태국|타이|thailand|tailandia|タイ|泰国|таиланд/.test(lower) ||
    REGION_KEYWORDS.filter((r) => r.provinceId.startsWith('TH_')).some((item) =>
      item.keywords.some((kw) => lower.includes(kw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()))
    );
  if (hasThailandHint) return 'TH';

  const hasVietnamHint =
    /베트남|vietnam|ベトナム|越南|вьетнам/.test(lower) ||
    REGION_KEYWORDS.filter((r) => r.provinceId.startsWith('VN_')).some((item) =>
      item.keywords.some((kw) => lower.includes(kw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()))
    );
  if (hasVietnamHint) return 'VN';

  const hasPhilippinesHint =
    /필리핀|philippines|filipinas|フィリピン|菲律宾|филиппин/.test(lower) ||
    REGION_KEYWORDS.filter((r) => r.provinceId.startsWith('PH_')).some((item) =>
      item.keywords.some((kw) => lower.includes(kw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()))
    );
  if (hasPhilippinesHint) return 'PH';

  const hasAustraliaHint =
    /호주|오스트레일리아|시드니|멜버른|브리즈번|골드코스트|퍼스|australia|sydney|melbourne|brisbane|gold coast|perth|オーストラリア|シドニー|メルボルン|澳大利亚|悉尼|墨尔本|австрали|сидне|мельбурн/.test(
      lower
    );
  if (hasAustraliaHint) return 'AU';

  const hasFranceHint =
    /프랑스|파리|니스|리옹|스트라스부르|노르망디|몽생미셸|베르사유|france|paris|nice|lyon|strasbourg|normandy|mont-saint-michel|francia|フランス|パリ|ニース|法国|巴黎|尼斯|франци|париж|ницц/.test(
      lower
    );
  if (hasFranceHint) return 'FR';

  const hasItalyHint =
    /이탈리아|로마|바티칸|피렌체|밀라노|베네치아|베니스|나폴리|아말피|포지타노|italy|italia|rome|roma|florence|milan|venice|naples|amalfi|イタリア|ローマ|フィレンツェ|ヴェネツィア|意大利|罗马|佛罗伦萨|威尼斯|итали|рим|флоренц|венеци/.test(
      lower
    );
  if (hasItalyHint) return 'IT';

  const hasJapanHint =
    /일본|japan|japon|日本|япони/.test(lower) ||
    REGION_KEYWORDS.filter((r) => r.provinceId.startsWith('JP_')).some((item) =>
      item.keywords.some((kw) => lower.includes(kw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()))
    );
  if (hasJapanHint) return 'JP';

  const hasKoreaHint =
    /한국|대한민국|korea|corea|韓国|韩国|корея/.test(lower) ||
    REGION_KEYWORDS.filter(
      (r) =>
        !r.provinceId.startsWith('RU_') &&
        !r.provinceId.startsWith('JP_') &&
        !r.provinceId.startsWith('SG_') &&
        !r.provinceId.startsWith('HK_') &&
        !r.provinceId.startsWith('MO_') &&
        !r.provinceId.startsWith('TW_') &&
        !r.provinceId.startsWith('TH_') &&
        !r.provinceId.startsWith('VN_') &&
        !r.provinceId.startsWith('PH_') &&
        !r.provinceId.startsWith('AU_') &&
        !r.provinceId.startsWith('FR_') &&
        !r.provinceId.startsWith('IT_')
    ).some((item) =>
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

  const matchedProvinces = REGION_KEYWORDS.filter((item) => {
    const belongsToActive =
      activeCountry === 'KR'
        ? !item.provinceId.startsWith('RU_') &&
          !item.provinceId.startsWith('JP_') &&
          !item.provinceId.startsWith('SG_') &&
          !item.provinceId.startsWith('HK_') &&
          !item.provinceId.startsWith('MO_') &&
          !item.provinceId.startsWith('TW_') &&
          !item.provinceId.startsWith('TH_') &&
          !item.provinceId.startsWith('VN_') &&
          !item.provinceId.startsWith('PH_') &&
          !item.provinceId.startsWith('AU_') &&
          !item.provinceId.startsWith('FR_') &&
          !item.provinceId.startsWith('IT_')
        : item.provinceId.startsWith(`${activeCountry}_`);
    return (
      belongsToActive &&
      item.keywords.some((kw) => lower.includes(kw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()))
    );
  }).map((item) => item.provinceId);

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
      : activeCountry === 'SG'
      ? safeDays <= 2
        ? ['SG_MARINA']
        : ['SG_MARINA', 'SG_ORCHARD', 'SG_SENTOSA'].slice(0, Math.min(3, safeDays))
      : activeCountry === 'HK'
      ? safeDays <= 2
        ? ['HK_CENTRAL', 'HK_TST']
        : ['HK_CENTRAL', 'HK_TST', 'HK_LANTAU'].slice(0, Math.min(3, safeDays))
      : activeCountry === 'MO'
      ? safeDays <= 2
        ? ['MO_OLDTOWN', 'MO_TAIPA']
        : ['MO_OLDTOWN', 'MO_TAIPA', 'MO_COTAI'].slice(0, Math.min(3, safeDays))
      : activeCountry === 'TW'
      ? safeDays <= 2
        ? ['TW_TAIPEI', 'TW_NEWTAIPEI']
        : ['TW_TAIPEI', 'TW_NEWTAIPEI', 'TW_TAICHUNG', 'TW_KAOHSIUNG'].slice(0, Math.min(4, safeDays))
      : activeCountry === 'TH'
      ? safeDays <= 2
        ? ['TH_BANGKOK']
        : ['TH_BANGKOK', 'TH_CHIANGMAI', 'TH_PHUKET', 'TH_PATTAYA'].slice(0, Math.min(4, safeDays))
      : activeCountry === 'VN'
      ? safeDays <= 2
        ? ['VN_DANANG']
        : ['VN_DANANG', 'VN_HANOI', 'VN_HOCHIMINH', 'VN_PHUQUOC'].slice(0, Math.min(4, safeDays))
      : activeCountry === 'PH'
      ? safeDays <= 2
        ? ['PH_CEBU']
        : ['PH_CEBU', 'PH_BOHOL', 'PH_BORACAY', 'PH_PALAWAN'].slice(0, Math.min(4, safeDays))
      : activeCountry === 'AU'
      ? safeDays <= 2
        ? ['AU_SYDNEY']
        : ['AU_SYDNEY', 'AU_MELBOURNE', 'AU_GOLDCOAST', 'AU_PERTH'].slice(0, Math.min(4, safeDays))
      : activeCountry === 'FR'
      ? safeDays <= 2
        ? ['FR_PARIS']
        : ['FR_PARIS', 'FR_NICE', 'FR_LYON', 'FR_NORMANDY'].slice(0, Math.min(4, safeDays))
      : activeCountry === 'IT'
      ? safeDays <= 2
        ? ['IT_ROME']
        : ['IT_ROME', 'IT_FLORENCE', 'IT_VENICE', 'IT_NAPLES'].slice(0, Math.min(4, safeDays))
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
        : activeCountry === 'SG'
        ? p.provinceCode.startsWith('SG_')
        : activeCountry === 'HK'
        ? p.provinceCode.startsWith('HK_')
        : activeCountry === 'MO'
        ? p.provinceCode.startsWith('MO_')
        : activeCountry === 'TW'
        ? p.provinceCode.startsWith('TW_')
        : activeCountry === 'TH'
        ? p.provinceCode.startsWith('TH_')
        : activeCountry === 'VN'
        ? p.provinceCode.startsWith('VN_')
        : activeCountry === 'PH'
        ? p.provinceCode.startsWith('PH_')
        : activeCountry === 'AU'
        ? p.provinceCode.startsWith('AU_')
        : activeCountry === 'FR'
        ? p.provinceCode.startsWith('FR_')
        : activeCountry === 'IT'
        ? p.provinceCode.startsWith('IT_')
        : !p.provinceCode.startsWith('RU_') &&
          !p.provinceCode.startsWith('JP_') &&
          !p.provinceCode.startsWith('SG_') &&
          !p.provinceCode.startsWith('HK_') &&
          !p.provinceCode.startsWith('MO_') &&
          !p.provinceCode.startsWith('TW_') &&
          !p.provinceCode.startsWith('TH_') &&
          !p.provinceCode.startsWith('VN_') &&
          !p.provinceCode.startsWith('PH_') &&
          !p.provinceCode.startsWith('AU_') &&
          !p.provinceCode.startsWith('FR_') &&
          !p.provinceCode.startsWith('IT_')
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
    SG_MARINA: { ko: '마리나 베이', en: 'Marina Bay', ja: 'マリーナベイ', es: 'Marina Bay', zh: '滨海湾', ru: 'Марина-Бей' },
    SG_ORCHARD: { ko: '오차드·부기스', en: 'Orchard & Bugis', ja: 'オーチャード・ブギス', es: 'Orchard y Bugis', zh: '乌节路·武吉士', ru: 'Орчард и Бугис' },
    SG_SENTOSA: { ko: '센토사', en: 'Sentosa', ja: 'セントーサ', es: 'Sentosa', zh: '圣淘沙', ru: 'Сентоза' },
    HK_CENTRAL: { ko: '센트럴·소호', en: 'Central & Soho', ja: 'セントラル・ソーホー', es: 'Central y Soho', zh: '中环·苏豪', ru: 'Централ и Сохо' },
    HK_WANCHAI: { ko: '완차이·코즈웨이베이', en: 'Wan Chai & Causeway Bay', ja: '湾仔・銅鑼湾', es: 'Wan Chai y Causeway Bay', zh: '湾仔·铜锣湾', ru: 'Ваньчай и Козуэй-Бей' },
    HK_TST: { ko: '침사추이·서구룡', en: 'Tsim Sha Tsui & West Kowloon', ja: '尖沙咀・西九龍', es: 'Tsim Sha Tsui y West Kowloon', zh: '尖沙咀·西九龙', ru: 'Цим-Ша-Цуй' },
    HK_MONGKOK: { ko: '몽콕·삼수이포', en: 'Mong Kok & Sham Shui Po', ja: '旺角・深水埗', es: 'Mong Kok y Sham Shui Po', zh: '旺角·深水埗', ru: 'Монг-Кок' },
    HK_SOUTH: { ko: '스탠리·라마섬', en: 'Stanley & Lamma', ja: 'スタンレー・南丫島', es: 'Stanley y Lamma', zh: '赤柱·南丫岛', ru: 'Стэнли и Ламма' },
    HK_LANTAU: { ko: '란타우·디즈니', en: 'Lantau & Disney', ja: 'ランタオ・ディズニー', es: 'Lantau y Disney', zh: '大屿山·迪士尼', ru: 'Лантау и Дисней' },
    MO_OLDTOWN: { ko: '마카오 구시가지', en: 'Historic Centre', ja: '歴史市街地区', es: 'Centro Histórico', zh: '历史城区', ru: 'Исторический центр' },
    MO_HARBOUR: { ko: '마카오 타워·남만', en: 'Macau Tower & Waterfront', ja: 'マカオタワー・南湾', es: 'Torre de Macao', zh: '旅游塔·南湾', ru: 'Башня Макао' },
    MO_TAIPA: { ko: '타이파 빌리지', en: 'Taipa Village', ja: 'タイパ・ビレッジ', es: 'Villa de Taipa', zh: '氹仔旧城区', ru: 'Деревня Тайпа' },
    MO_COTAI: { ko: '코타이·콜로안', en: 'Cotai & Coloane', ja: 'コタイ・コロアン', es: 'Cotai y Coloane', zh: '路氹·路环', ru: 'Котай и Колоан' },
    TW_TAIPEI: { ko: '타이베이 시내', en: 'Taipei City', ja: '台北市内', es: 'Taipéi', zh: '台北市区', ru: 'Тайбэй' },
    TW_NEWTAIPEI: { ko: '신베이·지우펀·단수이', en: 'New Taipei & Coast', ja: '新北・九份・淡水', es: 'Nuevo Taipéi', zh: '新北·九份·淡水', ru: 'Синьбэй и Цзюфэнь' },
    TW_TAICHUNG: { ko: '타이중·일월담', en: 'Taichung & Nantou', ja: '台中・日月潭', es: 'Taichung y Nantou', zh: '台中·日月潭', ru: 'Тайчжун и Наньтоу' },
    TW_TAINAN: { ko: '타이난·자이·아리산', en: 'Tainan & Alishan', ja: '台南・阿里山', es: 'Tainan y Alishan', zh: '台南·阿里山', ru: 'Тайнань и Алишань' },
    TW_KAOHSIUNG: { ko: '가오슝·컨딩·화롄', en: 'Kaohsiung, Kenting & Hualien', ja: '高雄・墾丁・花蓮', es: 'Kaohsiung y Este', zh: '高雄·垦丁·花莲', ru: 'Гаосюн и Восток' },
    TH_BANGKOK: { ko: '방콕 시내', en: 'Bangkok', ja: 'バンコク', es: 'Bangkok', zh: '曼谷市区', ru: 'Бангкок' },
    TH_CHIANGMAI: { ko: '치앙마이·치앙라이', en: 'Chiang Mai & Chiang Rai', ja: 'チェンマイ・チェンライ', es: 'Chiang Mai y Chiang Rai', zh: '清迈·清莱', ru: 'Чиангмай и Чианграй' },
    TH_PHUKET: { ko: '푸껫·팡아만', en: 'Phuket & Phang Nga', ja: 'プーケット・パンガー湾', es: 'Phuket y Phang Nga', zh: '普吉岛·攀牙湾', ru: 'Пхукет и Пханг-Нга' },
    TH_PATTAYA: { ko: '파타야·아유타야·촌부리', en: 'Pattaya & Ayutthaya', ja: 'パタヤ・アユタヤ', es: 'Pattaya y Ayutthaya', zh: '芭堤雅·大城', ru: 'Паттайя и Аюттхая' },
    TH_KRABI: { ko: '끄라비·꼬사무이·후아힌', en: 'Krabi, Koh Samui & Hua Hin', ja: 'クラビ・サムイ・ホアヒン', es: 'Krabi, Samui y Hua Hin', zh: '甲米·苏梅岛·华欣', ru: 'Краби, Самуи и Хуахин' },
    VN_DANANG: { ko: '다낭·호이안', en: 'Da Nang & Hoi An', ja: 'ダナン・ホイアン', es: 'Da Nang y Hoi An', zh: '岘港·会安', ru: 'Дананг и Хойан' },
    VN_HANOI: { ko: '하노이·사파', en: 'Hanoi & Sapa', ja: 'ハノイ・サパ', es: 'Hanói y Sapa', zh: '河内·沙巴', ru: 'Ханой и Сапа' },
    VN_HOCHIMINH: { ko: '호치민·무이네', en: 'Ho Chi Minh City & Mui Ne', ja: 'ホーチミン・ムイネー', es: 'Ho Chi Minh y Mui Ne', zh: '胡志明市·美奈', ru: 'Хошимин и Муйне' },
    VN_NHATRANG: { ko: '나트랑·달랏', en: 'Nha Trang & Da Lat', ja: 'ニャチャン・ダラット', es: 'Nha Trang y Da Lat', zh: '芽庄·大叻', ru: 'Нячанг и Далат' },
    VN_PHUQUOC: { ko: '푸꾸옥·하롱베이·닌빈', en: 'Phu Quoc, Ha Long Bay & Ninh Binh', ja: 'フーコック・ハロン湾・ニンビン', es: 'Phu Quoc, Ha Long y Ninh Binh', zh: '富国岛·下龙湾·宁平', ru: 'Фукуок, Халонг и Ниньбинь' },
    PH_CEBU: { ko: '세부·막탄', en: 'Cebu & Mactan', ja: 'セブ・マクタン', es: 'Cebú y Mactán', zh: '宿务·麦克坦', ru: 'Себу и Мактан' },
    PH_BOHOL: { ko: '보홀·팡라오', en: 'Bohol & Panglao', ja: 'ボホール・パングラオ', es: 'Bohol y Panglao', zh: '薄荷岛·邦劳', ru: 'Бохол и Панглао' },
    PH_MANILA: { ko: '마닐라·따가이따이', en: 'Manila & Tagaytay', ja: 'マニラ・タガイタイ', es: 'Manila y Tagaytay', zh: '马尼拉·大雅台', ru: 'Манила и Тагайтай' },
    PH_BORACAY: { ko: '보라카이', en: 'Boracay', ja: 'ボラカイ', es: 'Borácay', zh: '长滩岛', ru: 'Боракай' },
    PH_PALAWAN: { ko: '팔라완·엘니도·코론', en: 'Palawan, El Nido & Coron', ja: 'パラワン・エルニド・コロン', es: 'Palawan, El Nido y Corón', zh: '巴拉望·爱妮岛·科隆', ru: 'Палаван, Эль-Нидо и Корон' },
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
