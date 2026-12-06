import { VIETNAM_PROVINCE_BUNDLES, VIETNAM_GUIDE_BY_LANG } from './vnData.ts';
import type { PlaceItem, ProvinceItem } from '../../types/kroute.ts';

export interface VietnamCatalogBundle {
  code: 'VN';
  defaultProvinceId: string;
  provinces: ProvinceItem[];
  places: PlaceItem[];
  guideByLang: typeof VIETNAM_GUIDE_BY_LANG;
}

export const VN_CATALOG: VietnamCatalogBundle = {
  code: 'VN',
  defaultProvinceId: 'VN_DANANG',
  provinces: VIETNAM_PROVINCE_BUNDLES.map(({ province }) => ({ ...province, countryCode: 'VN' })),
  places: VIETNAM_PROVINCE_BUNDLES.flatMap(({ places }) =>
    places.map((place) => ({ ...place, countryCode: 'VN' }))
  ),
  guideByLang: VIETNAM_GUIDE_BY_LANG,
};
