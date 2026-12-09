import type { SearchIndexPlace, SearchIndexProvince } from '../searchIndex.ts';
import { AU_PLACES, AU_PROVINCES } from './au.ts';

export const AU_PROVINCE_SEARCH_SUMMARIES: SearchIndexProvince[] = AU_PROVINCES.map((prov) => ({
  id: prov.id,
  countryCode: 'AU',
  name: prov.name,
  hubNames: prov.hubs.map((h) => h.name),
}));

export const AU_SEARCH_INDEX_PLACES: SearchIndexPlace[] = AU_PLACES.map((p) => ({
  id: p.id,
  countryCode: 'AU',
  provinceCode: p.provinceCode,
  cityKo: p.cityKo,
  cityEn: p.cityEn,
  isCafe: /cafe|카페|베이커리|bakery|coffee|로스터리/i.test(`${p.category.ko} ${p.category.en}`),
  name: p.name,
}));
