import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureAllCountriesLoaded } from '../data/countryRegistry.ts';
import { PLACES, getPlace } from '../data/masterData.ts';
import { CURATED_ROUTES } from '../data/curatedRoutes.ts';
import { encodeRouteShareCode } from './routeShareCode.ts';
import { resolveDirectEntry } from './deepLink.ts';

const sampleRouteCode = encodeRouteShareCode([
  { id: 'day-1', stops: [{ placeId: 'sl-007', note: '' }] },
]);

test('route hash is resolved before rendering the landing portal', async () => {
  await ensureAllCountriesLoaded();
  const result = resolveDirectEntry('', `#route=${sampleRouteCode}`, PLACES, CURATED_ROUTES);
  assert.equal(result?.kind, 'route');
  if (result?.kind === 'route') assert.deepEqual(result.days, [['sl-007']]);
});

test('place query opens the matching place by ID or localized name', async () => {
  await ensureAllCountriesLoaded();
  const byId = resolveDirectEntry('?place=sl-007', '', PLACES, CURATED_ROUTES);
  const byName = resolveDirectEntry('?place=%EA%B2%BD%EB%B3%B5%EA%B6%81', '', PLACES, CURATED_ROUTES);
  assert.equal(byId?.kind, 'place');
  assert.equal(byName?.kind, 'place');
  if (byId?.kind === 'place') assert.equal(byId.placeId, 'sl-007');
  if (byName?.kind === 'place') assert.equal(byName.placeId, 'sl-007');
});

test('course query resolves KR and JP curated course IDs', async () => {
  await ensureAllCountriesLoaded();
  const result = resolveDirectEntry('?course=cr-seoul-classic', '', PLACES, CURATED_ROUTES);
  assert.equal(result?.kind, 'course');
  if (result?.kind === 'course') {
    assert.equal(result.provinceId, 'SEOUL');
    assert.deepEqual(result.days[0], ['sl-007', 'sl-008', 'sl-015', 'sl-016', 'sl-012']);
  }

  const jpPlace = getPlace('jp-tyo-01');
  assert.ok(jpPlace);
});

test('unknown direct-entry values do not suppress the landing portal', async () => {
  await ensureAllCountriesLoaded();
  assert.equal(resolveDirectEntry('?place=not-a-place', '', PLACES, CURATED_ROUTES), null);
  assert.equal(resolveDirectEntry('?course=not-a-course', '', PLACES, CURATED_ROUTES), null);
});

test('privacy page query resolves to privacy direct entry', async () => {
  await ensureAllCountriesLoaded();
  const result = resolveDirectEntry('?page=privacy', '', PLACES, CURATED_ROUTES);
  assert.deepEqual(result, { kind: 'privacy' });
});

