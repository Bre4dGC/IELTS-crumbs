import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Loader2,
  Shuffle,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { AiErrorAlert } from '../../components/ui/AiErrorAlert';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../../components/ui/Card';
import { TimerWidget } from '../../components/ui/TimerWidget';
import { getRandomWritingPrompt } from '../../data/writingPromptsBank';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { cn } from '../../lib/cn';
import {
  evaluateEssay,
  generateReadingQuestions,
} from '../../services/aiClient';
import type {
  CompletedMockExam,
  EssayEvaluation,
  MockReadingAttemptItem,
  MockResult,
} from '../../types';
import {
  createMockId,
  formatBand,
  getTodayDateInput,
  isValidBandScore,
} from '../dashboard/dashboardUtils';
import { countWords } from '../writing/writingUtils';
import {
  buildMockReadingSet,
  calculateOverallFromSections,
  readingRawToBand,
  type MockReadingPassageSet,
} from './mockScoring';

type ExamStage = 'setup' | 'active' | 'review';
type ActiveSection = 'reading' | 'writing';

const TFNG_OPTIONS = ['True', 'False', 'Not Given'] as const;
const BAND_OPTIONS = Array.from({ length: 19 }, (_, idx) => (idx * 0.5).toFixed(1));

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    const dt = new Date(parts[0], parts[1] - 1, parts[2]);
    if (!Number.isNaN(dt.getTime())) {
      return dateFormatter.format(dt);
    }
  }
  return isoDate;
}

export function MockExamPage() {
  const [mocks, setMocks] = useLocalStorage<MockResult[]>('ielts_mocks', []);

  const [stage, setStage] = useState<ExamStage>('setup');
  const [passageCount, setPassageCount] = useState<2 | 3>(2);
  const [readingSets, setReadingSets] = useState<MockReadingPassageSet[]>(() =>
    buildMockReadingSet(2),
  );
  const [includeWriting, setIncludeWriting] = useState(true);
  const [writingPrompt, setWritingPrompt] = useState<string>(
    () => getRandomWritingPrompt('Task 2').prompt,
  );
  const [timerVersion, setTimerVersion] = useState(0);

  const [activeSection, setActiveSection] = useState<ActiveSection>('reading');
  const [activePassageIdx, setActivePassageIdx] = useState(0);
  const [readingAnswers, setReadingAnswers] = useState<Record<string, string>>({});
  const [writingContent, setWritingContent] = useState('');

  const [isGeneratingAiQs, setIsGeneratingAiQs] = useState(false);
  const [aiQsError, setAiQsError] = useState<unknown>(null);
  const [aiQsRawText, setAiQsRawText] = useState<string | null>(null);

  const [writingEval, setWritingEval] = useState<EssayEvaluation | null>(null);
  const [isEvaluatingWriting, setIsEvaluatingWriting] = useState(false);
  const [writingEvalError, setWritingEvalError] = useState<unknown>(null);
  const [manualWritingBand, setManualWritingBand] = useState<string>('6.5');
  const [listeningBandInput, setListeningBandInput] = useState<string>('');
  const [speakingBandInput, setSpeakingBandInput] = useState<string>('');
  const [savedExamId, setSavedExamId] = useState<string | null>(null);

  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const allQuestions = useMemo(
    () =>
      readingSets.flatMap((set) =>
        set.questions.map((question) => ({
          passageId: set.passage.id,
          passageTitle: set.passage.title,
          question,
        })),
      ),
    [readingSets],
  );

  const answeredCount = useMemo(
    () =>
      allQuestions.filter(
        (entry) => (readingAnswers[entry.question.id] ?? '').trim().length > 0,
      ).length,
    [allQuestions, readingAnswers],
  );

  const readingReviewItems: MockReadingAttemptItem[] = useMemo(
    () =>
      allQuestions.map(({ passageId, passageTitle, question }) => {
        const userAnswer = (readingAnswers[question.id] ?? '').trim();
        const isCorrect =
          userAnswer.length > 0 &&
          userAnswer.toUpperCase() === question.answer.trim().toUpperCase();
        return {
          questionId: question.id,
          passageId,
          passageTitle,
          type: question.type,
          question: question.question,
          options: question.options,
          userAnswer,
          correctAnswer: question.answer,
          isCorrect,
          explanation: question.explanation,
        };
      }),
    [allQuestions, readingAnswers],
  );

  const readingCorrect = useMemo(
    () => readingReviewItems.filter((item) => item.isCorrect).length,
    [readingReviewItems],
  );

  const readingBand = useMemo(
    () => readingRawToBand(readingCorrect, allQuestions.length),
    [readingCorrect, allQuestions.length],
  );

  const wordCount = useMemo(() => countWords(writingContent), [writingContent]);

  const totalExamMinutes =
    (passageCount === 2 ? 40 : 60) + (includeWriting ? 40 : 0);

  const parsedWritingBand = Number(manualWritingBand);
  const hasValidWritingBand =
    includeWriting &&
    manualWritingBand.trim() !== '' &&
    isValidBandScore(parsedWritingBand);

  const parsedListening = Number(listeningBandInput);
  const hasListening =
    listeningBandInput.trim() !== '' && isValidBandScore(parsedListening);

  const parsedSpeaking = Number(speakingBandInput);
  const hasSpeaking =
    speakingBandInput.trim() !== '' && isValidBandScore(parsedSpeaking);

  const overallBand = useMemo(() => {
    const scores: number[] = [readingBand];
    if (hasValidWritingBand) scores.push(parsedWritingBand);
    if (hasListening) scores.push(parsedListening);
    if (hasSpeaking) scores.push(parsedSpeaking);
    return calculateOverallFromSections(scores);
  }, [
    readingBand,
    hasValidWritingBand,
    parsedWritingBand,
    hasListening,
    parsedListening,
    hasSpeaking,
    parsedSpeaking,
  ]);

  const sortedMocks = useMemo(
    () => [...mocks].sort((a, b) => b.date.localeCompare(a.date)),
    [mocks],
  );

  const handlePassageCountChange = (count: 2 | 3) => {
    setPassageCount(count);
    setReadingSets(buildMockReadingSet(count));
    setAiQsError(null);
    setAiQsRawText(null);
  };

  const handleShufflePassages = () => {
    const prevIds = readingSets.map((s) => s.passage.id);
    setReadingSets(buildMockReadingSet(passageCount, prevIds));
    setAiQsError(null);
    setAiQsRawText(null);
  };

  const handleGenerateAiQuestionsForFirst = async () => {
    const firstSet = readingSets[0];
    if (!firstSet) return;

    setAiQsError(null);
    setAiQsRawText(null);
    setIsGeneratingAiQs(true);
    try {
      const result = await generateReadingQuestions(firstSet.passage.content, {
        includeMcq: true,
      });
      if (result.rawText) {
        setAiQsRawText(result.rawText);
      } else if (result.questions.length > 0) {
        setReadingSets((prev) =>
          prev.map((set, idx) =>
            idx === 0 ? { ...set, questions: result.questions } : set,
          ),
        );
      }
    } catch (err) {
      setAiQsError(err);
    } finally {
      setIsGeneratingAiQs(false);
    }
  };

  const handleStartExam = () => {
    setReadingAnswers({});
    setWritingContent('');
    setWritingEval(null);
    setWritingEvalError(null);
    setListeningBandInput('');
    setSpeakingBandInput('');
    setManualWritingBand('6.5');
    setSavedExamId(null);
    setActiveSection('reading');
    setActivePassageIdx(0);
    setTimerVersion((prev) => prev + 1);
    setStage('active');
  };

  const handleFinishTest = () => {
    setStage('review');
  };

  const handleEvaluateWritingAi = async () => {
    if (!writingContent.trim()) return;
    setWritingEvalError(null);
    setIsEvaluatingWriting(true);
    try {
      const result = await evaluateEssay('Task 2', writingPrompt, writingContent);
      setWritingEval(result);
      if (!result.isRawFallback && result.overallBand > 0) {
        setManualWritingBand(result.overallBand.toFixed(1));
      }
    } catch (err) {
      setWritingEvalError(err);
    } finally {
      setIsEvaluatingWriting(false);
    }
  };

  const handleRecordResult = () => {
    if (savedExamId) return;
    const id = createMockId();
    const record: CompletedMockExam = {
      id,
      date: getTodayDateInput(),
      listening: hasListening ? parsedListening : 0,
      reading: readingBand,
      writing: hasValidWritingBand ? parsedWritingBand : 0,
      speaking: hasSpeaking ? parsedSpeaking : 0,
      overall: overallBand,
      details: {
        mode: 'mock-exam',
        includedSections: {
          listening: hasListening,
          reading: true,
          writing: hasValidWritingBand,
          speaking: hasSpeaking,
        },
        readingCorrect,
        readingTotal: allQuestions.length,
        readingBand,
        passageTitles: readingSets.map((set) => set.passage.title),
        readingItems: readingReviewItems,
        ...(includeWriting
          ? {
              writingPrompt,
              writingContent,
              writingWordCount: wordCount,
              writingBand: hasValidWritingBand ? parsedWritingBand : undefined,
              writingEvaluation: writingEval ?? undefined,
            }
          : {}),
        completedAt: new Date().toISOString(),
      },
    };
    setMocks((prev) => [record, ...prev]);
    setSavedExamId(id);
  };

  const handleDeleteMock = (id: string) => {
    if (pendingDeleteId !== id) {
      setPendingDeleteId(id);
      return;
    }
    setPendingDeleteId(null);
    setMocks((prev) => prev.filter((item) => item.id !== id));
    if (expandedHistoryId === id) {
      setExpandedHistoryId(null);
    }
  };

  const activePassageSet = readingSets[activePassageIdx] ?? readingSets[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-2">
          <h1 className="font-serif text-[34px] font-normal tracking-[-0.02em] text-slate-900 sm:text-[40px]">
            Mock Exam
          </h1>
          <p className="max-w-[65ch] text-[15px] leading-relaxed text-slate-600">
            Take timed Reading and optional Writing mock exams with automatic IELTS Band conversion and review history.
          </p>
        </div>

        {stage !== 'setup' && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setStage('setup')}
            className="shrink-0"
          >
            Back to setup
          </Button>
        )}
      </div>

      {stage === 'setup' && (
        <div className="space-y-6">
          <Card>
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle>Configure mock session</CardTitle>
              <CardDescription>
                Choose your Reading passages and whether to include Writing Task 2 in this attempt.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6 pt-5">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="space-y-3">
                  <span className="block text-sm font-medium text-slate-700">
                    Reading section
                  </span>

                  <div
                    role="radiogroup"
                    aria-label="Mock exam reading length"
                    className="grid grid-cols-2 gap-0.5 rounded-full bg-slate-100 p-0.5"
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={passageCount === 2}
                      onClick={() => handlePassageCountChange(2)}
                      className={cn(
                        'rounded-full px-3 py-2 text-[13px] font-medium transition-colors duration-150',
                        passageCount === 2
                          ? 'bg-white text-slate-900 border border-slate-200/80'
                          : 'text-slate-600 hover:text-slate-900',
                      )}
                    >
                      2 passages (12 Qs · 40 min)
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={passageCount === 3}
                      onClick={() => handlePassageCountChange(3)}
                      className={cn(
                        'rounded-full px-3 py-2 text-[13px] font-medium transition-colors duration-150',
                        passageCount === 3
                          ? 'bg-white text-slate-900 border border-slate-200/80'
                          : 'text-slate-600 hover:text-slate-900',
                      )}
                    >
                      3 passages (18 Qs · 60 min)
                    </button>
                  </div>

                  <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200/80">
                    {readingSets.map((set, idx) => (
                      <li
                        key={set.passage.id}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
                      >
                        <div className="min-w-0">
                          <span className="font-medium text-slate-900">
                            Passage {idx + 1}:{' '}
                          </span>
                          <span className="text-slate-700">
                            {set.passage.title}
                          </span>
                        </div>
                        <Badge variant="neutral" className="shrink-0 tabular-nums">
                          {set.questions.length} Qs
                        </Badge>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleShufflePassages}
                    >
                      <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                      Shuffle passages
                    </Button>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleGenerateAiQuestionsForFirst}
                      disabled={isGeneratingAiQs}
                    >
                      {isGeneratingAiQs ? (
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Sparkles
                          className="h-3.5 w-3.5 text-indigo-600"
                          aria-hidden="true"
                        />
                      )}
                      AI questions (Passage 1)
                    </Button>
                  </div>

                  {aiQsError !== null && <AiErrorAlert error={aiQsError} />}

                  {aiQsRawText && (
                    <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-[13px] text-slate-700">
                      <Badge variant="warning">Raw text response</Badge>
                      <p className="whitespace-pre-wrap">{aiQsRawText}</p>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-slate-700">
                      Writing Task 2 (optional)
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={includeWriting}
                      onClick={() => setIncludeWriting((prev) => !prev)}
                      className={cn(
                        'inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-150',
                        includeWriting ? 'bg-indigo-600' : 'bg-slate-200',
                      )}
                    >
                      <span
                        className={cn(
                          'h-5 w-5 rounded-full bg-[var(--c-on-accent)] transition-transform duration-150',
                          includeWriting ? 'translate-x-5' : 'translate-x-0',
                        )}
                      />
                    </button>
                  </div>

                  {includeWriting ? (
                    <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
                      <p className="text-[13px] font-medium text-slate-600">
                        Task 2 prompt (+40 min added to exam timer)
                      </p>
                      <p className="text-sm leading-relaxed text-slate-800">
                        {writingPrompt}
                      </p>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          setWritingPrompt(getRandomWritingPrompt('Task 2').prompt)
                        }
                      >
                        <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                        Shuffle prompt
                      </Button>
                    </div>
                  ) : (
                    <p className="text-sm leading-relaxed text-slate-500">
                      Reading-only exam mode. You can still enter optional Listening, Writing, or Speaking scores before recording your result.
                    </p>
                  )}
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex-wrap justify-between gap-3">
              <p className="text-sm text-slate-600 tabular-nums">
                Total time: <span className="font-semibold text-slate-900">{totalExamMinutes} min</span> ·{' '}
                {allQuestions.length} auto-graded Reading questions
                {includeWriting ? ' + Task 2 essay' : ''}
              </p>

              <Button variant="primary" onClick={handleStartExam}>
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                Start mock exam
              </Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle>Mock attempt history</CardTitle>
              <CardDescription>
                Completed exams and manually logged mocks stored in your workspace.
              </CardDescription>
            </CardHeader>

            {sortedMocks.length === 0 ? (
              <CardContent className="py-8">
                <p className="text-sm text-slate-600">
                  No mock exams recorded yet. Start an exam above to see your score breakdown here.
                </p>
              </CardContent>
            ) : (
              <CardContent className="p-0">
                <ul className="divide-y divide-slate-100">
                  {sortedMocks.map((mock) => {
                    const isExpanded = expandedHistoryId === mock.id;
                    const isConfirming = pendingDeleteId === mock.id;
                    const details = mock.details;

                    return (
                      <li key={mock.id} className="px-6 py-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-sm font-semibold text-slate-900 tabular-nums">
                              {formatShortDate(mock.date)}
                            </span>
                            {details ? (
                              <Badge variant="indigo">Exam</Badge>
                            ) : (
                              <Badge variant="neutral">Manual</Badge>
                            )}
                            <Badge variant="indigo" className="tabular-nums">
                              Overall {formatBand(mock.overall)}
                            </Badge>
                            <span className="text-[13px] text-slate-600 tabular-nums">
                              R:{' '}
                              {details && !details.includedSections.reading
                                ? 'N/A'
                                : formatBand(mock.reading)}
                              {details
                                ? ` (${details.readingCorrect}/${details.readingTotal})`
                                : ''}
                            </span>
                            {(details?.includedSections.writing ?? true) && (
                              <span className="text-[13px] text-slate-600 tabular-nums">
                                W: {formatBand(mock.writing)}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {details && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  setExpandedHistoryId(
                                    isExpanded ? null : mock.id,
                                  )
                                }
                              >
                                {isExpanded ? (
                                  <>
                                    <ChevronUp
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                    Hide details
                                  </>
                                ) : (
                                  <>
                                    <ChevronDown
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                    Details
                                  </>
                                )}
                              </Button>
                            )}

                            {isConfirming ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteMock(mock.id)}
                                className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-[13px] font-medium text-rose-700 hover:bg-rose-100"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleDeleteMock(mock.id)}
                                aria-label="Delete mock attempt"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>

                        {isExpanded && details && (
                          <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-[13px] text-slate-700">
                            <p>
                              <span className="font-semibold text-slate-900">
                                Passages:{' '}
                              </span>
                              {details.passageTitles.join(', ')}
                            </p>

                            <p className="tabular-nums">
                              <span className="font-semibold text-slate-900">
                                Reading accuracy:{' '}
                              </span>
                              {details.readingCorrect} / {details.readingTotal}{' '}
                              (Band {formatBand(details.readingBand)})
                            </p>

                            {details.writingBand !== undefined && (
                              <p className="tabular-nums">
                                <span className="font-semibold text-slate-900">
                                  Writing Task 2:{' '}
                                </span>
                                {details.writingWordCount ?? 0} words (Band{' '}
                                {formatBand(details.writingBand)})
                              </p>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </CardContent>
            )}
          </Card>
        </div>
      )}

      {stage === 'active' && (
        <div className="space-y-5">
          <TimerWidget
            key={timerVersion}
            layout="bar"
            title="Exam timer"
            initialSeconds={totalExamMinutes * 60}
            presets={[]}
            warningThresholdSeconds={300}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Exam sections"
              className="inline-grid grid-cols-2 gap-0.5 rounded-full bg-slate-100 p-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeSection === 'reading'}
                onClick={() => setActiveSection('reading')}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-[13px] font-medium tabular-nums transition-colors duration-150',
                  activeSection === 'reading'
                    ? 'bg-white text-slate-900 border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900',
                )}
              >
                Reading ({answeredCount}/{allQuestions.length})
              </button>

              {includeWriting && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSection === 'writing'}
                  onClick={() => setActiveSection('writing')}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-[13px] font-medium tabular-nums transition-colors duration-150',
                    activeSection === 'writing'
                      ? 'bg-white text-slate-900 border border-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900',
                  )}
                >
                  Writing ({wordCount} words)
                </button>
              )}
            </div>

            <Button variant="primary" size="sm" onClick={handleFinishTest}>
              Finish test
            </Button>
          </div>

          {activeSection === 'reading' && activePassageSet && (
            <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
              <Card className="flex flex-col">
                <CardHeader className="space-y-3 border-b border-slate-100 pb-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {readingSets.map((set, idx) => (
                      <button
                        key={set.passage.id}
                        type="button"
                        onClick={() => setActivePassageIdx(idx)}
                        className={cn(
                          'rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors duration-150',
                          idx === activePassageIdx
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                        )}
                      >
                        Passage {idx + 1}
                      </button>
                    ))}
                  </div>
                  <CardTitle>{activePassageSet.passage.title}</CardTitle>
                </CardHeader>

                <CardContent className="max-h-[560px] flex-1 space-y-4 overflow-y-auto pt-5 text-[15.5px] leading-[1.85] text-slate-800">
                  {activePassageSet.passage.content
                    .split(/\n\s*\n/)
                    .map((para, pIdx) => (
                      <p key={pIdx}>{para.trim()}</p>
                    ))}
                </CardContent>
              </Card>

              <Card className="flex flex-col">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle>
                    Questions (Passage {activePassageIdx + 1})
                  </CardTitle>
                  <CardDescription>
                    Answer all True / False / Not Given and multiple-choice items.
                  </CardDescription>
                </CardHeader>

                <CardContent className="max-h-[560px] flex-1 overflow-y-auto pt-5">
                  <ol className="divide-y divide-slate-100">
                    {activePassageSet.questions.map((item, qIdx) => {
                      const selected = readingAnswers[item.id] ?? '';
                      const globalNumber =
                        allQuestions.findIndex(
                          (entry) => entry.question.id === item.id,
                        ) + 1;

                      return (
                        <li
                          key={item.id}
                          className="space-y-3 py-4 first:pt-0 last:pb-0"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-sm font-medium leading-relaxed text-slate-900">
                              <span className="mr-1.5 font-semibold text-indigo-600 tabular-nums">
                                {globalNumber || qIdx + 1}.
                              </span>
                              {item.question}
                            </p>
                            <Badge variant="neutral" className="shrink-0">
                              {item.type === 'tfng' ? 'T/F/NG' : 'A/B/C/D'}
                            </Badge>
                          </div>

                          {item.type === 'tfng' ? (
                            <div
                              role="radiogroup"
                              aria-label={`Answer for question ${globalNumber}`}
                              className="inline-grid grid-cols-3 gap-0.5 rounded-full bg-slate-100 p-0.5"
                            >
                              {TFNG_OPTIONS.map((opt) => (
                                <button
                                  key={opt}
                                  type="button"
                                  role="radio"
                                  aria-checked={selected === opt}
                                  onClick={() =>
                                    setReadingAnswers((prev) => ({
                                      ...prev,
                                      [item.id]: opt,
                                    }))
                                  }
                                  className={cn(
                                    'rounded-full px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-150',
                                    selected === opt
                                      ? 'bg-white text-slate-900 border border-slate-200/80'
                                      : 'text-slate-600 hover:text-slate-900',
                                  )}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <div
                              role="radiogroup"
                              aria-label={`Options for question ${globalNumber}`}
                              className="space-y-1.5"
                            >
                              {(item.options ?? []).map((optText, optIdx) => {
                                const letter = String.fromCharCode(65 + optIdx);
                                return (
                                  <button
                                    key={letter}
                                    type="button"
                                    role="radio"
                                    aria-checked={selected === letter}
                                    onClick={() =>
                                      setReadingAnswers((prev) => ({
                                        ...prev,
                                        [item.id]: letter,
                                      }))
                                    }
                                    className={cn(
                                      'flex w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-[13px] leading-snug transition-colors duration-150',
                                      selected === letter
                                        ? 'border-indigo-300 bg-indigo-50/70 font-medium text-indigo-900'
                                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
                                    )}
                                  >
                                    <span className="font-semibold text-slate-900">
                                      {letter}.
                                    </span>
                                    <span>
                                      {optText.replace(/^[A-D]\.\s*/i, '')}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === 'writing' && includeWriting && (
            <Card>
              <CardHeader className="border-b border-slate-100 pb-4">
                <CardTitle>Writing Task 2</CardTitle>
                <CardDescription className="text-[15px] text-slate-800">
                  {writingPrompt}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4 pt-5">
                <textarea
                  aria-label="Mock exam Writing Task 2 response"
                  value={writingContent}
                  onChange={(event) => setWritingContent(event.target.value)}
                  placeholder="Write at least 250 words for your Task 2 essay..."
                  className="min-h-[380px] w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-[15px] leading-7 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />

                <div className="flex items-center justify-between text-sm tabular-nums">
                  <span
                    className={cn(
                      'font-semibold',
                      wordCount >= 250
                        ? 'text-emerald-700'
                        : wordCount > 0
                          ? 'text-amber-700'
                          : 'text-slate-600',
                    )}
                  >
                    {wordCount} / 250 words
                  </span>
                  <span className="text-[13px] text-slate-500">
                    {wordCount >= 250
                      ? 'Minimum reached'
                      : `${250 - wordCount} words remaining`}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {stage === 'review' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card className="p-5">
              <p className="text-[13px] font-medium text-slate-600">
                Reading accuracy
              </p>
              <p className="mt-2 text-3xl font-bold tracking-[-0.03em] text-slate-900 tabular-nums">
                {readingCorrect}
                <span className="text-lg font-medium text-slate-400">
                  {' '}
                  / {allQuestions.length}
                </span>
              </p>
              <p className="mt-1 text-[13px] text-slate-500 tabular-nums">
                Estimated Band {formatBand(readingBand)}
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-[13px] font-medium text-slate-600">
                Writing Task 2
              </p>
              <p className="mt-2 text-3xl font-bold tracking-[-0.03em] text-slate-900 tabular-nums">
                {hasValidWritingBand ? formatBand(parsedWritingBand) : 'N/A'}
              </p>
              <p className="mt-1 text-[13px] text-slate-500 tabular-nums">
                {includeWriting
                  ? `${wordCount} words written`
                  : 'Not included in session'}
              </p>
            </Card>

            <Card className="border-indigo-200/80 bg-indigo-50/40 p-5">
              <p className="text-[13px] font-medium text-indigo-700">
                Calculated overall band
              </p>
              <p className="mt-2 text-3xl font-bold tracking-[-0.03em] text-indigo-900 tabular-nums">
                {formatBand(overallBand)}
              </p>
              <p className="mt-1 text-[13px] text-indigo-700/80">
                Rounded to nearest 0.5 (IELTS rule)
              </p>
            </Card>
          </div>

          {includeWriting && (
            <Card>
              <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <CardTitle>Writing evaluation</CardTitle>
                  <CardDescription>
                    Request an AI Band estimate or assign your Writing Band manually.
                  </CardDescription>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleEvaluateWritingAi}
                  disabled={!writingContent.trim() || isEvaluatingWriting}
                >
                  {isEvaluatingWriting ? (
                    <>
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                      Evaluating...
                    </>
                  ) : (
                    <>
                      <Sparkles
                        className="h-3.5 w-3.5 text-indigo-600"
                        aria-hidden="true"
                      />
                      Evaluate with AI
                    </>
                  )}
                </Button>
              </CardHeader>

              <CardContent className="space-y-4 pt-5">
                <div className="flex flex-wrap items-center gap-3">
                  <label
                    htmlFor="mock-writing-band"
                    className="text-sm font-medium text-slate-700"
                  >
                    Writing band:
                  </label>
                  <select
                    id="mock-writing-band"
                    value={manualWritingBand}
                    onChange={(event) => setManualWritingBand(event.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 tabular-nums"
                  >
                    {BAND_OPTIONS.map((band) => (
                      <option key={band} value={band}>
                        {band}
                      </option>
                    ))}
                  </select>
                </div>

                {writingEvalError !== null && (
                  <AiErrorAlert error={writingEvalError} />
                )}

                {writingEval && writingEval.isRawFallback && (
                  <div className="space-y-2">
                    <Badge variant="warning">Raw text response</Badge>
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm whitespace-pre-wrap text-slate-800">
                      {writingEval.rawText || writingEval.summary}
                    </div>
                  </div>
                )}

                {writingEval && !writingEval.isRawFallback && (
                  <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        AI feedback summary
                      </span>
                      <Badge variant="indigo" className="tabular-nums">
                        Band {writingEval.overallBand.toFixed(1)}
                      </Badge>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-700">
                      {writingEval.summary}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle>Record mock result</CardTitle>
              <CardDescription>
                Optionally include Listening or Speaking scores from an external test before saving to Dashboard.
              </CardDescription>
            </CardHeader>

            <CardContent className="pt-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="mock-opt-listening"
                    className="block text-[13px] font-medium text-slate-700"
                  >
                    Listening (optional)
                  </label>
                  <select
                    id="mock-opt-listening"
                    value={listeningBandInput}
                    onChange={(event) => setListeningBandInput(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums"
                  >
                    <option value="">Not taken</option>
                    {BAND_OPTIONS.map((band) => (
                      <option key={band} value={band}>
                        {band}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="mock-opt-speaking"
                    className="block text-[13px] font-medium text-slate-700"
                  >
                    Speaking (optional)
                  </label>
                  <select
                    id="mock-opt-speaking"
                    value={speakingBandInput}
                    onChange={(event) => setSpeakingBandInput(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums"
                  >
                    <option value="">Not taken</option>
                    {BAND_OPTIONS.map((band) => (
                      <option key={band} value={band}>
                        {band}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex-wrap justify-between gap-3">
              {savedExamId ? (
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant="success">Saved to Dashboard &amp; history</Badge>
                  <Link
                    to="/"
                    className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    View on Dashboard
                  </Link>
                </div>
              ) : (
                <p className="text-sm text-slate-600 tabular-nums">
                  Overall band to record:{' '}
                  <span className="font-semibold text-slate-900">
                    {formatBand(overallBand)}
                  </span>
                </p>
              )}

              <div className="flex items-center gap-2.5">
                {savedExamId ? (
                  <Button variant="primary" onClick={() => setStage('setup')}>
                    Start new mock
                  </Button>
                ) : (
                  <Button variant="primary" onClick={handleRecordResult}>
                    Record result
                  </Button>
                )}
              </div>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle>Reading answer review</CardTitle>
              <CardDescription>
                Compare each response against the official answer key and explanation.
              </CardDescription>
            </CardHeader>

            <CardContent className="p-0">
              <ol className="divide-y divide-slate-100">
                {readingReviewItems.map((item, idx) => (
                  <li key={item.questionId} className="space-y-2 px-6 py-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-sm font-medium text-slate-900">
                        <span className="mr-1.5 font-semibold text-indigo-600 tabular-nums">
                          {idx + 1}.
                        </span>
                        {item.question}
                      </p>

                      {item.isCorrect ? (
                        <Badge variant="success" className="gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Correct
                        </Badge>
                      ) : (
                        <Badge
                          variant={item.userAnswer ? 'danger' : 'neutral'}
                          className="gap-1"
                        >
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          {item.userAnswer ? 'Incorrect' : 'Unanswered'}
                        </Badge>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-[13px] text-slate-600">
                      <span>
                        Your answer:{' '}
                        <span className="font-medium text-slate-900">
                          {item.userAnswer || 'None'}
                        </span>
                      </span>
                      <span>
                        Correct answer:{' '}
                        <span className="font-semibold text-emerald-700">
                          {item.correctAnswer}
                        </span>
                      </span>
                    </div>

                    {item.explanation && (
                      <p className="text-[13px] leading-relaxed text-slate-600">
                        {item.explanation}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
