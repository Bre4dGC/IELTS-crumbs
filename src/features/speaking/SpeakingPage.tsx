import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Mic,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Shuffle,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import { AiErrorAlert } from '../../components/ui/AiErrorAlert';
import { Badge, type BadgeVariant } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/ui/Card';
import { DEFAULT_SPEAKING_CARDS } from '../../data/defaultSpeakingCards';
import { PageStyleSwitch } from '../../components/ui/PageStyleSwitch';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { pageStyleClass, usePageStyle } from '../../hooks/usePageStyle';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useTimer } from '../../hooks/useTimer';
import { cn } from '../../lib/cn';
import { generateSpeakingFollowUps } from '../../services/aiClient';
import type { SpeakingCard, SpeakingFollowUp, SpeakingPart } from '../../types';
import { CardModal } from './CardModal';

const PARTS: SpeakingPart[] = [1, 2, 3];
const PREP_SECONDS = 60;
const SPEAK_SECONDS = 120;

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function createCardId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `custom-${crypto.randomUUID()}`;
  }
  return `custom-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

interface Part2TimerProps {
  prepNotes: string;
  onPrepNotesChange: (value: string) => void;
}

function Part2Timer({ prepNotes, onPrepNotesChange }: Part2TimerProps) {
  const [phase, setPhase] = useState<'prep' | 'speaking'>('prep');
  const shouldAutoStartRef = useRef(false);

  const totalForPhase = phase === 'prep' ? PREP_SECONDS : SPEAK_SECONDS;

  const handleTimerFinish = () => {
    if (phase === 'prep') {
      shouldAutoStartRef.current = true;
      setPhase('speaking');
    }
  };

  const { start, pause, reset, secondsLeft, isRunning, isFinished } = useTimer(
    PREP_SECONDS,
    { onFinish: handleTimerFinish },
  );

  useEffect(() => {
    if (shouldAutoStartRef.current && phase === 'speaking') {
      reset(SPEAK_SECONDS);
    }
  }, [phase, reset]);

  useEffect(() => {
    if (
      shouldAutoStartRef.current &&
      phase === 'speaking' &&
      secondsLeft === SPEAK_SECONDS
    ) {
      shouldAutoStartRef.current = false;
      start();
    }
  }, [phase, secondsLeft, start]);

  const progress = Math.min(
    100,
    Math.max(0, ((totalForPhase - secondsLeft) / totalForPhase) * 100),
  );
  const isFinalSeconds =
    phase === 'speaking' && secondsLeft > 0 && secondsLeft <= 15;
  const hasElapsed = secondsLeft < totalForPhase;

  let badgeLabel = phase === 'prep' ? 'Prep · 1 min' : 'Speaking · 2 min';
  let badgeVariant: BadgeVariant = phase === 'prep' ? 'indigo' : 'success';

  if (isFinished && phase === 'speaking') {
    badgeLabel = "Time's up";
    badgeVariant = 'success';
  } else if (isFinalSeconds) {
    badgeLabel = 'Wrap up';
    badgeVariant = 'danger';
  }

  const handleSwitchPhase = () => {
    shouldAutoStartRef.current = false;
    const nextPhase = phase === 'prep' ? 'speaking' : 'prep';
    setPhase(nextPhase);
    reset(nextPhase === 'prep' ? PREP_SECONDS : SPEAK_SECONDS);
  };

  const handlePrimaryAction = () => {
    if (isFinished) {
      reset(totalForPhase);
      start();
      return;
    }
    if (isRunning) {
      pause();
      return;
    }
    start();
  };

  return (
    <Card
      className={cn(
        'transition-colors duration-200',
        isFinalSeconds && 'border-rose-300/90 bg-rose-50/35',
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between gap-3 pb-4">
        <CardTitle>Part 2 timer</CardTitle>
        <Badge variant={badgeVariant}>{badgeLabel}</Badge>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="space-y-3">
          <div
            className={cn(
              'text-4xl font-sans font-medium tracking-[-0.03em] tabular-nums transition-colors duration-200',
              isFinalSeconds ? 'text-rose-600' : 'text-slate-900',
            )}
            aria-live="off"
          >
            {formatTime(secondsLeft)}
          </div>

          <div
            className={cn(
              'h-1.5 w-full overflow-hidden rounded-full transition-colors duration-200',
              isFinalSeconds ? 'bg-rose-100' : 'bg-slate-100',
            )}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={totalForPhase}
            aria-valuenow={totalForPhase - secondsLeft}
            aria-label="Part 2 timer progress"
          >
            <div
              className={cn(
                'h-full rounded-full transition-[width,background-color] duration-300 ease-out',
                isFinalSeconds
                  ? 'bg-rose-500'
                  : phase === 'speaking'
                    ? 'bg-emerald-500'
                    : 'bg-indigo-600',
              )}
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="text-[13px] text-slate-600">
            {phase === 'prep'
              ? 'Moves automatically to the 2-minute speaking timer when prep ends.'
              : 'Speak continuously until the timer reaches zero.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="primary"
            size="sm"
            onClick={handlePrimaryAction}
            className="flex-1"
          >
            {isRunning ? (
              <>
                <Pause className="h-4 w-4" aria-hidden="true" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                {isFinished
                  ? 'Restart'
                  : hasElapsed
                    ? 'Resume'
                    : phase === 'prep'
                      ? 'Start prep'
                      : 'Start speaking'}
              </>
            )}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              shouldAutoStartRef.current = false;
              reset(totalForPhase);
            }}
            disabled={!hasElapsed && !isRunning && !isFinished}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </Button>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleSwitchPhase}
          className="w-full"
        >
          {phase === 'prep'
            ? 'Switch to Speaking (2:00)'
            : 'Back to Prep (1:00)'}
        </Button>

        <div className="space-y-1.5 border-t border-slate-100 pt-4">
          <label
            htmlFor="speaking-prep-notes"
            className="block text-sm font-medium text-slate-700"
          >
            Preparation notes
          </label>
          <textarea
            id="speaking-prep-notes"
            rows={4}
            value={prepNotes}
            onChange={(event) => onPrepNotesChange(event.target.value)}
            placeholder="Jot down bullet points and keywords during your 1-minute prep..."
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
      </CardContent>
    </Card>
  );
}

export function SpeakingPage() {
  const [customCards, setCustomCards] = useLocalStorage<SpeakingCard[]>(
    'ielts_speaking_custom_cards',
    [],
  );
  const [reflectionNotes, setReflectionNotes] = useLocalStorage<
    Record<string, string>
  >('ielts_speaking_notes', {});

  const { pageStyle, setPageStyle } = usePageStyle();
  const [selectedPart, setSelectedPart] = useState<SpeakingPart>(1);
  const [selectedCardId, setSelectedCardId] = useState<string>(
    DEFAULT_SPEAKING_CARDS[0].id,
  );
  const [prepNotes, setPrepNotes] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [followUps, setFollowUps] = useState<SpeakingFollowUp[]>([]);
  const [followUpsRawText, setFollowUpsRawText] = useState<string | null>(null);
  const [isGeneratingFollowUps, setIsGeneratingFollowUps] = useState(false);
  const [followUpError, setFollowUpError] = useState<unknown>(null);

  const {
    startRecording,
    stopRecording,
    audioUrl,
    isRecording,
    error: recorderError,
    recordingSeconds,
    downloadRecording,
  } = useAudioRecorder();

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

  const allCards = useMemo(
    () => [...customCards, ...DEFAULT_SPEAKING_CARDS],
    [customCards],
  );

  const partCounts = useMemo(() => {
    const counts: Record<SpeakingPart, number> = { 1: 0, 2: 0, 3: 0 };
    allCards.forEach((card) => {
      counts[card.part] += 1;
    });
    return counts;
  }, [allCards]);

  const partCards = useMemo(
    () => allCards.filter((card) => card.part === selectedPart),
    [allCards, selectedPart],
  );

  const activeCard =
    partCards.find((card) => card.id === selectedCardId) ?? partCards[0] ?? null;

  useEffect(() => {
    setFollowUps([]);
    setFollowUpsRawText(null);
    setFollowUpError(null);
  }, [activeCard?.id]);

  const handleGenerateFollowUps = async () => {
    if (!activeCard) {
      return;
    }
    setFollowUpError(null);
    setFollowUpsRawText(null);
    setIsGeneratingFollowUps(true);
    try {
      const results = await generateSpeakingFollowUps(
        activeCard.topic,
        activeCard.questions,
      );
      setFollowUps(results.followUps);
      setFollowUpsRawText(results.rawText ?? null);
    } catch (err) {
      setFollowUpError(err);
    } finally {
      setIsGeneratingFollowUps(false);
    }
  };
  const activeIndex = activeCard
    ? partCards.findIndex((card) => card.id === activeCard.id)
    : 0;
  const isCustomActiveCard = activeCard
    ? customCards.some((card) => card.id === activeCard.id)
    : false;

  const handlePartChange = (part: SpeakingPart) => {
    setSelectedPart(part);
    const firstForPart = allCards.find((card) => card.part === part);
    if (firstForPart) {
      setSelectedCardId(firstForPart.id);
    }
    setPrepNotes('');
    setPendingDeleteId(null);
  };

  const handleRandomCard = () => {
    if (partCards.length <= 1) {
      return;
    }
    const candidates = partCards.filter((card) => card.id !== activeCard?.id);
    const nextCard = candidates[Math.floor(Math.random() * candidates.length)];
    if (nextCard) {
      setSelectedCardId(nextCard.id);
      setPrepNotes('');
      setPendingDeleteId(null);
    }
  };

  const handleStepCard = (delta: -1 | 1) => {
    if (partCards.length <= 1) {
      return;
    }
    const nextIndex = (activeIndex + delta + partCards.length) % partCards.length;
    setSelectedCardId(partCards[nextIndex].id);
    setPrepNotes('');
    setPendingDeleteId(null);
  };

  const handleSaveNewCard = (cardInput: Omit<SpeakingCard, 'id'>) => {
    const newCard: SpeakingCard = {
      id: createCardId(),
      ...cardInput,
    };
    setCustomCards((prev) => [newCard, ...prev]);
    setSelectedPart(newCard.part);
    setSelectedCardId(newCard.id);
    setPrepNotes('');
  };

  const handleDeleteCustomCard = (id: string) => {
    if (pendingDeleteId !== id) {
      setPendingDeleteId(id);
      return;
    }

    setPendingDeleteId(null);
    setCustomCards((prev) => prev.filter((card) => card.id !== id));
    const remainingForPart = allCards.filter(
      (card) => card.part === selectedPart && card.id !== id,
    );
    if (remainingForPart[0]) {
      setSelectedCardId(remainingForPart[0].id);
    }
    setPrepNotes('');
  };

  const handleReflectionChange = (value: string) => {
    if (!activeCard) {
      return;
    }
    setReflectionNotes((prev) => ({
      ...prev,
      [activeCard.id]: value,
    }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-2">
          <h1 className="font-serif text-[34px] font-normal tracking-[-0.02em] text-slate-900 sm:text-[40px]">
            Speaking
          </h1>
          <p className="max-w-[65ch] text-[15px] leading-relaxed text-slate-600">
            Practice Part 1, 2, and 3 cue cards with timed prep, voice recording, and self-review notes.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsModalOpen(true)}
          className="shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add card
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="radiogroup"
          aria-label="Filter by speaking part"
          className="inline-grid grid-cols-3 gap-0.5 rounded-full bg-slate-100 p-0.5"
        >
          {PARTS.map((part) => {
            const isSelected = selectedPart === part;
            return (
              <button
                key={part}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handlePartChange(part)}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-[13px] font-medium tabular-nums transition-colors duration-150 ease-out',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
                  isSelected
                    ? 'bg-white text-slate-900 border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900',
                )}
              >
                Part {part} ({partCounts[part]})
              </button>
            );
          })}
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={handleRandomCard}
          disabled={partCards.length <= 1}
        >
          <Shuffle className="h-4 w-4" aria-hidden="true" />
          Random card
        </Button>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {activeCard && (
            <Card>
              <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <Badge variant="indigo">Part {activeCard.part}</Badge>
                  {isCustomActiveCard && <Badge variant="neutral">Custom</Badge>}
                  <span className="text-[13px] text-slate-500 tabular-nums">
                    Card {activeIndex + 1} of {partCards.length}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {isCustomActiveCard &&
                    (pendingDeleteId === activeCard.id ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomCard(activeCard.id)}
                        className="mr-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-[13px] font-medium text-rose-700 transition-colors duration-150 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomCard(activeCard.id)}
                        aria-label="Delete custom card"
                        className="mr-1 inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors duration-150 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ))}

                  <button
                    type="button"
                    onClick={() => handleStepCard(-1)}
                    disabled={partCards.length <= 1}
                    aria-label="Previous card"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStepCard(1)}
                    disabled={partCards.length <= 1}
                    aria-label="Next card"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-6">
                <h2 className="text-xl font-semibold leading-snug tracking-[-0.02em] text-slate-900">
                  {activeCard.topic}
                </h2>

                {activeCard.part === 2 && (
                  <p className="text-sm font-medium text-slate-600">
                    You should say:
                  </p>
                )}

                <ul className="space-y-2.5 text-[15px] leading-relaxed text-slate-700">
                  {activeCard.questions.map((question, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500"
                        aria-hidden="true"
                      />
                      <span>{question}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {activeCard && (
            <Card>
              <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <CardTitle>Part 3 follow-ups</CardTitle>
                  <CardDescription>
                    Generate four abstract Part 3 discussion questions with key talking points.
                  </CardDescription>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleGenerateFollowUps}
                  disabled={isGeneratingFollowUps}
                >
                  {isGeneratingFollowUps ? (
                    <>
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles
                        className="h-3.5 w-3.5 text-indigo-600"
                        aria-hidden="true"
                      />
                      Part 3 questions (AI)
                    </>
                  )}
                </Button>
              </CardHeader>

              {(followUpError !== null || followUps.length > 0 || followUpsRawText) && (
                <CardContent className="space-y-4 pt-5">
                  {followUpError !== null && (
                    <AiErrorAlert error={followUpError} />
                  )}

                  {followUpsRawText && (
                    <div className="space-y-2">
                      <Badge variant="warning">Raw text response</Badge>
                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm leading-relaxed whitespace-pre-wrap text-slate-800">
                        {followUpsRawText}
                      </div>
                    </div>
                  )}

                  {followUps.length > 0 && (
                    <ol className="divide-y divide-slate-100">
                      {followUps.map((item, idx) => (
                        <li
                          key={idx}
                          className="space-y-2 py-3.5 first:pt-0 last:pb-0"
                        >
                          <p className="text-sm font-semibold leading-snug text-slate-900">
                            <span className="mr-1.5 text-indigo-600 tabular-nums">
                              {idx + 1}.
                            </span>
                            {item.question}
                          </p>

                          {item.keyPoints.length > 0 && (
                            <ul className="space-y-1 pl-5 text-[13px] leading-relaxed text-slate-600">
                              {item.keyPoints.map((point, pIdx) => (
                                <li key={pIdx} className="list-disc">
                                  {point}
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ol>
                  )}
                </CardContent>
              )}
            </Card>
          )}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3 pb-3">
              <div>
                <CardTitle>Post-answer notes</CardTitle>
                <CardDescription>
                  Note vocabulary gaps, hesitations, or stronger phrases for this card.
                </CardDescription>
              </div>
              <PageStyleSwitch
                value={pageStyle}
                onChange={setPageStyle}
                className="shrink-0"
              />
              <span className="hidden shrink-0 text-[13px] text-slate-500 xl:inline">
                Saved automatically
              </span>
            </CardHeader>

            <CardContent>
              <textarea
                aria-label="Post-answer notes"
                rows={4}
                value={activeCard ? (reflectionNotes[activeCard.id] ?? '') : ''}
                onChange={(event) => handleReflectionChange(event.target.value)}
                placeholder="Write a quick self-review after listening to your recording..."
                className={cn(
                  'w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3.5 text-[15px] leading-7 text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20',
                  pageStyleClass(pageStyle),
                )}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-5">
          {activeCard?.part === 2 && (
            <Part2Timer
              key={activeCard.id}
              prepNotes={prepNotes}
              onPrepNotesChange={setPrepNotes}
            />
          )}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3 pb-4">
              <CardTitle>Voice recorder</CardTitle>
              {isRecording && (
                <Badge variant="danger" className="gap-1.5 tabular-nums">
                  <span
                    className="h-2 w-2 rounded-full bg-rose-600"
                    aria-hidden="true"
                  />
                  Recording · {formatTime(recordingSeconds)}
                </Badge>
              )}
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                {isRecording ? (
                  <Button
                    variant="danger"
                    onClick={stopRecording}
                    className="w-full"
                  >
                    <Square className="h-4 w-4" aria-hidden="true" />
                    Stop recording
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    onClick={startRecording}
                    className="w-full"
                  >
                    <Mic className="h-4 w-4" aria-hidden="true" />
                    Start recording
                  </Button>
                )}
              </div>

              {recorderError && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] leading-relaxed text-rose-700"
                >
                  {recorderError}
                </div>
              )}

              {audioUrl ? (
                <div className="space-y-3 border-t border-slate-100 pt-4">
                  <p className="text-[13px] font-medium text-slate-700">
                    Latest recording
                  </p>
                  <audio
                    controls
                    src={audioUrl}
                    className="w-full"
                    aria-label="Latest speaking recording playback"
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      downloadRecording(
                        activeCard
                          ? `ielts-speaking-part${activeCard.part}-${activeCard.id}.webm`
                          : undefined,
                      )
                    }
                    className="w-full"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download .webm
                  </Button>
                </div>
              ) : (
                !isRecording &&
                !recorderError && (
                  <p className="text-[13px] leading-relaxed text-slate-500">
                    Record your response locally in the browser to replay and review fluency.
                  </p>
                )
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <CardModal
        isOpen={isModalOpen}
        defaultPart={selectedPart}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveNewCard}
      />
    </div>
  );
}
