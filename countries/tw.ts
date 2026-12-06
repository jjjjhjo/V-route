import { TAIWAN_PROVINCE_BUNDLES, TAIWAN_GUIDE_BY_LANG } from './twData.ts';
import type { PlaceItem, ProvinceItem } from '../../types/kroute.ts';

export interface TaiwanCatalogBundle {
  code: 'TW';
  defaultProvinceId: string;
  provinces: ProvinceItem[];
  places: PlaceItem[];
  guideByLang: typeof TAIWAN_GUIDE_BY_LANG;
}

export const TW_CATALOG: TaiwanCatalogBundle = {
  code: 'TW',
  defaultProvinceId: 'TW_TAIPEI',
  provinces: TAIWAN_PROVINCE_BUNDLES.map(({ province }) => ({ ...province, countryCode: 'TW' })),
  places: TAIWAN_PROVINCE_BUNDLES.flatMap(({ places }) =>
    places.map((place) => ({ ...place, countryCode: 'TW' }))
  ),
  guideByLang: TAIWAN_GUIDE_BY_LANG,
};
