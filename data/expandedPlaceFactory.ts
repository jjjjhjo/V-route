import type { CountryCode, LocalizedText, PlaceItem } from '../types/kroute.ts';
import { buildPlaceDetailDefaults } from './placeDetailDefaults.ts';

export interface ExpandedPlaceDefinition {
  id: string;
  countryCode: CountryCode;
  provinceCode: string;
  cityCode: string;
  cityKo: string;
  cityEn: string;
  wikiTitle: string;
  lat: number;
  lng: number;
  hours: string;
  price: string;
  durationMinutes: number;
  address: string;
  addressEn: string;
  name: LocalizedText;
  category: LocalizedText;
  highlightKo: string;
  highlightEn: string;
  highlightJa?: string;
  highlightEs?: string;
  highlightZh?: string;
  highlightRu?: string;
  hubIndex: number;
}

export function createExpandedPlace(def: ExpandedPlaceDefinition, placeIndex: number): PlaceItem {
  const highlight: LocalizedText = {
    ko: def.highlightKo,
    en: def.highlightEn,
    ja: def.highlightJa || `${def.name.ja}は${def.cityEn}で人気のスポットです。${def.highlightEn}`,
    es: def.highlightEs || `${def.name.es} es un lugar popular de ${def.cityEn}. ${def.highlightEn}`,
    zh: def.highlightZh || `${def.name.zh}是${def.cityEn}的人气地点。${def.highlightEn}`,
    ru: def.highlightRu || `${def.name.ru} — популярное место в городе ${def.cityEn}. ${def.highlightEn}`,
  };
  return {
    id: def.id,
    countryCode: def.countryCode,
    provinceCode: def.provinceCode,
    cityCode: def.cityCode,
    cityKo: def.cityKo,
    cityEn: def.cityEn,
    nameKo: def.name.ko,
    nameEn: def.name.en,
    wikiTitle: def.wikiTitle,
    category: def.category,
    highlight,
    ...buildPlaceDetailDefaults({ countryCode: def.countryCode, cityCode: def.cityCode, category: def.category, highlight }),
    address: def.address,
    addressEn: def.addressEn,
    hours: def.hours,
    price: def.price,
    durationMinutes: def.durationMinutes,
    photos: [],
    lat: def.lat,
    lng: def.lng,
    city: def.provinceCode,
    district: def.cityCode,
    searchQuery: `${def.cityKo} ${def.name.ko}`,
    searchQueryEn: `${def.name.en} ${def.cityEn}`,
    name: def.name,
    hubIndex: def.hubIndex,
    placeIndex,
  };
}
