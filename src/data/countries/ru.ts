import { RUSSIA_PROVINCE_BUNDLES, RUSSIA_GUIDE_BY_LANG } from '../russiaPlaces.ts';
import type { PlaceItem, ProvinceItem } from '../../types/kroute.ts';

export interface RussiaCatalogBundle {
  code: 'RU';
  defaultProvinceId: string;
  provinces: ProvinceItem[];
  places: PlaceItem[];
  guideByLang: typeof RUSSIA_GUIDE_BY_LANG;
}

export const RU_CATALOG: RussiaCatalogBundle = {
  code: 'RU',
  defaultProvinceId: 'RU_MOSCOW',
  provinces: RUSSIA_PROVINCE_BUNDLES.map(({ province }) => ({ ...province, countryCode: 'RU' })),
  places: RUSSIA_PROVINCE_BUNDLES.flatMap(({ places }) =>
    places.map((place) => ({ ...place, countryCode: 'RU' }))
  ),
  guideByLang: RUSSIA_GUIDE_BY_LANG,
};
