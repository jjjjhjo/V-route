import { MACAU_PROVINCE_BUNDLES, MACAU_GUIDE_BY_LANG } from './moData.ts';
import type { PlaceItem, ProvinceItem } from '../../types/kroute.ts';

export interface MacauCatalogBundle {
  code: 'MO';
  defaultProvinceId: string;
  provinces: ProvinceItem[];
  places: PlaceItem[];
  guideByLang: typeof MACAU_GUIDE_BY_LANG;
}

export const MO_CATALOG: MacauCatalogBundle = {
  code: 'MO',
  defaultProvinceId: 'MO_OLDTOWN',
  provinces: MACAU_PROVINCE_BUNDLES.map(({ province }) => ({ ...province, countryCode: 'MO' })),
  places: MACAU_PROVINCE_BUNDLES.flatMap(({ places }) =>
    places.map((place) => ({ ...place, countryCode: 'MO' }))
  ),
  guideByLang: MACAU_GUIDE_BY_LANG,
};
