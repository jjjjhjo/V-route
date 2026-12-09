import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_WEATHER_STATE,
  fetchCityWeather,
  formatWeatherTelemetry,
  mapWmoWeatherCode,
} from './openMeteoWeather.ts';

test('mapWmoWeatherCode categorizes clear, cloudy, rain, thunderstorm, and snow cleanly', () => {
  assert.deepEqual(mapWmoWeatherCode(0, 10), {
    kind: 'clear',
    conditionKey: 'clear',
    isThunderstorm: false,
    cloudCover: 0.1,
  });

  const overcast = mapWmoWeatherCode(3, 92);
  assert.equal(overcast.kind, 'cloudy');
  assert.equal(overcast.conditionKey, 'overcast');
  assert.equal(overcast.isThunderstorm, false);
  assert.ok(overcast.cloudCover >= 0.9);

  const rain = mapWmoWeatherCode(63, 85);
  assert.equal(rain.kind, 'rain');
  assert.equal(rain.conditionKey, 'rain');
  assert.equal(rain.isThunderstorm, false);

  const storm = mapWmoWeatherCode(95, 95);
  assert.equal(storm.kind, 'rain');
  assert.equal(storm.conditionKey, 'thunderstorm');
  assert.equal(storm.isThunderstorm, true);

  const snow = mapWmoWeatherCode(73, 80);
  assert.equal(snow.kind, 'snow');
  assert.equal(snow.conditionKey, 'snow');
  assert.equal(snow.isThunderstorm, false);
});

test('formatWeatherTelemetry formats temperature and localized condition across languages', () => {
  assert.equal(
    formatWeatherTelemetry(
      {
        kind: 'clear',
        conditionKey: 'clear',
        isThunderstorm: false,
        tempC: 14.4,
        cloudCover: 0.15,
        weatherCode: 0,
        isFallback: false,
      },
      'ko'
    ),
    '14°C · 맑음'
  );
  assert.equal(
    formatWeatherTelemetry(
      {
        kind: 'rain',
        conditionKey: 'thunderstorm',
        isThunderstorm: true,
        tempC: 19.6,
        cloudCover: 0.95,
        weatherCode: 95,
        isFallback: false,
      },
      'en'
    ),
    '20°C · Thunderstorm'
  );
  assert.equal(formatWeatherTelemetry(DEFAULT_WEATHER_STATE, 'ko'), '맑음');
});

test('fetchCityWeather gracefully falls back to clear default when fetch fails or rejects', async () => {
  const failed = await fetchCityWeather(48.8566, 2.3522, {
    fetchImpl: async () => {
      throw new Error('network error');
    },
  });
  assert.deepEqual(failed, DEFAULT_WEATHER_STATE);

  const badStatus = await fetchCityWeather(41.9028, 12.4964, {
    fetchImpl: async () => new Response('error', { status: 503 }),
  });
  assert.deepEqual(badStatus, DEFAULT_WEATHER_STATE);
});
