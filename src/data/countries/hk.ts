import { HONG_KONG_PROVINCE_BUNDLES, HONG_KONG_GUIDE_BY_LANG } from './hkData.ts';
import type { PlaceItem, ProvinceItem } from '../../types/kroute.ts';

export interface HongKongCatalogBundle {
  code: 'HK';
  defaultProvinceId: string;
  provinces: ProvinceItem[];
  places: PlaceItem[];
  guideByLang: typeof HONG_KONG_GUIDE_BY_LANG;
}

export const HK_CATALOG: HongKongCatalogBundle = {
  code: 'HK',
  defaultProvinceId: 'HK_CENTRAL',
  provinces: HONG_KONG_PROVINCE_BUNDLES.map(({ province }) => ({ ...province, countryCode: 'HK' })),
  places: HONG_KONG_PROVINCE_BUNDLES.flatMap(({ places }) =>
    places.map((place) => ({ ...place, countryCode: 'HK' }))
  ),
  guideByLang: HONG_KONG_GUIDE_BY_LANG,
};
