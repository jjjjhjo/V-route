import { PHILIPPINES_PROVINCE_BUNDLES, PHILIPPINES_GUIDE_BY_LANG } from './phData.ts';
import type { PlaceItem, ProvinceItem } from '../../types/kroute.ts';

export interface PhilippinesCatalogBundle {
  code: 'PH';
  defaultProvinceId: string;
  provinces: ProvinceItem[];
  places: PlaceItem[];
  guideByLang: typeof PHILIPPINES_GUIDE_BY_LANG;
}

export const PH_CATALOG: PhilippinesCatalogBundle = {
  code: 'PH',
  defaultProvinceId: 'PH_CEBU',
  provinces: PHILIPPINES_PROVINCE_BUNDLES.map(({ province }) => ({ ...province, countryCode: 'PH' })),
  places: PHILIPPINES_PROVINCE_BUNDLES.flatMap(({ places }) =>
    places.map((place) => ({ ...place, countryCode: 'PH' }))
  ),
  guideByLang: PHILIPPINES_GUIDE_BY_LANG,
};
