import type { SearchIndexPlace, SearchIndexProvince } from '../searchIndex.ts';
import { THAILAND_PROVINCE_BUNDLES } from './thData.ts';

/** Lightweight search projections built only when the Thailand chunk is requested. */
export const TH_PROVINCE_SEARCH_SUMMARIES: SearchIndexProvince[] =
  THAILAND_PROVINCE_BUNDLES.map(({ province }) => ({
    id: province.id,
    countryCode: 'TH',
    name: province.name,
    hubNames: province.hubs.map((hub) => hub.name),
  }));

export const TH_SEARCH_INDEX_PLACES: SearchIndexPlace[] =
  THAILAND_PROVINCE_BUNDLES.flatMap(({ places }) =>
    places.map((place) => ({
      id: place.id,
      countryCode: 'TH',
      provinceCode: place.provinceCode,
      cityKo: place.cityKo,
      cityEn: place.cityEn,
      isCafe: /cafe|coffee|dessert|bakery|카페|디저트|베이커리/i.test(
        `${place.category.en} ${place.category.ko}`
      ),
      name: place.name,
    }))
  );
