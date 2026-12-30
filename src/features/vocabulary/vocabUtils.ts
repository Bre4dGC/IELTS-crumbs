import type { BadgeVariant } from '../../components/ui/Badge';
import type { VocabStatus, VocabTag } from '../../types';

export const VOCAB_TAGS: VocabTag[] = [
  'Environment',
  'Education',
  'Technology',
  'Health',
  'Grammar',
  'Other',
];

export const VOCAB_STATUS_OPTIONS: { value: VocabStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'review', label: 'Review' },
  { value: 'learned', label: 'Learned' },
];

export const VOCAB_STATUS_META: Record<
  VocabStatus,
  { label: string; badgeVariant: BadgeVariant; selectClass: string }
> = {
  new: {
    label: 'New',
    badgeVariant: 'indigo',
    selectClass: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  },
  review: {
    label: 'Review',
    badgeVariant: 'warning',
    selectClass: 'bg-amber-50 text-amber-800 border-amber-200/80',
  },
  learned: {
    label: 'Learned',
    badgeVariant: 'success',
    selectClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  },
};

export function createVocabId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `vocab-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
