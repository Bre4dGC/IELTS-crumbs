import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import type { Essay } from '../../types';

export interface EssayHistoryProps {
  essays: Essay[];
  activeEssayId: string | null;
  onSelect: (essay: Essay) => void;
  onDelete: (id: string) => void;
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
});

function formatDraftDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Saved';
  }
  return dateFormatter.format(date);
}

export function EssayHistory({
  essays,
  activeEssayId,
  onSelect,
  onDelete,
}: EssayHistoryProps) {
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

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

  const handleDeleteClick = (id: string) => {
    if (pendingDeleteId === id) {
      setPendingDeleteId(null);
      onDelete(id);
      return;
    }
    setPendingDeleteId(id);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3 pb-4">
        <CardTitle>Saved drafts</CardTitle>
        {essays.length > 0 && (
          <span className="text-[13px] text-slate-500 tabular-nums">
            {essays.length} saved
          </span>
        )}
      </CardHeader>

      {essays.length === 0 ? (
        <CardContent>
          <p className="text-sm leading-relaxed text-slate-600">
            Saved Task 1 and Task 2 drafts will appear here for quick review and editing.
          </p>
        </CardContent>
      ) : (
        <CardContent className="p-0">
          <ul className="max-h-[480px] divide-y divide-slate-100 overflow-y-auto border-t border-slate-100">
            {essays.map((essay) => {
              const isActive = essay.id === activeEssayId;
              const isConfirmingDelete = essay.id === pendingDeleteId;
              const previewText =
                essay.prompt.trim() || essay.content.trim() || 'Untitled draft';

              return (
                <li
                  key={essay.id}
                  className={cn(
                    'flex items-start gap-2 border-l-2 pr-3 transition-colors duration-150 ease-out',
                    isActive
                      ? 'border-l-indigo-600 bg-indigo-50/60'
                      : 'border-l-transparent hover:bg-slate-50/80',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(essay)}
                    className="min-w-0 flex-1 py-3.5 pl-5 pr-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500/40"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          essay.taskType === 'Task 2' ? 'indigo' : 'neutral'
                        }
                      >
                        {essay.taskType}
                      </Badge>
                      <span className="text-[13px] text-slate-600 tabular-nums">
                        {essay.wordCount} {essay.wordCount === 1 ? 'word' : 'words'}
                      </span>
                      <span className="text-[13px] text-slate-500 tabular-nums">
                        {formatDraftDate(essay.createdAt)}
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-2 text-sm font-medium leading-snug text-slate-900">
                      {previewText}
                    </p>
                  </button>

                  <div className="shrink-0 pt-3">
                    {isConfirmingDelete ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteClick(essay.id)}
                        className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-[13px] font-medium text-rose-700 transition-colors duration-150 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDeleteClick(essay.id)}
                        aria-label="Delete draft"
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
  );
}
