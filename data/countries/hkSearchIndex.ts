import type { SearchIndexPlace, SearchIndexProvince } from '../searchIndex.ts';
import { HONG_KONG_PROVINCE_BUNDLES } from './hkData.ts';

/** Lightweight search projections built only when the Hong Kong chunk is requested. */
export const HK_PROVINCE_SEARCH_SUMMARIES: SearchIndexProvince[] =
  HONG_KONG_PROVINCE_BUNDLES.map(({ province }) => ({
    id: province.id,
    countryCode: 'HK',
    name: province.name,
    hubNames: province.hubs.map((hub) => hub.name),
  }));

export const HK_SEARCH_INDEX_PLACES: SearchIndexPlace[] =
  HONG_KONG_PROVINCE_BUNDLES.flatMap(({ places }) =>
    places.map((place) => ({
      id: place.id,
      countryCode: 'HK',
      provinceCode: place.provinceCode,
      cityKo: place.cityKo,
      cityEn: place.cityEn,
      isCafe: /cafe|coffee|dessert|bakery|카페|디저트|베이커리/i.test(
        `${place.category.en} ${place.category.ko}`
      ),
      name: place.name,
    }))
  );
