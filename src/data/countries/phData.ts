import type { Place, ProvinceItem } from '../../types/kroute.ts';
import { PHILIPPINES_GUIDE_BY_LANG } from '../countryGuides.ts';
import { PH_PROVINCES_DEF, makePhPlace, type PhPlaceSpec } from './phBuilder.ts';
import { PH_CEBU_SPECS } from './phRegions/cebuMactan.ts';
import { PH_BOHOL_SPECS } from './phRegions/boholPanglao.ts';
import { PH_MANILA_SPECS } from './phRegions/manilaTagaytay.ts';
import { PH_BORACAY_SPECS } from './phRegions/boracay.ts';
import { PH_PALAWAN_SPECS } from './phRegions/palawanElNidoCoron.ts';

export { PHILIPPINES_GUIDE_BY_LANG };

export interface PhilippinesProvinceBundle {
  province: ProvinceItem;
  places: Place[];
}

const SPECS_BY_PROVINCE: Record<string, PhPlaceSpec[]> = {
  PH_CEBU: PH_CEBU_SPECS,
  PH_BOHOL: PH_BOHOL_SPECS,
  PH_MANILA: PH_MANILA_SPECS,
  PH_BORACAY: PH_BORACAY_SPECS,
  PH_PALAWAN: PH_PALAWAN_SPECS,
};

export const PHILIPPINES_PROVINCE_BUNDLES: PhilippinesProvinceBundle[] = PH_PROVINCES_DEF.map((province) => {
  const specs = SPECS_BY_PROVINCE[province.id] ?? [];
  return {
    province,
    places: specs.map((spec, idx) => makePhPlace(spec, idx)),
  };
});

export const PHILIPPINES_PROVINCES: ProvinceItem[] = PHILIPPINES_PROVINCE_BUNDLES.map((bundle) => bundle.province);
export const PHILIPPINES_PLACES: Place[] = PHILIPPINES_PROVINCE_BUNDLES.flatMap((bundle) => bundle.places);
