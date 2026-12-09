import type { SearchIndexPlace, SearchIndexProvince } from '../searchIndex.ts';
import { IT_PLACES, IT_PROVINCES } from './it.ts';

export const IT_PROVINCE_SEARCH_SUMMARIES: SearchIndexProvince[] = IT_PROVINCES.map((prov) => ({
  id: prov.id,
  countryCode: 'IT',
  name: prov.name,
  hubNames: prov.hubs.map((h) => h.name),
}));

export const IT_SEARCH_INDEX_PLACES: SearchIndexPlace[] = IT_PLACES.map((p) => ({
  id: p.id,
  countryCode: 'IT',
  provinceCode: p.provinceCode,
  cityKo: p.cityKo,
  cityEn: p.cityEn,
  isCafe: /cafe|카페|베이커리|젤라또|gelato|bakery|pastry/i.test(`${p.category.ko} ${p.category.en}`),
  name: p.name,
}));
