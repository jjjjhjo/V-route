import type {
  CountryCode,
  CuratedRoute,
  LanguageCode,
  Place,
  RouteDay,
} from '../types/kroute.ts';
import { ACTIVE_COUNTRY_CODES } from '../data/countryRegistry.ts';
import type { CountryTravelGuide } from '../data/countryGuides.ts';
import { calculateDaySegments, calculateTotalTravel } from './travelTime.ts';

export type DesktopPlaceFilter = 'ALL' | 'ATTRACTIONS' | 'DINING' | 'CAFES';

export interface WindowLikeForWorkspace {
  matchMedia?: (query: string) => { matches: boolean };
  navigator?: { userAgent?: string; standalone?: boolean };
}

export function isStandalonePwa(win?: WindowLikeForWorkspace | null): boolean {
  if (!win) return false;
  const displayStandalone = Boolean(win.matchMedia?.('(display-mode: standalone)')?.matches);
  const iosStandalone = Boolean(win.navigator?.standalone);
  return displayStandalone || iosStandalone;
}

export function shouldUseDesktopWorkspace(win?: WindowLikeForWorkspace | null): boolean {
  if (!win) return false;
  const desktopWidth = Boolean(win.matchMedia?.('(min-width: 1024px)')?.matches);
  return desktopWidth && !isStandalonePwa(win);
}

export function isSupportedCountryCode(value: unknown): value is CountryCode {
  return typeof value === 'string' && (ACTIVE_COUNTRY_CODES as readonly string[]).includes(value);
}

export function resolveSafeCountryCode(value: unknown): CountryCode {
  return isSupportedCountryCode(value) ? value : 'KR';
}

export function getDesktopPlaceCategoryKind(
  place: Pick<Place, 'category'>
): Exclude<DesktopPlaceFilter, 'ALL'> {
  const enCat = (place.category.en || '').toLowerCase();
  const koCat = place.category.ko || '';

  if (
    enCat.includes('cafe') ||
    enCat.includes('dessert') ||
    enCat.includes('bakery') ||
    enCat.includes('tea') ||
    koCat.includes('카페') ||
    koCat.includes('디저트') ||
    koCat.includes('베이커리') ||
    koCat.includes('티하우스')
  ) {
    return 'CAFES';
  }

  if (
    enCat.includes('dining') ||
    enCat.includes('restaurant') ||
    enCat.includes('food') ||
    enCat.includes('hawker') ||
    enCat.includes('dim sum') ||
    enCat.includes('culinary') ||
    enCat.includes('bistro') ||
    enCat.includes('izakaya') ||
    enCat.includes('ramen') ||
    enCat.includes('seafood') ||
    enCat.includes('market') ||
    koCat.includes('맛집') ||
    koCat.includes('미식') ||
    koCat.includes('식당') ||
    koCat.includes('레스토랑') ||
    koCat.includes('호커') ||
    koCat.includes('시장') ||
    koCat.includes('딤섬') ||
    koCat.includes('요리')
  ) {
    return 'DINING';
  }

  return 'ATTRACTIONS';
}

export interface ItineraryKpis {
  totalStops: number;
  activeDayStops: number;
  totalDistanceKm: number;
  totalMinutes: number;
  tripDays: number;
}

export function computeItineraryKpis(
  days: RouteDay[],
  activeDayIdx: number,
  getPlaceFn: (id: string) => Place | undefined
): ItineraryKpis {
  let totalStops = 0;
  let totalDistanceKm = 0;
  let totalMinutes = 0;

  for (const day of days) {
    totalStops += day.stops.length;
    const segments = calculateDaySegments(day.stops, getPlaceFn);
    const totals = calculateTotalTravel(segments);
    totalDistanceKm += totals.totalDistanceKm;
    totalMinutes += totals.totalMinutes;
  }

  const activeDay = days[activeDayIdx] || days[0];

  return {
    totalStops,
    activeDayStops: activeDay?.stops.length ?? 0,
    totalDistanceKm: Number(totalDistanceKm.toFixed(1)),
    totalMinutes,
    tripDays: days.length,
  };
}

export interface CourseComparisonSummary {
  current: ItineraryKpis;
  preview: ItineraryKpis;
  stopDelta: number;
  dayDelta: number;
  distanceDeltaKm: number;
  durationDeltaMinutes: number;
}

export function computeCourseComparison(
  currentDays: RouteDay[],
  activeDayIdx: number,
  previewRoute: CuratedRoute,
  getPlaceFn: (id: string) => Place | undefined
): CourseComparisonSummary {
  const current = computeItineraryKpis(currentDays, activeDayIdx, getPlaceFn);
  const previewDays: RouteDay[] = previewRoute.days.map((spec, idx) => ({
    id: `preview-${idx + 1}`,
    stops: spec.placeIds.map((placeId) => ({ placeId, note: '' })),
  }));
  const preview = computeItineraryKpis(previewDays, 0, getPlaceFn);

  return {
    current,
    preview,
    stopDelta: preview.totalStops - current.totalStops,
    dayDelta: preview.tripDays - current.tripDays,
    distanceDeltaKm: Number((preview.totalDistanceKm - current.totalDistanceKm).toFixed(1)),
    durationDeltaMinutes: preview.totalMinutes - current.totalMinutes,
  };
}

export const KOREA_GUIDE_BY_LANG: Record<LanguageCode, CountryTravelGuide> = {
  ko: {
    title: '여행 팁',
    subtitle: '교통카드 · 지도 앱 · 공항 이동 · 시즌별 핵심 팁',
    items: [
      {
        id: 'transit',
        label: '교통카드 · 기후동행카드',
        body: '서울 단기 여행은 기후동행카드(1~7일권) 또는 티머니(T-money)가 편리합니다. KTX·SRT와 고속버스는 주말·성수기에 사전 예매를 권장합니다.',
      },
      {
        id: 'maps',
        label: '지도 · 길찾기',
        body: '국내 도보·대중교통 길찾기는 네이버 지도와 카카오맵이 가장 정확하며, 각 장소 상세 화면에서 바로 연결할 수 있습니다.',
      },
      {
        id: 'payment',
        label: '결제 · 면세',
        body: '카드 결제가 보편적이며, 전통시장이나 노점에서는 소액 현금이나 계좌이체가 필요할 수 있습니다. 사후면세(Tax Refund) 가맹점에서는 여권을 제시하세요.',
      },
      {
        id: 'season',
        label: '시즌 · 복장',
        body: '봄·가을은 일교차가 크고, 7~8월 장마·무더위와 12~2월 한파에는 계절별 외투·우산을 챙기는 것이 좋습니다.',
      },
    ],
  },
  en: {
    title: 'Travel Tips',
    subtitle: 'Transit Cards, Local Maps, Payments & Seasons',
    items: [
      {
        id: 'transit',
        label: 'Transit & Rail',
        body: 'Use T-money or Seoul Climate Card short-term passes for subways and buses. Book KTX/SRT intercity rail seats early on weekends.',
      },
      {
        id: 'maps',
        label: 'Navigation Apps',
        body: 'NAVER Map and KakaoMap provide the most accurate walking and transit routes inside Korea and are linked on every place card.',
      },
      {
        id: 'payment',
        label: 'Cards & Tax Refund',
        body: 'Cards are accepted almost everywhere; keep small KRW cash for traditional markets. Present your passport at Tax Free shops.',
      },
      {
        id: 'season',
        label: 'Seasons',
        body: 'Expect crisp temperatures in spring and autumn, humid monsoon rains in July–August, and sub-zero winds in winter.',
      },
    ],
  },
  ja: {
    title: '旅行のヒント',
    subtitle: '交通カード・地図アプリ・決済・季節ガイド',
    items: [
      {
        id: 'transit',
        label: '交通カード・KTX',
        body: 'ソウル滞在は気候同行カードやT-moneyが便利です。KTXなどの高速鉄道は週末や連休前に事前予約をおすすめします。',
      },
      {
        id: 'maps',
        label: '地図アプリ',
        body: '韓国内の徒歩・乗換案内はNAVERマップやKakaoMapが正確です。各スポット詳細から直接開けます。',
      },
      {
        id: 'payment',
        label: '決済・免税',
        body: 'カード決済が主流ですが、伝統市場では少額の現金があると安心です。免税対象店ではパスポートをご提示ください。',
      },
      {
        id: 'season',
        label: '季節のポイント',
        body: '春・秋は寒暖差に注意し、夏は雨具と暑さ対策、冬は防寒具を用意しましょう。',
      },
    ],
  },
  es: {
    title: 'Consejos de viaje',
    subtitle: 'Transporte, Mapas Locales, Pagos y Clima',
    items: [
      {
        id: 'transit',
        label: 'Transporte y KTX',
        body: 'Usa T-money o la Climate Card en Seúl para metro y autobús. Reserva con antelación los trenes KTX los fines de semana.',
      },
      {
        id: 'maps',
        label: 'Mapas Locales',
        body: 'NAVER Map y KakaoMap ofrecen las rutas a pie y en metro más precisas en Corea y están enlazados en cada ficha.',
      },
      {
        id: 'payment',
        label: 'Pagos y Tax Free',
        body: 'Las tarjetas se aceptan en casi todo el país; lleva algo de efectivo para mercados tradicionales.',
      },
      {
        id: 'season',
        label: 'Temporadas',
        body: 'Lleva capas en primavera y otoño, paraguas en verano monzónico y abrigo térmico en invierno.',
      },
    ],
  },
  zh: {
    title: '旅行贴士',
    subtitle: '交通卡 · 本地地图 · 支付退税 · 季节穿搭',
    items: [
      {
        id: 'transit',
        label: '交通卡 · 高铁',
        body: '在首尔可使用气候同行卡或 T-money 乘地铁公交；周末乘坐 KTX 高铁建议提前预订。',
      },
      {
        id: 'maps',
        label: '导航应用',
        body: '韩国境内步行与公交导航推荐使用 NAVER 地图和 KakaoMap，每个景点详情页均可一键跳转。',
      },
      {
        id: 'payment',
        label: '支付 · 退税',
        body: '刷卡十分普及，传统市场建议准备少量韩元现金。支持退税的门店请出示护照。',
      },
      {
        id: 'season',
        label: '季节提示',
        body: '春秋昼夜温差较大，7–8月雨季需备雨具，冬季注意防风保暖。',
      },
    ],
  },
  ru: {
    title: 'Советы путешественникам',
    subtitle: 'Транспорт · Карты · Оплата · Сезоны',
    items: [
      {
        id: 'transit',
        label: 'Транспорт и KTX',
        body: 'Для метро и автобусов удобны карты T-money или Climate Card в Сеуле. Билеты на KTX на выходные лучше брать заранее.',
      },
      {
        id: 'maps',
        label: 'Навигация',
        body: 'В Корее точнее всего работают NAVER Map и KakaoMap — ссылки на них есть в карточке каждого места.',
      },
      {
        id: 'payment',
        label: 'Оплата и Tax Free',
        body: 'Карты принимают почти везде, но для рынков пригодятся наличные. Для возврата налога держите при себе паспорт.',
      },
      {
        id: 'season',
        label: 'Сезоны',
        body: 'Весной и осенью берите многослойную одежду, летом — зонт, а зимой — тёплую ветрозащитную куртку.',
      },
    ],
  },
};
