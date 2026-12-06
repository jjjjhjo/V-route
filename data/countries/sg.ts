import { SINGAPORE_PROVINCE_BUNDLES, SINGAPORE_GUIDE_BY_LANG } from './sgData.ts';
import type { PlaceItem, ProvinceItem } from '../../types/kroute.ts';

export interface SingaporeCatalogBundle {
  code: 'SG';
  defaultProvinceId: string;
  provinces: ProvinceItem[];
  places: PlaceItem[];
  guideByLang: typeof SINGAPORE_GUIDE_BY_LANG;
}

export const SG_CATALOG: SingaporeCatalogBundle = {
  code: 'SG',
  defaultProvinceId: 'SG_MARINA',
  provinces: SINGAPORE_PROVINCE_BUNDLES.map(({ province }) => ({ ...province, countryCode: 'SG' })),
  places: SINGAPORE_PROVINCE_BUNDLES.flatMap(({ places }) =>
    places.map((place) => ({ ...place, countryCode: 'SG' }))
  ),
  guideByLang: SINGAPORE_GUIDE_BY_LANG,
};
