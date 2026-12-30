import { READING_PASSAGES_BANK } from '../../data/readingPassagesBank';
import { roundIeltsBand } from '../dashboard/dashboardUtils';
import type { ReadingPassage, ReadingQuestion } from '../../types';

/**
 * Official IELTS Academic Reading raw-score (out of 40) to Band conversion.
 * For shorter mock sets (e.g. 12 or 18 questions), scales proportionally to 40.
 */
export function readingRawToBand(correct: number, total: number): number {
  if (total <= 0 || correct <= 0) {
    return 0;
  }

  const scaled40 = Math.round((Math.min(correct, total) / total) * 40);

  if (scaled40 >= 39) return 9.0;
  if (scaled40 >= 37) return 8.5;
  if (scaled40 >= 35) return 8.0;
  if (scaled40 >= 33) return 7.5;
  if (scaled40 >= 30) return 7.0;
  if (scaled40 >= 27) return 6.5;
  if (scaled40 >= 23) return 6.0;
  if (scaled40 >= 19) return 5.5;
  if (scaled40 >= 15) return 5.0;
  if (scaled40 >= 13) return 4.5;
  if (scaled40 >= 10) return 4.0;
  if (scaled40 >= 8) return 3.5;
  if (scaled40 >= 6) return 3.0;
  if (scaled40 >= 4) return 2.5;
  if (scaled40 >= 2) return 2.0;
  if (scaled40 === 1) return 1.0;
  return 0.0;
}

export function calculateOverallFromSections(scores: number[]): number {
  const valid = scores.filter((score) => Number.isFinite(score) && score >= 0);
  if (valid.length === 0) {
    return 0;
  }
  const mean = valid.reduce((sum, score) => sum + score, 0) / valid.length;
  return roundIeltsBand(mean);
}

export interface MockReadingPassageSet {
  passage: ReadingPassage;
  questions: ReadingQuestion[];
}

export function buildMockReadingSet(
  passageCount: 2 | 3,
  excludeIds: string[] = [],
): MockReadingPassageSet[] {
  const available = READING_PASSAGES_BANK.filter(
    (passage) => !excludeIds.includes(passage.id),
  );
  const sourcePool =
    available.length >= passageCount ? available : READING_PASSAGES_BANK;

  const shuffled = [...sourcePool].sort(() => Math.random() - 0.5);
  const picked = shuffled.slice(0, passageCount);

  return picked.map((passage) => ({
    passage,
    questions: passage.questions.filter(
      (q) => q.type === 'tfng' || q.type === 'mcq',
    ),
  }));
}
