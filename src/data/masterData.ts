import type { CountryCode, LanguageCode, PlaceItem, ProvinceItem } from '../types/kroute.ts';
import {
  COUNTRY_REGISTRY,
  ensureAllCountriesLoaded,
  ensureCountriesForIds,
  ensureCountryLoaded,
  isCountryLoaded,
  subscribeCountryRegistry,
} from './countryRegistry.ts';

export const K_ROUTE_META = {
  version: '1.2.0',
  verifiedDate: '2026-11-29',
  sources: ['NAVER Map', 'KakaoMap', 'NAVER Travel Blog', 'Korea Tourism Data'],
  excludes: [],
  totalProvinces: 17,
} as const;

export const PROVINCES: ProvinceItem[] = [];
export const PLACES: PlaceItem[] = [];
export const RUSSIA_PROVINCES: ProvinceItem[] = [];
export const RUSSIA_PLACES: PlaceItem[] = [];
export const JAPAN_PROVINCES: ProvinceItem[] = [];
export const JAPAN_PLACES: PlaceItem[] = [];
export const SINGAPORE_PROVINCES: ProvinceItem[] = [];
export const SINGAPORE_PLACES: PlaceItem[] = [];
export const HONG_KONG_PROVINCES: ProvinceItem[] = [];
export const HONG_KONG_PLACES: PlaceItem[] = [];
export const MACAU_PROVINCES: ProvinceItem[] = [];
export const MACAU_PLACES: PlaceItem[] = [];
export const TAIWAN_PROVINCES: ProvinceItem[] = [];
export const TAIWAN_PLACES: PlaceItem[] = [];
export const THAILAND_PROVINCES: ProvinceItem[] = [];
export const THAILAND_PLACES: PlaceItem[] = [];
export const VIETNAM_PROVINCES: ProvinceItem[] = [];
export const VIETNAM_PLACES: PlaceItem[] = [];
export const PHILIPPINES_PROVINCES: ProvinceItem[] = [];
export const PHILIPPINES_PLACES: PlaceItem[] = [];
export const AUSTRALIA_PROVINCES: ProvinceItem[] = [];
export const AUSTRALIA_PLACES: PlaceItem[] = [];
export const FRANCE_PROVINCES: ProvinceItem[] = [];
export const FRANCE_PLACES: PlaceItem[] = [];
export const ITALY_PROVINCES: ProvinceItem[] = [];
export const ITALY_PLACES: PlaceItem[] = [];
export const ALL_PROVINCES: ProvinceItem[] = [];
export const ALL_PLACES: PlaceItem[] = [];

function syncExportedArrays() {
  PROVINCES.splice(0, PROVINCES.length, ...COUNTRY_REGISTRY.KR.provinces);
  PLACES.splice(0, PLACES.length, ...COUNTRY_REGISTRY.KR.places);
  RUSSIA_PROVINCES.splice(0, RUSSIA_PROVINCES.length, ...COUNTRY_REGISTRY.RU.provinces);
  RUSSIA_PLACES.splice(0, RUSSIA_PLACES.length, ...COUNTRY_REGISTRY.RU.places);
  JAPAN_PROVINCES.splice(0, JAPAN_PROVINCES.length, ...COUNTRY_REGISTRY.JP.provinces);
  JAPAN_PLACES.splice(0, JAPAN_PLACES.length, ...COUNTRY_REGISTRY.JP.places);
  SINGAPORE_PROVINCES.splice(0, SINGAPORE_PROVINCES.length, ...COUNTRY_REGISTRY.SG.provinces);
  SINGAPORE_PLACES.splice(0, SINGAPORE_PLACES.length, ...COUNTRY_REGISTRY.SG.places);
  HONG_KONG_PROVINCES.splice(0, HONG_KONG_PROVINCES.length, ...COUNTRY_REGISTRY.HK.provinces);
  HONG_KONG_PLACES.splice(0, HONG_KONG_PLACES.length, ...COUNTRY_REGISTRY.HK.places);
  MACAU_PROVINCES.splice(0, MACAU_PROVINCES.length, ...COUNTRY_REGISTRY.MO.provinces);
  MACAU_PLACES.splice(0, MACAU_PLACES.length, ...COUNTRY_REGISTRY.MO.places);
  TAIWAN_PROVINCES.splice(0, TAIWAN_PROVINCES.length, ...COUNTRY_REGISTRY.TW.provinces);
  TAIWAN_PLACES.splice(0, TAIWAN_PLACES.length, ...COUNTRY_REGISTRY.TW.places);
  THAILAND_PROVINCES.splice(0, THAILAND_PROVINCES.length, ...COUNTRY_REGISTRY.TH.provinces);
  THAILAND_PLACES.splice(0, THAILAND_PLACES.length, ...COUNTRY_REGISTRY.TH.places);
  VIETNAM_PROVINCES.splice(0, VIETNAM_PROVINCES.length, ...COUNTRY_REGISTRY.VN.provinces);
  VIETNAM_PLACES.splice(0, VIETNAM_PLACES.length, ...COUNTRY_REGISTRY.VN.places);
  PHILIPPINES_PROVINCES.splice(0, PHILIPPINES_PROVINCES.length, ...COUNTRY_REGISTRY.PH.provinces);
  PHILIPPINES_PLACES.splice(0, PHILIPPINES_PLACES.length, ...COUNTRY_REGISTRY.PH.places);
  AUSTRALIA_PROVINCES.splice(0, AUSTRALIA_PROVINCES.length, ...COUNTRY_REGISTRY.AU.provinces);
  AUSTRALIA_PLACES.splice(0, AUSTRALIA_PLACES.length, ...COUNTRY_REGISTRY.AU.places);
  FRANCE_PROVINCES.splice(0, FRANCE_PROVINCES.length, ...COUNTRY_REGISTRY.FR.provinces);
  FRANCE_PLACES.splice(0, FRANCE_PLACES.length, ...COUNTRY_REGISTRY.FR.places);
  ITALY_PROVINCES.splice(0, ITALY_PROVINCES.length, ...COUNTRY_REGISTRY.IT.provinces);
  ITALY_PLACES.splice(0, ITALY_PLACES.length, ...COUNTRY_REGISTRY.IT.places);
  ALL_PROVINCES.splice(
    0,
    ALL_PROVINCES.length,
    ...COUNTRY_REGISTRY.KR.provinces,
    ...COUNTRY_REGISTRY.RU.provinces,
    ...COUNTRY_REGISTRY.JP.provinces,
    ...COUNTRY_REGISTRY.SG.provinces,
    ...COUNTRY_REGISTRY.HK.provinces,
    ...COUNTRY_REGISTRY.MO.provinces,
    ...COUNTRY_REGISTRY.TW.provinces,
    ...COUNTRY_REGISTRY.TH.provinces,
    ...COUNTRY_REGISTRY.VN.provinces,
    ...COUNTRY_REGISTRY.PH.provinces,
    ...COUNTRY_REGISTRY.AU.provinces,
    ...COUNTRY_REGISTRY.FR.provinces,
    ...COUNTRY_REGISTRY.IT.provinces
  );
  ALL_PLACES.splice(
    0,
    ALL_PLACES.length,
    ...COUNTRY_REGISTRY.KR.places,
    ...COUNTRY_REGISTRY.RU.places,
    ...COUNTRY_REGISTRY.JP.places,
    ...COUNTRY_REGISTRY.SG.places,
    ...COUNTRY_REGISTRY.HK.places,
    ...COUNTRY_REGISTRY.MO.places,
    ...COUNTRY_REGISTRY.TW.places,
    ...COUNTRY_REGISTRY.TH.places,
    ...COUNTRY_REGISTRY.VN.places,
    ...COUNTRY_REGISTRY.PH.places,
    ...COUNTRY_REGISTRY.AU.places,
    ...COUNTRY_REGISTRY.FR.places,
    ...COUNTRY_REGISTRY.IT.places
  );
}

subscribeCountryRegistry(syncExportedArrays);

export { ensureCountryLoaded, ensureAllCountriesLoaded, ensureCountriesForIds, isCountryLoaded };

export function inferCountryCodeFromId(id: string): CountryCode {
  if (id.startsWith('RU_') || id.startsWith('ru-')) return 'RU';
  if (id.startsWith('JP_') || id.startsWith('jp-')) return 'JP';
  if (id.startsWith('SG_') || id.startsWith('sg-')) return 'SG';
  if (id.startsWith('HK_') || id.startsWith('hk-')) return 'HK';
  if (id.startsWith('MO_') || id.startsWith('mo-')) return 'MO';
  if (id.startsWith('TW_') || id.startsWith('tw-')) return 'TW';
  if (id.startsWith('TH_') || id.startsWith('th-')) return 'TH';
  if (id.startsWith('VN_') || id.startsWith('vn-')) return 'VN';
  if (id.startsWith('PH_') || id.startsWith('ph-')) return 'PH';
  if (id.startsWith('AU_') || id.startsWith('au-')) return 'AU';
  if (id.startsWith('FR_') || id.startsWith('fr-')) return 'FR';
  if (id.startsWith('IT_') || id.startsWith('it-')) return 'IT';
  return 'KR';
}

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
  const hinted = inferCountryCodeFromId(id);
  const direct = COUNTRY_REGISTRY[hinted].places.find((place) => place.id === id);
  if (direct) return direct;
  for (const entry of Object.values(COUNTRY_REGISTRY)) {
    const match = entry.places.find((place) => place.id === id);
    if (match) return match;
  }
  return undefined;
}

export function getProvince(id: string): ProvinceItem {
  const hinted = inferCountryCodeFromId(id);
  const direct = COUNTRY_REGISTRY[hinted].provinces.find((province) => province.id === id);
  if (direct) return direct;
  for (const entry of Object.values(COUNTRY_REGISTRY)) {
    const match = entry.provinces.find((province) => province.id === id);
    if (match) return match;
  }
  return (
    COUNTRY_REGISTRY.KR.provinces[0] ||
    COUNTRY_REGISTRY.RU.provinces[0] ||
    COUNTRY_REGISTRY.JP.provinces[0] || {
      id,
      countryCode: hinted,
      name: { ko: id, en: id, ja: id, es: id, zh: id, ru: id },
      pinLat: 37.5665,
      pinLng: 126.978,
      hubs: [],
    }
  );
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

export function getPlaceDescription(place: PlaceItem, lang: LanguageCode): string {
  if (place.description) {
    return place.description[lang] || place.description.en || getPlaceHighlight(place, lang);
  }
  return getPlaceHighlight(place, lang);
}

export function getPlaceHighlights(place: PlaceItem, lang: LanguageCode): string {
  if (!place.highlights) return '';
  return place.highlights[lang] || place.highlights.en || '';
}

export function getPlaceAccess(place: PlaceItem, lang: LanguageCode): string {
  if (place.access) {
    return place.access[lang] || place.access.en || '';
  }
  return place.transit || '';
}

export function getPlaceLocalTip(place: PlaceItem, lang: LanguageCode): string {
  if (!place.localTip) return '';
  if (typeof place.localTip === 'string') return place.localTip;
  return place.localTip[lang] || place.localTip.en || '';
}

