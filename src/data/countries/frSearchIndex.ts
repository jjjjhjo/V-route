import type { SearchIndexPlace, SearchIndexProvince } from '../searchIndex.ts';
import { FR_PLACES, FR_PROVINCES } from './fr.ts';

export const FR_PROVINCE_SEARCH_SUMMARIES: SearchIndexProvince[] = FR_PROVINCES.map((prov) => ({
  id: prov.id,
  countryCode: 'FR',
  name: prov.name,
  hubNames: prov.hubs.map((h) => h.name),
}));

export const FR_SEARCH_INDEX_PLACES: SearchIndexPlace[] = FR_PLACES.map((p) => ({
  id: p.id,
  countryCode: 'FR',
  provinceCode: p.provinceCode,
  cityKo: p.cityKo,
  cityEn: p.cityEn,
  isCafe: /cafe|카페|티룸|베이커리|tea|bakery/i.test(`${p.category.ko} ${p.category.en}`),
  name: p.name,
}));
