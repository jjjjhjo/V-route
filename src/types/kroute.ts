/** Shared domain types for V.ROUTE country data, exploration and itinerary flows. */
export type CountryCode = 'KR' | 'RU' | 'JP' | 'SG' | 'HK' | 'MO' | 'TW' | 'TH' | 'VN' | 'PH' | 'AU' | 'FR' | 'IT';
export type LanguageCode = 'ko' | 'en' | 'ja' | 'es' | 'zh' | 'ru';
export type ContinentGroup = 'EAST_ASIA' | 'SOUTHEAST_ASIA' | 'EURASIA_EUROPE' | 'OCEANIA';
export type TabName = 'explore' | 'route' | 'saved' | 'share';
export type ExploreStage = 'overview' | 'city';
export type MapProvider = 'google' | 'naver' | 'kakao' | 'yandex' | 'apple' | 'osm';

export interface LocalizedText {
  ko: string;
  en: string;
  ja: string;
  es: string;
  zh: string;
  ru: string;
}

export interface ProvinceHub {
  id: string;
  name: LocalizedText;
  index: number;
}

export interface ProvinceItem {
  id: string;
  countryCode?: CountryCode;
  name: LocalizedText;
  pinLat: number;
  pinLng: number;
  hubs: ProvinceHub[];
}

/** Canonical place shape shared by all country catalogs and UI components. */
export interface Place {
  id: string;
  countryCode?: CountryCode;
  provinceCode: string;
  cityCode: string;
  cityKo: string;
  cityEn: string;
  name: LocalizedText;
  nameKo: string;
  nameEn: string;
  category: LocalizedText;
  highlight: LocalizedText;
  description?: LocalizedText;
  highlights?: LocalizedText;
  access?: LocalizedText;
  localTip?: LocalizedText | string;
  transit?: string;
  wikiTitle?: string;
  address: string;
  addressEn: string;
  hours: string;
  price: string;
  durationMinutes: number;
  photos: string[];
  lat: number;
  lng: number;
  city: string;
  district: string;
  searchQuery: string;
  searchQueryEn: string;
  hubIndex: number;
  placeIndex: number;
  image?: string;
  imageUrl?: string;
  photo?: string;
  thumbnail?: string;
  isCafe?: boolean;
}

export type PlaceItem = Place;

export interface GeoBounds {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
}

export interface RouteStop {
  placeId: string;
  note: string;
  place?: Place;
}

export interface RouteDay {
  id: string;
  stops: RouteStop[];
}

export interface PersistedPlannerState {
  lang: LanguageCode;
  country?: CountryCode;
  days: RouteDay[];
  savedIds: string[];
  activeDayIdx: number;
  nextDayId: number;
  tripStartDate: string;
}

export interface CuratedRouteDaySpec {
  placeIds: string[];
}

export interface CuratedRoute {
  id: string;
  countryCode?: CountryCode;
  regionKey: string;
  regionLabel: LocalizedText;
  durationLabel: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  days: CuratedRouteDaySpec[];
}

export interface RouteSegment {
  fromPlaceId: string;
  toPlaceId: string;
  distanceKm: number;
  durationMinutes: number;
  isIntercity: boolean;
}

/** Translation dictionary used by the existing UI copy catalog. */
export interface CopyDictionary {
  [key: string]: string;
  hourUnit: string;
  minUnit: string;
}

export interface TravelGuideItem {
  id: string;
  label: string;
  body: string;
}

export interface CountryTravelGuide {
  title: string;
  subtitle: string;
  items: TravelGuideItem[];
}
