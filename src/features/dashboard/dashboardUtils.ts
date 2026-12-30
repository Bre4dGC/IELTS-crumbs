import type { MockResult } from '../../types';

export function roundIeltsBand(score: number): number {
  const clamped = Math.min(9, Math.max(0, score));
  return Math.round((clamped + Number.EPSILON) * 2) / 2;
}

export function calculateOverallBand(
  listening: number,
  reading: number,
  writing: number,
  speaking: number,
): number {
  return roundIeltsBand((listening + reading + writing + speaking) / 4);
}

export function formatBand(score: number): string {
  return score.toFixed(1);
}

export function isValidBandScore(value: number): boolean {
  return (
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 9 &&
    Math.abs(value * 2 - Math.round(value * 2)) < 1e-6
  );
}

export function getTodayDateInput(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createMockId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `mock-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getRecentOverallAverage(
  mocks: MockResult[],
  limit = 3,
): { average: number | null; count: number } {
  if (mocks.length === 0) {
    return { average: null, count: 0 };
  }

  const recent = [...mocks]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit);

  const sum = recent.reduce((acc, item) => acc + item.overall, 0);
  return {
    average: roundIeltsBand(sum / recent.length),
    count: recent.length,
  };
}

export function collectIeltsBackup(): Record<string, unknown> {
  const payload: Record<string, unknown> = {};

  if (typeof window !== 'undefined') {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith('ielts_') || key === 'ielts_ai_config') {
        continue;
      }

      const raw = window.localStorage.getItem(key);
      if (raw === null) {
        continue;
      }

      try {
        payload[key] = JSON.parse(raw);
      } catch {
        payload[key] = raw;
      }
    }
  }

  if (Object.keys(payload).length === 0) {
    return {
      ielts_essays: [],
      ielts_vocab: [],
      ielts_mocks: [],
      ielts_weekly_focus: '',
    };
  }

  return payload;
}

const ARRAY_KEYS = new Set([
  'ielts_essays',
  'ielts_vocab',
  'ielts_mocks',
  'ielts_speaking_custom_cards',
  'ielts_chat_history',
]);

const OBJECT_KEYS = new Set(['ielts_speaking_notes']);

const STRING_KEYS = new Set([
  'ielts_weekly_focus',
  'ielts_reading_passage',
  'ielts_reading_notes',
  'ielts_exam_date',
  'ielts_prep_start_date',
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validateBackupPayload(
  raw: unknown,
): { ok: true; entries: Record<string, unknown> } | { ok: false; error: string } {
  if (!isPlainObject(raw)) {
    return {
      ok: false,
      error: 'Invalid backup file: expected a JSON object.',
    };
  }

  const source = isPlainObject(raw.data) ? raw.data : raw;
  const entries: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(source)) {
    if (!key.startsWith('ielts_') || key === 'ielts_ai_config') {
      continue;
    }

    if (ARRAY_KEYS.has(key) && !Array.isArray(value)) {
      return {
        ok: false,
        error: `Invalid format for "${key}": expected an array.`,
      };
    }

    if (OBJECT_KEYS.has(key) && !isPlainObject(value)) {
      return {
        ok: false,
        error: `Invalid format for "${key}": expected an object.`,
      };
    }

    if (STRING_KEYS.has(key) && typeof value !== 'string') {
      return {
        ok: false,
        error: `Invalid format for "${key}": expected a string.`,
      };
    }

    entries[key] = value;
  }

  if (Object.keys(entries).length === 0) {
    return {
      ok: false,
      error: 'Backup file contains no IELTS Crumbs data (ielts_* keys).',
    };
  }

  return { ok: true, entries };
}
