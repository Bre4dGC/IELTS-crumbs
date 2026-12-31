import { useEffect, useMemo, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/ui/Card';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { EXAM_DATE_SYNC_EVENT } from '../../hooks/useUserProfile';
import { cn } from '../../lib/cn';
import { getTodayDateInput } from './dashboardUtils';

const MS_PER_DAY = 86_400_000;
const MAX_RENDERED_DAYS = 1095;
const PREP_START_STORAGE_KEY = 'ielts_prep_start_date';
const EXAM_DATE_STORAGE_KEY = 'ielts_exam_date';

const utcDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

function parseDateKeyToUtcMs(dateKey: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const ms = Date.UTC(year, month - 1, day);
  const check = new Date(ms);

  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  return ms;
}

function diffDays(fromMs: number, toMs: number): number {
  return Math.round((toMs - fromMs) / MS_PER_DAY);
}

interface DayCell {
  key: string;
  status: 'past' | 'today' | 'future';
  tooltip: string;
}

export function ExamCountdownGrid() {
  const todayKey = getTodayDateInput();
  const [examDate, setExamDate] = useLocalStorage<string>(
    EXAM_DATE_STORAGE_KEY,
    '',
  );
  const [prepStartDate, setPrepStartDate] = useLocalStorage<string>(
    PREP_START_STORAGE_KEY,
    todayKey,
  );
  const [gridView, setGridView] = useState<'next60' | 'full'>('next60');

  useEffect(() => {
    const handleExamDateSync = (event: Event) => {
      const custom = event as CustomEvent<string>;
      if (typeof custom.detail === 'string') {
        setExamDate(custom.detail);
      }
    };
    window.addEventListener(EXAM_DATE_SYNC_EVENT, handleExamDateSync);
    return () =>
      window.removeEventListener(EXAM_DATE_SYNC_EVENT, handleExamDateSync);
  }, [setExamDate]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      if (window.localStorage.getItem(PREP_START_STORAGE_KEY) === null) {
        setPrepStartDate(todayKey);
      }
    } catch {
      // Ignore storage access errors
    }
  }, [setPrepStartDate, todayKey]);

  const countdown = useMemo(() => {
    const todayMs = parseDateKeyToUtcMs(todayKey);
    const examMs = parseDateKeyToUtcMs(examDate);
    if (todayMs === null || examMs === null) {
      return null;
    }

    const rawStartMs = parseDateKeyToUtcMs(prepStartDate) ?? todayMs;
    const effectiveStartMs = examMs < rawStartMs ? examMs : rawStartMs;
    const daysLeft = diffDays(todayMs, examMs);
    const totalDays = Math.max(1, diffDays(effectiveStartMs, examMs) + 1);
    const daysPassed =
      daysLeft < 0
        ? totalDays
        : Math.min(totalDays, Math.max(0, diffDays(effectiveStartMs, todayMs)));
    const progressPercent =
      daysLeft < 0
        ? 100
        : totalDays <= 1
          ? daysLeft === 0
            ? 100
            : 0
          : Math.min(100, Math.round((daysPassed / totalDays) * 100));

    const showRangeToggle = daysLeft > 90;
    const showingNext60 = showRangeToggle && gridView === 'next60';
    const rangeStartMs = showingNext60 ? todayMs : effectiveStartMs;
    const rawCount = showingNext60 ? 60 : totalDays;
    const cellCount = Math.min(rawCount, MAX_RENDERED_DAYS);
    const isTruncated = !showingNext60 && totalDays > MAX_RENDERED_DAYS;

    const cells: DayCell[] = [];
    for (let i = 0; i < cellCount; i += 1) {
      const cellMs = rangeStartMs + i * MS_PER_DAY;
      const dayNumber = Math.max(1, diffDays(effectiveStartMs, cellMs) + 1);
      const formatted = utcDateFormatter.format(new Date(cellMs));

      let status: DayCell['status'];
      let suffix = '';

      if (cellMs < todayMs) {
        status = 'past';
      } else if (cellMs === todayMs) {
        status = 'today';
        suffix = ' (Today)';
      } else {
        status = 'future';
      }

      if (cellMs === examMs) {
        suffix = suffix ? ' (Today, Exam day)' : ' (Exam day)';
      }

      cells.push({
        key: `${cellMs}`,
        status,
        tooltip: `Day ${dayNumber} · ${formatted}${suffix}`,
      });
    }

    return {
      daysLeft,
      totalDays,
      daysPassed,
      progressPercent,
      showRangeToggle,
      showingNext60,
      cellCount,
      isTruncated,
      cells,
    };
  }, [examDate, prepStartDate, todayKey, gridView]);

  return (
    <Card>
      <CardHeader className="border-b border-slate-100 pb-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <CardTitle>Exam countdown</CardTitle>
            <CardDescription>
              Visualize every study day leading up to your IELTS test date.
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-end gap-3 shrink-0">
            <div className="space-y-1">
              <label
                htmlFor="exam-start-date"
                className="block text-[13px] font-medium text-slate-600"
              >
                Start date
              </label>
              <input
                id="exam-start-date"
                type="date"
                value={prepStartDate}
                onChange={(event) => setPrepStartDate(event.target.value)}
                aria-label="Preparation start date"
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[13px] text-slate-900 tabular-nums transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="exam-target-date"
                className="block text-[13px] font-medium text-slate-600"
              >
                Exam date
              </label>
              <input
                id="exam-target-date"
                type="date"
                value={examDate}
                onChange={(event) => setExamDate(event.target.value)}
                aria-label="Planned IELTS exam date"
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[13px] text-slate-900 tabular-nums transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 pt-5">
        {!countdown ? (
          <p className="text-sm leading-relaxed text-slate-600">
            Select your planned IELTS exam date above to build your daily countdown grid.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 border-b border-slate-100 pb-5 sm:grid-cols-3">
              <div>
                <p className="text-[13px] font-medium text-slate-600">
                  Time remaining
                </p>
                {countdown.daysLeft < 0 ? (
                  <>
                    <p className="mt-1.5 text-xl font-bold tracking-[-0.02em] text-slate-900">
                      Exam has passed
                    </p>
                    <p className="mt-0.5 text-[13px] text-slate-500 tabular-nums">
                      {Math.abs(countdown.daysLeft)}{' '}
                      {Math.abs(countdown.daysLeft) === 1 ? 'day' : 'days'} ago
                    </p>
                  </>
                ) : countdown.daysLeft === 0 ? (
                  <>
                    <p className="mt-1.5 text-2xl font-bold tracking-[-0.03em] text-indigo-600">
                      Exam day
                    </p>
                    <p className="mt-0.5 text-[13px] text-slate-500">
                      Good luck today
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mt-1.5 text-3xl font-bold tracking-[-0.03em] text-slate-900 tabular-nums">
                      {countdown.daysLeft}
                    </p>
                    <p className="mt-0.5 text-[13px] text-slate-500">
                      {countdown.daysLeft === 1
                        ? 'day until exam'
                        : 'days until exam'}
                    </p>
                  </>
                )}
              </div>

              <div>
                <p className="text-[13px] font-medium text-slate-600">
                  Days elapsed
                </p>
                <p className="mt-1.5 text-3xl font-bold tracking-[-0.03em] text-slate-900 tabular-nums">
                  {countdown.daysPassed}
                </p>
                <p className="mt-0.5 text-[13px] text-slate-500 tabular-nums">
                  of {countdown.totalDays} total{' '}
                  {countdown.totalDays === 1 ? 'day' : 'days'}
                </p>
              </div>

              <div>
                <p className="text-[13px] font-medium text-slate-600">
                  Overall progress
                </p>
                <p className="mt-1.5 text-3xl font-bold tracking-[-0.03em] text-slate-900 tabular-nums">
                  {countdown.progressPercent}%
                </p>
                <div
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={countdown.progressPercent}
                  aria-label="Exam preparation progress"
                >
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ width: `${countdown.progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {countdown.showRangeToggle && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="radiogroup"
                  aria-label="Countdown grid range"
                  className="inline-grid grid-cols-2 gap-0.5 rounded-full bg-slate-100 p-0.5"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={gridView === 'next60'}
                    onClick={() => setGridView('next60')}
                    className={cn(
                      'rounded-full px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ease-out',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
                      gridView === 'next60'
                        ? 'bg-white text-slate-900 border border-slate-200/80'
                        : 'text-slate-600 hover:text-slate-900',
                    )}
                  >
                    Next 60 days
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={gridView === 'full'}
                    onClick={() => setGridView('full')}
                    className={cn(
                      'rounded-full px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ease-out',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
                      gridView === 'full'
                        ? 'bg-white text-slate-900 border border-slate-200/80'
                        : 'text-slate-600 hover:text-slate-900',
                    )}
                  >
                    Full period
                  </button>
                </div>

                <span className="text-[13px] text-slate-500 tabular-nums">
                  {countdown.showingNext60
                    ? 'Showing next 60 days'
                    : countdown.isTruncated
                      ? `Showing first ${countdown.cellCount} days`
                      : `Showing all ${countdown.cellCount} days`}
                </span>
              </div>
            )}

            <div
              className="flex flex-wrap gap-1.5"
              role="list"
              aria-label="Countdown days grid"
            >
              {countdown.cells.map((cell) => (
                <div
                  key={cell.key}
                  role="listitem"
                  title={cell.tooltip}
                  aria-label={cell.tooltip}
                  className={cn(
                    'h-5 w-5 rounded-[3px] transition-[background-color,transform] duration-150 ease-out hover:scale-125',
                    cell.status === 'past' && 'bg-[var(--c-accent)]',
                    cell.status === 'today' &&
                      'bg-slate-100 ring-2 ring-[var(--c-accent)]',
                    cell.status === 'future' &&
                      'border border-slate-300 bg-transparent',
                  )}
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-[13px] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-3 w-3 rounded-[3px] bg-[var(--c-accent)]"
                  aria-hidden="true"
                />
                Passed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-3 w-3 rounded-[3px] bg-slate-100 ring-2 ring-[var(--c-accent)]"
                  aria-hidden="true"
                />
                Today
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-3 w-3 rounded-[3px] border border-slate-300 bg-transparent"
                  aria-hidden="true"
                />
                Upcoming
              </span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
