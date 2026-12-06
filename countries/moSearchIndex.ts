import type { SearchIndexPlace, SearchIndexProvince } from '../searchIndex.ts';
import { MACAU_PROVINCE_BUNDLES } from './moData.ts';

/** Lightweight search projections built only when the Macau chunk is requested. */
export const MO_PROVINCE_SEARCH_SUMMARIES: SearchIndexProvince[] =
  MACAU_PROVINCE_BUNDLES.map(({ province }) => ({
    id: province.id,
    countryCode: 'MO',
    name: province.name,
    hubNames: province.hubs.map((hub) => hub.name),
  }));

export const MO_SEARCH_INDEX_PLACES: SearchIndexPlace[] =
  MACAU_PROVINCE_BUNDLES.flatMap(({ places }) =>
    places.map((place) => ({
      id: place.id,
      countryCode: 'MO',
      provinceCode: place.provinceCode,
      cityKo: place.cityKo,
      cityEn: place.cityEn,
      isCafe: /cafe|coffee|dessert|bakery|카페|디저트|베이커리/i.test(
        `${place.category.en} ${place.category.ko}`
      ),
      name: place.name,
    }))
  );
