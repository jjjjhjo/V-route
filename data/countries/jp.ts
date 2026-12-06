import { JAPAN_PROVINCE_BUNDLES, JAPAN_GUIDE_BY_LANG } from './jpData.ts';
import type { PlaceItem, ProvinceItem } from '../../types/kroute.ts';

export interface JapanCatalogBundle {
  code: 'JP';
  defaultProvinceId: string;
  provinces: ProvinceItem[];
  places: PlaceItem[];
  guideByLang: typeof JAPAN_GUIDE_BY_LANG;
}

export const JP_CATALOG: JapanCatalogBundle = {
  code: 'JP',
  defaultProvinceId: 'JP_TOKYO',
  provinces: JAPAN_PROVINCE_BUNDLES.map(({ province }) => ({ ...province, countryCode: 'JP' })),
  places: JAPAN_PROVINCE_BUNDLES.flatMap(({ places }) =>
    places.map((place) => ({ ...place, countryCode: 'JP' }))
  ),
  guideByLang: JAPAN_GUIDE_BY_LANG,
};
