import { useEffect, useState } from 'react';
import type { ContinentGroup, CountryCode, PlaceItem, ProvinceItem } from '../types/kroute.ts';

export type CountryAvailability = 'active' | 'coming-soon';

export interface CountryRegistryEntry {
  code: CountryCode;
  availability: CountryAvailability;
  defaultProvinceId: string | null;
  provinces: ProvinceItem[];
  places: PlaceItem[];
}

export const COUNTRY_META: Record<
  CountryCode,
  { code: CountryCode; availability: CountryAvailability; defaultProvinceId: string; continent: ContinentGroup }
> = {
  KR: { code: 'KR', availability: 'active', defaultProvinceId: 'SEOUL', continent: 'EAST_ASIA' },
  JP: { code: 'JP', availability: 'active', defaultProvinceId: 'JP_TOKYO', continent: 'EAST_ASIA' },
  TW: { code: 'TW', availability: 'active', defaultProvinceId: 'TW_TAIPEI', continent: 'EAST_ASIA' },
  HK: { code: 'HK', availability: 'active', defaultProvinceId: 'HK_CENTRAL', continent: 'EAST_ASIA' },
  MO: { code: 'MO', availability: 'active', defaultProvinceId: 'MO_OLDTOWN', continent: 'EAST_ASIA' },
  SG: { code: 'SG', availability: 'active', defaultProvinceId: 'SG_MARINA', continent: 'SOUTHEAST_ASIA' },
  TH: { code: 'TH', availability: 'active', defaultProvinceId: 'TH_BANGKOK', continent: 'SOUTHEAST_ASIA' },
  VN: { code: 'VN', availability: 'active', defaultProvinceId: 'VN_DANANG', continent: 'SOUTHEAST_ASIA' },
  PH: { code: 'PH', availability: 'active', defaultProvinceId: 'PH_CEBU', continent: 'SOUTHEAST_ASIA' },
  AU: { code: 'AU', availability: 'active', defaultProvinceId: 'AU_SYDNEY', continent: 'OCEANIA' },
  FR: { code: 'FR', availability: 'active', defaultProvinceId: 'FR_PARIS', continent: 'EURASIA_EUROPE' },
  IT: { code: 'IT', availability: 'active', defaultProvinceId: 'IT_ROME', continent: 'EURASIA_EUROPE' },
  RU: { code: 'RU', availability: 'active', defaultProvinceId: 'RU_MOSCOW', continent: 'EURASIA_EUROPE' },
};

export const COUNTRY_REGISTRY: Record<CountryCode, CountryRegistryEntry> = {
  KR: {
    code: 'KR',
    availability: 'active',
    defaultProvinceId: 'SEOUL',
    provinces: [],
    places: [],
  },
  JP: {
    code: 'JP',
    availability: 'active',
    defaultProvinceId: 'JP_TOKYO',
    provinces: [],
    places: [],
  },
  RU: {
    code: 'RU',
    availability: 'active',
    defaultProvinceId: 'RU_MOSCOW',
    provinces: [],
    places: [],
  },
  SG: {
    code: 'SG',
    availability: 'active',
    defaultProvinceId: 'SG_MARINA',
    provinces: [],
    places: [],
  },
  HK: {
    code: 'HK',
    availability: 'active',
    defaultProvinceId: 'HK_CENTRAL',
    provinces: [],
    places: [],
  },
  MO: {
    code: 'MO',
    availability: 'active',
    defaultProvinceId: 'MO_OLDTOWN',
    provinces: [],
    places: [],
  },
  TW: {
    code: 'TW',
    availability: 'active',
    defaultProvinceId: 'TW_TAIPEI',
    provinces: [],
    places: [],
  },
  TH: {
    code: 'TH',
    availability: 'active',
    defaultProvinceId: 'TH_BANGKOK',
    provinces: [],
    places: [],
  },
  VN: {
    code: 'VN',
    availability: 'active',
    defaultProvinceId: 'VN_DANANG',
    provinces: [],
    places: [],
  },
  PH: {
    code: 'PH',
    availability: 'active',
    defaultProvinceId: 'PH_CEBU',
    provinces: [],
    places: [],
  },
  AU: {
    code: 'AU',
    availability: 'active',
    defaultProvinceId: 'AU_SYDNEY',
    provinces: [],
    places: [],
  },
  FR: {
    code: 'FR',
    availability: 'active',
    defaultProvinceId: 'FR_PARIS',
    provinces: [],
    places: [],
  },
  IT: {
    code: 'IT',
    availability: 'active',
    defaultProvinceId: 'IT_ROME',
    provinces: [],
    places: [],
  },
};

export const CONTINENT_COUNTRY_ORDER: Record<ContinentGroup, CountryCode[]> = {
  EAST_ASIA: ['KR', 'JP', 'TW', 'HK', 'MO'],
  SOUTHEAST_ASIA: ['SG', 'TH', 'VN', 'PH'],
  EURASIA_EUROPE: ['FR', 'IT', 'RU'],
  OCEANIA: ['AU'],
};

export const ACTIVE_COUNTRY_CODES = (Object.values(COUNTRY_REGISTRY)
  .filter((country) => country.availability === 'active')
  .map((country) => country.code)) as CountryCode[];

const inFlightLoads: Partial<Record<CountryCode, Promise<CountryRegistryEntry>>> = {};
const loadedFlags: Record<CountryCode, boolean> = {
  KR: false,
  JP: false,
  RU: false,
  SG: false,
  HK: false,
  MO: false,
  TW: false,
  TH: false,
  VN: false,
  PH: false,
  AU: false,
  FR: false,
  IT: false,
};

let cacheVersion = 0;
const listeners = new Set<() => void>();

function notifyRegistrySubscribers() {
  cacheVersion += 1;
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeCountryRegistry(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getCountryCacheVersion(): number {
  return cacheVersion;
}

export function isCountryLoaded(country: CountryCode): boolean {
  return loadedFlags[country];
}

export function useCountryCacheVersion(): number {
  const [version, setVersion] = useState(cacheVersion);
  useEffect(() => {
    setVersion(cacheVersion);
    return subscribeCountryRegistry(() => setVersion(cacheVersion));
  }, []);
  return version;
}

export async function ensureCountryLoaded(country: CountryCode): Promise<CountryRegistryEntry> {
  if (loadedFlags[country]) {
    return COUNTRY_REGISTRY[country];
  }
  const existingPromise = inFlightLoads[country];
  if (existingPromise) {
    return existingPromise;
  }

  const task = (async () => {
    if (country === 'KR') {
      const mod = await import('./countries/kr.ts');
      COUNTRY_REGISTRY.KR.provinces = mod.KR_CATALOG.provinces;
      COUNTRY_REGISTRY.KR.places = mod.KR_CATALOG.places;
    } else if (country === 'RU') {
      const mod = await import('./countries/ru.ts');
      COUNTRY_REGISTRY.RU.provinces = mod.RU_CATALOG.provinces;
      COUNTRY_REGISTRY.RU.places = mod.RU_CATALOG.places;
    } else if (country === 'JP') {
      const mod = await import('./countries/jp.ts');
      COUNTRY_REGISTRY.JP.provinces = mod.JP_CATALOG.provinces;
      COUNTRY_REGISTRY.JP.places = mod.JP_CATALOG.places;
    } else if (country === 'SG') {
      const mod = await import('./countries/sg.ts');
      COUNTRY_REGISTRY.SG.provinces = mod.SG_CATALOG.provinces;
      COUNTRY_REGISTRY.SG.places = mod.SG_CATALOG.places;
    } else if (country === 'HK') {
      const mod = await import('./countries/hk.ts');
      COUNTRY_REGISTRY.HK.provinces = mod.HK_CATALOG.provinces;
      COUNTRY_REGISTRY.HK.places = mod.HK_CATALOG.places;
    } else if (country === 'MO') {
      const mod = await import('./countries/mo.ts');
      COUNTRY_REGISTRY.MO.provinces = mod.MO_CATALOG.provinces;
      COUNTRY_REGISTRY.MO.places = mod.MO_CATALOG.places;
    } else if (country === 'TW') {
      const mod = await import('./countries/tw.ts');
      COUNTRY_REGISTRY.TW.provinces = mod.TW_CATALOG.provinces;
      COUNTRY_REGISTRY.TW.places = mod.TW_CATALOG.places;
    } else if (country === 'TH') {
      const mod = await import('./countries/th.ts');
      COUNTRY_REGISTRY.TH.provinces = mod.TH_CATALOG.provinces;
      COUNTRY_REGISTRY.TH.places = mod.TH_CATALOG.places;
    } else if (country === 'VN') {
      const mod = await import('./countries/vn.ts');
      COUNTRY_REGISTRY.VN.provinces = mod.VN_CATALOG.provinces;
      COUNTRY_REGISTRY.VN.places = mod.VN_CATALOG.places;
    } else if (country === 'PH') {
      const mod = await import('./countries/ph.ts');
      COUNTRY_REGISTRY.PH.provinces = mod.PH_CATALOG.provinces;
      COUNTRY_REGISTRY.PH.places = mod.PH_CATALOG.places;
    } else if (country === 'AU') {
      const mod = await import('./countries/au.ts');
      COUNTRY_REGISTRY.AU.provinces = mod.AU_CATALOG.provinces;
      COUNTRY_REGISTRY.AU.places = mod.AU_CATALOG.places;
    } else if (country === 'FR') {
      const mod = await import('./countries/fr.ts');
      COUNTRY_REGISTRY.FR.provinces = mod.FR_CATALOG.provinces;
      COUNTRY_REGISTRY.FR.places = mod.FR_CATALOG.places;
    } else if (country === 'IT') {
      const mod = await import('./countries/it.ts');
      COUNTRY_REGISTRY.IT.provinces = mod.IT_CATALOG.provinces;
      COUNTRY_REGISTRY.IT.places = mod.IT_CATALOG.places;
    }
    loadedFlags[country] = true;
    delete inFlightLoads[country];
    notifyRegistrySubscribers();
    return COUNTRY_REGISTRY[country];
  })();

  inFlightLoads[country] = task;
  return task;
}

export async function ensureCountriesForIds(ids: string[]): Promise<void> {
  const needed = new Set<CountryCode>();
  for (const id of ids) {
    if (id.startsWith('ru-') || id.startsWith('RU_')) {
      needed.add('RU');
    } else if (id.startsWith('jp-') || id.startsWith('JP_')) {
      needed.add('JP');
    } else if (id.startsWith('sg-') || id.startsWith('SG_')) {
      needed.add('SG');
    } else if (id.startsWith('hk-') || id.startsWith('HK_')) {
      needed.add('HK');
    } else if (id.startsWith('mo-') || id.startsWith('MO_')) {
      needed.add('MO');
    } else if (id.startsWith('tw-') || id.startsWith('TW_')) {
      needed.add('TW');
    } else if (id.startsWith('th-') || id.startsWith('TH_')) {
      needed.add('TH');
    } else if (id.startsWith('vn-') || id.startsWith('VN_')) {
      needed.add('VN');
    } else if (id.startsWith('ph-') || id.startsWith('PH_')) {
      needed.add('PH');
    } else if (id.startsWith('au-') || id.startsWith('AU_')) {
      needed.add('AU');
    } else if (id.startsWith('fr-') || id.startsWith('FR_')) {
      needed.add('FR');
    } else if (id.startsWith('it-') || id.startsWith('IT_')) {
      needed.add('IT');
    } else if (id) {
      needed.add('KR');
    }
  }
  if (needed.size === 0) return;
  await Promise.all(Array.from(needed).map((code) => ensureCountryLoaded(code)));
}

export async function ensureAllCountriesLoaded(): Promise<void> {
  await Promise.all([
    ensureCountryLoaded('KR'),
    ensureCountryLoaded('JP'),
    ensureCountryLoaded('RU'),
    ensureCountryLoaded('SG'),
    ensureCountryLoaded('HK'),
    ensureCountryLoaded('MO'),
    ensureCountryLoaded('TW'),
    ensureCountryLoaded('TH'),
    ensureCountryLoaded('VN'),
    ensureCountryLoaded('PH'),
    ensureCountryLoaded('AU'),
    ensureCountryLoaded('FR'),
    ensureCountryLoaded('IT'),
  ]);
}

export function getCountryRegistryEntry(country: CountryCode): CountryRegistryEntry {
  return COUNTRY_REGISTRY[country];
}
