import type { Place, ProvinceItem } from '../../types/kroute.ts';
import { MACAU_GUIDE_BY_LANG } from '../countryGuides.ts';
import { MO_PROVINCES_DEF, makeMoPlace, type MoPlaceSpec } from './moBuilder.ts';
import { MO_OLDTOWN_SPECS } from './moRegions/oldtown.ts';
import { MO_HARBOUR_SPECS } from './moRegions/harbour.ts';
import { MO_TAIPA_SPECS } from './moRegions/taipa.ts';
import { MO_COTAI_SPECS } from './moRegions/cotai.ts';

export { MACAU_GUIDE_BY_LANG };

export interface MacauProvinceBundle {
  province: ProvinceItem;
  places: Place[];
}

const SPECS_BY_PROVINCE: Record<string, MoPlaceSpec[]> = {
  MO_OLDTOWN: MO_OLDTOWN_SPECS,
  MO_HARBOUR: MO_HARBOUR_SPECS,
  MO_TAIPA: MO_TAIPA_SPECS,
  MO_COTAI: MO_COTAI_SPECS,
};

export const MACAU_PROVINCE_BUNDLES: MacauProvinceBundle[] = MO_PROVINCES_DEF.map((province) => {
  const specs = SPECS_BY_PROVINCE[province.id] ?? [];
  return {
    province,
    places: specs.map((spec, idx) => makeMoPlace(spec, idx)),
  };
});

export const MACAU_PROVINCES: ProvinceItem[] = MACAU_PROVINCE_BUNDLES.map((bundle) => bundle.province);
export const MACAU_PLACES: Place[] = MACAU_PROVINCE_BUNDLES.flatMap((bundle) => bundle.places);
