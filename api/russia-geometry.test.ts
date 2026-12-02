import test from 'node:test';
import assert from 'node:assert/strict';
import {
  loadRussiaGeometry,
  resetRussiaGeometryCacheForTests,
  validateRussiaGeoJson,
} from './russia-geometry.ts';

const polygon = {
  type: 'Feature',
  properties: { iso_3166_2: 'RU-MOW' },
  geometry: {
    type: 'Polygon',
    coordinates: [[[37, 55], [38, 55], [38, 56], [37, 56], [37, 55]]],
  },
};

function collection(features = [polygon]) {
  return { type: 'FeatureCollection', features };
}

test('validates a GeoJSON feature collection with polygon coordinates', () => {
  assert.equal(validateRussiaGeoJson(collection()), true);
});

test('rejects invalid coordinates and unsupported geometry', () => {
  assert.equal(validateRussiaGeoJson(collection([{ ...polygon, geometry: { type: 'LineString', coordinates: [] } }])), false);
  assert.equal(validateRussiaGeoJson(collection([{ ...polygon, geometry: { type: 'Polygon', coordinates: [[[300, 120]]] } }])), false);
});

test('loads and caches the country outline and administrative boundaries', async () => {
  resetRussiaGeometryCacheForTests();
  let calls = 0;
  const fetchMock: typeof fetch = async () => {
    calls += 1;
    const features = calls % 2 === 0
      ? Array.from({ length: 86 }, (_, index) => ({
          ...polygon,
          properties: { iso_3166_2: `RU-${index}` },
        }))
      : [polygon];
    return new Response(JSON.stringify(collection(features)), { status: 200 });
  };

  const first = await loadRussiaGeometry(fetchMock, 1_000, 1_000);
  const second = await loadRussiaGeometry(fetchMock, 1_001, 1_000);
  assert.equal(first, second);
  assert.equal(calls, 2);
  assert.equal(first.regions.features.length, 86);
  resetRussiaGeometryCacheForTests();
});

test('rejects incomplete administrative data', async () => {
  resetRussiaGeometryCacheForTests();
  const fetchMock: typeof fetch = async () =>
    new Response(JSON.stringify(collection()), { status: 200 });
  await assert.rejects(() => loadRussiaGeometry(fetchMock, 1_000, 1_000));
  resetRussiaGeometryCacheForTests();
});
