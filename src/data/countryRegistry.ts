import type { CountryCode, PlaceItem, ProvinceItem } from '../types/kroute.ts';
import { PROVINCES_PART_1 } from './provincesPart1.ts';
import { PROVINCES_PART_2 } from './provincesPart2.ts';
import { RUSSIA_PROVINCE_BUNDLES } from './russiaPlaces.ts';

export type CountryAvailability = 'active' | 'coming-soon';

export interface CountryRegistryEntry {
  code: CountryCode;
  availability: CountryAvailability;
  defaultProvinceId: string | null;
  provinces: ProvinceItem[];
  places: PlaceItem[];
}

const koreanBundles = [...PROVINCES_PART_1, ...PROVINCES_PART_2];

const koreaProvinces: ProvinceItem[] = koreanBundles.map(({ province }) => ({
  ...province,
  countryCode: 'KR',
}));
const koreaPlaces: PlaceItem[] = koreanBundles.flatMap(({ places }) =>
  places.map((place) => ({ ...place, countryCode: 'KR' }))
);

const russiaProvinces: ProvinceItem[] = RUSSIA_PROVINCE_BUNDLES.map(({ province }) => ({
  ...province,
  countryCode: 'RU',
}));
const russiaPlaces: PlaceItem[] = RUSSIA_PROVINCE_BUNDLES.flatMap(({ places }) =>
  places.map((place) => ({ ...place, countryCode: 'RU' }))
);

/**
 * Single source of truth for country availability and destination catalogs.
 * Add a new country by adding its data bundle and one registry entry. A
 * coming-soon country intentionally exposes empty arrays rather than falling
 * back to another country's attractions.
 */
export const COUNTRY_REGISTRY: Record<CountryCode, CountryRegistryEntry> = {
  KR: {
    code: 'KR',
    availability: 'active',
    defaultProvinceId: 'SEOUL',
    provinces: koreaProvinces,
    places: koreaPlaces,
  },
  RU: {
    code: 'RU',
    availability: 'active',
    defaultProvinceId: 'RU_MOSCOW',
    provinces: russiaProvinces,
    places: russiaPlaces,
  },
  JP: {
    code: 'JP',
    availability: 'coming-soon',
    defaultProvinceId: null,
    provinces: [],
    places: [],
  },
};

export const ACTIVE_COUNTRY_CODES = (Object.values(COUNTRY_REGISTRY)
  .filter((country) => country.availability === 'active')
  .map((country) => country.code)) as CountryCode[];

export function getCountryRegistryEntry(country: CountryCode): CountryRegistryEntry {
  return COUNTRY_REGISTRY[country];
}
