import type { EssayTaskType } from '../../types';

export interface TaskConfig {
  label: string;
  minWords: number;
  defaultSeconds: number;
  durationLabel: string;
  promptPlaceholder: string;
}

export const TASK_CONFIG: Record<EssayTaskType, TaskConfig> = {
  'Task 1': {
    label: 'Task 1',
    minWords: 150,
    defaultSeconds: 20 * 60,
    durationLabel: '20 min',
    promptPlaceholder:
      'Paste or write the Task 1 chart, table, diagram, or letter prompt...',
  },
  'Task 2': {
    label: 'Task 2',
    minWords: 250,
    defaultSeconds: 40 * 60,
    durationLabel: '40 min',
    promptPlaceholder: 'Paste or write the Task 2 essay question...',
  },
};

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function buildReviewPrompt(
  taskType: EssayTaskType,
  prompt: string,
  content: string,
): string {
  const promptLine = prompt.trim() || '(не указана)';
  return [
    `Проверь мой ответ IELTS Writing ${taskType} по 4 критериям (Task Response/Achievement, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy), оцени примерный Band Score и предложи исправленную версию слабых предложений.`,
    `Тема: ${promptLine}`,
    `Мой текст: ${content.trim()}`,
  ].join('\n');
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea fallback
    }
  }

  if (typeof document === 'undefined') {
    return false;
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const succeeded = document.execCommand('copy');
    document.body.removeChild(textarea);
    return succeeded;
  } catch {
    return false;
  }
}

export function createEssayId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `essay-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
