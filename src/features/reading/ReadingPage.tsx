import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Eraser,
  Eye,
  EyeOff,
  Highlighter,
  Loader2,
  PenLine,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { AiErrorAlert } from '../../components/ui/AiErrorAlert';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../../components/ui/Card';
import { PageStyleSwitch } from '../../components/ui/PageStyleSwitch';
import { TimerWidget, type TimerPreset } from '../../components/ui/TimerWidget';
import { pageStyleClass, usePageStyle } from '../../hooks/usePageStyle';
import { getRandomReadingPassage } from '../../data/readingPassagesBank';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { cn } from '../../lib/cn';
import { generateReadingQuestions } from '../../services/aiClient';
import type { ReadingQuestion } from '../../types';

const READING_TIMER_PRESETS: TimerPreset[] = [
  { label: '20 min', seconds: 1200 },
  { label: '60 min', seconds: 3600 },
];

const TFNG_OPTIONS = ['True', 'False', 'Not Given'] as const;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderPassageHtml(rawText: string): string {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return '';
  }

  return trimmed
    .split(/\n\s*\n/)
    .map((paragraph) => {
      const escaped = escapeHtml(paragraph.trim()).replace(/\n/g, '<br />');
      return `<p class="mb-4 last:mb-0">${escaped}</p>`;
    })
    .join('');
}

interface TextSlice {
  node: Text;
  start: number;
  end: number;
}

export function ReadingPage() {
  const [passage, setPassage] = useLocalStorage<string>(
    'ielts_reading_passage',
    '',
  );
  const [passageTitle, setPassageTitle] = useLocalStorage<string>(
    'ielts_reading_title',
    '',
  );
  const [questions, setQuestions] = useLocalStorage<ReadingQuestion[]>(
    'ielts_reading_questions',
    [],
  );
  const [notes, setNotes] = useLocalStorage<string>('ielts_reading_notes', '');
  const { pageStyle, setPageStyle } = usePageStyle();

  const [mode, setMode] = useState<'edit' | 'read'>(() =>
    passage.trim() ? 'read' : 'edit',
  );
  const [rightTab, setRightTab] = useState<'questions' | 'notes'>(() =>
    questions.length > 0 ? 'questions' : 'notes',
  );
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [lastBankPassageId, setLastBankPassageId] = useState<string | null>(
    null,
  );
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [questionsError, setQuestionsError] = useState<unknown>(null);
  const [questionsRawText, setQuestionsRawText] = useState<string | null>(null);

  const [highlightCount, setHighlightCount] = useState(0);
  const [selectionHint, setSelectionHint] = useState<string | null>(null);

  const passageRef = useRef<HTMLDivElement | null>(null);
  const hintTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (hintTimeoutRef.current !== null) {
        window.clearTimeout(hintTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (mode === 'read' && passageRef.current) {
      passageRef.current.innerHTML = renderPassageHtml(passage);
      setHighlightCount(0);
      setSelectionHint(null);
    }
  }, [mode, passage]);

  const showHint = (message: string) => {
    setSelectionHint(message);
    if (hintTimeoutRef.current !== null) {
      window.clearTimeout(hintTimeoutRef.current);
    }
    hintTimeoutRef.current = window.setTimeout(() => {
      setSelectionHint(null);
    }, 2400);
  };

  const handleHighlightSelection = () => {
    const container = passageRef.current;
    const selection = window.getSelection();

    if (
      !container ||
      !selection ||
      selection.isCollapsed ||
      selection.rangeCount === 0
    ) {
      showHint('Select text in the passage first.');
      return;
    }

    const range = selection.getRangeAt(0);
    if (!container.contains(range.commonAncestorContainer)) {
      showHint('Select text inside the passage.');
      return;
    }

    const slices: TextSlice[] = [];
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);

    let currentNode = walker.nextNode();
    while (currentNode) {
      const textNode = currentNode as Text;
      const parentMark = textNode.parentElement?.closest('mark');

      if (!parentMark && range.intersectsNode(textNode)) {
        const start =
          textNode === range.startContainer ? range.startOffset : 0;
        const end =
          textNode === range.endContainer
            ? range.endOffset
            : textNode.data.length;

        if (end > start && textNode.data.slice(start, end).trim().length > 0) {
          slices.push({ node: textNode, start, end });
        }
      }

      currentNode = walker.nextNode();
    }

    if (slices.length === 0) {
      showHint('Select unhighlighted text in the passage.');
      return;
    }

    slices.forEach(({ node, start, end }) => {
      const fullText = node.data;
      const before = fullText.slice(0, start);
      const selected = fullText.slice(start, end);
      const after = fullText.slice(end);

      const fragment = document.createDocumentFragment();
      if (before) {
        fragment.appendChild(document.createTextNode(before));
      }

      const mark = document.createElement('mark');
      mark.className = 'bg-yellow-200 rounded px-0.5';
      mark.textContent = selected;
      fragment.appendChild(mark);

      if (after) {
        fragment.appendChild(document.createTextNode(after));
      }

      node.parentNode?.replaceChild(fragment, node);
    });

    selection.removeAllRanges();
    setSelectionHint(null);
    setHighlightCount(container.querySelectorAll('mark').length);
  };

  const handleClearHighlights = () => {
    if (!passageRef.current) {
      return;
    }
    passageRef.current.innerHTML = renderPassageHtml(passage);
    setHighlightCount(0);
    setSelectionHint(null);
  };

  const handleLoadBankPassage = () => {
    const selected = getRandomReadingPassage(lastBankPassageId ?? undefined);
    setLastBankPassageId(selected.id);
    setPassage(selected.content);
    setPassageTitle(selected.title);
    setQuestions(selected.questions);
    setUserAnswers({});
    setShowAnswerKey(false);
    setQuestionsError(null);
    setQuestionsRawText(null);
    setMode('read');
    setRightTab('questions');
  };

  const handleGenerateQuestions = async () => {
    if (!passage.trim()) {
      return;
    }
    setQuestionsError(null);
    setQuestionsRawText(null);
    setIsGeneratingQuestions(true);
    setRightTab('questions');
    try {
      const result = await generateReadingQuestions(passage);
      setQuestions(result.questions);
      setQuestionsRawText(result.rawText ?? null);
      setUserAnswers({});
      setShowAnswerKey(false);
    } catch (err) {
      setQuestionsError(err);
    } finally {
      setIsGeneratingQuestions(false);
    }
  };

  const hasPassage = passage.trim().length > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-2">
          <h1 className="font-serif text-[34px] font-normal tracking-[-0.02em] text-slate-900 sm:text-[40px]">
            Reading
          </h1>
          <p className="max-w-[65ch] text-[15px] leading-relaxed text-slate-600">
            Read academic passages side-by-side with exam questions, highlights, and notes.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleLoadBankPassage}>
            <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
            Random from bank
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleGenerateQuestions}
            disabled={!hasPassage || isGeneratingQuestions}
          >
            {isGeneratingQuestions ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles
                className="h-3.5 w-3.5 text-indigo-600"
                aria-hidden="true"
              />
            )}
            Generate questions (AI)
          </Button>
        </div>
      </div>

      <TimerWidget
        layout="bar"
        title="Reading timer"
        initialSeconds={1200}
        presets={READING_TIMER_PRESETS}
        warningThresholdSeconds={300}
      />

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
        <Card className="flex flex-col">
          <CardHeader className="space-y-3 border-b border-slate-100 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <CardTitle className="truncate">
                  {passageTitle || 'Reading passage'}
                </CardTitle>
              </div>

              <div
                role="radiogroup"
                aria-label="Passage view mode"
                className="inline-grid shrink-0 grid-cols-2 gap-0.5 rounded-full bg-slate-100 p-0.5"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={mode === 'edit'}
                  onClick={() => setMode('edit')}
                  className={cn(
                    'inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ease-out',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
                    mode === 'edit'
                      ? 'bg-white text-slate-900 border border-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900',
                  )}
                >
                  <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={mode === 'read'}
                  onClick={() => setMode('read')}
                  className={cn(
                    'inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ease-out',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
                    mode === 'read'
                      ? 'bg-white text-slate-900 border border-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900',
                  )}
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Read
                </button>
              </div>
            </div>

            {mode === 'read' && hasPassage && (
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <Button
                  variant="secondary"
                  size="sm"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={handleHighlightSelection}
                >
                  <Highlighter
                    className="h-3.5 w-3.5 text-amber-600"
                    aria-hidden="true"
                  />
                  Highlight yellow
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearHighlights}
                  disabled={highlightCount === 0}
                >
                  <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear highlights
                </Button>

                {selectionHint ? (
                  <span className="text-[13px] font-medium text-amber-700">
                    {selectionHint}
                  </span>
                ) : highlightCount > 0 ? (
                  <span className="text-[13px] text-slate-500 tabular-nums">
                    {highlightCount} highlighted
                  </span>
                ) : null}
              </div>
            )}
          </CardHeader>

          <CardContent className="flex flex-1 flex-col pt-5">
            {mode === 'edit' ? (
              <div className="flex flex-1 flex-col gap-3">
                <textarea
                  aria-label="Reading passage text"
                  value={passage}
                  onChange={(event) => {
                    setPassage(event.target.value);
                    if (passageTitle) {
                      setPassageTitle('');
                    }
                  }}
                  placeholder="Paste your IELTS Reading passage here, or click Random from bank above..."
                  className="min-h-[460px] w-full flex-1 resize-y rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />

                {!hasPassage && (
                  <div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleLoadBankPassage}
                    >
                      Load sample passage
                    </Button>
                  </div>
                )}
              </div>
            ) : hasPassage ? (
              <div
                ref={passageRef}
                className="max-h-[560px] flex-1 overflow-y-auto pr-2 text-[15.5px] leading-[1.85] text-slate-800 select-text"
              />
            ) : (
              <div className="flex min-h-[260px] flex-1 flex-col items-start justify-center gap-4 py-8">
                <p className="max-w-[42ch] text-sm leading-relaxed text-slate-600">
                  No passage loaded yet. Paste your own text in Edit mode or load a ready-made academic passage with questions from the bank.
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleLoadBankPassage}
                  >
                    Load passage from bank
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setMode('edit')}
                  >
                    Paste passage
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader className="space-y-3 border-b border-slate-100 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Reading workspace panel"
                className="inline-grid grid-cols-2 gap-0.5 rounded-full bg-slate-100 p-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === 'questions'}
                  onClick={() => setRightTab('questions')}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-[13px] font-medium whitespace-nowrap tabular-nums transition-colors duration-150 ease-out',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
                    rightTab === 'questions'
                      ? 'bg-white text-slate-900 border border-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900',
                  )}
                >
                  Questions ({questions.length})
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === 'notes'}
                  onClick={() => setRightTab('notes')}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ease-out',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
                    rightTab === 'notes'
                      ? 'bg-white text-slate-900 border border-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900',
                  )}
                >
                  Notes
                </button>
              </div>

              {rightTab === 'questions' && questions.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAnswerKey((prev) => !prev)}
                >
                  {showAnswerKey ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      Hide answer key
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      Show answer key
                    </>
                  )}
                </Button>
              )}

              {rightTab === 'notes' && (
                <div className="flex items-center gap-2">
                  <PageStyleSwitch value={pageStyle} onChange={setPageStyle} />
                  <span className="hidden text-[13px] text-slate-500 whitespace-nowrap xl:inline">
                    Saved automatically
                  </span>
                  {notes.trim().length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setNotes('')}
                    >
                      Clear
                    </Button>
                  )}
                </div>
              )}
            </div>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col pt-5">
            {rightTab === 'notes' ? (
              <textarea
                aria-label="Notes and answers"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Track paragraph summaries, question keywords, and your own answers..."
                className={cn(
                  'min-h-[460px] w-full flex-1 resize-y rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-[15px] leading-7 text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 lg:min-h-[560px]',
                  pageStyleClass(pageStyle),
                )}
              />
            ) : (
              <div className="flex-1 space-y-4">
                {questionsError !== null && (
                  <AiErrorAlert error={questionsError} />
                )}

                {questionsRawText && (
                  <div className="space-y-2">
                    <Badge variant="warning">Raw text response</Badge>
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm leading-relaxed whitespace-pre-wrap text-slate-800">
                      {questionsRawText}
                    </div>
                  </div>
                )}

                {questions.length === 0 && !questionsRawText ? (
                  <div className="flex min-h-[260px] flex-col items-start justify-center gap-3 py-8">
                    <p className="max-w-[42ch] text-sm leading-relaxed text-slate-600">
                      No questions for this passage yet. Click Random from bank for a complete passage with questions, or generate questions with AI from your current text.
                    </p>
                  </div>
                ) : (
                  <ol className="max-h-[560px] divide-y divide-slate-100 overflow-y-auto pr-1">
                    {questions.map((item, idx) => {
                      const userAnswer = userAnswers[item.id] ?? '';
                      const isChoiceQuestion =
                        item.type === 'tfng' || item.type === 'mcq';
                      const isCorrectChoice =
                        isChoiceQuestion &&
                        userAnswer.length > 0 &&
                        userAnswer.toUpperCase() === item.answer.toUpperCase();
                      const isWrongChoice =
                        isChoiceQuestion &&
                        userAnswer.length > 0 &&
                        !isCorrectChoice;

                      return (
                        <li
                          key={item.id}
                          className="space-y-3 py-4 first:pt-0 last:pb-0"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-sm font-medium leading-relaxed text-slate-900">
                              <span className="mr-1.5 font-semibold text-indigo-600 tabular-nums">
                                {idx + 1}.
                              </span>
                              {item.question}
                            </p>
                            <Badge variant="neutral" className="shrink-0">
                              {item.type === 'tfng'
                                ? 'T/F/NG'
                                : item.type === 'mcq'
                                  ? 'A/B/C/D'
                                  : 'Short'}
                            </Badge>
                          </div>

                          {item.type === 'tfng' ? (
                            <div
                              role="radiogroup"
                              aria-label={`Answer for question ${idx + 1}`}
                              className="inline-grid grid-cols-3 gap-0.5 rounded-full bg-slate-100 p-0.5"
                            >
                              {TFNG_OPTIONS.map((option) => {
                                const selected = userAnswer === option;
                                return (
                                  <button
                                    key={option}
                                    type="button"
                                    role="radio"
                                    aria-checked={selected}
                                    onClick={() =>
                                      setUserAnswers((prev) => ({
                                        ...prev,
                                        [item.id]: option,
                                      }))
                                    }
                                    className={cn(
                                      'rounded-full px-3 py-1 text-[13px] font-medium whitespace-nowrap transition-colors duration-150',
                                      selected
                                        ? 'bg-white text-slate-900 border border-slate-200/80'
                                        : 'text-slate-600 hover:text-slate-900',
                                    )}
                                  >
                                    {option}
                                  </button>
                                );
                              })}
                            </div>
                          ) : item.type === 'mcq' && item.options ? (
                            <div
                              role="radiogroup"
                              aria-label={`Options for question ${idx + 1}`}
                              className="space-y-1.5"
                            >
                              {item.options.map((optText, optIdx) => {
                                const letter = String.fromCharCode(65 + optIdx);
                                const selected = userAnswer === letter;
                                return (
                                  <button
                                    key={letter}
                                    type="button"
                                    role="radio"
                                    aria-checked={selected}
                                    onClick={() =>
                                      setUserAnswers((prev) => ({
                                        ...prev,
                                        [item.id]: letter,
                                      }))
                                    }
                                    className={cn(
                                      'flex w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-[13px] leading-snug transition-colors duration-150',
                                      selected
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
                          ) : (
                            <input
                              type="text"
                              value={userAnswer}
                              onChange={(event) =>
                                setUserAnswers((prev) => ({
                                  ...prev,
                                  [item.id]: event.target.value,
                                }))
                              }
                              placeholder="Type your answer..."
                              aria-label={`Answer for question ${idx + 1}`}
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            />
                          )}

                          {showAnswerKey && (
                            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-[13px] leading-relaxed">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-slate-800">
                                  Answer: {item.answer}
                                </span>
                                {isCorrectChoice && (
                                  <span className="font-medium text-emerald-700">
                                    Correct
                                  </span>
                                )}
                                {isWrongChoice && (
                                  <span className="font-medium text-rose-700">
                                    Check passage
                                  </span>
                                )}
                              </div>
                              {item.explanation && (
                                <p className="mt-1 text-slate-600">
                                  {item.explanation}
                                </p>
                              )}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
