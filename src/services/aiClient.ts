import type {
  AiConfig,
  EssayCriterionFeedback,
  EssayEvaluation,
  EssayImprovement,
  EssayTaskType,
  GeneratedVocabItem,
  ListeningPart,
  ListeningPracticeItem,
  ListeningQuestion,
  ListeningTranscriptLine,
  ReadingQuestion,
  SpeakingFollowUp,
  Task1VisualData,
  VocabTag,
  WritingPromptCategory,
} from '../types';
import { roundIeltsBand } from '../features/dashboard/dashboardUtils';
import { buildAiProfileContext } from '../hooks/useUserProfile';

export const AI_CONFIG_STORAGE_KEY = 'ielts_ai_config';
export const DEV_PROXY_API_URL = '/api/freeai/api/v1/chat/completions';

export const DEFAULT_AI_CONFIG: AiConfig = {
  apiUrl: 'https://www.freeai.com/api/v1/chat/completions',
  apiKey: (import.meta.env.VITE_AI_API_KEY ?? '').trim(),
  model: 'cheaperinference/nemotron-3.5-lightning-free',
};

export type AiErrorKind =
  | 'cors_or_network'
  | 'timeout'
  | 'http'
  | 'empty'
  | 'config';

export class AiClientError extends Error {
  readonly kind: AiErrorKind;
  readonly statusCode?: number;
  readonly serverBody?: string;
  readonly hint: string;

  constructor(params: {
    message: string;
    kind: AiErrorKind;
    hint: string;
    statusCode?: number;
    serverBody?: string;
  }) {
    super(params.message);
    this.name = 'AiClientError';
    this.kind = params.kind;
    this.hint = params.hint;
    this.statusCode = params.statusCode;
    this.serverBody = params.serverBody;
  }
}

export interface FormattedAiError {
  title: string;
  message: string;
  hint?: string;
  details?: string;
  statusCode?: number;
  kind?: AiErrorKind;
}

export function formatAiError(error: unknown): FormattedAiError {
  if (error instanceof AiClientError) {
    let title = 'AI request failed';
    if (error.kind === 'cors_or_network') {
      title = 'Network / CORS error';
    } else if (error.kind === 'timeout') {
      title = 'Request timed out';
    } else if (error.kind === 'http' && error.statusCode) {
      title = `HTTP ${error.statusCode}`;
    } else if (error.kind === 'empty') {
      title = 'Empty AI response';
    } else if (error.kind === 'config') {
      title = 'Configuration error';
    }

    return {
      title,
      message: error.message,
      hint: error.hint,
      details: error.serverBody,
      statusCode: error.statusCode,
      kind: error.kind,
    };
  }

  if (error instanceof Error) {
    return {
      title: 'AI error',
      message: error.message,
    };
  }

  return {
    title: 'AI error',
    message: typeof error === 'string' ? error : 'An unexpected error occurred.',
  };
}

export interface AiConnectionTestResult {
  ok: boolean;
  statusCode?: number;
  latencyMs: number;
  replyPreview?: string;
  errorKind?: AiErrorKind;
  errorMessage?: string;
  serverBody?: string;
  hint?: string;
}

const VALID_VOCAB_TAGS = new Set<VocabTag>([
  'Environment',
  'Education',
  'Technology',
  'Health',
  'Grammar',
  'Other',
]);

const VALID_WRITING_CATEGORIES = new Set<WritingPromptCategory>([
  'Technology',
  'Environment',
  'Education',
  'Work',
  'Health',
  'Society',
]);

export function getAiConfig(): AiConfig {
  if (typeof window === 'undefined') {
    return DEFAULT_AI_CONFIG;
  }

  try {
    const raw = window.localStorage.getItem(AI_CONFIG_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_AI_CONFIG;
    }
    const parsed = JSON.parse(raw) as Partial<AiConfig>;
    return {
      apiUrl: parsed.apiUrl?.trim() || DEFAULT_AI_CONFIG.apiUrl,
      apiKey: parsed.apiKey?.trim() || DEFAULT_AI_CONFIG.apiKey,
      model: parsed.model?.trim() || DEFAULT_AI_CONFIG.model,
    };
  } catch {
    return DEFAULT_AI_CONFIG;
  }
}

export function saveAiConfig(config: AiConfig): void {
  if (typeof window === 'undefined') {
    return;
  }

  const normalized: AiConfig = {
    apiUrl: config.apiUrl.trim() || DEFAULT_AI_CONFIG.apiUrl,
    apiKey: config.apiKey.trim() || DEFAULT_AI_CONFIG.apiKey,
    model: config.model.trim() || DEFAULT_AI_CONFIG.model,
  };

  window.localStorage.setItem(AI_CONFIG_STORAGE_KEY, JSON.stringify(normalized));
}

export function resetAiConfig(): AiConfig {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(AI_CONFIG_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  return DEFAULT_AI_CONFIG;
}

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

function stripThinkAndFences(raw: string): string {
  return raw
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

function extractBalancedJson(text: string): string | null {
  const firstObj = text.indexOf('{');
  const firstArr = text.indexOf('[');
  let start = -1;
  let openChar = '';
  let closeChar = '';

  if (firstObj !== -1 && (firstArr === -1 || firstObj < firstArr)) {
    start = firstObj;
    openChar = '{';
    closeChar = '}';
  } else if (firstArr !== -1) {
    start = firstArr;
    openChar = '[';
    closeChar = ']';
  } else {
    return null;
  }

  let depth = 0;
  let inString = false;
  let isEscaped = false;

  for (let i = start; i < text.length; i += 1) {
    const ch = text[i];

    if (inString) {
      if (isEscaped) {
        isEscaped = false;
      } else if (ch === '\\') {
        isEscaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      continue;
    }

    if (ch === openChar) {
      depth += 1;
    } else if (ch === closeChar) {
      depth -= 1;
      if (depth === 0) {
        return text.slice(start, i + 1);
      }
    }
  }

  return null;
}

export function parseAiJsonSafe<T>(
  rawContent: string,
): { ok: true; data: T } | { ok: false; rawText: string } {
  const cleaned = stripThinkAndFences(rawContent);

  try {
    return { ok: true, data: JSON.parse(cleaned) as T };
  } catch {
    const fencedMatch = rawContent.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fencedMatch?.[1]) {
      try {
        return { ok: true, data: JSON.parse(fencedMatch[1].trim()) as T };
      } catch {
        // Fall through to balanced scan
      }
    }

    const balanced = extractBalancedJson(cleaned);
    if (balanced) {
      try {
        return { ok: true, data: JSON.parse(balanced) as T };
      } catch {
        // Fall through to plain text fallback
      }
    }

    return { ok: false, rawText: cleaned || rawContent.trim() };
  }
}

function extractServerErrorMessage(serverBody: string): string | null {
  if (!serverBody.trim()) {
    return null;
  }

  try {
    const parsed = JSON.parse(serverBody) as {
      error?: { message?: string } | string;
      message?: string;
      detail?: string;
    };
    if (typeof parsed.error === 'string' && parsed.error.trim()) {
      return parsed.error.trim();
    }
    if (
      parsed.error &&
      typeof parsed.error === 'object' &&
      typeof parsed.error.message === 'string' &&
      parsed.error.message.trim()
    ) {
      return parsed.error.message.trim();
    }
    if (typeof parsed.message === 'string' && parsed.message.trim()) {
      return parsed.message.trim();
    }
    if (typeof parsed.detail === 'string' && parsed.detail.trim()) {
      return parsed.detail.trim();
    }
  } catch {
    // Non-JSON server response
  }

  return null;
}

function classifyHttpError(status: number, serverBody: string): AiClientError {
  const trimmedBody = serverBody.trim().slice(0, 800);
  const extractedMessage = extractServerErrorMessage(trimmedBody);

  if (status === 401 || status === 403) {
    return new AiClientError({
      kind: 'http',
      statusCode: status,
      message:
        extractedMessage ||
        `Authentication failed (HTTP ${status}). Your API key may be invalid, expired, or lack access to this model.`,
      hint: 'Open AI settings in the header, verify your API key and model name, then click Test connection.',
      serverBody: trimmedBody || undefined,
    });
  }

  if (status === 404) {
    return new AiClientError({
      kind: 'http',
      statusCode: status,
      message:
        extractedMessage ||
        'Endpoint or model not found (HTTP 404).',
      hint: 'Double-check the API URL (should end with /chat/completions) and confirm the model identifier exists.',
      serverBody: trimmedBody || undefined,
    });
  }

  if (status === 429) {
    return new AiClientError({
      kind: 'http',
      statusCode: status,
      message:
        extractedMessage ||
        'Rate limit or quota exceeded (HTTP 429).',
      hint: 'Wait a short while before retrying, or switch to another free/paid model in AI settings.',
      serverBody: trimmedBody || undefined,
    });
  }

  if (status >= 500) {
    return new AiClientError({
      kind: 'http',
      statusCode: status,
      message:
        extractedMessage ||
        `The AI provider returned a server error (HTTP ${status}).`,
      hint: 'The upstream API appears temporarily unavailable. Retry in a few moments or run Test connection.',
      serverBody: trimmedBody || undefined,
    });
  }

  return new AiClientError({
    kind: 'http',
    statusCode: status,
    message: extractedMessage || `AI request failed with HTTP ${status}.`,
    hint: 'Inspect the server response below and verify your endpoint, API key, and model in AI settings.',
    serverBody: trimmedBody || undefined,
  });
}

function classifyFetchError(err: unknown, apiUrl: string): AiClientError {
  if (err instanceof AiClientError) {
    return err;
  }

  if (err instanceof DOMException && err.name === 'AbortError') {
    return new AiClientError({
      kind: 'timeout',
      message: 'The AI endpoint did not respond in time (timeout reached).',
      hint: 'Try again shortly or switch to a faster model in AI settings.',
    });
  }

  if (err instanceof TypeError) {
    const isDirectFreeAi = apiUrl.includes('freeai.com') && apiUrl.startsWith('http');
    const hint = isDirectFreeAi
      ? import.meta.env.DEV
        ? 'The browser blocked the direct request (likely CORS). Open AI settings and click "Use local Vite proxy" to route requests through localhost during development. Note: the Android APK uses native HTTP and avoids browser CORS restrictions.'
        : 'The browser blocked the direct request (likely CORS or network offline). Use a CORS-enabled OpenAI-compatible proxy endpoint in AI settings. Note: the Android APK uses native HTTP and avoids browser CORS restrictions.'
      : 'Check your internet connection, verify the API URL, and ensure the endpoint allows browser CORS requests (or use the Android APK).';

    return new AiClientError({
      kind: 'cors_or_network',
      message: `Could not reach ${apiUrl} (${err.message || 'NetworkError / CORS blocked'}).`,
      hint,
    });
  }

  return new AiClientError({
    kind: 'http',
    message: err instanceof Error ? err.message : 'Unexpected error while contacting the AI service.',
    hint: 'Open AI settings and run Test connection to inspect diagnostics.',
  });
}

async function requestChatCompletion(
  messages: ChatMessage[],
  temperature = 0.4,
  overrideConfig?: AiConfig,
  timeoutMs = 45000,
): Promise<{ content: string; statusCode: number }> {
  const config = overrideConfig
    ? {
        apiUrl: overrideConfig.apiUrl.trim() || DEFAULT_AI_CONFIG.apiUrl,
        apiKey: overrideConfig.apiKey.trim() || DEFAULT_AI_CONFIG.apiKey,
        model: overrideConfig.model.trim() || DEFAULT_AI_CONFIG.model,
      }
    : getAiConfig();

  if (!config.apiKey.trim()) {
    throw new AiClientError({
      kind: 'config',
      message: 'No AI API key configured.',
      hint: 'Open AI settings in the top bar, enter your OpenAI-compatible API key, and click Save settings.',
    });
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(config.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        temperature,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw classifyHttpError(response.status, errorText);
    }

    const rawBody = await response.text();
    let data: {
      choices?: Array<{ message?: { content?: string } }>;
      error?: { message?: string };
    };

    try {
      data = JSON.parse(rawBody);
    } catch {
      throw new AiClientError({
        kind: 'empty',
        statusCode: response.status,
        message: 'Server returned HTTP 200, but the response body was not valid JSON.',
        hint: 'Verify that your API URL points to an OpenAI-compatible /chat/completions endpoint.',
        serverBody: rawBody.slice(0, 800) || undefined,
      });
    }

    if (data.error?.message) {
      throw new AiClientError({
        kind: 'http',
        statusCode: response.status,
        message: data.error.message,
        hint: 'Check your model access and API key in AI settings.',
        serverBody: rawBody.slice(0, 800),
      });
    }

    const content = data.choices?.[0]?.message?.content;
    if (!content || typeof content !== 'string') {
      throw new AiClientError({
        kind: 'empty',
        statusCode: response.status,
        message: 'The AI returned an empty message content.',
        hint: 'Try again or choose a different model in AI settings.',
        serverBody: rawBody.slice(0, 800),
      });
    }

    return { content, statusCode: response.status };
  } catch (err) {
    throw classifyFetchError(err, config.apiUrl);
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function testAiConnection(
  overrideConfig?: AiConfig,
): Promise<AiConnectionTestResult> {
  const startedAt = performance.now();
  try {
    const { content, statusCode } = await requestChatCompletion(
      [{ role: 'user', content: 'hello' }],
      0,
      overrideConfig,
      20000,
    );
    const latencyMs = Math.round(performance.now() - startedAt);
    const cleaned = stripThinkAndFences(content);
    return {
      ok: true,
      statusCode,
      latencyMs,
      replyPreview: cleaned.slice(0, 180) || content.slice(0, 180),
    };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - startedAt);
    const formatted = formatAiError(err);
    return {
      ok: false,
      statusCode: formatted.statusCode,
      latencyMs,
      errorKind: formatted.kind,
      errorMessage: formatted.message,
      serverBody: formatted.details,
      hint: formatted.hint,
    };
  }
}

function normalizeVocabTag(raw: unknown): VocabTag {
  if (typeof raw === 'string') {
    const match = [...VALID_VOCAB_TAGS].find(
      (tag) => tag.toLowerCase() === raw.trim().toLowerCase(),
    );
    if (match) {
      return match;
    }
  }
  return 'Other';
}

function normalizeWritingCategory(
  raw: unknown,
  fallback: WritingPromptCategory,
): WritingPromptCategory {
  if (typeof raw === 'string') {
    const match = [...VALID_WRITING_CATEGORIES].find(
      (cat) => cat.toLowerCase() === raw.trim().toLowerCase(),
    );
    if (match) {
      return match;
    }
  }
  return fallback;
}

export async function generateVocabAndCollocations(
  topicOrWord: string,
): Promise<{ items: GeneratedVocabItem[]; rawText?: string }> {
  const input = topicOrWord.trim();
  if (!input) {
    throw new AiClientError({
      kind: 'config',
      message: 'Enter a topic or word first.',
      hint: 'Try a topic like "urban transport", "environment", or a single word like "mitigate".',
    });
  }

  const { content } = await requestChatCompletion(
    [
      {
        role: 'system',
        content:
          'You are an IELTS Band 8.5 vocabulary tutor. Respond with strictly valid JSON only (no markdown, no explanation). Return a JSON array of 5 objects with keys: "term" (string), "collocations" (array of 3 natural academic collocations), "definition" (concise academic English definition), "example" (one natural Band 7.5+ IELTS sentence), and "tag" (one of: "Environment", "Education", "Technology", "Health", "Grammar", "Other").' +
          buildAiProfileContext(),
      },
      {
        role: 'user',
        content: `Generate 5 high-band IELTS vocabulary items and collocations related to: "${input}".`,
      },
    ],
    0.5,
  );

  const parsed = parseAiJsonSafe<unknown>(content);
  if (!parsed.ok) {
    return { items: [], rawText: parsed.rawText };
  }

  const list = Array.isArray(parsed.data)
    ? parsed.data
    : parsed.data &&
        typeof parsed.data === 'object' &&
        Array.isArray((parsed.data as { items?: unknown }).items)
      ? (parsed.data as { items: unknown[] }).items
      : null;

  if (!list || list.length === 0) {
    return { items: [], rawText: stripThinkAndFences(content) };
  }

  const normalized: GeneratedVocabItem[] = list
    .filter((entry): entry is Record<string, unknown> => !!entry && typeof entry === 'object')
    .map((entry) => ({
      term: String(entry.term ?? '').trim(),
      collocations: Array.isArray(entry.collocations)
        ? entry.collocations.map((c) => String(c).trim()).filter(Boolean).slice(0, 4)
        : [],
      definition: String(entry.definition ?? '').trim(),
      example: String(entry.example ?? '').trim(),
      tag: normalizeVocabTag(entry.tag),
    }))
    .filter((item) => item.term.length > 0 && item.definition.length > 0);

  if (normalized.length === 0) {
    return { items: [], rawText: stripThinkAndFences(content) };
  }

  return { items: normalized };
}

function summarizeTask1Visual(visual?: Task1VisualData): string {
  if (!visual) {
    return '';
  }

  if (visual.type === 'line' || visual.type === 'bar') {
    const lines = visual.series.map(
      (s) =>
        `${s.name}: ${visual.labels
          .map((lbl, idx) => `${lbl}=${s.values[idx] ?? 'N/A'}`)
          .join(', ')}`,
    );
    return `\n\nChart Data (${visual.title}, unit: ${visual.unit}):\n${lines.join('\n')}`;
  }

  if (visual.type === 'table') {
    const rows = visual.rows.map(
      (r) =>
        `${r.label}: ${visual.columns
          .map((col, idx) => `${col}=${r.values[idx] ?? 'N/A'}`)
          .join(', ')}`,
    );
    return `\n\nTable Data (${visual.title}, unit: ${visual.unit}):\n${rows.join('\n')}`;
  }

  if (visual.type === 'pie') {
    const charts = visual.charts.map(
      (c) =>
        `${c.label}: ${c.slices.map((s) => `${s.label}=${s.value}${visual.unit}`).join(', ')}`,
    );
    return `\n\nPie Chart Data (${visual.title}):\n${charts.join('\n')}`;
  }

  if (visual.type === 'maps') {
    const maps = visual.maps.map(
      (m) => `${m.label}: ${m.zones.map((z) => z.label).join(', ')}`,
    );
    return `\n\nMap Features (${visual.title}):\n${maps.join('\n')}`;
  }

  return '';
}

function sanitizeTask1Visual(raw: unknown): Task1VisualData | undefined {
  if (!raw || typeof raw !== 'object') {
    return undefined;
  }

  const obj = raw as Record<string, unknown>;
  const type = String(obj.type ?? '').toLowerCase();
  const title = String(obj.title ?? '').trim() || 'Task 1 Visual';
  const unit = String(obj.unit ?? '').trim();

  if ((type === 'line' || type === 'bar') && Array.isArray(obj.labels) && Array.isArray(obj.series)) {
    const labels = obj.labels.map((l) => String(l).trim()).filter(Boolean);
    const series = obj.series
      .filter((s): s is Record<string, unknown> => !!s && typeof s === 'object')
      .map((s) => ({
        name: String(s.name ?? '').trim() || 'Series',
        values: Array.isArray(s.values)
          ? s.values.map((v) => Number(v)).filter((n) => Number.isFinite(n))
          : [],
      }))
      .filter((s) => s.values.length === labels.length && s.values.length >= 2);

    if (labels.length >= 2 && series.length >= 1) {
      return { type, title, unit: unit || '%', labels, series };
    }
  }

  if (type === 'table' && Array.isArray(obj.columns) && Array.isArray(obj.rows)) {
    const columns = obj.columns.map((c) => String(c).trim()).filter(Boolean);
    const rows = obj.rows
      .filter((r): r is Record<string, unknown> => !!r && typeof r === 'object')
      .map((r) => ({
        label: String(r.label ?? '').trim() || 'Row',
        values: Array.isArray(r.values)
          ? r.values.slice(0, columns.length).map((v) =>
              typeof v === 'number' || typeof v === 'string' ? v : String(v ?? ''),
            )
          : [],
      }))
      .filter((r) => r.values.length === columns.length);

    if (columns.length >= 2 && rows.length >= 2) {
      return { type: 'table', title, unit, columns, rows };
    }
  }

  if (type === 'pie' && Array.isArray(obj.charts)) {
    const charts = obj.charts
      .filter((c): c is Record<string, unknown> => !!c && typeof c === 'object')
      .map((c) => ({
        label: String(c.label ?? '').trim() || 'Period',
        slices: Array.isArray(c.slices)
          ? c.slices
              .filter((s): s is Record<string, unknown> => !!s && typeof s === 'object')
              .map((s) => ({
                label: String(s.label ?? '').trim() || 'Item',
                value: Number(s.value),
              }))
              .filter((s) => Number.isFinite(s.value) && s.value > 0)
          : [],
      }))
      .filter((c) => c.slices.length >= 2);

    if (charts.length >= 1) {
      return { type: 'pie', title, unit: unit || '%', charts: charts.slice(0, 2) };
    }
  }

  return undefined;
}

export async function evaluateEssay(
  taskType: EssayTaskType,
  prompt: string,
  content: string,
  visual?: Task1VisualData,
): Promise<EssayEvaluation> {
  const firstCriterion =
    taskType === 'Task 1' ? 'Task Achievement' : 'Task Response';
  const visualSummary = taskType === 'Task 1' ? summarizeTask1Visual(visual) : '';

  const { content: raw } = await requestChatCompletion(
    [
      {
        role: 'system',
        content: `You are a certified IELTS Writing examiner. Evaluate strictly using official IELTS band descriptors. Respond ONLY with valid JSON (no markdown, no extra text) using this exact schema:
{
  "summary": "2-3 sentence overall evaluation in academic English",
  "criteria": [
    { "criterion": "${firstCriterion}", "band": 6.5, "feedback": "concise specific feedback" },
    { "criterion": "Coherence & Cohesion", "band": 6.5, "feedback": "concise specific feedback" },
    { "criterion": "Lexical Resource", "band": 6.5, "feedback": "concise specific feedback" },
    { "criterion": "Grammatical Range & Accuracy", "band": 6.5, "feedback": "concise specific feedback" }
  ],
  "improvements": [
    { "original": "exact weak sentence from essay", "improved": "stronger Band 7.5+ rewrite", "reason": "brief explanation" }
  ]
}
Include 3 to 4 concrete sentence improvements. Band scores must be numbers from 0 to 9 in 0.5 steps.${buildAiProfileContext()}`,
      },
      {
        role: 'user',
        content: `Task Type: ${taskType}\nPrompt: ${prompt.trim() || '(not provided)'}${visualSummary}\n\nEssay:\n${content.trim()}`,
      },
    ],
    0.25,
  );

  const parsed = parseAiJsonSafe<Record<string, unknown>>(raw);
  if (!parsed.ok || !parsed.data || typeof parsed.data !== 'object') {
    const rawText = parsed.ok ? stripThinkAndFences(raw) : parsed.rawText;
    return {
      overallBand: 0,
      summary: rawText,
      criteria: [],
      improvements: [],
      evaluatedAt: new Date().toISOString(),
      isRawFallback: true,
      rawText,
    };
  }

  const rawCriteria = Array.isArray(parsed.data.criteria) ? parsed.data.criteria : [];
  const defaultNames = [
    firstCriterion,
    'Coherence & Cohesion',
    'Lexical Resource',
    'Grammatical Range & Accuracy',
  ];

  const criteria: EssayCriterionFeedback[] = defaultNames.map((name, idx) => {
    const item = rawCriteria[idx] as Record<string, unknown> | undefined;
    const rawBand = Number(item?.band);
    return {
      criterion: String(item?.criterion ?? name).trim() || name,
      band: Number.isFinite(rawBand) ? roundIeltsBand(rawBand) : 6.0,
      feedback: String(item?.feedback ?? 'No specific feedback returned.').trim(),
    };
  });

  const avg =
    criteria.reduce((sum, item) => sum + item.band, 0) / criteria.length;

  const improvements: EssayImprovement[] = Array.isArray(parsed.data.improvements)
    ? parsed.data.improvements
        .filter((entry): entry is Record<string, unknown> => !!entry && typeof entry === 'object')
        .map((entry) => ({
          original: String(entry.original ?? '').trim(),
          improved: String(entry.improved ?? '').trim(),
          reason: String(entry.reason ?? '').trim(),
        }))
        .filter((item) => item.original.length > 0 && item.improved.length > 0)
        .slice(0, 5)
    : [];

  return {
    overallBand: roundIeltsBand(avg),
    summary: String(parsed.data.summary ?? 'Evaluation complete.').trim(),
    criteria,
    improvements,
    evaluatedAt: new Date().toISOString(),
  };
}

export async function generateSpeakingFollowUps(
  topic: string,
  cuePoints: string[],
): Promise<{ followUps: SpeakingFollowUp[]; rawText?: string }> {
  const { content: raw } = await requestChatCompletion(
    [
      {
        role: 'system',
        content:
          'You are an IELTS Speaking examiner. Respond ONLY with valid JSON (no markdown, no extra text). Return a JSON array of exactly 4 objects representing analytical IELTS Speaking Part 3 follow-up questions. Each object must have: "question" (string) and "keyPoints" (array of 2-3 short talking-point phrases for a Band 7.5+ answer).' +
          buildAiProfileContext(),
      },
      {
        role: 'user',
        content: `Main topic: ${topic}\nRelated points:\n${cuePoints.map((q) => `- ${q}`).join('\n')}`,
      },
    ],
    0.6,
  );

  const parsed = parseAiJsonSafe<unknown>(raw);
  if (!parsed.ok) {
    return { followUps: [], rawText: parsed.rawText };
  }

  const list = Array.isArray(parsed.data)
    ? parsed.data
    : parsed.data &&
        typeof parsed.data === 'object' &&
        Array.isArray((parsed.data as { questions?: unknown }).questions)
      ? (parsed.data as { questions: unknown[] }).questions
      : null;

  if (!list || list.length === 0) {
    return { followUps: [], rawText: stripThinkAndFences(raw) };
  }

  const normalized: SpeakingFollowUp[] = list
    .filter((entry): entry is Record<string, unknown> => !!entry && typeof entry === 'object')
    .map((entry) => ({
      question: String(entry.question ?? '').trim(),
      keyPoints: Array.isArray(entry.keyPoints)
        ? entry.keyPoints.map((pt) => String(pt).trim()).filter(Boolean).slice(0, 4)
        : [],
    }))
    .filter((item) => item.question.length > 0)
    .slice(0, 4);

  if (normalized.length === 0) {
    return { followUps: [], rawText: stripThinkAndFences(raw) };
  }

  return { followUps: normalized };
}

export async function generateReadingQuestions(
  passage: string,
  options: { includeMcq?: boolean } = {},
): Promise<{ questions: ReadingQuestion[]; rawText?: string }> {
  const trimmed = passage.trim();
  if (!trimmed) {
    throw new AiClientError({
      kind: 'config',
      message: 'Add a reading passage first before generating questions.',
      hint: 'Load a passage from the bank or paste your own text into the left editor.',
    });
  }

  const schemaPrompt = options.includeMcq
    ? 'Based strictly on the passage, generate 6 exam-style questions: 3 "tfng" (True / False / Not Given) and 3 "mcq" (multiple choice A/B/C/D). Respond ONLY with valid JSON as an array of objects: { "type": "tfng"|"mcq", "question": "string", "options": ["A. ...", "B. ...", "C. ...", "D. ..."] (only for mcq), "answer": "True"|"False"|"Not Given"|"A"|"B"|"C"|"D", "explanation": "short sentence referencing the passage" }.'
    : 'Based strictly on the given passage, generate 6 exam-style questions: 3 "tfng" (True / False / Not Given) and 3 "short" (short answer, 1 to 4 words). Respond ONLY with valid JSON (no markdown, no extra text) as a JSON array of objects with keys: "type" ("tfng" or "short"), "question" (string), "answer" ("True", "False", "Not Given", or concise phrase from the passage), and "explanation" (one short sentence referencing the passage).';

  const { content: raw } = await requestChatCompletion(
    [
      {
        role: 'system',
        content: `You are an IELTS Reading test writer. ${schemaPrompt}${buildAiProfileContext()}`,
      },
      {
        role: 'user',
        content: trimmed.slice(0, 6000),
      },
    ],
    0.3,
  );

  const parsed = parseAiJsonSafe<unknown>(raw);
  if (!parsed.ok) {
    return { questions: [], rawText: parsed.rawText };
  }

  const list = Array.isArray(parsed.data)
    ? parsed.data
    : parsed.data &&
        typeof parsed.data === 'object' &&
        Array.isArray((parsed.data as { questions?: unknown }).questions)
      ? (parsed.data as { questions: unknown[] }).questions
      : null;

  if (!list || list.length === 0) {
    return { questions: [], rawText: stripThinkAndFences(raw) };
  }

  const normalized: ReadingQuestion[] = list
    .filter((entry): entry is Record<string, unknown> => !!entry && typeof entry === 'object')
    .map((entry, idx) => {
      const rawType = String(entry.type ?? '').toLowerCase();
      let type: ReadingQuestion['type'] = 'short';
      if (rawType === 'tfng' || rawType.includes('true')) {
        type = 'tfng';
      } else if (rawType === 'mcq' || Array.isArray(entry.options)) {
        type = 'mcq';
      }

      const optionsList =
        type === 'mcq' && Array.isArray(entry.options)
          ? entry.options.map((opt) => String(opt).trim()).filter(Boolean).slice(0, 4)
          : undefined;

      return {
        id: `ai-q-${Date.now()}-${idx}`,
        type,
        question: String(entry.question ?? '').trim(),
        ...(optionsList && optionsList.length > 0 ? { options: optionsList } : {}),
        answer: String(entry.answer ?? '').trim(),
        explanation: String(entry.explanation ?? '').trim() || undefined,
      };
    })
    .filter((item) => item.question.length > 0 && item.answer.length > 0)
    .slice(0, 8);

  if (normalized.length === 0) {
    return { questions: [], rawText: stripThinkAndFences(raw) };
  }

  return { questions: normalized };
}

export async function generateWritingPrompt(
  taskType: EssayTaskType,
  category?: WritingPromptCategory,
): Promise<{
  prompt: string;
  category: WritingPromptCategory;
  visual?: Task1VisualData;
}> {
  const targetCategory: WritingPromptCategory = category ?? 'Society';

  const systemContent =
    taskType === 'Task 1'
      ? `You are an IELTS exam author. Generate a realistic Academic Writing Task 1 prompt WITH matching numeric visual data. Respond ONLY with valid JSON (no markdown, no extra text):
{
  "prompt": "exact IELTS Task 1 prompt ending with 'Summarise the information by selecting and reporting the main features, and make comparisons where relevant.'",
  "category": "Technology|Environment|Education|Work|Health|Society",
  "visual": {
    "type": "line",
    "title": "Short chart title",
    "unit": "%",
    "labels": ["2010", "2015", "2020", "2025"],
    "series": [
      { "name": "Country A", "values": [20, 35, 55, 72] },
      { "name": "Country B", "values": [12, 24, 41, 60] }
    ]
  }
}
You may use "line", "bar", "table" ({ "type": "table", "title", "unit", "columns": [...], "rows": [{ "label": "...", "values": [...] }] }), or "pie" ({ "type": "pie", "title", "unit": "%", "charts": [{ "label": "2014", "slices": [{ "label": "...", "value": 40 }] }] }).`
      : 'You are an IELTS exam author. Respond ONLY with valid JSON (no markdown, no extra text): { "prompt": "exact exam prompt in English", "category": "Technology|Environment|Education|Work|Health|Society" }.';

  const taskHint =
    taskType === 'Task 1'
      ? 'an IELTS Academic Writing Task 1 prompt with matching numeric chart/table data'
      : 'an IELTS Writing Task 2 essay question (opinion, discussion, problem-solution, or advantages-disadvantages)';

  const { content: raw } = await requestChatCompletion(
    [
      {
        role: 'system',
        content: systemContent + buildAiProfileContext(),
      },
      {
        role: 'user',
        content: category
          ? `Generate ${taskHint} on the topic of ${category}.`
          : `Generate ${taskHint} on any classic IELTS topic.`,
      },
    ],
    0.75,
  );

  const parsed = parseAiJsonSafe<Record<string, unknown>>(raw);
  if (!parsed.ok) {
    return {
      prompt: parsed.rawText,
      category: targetCategory,
    };
  }

  const prompt = String(parsed.data.prompt ?? '').trim();
  if (!prompt) {
    return {
      prompt: stripThinkAndFences(raw),
      category: targetCategory,
    };
  }

  const visual =
    taskType === 'Task 1' ? sanitizeTask1Visual(parsed.data.visual) : undefined;

  return {
    prompt,
    category: normalizeWritingCategory(parsed.data.category, targetCategory),
    visual,
  };
}

export async function sendTutorChatMessage(
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
): Promise<string> {
  const recent = history.slice(-14).map((item) => ({
    role: item.role,
    content: item.content,
  }));

  const { content } = await requestChatCompletion(
    [
      {
        role: 'system',
        content: `You are a calm, sharp IELTS Band 9 tutor helping a student prepare for Academic IELTS.
Rules:
- Reply in the SAME language the user writes in (Russian if they ask in Russian, English if they ask in English), keeping English examples and phrases accurate.
- Be concise, practical, and structured.
- Use rich Markdown formatting to make explanations easy to scan:
  - **bold** for key terms, rules, and band-boosting structures
  - *italic* for nuances, register notes, or translations
  - ==highlight== for the single most important takeaway or common trap to avoid
  - \`inline phrase\` for exact collocations, idioms, or grammar patterns
  - > blockquotes for natural Band 8 example sentences
  - Markdown tables when comparing two words, tenses, or grammar structures
  - bullet/numbered lists for steps or quick alternatives.${buildAiProfileContext()}`,
      },
      ...recent,
    ],
    0.55,
  );

  return stripThinkAndFences(content);
}

export async function generateListeningPractice(
  part: ListeningPart = 1,
  topic?: string,
): Promise<{ practice?: ListeningPracticeItem; rawText?: string }> {
  const partStyle: Record<ListeningPart, string> = {
    1: 'an everyday two-speaker dialogue (booking, enquiry, or registration with specific numbers, dates, or names)',
    2: 'an everyday single-speaker monologue (tour, orientation, or local announcement)',
    3: 'an academic discussion between two students or a student and tutor about a project',
    4: 'an academic university lecture monologue on science, history, environment, or society',
  };

  const { content: raw } = await requestChatCompletion(
    [
      {
        role: 'system',
        content: `You are an IELTS Listening test writer. Generate a realistic IELTS Listening Part ${part} script (${partStyle[part]}) with 8 to 10 concise speaker lines and 5 exam-style questions (3 "blank" short-answer questions of 1–3 words, and 2 "mcq" A/B/C questions). Respond ONLY with valid JSON (no markdown, no extra text):
{
  "part": ${part},
  "title": "Short realistic title",
  "context": "One short sentence introducing the recording",
  "category": "Everyday"|"Campus"|"Academic",
  "transcript": [
    { "speaker": "Speaker A", "text": "..." }
  ],
  "questions": [
    { "type": "blank", "question": "Sentence with ____ gap", "answer": "exact word", "explanation": "short reason" },
    { "type": "mcq", "question": "Question stem?", "options": ["A. ...", "B. ...", "C. ..."], "answer": "A", "explanation": "short reason" }
  ]
}${buildAiProfileContext()}`,
      },
      {
        role: 'user',
        content: topic?.trim()
          ? `Create an IELTS Listening Part ${part} practice script about: "${topic.trim()}".`
          : `Create a fresh IELTS Listening Part ${part} practice script on a realistic IELTS topic.`,
      },
    ],
    0.65,
  );

  const parsed = parseAiJsonSafe<Record<string, unknown>>(raw);
  if (!parsed.ok || !parsed.data || typeof parsed.data !== 'object') {
    return { rawText: parsed.ok ? stripThinkAndFences(raw) : parsed.rawText };
  }

  const transcript: ListeningTranscriptLine[] = Array.isArray(parsed.data.transcript)
    ? parsed.data.transcript
        .filter((line): line is Record<string, unknown> => !!line && typeof line === 'object')
        .map((line) => ({
          speaker: String(line.speaker ?? 'Speaker').trim() || 'Speaker',
          text: String(line.text ?? '').trim(),
        }))
        .filter((line) => line.text.length > 0)
    : [];

  const questions: ListeningQuestion[] = Array.isArray(parsed.data.questions)
    ? parsed.data.questions
        .filter((q): q is Record<string, unknown> => !!q && typeof q === 'object')
        .map((q, idx) => {
          const rawType = String(q.type ?? '').toLowerCase();
          const type: ListeningQuestion['type'] =
            rawType === 'mcq' || Array.isArray(q.options) ? 'mcq' : 'blank';
          const options =
            type === 'mcq' && Array.isArray(q.options)
              ? q.options.map((o) => String(o).trim()).filter(Boolean).slice(0, 4)
              : undefined;
          return {
            id: `ai-l-${Date.now()}-${idx}`,
            type,
            question: String(q.question ?? '').trim(),
            ...(options && options.length > 0 ? { options } : {}),
            answer: String(q.answer ?? '').trim(),
            explanation: String(q.explanation ?? '').trim() || undefined,
          };
        })
        .filter((q) => q.question.length > 0 && q.answer.length > 0)
    : [];

  if (transcript.length < 3 || questions.length === 0) {
    return { rawText: stripThinkAndFences(raw) };
  }

  const parsedPart = Number(parsed.data.part);
  const finalPart: ListeningPart =
    parsedPart === 1 || parsedPart === 2 || parsedPart === 3 || parsedPart === 4
      ? parsedPart
      : part;

  return {
    practice: {
      id: `ai-listening-${Date.now()}`,
      part: finalPart,
      title: String(parsed.data.title ?? `Listening Part ${finalPart}`).trim(),
      context: String(parsed.data.context ?? 'AI-generated IELTS Listening practice.').trim(),
      category: String(parsed.data.category ?? 'AI Practice').trim(),
      transcript,
      questions,
    },
  };
}
