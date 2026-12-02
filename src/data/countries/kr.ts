import { PROVINCES_PART_1 } from '../provincesPart1.ts';
import { PROVINCES_PART_2 } from '../provincesPart2.ts';
import type { PlaceItem, ProvinceItem } from '../../types/kroute.ts';

export interface CountryCatalogBundle {
  code: 'KR';
  defaultProvinceId: string;
  provinces: ProvinceItem[];
  places: PlaceItem[];
}

const bundles = [...PROVINCES_PART_1, ...PROVINCES_PART_2];

export const KR_CATALOG: CountryCatalogBundle = {
  code: 'KR',
  defaultProvinceId: 'SEOUL',
  provinces: bundles.map(({ province }) => ({ ...province, countryCode: 'KR' })),
  places: bundles.flatMap(({ places }) =>
    places.map((place) => ({ ...place, countryCode: 'KR' }))
  ),
};
