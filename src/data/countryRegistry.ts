import { useEffect, useState } from 'react';
import type { CountryCode, PlaceItem, ProvinceItem } from '../types/kroute.ts';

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
  { code: CountryCode; availability: CountryAvailability; defaultProvinceId: string }
> = {
  KR: { code: 'KR', availability: 'active', defaultProvinceId: 'SEOUL' },
  JP: { code: 'JP', availability: 'active', defaultProvinceId: 'JP_TOKYO' },
  RU: { code: 'RU', availability: 'active', defaultProvinceId: 'RU_MOSCOW' },
  SG: { code: 'SG', availability: 'active', defaultProvinceId: 'SG_MARINA' },
  HK: { code: 'HK', availability: 'active', defaultProvinceId: 'HK_CENTRAL' },
  MO: { code: 'MO', availability: 'active', defaultProvinceId: 'MO_OLDTOWN' },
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
  ]);
}

export function getCountryRegistryEntry(country: CountryCode): CountryRegistryEntry {
  return COUNTRY_REGISTRY[country];
}
