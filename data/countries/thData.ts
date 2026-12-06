import type { Place, ProvinceItem } from '../../types/kroute.ts';
import { THAILAND_GUIDE_BY_LANG } from '../countryGuides.ts';
import { TH_PROVINCES_DEF, makeThPlace, type ThPlaceSpec } from './thBuilder.ts';
import { TH_BANGKOK_SPECS } from './thRegions/bangkok.ts';
import { TH_CHIANGMAI_SPECS } from './thRegions/chiangMai.ts';
import { TH_PHUKET_SPECS } from './thRegions/phuketPhangNga.ts';
import { TH_PATTAYA_SPECS } from './thRegions/pattayaAyutthaya.ts';
import { TH_KRABI_SPECS } from './thRegions/krabiSamuiHuaHin.ts';

export { THAILAND_GUIDE_BY_LANG };

export interface ThailandProvinceBundle {
  province: ProvinceItem;
  places: Place[];
}

const SPECS_BY_PROVINCE: Record<string, ThPlaceSpec[]> = {
  TH_BANGKOK: TH_BANGKOK_SPECS,
  TH_CHIANGMAI: TH_CHIANGMAI_SPECS,
  TH_PHUKET: TH_PHUKET_SPECS,
  TH_PATTAYA: TH_PATTAYA_SPECS,
  TH_KRABI: TH_KRABI_SPECS,
};

export const THAILAND_PROVINCE_BUNDLES: ThailandProvinceBundle[] = TH_PROVINCES_DEF.map((province) => {
  const specs = SPECS_BY_PROVINCE[province.id] ?? [];
  return {
    province,
    places: specs.map((spec, idx) => makeThPlace(spec, idx)),
  };
});

export const THAILAND_PROVINCES: ProvinceItem[] = THAILAND_PROVINCE_BUNDLES.map((bundle) => bundle.province);
export const THAILAND_PLACES: Place[] = THAILAND_PROVINCE_BUNDLES.flatMap((bundle) => bundle.places);
