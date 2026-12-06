import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureCountryLoaded } from '../src/data/countryRegistry.ts';
import { PLACES } from '../src/data/masterData.ts';
import { handleAiPlannerRequest } from './ai-planner.ts';

test("AI planner does not send the prompt to a third party when no Gemini server key exists", async () => {
  await ensureCountryLoaded('KR');
  let fetchCalled = false;
  const result = await handleAiPlannerRequest(
    { prompt: '서울의 역사 명소를 둘러보고 싶어요', daysCount: 1, lang: 'ko', country: 'KR' },
    {
      apiKey: '',
      fetchImpl: (async () => {
        fetchCalled = true;
        throw new Error('Network must not be called without a configured key');
      }) as typeof fetch,
    }
  );

  assert.equal(result.status, 200);
  assert.equal(result.body.source, 'fallback');
  assert.equal(fetchCalled, false);
  assert.equal(Array.isArray(result.body.days), true);
});

test('AI planner uses the server-provided Gemini key and accepts only catalog place IDs', async () => {
  await ensureCountryLoaded('KR');
  let requestedUrl = '';
  let requestBody: Record<string, unknown> = {};
  const selectedPlaceId = PLACES[0].id;
  const mockFetch = (async (input: string | URL | Request, init?: RequestInit) => {
    requestedUrl = String(input);
    requestBody = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
    return new Response(
      JSON.stringify({
        output_text: JSON.stringify({
          summary: '서울의 대표 명소를 둘러보는 하루 일정입니다.',
          days: [{ placeIds: [selectedPlaceId, 'attacker-invented-place-id'] }],
        }),
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  const result = await handleAiPlannerRequest(
    { prompt: '서울에서 역사와 문화를 즐기고 싶어요', daysCount: 1, lang: 'ko', country: 'KR' },
    { apiKey: 'server-only-key', fetchImpl: mockFetch, timeoutMs: 1000 }
  );

  assert.equal(requestedUrl, 'https://generativelanguage.googleapis.com/v1beta/interactions');
  assert.equal(requestBody.model, process.env.GEMINI_MODEL || 'gemini-3.8-flash');
  assert.equal(requestBody.store, false);
  assert.equal(typeof requestBody.input, 'string');
  assert.ok(String(requestBody.input).includes('서울에서 역사와 문화를 즐기고 싶어요'));
  assert.equal(result.body.source, 'ai');
  const days = result.body.days as Array<{ stops: Array<{ placeId: string }> }>;
  assert.deepEqual(days[0].stops.map((stop) => stop.placeId), [selectedPlaceId]);
});

test('AI planner fallback generates Hong Kong and Macau itineraries cleanly without API key', async () => {
  await ensureCountryLoaded('HK');
  await ensureCountryLoaded('MO');

  const hkRes = await handleAiPlannerRequest(
    { prompt: '침사추이 야경과 센트럴 카페 2일', daysCount: 2, lang: 'ko', country: 'HK' },
    { apiKey: '' }
  );
  assert.equal(hkRes.status, 200);
  assert.equal(hkRes.body.source, 'fallback');
  assert.equal((hkRes.body.days as unknown[]).length, 2);

  const moRes = await handleAiPlannerRequest(
    { prompt: 'Macau historic centre and Cotai 2d', daysCount: 2, lang: 'en', country: 'MO' },
    { apiKey: '' }
  );
  assert.equal(moRes.status, 200);
  assert.equal(moRes.body.source, 'fallback');
  assert.equal((moRes.body.days as unknown[]).length, 2);

  await ensureCountryLoaded('TW');
  const twRes = await handleAiPlannerRequest(
    { prompt: 'Taipei 101, Jiufen and Sun Moon Lake 2d', daysCount: 2, lang: 'en', country: 'TW' },
    { apiKey: '' }
  );
  assert.equal(twRes.status, 200);
  assert.equal(twRes.body.source, 'fallback');
  assert.equal((twRes.body.days as unknown[]).length, 2);

  await ensureCountryLoaded('TH');
  const thRes = await handleAiPlannerRequest(
    { prompt: 'Bangkok Grand Palace and Chiang Mai cafes 2d', daysCount: 2, lang: 'en', country: 'TH' },
    { apiKey: '' }
  );
  assert.equal(thRes.status, 200);
  assert.equal(thRes.body.source, 'fallback');
  assert.equal((thRes.body.days as unknown[]).length, 2);

  await ensureCountryLoaded('VN');
  const vnRes = await handleAiPlannerRequest(
    { prompt: 'Da Nang Golden Bridge and Hoi An 2d', daysCount: 2, lang: 'en', country: 'VN' },
    { apiKey: '' }
  );
  assert.equal(vnRes.status, 200);
  assert.equal(vnRes.body.source, 'fallback');
  assert.equal((vnRes.body.days as unknown[]).length, 2);
});
