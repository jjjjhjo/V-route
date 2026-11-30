import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { PLACES, getPlace } from '../src/data/masterData.ts';
import { buildCompactCatalogForPrompt, validateAiItineraryDays } from '../src/utils/aiPlanner.ts';
import type { LanguageCode } from '../src/types/kroute.ts';

const ALLOWED_LANGS = new Set<LanguageCode>(['ko', 'en', 'ja', 'es', 'zh', 'ru']);

export interface AiPlannerPayload {
  prompt?: unknown;
  days?: unknown;
  lang?: unknown;
}

export interface AiPlannerResponseData {
  status: number;
  body: Record<string, unknown>;
}

const COMPACT_CATALOG = buildCompactCatalogForPrompt(PLACES);

function isConfiguredApiKey(rawKey: string | undefined): rawKey is string {
  const trimmed = (rawKey || '').trim();
  if (!trimmed) return false;
  if (trimmed === 'MY_GEMINI_API_KEY') return false;
  return true;
}

export async function handleAiPlannerRequest(payload: AiPlannerPayload): Promise<AiPlannerResponseData> {
  const rawPrompt = typeof payload?.prompt === 'string' ? payload.prompt.trim() : '';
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

  const rawDays = Number(payload?.days);
  const daysCount = Number.isFinite(rawDays) ? Math.max(1, Math.min(7, Math.round(rawDays))) : 2;

  const rawLang = typeof payload?.lang === 'string' ? (payload.lang as LanguageCode) : 'ko';
  const lang: LanguageCode = ALLOWED_LANGS.has(rawLang) ? rawLang : 'ko';

  const apiKey = process.env.GEMINI_API_KEY;
  if (!isConfiguredApiKey(apiKey)) {
    return {
      status: 503,
      body: {
        error: 'AI_KEY_UNCONFIGURED',
        message: 'Server Gemini API key is not configured.',
      },
    };
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const systemInstruction = [
      'You are the K-ROUTE South Korea trip itinerary planner.',
      'Select ONLY valid place IDs from the provided JSON catalog.',
      'Never invent place IDs. Pick 3 to 5 geographically coherent places per day, mixing iconic sights and viral cafes when appropriate.',
      `Write the short "summary" field in language code "${lang}".`,
      'Catalog JSON:',
      JSON.stringify(COMPACT_CATALOG),
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Create a ${daysCount}-day South Korea itinerary for request: "${rawPrompt}"`,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: 'Concise 1-sentence summary of the generated itinerary.',
            },
            days: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  placeIds: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Exact catalog place IDs ordered geographically for this day.',
                  },
                },
                required: ['placeIds'],
              },
            },
          },
          required: ['summary', 'days'],
        },
      },
    });

    const rawText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawText) as {
      summary?: unknown;
      days?: { placeIds?: unknown }[];
    };

    const validatedDays = validateAiItineraryDays(
      Array.isArray(parsed.days) ? parsed.days : [],
      daysCount,
      getPlace,
      PLACES
    );

    const summary =
      typeof parsed.summary === 'string' && parsed.summary.trim().length > 0
        ? parsed.summary.trim().slice(0, 180)
        : rawPrompt;

    return {
      status: 200,
      body: {
        source: 'gemini',
        summary,
        days: validatedDays,
      },
    };
  } catch (err) {
    console.error('Gemini AI planner error:', err instanceof Error ? err.message : 'Unknown error');
    return {
      status: 502,
      body: {
        error: 'AI_GENERATION_FAILED',
        message: 'Unable to generate route from AI service right now.',
      },
    };
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as AiPlannerPayload;
    const result = await handleAiPlannerRequest(body);
    return new Response(JSON.stringify(result.body), {
      status: result.status,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(
      JSON.stringify({ error: 'INVALID_JSON', message: 'Invalid JSON request body.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
