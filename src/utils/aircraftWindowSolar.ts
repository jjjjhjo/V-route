import type { CountryCode, LanguageCode, PlaceItem, ProvinceItem } from '../types/kroute.ts';
import type { WeatherKind } from './openMeteoWeather.ts';

export interface WindowCityConfig {
  id: string;
  cc: CountryCode;
  tz: string;
  lat: number;
  lng: number;
  defaultPlaces: number;
  labelKo: string;
  labelEn: string;
  fullKo: string;
  fullEn: string;
}

export interface WindowCountryConfig {
  code: CountryCode;
  defaultCityId: string;
  cities: WindowCityConfig[];
}

export type SkyPhase = 'day' | 'sunset' | 'twilight' | 'dawn' | 'night';

export type SkyThemeBucket = 'day' | 'twilight' | 'night';

export interface SolarPositionResult {
  alt: number;
  ha: number;
  decl: number;
  latRad: number;
}

export interface SkyLayerWeights {
  day: number;
  sunset: number;
  ocean: number;
  night: number;
  sunOpacity: number;
  sunXPercent: number;
  sunYPercent: number;
  moonOpacity: number;
  moonXPercent: number;
  moonYPercent: number;
}

export const WINDOW_COUNTRIES: WindowCountryConfig[] = [
  {
    code: 'KR',
    defaultCityId: 'SEOUL',
    cities: [
      { id: 'SEOUL', cc: 'KR', tz: 'Asia/Seoul', lat: 37.5665, lng: 126.978, defaultPlaces: 38, labelKo: '서울', labelEn: 'Seoul', fullKo: '서울특별시', fullEn: 'Seoul' },
      { id: 'INCHEON', cc: 'KR', tz: 'Asia/Seoul', lat: 37.4563, lng: 126.7052, defaultPlaces: 11, labelKo: '인천', labelEn: 'Incheon', fullKo: '인천광역시', fullEn: 'Incheon' },
      { id: 'GYEONGGI', cc: 'KR', tz: 'Asia/Seoul', lat: 37.4138, lng: 127.5183, defaultPlaces: 25, labelKo: '경기', labelEn: 'Gyeonggi', fullKo: '경기도', fullEn: 'Gyeonggi-do' },
      { id: 'GANGWON', cc: 'KR', tz: 'Asia/Seoul', lat: 37.8228, lng: 128.1555, defaultPlaces: 35, labelKo: '강원', labelEn: 'Gangwon', fullKo: '강원특별자치도', fullEn: 'Gangwon-do' },
      { id: 'CHUNGNAM', cc: 'KR', tz: 'Asia/Seoul', lat: 36.5184, lng: 126.8, defaultPlaces: 24, labelKo: '충남', labelEn: 'Chungnam', fullKo: '충청남도', fullEn: 'Chungcheongnam-do' },
      { id: 'CHUNGBUK', cc: 'KR', tz: 'Asia/Seoul', lat: 36.8, lng: 127.7, defaultPlaces: 11, labelKo: '충북', labelEn: 'Chungbuk', fullKo: '충청북도', fullEn: 'Chungcheongbuk-do' },
      { id: 'DAEJEON', cc: 'KR', tz: 'Asia/Seoul', lat: 36.3504, lng: 127.3845, defaultPlaces: 6, labelKo: '대전', labelEn: 'Daejeon', fullKo: '대전광역시', fullEn: 'Daejeon' },
      { id: 'SEJONG', cc: 'KR', tz: 'Asia/Seoul', lat: 36.48, lng: 127.29, defaultPlaces: 6, labelKo: '세종', labelEn: 'Sejong', fullKo: '세종특별자치시', fullEn: 'Sejong' },
      { id: 'BUSAN', cc: 'KR', tz: 'Asia/Seoul', lat: 35.1796, lng: 129.0756, defaultPlaces: 17, labelKo: '부산', labelEn: 'Busan', fullKo: '부산광역시', fullEn: 'Busan' },
      { id: 'DAEGU', cc: 'KR', tz: 'Asia/Seoul', lat: 35.8714, lng: 128.6014, defaultPlaces: 11, labelKo: '대구', labelEn: 'Daegu', fullKo: '대구광역시', fullEn: 'Daegu' },
      { id: 'ULSAN', cc: 'KR', tz: 'Asia/Seoul', lat: 35.5384, lng: 129.3114, defaultPlaces: 7, labelKo: '울산', labelEn: 'Ulsan', fullKo: '울산광역시', fullEn: 'Ulsan' },
      { id: 'GYEONGBUK', cc: 'KR', tz: 'Asia/Seoul', lat: 36.4919, lng: 128.8889, defaultPlaces: 24, labelKo: '경북', labelEn: 'Gyeongbuk', fullKo: '경상북도', fullEn: 'Gyeongsangbuk-do' },
      { id: 'GYEONGNAM', cc: 'KR', tz: 'Asia/Seoul', lat: 35.4606, lng: 128.2132, defaultPlaces: 21, labelKo: '경남', labelEn: 'Gyeongnam', fullKo: '경상남도', fullEn: 'Gyeongsangnam-do' },
      { id: 'JEONBUK', cc: 'KR', tz: 'Asia/Seoul', lat: 35.7175, lng: 127.153, defaultPlaces: 16, labelKo: '전북', labelEn: 'Jeonbuk', fullKo: '전북특별자치도', fullEn: 'Jeonbuk-do' },
      { id: 'JEONNAM', cc: 'KR', tz: 'Asia/Seoul', lat: 34.8679, lng: 126.991, defaultPlaces: 19, labelKo: '전남', labelEn: 'Jeonnam', fullKo: '전라남도', fullEn: 'Jeollanam-do' },
      { id: 'GWANGJU', cc: 'KR', tz: 'Asia/Seoul', lat: 35.1595, lng: 126.8526, defaultPlaces: 5, labelKo: '광주', labelEn: 'Gwangju', fullKo: '광주광역시', fullEn: 'Gwangju' },
      { id: 'JEJU', cc: 'KR', tz: 'Asia/Seoul', lat: 33.4996, lng: 126.5312, defaultPlaces: 26, labelKo: '제주', labelEn: 'Jeju', fullKo: '제주특별자치도', fullEn: 'Jeju' },
    ],
  },
  {
    code: 'RU',
    defaultCityId: 'RU_MOSCOW',
    cities: [
      { id: 'RU_MOSCOW', cc: 'RU', tz: 'Europe/Moscow', lat: 55.7558, lng: 37.6173, defaultPlaces: 25, labelKo: '모스크바', labelEn: 'Moscow', fullKo: '모스크바', fullEn: 'Moscow' },
      { id: 'RU_SPB', cc: 'RU', tz: 'Europe/Moscow', lat: 59.9311, lng: 30.3609, defaultPlaces: 25, labelKo: '상트페테르부르크', labelEn: 'St. Petersburg', fullKo: '상트페테르부르크', fullEn: 'Saint Petersburg' },
      { id: 'RU_VLADIVOSTOK', cc: 'RU', tz: 'Asia/Vladivostok', lat: 43.1155, lng: 131.8855, defaultPlaces: 15, labelKo: '블라디보스토크', labelEn: 'Vladivostok', fullKo: '블라디보스토크', fullEn: 'Vladivostok' },
      { id: 'RU_IRKUTSK', cc: 'RU', tz: 'Asia/Irkutsk', lat: 52.2864, lng: 104.2807, defaultPlaces: 15, labelKo: '이르쿠츠크', labelEn: 'Irkutsk', fullKo: '이르쿠츠크 · 바이칼', fullEn: 'Irkutsk & Baikal' },
    ],
  },
  {
    code: 'JP',
    defaultCityId: 'JP_TOKYO',
    cities: [
      { id: 'JP_TOKYO', cc: 'JP', tz: 'Asia/Tokyo', lat: 35.6762, lng: 139.6503, defaultPlaces: 32, labelKo: '도쿄', labelEn: 'Tokyo', fullKo: '도쿄', fullEn: 'Tokyo' },
      { id: 'JP_OSAKA', cc: 'JP', tz: 'Asia/Tokyo', lat: 34.6937, lng: 135.5023, defaultPlaces: 20, labelKo: '오사카', labelEn: 'Osaka', fullKo: '오사카', fullEn: 'Osaka' },
      { id: 'JP_KYOTO', cc: 'JP', tz: 'Asia/Tokyo', lat: 35.0116, lng: 135.7681, defaultPlaces: 20, labelKo: '교토', labelEn: 'Kyoto', fullKo: '교토', fullEn: 'Kyoto' },
      { id: 'JP_FUKUOKA', cc: 'JP', tz: 'Asia/Tokyo', lat: 33.5904, lng: 130.4017, defaultPlaces: 20, labelKo: '후쿠오카', labelEn: 'Fukuoka', fullKo: '후쿠오카 · 규슈', fullEn: 'Fukuoka & Kyushu' },
      { id: 'JP_HOKKAIDO', cc: 'JP', tz: 'Asia/Tokyo', lat: 43.0618, lng: 141.3545, defaultPlaces: 20, labelKo: '삿포로', labelEn: 'Sapporo', fullKo: '홋카이도 · 삿포로', fullEn: 'Hokkaido & Sapporo' },
    ],
  },
  {
    code: 'SG',
    defaultCityId: 'SG_MARINA',
    cities: [
      { id: 'SG_MARINA', cc: 'SG', tz: 'Asia/Singapore', lat: 1.2834, lng: 103.8607, defaultPlaces: 22, labelKo: '마리나 베이', labelEn: 'Marina Bay', fullKo: '마리나 베이 · 시티홀 · 리버사이드', fullEn: 'Marina Bay · City Hall · Riverside' },
      { id: 'SG_CHINATOWN', cc: 'SG', tz: 'Asia/Singapore', lat: 1.2847, lng: 103.8438, defaultPlaces: 18, labelKo: '차이나타운', labelEn: 'Chinatown', fullKo: '차이나타운 · 티옹바루 · 탄종파가', fullEn: 'Chinatown · Tiong Bahru · Tanjong Pagar' },
      { id: 'SG_ORCHARD', cc: 'SG', tz: 'Asia/Singapore', lat: 1.3048, lng: 103.8318, defaultPlaces: 20, labelKo: '오차드', labelEn: 'Orchard', fullKo: '오차드 · 부기스 · 캄퐁글램 · 리틀인디아', fullEn: 'Orchard · Bugis · Kampong Glam' },
      { id: 'SG_SENTOSA', cc: 'SG', tz: 'Asia/Singapore', lat: 1.2494, lng: 103.8303, defaultPlaces: 14, labelKo: '센토사', labelEn: 'Sentosa', fullKo: '센토사 · 하버프런트 · 서던 리지스', fullEn: 'Sentosa · HarbourFront · Southern Ridges' },
      { id: 'SG_KAMPONG', cc: 'SG', tz: 'Asia/Singapore', lat: 1.3138, lng: 103.8159, defaultPlaces: 12, labelKo: '보타닉 가든', labelEn: 'Botanic Gardens', fullKo: '보타닉 가든 · 뎀프시 힐 · 홀랜드 빌리지', fullEn: 'Botanic Gardens · Dempsey Hill' },
      { id: 'SG_EASTCOAST', cc: 'SG', tz: 'Asia/Singapore', lat: 1.3, lng: 103.91, defaultPlaces: 14, labelKo: '동부 해안', labelEn: 'East Coast', fullKo: '동부 주치앗 · 카통 · 창이', fullEn: 'Joo Chiat · Katong · Changi' },
    ],
  },
  {
    code: 'HK',
    defaultCityId: 'HK_CENTRAL',
    cities: [
      { id: 'HK_CENTRAL', cc: 'HK', tz: 'Asia/Hong_Kong', lat: 22.2819, lng: 114.1589, defaultPlaces: 30, labelKo: '센트럴', labelEn: 'Central', fullKo: '센트럴 · 소호 · 셩완 · 애드미럴티', fullEn: 'Central · SoHo · Sheung Wan' },
      { id: 'HK_WANCHAI', cc: 'HK', tz: 'Asia/Hong_Kong', lat: 22.277, lng: 114.1722, defaultPlaces: 20, labelKo: '완차이', labelEn: 'Wan Chai', fullKo: '완차이 · 코즈웨이베이 · 해피밸리', fullEn: 'Wan Chai · Causeway Bay' },
      { id: 'HK_TST', cc: 'HK', tz: 'Asia/Hong_Kong', lat: 22.2988, lng: 114.1722, defaultPlaces: 26, labelKo: '침사추이', labelEn: 'Tsim Sha Tsui', fullKo: '침사추이 · 서구룡 · 조던', fullEn: 'Tsim Sha Tsui · West Kowloon' },
      { id: 'HK_MONGKOK', cc: 'HK', tz: 'Asia/Hong_Kong', lat: 22.3193, lng: 114.1694, defaultPlaces: 20, labelKo: '몽콕', labelEn: 'Mong Kok', fullKo: '몽콕 · 야우마테이 · 삼수이포', fullEn: 'Mong Kok · Yau Ma Tei' },
      { id: 'HK_SOUTH', cc: 'HK', tz: 'Asia/Hong_Kong', lat: 22.2473, lng: 114.1588, defaultPlaces: 12, labelKo: '홍콩섬 남부', labelEn: 'Southern HK', fullKo: '홍콩섬 동·남부 (쿼리베이 · 스탠리 · 라마섬)', fullEn: 'Stanley · Repulse Bay · Lamma Island' },
      { id: 'HK_LANTAU', cc: 'HK', tz: 'Asia/Hong_Kong', lat: 22.2611, lng: 113.946, defaultPlaces: 12, labelKo: '란타우', labelEn: 'Lantau', fullKo: '란타우섬 · 디즈니 · 신계', fullEn: 'Lantau Island · Disneyland' },
    ],
  },
  {
    code: 'MO',
    defaultCityId: 'MO_OLDTOWN',
    cities: [
      { id: 'MO_OLDTOWN', cc: 'MO', tz: 'Asia/Macau', lat: 22.1938, lng: 113.5439, defaultPlaces: 26, labelKo: '구시가지', labelEn: 'Historic Centre', fullKo: '구시가지 유산 (세나도 · 성바울 · 아마사원)', fullEn: 'Senado Square · Ruins of St. Paul' },
      { id: 'MO_HARBOUR', cc: 'MO', tz: 'Asia/Macau', lat: 22.1899, lng: 113.5489, defaultPlaces: 14, labelKo: '반도 신시가지', labelEn: 'Peninsula', fullKo: '마카오 반도 신시가지 · 타워 · 신항만', fullEn: 'Macau Tower · Outer Harbour' },
      { id: 'MO_TAIPA', cc: 'MO', tz: 'Asia/Macau', lat: 22.1568, lng: 113.558, defaultPlaces: 18, labelKo: '타이파', labelEn: 'Taipa', fullKo: '타이파 빌리지 (주택박물관 · 쿤하 거리)', fullEn: 'Taipa Village · Rua do Cunha' },
      { id: 'MO_COTAI', cc: 'MO', tz: 'Asia/Macau', lat: 22.1456, lng: 113.569, defaultPlaces: 22, labelKo: '코타이', labelEn: 'Cotai', fullKo: '코타이 스트립 · 콜로안 빌리지', fullEn: 'Cotai Strip · Coloane Village' },
    ],
  },
  {
    code: 'TW',
    defaultCityId: 'TW_TAIPEI',
    cities: [
      { id: 'TW_TAIPEI', cc: 'TW', tz: 'Asia/Taipei', lat: 25.033, lng: 121.5654, defaultPlaces: 20, labelKo: '타이베이', labelEn: 'Taipei', fullKo: '타이베이 시내 (신이 · 시먼딩 · 중정 · 스린)', fullEn: 'Xinyi · Ximending · Shilin' },
      { id: 'TW_NEWTAIPEI', cc: 'TW', tz: 'Asia/Taipei', lat: 25.0169, lng: 121.4628, defaultPlaces: 20, labelKo: '신베이', labelEn: 'New Taipei', fullKo: '신베이 · 지우펀 · 스펀 · 단수이', fullEn: 'Jiufen · Shifen · Tamsui' },
      { id: 'TW_TAICHUNG', cc: 'TW', tz: 'Asia/Taipei', lat: 24.1477, lng: 120.6736, defaultPlaces: 20, labelKo: '타이중', labelEn: 'Taichung', fullKo: '타이중 · 난터우 (일월담 · 칭징)', fullEn: 'Taichung · Sun Moon Lake' },
      { id: 'TW_TAINAN', cc: 'TW', tz: 'Asia/Taipei', lat: 22.9999, lng: 120.2269, defaultPlaces: 20, labelKo: '타이난', labelEn: 'Tainan', fullKo: '타이난 · 자이 · 아리산', fullEn: 'Tainan · Chiayi · Alishan' },
      { id: 'TW_KAOHSIUNG', cc: 'TW', tz: 'Asia/Taipei', lat: 22.6273, lng: 120.3014, defaultPlaces: 20, labelKo: '가오슝', labelEn: 'Kaohsiung', fullKo: '가오슝 · 컨딩 · 화롄 · 타이둥', fullEn: 'Kaohsiung · Kenting · Hualien' },
    ],
  },
  {
    code: 'TH',
    defaultCityId: 'TH_BANGKOK',
    cities: [
      { id: 'TH_BANGKOK', cc: 'TH', tz: 'Asia/Bangkok', lat: 13.7563, lng: 100.5018, defaultPlaces: 20, labelKo: '방콕', labelEn: 'Bangkok', fullKo: '방콕 시내 (왕궁 · 왓 아룬 · 시암)', fullEn: 'Grand Palace · Wat Arun · Siam' },
      { id: 'TH_CHIANGMAI', cc: 'TH', tz: 'Asia/Bangkok', lat: 18.7883, lng: 98.9853, defaultPlaces: 20, labelKo: '치앙마이', labelEn: 'Chiang Mai', fullKo: '치앙마이 · 치앙라이', fullEn: 'Chiang Mai · Chiang Rai' },
      { id: 'TH_PHUKET', cc: 'TH', tz: 'Asia/Bangkok', lat: 7.8804, lng: 98.3923, defaultPlaces: 20, labelKo: '푸껫', labelEn: 'Phuket', fullKo: '푸껫 · 팡아만 (올드타운 · 빠통 · 피피섬)', fullEn: 'Phuket Old Town · Phi Phi' },
      { id: 'TH_PATTAYA', cc: 'TH', tz: 'Asia/Bangkok', lat: 12.9236, lng: 100.8825, defaultPlaces: 20, labelKo: '파타야', labelEn: 'Pattaya', fullKo: '파타야 · 아유타야 · 촌부리', fullEn: 'Pattaya · Ayutthaya' },
      { id: 'TH_KRABI', cc: 'TH', tz: 'Asia/Bangkok', lat: 8.0863, lng: 98.9063, defaultPlaces: 20, labelKo: '끄라비', labelEn: 'Krabi', fullKo: '끄라비 · 꼬사무이 · 후아힌', fullEn: 'Krabi · Koh Samui · Hua Hin' },
    ],
  },
  {
    code: 'VN',
    defaultCityId: 'VN_DANANG',
    cities: [
      { id: 'VN_DANANG', cc: 'VN', tz: 'Asia/Ho_Chi_Minh', lat: 16.0544, lng: 108.2022, defaultPlaces: 20, labelKo: '다낭', labelEn: 'Da Nang', fullKo: '다낭 · 호이안 (바나힐 · 미케비치)', fullEn: 'Da Nang · Hoi An' },
      { id: 'VN_HANOI', cc: 'VN', tz: 'Asia/Ho_Chi_Minh', lat: 21.0278, lng: 105.8342, defaultPlaces: 20, labelKo: '하노이', labelEn: 'Hanoi', fullKo: '하노이 · 사파 (호안끼엠 · 판시판)', fullEn: 'Hanoi · Sapa' },
      { id: 'VN_HOCHIMINH', cc: 'VN', tz: 'Asia/Ho_Chi_Minh', lat: 10.8231, lng: 106.6297, defaultPlaces: 20, labelKo: '호치민', labelEn: 'Ho Chi Minh', fullKo: '호치민 · 무이네 (노트르담 · 통일궁)', fullEn: 'Ho Chi Minh · Mui Ne' },
      { id: 'VN_NHATRANG', cc: 'VN', tz: 'Asia/Ho_Chi_Minh', lat: 12.2388, lng: 109.1967, defaultPlaces: 20, labelKo: '나트랑', labelEn: 'Nha Trang', fullKo: '나트랑 · 달랏 (포나가르 · 빈원더스)', fullEn: 'Nha Trang · Da Lat' },
      { id: 'VN_PHUQUOC', cc: 'VN', tz: 'Asia/Ho_Chi_Minh', lat: 10.2899, lng: 103.984, defaultPlaces: 20, labelKo: '푸꾸옥', labelEn: 'Phu Quoc', fullKo: '푸꾸옥 · 하롱베이 · 닌빈', fullEn: 'Phu Quoc · Ha Long Bay · Ninh Binh' },
    ],
  },
  {
    code: 'PH',
    defaultCityId: 'PH_CEBU',
    cities: [
      { id: 'PH_CEBU', cc: 'PH', tz: 'Asia/Manila', lat: 10.3157, lng: 123.8854, defaultPlaces: 20, labelKo: '세부', labelEn: 'Cebu', fullKo: '세부 · 막탄 (시티 유적 · 오슬롭 · 가와산)', fullEn: 'Cebu · Mactan · Oslob' },
      { id: 'PH_BOHOL', cc: 'PH', tz: 'Asia/Manila', lat: 9.85, lng: 124.2, defaultPlaces: 20, labelKo: '보홀', labelEn: 'Bohol', fullKo: '보홀 · 팡라오 (초콜릿힐 · 안경원숭이)', fullEn: 'Bohol · Panglao' },
      { id: 'PH_MANILA', cc: 'PH', tz: 'Asia/Manila', lat: 14.5995, lng: 120.9842, defaultPlaces: 20, labelKo: '마닐라', labelEn: 'Manila', fullKo: '마닐라 · 따가이따이 (인트람로스 · BGC)', fullEn: 'Manila · Tagaytay · BGC' },
      { id: 'PH_BORACAY', cc: 'PH', tz: 'Asia/Manila', lat: 11.9674, lng: 121.9248, defaultPlaces: 20, labelKo: '보라카이', labelEn: 'Boracay', fullKo: '보라카이 (화이트비치 · 선셋)', fullEn: 'Boracay · White Beach' },
      { id: 'PH_PALAWAN', cc: 'PH', tz: 'Asia/Manila', lat: 11.2, lng: 119.4, defaultPlaces: 20, labelKo: '팔라완', labelEn: 'Palawan', fullKo: '팔라완 · 엘니도 · 코론', fullEn: 'Palawan · El Nido · Coron' },
    ],
  },
  {
    code: 'AU',
    defaultCityId: 'AU_SYDNEY',
    cities: [
      { id: 'AU_SYDNEY', cc: 'AU', tz: 'Australia/Sydney', lat: -33.8688, lng: 151.2093, defaultPlaces: 10, labelKo: '시드니', labelEn: 'Sydney', fullKo: '시드니 · 블루마운틴', fullEn: 'Sydney · Blue Mountains' },
      { id: 'AU_MELBOURNE', cc: 'AU', tz: 'Australia/Melbourne', lat: -37.8136, lng: 144.9631, defaultPlaces: 10, labelKo: '멜버른', labelEn: 'Melbourne', fullKo: '멜버른 · 그레이트 오션 로드', fullEn: 'Melbourne · Great Ocean Road' },
      { id: 'AU_BRISBANE', cc: 'AU', tz: 'Australia/Brisbane', lat: -27.4698, lng: 153.0251, defaultPlaces: 10, labelKo: '브리즈번', labelEn: 'Brisbane', fullKo: '브리즈번 · 모턴베이', fullEn: 'Brisbane · Moreton Bay' },
      { id: 'AU_GOLDCOAST', cc: 'AU', tz: 'Australia/Brisbane', lat: -28.0167, lng: 153.4, defaultPlaces: 10, labelKo: '골드코스트', labelEn: 'Gold Coast', fullKo: '골드코스트 · 서퍼스 파라다이스', fullEn: 'Gold Coast · Surfers Paradise' },
      { id: 'AU_PERTH', cc: 'AU', tz: 'Australia/Perth', lat: -31.9505, lng: 115.8605, defaultPlaces: 10, labelKo: '퍼스', labelEn: 'Perth', fullKo: '퍼스 · 프리맨틀 · 로트네스트', fullEn: 'Perth · Fremantle · Rottnest' },
    ],
  },
  {
    code: 'FR',
    defaultCityId: 'FR_PARIS',
    cities: [
      { id: 'FR_PARIS', cc: 'FR', tz: 'Europe/Paris', lat: 48.8566, lng: 2.3522, defaultPlaces: 10, labelKo: '파리', labelEn: 'Paris', fullKo: '파리 · 베르사유', fullEn: 'Paris · Versailles' },
      { id: 'FR_NICE', cc: 'FR', tz: 'Europe/Paris', lat: 43.7102, lng: 7.262, defaultPlaces: 10, labelKo: '니스', labelEn: 'Nice', fullKo: '니스 · 에즈 · 모나코', fullEn: 'Nice · Èze · Monaco' },
      { id: 'FR_LYON', cc: 'FR', tz: 'Europe/Paris', lat: 45.764, lng: 4.8357, defaultPlaces: 10, labelKo: '리옹', labelEn: 'Lyon', fullKo: '리옹 · 비유리옹', fullEn: 'Lyon · Vieux Lyon' },
      { id: 'FR_STRASBOURG', cc: 'FR', tz: 'Europe/Paris', lat: 48.5734, lng: 7.7521, defaultPlaces: 10, labelKo: '스트라스부르', labelEn: 'Strasbourg', fullKo: '스트라스부르 · 콜마르', fullEn: 'Strasbourg · Colmar' },
      { id: 'FR_NORMANDY', cc: 'FR', tz: 'Europe/Paris', lat: 48.6361, lng: -1.5115, defaultPlaces: 10, labelKo: '노르망디', labelEn: 'Normandy', fullKo: '몽생미셸 · 에트르타', fullEn: 'Mont-Saint-Michel · Étretat' },
    ],
  },
  {
    code: 'IT',
    defaultCityId: 'IT_ROME',
    cities: [
      { id: 'IT_ROME', cc: 'IT', tz: 'Europe/Rome', lat: 41.9028, lng: 12.4964, defaultPlaces: 10, labelKo: '로마', labelEn: 'Rome', fullKo: '로마 · 바티칸', fullEn: 'Rome · Vatican' },
      { id: 'IT_FLORENCE', cc: 'IT', tz: 'Europe/Rome', lat: 43.7696, lng: 11.2558, defaultPlaces: 10, labelKo: '피렌체', labelEn: 'Florence', fullKo: '피렌체 · 피사', fullEn: 'Florence · Pisa' },
      { id: 'IT_MILAN', cc: 'IT', tz: 'Europe/Rome', lat: 45.4642, lng: 9.19, defaultPlaces: 10, labelKo: '밀라노', labelEn: 'Milan', fullKo: '밀라노 · 코모', fullEn: 'Milan · Lake Como' },
      { id: 'IT_VENICE', cc: 'IT', tz: 'Europe/Rome', lat: 45.4408, lng: 12.3155, defaultPlaces: 10, labelKo: '베네치아', labelEn: 'Venice', fullKo: '베네치아 · 부라노', fullEn: 'Venice · Burano' },
      { id: 'IT_NAPLES', cc: 'IT', tz: 'Europe/Rome', lat: 40.8518, lng: 14.2681, defaultPlaces: 10, labelKo: '나폴리', labelEn: 'Naples', fullKo: '나폴리 · 소렌토 · 아말피', fullEn: 'Naples · Sorrento · Amalfi' },
    ],
  },
];

export const WINDOW_CITIES_BY_ID: Record<string, WindowCityConfig> = Object.fromEntries(
  WINDOW_COUNTRIES.flatMap((country) => country.cities.map((city) => [city.id, city]))
);

export const WINDOW_COUNTRIES_BY_CODE: Record<CountryCode, WindowCountryConfig> = Object.fromEntries(
  WINDOW_COUNTRIES.map((country) => [country.code, country])
) as Record<CountryCode, WindowCountryConfig>;

export const SEOUL_CITY = WINDOW_CITIES_BY_ID.SEOUL;

export function getWindowCityById(cityId: string | undefined): WindowCityConfig {
  if (cityId && WINDOW_CITIES_BY_ID[cityId]) {
    return WINDOW_CITIES_BY_ID[cityId];
  }
  return SEOUL_CITY;
}

export function getWindowCityForCountry(country: CountryCode): WindowCityConfig {
  const cfg = WINDOW_COUNTRIES_BY_CODE[country];
  if (cfg) {
    return WINDOW_CITIES_BY_ID[cfg.defaultCityId] ?? cfg.cities[0] ?? SEOUL_CITY;
  }
  return SEOUL_CITY;
}

export function clamp(x: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, x));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function quinticEase(p: number): number {
  const t = clamp(p, 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

const fmtCache = new Map<string, Intl.DateTimeFormat>();

export interface TimeParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

export function partsOfTimezone(tz: string, date: Date): TimeParts {
  let fmt = fmtCache.get(tz);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    fmtCache.set(tz, fmt);
  }
  const out: Record<string, number> = {};
  for (const part of fmt.formatToParts(date)) {
    if (part.type !== 'literal') {
      out[part.type] = Number(part.value);
    }
  }
  return {
    year: out.year || 2026,
    month: out.month || 1,
    day: out.day || 1,
    hour: (out.hour ?? 0) % 24,
    minute: out.minute ?? 0,
    second: out.second ?? 0,
  };
}

export function getTimezoneOffsetMinutes(tz: string, date: Date): number {
  const o = partsOfTimezone(tz, date);
  const asUTC = Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute, o.second);
  return Math.round((asUTC - (date.getTime() - date.getMilliseconds())) / 60000);
}

export function getLiveLocalMinutes(tz: string, date: Date): number {
  const o = partsOfTimezone(tz, date);
  return o.hour * 60 + o.minute + o.second / 60 + date.getMilliseconds() / 60000;
}

export function formatMinutesHHMM(minutes: number): string {
  const norm = ((Math.floor(minutes) % 1440) + 1440) % 1440;
  const h = Math.floor(norm / 60);
  const m = norm % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTimezoneHHMM(tz: string, date: Date): string {
  const o = partsOfTimezone(tz, date);
  return `${String(o.hour).padStart(2, '0')}:${String(o.minute).padStart(2, '0')}`;
}

export function formatUtcOffset(offsetMinutes: number): string {
  const sign = offsetMinutes < 0 ? '-' : '+';
  const abs = Math.abs(offsetMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`;
}

export function computeTimeTransition(fromMinutes: number, toMinutes: number): {
  deltaMinutes: number;
  durationMs: number;
} {
  let delta = ((toMinutes - fromMinutes + 720) % 1440 + 1440) % 1440 - 720;
  if (Math.abs(delta) < 0.5) delta = 0;
  const durationMs = delta === 0 ? 0 : clamp(2600 + (Math.abs(delta) / 60) * 360, 2800, 7800);
  return { deltaMinutes: delta, durationMs };
}

export function computeSolarPosition(
  date: Date,
  minutes: number,
  latDeg: number,
  lngDeg: number,
  tzOffsetMinutes: number
): SolarPositionResult {
  const latRad = (latDeg * Math.PI) / 180;
  const parts = {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  };
  const dayN = Math.floor(
    (Date.UTC(parts.year, parts.month - 1, parts.day) - Date.UTC(parts.year, 0, 0)) / 86400000
  );
  const hour = minutes / 60;
  const gamma = ((2 * Math.PI) / 365) * (dayN - 1 + (hour - 12) / 24);
  const eq =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);
  const tzHours = tzOffsetMinutes / 60;
  const tst = ((hour * 60 + eq + 4 * lngDeg - 60 * tzHours) % 1440 + 1440) % 1440;
  const ha = ((tst / 4 - 180) * Math.PI) / 180;
  const sinAlt = Math.sin(latRad) * Math.sin(decl) + Math.cos(latRad) * Math.cos(decl) * Math.cos(ha);
  const alt = (Math.asin(clamp(sinAlt, -1, 1)) * 180) / Math.PI;
  return { alt, ha, decl, latRad };
}

export function computeSkyLayerWeights(solar: SolarPositionResult, localMinutes: number): SkyLayerWeights {
  const alt = solar.alt;
  const hour = ((localMinutes / 60) % 24 + 24) % 24;

  // Crossfade photoreal layers seamlessly across solar altitude zones
  const day = smoothstep(-3, 8, alt);
  const sunset = smoothstep(-10, -1, alt) * (1 - smoothstep(4, 12, alt)) * 0.96;
  const ocean = smoothstep(-1, 5, alt) * (1 - smoothstep(8, 22, alt)) * 0.84;
  const night = 1 - smoothstep(-13, -5, alt);

  // Sun follows local solar arc above the photo cloud horizon (~44%), suppressing CSS orb while sky-ocean's own sun is visible
  const sunXPercent = clamp(50 + 36 * Math.sin(solar.ha), 14, 86);
  const sunYPercent = clamp(43 - 29 * smoothstep(0, 62, alt), 14, 44);
  const sunOpacity =
    smoothstep(2, 14, alt) *
    (1 - smoothstep(38, 60, alt)) *
    (1 - smoothstep(0.15, 0.45, ocean));

  // Moon rises and sets along a smooth nocturnal arc (visual nocturnal arc, not astronomical ephemeris)
  const moonT = ((hour - 18 + 24) % 24) / 12;
  const moonVisible =
    moonT <= 1 ? night * smoothstep(0, 0.12, moonT) * (1 - smoothstep(0.87, 1, moonT)) : 0;
  const mt = clamp(moonT, 0, 1);
  const moonXPercent = 13 + 74 * mt;
  const moonYPercent = 54 - 29 * Math.sin(Math.PI * mt);

  return {
    day,
    sunset,
    ocean,
    night,
    sunOpacity,
    sunXPercent,
    sunYPercent,
    moonOpacity: moonVisible * 0.95,
    moonXPercent,
    moonYPercent,
  };
}

export function classifySolarPhase(
  altDeg: number,
  hourAngleRad: number,
  localMinutes?: number
): SkyPhase {
  if (typeof localMinutes === 'number' && Number.isFinite(localMinutes)) {
    const h = (((localMinutes / 60) % 24) + 24) % 24;
    if (h >= 5 && h < 8) return 'dawn';
    if (h >= 8 && h < 17) return 'day';
    if (h >= 17 && h < 20) return 'sunset';
    return 'night';
  }
  if (altDeg >= 6) return 'day';
  if (altDeg >= -1) return hourAngleRad < 0 ? 'dawn' : 'sunset';
  if (altDeg >= -11) return 'twilight';
  return 'night';
}

export function getSkyThemeBucket(phase: SkyPhase): SkyThemeBucket {
  if (phase === 'day') return 'day';
  if (phase === 'night') return 'night';
  return 'twilight';
}

/**
 * Smoothly reconciles true astronomical solar elevation with the UI's local clock
 * phase windows (dawn 05–07, day 08–16, sunset 17–19, night 20–04) so twilight
 * hours like 18:10 always render warm sunset light without abrupt jumps.
 */
export function computeVisualSolarAltitude(solarAlt: number, localMinutes: number): number {
  const h = (((localMinutes / 60) % 24) + 24) % 24;
  // Smooth morning rise (4.5h -> 8.5h) & evening set (16.5h -> 20.5h) envelope:
  // night -> -14°, 06:30 / 18:30 peak twilight -> -1° (18:10 ≈ +2.2°), 08:30–16:30 -> +12°..real solarAlt
  const morningRise = smoothstep(4.5, 8.5, h);
  const eveningFall = 1 - smoothstep(16.5, 20.5, h);
  const dayEnvelope = morningRise * eveningFall;

  const guidedAlt = -14 + dayEnvelope * 26;
  const blendToReal = smoothstep(8.0, 9.5, h) * (1 - smoothstep(15.5, 17.0, h));
  const blended = guidedAlt * (1 - blendToReal) + Math.max(12, solarAlt) * blendToReal;
  return clamp(blended, -18, 80);
}

const SKY_BAR_KEYFRAMES: [number, string, string][] = [
  [0, '030713', '10172a'],
  [4.5, '101a36', '51466d'],
  [6, '6c8199', 'eab38d'],
  [8, '4b83ad', 'b8d9e9'],
  [12, '3476ab', '9ac9e5'],
  [16, '537c9e', 'e5c8a7'],
  [18, '4a3b66', 'ef9a6f'],
  [20, '121b38', '28304d'],
  [24, '030713', '10172a'],
];

function hexToRgb(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ];
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export function getSkyRibbonGradient(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  let i = 0;
  while (i < SKY_BAR_KEYFRAMES.length - 2 && h > SKY_BAR_KEYFRAMES[i + 1][0]) {
    i += 1;
  }
  const A = SKY_BAR_KEYFRAMES[i];
  const B = SKY_BAR_KEYFRAMES[i + 1];
  const t = (h - A[0]) / (B[0] - A[0]);
  const top = mixRgb(hexToRgb(A[1]), hexToRgb(B[1]), t);
  const bot = mixRgb(hexToRgb(A[2]), hexToRgb(B[2]), t);
  return `linear-gradient(rgb(${top[0] | 0}, ${top[1] | 0}, ${top[2] | 0}), rgb(${bot[0] | 0}, ${bot[1] | 0}, ${bot[2] | 0}))`;
}

export function formatCityLabel(city: WindowCityConfig, lang: LanguageCode, province?: ProvinceItem): string {
  if (province) {
    const raw = province.name[lang] || province.name.en;
    if (lang === 'ko') {
      return city.labelKo || raw;
    }
    return raw;
  }
  return lang === 'ko' ? city.labelKo : city.labelEn;
}

export function formatCityDetailLine(city: WindowCityConfig, lang: LanguageCode, province?: ProvinceItem): string {
  if (province && province.hubs.length > 0) {
    const provName = province.name[lang] || province.name.en;
    const hubsPreview = province.hubs
      .slice(0, 3)
      .map((h) => h.name[lang] || h.name.en)
      .join(' · ');
    return hubsPreview ? `${provName} (${hubsPreview})` : provName;
  }
  return lang === 'ko' ? city.fullKo : city.fullEn;
}

export function resolveCountrySkyTheme(country: CountryCode, now: Date = new Date()): SkyThemeBucket {
  const city = getWindowCityForCountry(country);
  const dispMin = getLiveLocalMinutes(city.tz, now);
  const off = getTimezoneOffsetMinutes(city.tz, now);
  const solar = computeSolarPosition(now, dispMin, city.lat, city.lng, off);
  const phase = classifySolarPhase(solar.alt, solar.ha, dispMin);
  return getSkyThemeBucket(phase);
}

const NIGHT_FRIENDLY_REGEX =
  /night|view|observatory|tower|bridge|skyline|bay|harbour|harbor|waterfront|river|canal|cruise|square|plaza|night market|dining|restaurant|bistro|야경|전망|타워|브릿지|스카이|야시장|하버|유람선|광장|다이닝|레스토랑/i;

const INDOOR_RAIN_FRIENDLY_REGEX =
  /cafe|coffee|bakery|tea|dessert|museum|gallery|art|aquarium|mall|market|hall|palace|cathedral|basilica|opera|library|exhibition|salon|dining|bistro|카페|커피|베이커리|디저트|미술관|박물관|갤러리|아쿠아리움|쇼핑|시장|실내|전시|궁|성당|오페라|도서관/i;

const SUNNY_OUTDOOR_REGEX =
  /park|garden|botanical|beach|island|coast|hill|lookout|promenade|lake|reserve|trail|공원|정원|해변|섬|해안|산책|호수|전망대/i;

export function isPlaceRecommendedForAtmosphere(
  place: PlaceItem,
  skyTheme: SkyThemeBucket,
  weatherKind: WeatherKind
): boolean {
  const haystack = `${place.category.ko} ${place.category.en} ${place.name.ko} ${place.name.en} ${place.highlight.ko} ${place.highlight.en}`;
  if (weatherKind === 'rain' || weatherKind === 'cloudy' || weatherKind === 'snow') {
    return INDOOR_RAIN_FRIENDLY_REGEX.test(haystack);
  }
  if (skyTheme === 'night' || skyTheme === 'twilight') {
    return NIGHT_FRIENDLY_REGEX.test(haystack);
  }
  return SUNNY_OUTDOOR_REGEX.test(haystack);
}

