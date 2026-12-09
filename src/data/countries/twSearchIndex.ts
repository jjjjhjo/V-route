import type { SearchIndexPlace, SearchIndexProvince } from '../searchIndex.ts';
import { TAIWAN_PROVINCE_BUNDLES } from './twData.ts';

/** Lightweight search projections built only when the Taiwan chunk is requested. */
export const TW_PROVINCE_SEARCH_SUMMARIES: SearchIndexProvince[] =
  TAIWAN_PROVINCE_BUNDLES.map(({ province }) => ({
    id: province.id,
    countryCode: 'TW',
    name: province.name,
    hubNames: province.hubs.map((hub) => hub.name),
  }));

export const TW_SEARCH_INDEX_PLACES: SearchIndexPlace[] =
  TAIWAN_PROVINCE_BUNDLES.flatMap(({ places }) =>
    places.map((place) => ({
      id: place.id,
      countryCode: 'TW',
      provinceCode: place.provinceCode,
      cityKo: place.cityKo,
      cityEn: place.cityEn,
      isCafe: /cafe|coffee|dessert|bakery|카페|디저트|베이커리/i.test(
        `${place.category.en} ${place.category.ko}`
      ),
      name: place.name,
    }))
  );
