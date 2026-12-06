import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureCountryLoaded } from '../data/countryRegistry.ts';
import { getPlace } from '../data/masterData.ts';
import { optimizeDayStops } from './routeOptimizer.ts';
import { calculateDaySegments, calculateTotalTravel } from './travelTime.ts';

test('optimizeDayStops leaves < 3 stops unchanged', async () => {
  await ensureCountryLoaded('KR');
  const twoStops = [
    { placeId: 'sl-007', note: 'Start' },
    { placeId: 'sl-014', note: 'Market' },
  ];
  const res = optimizeDayStops(twoStops, getPlace);
  assert.equal(res.changed, false);
  assert.deepEqual(res.stops, twoStops);
});

test('optimizeDayStops reorders zigzag itinerary while keeping index 0 fixed and preserving notes', async () => {
  await ensureCountryLoaded('KR');
  // Zigzag across Seoul: Gyeongbokgung (north-west) -> Lotte World Tower (south-east) -> Bukchon (right next to Gyeongbokgung) -> Yeouido (west)
  const zigzag = [
    { placeId: 'sl-007', note: 'Morning palace' },
    { placeId: 'sl-020', note: 'Tower view' },
    { placeId: 'sl-008', note: 'Hanok walk' },
    { placeId: 'sl-027', note: 'River picnic' },
  ];

  const before = calculateTotalTravel(calculateDaySegments(zigzag, getPlace));
  const result = optimizeDayStops(zigzag, getPlace);
  const after = calculateTotalTravel(calculateDaySegments(result.stops, getPlace));

  assert.equal(result.changed, true);
  assert.equal(result.stops[0].placeId, 'sl-007');
  assert.equal(result.stops[0].note, 'Morning palace');
  assert.ok(result.savedMinutes > 0);
  assert.ok(after.totalDistanceKm < before.totalDistanceKm);

  const noteMap = new Map(result.stops.map((s) => [s.placeId, s.note]));
  assert.equal(noteMap.get('sl-020'), 'Tower view');
  assert.equal(noteMap.get('sl-008'), 'Hanok walk');
  assert.equal(noteMap.get('sl-027'), 'River picnic');
});

test('optimizeDayStops is idempotent once route is already optimal', async () => {
  await ensureCountryLoaded('KR');
  const zigzag = [
    { placeId: 'sl-007', note: '' },
    { placeId: 'sl-020', note: '' },
    { placeId: 'sl-008', note: '' },
    { placeId: 'sl-027', note: '' },
  ];
  const first = optimizeDayStops(zigzag, getPlace);
  const second = optimizeDayStops(first.stops, getPlace);
  assert.equal(second.changed, false);
  assert.equal(second.savedMinutes, 0);
});
