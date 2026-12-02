import test from 'node:test';
import assert from 'node:assert/strict';
import {
  handleTourRequest,
  normalizeTourApiServiceKey,
} from './tour.ts';

test('TourAPI service key normalization handles raw and already encoded service keys', () => {
  assert.equal(normalizeTourApiServiceKey('plain key+value'), 'plain%20key%2Bvalue');
  assert.equal(normalizeTourApiServiceKey('already%2Bencoded'), 'already%2Bencoded');
  assert.equal(normalizeTourApiServiceKey(''), '');
});

test('TourAPI proxy requires valid server-side key and does not call upstream when absent', async () => {
  let called = false;
  const result = await handleTourRequest(
    { endpoint: 'searchKeyword2', keyword: '경복궁' },
    { apiKey: '', fetchImpl: (async () => { called = true; return new Response('{}'); }) as typeof fetch }
  );
  assert.equal(result.status, 200);
  assert.equal(result.body.source, 'fallback');
  assert.equal(called, false);
});

test('TourAPI location search validates coordinates and sends bounded parameters through the server proxy', async () => {
  let requestedUrl = '';
  const result = await handleTourRequest(
    { endpoint: 'locationBasedList2', mapX: 126.978, mapY: 37.5665, radius: 350, numOfRows: 10 },
    {
      apiKey: 'server-secret',
      fetchImpl: (async (input: string | URL | Request) => {
        requestedUrl = String(input);
        return new Response(JSON.stringify({ response: { header: { resultCode: '0000' }, body: { items: '' } } }), { status: 200 });
      }) as typeof fetch,
    }
  );
  assert.equal(result.status, 200);
  assert.equal(result.body.source, 'tourapi');
  assert.match(requestedUrl, /locationBasedList2/);
  assert.match(requestedUrl, /mapX=126\.978/);
  assert.match(requestedUrl, /mapY=37\.5665/);
  assert.match(requestedUrl, /radius=350/);
  assert.match(requestedUrl, /serviceKey=server-secret/);

  const invalid = await handleTourRequest({ endpoint: 'locationBasedList2', mapX: 999, mapY: 37 });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.error, 'INVALID_COORDINATES');
});
