import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Loader2,
  Plus,
  Save,
  Shuffle,
  Sparkles,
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
import { PageStyleSwitch } from '../../components/ui/PageStyleSwitch';
import { TimerWidget } from '../../components/ui/TimerWidget';
import { pageStyleClass, usePageStyle } from '../../hooks/usePageStyle';
import {
  WRITING_PROMPT_CATEGORIES,
  getRandomWritingPrompt,
} from '../../data/writingPromptsBank';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { cn } from '../../lib/cn';
import { evaluateEssay, generateWritingPrompt } from '../../services/aiClient';
import type {
  Essay,
  EssayEvaluation,
  EssayTaskType,
  Task1VisualData,
  WritingPromptCategory,
} from '../../types';
import { EssayHistory } from './EssayHistory';
import { Task1Visual } from './Task1Visual';
import {
  TASK_CONFIG,
  buildReviewPrompt,
  copyToClipboard,
  countWords,
  createEssayId,
} from './writingUtils';

const TASK_TYPES: EssayTaskType[] = ['Task 1', 'Task 2'];

export function WritingPage() {
  const [essays, setEssays] = useLocalStorage<Essay[]>('ielts_essays', []);
  const { pageStyle, setPageStyle } = usePageStyle();
  const [taskType, setTaskType] = useState<EssayTaskType>('Task 1');
  const [prompt, setPrompt] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [activeEssayId, setActiveEssayId] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<EssayEvaluation | null>(null);
  const [visual, setVisual] = useState<Task1VisualData | null>(null);
  const [timerConfig, setTimerConfig] = useState<{
    seconds: number;
    version: number;
  }>({
    seconds: TASK_CONFIG['Task 1'].defaultSeconds,
    version: 0,
  });

  const [promptCategory, setPromptCategory] = useState<'All' | WritingPromptCategory>('All');
  const [lastBankPromptId, setLastBankPromptId] = useState<string | null>(null);
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  const [promptError, setPromptError] = useState<unknown>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalError, setEvalError] = useState<unknown>(null);

  const [justSaved, setJustSaved] = useState(false);
  const [justCopied, setJustCopied] = useState(false);
  const savedTimeoutRef = useRef<number | null>(null);
  const copiedTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (savedTimeoutRef.current !== null) {
        window.clearTimeout(savedTimeoutRef.current);
      }
      if (copiedTimeoutRef.current !== null) {
        window.clearTimeout(copiedTimeoutRef.current);
      }
    };
  }, []);

  const currentTask = TASK_CONFIG[taskType];
  const wordCount = useMemo(() => countWords(content), [content]);
  const hasContent = content.trim().length > 0;
  const hasAnyInput =
    hasContent ||
    prompt.trim().length > 0 ||
    activeEssayId !== null ||
    evaluation !== null;
  const targetReached = wordCount >= currentTask.minWords;
  const wordProgress = Math.min(100, (wordCount / currentTask.minWords) * 100);
  const isEditingSaved =
    activeEssayId !== null && essays.some((essay) => essay.id === activeEssayId);

  const resetTimerTo = (seconds: number) => {
    setTimerConfig((prev) => ({ seconds, version: prev.version + 1 }));
  };

  const handleTaskChange = (nextTask: EssayTaskType) => {
    if (nextTask === taskType) {
      return;
    }

    setTaskType(nextTask);
    setPromptError(null);
    if (nextTask === 'Task 2') {
      setVisual(null);
    }
    if (content.trim().length === 0) {
      resetTimerTo(TASK_CONFIG[nextTask].defaultSeconds);
    }
  };

  const handleRandomPrompt = () => {
    setPromptError(null);
    const categoryArg = promptCategory === 'All' ? undefined : promptCategory;
    const item = getRandomWritingPrompt(
      taskType,
      categoryArg,
      lastBankPromptId ?? undefined,
    );
    setLastBankPromptId(item.id);
    setPrompt(item.prompt);
    setVisual(item.visual ?? null);
  };

  const handleGeneratePromptAi = async () => {
    setPromptError(null);
    setIsGeneratingPrompt(true);
    try {
      const categoryArg = promptCategory === 'All' ? undefined : promptCategory;
      const result = await generateWritingPrompt(taskType, categoryArg);
      setPrompt(result.prompt);
      setVisual(result.visual ?? null);
    } catch (err) {
      setPromptError(err);
    } finally {
      setIsGeneratingPrompt(false);
    }
  };

  const handleEvaluateWithAi = async () => {
    if (!hasContent) {
      return;
    }

    setEvalError(null);
    setIsEvaluating(true);
    try {
      const result = await evaluateEssay(
        taskType,
        prompt,
        content,
        visual ?? undefined,
      );
      setEvaluation(result);

      if (activeEssayId && essays.some((item) => item.id === activeEssayId)) {
        setEssays((prev) =>
          prev.map((item) =>
            item.id === activeEssayId
              ? { ...item, evaluation: result }
              : item,
          ),
        );
      }
    } catch (err) {
      setEvalError(err);
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleSaveDraft = () => {
    if (!hasContent) {
      return;
    }

    const cleanedPrompt = prompt.trim();

    if (activeEssayId && essays.some((item) => item.id === activeEssayId)) {
      setEssays((prev) =>
        prev.map((item) =>
          item.id === activeEssayId
            ? {
                ...item,
                taskType,
                prompt: cleanedPrompt,
                content,
                wordCount,
                evaluation: evaluation ?? item.evaluation,
                visual: visual ?? item.visual,
              }
            : item,
        ),
      );
    } else {
      const newEssay: Essay = {
        id: createEssayId(),
        taskType,
        prompt: cleanedPrompt,
        content,
        wordCount,
        createdAt: new Date().toISOString(),
        ...(evaluation ? { evaluation } : {}),
        ...(visual ? { visual } : {}),
      };
      setEssays((prev) => [newEssay, ...prev]);
      setActiveEssayId(newEssay.id);
    }

    setJustSaved(true);
    if (savedTimeoutRef.current !== null) {
      window.clearTimeout(savedTimeoutRef.current);
    }
    savedTimeoutRef.current = window.setTimeout(() => {
      setJustSaved(false);
    }, 2000);
  };

  const handleNewDraft = () => {
    setActiveEssayId(null);
    setPrompt('');
    setContent('');
    setEvaluation(null);
    setVisual(null);
    setEvalError(null);
    setPromptError(null);
    setJustSaved(false);
    setJustCopied(false);
    resetTimerTo(TASK_CONFIG[taskType].defaultSeconds);
  };

  const handleCopyForReview = async () => {
    if (!hasContent) {
      return;
    }

    const reviewText = buildReviewPrompt(taskType, prompt, content);
    const copied = await copyToClipboard(reviewText);

    if (copied) {
      setJustCopied(true);
      if (copiedTimeoutRef.current !== null) {
        window.clearTimeout(copiedTimeoutRef.current);
      }
      copiedTimeoutRef.current = window.setTimeout(() => {
        setJustCopied(false);
      }, 2000);
    }
  };

  const handleSelectEssay = (essay: Essay) => {
    setActiveEssayId(essay.id);
    setTaskType(essay.taskType);
    setPrompt(essay.prompt);
    setContent(essay.content);
    setEvaluation(essay.evaluation ?? null);
    setVisual(essay.visual ?? null);
    setEvalError(null);
    setPromptError(null);
    setJustSaved(false);
    setJustCopied(false);
    resetTimerTo(TASK_CONFIG[essay.taskType].defaultSeconds);
  };

  const handleDeleteEssay = (id: string) => {
    setEssays((prev) => prev.filter((item) => item.id !== id));
    if (activeEssayId === id) {
      setActiveEssayId(null);
      setPrompt('');
      setContent('');
      setEvaluation(null);
      setVisual(null);
      setEvalError(null);
      setJustSaved(false);
      setJustCopied(false);
      resetTimerTo(TASK_CONFIG[taskType].defaultSeconds);
    }
  };

  const remainingWords = Math.max(0, currentTask.minWords - wordCount);

  let wordStatusText = `Target: ${currentTask.minWords} words`;
  let wordStatusColor = 'text-slate-600';
  let progressBarColor = 'bg-slate-300';

  if (targetReached) {
    wordStatusText = 'Minimum reached';
    wordStatusColor = 'text-emerald-700';
    progressBarColor = 'bg-emerald-500';
  } else if (wordCount > 0) {
    wordStatusText = `${remainingWords} ${remainingWords === 1 ? 'word' : 'words'} remaining`;
    wordStatusColor = 'text-amber-700';
    progressBarColor = 'bg-amber-500';
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-2">
          <h1 className="font-serif text-[34px] font-normal tracking-[-0.02em] text-slate-900 sm:text-[40px]">
            Writing
          </h1>
          <p className="max-w-[65ch] text-[15px] leading-relaxed text-slate-600">
            Draft Task 1 reports and Task 2 essays with timed focus, prompt bank, and AI band feedback.
          </p>
        </div>

        {hasAnyInput && (
          <Button
            variant="secondary"
            size="sm"
            onClick={handleNewDraft}
            className="shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New draft
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Card>
            <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div
                role="radiogroup"
                aria-label="Writing task type"
                className="inline-grid grid-cols-2 gap-0.5 rounded-full bg-slate-100 p-0.5"
              >
                {TASK_TYPES.map((type) => {
                  const config = TASK_CONFIG[type];
                  const isSelected = taskType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleTaskChange(type)}
                      className={cn(
                        'rounded-full px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ease-out',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
                        isSelected
                          ? 'bg-white text-slate-900 border border-slate-200/80'
                          : 'text-slate-600 hover:text-slate-900',
                      )}
                    >
                      {config.label}
                      <span className="ml-1.5 hidden text-slate-500 sm:inline">
                        ({config.durationLabel}, {config.minWords}+)
                      </span>
                    </button>
                  );
                })}
              </div>

              {justSaved ? (
                <Badge variant="success">Saved</Badge>
              ) : isEditingSaved ? (
                <Badge variant="indigo">Editing saved draft</Badge>
              ) : null}
            </CardHeader>

            <CardContent className="space-y-5 pt-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="writing-prompt"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Prompt
                  </label>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={promptCategory}
                      onChange={(event) =>
                        setPromptCategory(
                          event.target.value as 'All' | WritingPromptCategory,
                        )
                      }
                      aria-label="Prompt category"
                      className="h-8 rounded-xl border border-slate-200 bg-white px-2.5 text-[13px] text-slate-700 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    >
                      <option value="All">All topics</option>
                      {WRITING_PROMPT_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleRandomPrompt}
                    >
                      <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                      Random from bank
                    </Button>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleGeneratePromptAi}
                      disabled={isGeneratingPrompt}
                    >
                      {isGeneratingPrompt ? (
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
                      Generate (AI)
                    </Button>
                  </div>
                </div>

                {promptError !== null && <AiErrorAlert error={promptError} />}

                <textarea
                  id="writing-prompt"
                  rows={4}
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  placeholder={currentTask.promptPlaceholder}
                  className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />

                {taskType === 'Task 1' && visual && (
                  <Task1Visual visual={visual} />
                )}

                {taskType === 'Task 1' && !visual && !prompt.trim() && (
                  <p className="text-[13px] text-slate-500">
                    Click Random from bank or Generate (AI) to load a Task 1 prompt with its chart, table, or map.
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="writing-content"
                    className="text-[13px] font-medium text-slate-600"
                  >
                    Response
                  </label>
                  <PageStyleSwitch value={pageStyle} onChange={setPageStyle} />
                </div>
                <textarea
                  id="writing-content"
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  placeholder="Start writing your response here..."
                  className={cn(
                    'min-h-[340px] w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-[15px] leading-7 text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20',
                    pageStyleClass(pageStyle),
                  )}
                />
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className={cn('font-sans font-semibold tabular-nums', wordStatusColor)}>
                    {wordCount} / {currentTask.minWords} words
                  </span>
                  <span
                    className={cn(
                      'text-[13px] font-medium tabular-nums',
                      wordStatusColor,
                    )}
                  >
                    {wordStatusText}
                  </span>
                </div>

                <div
                  className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={currentTask.minWords}
                  aria-valuenow={Math.min(wordCount, currentTask.minWords)}
                  aria-label="Essay word count progress"
                >
                  <div
                    className={cn(
                      'h-full rounded-full transition-[width,background-color] duration-200 ease-out',
                      progressBarColor,
                    )}
                    style={{ width: `${wordProgress}%` }}
                  />
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex-wrap justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  variant="primary"
                  onClick={handleSaveDraft}
                  disabled={!hasContent}
                >
                  {justSaved ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Saved
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" aria-hidden="true" />
                      {isEditingSaved ? 'Update draft' : 'Save draft'}
                    </>
                  )}
                </Button>

                <Button
                  variant="secondary"
                  onClick={handleEvaluateWithAi}
                  disabled={!hasContent || isEvaluating}
                >
                  {isEvaluating ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      Evaluating...
                    </>
                  ) : (
                    <>
                      <Sparkles
                        className="h-4 w-4 text-indigo-600"
                        aria-hidden="true"
                      />
                      Evaluate with AI
                    </>
                  )}
                </Button>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopyForReview}
                disabled={!hasContent}
              >
                {justCopied ? (
                  <>
                    <Check
                      className="h-4 w-4 text-emerald-600"
                      aria-hidden="true"
                    />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy for review
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>

          {(evalError || evaluation) && (
            <Card>
              <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <CardTitle>AI evaluation</CardTitle>
                  {evaluation && (
                    <CardDescription>
                      Feedback saved with this draft when you save or update it.
                    </CardDescription>
                  )}
                </div>

                {evaluation && (
                  evaluation.isRawFallback ? (
                    <Badge variant="warning">Raw text response</Badge>
                  ) : (
                    <Badge variant="indigo" className="text-sm font-semibold tabular-nums">
                      Estimated Band {evaluation.overallBand.toFixed(1)}
                    </Badge>
                  )
                )}
              </CardHeader>

              <CardContent className="space-y-6 pt-5">
                {evalError !== null && <AiErrorAlert error={evalError} />}

                {evaluation && evaluation.isRawFallback ? (
                  <div className="space-y-2">
                    <p className="text-[13px] text-slate-600">
                      The AI returned plain text instead of structured JSON. Here is the raw response:
                    </p>
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed whitespace-pre-wrap text-slate-800">
                      {evaluation.rawText || evaluation.summary}
                    </div>
                  </div>
                ) : evaluation ? (
                  <>
                    <p className="text-sm leading-relaxed text-slate-700">
                      {evaluation.summary}
                    </p>

                    <div className="grid grid-cols-1 divide-y divide-slate-100 rounded-xl border border-slate-200/80 sm:grid-cols-2 sm:divide-y-0">
                      {evaluation.criteria.map((item, idx) => (
                        <div
                          key={item.criterion}
                          className={cn(
                            'space-y-2 p-4',
                            idx >= 2 && 'sm:border-t sm:border-slate-100',
                            idx % 2 === 1 && 'sm:border-l sm:border-slate-100',
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-900">
                              {item.criterion}
                            </span>
                            <Badge variant="neutral" className="tabular-nums">
                              {item.band.toFixed(1)}
                            </Badge>
                          </div>
                          <p className="text-[13px] leading-relaxed text-slate-600">
                            {item.feedback}
                          </p>
                        </div>
                      ))}
                    </div>

                    {evaluation.improvements.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-slate-900">
                          Suggested sentence improvements
                        </h3>

                        <ul className="divide-y divide-slate-100 border-t border-slate-100">
                          {evaluation.improvements.map((item, idx) => (
                            <li key={idx} className="space-y-1.5 py-3.5">
                              <p className="text-[13px] text-slate-500 line-through">
                                {item.original}
                              </p>
                              <p className="text-sm font-medium text-emerald-800">
                                {item.improved}
                              </p>
                              {item.reason && (
                                <p className="text-[13px] text-slate-600">
                                  {item.reason}
                                </p>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                ) : null}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6 lg:col-span-4">
          <TimerWidget
            key={timerConfig.version}
            initialSeconds={timerConfig.seconds}
            title="Writing timer"
            presets={[]}
            warningThresholdSeconds={300}
          />

          <EssayHistory
            essays={essays}
            activeEssayId={activeEssayId}
            onSelect={handleSelectEssay}
            onDelete={handleDeleteEssay}
          />
        </div>
      </div>
    </div>
  );
}
