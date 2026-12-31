import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  Square,
  Upload,
  XCircle,
} from 'lucide-react';
import { AiErrorAlert } from '../../components/ui/AiErrorAlert';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/ui/Card';
import { PageStyleSwitch } from '../../components/ui/PageStyleSwitch';
import { TimerWidget, type TimerPreset } from '../../components/ui/TimerWidget';
import {
  LISTENING_BANK,
  calculateListeningBand,
  getRandomListeningPractice,
} from '../../data/listeningBank';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { pageStyleClass, usePageStyle } from '../../hooks/usePageStyle';
import { useSpeechAudio } from '../../hooks/useSpeechAudio';
import { cn } from '../../lib/cn';
import { generateListeningPractice } from '../../services/aiClient';
import type {
  ListeningPart,
  ListeningPracticeItem,
  ListeningQuestion,
} from '../../types';

const LISTENING_TIMER_PRESETS: TimerPreset[] = [
  { label: '30 min', seconds: 1800 },
  { label: '40 min', seconds: 2400 },
];

const TTS_RATES = [0.85, 1.0, 1.15];
const FILE_RATES = [0.75, 0.9, 1.0, 1.15, 1.25];
const PARTS: Array<'all' | ListeningPart> = ['all', 1, 2, 3, 4];

function normalizeText(value: string): string {
  return value.trim().toLowerCase().replace(/[.,!?;:"'()£$%]/g, '').replace(/\s+/g, ' ');
}

function isQuestionCorrect(
  question: ListeningQuestion,
  userAnswer: string | undefined,
): boolean {
  const cleaned = (userAnswer ?? '').trim();
  if (!cleaned) {
    return false;
  }

  if (question.type === 'mcq') {
    const letter = cleaned.charAt(0).toUpperCase();
    const expectedLetter = question.answer.trim().charAt(0).toUpperCase();
    return letter === expectedLetter;
  }

  const normalizedUser = normalizeText(cleaned);
  const candidates = [question.answer, ...(question.acceptedAnswers ?? [])];
  return candidates.some((candidate) => normalizeText(candidate) === normalizedUser);
}

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function ListeningPage() {
  const [mode, setMode] = useState<'bank' | 'file'>('bank');
  const [selectedPart, setSelectedPart] = useState<'all' | ListeningPart>('all');
  const [practice, setPractice] = useState<ListeningPracticeItem>(LISTENING_BANK[0]);
  const [showTranscript, setShowTranscript] = useState(false);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isChecked, setIsChecked] = useState(false);

  const [notes, setNotes] = useLocalStorage<string>('ielts_listening_notes', '');
  const [sheetSize, setSheetSize] = useState<10 | 40>(10);
  const [sheetAnswers, setSheetAnswers] = useLocalStorage<Record<string, string>>(
    'ielts_listening_sheet',
    {},
  );
  const { pageStyle, setPageStyle } = usePageStyle();

  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState<unknown>(null);
  const [rawAiFallback, setRawAiFallback] = useState<string | null>(null);

  // Local audio file player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioName, setAudioName] = useState<string>('');
  const [filePlaying, setFilePlaying] = useState(false);
  const [fileCurrentTime, setFileCurrentTime] = useState(0);
  const [fileDuration, setFileDuration] = useState(0);
  const [fileRate, setFileRate] = useState(1.0);

  const speech = useSpeechAudio(practice.transcript);

  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = fileRate;
    }
  }, [fileRate]);

  const results = useMemo(() => {
    if (!isChecked) {
      return null;
    }
    const total = practice.questions.length;
    const correct = practice.questions.filter((q) =>
      isQuestionCorrect(q, answers[q.id]),
    ).length;
    const band = calculateListeningBand(correct, total);
    return { correct, total, band };
  }, [isChecked, practice.questions, answers]);

  const handleLoadRandom = (partOverride?: 'all' | ListeningPart) => {
    const activePart = partOverride ?? selectedPart;
    const next = getRandomListeningPractice(
      activePart === 'all' ? undefined : activePart,
      practice.id,
    );
    setPractice(next);
    setAnswers({});
    setIsChecked(false);
    setShowTranscript(false);
    setRawAiFallback(null);
    setAiError(null);
  };

  const handleSelectPart = (part: 'all' | ListeningPart) => {
    setSelectedPart(part);
    handleLoadRandom(part);
  };

  const handleGenerateAi = async () => {
    setIsGenerating(true);
    setAiError(null);
    setRawAiFallback(null);
    try {
      const targetPart: ListeningPart =
        selectedPart === 'all'
          ? ((Math.floor(Math.random() * 4) + 1) as ListeningPart)
          : selectedPart;
      const result = await generateListeningPractice(targetPart);
      if (result.practice) {
        setPractice(result.practice);
        setAnswers({});
        setIsChecked(false);
        setShowTranscript(false);
      } else if (result.rawText) {
        setRawAiFallback(result.rawText);
      }
    } catch (err) {
      setAiError(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    const nextUrl = URL.createObjectURL(file);
    setAudioUrl(nextUrl);
    setAudioName(file.name);
    setFilePlaying(false);
    setFileCurrentTime(0);
    setFileDuration(0);
    event.target.value = '';
  };

  const toggleFilePlay = () => {
    const el = audioRef.current;
    if (!el) {
      return;
    }
    if (el.paused) {
      void el.play();
      setFilePlaying(true);
    } else {
      el.pause();
      setFilePlaying(false);
    }
  };

  const seekFile = (deltaSeconds: number) => {
    const el = audioRef.current;
    if (!el) {
      return;
    }
    el.currentTime = Math.max(0, Math.min(el.duration || 0, el.currentTime + deltaSeconds));
  };

  const lineProgressPct =
    practice.transcript.length > 0 && speech.currentLineIndex >= 0
      ? Math.round(((speech.currentLineIndex + 1) / practice.transcript.length) * 100)
      : 0;

  const isSpeakingActive = speech.isPlaying && !speech.isPaused;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-serif text-[34px] font-normal tracking-[-0.02em] text-slate-900 sm:text-[40px]">
            Listening
          </h1>
          <p className="max-w-[60ch] text-[15px] leading-relaxed text-slate-600">
            Practice Parts 1–4 with built-in audio scripts, question checks, or your own audio recordings.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Listening studio mode"
          className="inline-grid grid-cols-2 gap-0.5 rounded-full bg-slate-100 p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'bank'}
            onClick={() => setMode('bank')}
            className={cn(
              'rounded-full px-4 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ease-out',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-accent)]/35',
              mode === 'bank'
                ? 'border border-slate-200/80 bg-white text-slate-900'
                : 'text-slate-600 hover:text-slate-900',
            )}
          >
            Practice bank (TTS)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'file'}
            onClick={() => {
              speech.stop();
              setMode('file');
            }}
            className={cn(
              'rounded-full px-4 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ease-out',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-accent)]/35',
              mode === 'file'
                ? 'border border-slate-200/80 bg-white text-slate-900'
                : 'text-slate-600 hover:text-slate-900',
            )}
          >
            My audio file
          </button>
        </div>
      </div>

      <div className="animate-card-enter stagger-1">
        <TimerWidget
          layout="bar"
          title="Listening timer"
          presets={LISTENING_TIMER_PRESETS}
          initialSeconds={1800}
        />
      </div>

      {mode === 'bank' ? (
        <div key="listening-bank" className="animate-step-enter space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="radiogroup"
              aria-label="Listening part filter"
              className="flex flex-wrap items-center gap-1.5"
            >
              {PARTS.map((part) => {
                const active = selectedPart === part;
                return (
                  <button
                    key={String(part)}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleSelectPart(part)}
                    className={cn(
                      'rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-all duration-150',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-accent)]/35',
                      active
                        ? 'border-[var(--c-accent)] bg-[var(--c-accent)] text-[var(--c-on-accent)]'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900',
                    )}
                  >
                    {part === 'all' ? 'All parts' : `Part ${part}`}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleLoadRandom()}
              >
                <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                Random script
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleGenerateAi}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {isGenerating ? 'Generating...' : 'Generate (AI)'}
              </Button>
            </div>
          </div>

          {aiError !== null && <AiErrorAlert error={aiError} />}

          {rawAiFallback && (
            <Card className="animate-reveal border-amber-200 bg-amber-50/70">
              <CardHeader className="pb-2">
                <CardTitle className="text-[17px]">AI returned plain text</CardTitle>
                <CardDescription>
                  The response could not be parsed as structured questions, so it is shown below.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="max-h-56 overflow-auto whitespace-pre-wrap text-[13px] leading-relaxed text-slate-800">
                  {rawAiFallback}
                </pre>
              </CardContent>
            </Card>
          )}

          <Card className="animate-card-enter stagger-2">
            <CardHeader className="space-y-2 border-b border-slate-100 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="indigo">Part {practice.part}</Badge>
                <Badge variant="neutral">{practice.category}</Badge>
              </div>
              <CardTitle className="text-[24px]">{practice.title}</CardTitle>
              <CardDescription>{practice.context}</CardDescription>
            </CardHeader>

            <CardContent className="space-y-4 pt-5">
              {!speech.isSupported && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-800">
                  Speech synthesis is unavailable on this browser. You can open the transcript below or switch to <strong>My audio file</strong> to play your own recording.
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  {!speech.isPlaying ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => speech.play(0)}
                      disabled={!speech.isSupported}
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      Play audio
                    </Button>
                  ) : speech.isPaused ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={speech.resume}
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      Resume
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={speech.pause}
                    >
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      Pause
                    </Button>
                  )}

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => speech.play(0)}
                    disabled={!speech.isSupported}
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Restart
                  </Button>

                  {speech.isPlaying && (
                    <Button variant="ghost" size="sm" onClick={speech.stop}>
                      <Square className="h-3 w-3" aria-hidden="true" />
                      Stop
                    </Button>
                  )}

                  {isSpeakingActive && (
                    <div
                      className="inline-flex h-5 items-end gap-1 pl-1"
                      aria-label="Audio playing"
                    >
                      <span
                        className="animate-wave-bar h-4 w-1 rounded-full bg-[var(--c-accent)]"
                        style={{ animationDelay: '0ms' }}
                      />
                      <span
                        className="animate-wave-bar h-5 w-1 rounded-full bg-[var(--c-accent)]"
                        style={{ animationDelay: '180ms' }}
                      />
                      <span
                        className="animate-wave-bar h-3.5 w-1 rounded-full bg-[var(--c-accent)]"
                        style={{ animationDelay: '340ms' }}
                      />
                      <span
                        className="animate-wave-bar h-4 w-1 rounded-full bg-[var(--c-accent)]"
                        style={{ animationDelay: '500ms' }}
                      />
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div
                    role="radiogroup"
                    aria-label="Playback speed"
                    className="inline-flex items-center gap-0.5 rounded-full bg-slate-100 p-0.5"
                  >
                    {TTS_RATES.map((r) => (
                      <button
                        key={r}
                        type="button"
                        role="radio"
                        aria-checked={speech.rate === r}
                        onClick={() => speech.setRate(r)}
                        className={cn(
                          'rounded-full px-2.5 py-1 text-xs font-medium tabular-nums transition-colors duration-150',
                          speech.rate === r
                            ? 'border border-slate-200/80 bg-white text-slate-900'
                            : 'text-slate-600 hover:text-slate-900',
                        )}
                      >
                        {r}×
                      </button>
                    ))}
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowTranscript((prev) => !prev)}
                  >
                    {showTranscript ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        Hide transcript
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        Show transcript
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                  <span>
                    {speech.currentLineIndex >= 0
                      ? `Line ${speech.currentLineIndex + 1} of ${practice.transcript.length}`
                      : `Ready · ${practice.transcript.length} lines`}
                  </span>
                  <span>{lineProgressPct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[var(--c-accent)] transition-[width] duration-300 ease-out"
                    style={{ width: `${lineProgressPct}%` }}
                  />
                </div>
              </div>

              {showTranscript && (
                <div className="animate-reveal space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <p className="text-[12px] text-slate-500">
                    Click any line to replay from that moment.
                  </p>
                  <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                    {practice.transcript.map((line, index) => {
                      const isCurrent = speech.currentLineIndex === index;
                      return (
                        <button
                          key={`${line.speaker}-${index}`}
                          type="button"
                          onClick={() => speech.play(index)}
                          className={cn(
                            'block w-full rounded-lg border px-3 py-2 text-left text-[13.5px] leading-relaxed transition-colors duration-150',
                            isCurrent
                              ? 'border-[var(--c-accent)] bg-white text-slate-900'
                              : 'border-transparent hover:border-slate-200 hover:bg-white/70 text-slate-700',
                          )}
                        >
                          <span className="mr-2 text-[11.5px] font-semibold tracking-[0.06em] text-slate-500 uppercase">
                            {line.speaker}:
                          </span>
                          <span>{line.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="animate-card-enter stagger-3 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <CardTitle>Questions ({practice.questions.length})</CardTitle>
                  <CardDescription>
                    Listen carefully and write short answers or pick A–C.
                  </CardDescription>
                </div>

                {results && (
                  <div className="animate-reveal flex items-center gap-2 tabular-nums">
                    <Badge variant={results.correct === results.total ? 'success' : 'indigo'}>
                      Score {results.correct}/{results.total}
                    </Badge>
                    <Badge variant="neutral">
                      Est. Band {results.band.toFixed(1)}
                    </Badge>
                  </div>
                )}
              </CardHeader>

              <CardContent className="space-y-5 pt-5">
                {practice.questions.map((q, index) => {
                  const userVal = answers[q.id] ?? '';
                  const correct = isChecked ? isQuestionCorrect(q, userVal) : null;
                  return (
                    <div
                      key={q.id}
                      className={cn(
                        'space-y-2.5 rounded-xl border p-4 transition-colors duration-200',
                        correct === true
                          ? 'border-emerald-200 bg-emerald-50/50'
                          : correct === false
                            ? 'border-rose-200 bg-rose-50/50'
                            : 'border-slate-200 bg-white',
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-medium leading-relaxed text-slate-900">
                          <span className="mr-1.5 text-slate-500 tabular-nums">
                            {index + 1}.
                          </span>
                          {q.question}
                        </p>
                        {correct === true && (
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                            aria-hidden="true"
                          />
                        )}
                        {correct === false && (
                          <XCircle
                            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
                            aria-hidden="true"
                          />
                        )}
                      </div>

                      {q.type === 'mcq' && q.options ? (
                        <div className="space-y-1.5">
                          {q.options.map((opt) => {
                            const letter = opt.trim().charAt(0).toUpperCase();
                            const selected = userVal.toUpperCase() === letter;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  setAnswers((prev) => ({ ...prev, [q.id]: letter }));
                                  setIsChecked(false);
                                }}
                                className={cn(
                                  'w-full rounded-lg border px-3 py-2 text-left text-[13.5px] transition-all duration-150',
                                  selected
                                    ? 'border-[var(--c-accent)] bg-slate-100 font-medium text-slate-900'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300',
                                )}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <input
                          type="text"
                          value={userVal}
                          onChange={(event) => {
                            setAnswers((prev) => ({
                              ...prev,
                              [q.id]: event.target.value,
                            }));
                            setIsChecked(false);
                          }}
                          placeholder="Type your answer..."
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-[var(--c-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--c-accent)]/15"
                        />
                      )}

                      {isChecked && (
                        <div className="animate-reveal space-y-0.5 pt-1 text-[12.5px] text-slate-700">
                          <p>
                            <span className="font-semibold">Answer:</span> {q.answer}
                          </p>
                          {q.explanation && (
                            <p className="text-slate-600">{q.explanation}</p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setIsChecked(true)}
                  >
                    Check answers
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setAnswers({});
                      setIsChecked(false);
                    }}
                  >
                    Reset answers
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-5">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>Scratchpad notes</CardTitle>
                  <span className="text-[13px] text-slate-500">Auto-saved</span>
                </div>
                <CardDescription>
                  Jot down numbers, spellings, and distractors while listening.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <PageStyleSwitch value={pageStyle} onChange={setPageStyle} />
                <textarea
                  aria-label="Listening scratchpad notes"
                  rows={12}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Write keywords, times, or names as you hear them..."
                  className={cn(
                    'w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3.5 text-[15px] leading-7 text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[var(--c-accent)]/15',
                    pageStyleClass(pageStyle),
                  )}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <div key="listening-file" className="animate-step-enter space-y-6">
          <Card>
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle>Local audio player</CardTitle>
              <CardDescription>
                Load any Cambridge or practice .mp3, .wav, or .m4a recording. Files stay strictly on your device.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-medium text-slate-800 transition-all duration-150 hover:border-slate-300 hover:bg-slate-100 active:scale-[0.985]">
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>{audioName ? 'Replace audio file' : 'Choose audio file'}</span>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>

                {audioName && (
                  <span className="inline-flex items-center gap-2 text-sm text-slate-600">
                    <Headphones className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    <span className="max-w-[260px] truncate font-medium text-slate-900">
                      {audioName}
                    </span>
                  </span>
                )}
              </div>

              {audioUrl ? (
                <div className="animate-reveal space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <audio
                    ref={audioRef}
                    src={audioUrl}
                    onLoadedMetadata={(event) => {
                      setFileDuration(event.currentTarget.duration || 0);
                      event.currentTarget.playbackRate = fileRate;
                    }}
                    onTimeUpdate={(event) =>
                      setFileCurrentTime(event.currentTarget.currentTime || 0)
                    }
                    onEnded={() => setFilePlaying(false)}
                    onPause={() => setFilePlaying(false)}
                    onPlay={() => setFilePlaying(true)}
                  />

                  <div className="space-y-2">
                    <input
                      type="range"
                      min={0}
                      max={fileDuration || 0}
                      step={0.1}
                      value={fileCurrentTime}
                      aria-label="Audio progress"
                      onChange={(event) => {
                        const nextTime = Number(event.target.value);
                        if (audioRef.current) {
                          audioRef.current.currentTime = nextTime;
                        }
                        setFileCurrentTime(nextTime);
                      }}
                      className="w-full accent-[var(--c-accent)]"
                    />
                    <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                      <span>{formatAudioTime(fileCurrentTime)}</span>
                      <span>{formatAudioTime(fileDuration)}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Button variant="secondary" size="sm" onClick={() => seekFile(-5)}>
                        −5s
                      </Button>
                      <Button variant="primary" size="sm" onClick={toggleFilePlay}>
                        {filePlaying ? (
                          <>
                            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" aria-hidden="true" />
                            Play
                          </>
                        )}
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => seekFile(5)}>
                        +5s
                      </Button>
                    </div>

                    <div
                      role="radiogroup"
                      aria-label="Audio playback speed"
                      className="inline-flex items-center gap-0.5 rounded-full bg-white p-0.5 border border-slate-200"
                    >
                      {FILE_RATES.map((r) => (
                        <button
                          key={r}
                          type="button"
                          role="radio"
                          aria-checked={fileRate === r}
                          onClick={() => setFileRate(r)}
                          className={cn(
                            'rounded-full px-2.5 py-1 text-xs font-medium tabular-nums transition-colors duration-150',
                            fileRate === r
                              ? 'bg-[var(--c-accent)] text-[var(--c-on-accent)]'
                              : 'text-slate-600 hover:text-slate-900',
                          )}
                        >
                          {r}×
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 px-6 py-10 text-center">
                  <Headphones
                    className="mx-auto h-6 w-6 text-slate-400"
                    aria-hidden="true"
                  />
                  <p className="mt-2.5 text-sm font-medium text-slate-800">
                    No audio loaded yet
                  </p>
                  <p className="mt-1 text-[13px] text-slate-500">
                    Upload a recording to use −5s / +5s replay, speed control, and the answer sheet below.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <CardTitle>Answer sheet</CardTitle>
                  <CardDescription>
                    Type your answers while listening. Saved automatically.
                  </CardDescription>
                </div>

                <div className="flex items-center gap-2">
                  <div className="inline-grid grid-cols-2 gap-0.5 rounded-full bg-slate-100 p-0.5">
                    {([10, 40] as const).map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSheetSize(size)}
                        className={cn(
                          'rounded-full px-3 py-1 text-xs font-medium tabular-nums transition-colors duration-150',
                          sheetSize === size
                            ? 'border border-slate-200/80 bg-white text-slate-900'
                            : 'text-slate-600 hover:text-slate-900',
                        )}
                      >
                        1–{size}
                      </button>
                    ))}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSheetAnswers({})}
                  >
                    Clear
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="pt-5">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {Array.from({ length: sheetSize }, (_, idx) => {
                    const num = String(idx + 1);
                    return (
                      <div key={num} className="flex items-center gap-2.5">
                        <span className="w-7 text-right text-[13px] font-medium text-slate-500 tabular-nums">
                          {num}.
                        </span>
                        <input
                          type="text"
                          value={sheetAnswers[num] ?? ''}
                          onChange={(event) =>
                            setSheetAnswers((prev) => ({
                              ...prev,
                              [num]: event.target.value,
                            }))
                          }
                          placeholder={`Answer ${num}`}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-[var(--c-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--c-accent)]/15"
                        />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-5">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>Scratchpad notes</CardTitle>
                  <span className="text-[13px] text-slate-500">Auto-saved</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <PageStyleSwitch value={pageStyle} onChange={setPageStyle} />
                <textarea
                  aria-label="Listening file scratchpad notes"
                  rows={12}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Write notes, tricky spellings, or timestamps..."
                  className={cn(
                    'w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3.5 text-[15px] leading-7 text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[var(--c-accent)]/15',
                    pageStyleClass(pageStyle),
                  )}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
