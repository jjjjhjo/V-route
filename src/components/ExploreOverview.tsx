import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, LoaderCircle, MapPin } from 'lucide-react';
import { COPY } from '../data/copy';
import { getProvinceLabel } from '../data/masterData';
import { polygonToPath } from '../utils/geoProjector';
import { getOverviewProvincePins, type OverviewProvincePin } from '../utils/mapGeometry';
import { RussiaVectorMap } from './RussiaVectorMap';
import type { CountryCode, LanguageCode, ProvinceItem } from '../types/kroute';

type ProvinceGeoModule = typeof import('../data/provinceGeo');
type JapanGeoModule = typeof import('../data/japanGeo');
type SingaporeGeoModule = typeof import('../data/singaporeGeo');
type HongKongGeoModule = typeof import('../data/hongKongGeo');
type MacauGeoModule = typeof import('../data/macauGeo');
type TaiwanGeoModule = typeof import('../data/taiwanGeo');
type ThailandGeoModule = typeof import('../data/thailandGeo');
type VietnamGeoModule = typeof import('../data/vietnamGeo');
type PhilippinesGeoModule = typeof import('../data/philippinesGeo');

interface ExploreOverviewProps {
  lang: LanguageCode;
  country?: CountryCode;
  provinces: ProvinceItem[];
  selectedCityId: string;
  citySelectionLocked?: boolean;
  onSelectProvince: (cityId: string) => void;
}

const SEA_LABELS: Record<
  LanguageCode,
  { east: string; west: string; south: string; dokdo: string; pacific: string }
> = {
  ko: { east: '동해', west: '서해', south: '남해', dokdo: '울릉·독도', pacific: '태평양' },
  en: {
    east: 'East Sea',
    west: 'West Sea',
    south: 'South Sea',
    dokdo: 'Ulleung · Dokdo',
    pacific: 'Pacific Ocean',
  },
  ja: {
    east: '東海',
    west: '黄海',
    south: '南海',
    dokdo: '鬱陵・独島（トクト）',
    pacific: '太平洋',
  },
  es: {
    east: 'Mar del Este',
    west: 'Mar del Oeste',
    south: 'Mar del Sur',
    dokdo: 'Ulleung · Dokdo',
    pacific: 'Océano Pacífico',
  },
  zh: { east: '东海', west: '黄海', south: '南海', dokdo: '郁陵 · 独岛', pacific: '太平洋' },
  ru: {
    east: 'Восточное море',
    west: 'Жёлтое море',
    south: 'Южное море',
    dokdo: 'Уллын · Токто',
    pacific: 'Тихий океан',
  },
};

const SHORT_PIN_NAME: Record<string, Partial<Record<LanguageCode, string>>> = {
  SEOUL: { ko: '서울', en: 'Seoul', ja: 'ソウル', es: 'Seúl', zh: '首尔', ru: 'Сеул' },
  BUSAN: { ko: '부산', en: 'Busan', ja: '釜山', es: 'Busan', zh: '釜山', ru: 'Пусан' },
  DAEGU: { ko: '대구', en: 'Daegu', ja: '大邱', es: 'Daegu', zh: '大邱', ru: 'Тэгу' },
  INCHEON: { ko: '인천', en: 'Incheon', ja: '仁川', es: 'Incheon', zh: '仁川', ru: 'Инчхон' },
  GWANGJU: { ko: '광주', en: 'Gwangju', ja: '光州', es: 'Gwangju', zh: '光州', ru: 'Кванджу' },
  DAEJEON: { ko: '대전', en: 'Daejeon', ja: '大田', es: 'Daejeon', zh: '大田', ru: 'Тэджон' },
  ULSAN: { ko: '울산', en: 'Ulsan', ja: '蔚山', es: 'Ulsan', zh: '蔚山', ru: 'Ульсан' },
  SEJONG: { ko: '세종', en: 'Sejong', ja: '世宗', es: 'Sejong', zh: '世宗', ru: 'Седжон' },
  GYEONGGI: { ko: '경기', en: 'Gyeonggi', ja: '京畿', es: 'Gyeonggi', zh: '京畿', ru: 'Кёнги' },
  GANGWON: { ko: '강원', en: 'Gangwon', ja: '江原', es: 'Gangwon', zh: '江原', ru: 'Канвон' },
  CHUNGBUK: { ko: '충북', en: 'Chungbuk', ja: '忠北', es: 'Chungbuk', zh: '忠北', ru: 'Чхунбук' },
  CHUNGNAM: { ko: '충남', en: 'Chungnam', ja: '忠南', es: 'Chungnam', zh: '忠南', ru: 'Чхуннам' },
  JEONBUK: { ko: '전북', en: 'Jeonbuk', ja: '全北', es: 'Jeonbuk', zh: '全北', ru: 'Чонбук' },
  JEONNAM: { ko: '전남', en: 'Jeonnam', ja: '全南', es: 'Jeonnam', zh: '全南', ru: 'Чоннам' },
  GYEONGBUK: { ko: '경북', en: 'Gyeongbuk', ja: '慶北', es: 'Gyeongbuk', zh: '庆北', ru: 'Кёнбук' },
  GYEONGNAM: { ko: '경남', en: 'Gyeongnam', ja: '慶南', es: 'Gyeongnam', zh: '庆南', ru: 'Кённам' },
  JEJU: { ko: '제주', en: 'Jeju', ja: '済州', es: 'Jeju', zh: '济州', ru: 'Чеджу' },
  JP_TOKYO: { ko: '도쿄', en: 'Tokyo', ja: '東京', es: 'Tokio', zh: '东京', ru: 'Токио' },
  JP_OSAKA: { ko: '오사카', en: 'Osaka', ja: '大阪', es: 'Osaka', zh: '大阪', ru: 'Осака' },
  JP_KYOTO: { ko: '교토', en: 'Kyoto', ja: '京都', es: 'Kioto', zh: '京都', ru: 'Киото' },
  JP_FUKUOKA: { ko: '후쿠오카', en: 'Fukuoka', ja: '福岡', es: 'Fukuoka', zh: '福冈', ru: 'Фукуока' },
  JP_HOKKAIDO: { ko: '홋카이도', en: 'Hokkaido', ja: '北海道', es: 'Hokkaido', zh: '北海道', ru: 'Хоккайдо' },
  SG_MARINA: { ko: '마리나베이', en: 'Marina Bay', ja: 'マリーナベイ', es: 'Marina Bay', zh: '滨海湾', ru: 'Марина-Бей' },
  SG_ORCHARD: { ko: '오차드·부기스', en: 'Orchard & Bugis', ja: 'オーチャード・ブギス', es: 'Orchard y Bugis', zh: '乌节路·武吉士', ru: 'Орчард и Бугис' },
  SG_SENTOSA: { ko: '센토사', en: 'Sentosa', ja: 'セントーサ', es: 'Sentosa', zh: '圣淘沙', ru: 'Сентоза' },
  SG_CHINATOWN: { ko: '차이나타운', en: 'Chinatown', ja: 'チャイナタウン', es: 'Chinatown', zh: '牛车水', ru: 'Чайнатаун' },
  SG_KAMPONG: { ko: '가든·뎀프시', en: 'Gardens & Dempsey', ja: '植物園・デンプシー', es: 'Jardines y Dempsey', zh: '植物园·登普西', ru: 'Сады и Демпси' },
  SG_EASTCOAST: { ko: '동부·창이', en: 'East & Changi', ja: '東部・チャンギ', es: 'Este y Changi', zh: '东部·樟宜', ru: 'Восток и Чанги' },
  HK_CENTRAL: { ko: '센트럴·소호', en: 'Central & Soho', ja: '中環・SOHO', es: 'Central y Soho', zh: '中环·苏豪', ru: 'Централ и Сохо' },
  HK_WANCHAI: { ko: '완차이·코즈웨이', en: 'Wan Chai & Causeway', ja: '湾仔・銅鑼湾', es: 'Wan Chai', zh: '湾仔·铜锣湾', ru: 'Ванчай и Козуэй' },
  HK_TST: { ko: '침사추이', en: 'Tsim Sha Tsui', ja: '尖沙咀', es: 'Tsim Sha Tsui', zh: '尖沙咀', ru: 'Чимсачёй' },
  HK_MONGKOK: { ko: '몽콕·야우마테이', en: 'Mong Kok & Yau Ma Tei', ja: '旺角・油麻地', es: 'Mong Kok', zh: '旺角·油麻地', ru: 'Монгкок' },
  HK_SOUTH: { ko: '홍콩섬 남부', en: 'Southern HK Island', ja: '香港島南部', es: 'Sur de HK', zh: '港岛南区', ru: 'Юг Гонконга' },
  HK_LANTAU: { ko: '란타우섬', en: 'Lantau Island', ja: 'ランタウ島', es: 'Isla Lantau', zh: '大屿山', ru: 'Лантау' },
  MO_OLDTOWN: { ko: '구시가지', en: 'Historic Centre', ja: '旧市街', es: 'Centro Histórico', zh: '历史城区', ru: 'Старый город' },
  MO_HARBOUR: { ko: '아마사원·피셔맨', en: 'A-Ma & Harbour', ja: '媽閣廟・ハーバー', es: 'A-Ma y Puerto', zh: '妈阁·海港', ru: 'А-Ма и Гавань' },
  MO_TAIPA: { ko: '타이파 빌리지', en: 'Taipa Village', ja: 'タイパ・ビレッジ', es: 'Taipa Village', zh: '氹仔旧城', ru: 'Тайпа' },
  MO_COTAI: { ko: '코타이·콜로안', en: 'Cotai & Coloane', ja: 'コタイ・コロアン', es: 'Cotai y Coloane', zh: '路氹·路环', ru: 'Котай и Колоан' },
  TW_TAIPEI: { ko: '타이베이', en: 'Taipei', ja: '台北', es: 'Taipéi', zh: '台北', ru: 'Тайбэй' },
  TW_NEWTAIPEI: { ko: '신베이·북부', en: 'New Taipei', ja: '新北・九份', es: 'Nuevo Taipéi', zh: '新北·九份', ru: 'Синьбэй' },
  TW_TAICHUNG: { ko: '타이중·일월담', en: 'Taichung', ja: '台中・日月潭', es: 'Taichung', zh: '台中·日月潭', ru: 'Тайчжун' },
  TW_TAINAN: { ko: '타이난·아리산', en: 'Tainan & Alishan', ja: '台南・阿里山', es: 'Tainan y Alishan', zh: '台南·阿里山', ru: 'Тайнань и Алишань' },
  TW_KAOHSIUNG: { ko: '가오슝·화롄', en: 'Kaohsiung & Hualien', ja: '高雄・花蓮', es: 'Kaohsiung y Hualien', zh: '高雄·花莲', ru: 'Гаосюн и Хуалянь' },
  TH_BANGKOK: { ko: '방콕', en: 'Bangkok', ja: 'バンコク', es: 'Bangkok', zh: '曼谷', ru: 'Бангкок' },
  TH_CHIANGMAI: { ko: '치앙마이', en: 'Chiang Mai', ja: 'チェンマイ', es: 'Chiang Mai', zh: '清迈', ru: 'Чиангмай' },
  TH_PHUKET: { ko: '푸켓·팡아', en: 'Phuket', ja: 'プーケット', es: 'Phuket', zh: '普吉岛', ru: 'Пхукет' },
  TH_PATTAYA: { ko: '파타야·아유타야', en: 'Pattaya', ja: 'パタヤ', es: 'Pattaya', zh: '芭堤雅', ru: 'Паттайя' },
  TH_KRABI: { ko: '끄라비·사무이', en: 'Krabi & Samui', ja: 'クラビ・サムイ', es: 'Krabi y Samui', zh: '甲米·苏梅', ru: 'Краби и Самуи' },
  VN_DANANG: { ko: '다낭·호이안', en: 'Da Nang', ja: 'ダナン', es: 'Da Nang', zh: '岘港·会安', ru: 'Дананг' },
  VN_HANOI: { ko: '하노이·사파', en: 'Hanoi', ja: 'ハノイ', es: 'Hanói', zh: '河内·沙巴', ru: 'Ханой' },
  VN_HOCHIMINH: { ko: '호치민·무이네', en: 'Ho Chi Minh', ja: 'ホーチミン', es: 'Ho Chi Minh', zh: '胡志明·美奈', ru: 'Хошимин' },
  VN_NHATRANG: { ko: '나트랑·달랏', en: 'Nha Trang', ja: 'ニャチャン', es: 'Nha Trang', zh: '芽庄·大叻', ru: 'Нячанг' },
  VN_PHUQUOC: { ko: '푸꾸옥·하롱', en: 'Phu Quoc', ja: 'フーコック', es: 'Phu Quoc', zh: '富国岛·下龙', ru: 'Фукуок' },
  PH_CEBU: { ko: '세부·막탄', en: 'Cebu', ja: 'セブ', es: 'Cebú', zh: '宿务', ru: 'Себу' },
  PH_BOHOL: { ko: '보홀·팡라오', en: 'Bohol', ja: 'ボホール', es: 'Bohol', zh: '薄荷岛', ru: 'Бохол' },
  PH_MANILA: { ko: '마닐라·따가이타이', en: 'Manila', ja: 'マニラ', es: 'Manila', zh: '马尼拉', ru: 'Манила' },
  PH_BORACAY: { ko: '보라카이', en: 'Boracay', ja: 'ボラカイ', es: 'Borácay', zh: '长滩岛', ru: 'Боракай' },
  PH_PALAWAN: { ko: '팔라완·엘니도', en: 'Palawan', ja: 'パラワン', es: 'Palawan', zh: '巴拉望', ru: 'Палаван' },
  AU_SYDNEY: { ko: '시드니', en: 'Sydney', ja: 'シドニー', es: 'Sídney', zh: '悉尼', ru: 'Сидней' },
  AU_MELBOURNE: { ko: '멜버른', en: 'Melbourne', ja: 'メルボルン', es: 'Melbourne', zh: '墨尔本', ru: 'Мельбурн' },
  AU_BRISBANE: { ko: '브리즈번', en: 'Brisbane', ja: 'ブリスベン', es: 'Brisbane', zh: '布里斯班', ru: 'Брисбен' },
  AU_GOLDCOAST: { ko: '골드코스트', en: 'Gold Coast', ja: 'ゴールドコースト', es: 'Gold Coast', zh: '黄金海岸', ru: 'Голд-Кост' },
  AU_PERTH: { ko: '퍼스', en: 'Perth', ja: 'パース', es: 'Perth', zh: '珀斯', ru: 'Перт' },
  FR_PARIS: { ko: '파리', en: 'Paris', ja: 'パリ', es: 'París', zh: '巴黎', ru: 'Париж' },
  FR_NICE: { ko: '니스·코트다쥐르', en: 'Nice', ja: 'ニース', es: 'Niza', zh: '尼斯', ru: 'Ницца' },
  FR_LYON: { ko: '리옹', en: 'Lyon', ja: 'リヨン', es: 'Lyon', zh: '里昂', ru: 'Лион' },
  FR_STRASBOURG: { ko: '스트라스부르', en: 'Strasbourg', ja: 'ストラスブール', es: 'Estrasburgo', zh: '斯特拉斯堡', ru: 'Страсбург' },
  FR_NORMANDY: { ko: '노르망디', en: 'Normandy', ja: 'ノルマンディー', es: 'Normandía', zh: '诺曼底', ru: 'Нормандия' },
  IT_ROME: { ko: '로마', en: 'Rome', ja: 'ローマ', es: 'Roma', zh: '罗马', ru: 'Рим' },
  IT_FLORENCE: { ko: '피렌체', en: 'Florence', ja: 'フィレンツェ', es: 'Florencia', zh: '佛罗伦萨', ru: 'Флоренция' },
  IT_MILAN: { ko: '밀라노', en: 'Milan', ja: 'ミラノ', es: 'Milán', zh: '米兰', ru: 'Милан' },
  IT_VENICE: { ko: '베네치아', en: 'Venice', ja: 'ヴェネツィア', es: 'Venecia', zh: '威尼斯', ru: 'Венеция' },
  IT_NAPLES: { ko: '나폴리·아말피', en: 'Naples', ja: 'ナポリ', es: 'Nápoles', zh: '那不勒斯', ru: 'Неаполь' },
};

function getShortPinLabel(province: ProvinceItem, lang: LanguageCode): string {
  const override = SHORT_PIN_NAME[province.id]?.[lang];
  if (override) return override;
  const full = getProvinceLabel(province, lang);
  return full.replace(/-do$/i, '');
}

interface SeaCaption {
  x: number;
  y: number;
  text: string;
}

interface VectorMapConfig {
  svgId: string;
  testId?: string;
  viewBox: { width: number; height: number };
  ariaLabel: string;
  landPaths: { id: string; d: string }[];
  railPaths?: string[];
  seaCaptions: SeaCaption[];
  dokdoCaption?: { x: number; y: number; text: string };
  pins: OverviewProvincePin[];
}

export function ExploreOverview({
  lang,
  country,
  provinces,
  selectedCityId,
  citySelectionLocked = false,
  onSelectProvince,
}: ExploreOverviewProps) {
  const activeCountry: CountryCode =
    country || (provinces[0]?.countryCode as CountryCode | undefined) || 'KR';
  const isRussia = activeCountry === 'RU';
  const isJapan = activeCountry === 'JP';
  const isSingapore = activeCountry === 'SG';
  const isHongKong = activeCountry === 'HK';
  const isMacau = activeCountry === 'MO';
  const isTaiwan = activeCountry === 'TW';
  const isThailand = activeCountry === 'TH';
  const isVietnam = activeCountry === 'VN';
  const isPhilippines = activeCountry === 'PH';
  const isAustralia = activeCountry === 'AU';
  const isFrance = activeCountry === 'FR';
  const isItaly = activeCountry === 'IT';

  const [hoveredCityId, setHoveredCityId] = useState<string | null>(null);
  const [mobileListOpen, setMobileListOpen] = useState(false);

  const [koreaGeo, setKoreaGeo] = useState<ProvinceGeoModule | null>(null);
  const [japanGeo, setJapanGeo] = useState<JapanGeoModule | null>(null);
  const [singaporeGeo, setSingaporeGeo] = useState<SingaporeGeoModule | null>(null);
  const [hongKongGeo, setHongKongGeo] = useState<HongKongGeoModule | null>(null);
  const [macauGeo, setMacauGeo] = useState<MacauGeoModule | null>(null);
  const [taiwanGeo, setTaiwanGeo] = useState<TaiwanGeoModule | null>(null);
  const [thailandGeo, setThailandGeo] = useState<ThailandGeoModule | null>(null);
  const [vietnamGeo, setVietnamGeo] = useState<VietnamGeoModule | null>(null);
  const [philippinesGeo, setPhilippinesGeo] = useState<PhilippinesGeoModule | null>(null);

  const gridSectionRef = useRef<HTMLDivElement | null>(null);
  const prevMobileOpenRef = useRef(false);

  useEffect(() => {
    let active = true;
    if (activeCountry === 'KR' && !koreaGeo) {
      void import('../data/provinceGeo').then((mod) => {
        if (active) setKoreaGeo(mod);
      });
    } else if (isJapan && !japanGeo) {
      void import('../data/japanGeo').then((mod) => {
        if (active) setJapanGeo(mod);
      });
    } else if (isSingapore && !singaporeGeo) {
      void import('../data/singaporeGeo').then((mod) => {
        if (active) setSingaporeGeo(mod);
      });
    } else if (isHongKong && !hongKongGeo) {
      void import('../data/hongKongGeo').then((mod) => {
        if (active) setHongKongGeo(mod);
      });
    } else if (isMacau && !macauGeo) {
      void import('../data/macauGeo').then((mod) => {
        if (active) setMacauGeo(mod);
      });
    } else if (isTaiwan && !taiwanGeo) {
      void import('../data/taiwanGeo').then((mod) => {
        if (active) setTaiwanGeo(mod);
      });
    } else if (isThailand && !thailandGeo) {
      void import('../data/thailandGeo').then((mod) => {
        if (active) setThailandGeo(mod);
      });
    } else if (isVietnam && !vietnamGeo) {
      void import('../data/vietnamGeo').then((mod) => {
        if (active) setVietnamGeo(mod);
      });
    } else if (isPhilippines && !philippinesGeo) {
      void import('../data/philippinesGeo').then((mod) => {
        if (active) setPhilippinesGeo(mod);
      });
    }
    return () => {
      active = false;
    };
  }, [
    activeCountry,
    isJapan,
    isSingapore,
    isHongKong,
    isMacau,
    isTaiwan,
    isThailand,
    isVietnam,
    isPhilippines,
    koreaGeo,
    japanGeo,
    singaporeGeo,
    hongKongGeo,
    macauGeo,
    taiwanGeo,
    thailandGeo,
    vietnamGeo,
    philippinesGeo,
  ]);

  useEffect(() => {
    if (mobileListOpen && !prevMobileOpenRef.current) {
      const timer = window.setTimeout(() => {
        const target = gridSectionRef.current;
        if (!target) return;
        const scrollParent = target.closest('.tab-slide-panel') as HTMLElement | null;
        if (scrollParent) {
          const targetRect = target.getBoundingClientRect();
          const parentRect = scrollParent.getBoundingClientRect();
          const desiredTop = scrollParent.scrollTop + (targetRect.top - parentRect.top) - 18;
          scrollParent.scrollTo({
            top: Math.max(0, desiredTop),
            behavior: 'smooth',
          });
        } else {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 140);
      prevMobileOpenRef.current = true;
      return () => window.clearTimeout(timer);
    }
    prevMobileOpenRef.current = mobileListOpen;
    return undefined;
  }, [mobileListOpen]);

  const copy = COPY[lang];
  const sea = SEA_LABELS[lang];

  const titleText = isRussia
    ? copy.overviewTitleRussia
    : isJapan
      ? copy.overviewTitleJapan
      : isSingapore
        ? copy.overviewTitleSingapore
        : isHongKong
          ? copy.overviewTitleHongKong
          : isMacau
            ? copy.overviewTitleMacau
            : isTaiwan
              ? copy.overviewTitleTaiwan
              : isThailand
                ? copy.overviewTitleThailand
                : isVietnam
                  ? copy.overviewTitleVietnam
                  : isPhilippines
                    ? copy.overviewTitlePhilippines
                    : isAustralia
                      ? copy.overviewTitleAustralia
                      : isFrance
                        ? copy.overviewTitleFrance
                        : isItaly
                          ? copy.overviewTitleItaly
                          : copy.overviewTitle;

  const subtitleText = isRussia
    ? copy.overviewSubRussia
    : isJapan
      ? copy.overviewSubJapan
      : isSingapore
        ? copy.overviewSubSingapore
        : isHongKong
          ? copy.overviewSubHongKong
          : isMacau
            ? copy.overviewSubMacau
            : isTaiwan
              ? copy.overviewSubTaiwan
              : isThailand
                ? copy.overviewSubThailand
                : isVietnam
                  ? copy.overviewSubVietnam
                  : isPhilippines
                    ? copy.overviewSubPhilippines
                    : isAustralia
                      ? copy.overviewSubAustralia
                      : isFrance
                        ? copy.overviewSubFrance
                        : isItaly
                          ? copy.overviewSubItaly
                          : copy.overviewSub;

  const vectorConfig = useMemo<VectorMapConfig | null>(() => {
    if (isRussia) return null;

    if (isJapan) {
      if (!japanGeo) return null;
      return {
        svgId: 'japan-overview-svg',
        testId: 'japan-overview-svg',
        viewBox: japanGeo.JAPAN_OVERVIEW_VIEWBOX,
        ariaLabel: copy.overviewTitleJapan,
        landPaths: japanGeo.JAPAN_MAINLAND_POLYS.map((island) => ({
          id: island.id,
          d: polygonToPath(
            island.points,
            japanGeo.JAPAN_OVERVIEW_BOUNDS,
            japanGeo.JAPAN_OVERVIEW_VIEWBOX.width,
            japanGeo.JAPAN_OVERVIEW_VIEWBOX.height,
            22
          ),
        })),
        seaCaptions: [
          { x: 86, y: 165, text: sea.east },
          { x: 252, y: 335, text: sea.pacific },
        ],
        pins: getOverviewProvincePins(
          provinces,
          japanGeo.JAPAN_OVERVIEW_BOUNDS,
          japanGeo.JAPAN_OVERVIEW_VIEWBOX
        ),
      };
    }

    if (isSingapore) {
      if (!singaporeGeo) return null;
      return {
        svgId: 'singapore-overview-svg',
        testId: 'singapore-overview-svg',
        viewBox: singaporeGeo.SINGAPORE_OVERVIEW_VIEWBOX,
        ariaLabel: copy.overviewTitleSingapore,
        landPaths: singaporeGeo.SINGAPORE_ISLAND_POLYS.map((island) => ({
          id: island.id,
          d: polygonToPath(
            island.points,
            singaporeGeo.SINGAPORE_OVERVIEW_BOUNDS,
            singaporeGeo.SINGAPORE_OVERVIEW_VIEWBOX.width,
            singaporeGeo.SINGAPORE_OVERVIEW_VIEWBOX.height,
            28,
            true,
            0.92
          ),
        })),
        seaCaptions: [{ x: 34, y: 355, text: 'STRAIT OF SINGAPORE' }],
        pins: getOverviewProvincePins(
          provinces,
          singaporeGeo.SINGAPORE_OVERVIEW_BOUNDS,
          singaporeGeo.SINGAPORE_OVERVIEW_VIEWBOX
        ),
      };
    }

    if (isHongKong) {
      if (!hongKongGeo) return null;
      return {
        svgId: 'hongkong-overview-svg',
        testId: 'hongkong-overview-svg',
        viewBox: hongKongGeo.HONG_KONG_OVERVIEW_VIEWBOX,
        ariaLabel: copy.overviewTitleHongKong,
        landPaths: hongKongGeo.HONG_KONG_LAND_POLYS.map((island) => ({
          id: island.id,
          d: polygonToPath(
            island.points,
            hongKongGeo.HONG_KONG_OVERVIEW_BOUNDS,
            hongKongGeo.HONG_KONG_OVERVIEW_VIEWBOX.width,
            hongKongGeo.HONG_KONG_OVERVIEW_VIEWBOX.height,
            28,
            true,
            0.92
          ),
        })),
        seaCaptions: [{ x: 228, y: 362, text: 'SOUTH CHINA SEA' }],
        pins: getOverviewProvincePins(
          provinces,
          hongKongGeo.HONG_KONG_OVERVIEW_BOUNDS,
          hongKongGeo.HONG_KONG_OVERVIEW_VIEWBOX
        ),
      };
    }

    if (isMacau) {
      if (!macauGeo) return null;
      return {
        svgId: 'macau-overview-svg',
        testId: 'macau-overview-svg',
        viewBox: macauGeo.MACAU_OVERVIEW_VIEWBOX,
        ariaLabel: copy.overviewTitleMacau,
        landPaths: macauGeo.MACAU_LAND_POLYS.map((island) => ({
          id: island.id,
          d: polygonToPath(
            island.points,
            macauGeo.MACAU_OVERVIEW_BOUNDS,
            macauGeo.MACAU_OVERVIEW_VIEWBOX.width,
            macauGeo.MACAU_OVERVIEW_VIEWBOX.height,
            28,
            true,
            0.92
          ),
        })),
        seaCaptions: [{ x: 26, y: 362, text: 'PEARL RIVER ESTUARY' }],
        pins: getOverviewProvincePins(
          provinces,
          macauGeo.MACAU_OVERVIEW_BOUNDS,
          macauGeo.MACAU_OVERVIEW_VIEWBOX
        ),
      };
    }

    if (isTaiwan) {
      if (!taiwanGeo) return null;
      return {
        svgId: 'taiwan-overview-svg',
        testId: 'taiwan-overview-svg',
        viewBox: taiwanGeo.TAIWAN_OVERVIEW_VIEWBOX,
        ariaLabel: copy.overviewTitleTaiwan,
        landPaths: taiwanGeo.TAIWAN_LAND_POLYS.map((island) => ({
          id: island.id,
          d: polygonToPath(
            island.points,
            taiwanGeo.TAIWAN_OVERVIEW_BOUNDS,
            taiwanGeo.TAIWAN_OVERVIEW_VIEWBOX.width,
            taiwanGeo.TAIWAN_OVERVIEW_VIEWBOX.height,
            26,
            true,
            0.92
          ),
        })),
        seaCaptions: [
          { x: 24, y: 138, text: 'TAIWAN STRAIT' },
          { x: 252, y: 292, text: sea.pacific },
        ],
        pins: getOverviewProvincePins(
          provinces,
          taiwanGeo.TAIWAN_OVERVIEW_BOUNDS,
          taiwanGeo.TAIWAN_OVERVIEW_VIEWBOX
        ),
      };
    }

    if (isThailand) {
      if (!thailandGeo) return null;
      return {
        svgId: 'thailand-overview-svg',
        testId: 'thailand-overview-svg',
        viewBox: thailandGeo.THAILAND_OVERVIEW_VIEWBOX,
        ariaLabel: copy.overviewTitleThailand,
        landPaths: thailandGeo.THAILAND_LAND_POLYS.map((island) => ({
          id: island.id,
          d: polygonToPath(
            island.points,
            thailandGeo.THAILAND_OVERVIEW_BOUNDS,
            thailandGeo.THAILAND_OVERVIEW_VIEWBOX.width,
            thailandGeo.THAILAND_OVERVIEW_VIEWBOX.height,
            24,
            true,
            0.92
          ),
        })),
        seaCaptions: [
          { x: 18, y: 316, text: 'ANDAMAN SEA' },
          { x: 208, y: 294, text: 'GULF OF THAILAND' },
        ],
        pins: getOverviewProvincePins(
          provinces,
          thailandGeo.THAILAND_OVERVIEW_BOUNDS,
          thailandGeo.THAILAND_OVERVIEW_VIEWBOX
        ),
      };
    }

    if (isVietnam) {
      if (!vietnamGeo) return null;
      return {
        svgId: 'vietnam-overview-svg',
        testId: 'vietnam-overview-svg',
        viewBox: vietnamGeo.VIETNAM_OVERVIEW_VIEWBOX,
        ariaLabel: copy.overviewTitleVietnam,
        landPaths: vietnamGeo.VIETNAM_LAND_POLYS.map((island) => ({
          id: island.id,
          d: polygonToPath(
            island.points,
            vietnamGeo.VIETNAM_OVERVIEW_BOUNDS,
            vietnamGeo.VIETNAM_OVERVIEW_VIEWBOX.width,
            vietnamGeo.VIETNAM_OVERVIEW_VIEWBOX.height,
            24,
            true,
            0.92
          ),
        })),
        seaCaptions: [
          { x: 208, y: 96, text: 'GULF OF TONKIN' },
          { x: 234, y: 256, text: 'EAST SEA' },
        ],
        pins: getOverviewProvincePins(
          provinces,
          vietnamGeo.VIETNAM_OVERVIEW_BOUNDS,
          vietnamGeo.VIETNAM_OVERVIEW_VIEWBOX
        ),
      };
    }

    if (isPhilippines) {
      if (!philippinesGeo) return null;
      return {
        svgId: 'philippines-overview-svg',
        testId: 'philippines-overview-svg',
        viewBox: philippinesGeo.PHILIPPINES_OVERVIEW_VIEWBOX,
        ariaLabel: copy.overviewTitlePhilippines,
        landPaths: philippinesGeo.PHILIPPINES_LAND_POLYS.map((island) => ({
          id: island.id,
          d: polygonToPath(
            island.points,
            philippinesGeo.PHILIPPINES_OVERVIEW_BOUNDS,
            philippinesGeo.PHILIPPINES_OVERVIEW_VIEWBOX.width,
            philippinesGeo.PHILIPPINES_OVERVIEW_VIEWBOX.height,
            24,
            true,
            0.92
          ),
        })),
        seaCaptions: [
          { x: 24, y: 170, text: 'WEST PHILIPPINE SEA' },
          { x: 52, y: 318, text: 'SULU SEA' },
        ],
        pins: getOverviewProvincePins(
          provinces,
          philippinesGeo.PHILIPPINES_OVERVIEW_BOUNDS,
          philippinesGeo.PHILIPPINES_OVERVIEW_VIEWBOX
        ),
      };
    }

    if (isAustralia) {
      const bounds = { minLon: 112.5, maxLon: 154.5, minLat: -44.2, maxLat: -10.5 };
      const viewBox = { width: 340, height: 340 };
      const poly: [number, number][] = [
        [-12.4, 130.8], [-11.5, 136.8], [-14.8, 136.0], [-17.5, 140.8], [-10.7, 142.5],
        [-16.9, 145.8], [-23.8, 151.3], [-27.5, 153.5], [-33.9, 151.3], [-37.8, 149.9],
        [-38.4, 144.8], [-35.5, 138.6], [-32.0, 132.5], [-34.0, 122.0], [-35.0, 117.9],
        [-32.0, 115.8], [-22.0, 114.1], [-18.0, 122.2], [-14.0, 126.5],
      ];
      return {
        svgId: 'australia-overview-svg',
        testId: 'australia-overview-svg',
        viewBox,
        ariaLabel: copy.overviewTitleAustralia,
        landPaths: [
          {
            id: 'australia-mainland',
            d: polygonToPath(poly, bounds, viewBox.width, viewBox.height, 22, true, 0.85),
          },
          {
            id: 'tasmania',
            d: polygonToPath(
              [[-40.8, 144.8], [-40.8, 148.3], [-43.4, 147.3], [-43.2, 145.8]],
              bounds,
              viewBox.width,
              viewBox.height,
              22,
              true,
              0.85
            ),
          },
        ],
        seaCaptions: [
          { x: 24, y: 120, text: 'INDIAN OCEAN' },
          { x: 244, y: 92, text: 'CORAL SEA' },
        ],
        pins: getOverviewProvincePins(provinces, bounds, viewBox),
      };
    }

    if (isFrance) {
      const bounds = { minLon: -5.2, maxLon: 9.8, minLat: 41.2, maxLat: 51.3 };
      const viewBox = { width: 340, height: 360 };
      const poly: [number, number][] = [
        [51.0, 2.5], [50.1, 1.5], [49.7, -1.9], [48.6, -4.7], [47.7, -3.5],
        [46.2, -1.3], [43.4, -1.7], [42.4, 3.1], [43.3, 5.4], [43.8, 7.6],
        [46.1, 6.9], [47.5, 7.6], [49.0, 8.2], [49.5, 6.0], [50.3, 4.1],
      ];
      return {
        svgId: 'france-overview-svg',
        testId: 'france-overview-svg',
        viewBox,
        ariaLabel: copy.overviewTitleFrance,
        landPaths: [
          {
            id: 'france-mainland',
            d: polygonToPath(poly, bounds, viewBox.width, viewBox.height, 24, true, 0.68),
          },
        ],
        seaCaptions: [
          { x: 26, y: 74, text: 'ENGLISH CHANNEL' },
          { x: 20, y: 248, text: 'BAY OF BISCAY' },
          { x: 204, y: 334, text: 'MEDITERRANEAN SEA' },
        ],
        pins: getOverviewProvincePins(provinces, bounds, viewBox),
      };
    }

    if (isItaly) {
      const bounds = { minLon: 6.5, maxLon: 18.8, minLat: 36.5, maxLat: 47.2 };
      const viewBox = { width: 340, height: 390 };
      const poly: [number, number][] = [
        [46.5, 13.7], [45.6, 13.8], [45.4, 12.3], [44.1, 12.6], [42.5, 14.2],
        [41.9, 16.1], [40.1, 18.5], [39.7, 16.5], [38.0, 15.6], [39.9, 15.6],
        [40.8, 14.2], [41.9, 12.2], [43.8, 10.2], [44.4, 8.9], [43.8, 7.6],
        [45.8, 6.9], [46.3, 9.2], [47.0, 12.1],
      ];
      const sicily: [number, number][] = [
        [38.2, 12.5], [38.3, 15.6], [36.7, 15.1], [37.5, 13.0],
      ];
      const sardinia: [number, number][] = [
        [41.2, 9.3], [40.9, 9.7], [39.0, 9.5], [39.1, 8.4],
      ];
      return {
        svgId: 'italy-overview-svg',
        testId: 'italy-overview-svg',
        viewBox,
        ariaLabel: copy.overviewTitleItaly,
        landPaths: [
          { id: 'italy-mainland', d: polygonToPath(poly, bounds, viewBox.width, viewBox.height, 22, true, 0.72) },
          { id: 'italy-sicily', d: polygonToPath(sicily, bounds, viewBox.width, viewBox.height, 22, true, 0.72) },
          { id: 'italy-sardinia', d: polygonToPath(sardinia, bounds, viewBox.width, viewBox.height, 22, true, 0.72) },
        ],
        seaCaptions: [
          { x: 222, y: 158, text: 'ADRIATIC SEA' },
          { x: 42, y: 244, text: 'TYRRHENIAN SEA' },
        ],
        pins: getOverviewProvincePins(provinces, bounds, viewBox),
      };
    }

    if (!koreaGeo) return null;
    const mainlandPath = polygonToPath(
      koreaGeo.KOREA_MAINLAND_POLY,
      koreaGeo.KOREA_OVERVIEW_BOUNDS,
      koreaGeo.KOREA_OVERVIEW_VIEWBOX.width,
      koreaGeo.KOREA_OVERVIEW_VIEWBOX.height,
      18
    );
    const islandPaths = koreaGeo.KOREA_ISLANDS_POLYS.map((island) => ({
      id: island.name,
      d: polygonToPath(
        island.poly,
        koreaGeo.KOREA_OVERVIEW_BOUNDS,
        koreaGeo.KOREA_OVERVIEW_VIEWBOX.width,
        koreaGeo.KOREA_OVERVIEW_VIEWBOX.height,
        18
      ),
    }));
    const railPaths = koreaGeo.KOREA_RAIL_SPINES.map((line) =>
      polygonToPath(
        line,
        koreaGeo.KOREA_OVERVIEW_BOUNDS,
        koreaGeo.KOREA_OVERVIEW_VIEWBOX.width,
        koreaGeo.KOREA_OVERVIEW_VIEWBOX.height,
        18,
        false
      )
    );
    return {
      svgId: 'korea-overview-svg',
      testId: 'korea-overview-svg',
      viewBox: koreaGeo.KOREA_OVERVIEW_VIEWBOX,
      ariaLabel: copy.overviewTitle,
      landPaths: [{ id: 'korea-mainland', d: mainlandPath }, ...islandPaths],
      railPaths,
      seaCaptions: [
        { x: 275, y: 148, text: sea.east },
        { x: 28, y: 218, text: sea.west },
        { x: 208, y: 376, text: sea.south },
      ],
      dokdoCaption: { x: 294, y: 112, text: sea.dokdo },
      pins: getOverviewProvincePins(
        provinces,
        koreaGeo.KOREA_OVERVIEW_BOUNDS,
        koreaGeo.KOREA_OVERVIEW_VIEWBOX
      ),
    };
  }, [
    isRussia,
    isJapan,
    isSingapore,
    isHongKong,
    isMacau,
    isTaiwan,
    isThailand,
    isVietnam,
    isPhilippines,
    isAustralia,
    isFrance,
    isItaly,
    japanGeo,
    singaporeGeo,
    hongKongGeo,
    macauGeo,
    taiwanGeo,
    thailandGeo,
    vietnamGeo,
    philippinesGeo,
    koreaGeo,
    provinces,
    copy,
    sea,
  ]);

  const highlightedId = citySelectionLocked
    ? selectedCityId
    : hoveredCityId || selectedCityId;
  const highlightedProvince =
    provinces.find((item) => item.id === highlightedId) || provinces[0];

  return (
    <section className="space-y-5">
      <div className="glass-frosted-panel rounded-[24px] p-4 sm:p-6 text-slate-900">
        <div className="mb-4 sm:mb-5 flex flex-wrap items-end justify-between gap-3 pb-4 border-b border-slate-200/70">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#0284C7] font-semibold">
              SECTOR · {activeCountry}
            </p>
            <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
              {titleText}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">{subtitleText}</p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/90 bg-white/80 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-700 shadow-xs">
            <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
            <span>{provinces.length} REGIONS</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Cartographic Liquid Glass National Vector Atlas */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-[18px] border border-white/90 bg-[#eef2f6] shadow-inner">
              {highlightedProvince && (
                <div className="pointer-events-none absolute top-3 left-3 z-20 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/90 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-xs backdrop-blur-sm">
                    <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
                    <span>{getProvinceLabel(highlightedProvince, lang)}</span>
                  </span>
                </div>
              )}

              {isRussia ? (
                <RussiaVectorMap
                  mode="overview"
                  lang={lang}
                  provinces={provinces}
                  selectedId={highlightedId}
                  onSelectRegion={onSelectProvince}
                  onHoverRegion={(provinceId) => {
                    if (!citySelectionLocked) setHoveredCityId(provinceId);
                  }}
                  className="w-full"
                />
              ) : vectorConfig ? (
                <svg
                  id={vectorConfig.svgId}
                  data-testid={vectorConfig.testId}
                  viewBox={`0 0 ${vectorConfig.viewBox.width} ${vectorConfig.viewBox.height}`}
                  className="w-full h-[390px] sm:h-[450px] lg:h-[540px] block select-none"
                  role="img"
                  aria-label={vectorConfig.ariaLabel}
                >
                  {/* Subtle cartographic coordinate grid */}
                  <g stroke="rgba(100, 116, 139, 0.16)" strokeWidth="0.7" strokeDasharray="3 4">
                    {[90, 180, 270, 350].map((y) => (
                      <line
                        key={`h-${y}`}
                        x1="0"
                        y1={y}
                        x2={vectorConfig.viewBox.width}
                        y2={y}
                      />
                    ))}
                    {[85, 170, 255].map((x) => (
                      <line
                        key={`v-${x}`}
                        x1={x}
                        y1="0"
                        x2={x}
                        y2={vectorConfig.viewBox.height}
                      />
                    ))}
                  </g>

                  {/* Sea captions */}
                  {vectorConfig.seaCaptions.map((caption) => (
                    <text
                      key={`${caption.text}-${caption.x}`}
                      x={caption.x}
                      y={caption.y}
                      fontSize="8.8"
                      fontWeight="600"
                      fill="rgba(71, 85, 105, 0.45)"
                      letterSpacing="1.1"
                    >
                      {caption.text}
                    </text>
                  ))}

                  {/* Landmass & island polygons */}
                  <g>
                    {vectorConfig.landPaths.map((island) => (
                      <path
                        key={island.id}
                        d={island.d}
                        fill="rgba(255, 255, 255, 0.9)"
                        stroke="rgba(37, 99, 235, 0.52)"
                        strokeWidth="1.35"
                        strokeLinejoin="round"
                      />
                    ))}
                  </g>

                  {/* Ulleungdo & Dokdo standard label */}
                  {vectorConfig.dokdoCaption && (
                    <text
                      x={vectorConfig.dokdoCaption.x}
                      y={vectorConfig.dokdoCaption.y}
                      textAnchor="middle"
                      fontSize="7.8"
                      fontWeight="700"
                      fill="rgba(30, 41, 59, 0.72)"
                    >
                      {vectorConfig.dokdoCaption.text}
                    </text>
                  )}

                  {/* Major Rail Connectors */}
                  {vectorConfig.railPaths && vectorConfig.railPaths.length > 0 && (
                    <g
                      fill="none"
                      stroke="rgba(37, 99, 235, 0.32)"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                      strokeLinecap="round"
                    >
                      {vectorConfig.railPaths.map((d, idx) => (
                        <path key={idx} d={d} />
                      ))}
                    </g>
                  )}

                  {/* Semantic Blue Region Pins */}
                  {vectorConfig.pins.map(({ province, x, y, labelSide }) => {
                    const isActive = highlightedId === province.id;
                    const shortLabel = getShortPinLabel(province, lang);
                    const dx = labelSide === 'left' ? -9 : labelSide === 'right' ? 9 : 0;
                    const dy = labelSide === 'top' ? -10 : labelSide === 'bottom' ? 15 : 3;
                    const textAnchor =
                      labelSide === 'left' ? 'end' : labelSide === 'right' ? 'start' : 'middle';

                    return (
                      <g
                        key={province.id}
                        role="button"
                        tabIndex={0}
                        data-province-pin={province.id}
                        aria-label={getProvinceLabel(province, lang)}
                        transform={`translate(${x}, ${y})`}
                        onClick={() => onSelectProvince(province.id)}
                        onMouseEnter={() => {
                          if (!citySelectionLocked) {
                            setHoveredCityId(province.id);
                          }
                        }}
                        onFocus={() => {
                          if (!citySelectionLocked) {
                            setHoveredCityId(province.id);
                          }
                        }}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            onSelectProvince(province.id);
                          }
                        }}
                        className="cursor-pointer focus:outline-none"
                      >
                        <circle r="15" fill="transparent" />
                        {isActive && (
                          <circle
                            r="11"
                            fill="rgba(37, 99, 235, 0.24)"
                            className="pin-active-halo"
                          />
                        )}
                        <circle
                          r={isActive ? 5.8 : 4.4}
                          fill={isActive ? '#2563EB' : '#ffffff'}
                          stroke={isActive ? '#ffffff' : '#2563EB'}
                          strokeWidth={isActive ? 1.9 : 1.6}
                        />
                        <text
                          x={dx}
                          y={dy}
                          textAnchor={textAnchor}
                          fontSize={isActive ? '9.6' : '8.6'}
                          fontWeight={isActive ? '700' : '600'}
                          fill={isActive ? '#1D4ED8' : '#0f172a'}
                          stroke="rgba(255, 255, 255, 0.95)"
                          strokeWidth="3"
                          paintOrder="stroke"
                        >
                          {shortLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              ) : (
                <div className="russia-vector-loading h-[390px] sm:h-[450px] lg:h-[540px] text-slate-600">
                  <LoaderCircle className="h-5 w-5 animate-spin text-[#0284C7]" />
                  <span className="font-mono text-xs">{copy.loadingRegionLabel}</span>
                </div>
              )}
            </div>

            {/* Mobile toggle for the selected country's region list */}
            <div className="mt-3 lg:hidden">
              <button
                id="toggle-city-list-btn"
                type="button"
                onClick={() => setMobileListOpen((prev) => !prev)}
                aria-expanded={mobileListOpen}
                aria-controls="city-quick-grid"
                className="w-full min-h-[44px] flex items-center justify-between rounded-[16px] border border-slate-200/80 bg-white/85 px-4 py-3 text-[13px] font-semibold text-slate-800 hover:border-sky-300 transition-colors shadow-xs"
              >
                <span>{mobileListOpen ? copy.hideList : copy.listView}</span>
                <ChevronDown
                  className={`h-4 w-4 text-slate-500 transition-transform duration-150 ease-out ${
                    mobileListOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Right: Region Selector Cards */}
          <div
            ref={gridSectionRef}
            className={`lg:col-span-5 quick-grid-accordion ${mobileListOpen ? 'is-open' : ''}`}
          >
            <div className="quick-grid-accordion-inner">
              <div
                id="city-quick-grid"
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5 pt-1 lg:pt-0"
              >
                {provinces.map((province) => {
                  const isActive = highlightedId === province.id;
                  const label = getProvinceLabel(province, lang);

                  return (
                    <button
                      key={province.id}
                      type="button"
                      data-province-card={province.id}
                      onClick={() => onSelectProvince(province.id)}
                      onMouseEnter={() => {
                        if (!citySelectionLocked) {
                          setHoveredCityId(province.id);
                        }
                      }}
                      className={`group flex min-h-[50px] items-center justify-between gap-2 rounded-[16px] border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#38BDF8] bg-[#EFF6FF] text-slate-900 shadow-xs'
                          : 'border-slate-200/80 bg-white/80 text-slate-700 hover:border-sky-300 hover:bg-sky-50/70 hover:text-blue-700'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`h-2 w-2 rounded-full shrink-0 ${
                            isActive ? 'bg-[#2563EB]' : 'bg-[#38BDF8]'
                          }`}
                        />
                        <span className="text-[12.5px] sm:text-[13px] font-semibold leading-snug break-words">
                          {label}
                        </span>
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 transition-colors duration-150 ${
                          isActive ? 'text-[#2563EB]' : 'text-slate-400 group-hover:text-[#0284C7]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
