import type { LanguageCode } from '../types/kroute.ts';

export type WeatherKind = 'clear' | 'cloudy' | 'rain' | 'snow';

export type WeatherConditionKey =
  | 'clear'
  | 'partlyCloudy'
  | 'overcast'
  | 'rain'
  | 'thunderstorm'
  | 'snow';

export interface CityWeatherState {
  kind: WeatherKind;
  conditionKey: WeatherConditionKey;
  isThunderstorm: boolean;
  tempC: number | null;
  cloudCover: number; // Normalized 0..1
  weatherCode: number | null;
  isFallback: boolean;
}

export const DEFAULT_WEATHER_STATE: CityWeatherState = {
  kind: 'clear',
  conditionKey: 'clear',
  isThunderstorm: false,
  tempC: null,
  cloudCover: 0.22,
  weatherCode: null,
  isFallback: true,
};

export const WEATHER_LABELS_BY_LANG: Record<LanguageCode, Record<WeatherConditionKey, string>> = {
  ko: {
    clear: '맑음',
    partlyCloudy: '구름 많음',
    overcast: '흐림',
    rain: '비',
    thunderstorm: '뇌우',
    snow: '눈',
  },
  en: {
    clear: 'Clear',
    partlyCloudy: 'Partly Cloudy',
    overcast: 'Overcast',
    rain: 'Rain',
    thunderstorm: 'Thunderstorm',
    snow: 'Snow',
  },
  ja: {
    clear: '晴れ',
    partlyCloudy: 'くもり時々晴れ',
    overcast: 'くもり',
    rain: '雨',
    thunderstorm: '雷雨',
    snow: '雪',
  },
  es: {
    clear: 'Despejado',
    partlyCloudy: 'Nuboso',
    overcast: 'Nublado',
    rain: 'Lluvia',
    thunderstorm: 'Tormenta',
    snow: 'Nieve',
  },
  zh: {
    clear: '晴朗',
    partlyCloudy: '多云',
    overcast: '阴天',
    rain: '雨',
    thunderstorm: '雷雨',
    snow: '雪',
  },
  ru: {
    clear: 'Ясно',
    partlyCloudy: 'Облачно',
    overcast: 'Пасмурно',
    rain: 'Дождь',
    thunderstorm: 'Гроза',
    snow: 'Снег',
  },
};

export function mapWmoWeatherCode(
  weatherCode: number | null | undefined,
  cloudCoverPct?: number | null
): Pick<CityWeatherState, 'kind' | 'conditionKey' | 'isThunderstorm' | 'cloudCover'> {
  const rawCloud =
    typeof cloudCoverPct === 'number' && Number.isFinite(cloudCoverPct)
      ? Math.min(100, Math.max(0, cloudCoverPct))
      : null;

  if (typeof weatherCode !== 'number' || !Number.isFinite(weatherCode)) {
    const cloudNorm = rawCloud !== null ? rawCloud / 100 : 0.22;
    if (cloudNorm >= 0.65) {
      return {
        kind: 'cloudy',
        conditionKey: cloudNorm >= 0.85 ? 'overcast' : 'partlyCloudy',
        isThunderstorm: false,
        cloudCover: cloudNorm,
      };
    }
    return {
      kind: 'clear',
      conditionKey: 'clear',
      isThunderstorm: false,
      cloudCover: cloudNorm,
    };
  }

  const code = Math.round(weatherCode);

  // Thunderstorms (WMO 95, 96, 99)
  if (code >= 95 && code <= 99) {
    return {
      kind: 'rain',
      conditionKey: 'thunderstorm',
      isThunderstorm: true,
      cloudCover: Math.max(rawCloud !== null ? rawCloud / 100 : 0.92, 0.86),
    };
  }

  // Snow & snow showers (WMO 71, 73, 75, 77, 85, 86)
  if (
    code === 71 ||
    code === 73 ||
    code === 75 ||
    code === 77 ||
    code === 85 ||
    code === 86
  ) {
    return {
      kind: 'snow',
      conditionKey: 'snow',
      isThunderstorm: false,
      cloudCover: Math.max(rawCloud !== null ? rawCloud / 100 : 0.82, 0.72),
    };
  }

  // Drizzle, rain, freezing rain, showers (WMO 51-67, 80-82)
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return {
      kind: 'rain',
      conditionKey: 'rain',
      isThunderstorm: false,
      cloudCover: Math.max(rawCloud !== null ? rawCloud / 100 : 0.85, 0.75),
    };
  }

  // Fog or overcast (WMO 3, 45, 48)
  if (code === 3 || code === 45 || code === 48) {
    return {
      kind: 'cloudy',
      conditionKey: 'overcast',
      isThunderstorm: false,
      cloudCover: Math.max(rawCloud !== null ? rawCloud / 100 : 0.88, 0.78),
    };
  }

  // Partly cloudy / mainly clear (WMO 1, 2)
  if (code === 1 || code === 2) {
    const fallbackCloud = code === 1 ? 0.3 : 0.58;
    const cloudNorm = rawCloud !== null ? rawCloud / 100 : fallbackCloud;
    if (code === 1 && cloudNorm < 0.45) {
      return {
        kind: 'clear',
        conditionKey: 'clear',
        isThunderstorm: false,
        cloudCover: cloudNorm,
      };
    }
    return {
      kind: 'cloudy',
      conditionKey: cloudNorm >= 0.82 ? 'overcast' : 'partlyCloudy',
      isThunderstorm: false,
      cloudCover: Math.max(cloudNorm, 0.48),
    };
  }

  // Clear sky (WMO 0)
  const cloudNorm = rawCloud !== null ? rawCloud / 100 : 0.14;
  if (cloudNorm >= 0.7) {
    return {
      kind: 'cloudy',
      conditionKey: 'partlyCloudy',
      isThunderstorm: false,
      cloudCover: cloudNorm,
    };
  }
  return {
    kind: 'clear',
    conditionKey: 'clear',
    isThunderstorm: false,
    cloudCover: cloudNorm,
  };
}

export function formatWeatherTelemetry(weather: CityWeatherState, lang: LanguageCode): string {
  const label = WEATHER_LABELS_BY_LANG[lang][weather.conditionKey] ?? WEATHER_LABELS_BY_LANG.en.clear;
  if (weather.tempC !== null && Number.isFinite(weather.tempC)) {
    return `${Math.round(weather.tempC)}°C · ${label}`;
  }
  return label;
}

const WEATHER_CACHE_TTL_MS = 10 * 60 * 1000;
const weatherCache = new Map<string, { state: CityWeatherState; fetchedAt: number }>();

export async function fetchCityWeather(
  lat: number,
  lng: number,
  options: { signal?: AbortSignal; fetchImpl?: typeof fetch; timeoutMs?: number } = {}
): Promise<CityWeatherState> {
  const key = `${lat.toFixed(2)},${lng.toFixed(2)}`;
  const cached = weatherCache.get(key);
  if (cached && Date.now() - cached.fetchedAt < WEATHER_CACHE_TTL_MS) {
    return cached.state;
  }

  const fetchImpl = options.fetchImpl ?? (typeof fetch === 'function' ? fetch : null);
  if (!fetchImpl) {
    return DEFAULT_WEATHER_STATE;
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutMs = options.timeoutMs ?? 5000;
  let timer: ReturnType<typeof setTimeout> | null = null;

  if (controller) {
    timer = setTimeout(() => controller.abort(), timeoutMs);
    if (options.signal) {
      if (options.signal.aborted) {
        if (timer) clearTimeout(timer);
        return DEFAULT_WEATHER_STATE;
      }
      options.signal.addEventListener('abort', () => controller.abort(), { once: true });
    }
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
      lat.toFixed(4)
    )}&longitude=${encodeURIComponent(lng.toFixed(4))}&current=temperature_2m,weather_code,cloud_cover`;

    const res = await fetchImpl(url, {
      signal: controller?.signal ?? options.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return DEFAULT_WEATHER_STATE;
    }

    const data = (await res.json()) as {
      current?: {
        temperature_2m?: number;
        weather_code?: number;
        cloud_cover?: number;
      };
    };

    const current = data?.current;
    if (!current) {
      return DEFAULT_WEATHER_STATE;
    }

    const mapped = mapWmoWeatherCode(current.weather_code, current.cloud_cover);
    const state: CityWeatherState = {
      ...mapped,
      tempC:
        typeof current.temperature_2m === 'number' && Number.isFinite(current.temperature_2m)
          ? current.temperature_2m
          : null,
      weatherCode:
        typeof current.weather_code === 'number' && Number.isFinite(current.weather_code)
          ? Math.round(current.weather_code)
          : null,
      isFallback: false,
    };

    weatherCache.set(key, { state, fetchedAt: Date.now() });
    return state;
  } catch {
    return DEFAULT_WEATHER_STATE;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
