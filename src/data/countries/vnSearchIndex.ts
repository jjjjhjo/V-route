import type { SearchIndexPlace, SearchIndexProvince } from '../searchIndex.ts';
import { VIETNAM_PROVINCE_BUNDLES } from './vnData.ts';

/** Lightweight search projections built only when the Vietnam chunk is requested. */
export const VN_PROVINCE_SEARCH_SUMMARIES: SearchIndexProvince[] =
  VIETNAM_PROVINCE_BUNDLES.map(({ province }) => ({
    id: province.id,
    countryCode: 'VN',
    name: province.name,
    hubNames: province.hubs.map((hub) => hub.name),
  }));

export const VN_SEARCH_INDEX_PLACES: SearchIndexPlace[] =
  VIETNAM_PROVINCE_BUNDLES.flatMap(({ places }) =>
    places.map((place) => ({
      id: place.id,
      countryCode: 'VN',
      provinceCode: place.provinceCode,
      cityKo: place.cityKo,
      cityEn: place.cityEn,
      isCafe: /cafe|coffee|dessert|bakery|카페|디저트|베이커리/i.test(
        `${place.category.en} ${place.category.ko}`
      ),
      name: place.name,
    }))
  );
