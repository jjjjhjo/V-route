import { PLACES, PROVINCES, getPlace } from '../src/data/masterData.ts';
import {
  buildCompactCatalogForPrompt,
  generateSmartOfflineItinerary,
  validateAiItineraryDays,
} from '../src/utils/aiPlanner.ts';
import { sanitizeUserTextInput } from '../src/utils/security.ts';
import type { LanguageCode } from '../src/types/kroute.ts';
import {
  checkIpRateLimit,
  extractClientIp,
  jsonErrorResponse,
  methodNotAllowedResponse,
} from './_security.ts';

const ALLOWED_LANGS = new Set<LanguageCode>(['ko', 'en', 'ja', 'es', 'zh', 'ru']);
const POLLINATIONS_TEXT_ENDPOINT = 'https://text.pollinations.ai/';
const AI_REQUEST_TIMEOUT_MS = 6500;

export interface AiPlannerPayload {
  prompt?: unknown;
  days?: unknown;
  daysCount?: unknown;
  lang?: unknown;
}

export interface AiPlannerResponseData {
  status: number;
  body: Record<string, unknown>;
}

const COMPACT_CATALOG = buildCompactCatalogForPrompt(PLACES);

function extractJsonObject(rawText: string): { summary?: unknown; days?: unknown } | null {
  const cleaned = rawText
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();

  const tryParse = (candidate: string) => {
    try {
      const parsed = JSON.parse(candidate) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as { summary?: unknown; days?: unknown };
      }
    } catch {
      // Ignore parse failures and fall back
    }
    return null;
  };

  const direct = tryParse(cleaned);
  if (direct) return direct;

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return tryParse(cleaned.slice(firstBrace, lastBrace + 1));
  }
  return null;
}

function sanitizeSummary(raw: unknown, fallbackText: string): string {
  if (typeof raw !== 'string') return fallbackText;
  const cleaned = sanitizeUserTextInput(raw.replace(/[\r\n\t]+/g, ' ').trim(), 180);
  return cleaned || fallbackText;
}

export async function handleAiPlannerRequest(payload: AiPlannerPayload): Promise<AiPlannerResponseData> {
  const rawPrompt =
    typeof payload?.prompt === 'string'
      ? sanitizeUserTextInput(payload.prompt, 300).trim()
      : '';
  if (!rawPrompt) {
    return {
      status: 400,
      body: { error: 'INVALID_PROMPT', message: 'Prompt must be a non-empty string.' },
    };
  }
  if (rawPrompt.length > 240) {
    return {
      status: 400,
      body: { error: 'PROMPT_TOO_LONG', message: 'Prompt must be 240 characters or fewer.' },
    };
  }

  const rawDaysValue = payload?.daysCount ?? payload?.days;
  const rawDays = Number(rawDaysValue);
  const daysCount = Number.isFinite(rawDays) ? Math.max(1, Math.min(7, Math.round(rawDays))) : 2;

  const rawLang = typeof payload?.lang === 'string' ? (payload.lang as LanguageCode) : 'ko';
  const lang: LanguageCode = ALLOWED_LANGS.has(rawLang) ? rawLang : 'ko';

  const systemInstruction = [
    'You are the V.ROUTE South Korea trip itinerary planner.',
    'Return ONLY strict valid JSON matching {"summary": string, "days": [{"placeIds": string[]}]}.',
    'Select ONLY exact place IDs from the provided catalog JSON. Never invent IDs.',
    'Pick 3 to 5 geographically coherent places per day, balancing landmarks and cafes.',
    `Write "summary" as one concise sentence in language "${lang}".`,
    'Catalog JSON:',
    JSON.stringify(COMPACT_CATALOG),
  ].join('\n');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AI_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(POLLINATIONS_TEXT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain',
      },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: systemInstruction },
          {
            role: 'user',
            content: `Create a ${daysCount}-day South Korea travel route for: "${rawPrompt}"`,
          },
        ],
        model: 'openai',
        jsonMode: true,
        seed: 42,
      }),
      signal: controller.signal,
    });

    if (response.ok) {
      const text = await response.text();
      const parsed = extractJsonObject(text);
      if (parsed && Array.isArray(parsed.days) && parsed.days.length > 0) {
        const validatedDays = validateAiItineraryDays(
          parsed.days as { placeIds?: unknown }[],
          daysCount,
          getPlace,
          PLACES
        );

        const hasValidPlace = validatedDays.some((d) => d.stops.length > 0);
        if (hasValidPlace) {
          return {
            status: 200,
            body: {
              source: 'ai',
              summary: sanitizeSummary(parsed.summary, rawPrompt),
              days: validatedDays,
            },
          };
        }
      }
    }
  } catch {
    // Timeout or external API issue — cleanly fall back to deterministic route builder below
  } finally {
    clearTimeout(timer);
  }

  const fallback = generateSmartOfflineItinerary(
    rawPrompt,
    daysCount,
    PLACES,
    PROVINCES,
    getPlace,
    lang
  );

  return {
    status: 200,
    body: {
      source: 'fallback',
      summary: fallback.summary,
      days: fallback.days,
    },
  };
}

export async function POST(request: Request): Promise<Response> {
  const clientIp = extractClientIp(request.headers);
  const limit = checkIpRateLimit(clientIp);
  if (!limit.allowed) {
    return jsonErrorResponse(
      429,
      'RATE_LIMIT_EXCEEDED',
      'Too many requests. Please try again shortly.',
      { 'Retry-After': String(limit.retryAfterSec) }
    );
  }

  try {
    const body = (await request.json()) as AiPlannerPayload;
    const result = await handleAiPlannerRequest(body);
    return new Response(JSON.stringify(result.body), {
      status: result.status,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return jsonErrorResponse(400, 'INVALID_JSON', 'Invalid JSON request body.');
  }
}

export function GET(): Response {
  return methodNotAllowedResponse('POST');
}
export function PUT(): Response {
  return methodNotAllowedResponse('POST');
}
export function PATCH(): Response {
  return methodNotAllowedResponse('POST');
}
export function DELETE(): Response {
  return methodNotAllowedResponse('POST');
}
