import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import {
  Check,
  Layers,
  List,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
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
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { cn } from '../../lib/cn';
import { generateVocabAndCollocations } from '../../services/aiClient';
import type {
  GeneratedVocabItem,
  VocabItem,
  VocabStatus,
  VocabTag,
} from '../../types';
import { FlashcardMode } from './FlashcardMode';
import {
  VOCAB_STATUS_META,
  VOCAB_STATUS_OPTIONS,
  VOCAB_TAGS,
  createVocabId,
} from './vocabUtils';

type ViewMode = 'list' | 'flashcards';
type StatusFilter = 'all' | VocabStatus;
type TagFilter = 'All' | VocabTag;

const STATUS_FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'review', label: 'Review' },
  { value: 'learned', label: 'Learned' },
];

function parseCollocations(raw: string): string[] {
  return raw
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export function VocabPage() {
  const [items, setItems] = useLocalStorage<VocabItem[]>('ielts_vocab', []);
  const [mode, setMode] = useState<ViewMode>('list');

  const [term, setTerm] = useState('');
  const [definition, setDefinition] = useState('');
  const [collocationsText, setCollocationsText] = useState('');
  const [example, setExample] = useState('');
  const [tag, setTag] = useState<VocabTag>('Environment');
  const [justAdded, setJustAdded] = useState(false);
  const addedTimeoutRef = useRef<number | null>(null);

  const [genInput, setGenInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<unknown>(null);
  const [generatedItems, setGeneratedItems] = useState<GeneratedVocabItem[]>([]);
  const [genRawText, setGenRawText] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [tagFilter, setTagFilter] = useState<TagFilter>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (addedTimeoutRef.current !== null) {
        window.clearTimeout(addedTimeoutRef.current);
      }
    };
  }, []);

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

  const canSubmit = term.trim().length > 0 && definition.trim().length > 0;
  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    tagFilter !== 'All' ||
    statusFilter !== 'all';

  const existingTerms = useMemo(
    () => new Set(items.map((item) => item.term.trim().toLowerCase())),
    [items],
  );

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (tagFilter !== 'All' && item.tag !== tagFilter) {
        return false;
      }
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }
      if (query) {
        const matchesCollocation = item.collocations?.some((c) =>
          c.toLowerCase().includes(query),
        );
        return (
          item.term.toLowerCase().includes(query) ||
          item.definition.toLowerCase().includes(query) ||
          Boolean(matchesCollocation)
        );
      }
      return true;
    });
  }, [items, searchQuery, tagFilter, statusFilter]);

  const handleAddItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }

    const collocations = parseCollocations(collocationsText);
    const newItem: VocabItem = {
      id: createVocabId(),
      term: term.trim(),
      definition: definition.trim(),
      example: example.trim(),
      ...(collocations.length > 0 ? { collocations } : {}),
      tag,
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    setItems((prev) => [newItem, ...prev]);
    setTerm('');
    setDefinition('');
    setCollocationsText('');
    setExample('');
    setJustAdded(true);

    if (addedTimeoutRef.current !== null) {
      window.clearTimeout(addedTimeoutRef.current);
    }
    addedTimeoutRef.current = window.setTimeout(() => {
      setJustAdded(false);
    }, 1800);
  };

  const handleGenerateVocab = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = genInput.trim();
    if (!query || isGenerating) {
      return;
    }

    setGenError(null);
    setGenRawText(null);
    setIsGenerating(true);
    try {
      const results = await generateVocabAndCollocations(query);
      setGeneratedItems(results.items);
      setGenRawText(results.rawText ?? null);
    } catch (err) {
      setGenError(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddGenerated = (generated: GeneratedVocabItem) => {
    if (existingTerms.has(generated.term.trim().toLowerCase())) {
      return;
    }

    const newItem: VocabItem = {
      id: createVocabId(),
      term: generated.term,
      definition: generated.definition,
      example: generated.example,
      ...(generated.collocations.length > 0
        ? { collocations: generated.collocations }
        : {}),
      tag: generated.tag,
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    setItems((prev) => [newItem, ...prev]);
  };

  const handleUpdateStatus = (id: string, status: VocabStatus) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item)),
    );
  };

  const handleDeleteClick = (id: string) => {
    if (pendingDeleteId === id) {
      setPendingDeleteId(null);
      setItems((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    setPendingDeleteId(id);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setTagFilter('All');
    setStatusFilter('all');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-serif text-[34px] font-normal tracking-[-0.02em] text-slate-900 sm:text-[40px]">
            Vocabulary
          </h1>
          <p className="max-w-[65ch] text-[15px] leading-relaxed text-slate-600">
            Save high-band phrases, collocations, definitions, and recurring grammar mistakes.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Vocabulary view mode"
          className="inline-grid grid-cols-2 gap-0.5 rounded-full bg-slate-100 p-0.5"
        >
          <button
            type="button"
            role="radio"
            aria-checked={mode === 'list'}
            onClick={() => setMode('list')}
            className={cn(
              'inline-flex items-center justify-center gap-2 rounded-md px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-150 ease-out',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
              mode === 'list'
                ? 'bg-white text-slate-900 border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900',
            )}
          >
            <List className="h-4 w-4" aria-hidden="true" />
            Word list
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={mode === 'flashcards'}
            onClick={() => setMode('flashcards')}
            className={cn(
              'inline-flex items-center justify-center gap-2 rounded-md px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-150 ease-out',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
              mode === 'flashcards'
                ? 'bg-white text-slate-900 border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900',
            )}
          >
            <Layers className="h-4 w-4" aria-hidden="true" />
            Flashcards
          </button>
        </div>
      </div>

      {mode === 'flashcards' ? (
        <FlashcardMode
          items={items}
          onUpdateStatus={handleUpdateStatus}
          onSwitchToList={() => setMode('list')}
        />
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Quick word &amp; collocation generator</CardTitle>
                  <CardDescription>
                    Enter an IELTS topic or word to generate Band 7+ vocabulary with natural collocations.
                  </CardDescription>
                </div>
                {(generatedItems.length > 0 || genRawText) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setGeneratedItems([]);
                      setGenRawText(null);
                    }}
                  >
                    Clear results
                  </Button>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <form
                onSubmit={handleGenerateVocab}
                className="flex flex-col gap-2.5 sm:flex-row"
              >
                <input
                  type="text"
                  value={genInput}
                  onChange={(event) => setGenInput(event.target.value)}
                  placeholder="Enter a topic or word (e.g. urban transport, mitigate, education)..."
                  aria-label="Topic or word for AI vocabulary generator"
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={!genInput.trim() || isGenerating}
                  className="shrink-0"
                >
                  {isGenerating ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      Generate
                    </>
                  )}
                </Button>
              </form>

              {genError !== null && <AiErrorAlert error={genError} />}

              {genRawText && (
                <div className="space-y-2 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium text-slate-700">
                      AI response
                    </span>
                    <Badge variant="warning">Raw text</Badge>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm leading-relaxed whitespace-pre-wrap text-slate-800">
                    {genRawText}
                  </div>
                </div>
              )}

              {generatedItems.length > 0 && (
                <ul className="divide-y divide-slate-100 border-t border-slate-100">
                  {generatedItems.map((entry, idx) => {
                    const isAlreadyAdded = existingTerms.has(
                      entry.term.trim().toLowerCase(),
                    );
                    return (
                      <li
                        key={`${entry.term}-${idx}`}
                        className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                      >
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-[15px] font-semibold text-slate-900">
                              {entry.term}
                            </p>
                            <Badge variant="neutral">{entry.tag}</Badge>
                          </div>

                          <p className="text-sm leading-relaxed text-slate-700">
                            {entry.definition}
                          </p>

                          {entry.collocations.length > 0 && (
                            <p className="text-[13px] leading-relaxed text-slate-600">
                              <span className="font-semibold text-slate-700">
                                Collocations:{' '}
                              </span>
                              {entry.collocations.join(' · ')}
                            </p>
                          )}

                          {entry.example && (
                            <p className="border-l-2 border-indigo-200 pl-3 text-[13px] leading-relaxed text-slate-600">
                              {entry.example}
                            </p>
                          )}
                        </div>

                        <div className="shrink-0">
                          <Button
                            variant={isAlreadyAdded ? 'secondary' : 'primary'}
                            size="sm"
                            disabled={isAlreadyAdded}
                            onClick={() => handleAddGenerated(entry)}
                          >
                            {isAlreadyAdded ? (
                              <>
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                Added
                              </>
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                Add to vocabulary
                              </>
                            )}
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-4">
              <CardHeader>
                <CardTitle>Add entry</CardTitle>
                <CardDescription>
                  New entries start in the New status for review.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <form onSubmit={handleAddItem} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="vocab-term"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Term or mistake
                    </label>
                    <input
                      id="vocab-term"
                      type="text"
                      required
                      value={term}
                      onChange={(event) => setTerm(event.target.value)}
                      placeholder="e.g. mitigate, or 'depend of'"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="vocab-definition"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Meaning or correction
                    </label>
                    <textarea
                      id="vocab-definition"
                      required
                      rows={2}
                      value={definition}
                      onChange={(event) => setDefinition(event.target.value)}
                      placeholder="Definition, translation, or correct phrasing..."
                      className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="vocab-collocations"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Collocations{' '}
                      <span className="font-normal text-slate-500">(optional)</span>
                    </label>
                    <input
                      id="vocab-collocations"
                      type="text"
                      value={collocationsText}
                      onChange={(event) => setCollocationsText(event.target.value)}
                      placeholder="e.g. mitigate risks, impact"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="vocab-example"
                      className="block text-sm font-medium text-slate-700"
                    >
                      IELTS example{' '}
                      <span className="font-normal text-slate-500">(optional)</span>
                    </label>
                    <textarea
                      id="vocab-example"
                      rows={2}
                      value={example}
                      onChange={(event) => setExample(event.target.value)}
                      placeholder="Use the phrase in a Band 7+ sentence..."
                      className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="vocab-tag"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Topic
                    </label>
                    <select
                      id="vocab-tag"
                      value={tag}
                      onChange={(event) => setTag(event.target.value as VocabTag)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    >
                      {VOCAB_TAGS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    disabled={!canSubmit}
                    className="w-full"
                  >
                    {justAdded ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Added
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Add entry
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="lg:col-span-8">
              <CardHeader className="space-y-4 border-b border-slate-100 pb-5">
                <div className="flex items-center justify-between gap-3">
                  <CardTitle>Word bank</CardTitle>
                  <span className="text-[13px] text-slate-500 tabular-nums">
                    {hasActiveFilters
                      ? `${filteredItems.length} of ${items.length}`
                      : `${items.length} ${items.length === 1 ? 'entry' : 'entries'}`}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="relative sm:col-span-8">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search entries..."
                      aria-label="Search vocabulary entries"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className="absolute right-2.5 top-1/2 inline-flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-slate-400 transition-colors duration-150 hover:text-slate-700"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <select
                    value={tagFilter}
                    onChange={(event) =>
                      setTagFilter(event.target.value as TagFilter)
                    }
                    aria-label="Filter by topic"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:col-span-4"
                  >
                    <option value="All">All topics</option>
                    {VOCAB_TAGS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Filter by status"
                  className="grid grid-cols-4 gap-0.5 rounded-full bg-slate-100 p-0.5"
                >
                  {STATUS_FILTER_OPTIONS.map((option) => {
                    const isSelected = statusFilter === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => setStatusFilter(option.value)}
                        className={cn(
                          'rounded-full py-1.5 text-[13px] font-medium transition-colors duration-150 ease-out',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
                          isSelected
                            ? 'bg-white text-slate-900 border border-slate-200/80'
                            : 'text-slate-600 hover:text-slate-900',
                        )}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </CardHeader>

              {items.length === 0 ? (
                <CardContent className="py-10">
                  <p className="text-sm leading-relaxed text-slate-600">
                    Your bank is empty. Add your first IELTS phrase or generate a set above to build your review list.
                  </p>
                </CardContent>
              ) : filteredItems.length === 0 ? (
                <CardContent className="space-y-4 py-10">
                  <p className="text-sm text-slate-600">
                    No entries match your current search or filters.
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleClearFilters}
                  >
                    Clear filters
                  </Button>
                </CardContent>
              ) : (
                <CardContent className="p-0">
                  <ul className="divide-y divide-slate-100">
                    {filteredItems.map((item) => {
                      const isConfirmingDelete = pendingDeleteId === item.id;
                      return (
                        <li
                          key={item.id}
                          className="flex flex-col gap-3 px-6 py-4 transition-colors duration-150 hover:bg-slate-50/60 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-[15px] font-semibold text-slate-900">
                                {item.term}
                              </p>
                              <Badge variant="neutral">{item.tag}</Badge>
                            </div>

                            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                              {item.definition}
                            </p>

                            {item.collocations && item.collocations.length > 0 && (
                              <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                                <span className="font-semibold text-slate-700">
                                  Collocations:{' '}
                                </span>
                                {item.collocations.join(' · ')}
                              </p>
                            )}

                            {item.example.trim() && (
                              <p className="mt-2 border-l-2 border-slate-200 pl-3 text-[13px] leading-relaxed text-slate-600">
                                {item.example}
                              </p>
                            )}
                          </div>

                          <div className="flex shrink-0 items-center gap-2 sm:pt-0.5">
                            <select
                              value={item.status}
                              onChange={(event) =>
                                handleUpdateStatus(
                                  item.id,
                                  event.target.value as VocabStatus,
                                )
                              }
                              aria-label={`Status for ${item.term}`}
                              className={cn(
                                'cursor-pointer rounded-md border px-2.5 py-1 text-[13px] font-medium transition-colors duration-150',
                                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
                                VOCAB_STATUS_META[item.status].selectClass,
                              )}
                            >
                              {VOCAB_STATUS_OPTIONS.map((option) => (
                                <option
                                  key={option.value}
                                  value={option.value}
                                  className="bg-white text-slate-900"
                                >
                                  {option.label}
                                </option>
                              ))}
                            </select>

                            {isConfirmingDelete ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteClick(item.id)}
                                className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-[13px] font-medium text-rose-700 transition-colors duration-150 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleDeleteClick(item.id)}
                                aria-label="Delete entry"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors duration-150 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </CardContent>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
