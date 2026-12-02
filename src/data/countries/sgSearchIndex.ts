import type { SearchIndexPlace, SearchIndexProvince } from '../searchIndex.ts';
import { SINGAPORE_PROVINCE_BUNDLES } from './sgData.ts';

/** Lightweight search projections built only when the Singapore chunk is requested. */
export const SG_PROVINCE_SEARCH_SUMMARIES: SearchIndexProvince[] =
  SINGAPORE_PROVINCE_BUNDLES.map(({ province }) => ({
    id: province.id,
    countryCode: 'SG',
    name: province.name,
    hubNames: province.hubs.map((hub) => hub.name),
  }));

export const SG_SEARCH_INDEX_PLACES: SearchIndexPlace[] =
  SINGAPORE_PROVINCE_BUNDLES.flatMap(({ places }) =>
    places.map((place) => ({
      id: place.id,
      countryCode: 'SG',
      provinceCode: place.provinceCode,
      cityKo: place.cityKo,
      cityEn: place.cityEn,
      isCafe: /cafe|coffee|dessert|bakery|카페|디저트|베이커리/i.test(
        `${place.category.en} ${place.category.ko}`
      ),
      name: place.name,
    }))
  );
