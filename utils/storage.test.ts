import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STORAGE_KEY,
  exportPlannerBackupJson,
  getDefaultPlannerState,
  loadPlannerState,
  parsePlannerBackupJson,
  sanitizePlannerState,
  savePlannerState,
} from './storage.ts';

function createMemoryStorage(initial: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

test('loadPlannerState returns default state when empty or malformed JSON', () => {
  const emptyStorage = createMemoryStorage();
  assert.deepEqual(loadPlannerState(emptyStorage), getDefaultPlannerState());

  const brokenStorage = createMemoryStorage({ [STORAGE_KEY]: '{invalid-json' });
  assert.deepEqual(loadPlannerState(brokenStorage), getDefaultPlannerState());
});

test('savePlannerState and loadPlannerState round-trip days, memos, savedIds, lang, activeDayIdx, and tripStartDate', () => {
  const mem = createMemoryStorage();
  const sample = {
    lang: 'ja' as const,
    days: [
      { id: 'day-1', stops: [{ placeId: 'sl-007', note: 'Morning palace tour' }] },
      { id: 'day-2', stops: [{ placeId: 'bs-001', note: 'Sunset walk' }] },
    ],
    savedIds: ['sl-007', 'jj-001'],
    activeDayIdx: 1,
    nextDayId: 3,
    tripStartDate: '2026-12-24',
  };

  assert.equal(savePlannerState(sample, mem), true);
  const restored = loadPlannerState(mem);
  assert.deepEqual(restored, sample);
});

test('sanitizePlannerState clamps out-of-range activeDayIdx, validates tripStartDate, and deduplicates stops & savedIds', () => {
  const cleaned = sanitizePlannerState({
    lang: 'unknown',
    days: [
      {
        id: 'day-3',
        stops: [
          { placeId: 'sl-001', note: 'First' },
          { placeId: 'sl-001', note: 'Duplicate' },
          { placeId: '', note: 'Invalid' },
        ],
      },
    ],
    savedIds: ['sl-001', 'sl-001', 123],
    activeDayIdx: 99,
    nextDayId: 1,
    tripStartDate: '2026-02-31',
  });

  assert.equal(cleaned.lang, 'ko');
  assert.equal(cleaned.activeDayIdx, 0);
  assert.equal(cleaned.days[0].stops.length, 1);
  assert.equal(cleaned.days[0].stops[0].note, 'First');
  assert.deepEqual(cleaned.savedIds, ['sl-001']);
  assert.ok(cleaned.nextDayId >= 4);
  assert.match(cleaned.tripStartDate, /^\d{4}-\d{2}-\d{2}$/);
  assert.notEqual(cleaned.tripStartDate, '2026-02-31');
});

test('exportPlannerBackupJson and parsePlannerBackupJson round-trip valid backups and reject invalid files', () => {
  const sample = {
    lang: 'en' as const,
    days: [{ id: 'day-1', stops: [{ placeId: 'sl-007', note: 'Palace' }] }],
    savedIds: ['sl-007'],
    activeDayIdx: 0,
    nextDayId: 2,
    tripStartDate: '2026-12-10',
  };

  const { jsonContent, filename } = exportPlannerBackupJson(sample, new Date('2026-11-28T10:00:00Z'));
  assert.equal(filename, 'v-route-backup-2026-11-28.json');

  const restored = parsePlannerBackupJson(jsonContent);
  assert.deepEqual(restored, sample);

  // Previous K-ROUTE backup envelopes remain readable after the V.ROUTE rename.
  const legacyBackup = JSON.stringify({ app: 'K-ROUTE', version: 1, exportedAt: '2026-01-01T00:00:00.000Z', state: sample });
  assert.deepEqual(parsePlannerBackupJson(legacyBackup), sample);

  assert.equal(parsePlannerBackupJson('not json'), null);
  assert.equal(parsePlannerBackupJson('{"foo":"bar"}'), null);

  for (const country of ['HK', 'MO', 'TW', 'TH', 'VN'] as const) {
    const cleaned = sanitizePlannerState({ country, lang: 'en', days: [{ id: 'day-1', stops: [] }], savedIds: [] });
    assert.equal(cleaned.country, country);
  }
});
