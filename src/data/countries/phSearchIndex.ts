import type { SearchIndexPlace, SearchIndexProvince } from '../searchIndex.ts';
import { PHILIPPINES_PROVINCE_BUNDLES } from './phData.ts';

/** Lightweight search projections built only when the Philippines chunk is requested. */
export const PH_PROVINCE_SEARCH_SUMMARIES: SearchIndexProvince[] =
  PHILIPPINES_PROVINCE_BUNDLES.map(({ province }) => ({
    id: province.id,
    countryCode: 'PH',
    name: province.name,
    hubNames: province.hubs.map((hub) => hub.name),
  }));

export const PH_SEARCH_INDEX_PLACES: SearchIndexPlace[] =
  PHILIPPINES_PROVINCE_BUNDLES.flatMap(({ places }) =>
    places.map((place) => ({
      id: place.id,
      countryCode: 'PH',
      provinceCode: place.provinceCode,
      cityKo: place.cityKo,
      cityEn: place.cityEn,
      isCafe: /cafe|coffee|dessert|bakery|카페|디저트|베이커리/i.test(
        `${place.category.en} ${place.category.ko}`
      ),
      name: place.name,
    }))
  );
