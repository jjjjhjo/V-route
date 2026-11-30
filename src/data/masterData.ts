import type { LanguageCode, PlaceItem, ProvinceItem } from '../types/kroute.ts';
import { PROVINCES_PART_1 } from './provincesPart1.ts';
import { PROVINCES_PART_2 } from './provincesPart2.ts';

export const K_ROUTE_META = {
  version: '1.2.0',
  verifiedDate: '2026-11-29',
  sources: ['NAVER Map', 'KakaoMap', 'NAVER Travel Blog', 'Korea Tourism Data'],
  excludes: [],
  totalProvinces: 17,
} as const;

const ALL_BUNDLES = [...PROVINCES_PART_1, ...PROVINCES_PART_2];

export const PROVINCES: ProvinceItem[] = ALL_BUNDLES.map((bundle) => bundle.province);

export const PLACES: PlaceItem[] = ALL_BUNDLES.flatMap((bundle) => bundle.places);

export function getPlace(id: string): PlaceItem | undefined {
  return PLACES.find((place) => place.id === id);
}

export function getProvince(id: string): ProvinceItem {
  return PROVINCES.find((province) => province.id === id) || PROVINCES[0];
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
