import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureCountryLoaded } from '../data/countryRegistry.ts';
import { getPlace } from '../data/masterData.ts';
import {
  buildShareClipboardText,
  decodeRouteShareCode,
  encodeRouteShareCode,
  extractRouteShareCode,
} from './routeShareCode.ts';

test('encodeRouteShareCode and decodeRouteShareCode round-trip multi-day itineraries', async () => {
  await ensureCountryLoaded('KR');
  const days = [
    {
      id: 'day-1',
      stops: [
        { placeId: 'sl-007', note: 'Morning' },
        { placeId: 'sl-008', note: '' },
      ],
    },
    {
      id: 'day-2',
      stops: [],
    },
    {
      id: 'day-3',
      stops: [
        { placeId: 'bs-001', note: 'Beach' },
        { placeId: 'bs-002', note: '' },
      ],
    },
  ];

  const code = encodeRouteShareCode(days);
  assert.ok(code.startsWith('KROUTE-'));
  assert.equal(encodeRouteShareCode([{ id: 'day-1', stops: [] }]), '');

  const decoded = decodeRouteShareCode(code, getPlace);
  assert.deepEqual(decoded, {
    code,
    days: [
      { placeIds: ['sl-007', 'sl-008'] },
      { placeIds: ['bs-001', 'bs-002'] },
    ],
  });
});

test('extractRouteShareCode and decodeRouteShareCode parse codes embedded in chat messages', async () => {
  await ensureCountryLoaded('KR');
  const code = encodeRouteShareCode([
    { id: 'day-1', stops: [{ placeId: 'jj-001', note: '' }, { placeId: 'jj-003', note: '' }] },
  ]);
  const noisyKakaoMessage = `안녕! 제주 여행 코스 보낼게~\n${buildShareClipboardText(code, 'ko')}\n재밌게 다녀와!`;

  assert.equal(extractRouteShareCode(noisyKakaoMessage), code);
  const decoded = decodeRouteShareCode(noisyKakaoMessage, getPlace);
  assert.deepEqual(decoded, {
    code,
    days: [{ placeIds: ['jj-001', 'jj-003'] }],
  });

  assert.equal(decodeRouteShareCode('hello no code here', getPlace), null);
  assert.equal(decodeRouteShareCode('KROUTE-invalid$$$', getPlace), null);
});
