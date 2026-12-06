import type { Place, ProvinceItem } from '../../types/kroute.ts';
import { VIETNAM_GUIDE_BY_LANG } from '../countryGuides.ts';
import { VN_PROVINCES_DEF, makeVnPlace, type VnPlaceSpec } from './vnBuilder.ts';
import { VN_DANANG_SPECS } from './vnRegions/danangHoiAn.ts';
import { VN_HANOI_SPECS } from './vnRegions/hanoiSapa.ts';
import { VN_HOCHIMINH_SPECS } from './vnRegions/hoChiMinhMuiNe.ts';
import { VN_NHATRANG_SPECS } from './vnRegions/nhaTrangDaLat.ts';
import { VN_PHUQUOC_SPECS } from './vnRegions/phuQuocHaLongNinhBinh.ts';

export { VIETNAM_GUIDE_BY_LANG };

export interface VietnamProvinceBundle {
  province: ProvinceItem;
  places: Place[];
}

const SPECS_BY_PROVINCE: Record<string, VnPlaceSpec[]> = {
  VN_DANANG: VN_DANANG_SPECS,
  VN_HANOI: VN_HANOI_SPECS,
  VN_HOCHIMINH: VN_HOCHIMINH_SPECS,
  VN_NHATRANG: VN_NHATRANG_SPECS,
  VN_PHUQUOC: VN_PHUQUOC_SPECS,
};

export const VIETNAM_PROVINCE_BUNDLES: VietnamProvinceBundle[] = VN_PROVINCES_DEF.map((province) => {
  const specs = SPECS_BY_PROVINCE[province.id] ?? [];
  return {
    province,
    places: specs.map((spec, idx) => makeVnPlace(spec, idx)),
  };
});

export const VIETNAM_PROVINCES: ProvinceItem[] = VIETNAM_PROVINCE_BUNDLES.map((bundle) => bundle.province);
export const VIETNAM_PLACES: Place[] = VIETNAM_PROVINCE_BUNDLES.flatMap((bundle) => bundle.places);
