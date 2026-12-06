import type { Place, ProvinceItem } from '../../types/kroute.ts';
import { TAIWAN_GUIDE_BY_LANG } from '../countryGuides.ts';
import { TW_PROVINCES_DEF, makeTwPlace, type TwPlaceSpec } from './twBuilder.ts';
import { TW_TAIPEI_SPECS } from './twRegions/taipei.ts';
import { TW_NEWTAIPEI_SPECS } from './twRegions/newTaipei.ts';
import { TW_TAICHUNG_SPECS } from './twRegions/taichungNantou.ts';
import { TW_TAINAN_SPECS } from './twRegions/tainanChiayi.ts';
import { TW_KAOHSIUNG_SPECS } from './twRegions/kaohsiungEast.ts';

export { TAIWAN_GUIDE_BY_LANG };

export interface TaiwanProvinceBundle {
  province: ProvinceItem;
  places: Place[];
}

const SPECS_BY_PROVINCE: Record<string, TwPlaceSpec[]> = {
  TW_TAIPEI: TW_TAIPEI_SPECS,
  TW_NEWTAIPEI: TW_NEWTAIPEI_SPECS,
  TW_TAICHUNG: TW_TAICHUNG_SPECS,
  TW_TAINAN: TW_TAINAN_SPECS,
  TW_KAOHSIUNG: TW_KAOHSIUNG_SPECS,
};

export const TAIWAN_PROVINCE_BUNDLES: TaiwanProvinceBundle[] = TW_PROVINCES_DEF.map((province) => {
  const specs = SPECS_BY_PROVINCE[province.id] ?? [];
  return {
    province,
    places: specs.map((spec, idx) => makeTwPlace(spec, idx)),
  };
});

export const TAIWAN_PROVINCES: ProvinceItem[] = TAIWAN_PROVINCE_BUNDLES.map((bundle) => bundle.province);
export const TAIWAN_PLACES: Place[] = TAIWAN_PROVINCE_BUNDLES.flatMap((bundle) => bundle.places);
