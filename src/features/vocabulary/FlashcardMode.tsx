import { useEffect, useMemo, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import type { VocabItem, VocabStatus } from '../../types';
import { VOCAB_STATUS_META } from './vocabUtils';

type DeckFilter = 'practice' | 'all';

export interface FlashcardModeProps {
  items: VocabItem[];
  onUpdateStatus: (id: string, status: VocabStatus) => void;
  onSwitchToList: () => void;
}

function getMatchingIds(items: VocabItem[], filter: DeckFilter): string[] {
  if (filter === 'all') {
    return items.map((item) => item.id);
  }
  return items
    .filter((item) => item.status === 'new' || item.status === 'review')
    .map((item) => item.id);
}

export function FlashcardMode({
  items,
  onUpdateStatus,
  onSwitchToList,
}: FlashcardModeProps) {
  const [deckFilter, setDeckFilter] = useState<DeckFilter>('practice');
  const [sessionIds, setSessionIds] = useState<string[]>(() =>
    getMatchingIds(items, 'practice'),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isSessionComplete, setIsSessionComplete] = useState(false);
  const [sessionStats, setSessionStats] = useState({ learned: 0, review: 0 });

  const itemsById = useMemo(
    () => new Map(items.map((item) => [item.id, item])),
    [items],
  );

  const practiceCount = useMemo(
    () =>
      items.filter((item) => item.status === 'new' || item.status === 'review')
        .length,
    [items],
  );

  const validSessionIds = useMemo(
    () => sessionIds.filter((id) => itemsById.has(id)),
    [sessionIds, itemsById],
  );

  const currentCard =
    !isSessionComplete && validSessionIds[currentIndex]
      ? (itemsById.get(validSessionIds[currentIndex]) ?? null)
      : null;

  const startSession = (nextFilter: DeckFilter) => {
    setDeckFilter(nextFilter);
    setSessionIds(getMatchingIds(items, nextFilter));
    setCurrentIndex(0);
    setIsRevealed(false);
    setIsSessionComplete(false);
    setSessionStats({ learned: 0, review: 0 });
  };

  const handleGrade = (status: 'review' | 'learned') => {
    if (!currentCard) {
      return;
    }

    onUpdateStatus(currentCard.id, status);
    setSessionStats((prev) => ({
      ...prev,
      [status]: prev[status] + 1,
    }));
    setIsRevealed(false);

    if (currentIndex + 1 >= validSessionIds.length) {
      setIsSessionComplete(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  useEffect(() => {
    if (!currentCard) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' && event.key !== ' ') {
        return;
      }

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.closest('button, input, textarea, select, a, [role="radio"]') ||
          target.isContentEditable)
      ) {
        return;
      }

      event.preventDefault();
      setIsRevealed((prev) => !prev);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentCard]);

  const progressPercent =
    validSessionIds.length > 0
      ? Math.min(100, ((currentIndex + 1) / validSessionIds.length) * 100)
      : 0;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="radiogroup"
          aria-label="Flashcard deck filter"
          className="inline-grid grid-cols-2 gap-0.5 rounded-full bg-slate-100 p-0.5"
        >
          <button
            type="button"
            role="radio"
            aria-checked={deckFilter === 'practice'}
            onClick={() => startSession('practice')}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-[13px] font-medium tabular-nums transition-colors duration-150 ease-out',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
              deckFilter === 'practice'
                ? 'bg-white text-slate-900 border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900',
            )}
          >
            To practice ({practiceCount})
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={deckFilter === 'all'}
            onClick={() => startSession('all')}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-[13px] font-medium tabular-nums transition-colors duration-150 ease-out',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
              deckFilter === 'all'
                ? 'bg-white text-slate-900 border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900',
            )}
          >
            All words ({items.length})
          </button>
        </div>

        {currentCard && (
          <span className="text-sm font-semibold text-slate-700 tabular-nums">
            Card {currentIndex + 1} of {validSessionIds.length}
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No cards yet</CardTitle>
            <CardDescription>
              Add words, collocations, or grammar mistakes in the word list to start practicing with flashcards.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="primary" onClick={onSwitchToList}>
              Add words in Word list
            </Button>
          </CardContent>
        </Card>
      ) : validSessionIds.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>All caught up</CardTitle>
            <CardDescription>
              Every entry in your bank is currently marked as learned. You can still review the full deck anytime.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="primary" onClick={() => startSession('all')}>
              Practice all words
            </Button>
          </CardContent>
        </Card>
      ) : isSessionComplete ? (
        <Card>
          <CardHeader>
            <CardTitle>Session complete</CardTitle>
            <CardDescription>
              You reviewed {validSessionIds.length}{' '}
              {validSessionIds.length === 1 ? 'card' : 'cards'}:{' '}
              {sessionStats.learned} marked learned and {sessionStats.review}{' '}
              marked for review.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              onClick={() => startSession(deckFilter)}
            >
              Practice again
            </Button>
            {deckFilter === 'practice' && practiceCount === 0 && (
              <Button
                variant="secondary"
                onClick={() => startSession('all')}
              >
                Switch to all words
              </Button>
            )}
          </CardContent>
        </Card>
      ) : currentCard ? (
        <div className="space-y-5">
          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={validSessionIds.length}
            aria-valuenow={currentIndex + 1}
            aria-label="Flashcard session progress"
          >
            <div
              className="h-full rounded-full bg-indigo-600 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <Card key={currentCard.id} className="animate-step-enter overflow-hidden">
            <button
              type="button"
              onClick={() => setIsRevealed((prev) => !prev)}
              aria-expanded={isRevealed}
              className="flex min-h-[260px] w-full flex-col justify-between p-6 text-left transition-colors duration-150 ease-out hover:bg-slate-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500/40 sm:p-8"
            >
              <div className="flex items-center justify-between gap-3">
                <Badge variant="neutral">{currentCard.tag}</Badge>
                <Badge variant={VOCAB_STATUS_META[currentCard.status].badgeVariant}>
                  {VOCAB_STATUS_META[currentCard.status].label}
                </Badge>
              </div>

              <div className="my-8 space-y-2 text-center">
                <p className="text-2xl font-bold tracking-[-0.025em] text-slate-900 sm:text-3xl">
                  {currentCard.term}
                </p>
                <p className="text-[13px] text-slate-500">
                  {isRevealed
                    ? 'Click card or press Space to hide'
                    : 'Click card or press Space to reveal'}
                </p>
              </div>

              <div
                className={cn(
                  'grid transition-[grid-template-rows,opacity] duration-200 ease-out',
                  isRevealed
                    ? 'grid-rows-[1fr] opacity-100'
                    : 'grid-rows-[0fr] opacity-0',
                )}
                aria-hidden={!isRevealed}
              >
                <div className="overflow-hidden">
                  <div className="animate-reveal space-y-3 border-t border-slate-100 pt-5">
                    <p className="text-base font-medium leading-relaxed text-slate-800">
                      {currentCard.definition}
                    </p>
                    {currentCard.collocations &&
                      currentCard.collocations.length > 0 && (
                        <div className="text-[13px] leading-relaxed text-slate-600">
                          <span className="font-semibold text-slate-700">
                            Collocations:{' '}
                          </span>
                          {currentCard.collocations.join(' · ')}
                        </div>
                      )}
                    {currentCard.example.trim() && (
                      <p className="border-l-2 border-indigo-200 pl-3.5 text-sm leading-relaxed text-slate-600">
                        {currentCard.example}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </button>
          </Card>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Button
              variant="secondary"
              size="lg"
              onClick={() => handleGrade('review')}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Review later
            </Button>

            <Button
              variant="primary"
              size="lg"
              onClick={() => handleGrade('learned')}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              I know this
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
