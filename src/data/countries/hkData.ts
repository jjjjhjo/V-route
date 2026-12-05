import type { Place, ProvinceItem } from '../../types/kroute.ts';
import { HONG_KONG_GUIDE_BY_LANG } from '../countryGuides.ts';
import { HK_PROVINCES_DEF, makeHkPlace, type HkPlaceSpec } from './hkBuilder.ts';
import { HK_CENTRAL_SPECS } from './hkRegions/central.ts';
import { HK_WANCHAI_SPECS } from './hkRegions/wanchai.ts';
import { HK_TST_SPECS } from './hkRegions/tst.ts';
import { HK_MONGKOK_SPECS } from './hkRegions/mongkok.ts';
import { HK_SOUTH_SPECS } from './hkRegions/south.ts';
import { HK_LANTAU_SPECS } from './hkRegions/lantau.ts';

export { HONG_KONG_GUIDE_BY_LANG };

export interface HongKongProvinceBundle {
  province: ProvinceItem;
  places: Place[];
}

const SPECS_BY_PROVINCE: Record<string, HkPlaceSpec[]> = {
  HK_CENTRAL: HK_CENTRAL_SPECS,
  HK_WANCHAI: HK_WANCHAI_SPECS,
  HK_TST: HK_TST_SPECS,
  HK_MONGKOK: HK_MONGKOK_SPECS,
  HK_SOUTH: HK_SOUTH_SPECS,
  HK_LANTAU: HK_LANTAU_SPECS,
};

export const HONG_KONG_PROVINCE_BUNDLES: HongKongProvinceBundle[] = HK_PROVINCES_DEF.map((province) => {
  const specs = SPECS_BY_PROVINCE[province.id] ?? [];
  return {
    province,
    places: specs.map((spec, idx) => makeHkPlace(spec, idx)),
  };
});

export const HONG_KONG_PROVINCES: ProvinceItem[] = HONG_KONG_PROVINCE_BUNDLES.map((bundle) => bundle.province);
export const HONG_KONG_PLACES: Place[] = HONG_KONG_PROVINCE_BUNDLES.flatMap((bundle) => bundle.places);
