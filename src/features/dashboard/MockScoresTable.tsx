import { Fragment, useEffect, useMemo, useState, type FormEvent } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/ui/Card';
import type { MockResult } from '../../types';
import {
  calculateOverallBand,
  createMockId,
  formatBand,
  getTodayDateInput,
  isValidBandScore,
} from './dashboardUtils';

export interface MockScoresTableProps {
  mocks: MockResult[];
  onAddMock: (mock: MockResult) => void;
  onDeleteMock: (id: string) => void;
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

function formatMockDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    const localDate = new Date(parts[0], parts[1] - 1, parts[2]);
    if (!Number.isNaN(localDate.getTime())) {
      return dateFormatter.format(localDate);
    }
  }
  const fallback = new Date(isoDate);
  if (!Number.isNaN(fallback.getTime())) {
    return dateFormatter.format(fallback);
  }
  return isoDate;
}

export function MockScoresTable({
  mocks,
  onAddMock,
  onDeleteMock,
}: MockScoresTableProps) {
  const [date, setDate] = useState<string>(() => getTodayDateInput());
  const [listening, setListening] = useState<string>('6.5');
  const [reading, setReading] = useState<string>('6.5');
  const [writing, setWriting] = useState<string>('6.5');
  const [speaking, setSpeaking] = useState<string>('6.5');
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (!pendingDeleteId) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setPendingDeleteId(null);
    }, 3000);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPendingDeleteId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [pendingDeleteId]);

  const previewOverall = useMemo(() => {
    const l = Number(listening);
    const r = Number(reading);
    const w = Number(writing);
    const s = Number(speaking);

    if (
      listening.trim() === '' ||
      reading.trim() === '' ||
      writing.trim() === '' ||
      speaking.trim() === '' ||
      !isValidBandScore(l) ||
      !isValidBandScore(r) ||
      !isValidBandScore(w) ||
      !isValidBandScore(s)
    ) {
      return null;
    }

    return calculateOverallBand(l, r, w, s);
  }, [listening, reading, writing, speaking]);

  const sortedMocks = useMemo(
    () => [...mocks].sort((a, b) => b.date.localeCompare(a.date)),
    [mocks],
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!date.trim()) {
      setFormError('Please select a test date.');
      return;
    }

    const l = Number(listening);
    const r = Number(reading);
    const w = Number(writing);
    const s = Number(speaking);

    if (
      previewOverall === null ||
      !isValidBandScore(l) ||
      !isValidBandScore(r) ||
      !isValidBandScore(w) ||
      !isValidBandScore(s)
    ) {
      setFormError('Enter band scores from 0 to 9 in 0.5 increments.');
      return;
    }

    setFormError(null);
    onAddMock({
      id: createMockId(),
      date,
      listening: l,
      reading: r,
      writing: w,
      speaking: s,
      overall: previewOverall,
    });
  };

  const handleDeleteClick = (id: string) => {
    if (pendingDeleteId === id) {
      setPendingDeleteId(null);
      onDeleteMock(id);
      return;
    }
    setPendingDeleteId(id);
  };

  const scoreFields = [
    { id: 'mock-listening', label: 'Listening', value: listening, setter: setListening },
    { id: 'mock-reading', label: 'Reading', value: reading, setter: setReading },
    { id: 'mock-writing', label: 'Writing', value: writing, setter: setWriting },
    { id: 'mock-speaking', label: 'Speaking', value: speaking, setter: setSpeaking },
  ];

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-4">
        <CardTitle>Mock test scores</CardTitle>
        <CardDescription>
          Log full IELTS mock results. Overall band rounds automatically to the nearest 0.5.
        </CardDescription>
      </CardHeader>

      <form
        onSubmit={handleSubmit}
        className="border-b border-slate-100 px-6 pb-5"
      >
        <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-3 xl:grid-cols-6">
          <div className="col-span-2 space-y-1.5 sm:col-span-3 xl:col-span-2">
            <label
              htmlFor="mock-date"
              className="block text-[13px] font-medium text-slate-700"
            >
              Date
            </label>
            <input
              id="mock-date"
              type="date"
              required
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {scoreFields.map((field) => (
            <div key={field.id} className="space-y-1.5">
              <label
                htmlFor={field.id}
                className="block text-[13px] font-medium text-slate-700"
              >
                {field.label}
              </label>
              <input
                id={field.id}
                type="number"
                min="0"
                max="9"
                step="0.5"
                required
                value={field.value}
                onChange={(event) => field.setter(event.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-slate-600">
            <span>Calculated overall:</span>
            <Badge
              variant={previewOverall !== null ? 'indigo' : 'danger'}
              className="tabular-nums"
            >
              {previewOverall !== null ? formatBand(previewOverall) : 'Invalid'}
            </Badge>
          </div>

          <Button type="submit" variant="primary" size="sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add result
          </Button>
        </div>

        {formError && (
          <p role="alert" className="mt-3 text-[13px] font-medium text-rose-700">
            {formError}
          </p>
        )}
      </form>

      {sortedMocks.length === 0 ? (
        <CardContent className="py-10">
          <p className="text-sm leading-relaxed text-slate-600">
            No mock tests logged yet. Add your first full mock score above to track progress.
          </p>
        </CardContent>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[13px] font-medium text-slate-600">
                <th scope="col" className="whitespace-nowrap px-6 py-3">
                  Date
                </th>
                <th scope="col" className="whitespace-nowrap px-3 py-3 text-right">
                  Listening
                </th>
                <th scope="col" className="whitespace-nowrap px-3 py-3 text-right">
                  Reading
                </th>
                <th scope="col" className="whitespace-nowrap px-3 py-3 text-right">
                  Writing
                </th>
                <th scope="col" className="whitespace-nowrap px-3 py-3 text-right">
                  Speaking
                </th>
                <th scope="col" className="whitespace-nowrap px-3 py-3 text-right">
                  Overall
                </th>
                <th scope="col" className="w-24 px-5 py-3 text-right">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-800">
              {sortedMocks.map((mock) => {
                const isConfirming = pendingDeleteId === mock.id;
                const isExpanded = expandedId === mock.id;
                const details = mock.details;

                const formatCell = (
                  score: number,
                  included: boolean | undefined,
                ) => (included === false ? 'N/A' : formatBand(score));

                return (
                  <Fragment key={mock.id}>
                    <tr className="transition-colors duration-150 hover:bg-slate-50/60">
                      <td className="whitespace-nowrap px-6 py-3.5 font-medium text-slate-900 tabular-nums">
                        <div className="flex items-center gap-2">
                          <span>{formatMockDate(mock.date)}</span>
                          {details && (
                            <Badge variant="neutral">Exam</Badge>
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-right tabular-nums">
                        {formatCell(
                          mock.listening,
                          details?.includedSections.listening,
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-right tabular-nums">
                        {formatCell(
                          mock.reading,
                          details?.includedSections.reading,
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-right tabular-nums">
                        {formatCell(
                          mock.writing,
                          details?.includedSections.writing,
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-right tabular-nums">
                        {formatCell(
                          mock.speaking,
                          details?.includedSections.speaking,
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-right">
                        <Badge variant="indigo" className="tabular-nums">
                          {formatBand(mock.overall)}
                        </Badge>
                      </td>
                      <td className="w-28 whitespace-nowrap px-5 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          {details && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedId(isExpanded ? null : mock.id)
                              }
                              aria-label={
                                isExpanded
                                  ? 'Hide exam details'
                                  : 'Show exam details'
                              }
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-700"
                            >
                              {isExpanded ? (
                                <ChevronUp className="h-4 w-4" aria-hidden="true" />
                              ) : (
                                <ChevronDown className="h-4 w-4" aria-hidden="true" />
                              )}
                            </button>
                          )}

                          {isConfirming ? (
                            <button
                              type="button"
                              onClick={() => handleDeleteClick(mock.id)}
                              className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-[13px] font-medium text-rose-700 transition-colors duration-150 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
                            >
                              Confirm
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleDeleteClick(mock.id)}
                              aria-label="Delete mock result"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors duration-150 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>

                    {isExpanded && details && (
                      <tr className="bg-slate-50/60">
                        <td
                          colSpan={7}
                          className="px-6 py-3.5 text-[13px] leading-relaxed text-slate-700"
                        >
                          <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
                            <span>
                              <span className="font-semibold text-slate-900">
                                Reading:{' '}
                              </span>
                              {details.readingCorrect}/{details.readingTotal}{' '}
                              correct (Band {formatBand(details.readingBand)})
                            </span>
                            {details.writingBand !== undefined && (
                              <span>
                                <span className="font-semibold text-slate-900">
                                  Writing:{' '}
                                </span>
                                {details.writingWordCount ?? 0} words (Band{' '}
                                {formatBand(details.writingBand)})
                              </span>
                            )}
                            <span>
                              <span className="font-semibold text-slate-900">
                                Passages:{' '}
                              </span>
                              {details.passageTitles.join(', ')}
                            </span>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
