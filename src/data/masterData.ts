import type { CountryCode, LanguageCode, PlaceItem, ProvinceItem } from '../types/kroute.ts';
import { COUNTRY_REGISTRY } from './countryRegistry.ts';

export const K_ROUTE_META = {
  version: '1.2.0',
  verifiedDate: '2026-11-29',
  sources: ['NAVER Map', 'KakaoMap', 'NAVER Travel Blog', 'Korea Tourism Data'],
  excludes: [],
  totalProvinces: 17,
} as const;

export const PROVINCES: ProvinceItem[] = COUNTRY_REGISTRY.KR.provinces;
export const PLACES: PlaceItem[] = COUNTRY_REGISTRY.KR.places;
export const RUSSIA_PROVINCES: ProvinceItem[] = COUNTRY_REGISTRY.RU.provinces;
export const RUSSIA_PLACES: PlaceItem[] = COUNTRY_REGISTRY.RU.places;
export const ALL_PROVINCES: ProvinceItem[] = [
  ...COUNTRY_REGISTRY.KR.provinces,
  ...COUNTRY_REGISTRY.RU.provinces,
];
export const ALL_PLACES: PlaceItem[] = [
  ...COUNTRY_REGISTRY.KR.places,
  ...COUNTRY_REGISTRY.RU.places,
];

export function getCountryCodeForProvince(provinceId: string): CountryCode {
  for (const country of Object.values(COUNTRY_REGISTRY)) {
    if (country.provinces.some((province) => province.id === provinceId)) return country.code;
  }
  const prefix = provinceId.slice(0, 2) as CountryCode;
  return prefix in COUNTRY_REGISTRY ? prefix : 'KR';
}

export function getCountryCodeForPlace(
  place: Pick<PlaceItem, 'countryCode' | 'provinceCode'>
): CountryCode {
  if (place.countryCode) return place.countryCode;
  return getCountryCodeForProvince(place.provinceCode);
}

export function getProvincesByCountry(country: CountryCode): ProvinceItem[] {
  return COUNTRY_REGISTRY[country].provinces;
}

export function getPlacesByCountry(country: CountryCode): PlaceItem[] {
  return COUNTRY_REGISTRY[country].places;
}

export function getPlace(id: string): PlaceItem | undefined {
  return ALL_PLACES.find((place) => place.id === id);
}

export function getProvince(id: string): ProvinceItem {
  return ALL_PROVINCES.find((province) => province.id === id) || PROVINCES[0];
}

export function getProvinceLabel(province: ProvinceItem, lang: LanguageCode): string {
  return province.name[lang] || province.name.en;
}

export function getHubLabel(cityId: string, hubId: string, lang: LanguageCode): string {
  const province = getProvince(cityId);
  const hub = province.hubs.find((item) => item.id === hubId);
  return hub ? hub.name[lang] || hub.name.en : hubId;
}

export function getPlaceName(place: PlaceItem, lang: LanguageCode): string {
  return place.name[lang] || place.name.en;
}

export function getPlaceSecondaryName(place: PlaceItem, lang: LanguageCode): string {
  return lang === 'ko' ? place.name.en : place.name.ko;
}

export function getPlaceCategory(place: PlaceItem, lang: LanguageCode): string {
  return place.category[lang] || place.category.en;
}

export function getPlaceHighlight(place: PlaceItem, lang: LanguageCode): string {
  return place.highlight[lang] || place.highlight.en;
}
