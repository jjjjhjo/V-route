import { THAILAND_PROVINCE_BUNDLES, THAILAND_GUIDE_BY_LANG } from './thData.ts';
import type { PlaceItem, ProvinceItem } from '../../types/kroute.ts';

export interface ThailandCatalogBundle {
  code: 'TH';
  defaultProvinceId: string;
  provinces: ProvinceItem[];
  places: PlaceItem[];
  guideByLang: typeof THAILAND_GUIDE_BY_LANG;
}

export const TH_CATALOG: ThailandCatalogBundle = {
  code: 'TH',
  defaultProvinceId: 'TH_BANGKOK',
  provinces: THAILAND_PROVINCE_BUNDLES.map(({ province }) => ({ ...province, countryCode: 'TH' })),
  places: THAILAND_PROVINCE_BUNDLES.flatMap(({ places }) =>
    places.map((place) => ({ ...place, countryCode: 'TH' }))
  ),
  guideByLang: THAILAND_GUIDE_BY_LANG,
};
