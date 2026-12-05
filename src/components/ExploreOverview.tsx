import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, LoaderCircle, MapPin } from 'lucide-react';
import { COPY } from '../data/copy';
import { getProvinceLabel } from '../data/masterData';
import { polygonToPath } from '../utils/geoProjector';
import { getOverviewProvincePins } from '../utils/mapGeometry';
import { RussiaVectorMap } from './RussiaVectorMap';
import type { CountryCode, LanguageCode, ProvinceItem } from '../types/kroute';

type ProvinceGeoModule = typeof import('../data/provinceGeo');
type JapanGeoModule = typeof import('../data/japanGeo');
type SingaporeGeoModule = typeof import('../data/singaporeGeo');
type HongKongGeoModule = typeof import('../data/hongKongGeo');
type MacauGeoModule = typeof import('../data/macauGeo');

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
  SG_MARINA: { ko: '마리나베이', en: 'Marina Bay', ja: 'マリーナベイ', es: 'Marina Bay', zh: '滨海湾', ru: 'Марина-Бей' },
  SG_ORCHARD: { ko: '오차드·부기스', en: 'Orchard & Bugis', ja: 'オーチャード・ブギス', es: 'Orchard y Bugis', zh: '乌节路·武吉士', ru: 'Орчард и Бугис' },
  SG_SENTOSA: { ko: '센토사', en: 'Sentosa', ja: 'セントーサ', es: 'Sentosa', zh: '圣淘沙', ru: 'Сентоза' },
  SG_CHINATOWN: { ko: '차이나타운', en: 'Chinatown', ja: 'チャイナタウン', es: 'Chinatown', zh: '牛车水', ru: 'Чайнатаун' },
  SG_KAMPONG: { ko: '가든·뎀프시', en: 'Gardens & Dempsey', ja: '植物園・デンプシー', es: 'Jardines y Dempsey', zh: '植物园·登普西', ru: 'Сады и Демпси' },
  SG_EASTCOAST: { ko: '동부·창이', en: 'East & Changi', ja: '東部・チャンギ', es: 'Este y Changi', zh: '东部·樟宜', ru: 'Восток и Чанги' },
  JP_HOKKAIDO: {
    ko: '홋카이도',
    en: 'Hokkaido',
    ja: '北海道',
    es: 'Hokkaido',
    zh: '北海道',
    ru: 'Хоккайдо',
  },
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
};

function getShortPinLabel(province: ProvinceItem, lang: LanguageCode): string {
  const override = SHORT_PIN_NAME[province.id]?.[lang];
  if (override) return override;
  const full = getProvinceLabel(province, lang);
  return full.replace(/-do$/i, '');
}

export function ExploreOverview({
  lang,
  country,
  provinces,
  selectedCityId,
  citySelectionLocked = false,
  onSelectProvince,
}: ExploreOverviewProps) {
  const isRussia = country === 'RU' || provinces.some((p) => p.countryCode === 'RU');
  const isJapan = country === 'JP' || provinces.some((p) => p.countryCode === 'JP');
  const isSingapore = country === 'SG' || provinces.some((p) => p.countryCode === 'SG');
  const isHongKong = country === 'HK' || provinces.some((p) => p.countryCode === 'HK');
  const isMacau = country === 'MO' || provinces.some((p) => p.countryCode === 'MO');
  const [hoveredCityId, setHoveredCityId] = useState<string | null>(null);
  const [mobileListOpen, setMobileListOpen] = useState(false);
  const [koreaGeo, setKoreaGeo] = useState<ProvinceGeoModule | null>(null);
  const [japanGeo, setJapanGeo] = useState<JapanGeoModule | null>(null);
  const [singaporeGeo, setSingaporeGeo] = useState<SingaporeGeoModule | null>(null);
  const [hongKongGeo, setHongKongGeo] = useState<HongKongGeoModule | null>(null);
  const [macauGeo, setMacauGeo] = useState<MacauGeoModule | null>(null);
  const gridSectionRef = useRef<HTMLDivElement | null>(null);
  const prevMobileOpenRef = useRef(false);

  // Lazy-load national vector map boundaries only when viewing that country
  useEffect(() => {
    let active = true;
    if (!isRussia && !isJapan && !isSingapore && !isHongKong && !isMacau && !koreaGeo) {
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
    }
    return () => {
      active = false;
    };
  }, [isRussia, isJapan, isSingapore, isHongKong, isMacau, koreaGeo, japanGeo, singaporeGeo, hongKongGeo, macauGeo]);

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

  const overviewGeometry = useMemo(() => {
    if (isRussia || isJapan || isSingapore || isHongKong || isMacau || !koreaGeo) {
      return { mainlandPath: '', islandPaths: [], railPaths: [], pins: [] };
    }
    const mainlandPath = polygonToPath(
      koreaGeo.KOREA_MAINLAND_POLY,
      koreaGeo.KOREA_OVERVIEW_BOUNDS,
      koreaGeo.KOREA_OVERVIEW_VIEWBOX.width,
      koreaGeo.KOREA_OVERVIEW_VIEWBOX.height,
      18
    );

    const islandPaths = koreaGeo.KOREA_ISLANDS_POLYS.map((island) => ({
      name: island.name,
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

    const pins = getOverviewProvincePins(
      provinces,
      koreaGeo.KOREA_OVERVIEW_BOUNDS,
      koreaGeo.KOREA_OVERVIEW_VIEWBOX
    );
    return { mainlandPath, islandPaths, railPaths, pins };
  }, [isRussia, isJapan, isSingapore, isHongKong, isMacau, koreaGeo, provinces]);

  const japanGeometry = useMemo(() => {
    if (!isJapan || !japanGeo) {
      return { islandPaths: [], pins: [] };
    }
    const islandPaths = japanGeo.JAPAN_MAINLAND_POLYS.map((island) => ({
      id: island.id,
      d: polygonToPath(
        island.points,
        japanGeo.JAPAN_OVERVIEW_BOUNDS,
        japanGeo.JAPAN_OVERVIEW_VIEWBOX.width,
        japanGeo.JAPAN_OVERVIEW_VIEWBOX.height,
        22
      ),
    }));
    const pins = getOverviewProvincePins(
      provinces,
      japanGeo.JAPAN_OVERVIEW_BOUNDS,
      japanGeo.JAPAN_OVERVIEW_VIEWBOX
    );
    return { islandPaths, pins };
  }, [isJapan, japanGeo, provinces]);

  const singaporeGeometry = useMemo(() => {
    if (!isSingapore || !singaporeGeo) return { islandPaths: [], pins: [] };
    const islandPaths = singaporeGeo.SINGAPORE_ISLAND_POLYS.map((island) => ({
      id: island.id,
      d: polygonToPath(island.points, singaporeGeo.SINGAPORE_OVERVIEW_BOUNDS, singaporeGeo.SINGAPORE_OVERVIEW_VIEWBOX.width, singaporeGeo.SINGAPORE_OVERVIEW_VIEWBOX.height, 28, true, 0.92),
    }));
    const pins = getOverviewProvincePins(provinces, singaporeGeo.SINGAPORE_OVERVIEW_BOUNDS, singaporeGeo.SINGAPORE_OVERVIEW_VIEWBOX);
    return { islandPaths, pins };
  }, [isSingapore, singaporeGeo, provinces]);

  const hongKongGeometry = useMemo(() => {
    if (!isHongKong || !hongKongGeo) return { islandPaths: [], pins: [] };
    const islandPaths = hongKongGeo.HONG_KONG_LAND_POLYS.map((island) => ({
      id: island.id,
      d: polygonToPath(island.points, hongKongGeo.HONG_KONG_OVERVIEW_BOUNDS, hongKongGeo.HONG_KONG_OVERVIEW_VIEWBOX.width, hongKongGeo.HONG_KONG_OVERVIEW_VIEWBOX.height, 28, true, 0.92),
    }));
    const pins = getOverviewProvincePins(provinces, hongKongGeo.HONG_KONG_OVERVIEW_BOUNDS, hongKongGeo.HONG_KONG_OVERVIEW_VIEWBOX);
    return { islandPaths, pins };
  }, [isHongKong, hongKongGeo, provinces]);

  const macauGeometry = useMemo(() => {
    if (!isMacau || !macauGeo) return { islandPaths: [], pins: [] };
    const islandPaths = macauGeo.MACAU_LAND_POLYS.map((island) => ({
      id: island.id,
      d: polygonToPath(island.points, macauGeo.MACAU_OVERVIEW_BOUNDS, macauGeo.MACAU_OVERVIEW_VIEWBOX.width, macauGeo.MACAU_OVERVIEW_VIEWBOX.height, 28, true, 0.92),
    }));
    const pins = getOverviewProvincePins(provinces, macauGeo.MACAU_OVERVIEW_BOUNDS, macauGeo.MACAU_OVERVIEW_VIEWBOX);
    return { islandPaths, pins };
  }, [isMacau, macauGeo, provinces]);

  const highlightedId = citySelectionLocked
    ? selectedCityId
    : hoveredCityId || selectedCityId;
  const highlightedProvince =
    provinces.find((item) => item.id === highlightedId) || provinces[0];

  return (
    <section className="spatial-dashboard space-y-5">
      <div className="atlas-card lg-card glass-dashboard-panel rounded-[24px] p-4 sm:p-6">
        <div className="mb-4 sm:mb-5">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            {isRussia
              ? copy.overviewTitleRussia
              : isJapan
                ? copy.overviewTitleJapan
                : isSingapore
                  ? copy.overviewTitleSingapore
                  : isHongKong
                    ? copy.overviewTitleHongKong
                    : isMacau
                      ? copy.overviewTitleMacau
                      : copy.overviewTitle}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-700">
            {isRussia
              ? copy.overviewSubRussia
              : isJapan
                ? copy.overviewSubJapan
                : isSingapore
                  ? copy.overviewSubSingapore
                  : isHongKong
                    ? copy.overviewSubHongKong
                    : isMacau
                      ? copy.overviewSubMacau
                      : copy.overviewSub}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Unified vector atlas (KR / RU / JP dynamic geo loading) */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-[18px] map-stage-surface lg-card glass-map-surface">
              {/* Floating Static Acrylic Region Hover/Focus Pill */}
              {highlightedProvince && (
                <div className="pointer-events-none absolute top-3 left-3 z-20 flex items-center gap-2">
                  <span className="korea-hover-pill map-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-slate-900 transition-colors duration-150">
                    <MapPin className="h-3.5 w-3.5 text-[#007AFF]" />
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
              ) : isJapan ? (
                japanGeo ? (
                  <svg
                    id="japan-overview-svg"
                    data-testid="japan-overview-svg"
                    viewBox={`0 0 ${japanGeo.JAPAN_OVERVIEW_VIEWBOX.width} ${japanGeo.JAPAN_OVERVIEW_VIEWBOX.height}`}
                    className="w-full h-[390px] sm:h-[450px] lg:h-[540px] block select-none"
                    role="img"
                    aria-label={copy.overviewTitleJapan}
                  >
                    {/* Subtle lat/lng grid */}
                    <g stroke="rgba(148, 163, 184, 0.16)" strokeWidth="0.7" strokeDasharray="3 4">
                      <line x1="0" y1="90" x2="380" y2="90" />
                      <line x1="0" y1="180" x2="380" y2="180" />
                      <line x1="0" y1="270" x2="380" y2="270" />
                      <line x1="0" y1="350" x2="380" y2="350" />
                      <line x1="95" y1="0" x2="95" y2="400" />
                      <line x1="190" y1="0" x2="190" y2="400" />
                      <line x1="285" y1="0" x2="285" y2="400" />
                    </g>

                    {/* Sea captions */}
                    <text
                      x="86"
                      y="165"
                      fontSize="9.5"
                      fontWeight="600"
                      fill="rgba(37, 99, 235, 0.45)"
                      letterSpacing="1.2"
                    >
                      {sea.east}
                    </text>
                    <text
                      x="252"
                      y="335"
                      fontSize="9.5"
                      fontWeight="600"
                      fill="rgba(37, 99, 235, 0.45)"
                      letterSpacing="1.2"
                    >
                      {sea.pacific}
                    </text>

                    {/* Japanese Archipelago */}
                    <g>
                      {japanGeometry.islandPaths.map((island) => (
                        <path
                          key={island.id}
                          d={island.d}
                          fill="rgba(255, 255, 255, 0.45)"
                          stroke="rgba(0, 122, 255, 0.5)"
                          strokeWidth="1.4"
                          strokeLinejoin="round"
                        />
                      ))}
                    </g>

                    {/* Real-Coordinate Region Pins */}
                    {japanGeometry.pins.map(({ province, x, y, labelSide }) => {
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
                              fill="rgba(0, 122, 255, 0.22)"
                              className="pin-active-halo"
                            />
                          )}
                          <circle
                            r={isActive ? 6 : 4.6}
                            fill={isActive ? '#007AFF' : '#ffffff'}
                            stroke={isActive ? '#ffffff' : '#007AFF'}
                            strokeWidth={isActive ? 2 : 1.7}
                          />
                          <text
                            x={dx}
                            y={dy}
                            textAnchor={textAnchor}
                            fontSize={isActive ? '9.8' : '8.8'}
                            fontWeight={isActive ? '700' : '600'}
                            fill={isActive ? '#1D4ED8' : '#334155'}
                            stroke="rgba(255, 255, 255, 0.94)"
                            strokeWidth="2.8"
                            paintOrder="stroke"
                          >
                            {shortLabel}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                ) : (
                  <div className="russia-vector-loading h-[390px] sm:h-[450px] lg:h-[540px]">
                    <LoaderCircle className="h-5 w-5 animate-spin" />
                    <span>{copy.loadingRegionLabel}</span>
                  </div>
                )
              ) : isSingapore ? (
                singaporeGeo ? (
                  <svg
                    id="singapore-overview-svg"
                    data-testid="singapore-overview-svg"
                    viewBox={`0 0 ${singaporeGeo.SINGAPORE_OVERVIEW_VIEWBOX.width} ${singaporeGeo.SINGAPORE_OVERVIEW_VIEWBOX.height}`}
                    className="w-full h-[390px] sm:h-[450px] lg:h-[540px] block select-none"
                    role="img"
                    aria-label={copy.overviewTitleSingapore}
                  >
                    <g stroke="rgba(148, 163, 184, 0.16)" strokeWidth="0.7" strokeDasharray="3 4">
                      {[90, 180, 270, 350].map((y) => <line key={`sg-h-${y}`} x1="0" y1={y} x2="380" y2={y} />)}
                      {[95, 190, 285].map((x) => <line key={`sg-v-${x}`} x1={x} y1="0" x2={x} y2="400" />)}
                    </g>
                    <text x="34" y="355" fontSize="10" fill="rgba(37,99,235,0.42)">STRAIT OF SINGAPORE</text>
                    <g>
                      {singaporeGeometry.islandPaths.map((island) => (
                        <path key={island.id} d={island.d} fill="rgba(255,255,255,0.48)" stroke="rgba(0,122,255,0.54)" strokeWidth="1.5" strokeLinejoin="round" />
                      ))}
                    </g>
                    {singaporeGeometry.pins.map(({ province, x, y, labelSide }) => {
                      const isActive = highlightedId === province.id;
                      const shortLabel = getShortPinLabel(province, lang);
                      const dx = labelSide === 'left' ? -9 : labelSide === 'right' ? 9 : 0;
                      const dy = labelSide === 'top' ? -10 : labelSide === 'bottom' ? 15 : 3;
                      const textAnchor = labelSide === 'left' ? 'end' : labelSide === 'right' ? 'start' : 'middle';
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
                            if (!citySelectionLocked) setHoveredCityId(province.id);
                          }}
                          onFocus={() => {
                            if (!citySelectionLocked) setHoveredCityId(province.id);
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
                          {isActive && <circle r="12" fill="rgba(0,122,255,0.20)" className="pin-active-halo" />}
                          <circle r={isActive ? 6 : 4.5} fill={isActive ? '#007AFF' : '#fff'} stroke={isActive ? '#fff' : '#007AFF'} strokeWidth={isActive ? 2 : 1.7} />
                          <text x={dx} y={dy} textAnchor={textAnchor} fontSize={isActive ? '9.8' : '8.8'} fontWeight={isActive ? '700' : '600'} fill={isActive ? '#1D4ED8' : '#334155'} stroke="rgba(255,255,255,0.96)" strokeWidth="3" paintOrder="stroke">{shortLabel}</text>
                        </g>
                      );
                    })}
                  </svg>
                ) : (
                  <div className="russia-vector-loading h-[390px] sm:h-[450px] lg:h-[540px]"><LoaderCircle className="h-5 w-5 animate-spin" /><span>{copy.loadingRegionLabel}</span></div>
                )
              ) : isHongKong ? (
                hongKongGeo ? (
                  <svg
                    id="hongkong-overview-svg"
                    data-testid="hongkong-overview-svg"
                    viewBox={`0 0 ${hongKongGeo.HONG_KONG_OVERVIEW_VIEWBOX.width} ${hongKongGeo.HONG_KONG_OVERVIEW_VIEWBOX.height}`}
                    className="w-full h-[390px] sm:h-[450px] lg:h-[540px] block select-none"
                    role="img"
                    aria-label={copy.overviewTitleHongKong}
                  >
                    <g stroke="rgba(148, 163, 184, 0.16)" strokeWidth="0.7" strokeDasharray="3 4">
                      {[90, 180, 270, 350].map((y) => <line key={`hk-h-${y}`} x1="0" y1={y} x2="380" y2={y} />)}
                      {[95, 190, 285].map((x) => <line key={`hk-v-${x}`} x1={x} y1="0" x2={x} y2="400" />)}
                    </g>
                    <text x="228" y="362" fontSize="9.5" fontWeight="600" fill="rgba(37,99,235,0.42)" letterSpacing="1.1">SOUTH CHINA SEA</text>
                    <g>
                      {hongKongGeometry.islandPaths.map((island) => (
                        <path key={island.id} d={island.d} fill="rgba(255,255,255,0.48)" stroke="rgba(0,122,255,0.54)" strokeWidth="1.5" strokeLinejoin="round" />
                      ))}
                    </g>
                    {hongKongGeometry.pins.map(({ province, x, y, labelSide }) => {
                      const isActive = highlightedId === province.id;
                      const shortLabel = getShortPinLabel(province, lang);
                      const dx = labelSide === 'left' ? -9 : labelSide === 'right' ? 9 : 0;
                      const dy = labelSide === 'top' ? -10 : labelSide === 'bottom' ? 15 : 3;
                      const textAnchor = labelSide === 'left' ? 'end' : labelSide === 'right' ? 'start' : 'middle';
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
                            if (!citySelectionLocked) setHoveredCityId(province.id);
                          }}
                          onFocus={() => {
                            if (!citySelectionLocked) setHoveredCityId(province.id);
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
                          {isActive && <circle r="11" fill="rgba(0,122,255,0.22)" className="pin-active-halo" />}
                          <circle r={isActive ? 6 : 4.6} fill={isActive ? '#007AFF' : '#ffffff'} stroke={isActive ? '#ffffff' : '#007AFF'} strokeWidth={isActive ? 2 : 1.7} />
                          <text x={dx} y={dy} textAnchor={textAnchor} fontSize={isActive ? '9.8' : '8.8'} fontWeight={isActive ? '700' : '600'} fill={isActive ? '#1D4ED8' : '#334155'} stroke="rgba(255,255,255,0.96)" strokeWidth="3" paintOrder="stroke">{shortLabel}</text>
                        </g>
                      );
                    })}
                  </svg>
                ) : (
                  <div className="russia-vector-loading h-[390px] sm:h-[450px] lg:h-[540px]"><LoaderCircle className="h-5 w-5 animate-spin" /><span>{copy.loadingRegionLabel}</span></div>
                )
              ) : isMacau ? (
                macauGeo ? (
                  <svg
                    id="macau-overview-svg"
                    data-testid="macau-overview-svg"
                    viewBox={`0 0 ${macauGeo.MACAU_OVERVIEW_VIEWBOX.width} ${macauGeo.MACAU_OVERVIEW_VIEWBOX.height}`}
                    className="w-full h-[390px] sm:h-[450px] lg:h-[540px] block select-none"
                    role="img"
                    aria-label={copy.overviewTitleMacau}
                  >
                    <g stroke="rgba(148, 163, 184, 0.16)" strokeWidth="0.7" strokeDasharray="3 4">
                      {[90, 180, 270, 350].map((y) => <line key={`mo-h-${y}`} x1="0" y1={y} x2="380" y2={y} />)}
                      {[95, 190, 285].map((x) => <line key={`mo-v-${x}`} x1={x} y1="0" x2={x} y2="400" />)}
                    </g>
                    <text x="26" y="362" fontSize="9.5" fontWeight="600" fill="rgba(37,99,235,0.42)" letterSpacing="1.1">PEARL RIVER ESTUARY</text>
                    <g>
                      {macauGeometry.islandPaths.map((island) => (
                        <path key={island.id} d={island.d} fill="rgba(255,255,255,0.48)" stroke="rgba(0,122,255,0.54)" strokeWidth="1.5" strokeLinejoin="round" />
                      ))}
                    </g>
                    {macauGeometry.pins.map(({ province, x, y, labelSide }) => {
                      const isActive = highlightedId === province.id;
                      const shortLabel = getShortPinLabel(province, lang);
                      const dx = labelSide === 'left' ? -9 : labelSide === 'right' ? 9 : 0;
                      const dy = labelSide === 'top' ? -10 : labelSide === 'bottom' ? 15 : 3;
                      const textAnchor = labelSide === 'left' ? 'end' : labelSide === 'right' ? 'start' : 'middle';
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
                            if (!citySelectionLocked) setHoveredCityId(province.id);
                          }}
                          onFocus={() => {
                            if (!citySelectionLocked) setHoveredCityId(province.id);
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
                          {isActive && <circle r="11" fill="rgba(0,122,255,0.22)" className="pin-active-halo" />}
                          <circle r={isActive ? 6 : 4.6} fill={isActive ? '#007AFF' : '#ffffff'} stroke={isActive ? '#ffffff' : '#007AFF'} strokeWidth={isActive ? 2 : 1.7} />
                          <text x={dx} y={dy} textAnchor={textAnchor} fontSize={isActive ? '9.8' : '8.8'} fontWeight={isActive ? '700' : '600'} fill={isActive ? '#1D4ED8' : '#334155'} stroke="rgba(255,255,255,0.96)" strokeWidth="3" paintOrder="stroke">{shortLabel}</text>
                        </g>
                      );
                    })}
                  </svg>
                ) : (
                  <div className="russia-vector-loading h-[390px] sm:h-[450px] lg:h-[540px]"><LoaderCircle className="h-5 w-5 animate-spin" /><span>{copy.loadingRegionLabel}</span></div>
                )
              ) : koreaGeo ? (
                <svg
                  id="korea-overview-svg"
                  viewBox={`0 0 ${koreaGeo.KOREA_OVERVIEW_VIEWBOX.width} ${koreaGeo.KOREA_OVERVIEW_VIEWBOX.height}`}
                  className="w-full h-[390px] sm:h-[450px] lg:h-[540px] block select-none"
                  role="img"
                  aria-label={copy.overviewTitle}
                >
                  {/* Subtle lat/lng grid */}
                  <g stroke="rgba(148, 163, 184, 0.16)" strokeWidth="0.7" strokeDasharray="3 4">
                    <line x1="0" y1="90" x2="360" y2="90" />
                    <line x1="0" y1="180" x2="360" y2="180" />
                    <line x1="0" y1="270" x2="360" y2="270" />
                    <line x1="0" y1="350" x2="360" y2="350" />
                    <line x1="90" y1="0" x2="90" y2="400" />
                    <line x1="180" y1="0" x2="180" y2="400" />
                    <line x1="270" y1="0" x2="270" y2="400" />
                  </g>

                  {/* Sea captions */}
                  <text
                    x="275"
                    y="148"
                    fontSize="9.5"
                    fontWeight="600"
                    fill="rgba(2, 132, 199, 0.45)"
                    letterSpacing="1.2"
                  >
                    {sea.east}
                  </text>
                  <text
                    x="28"
                    y="218"
                    fontSize="9.5"
                    fontWeight="600"
                    fill="rgba(2, 132, 199, 0.45)"
                    letterSpacing="1.2"
                  >
                    {sea.west}
                  </text>
                  <text
                    x="208"
                    y="376"
                    fontSize="9.5"
                    fontWeight="600"
                    fill="rgba(2, 132, 199, 0.45)"
                    letterSpacing="1.2"
                  >
                    {sea.south}
                  </text>

                  {/* Mainland & Islands */}
                  <g>
                    <path
                      d={overviewGeometry.mainlandPath}
                      fill="rgba(255, 255, 255, 0.36)"
                      stroke="rgba(0, 122, 255, 0.48)"
                      strokeWidth="1.4"
                      strokeLinejoin="round"
                    />
                    {overviewGeometry.islandPaths.map((island) => (
                      <path
                        key={island.name}
                        d={island.d}
                        fill="rgba(255, 255, 255, 0.36)"
                        stroke="rgba(0, 122, 255, 0.52)"
                        strokeWidth="1.2"
                        strokeLinejoin="round"
                      />
                    ))}
                  </g>

                  {/* Subtle Dokdo / Ulleungdo label */}
                  <text
                    x="294"
                    y="112"
                    textAnchor="middle"
                    fontSize="7.8"
                    fontWeight="600"
                    fill="rgba(15, 23, 42, 0.56)"
                  >
                    {sea.dokdo}
                  </text>

                  {/* Major Rail Connectors */}
                  <g
                    fill="none"
                    stroke="rgba(0, 122, 255, 0.25)"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                    strokeLinecap="round"
                  >
                    {overviewGeometry.railPaths.map((d, idx) => (
                      <path key={idx} d={d} />
                    ))}
                  </g>

                  {/* Real-Coordinate Province Pins */}
                  {overviewGeometry.pins.map(({ province, x, y, labelSide }) => {
                    const isActive = highlightedId === province.id;
                    const shortLabel = getShortPinLabel(province, lang);
                    const dx = labelSide === 'left' ? -8 : labelSide === 'right' ? 8 : 0;
                    const dy = labelSide === 'top' ? -9 : labelSide === 'bottom' ? 14 : 3;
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
                        <circle r="13" fill="transparent" />

                        {isActive && (
                          <circle
                            r="10"
                            fill="rgba(0, 122, 255, 0.24)"
                            className="pin-active-halo"
                          />
                        )}

                        <circle
                          r={isActive ? 5.6 : 4.2}
                          fill={isActive ? '#007AFF' : '#ffffff'}
                          stroke={isActive ? '#ffffff' : '#007AFF'}
                          strokeWidth={isActive ? 2 : 1.7}
                        />

                        <text
                          x={dx}
                          y={dy}
                          textAnchor={textAnchor}
                          fontSize={isActive ? '9.2' : '8.2'}
                          fontWeight={isActive ? '700' : '600'}
                          fill={isActive ? '#1D4ED8' : '#334155'}
                          stroke="rgba(255, 255, 255, 0.92)"
                          strokeWidth="2.8"
                          paintOrder="stroke"
                        >
                          {shortLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              ) : (
                <div className="russia-vector-loading h-[390px] sm:h-[450px] lg:h-[540px]">
                  <LoaderCircle className="h-5 w-5 animate-spin" />
                  <span>{copy.loadingRegionLabel}</span>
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
                  className="acrylic-3d-pill glass-elastic w-full min-h-[44px] flex items-center justify-between rounded-[18px] px-4 py-3 text-[13px] font-semibold text-slate-800 hover:text-slate-950"
                >
                  <span>{mobileListOpen ? copy.hideList : copy.listView}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-600 transition-transform duration-150 ease-out ${
                      mobileListOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
            </div>
          </div>

          {/* Right: Region Selector Cards (Full unclipped grid expansion) */}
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
                      className={`city-card-btn glass-elastic group flex min-h-[48px] items-center justify-between gap-2 rounded-[16px] px-3.5 py-3 text-left ${
                        isActive ? 'glass-pastel-blue !border-[#007AFF]/40' : ''
                      }`}
                    >
                      <span
                        className={`text-[12.5px] sm:text-[13px] font-bold leading-snug break-words ${
                          isActive ? 'text-blue-700' : 'text-slate-900'
                        }`}
                      >
                        {label}
                      </span>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 transition-colors duration-150 ${
                          isActive ? 'text-blue-700' : 'text-slate-500'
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
