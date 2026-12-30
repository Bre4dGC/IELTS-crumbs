import { AlertTriangle } from 'lucide-react';
import { cn } from '../../lib/cn';
import { formatAiError } from '../../services/aiClient';
import { Badge } from './Badge';

export interface AiErrorAlertProps {
  error: unknown;
  className?: string;
}

export function AiErrorAlert({ error, className }: AiErrorAlertProps) {
  if (!error) {
    return null;
  }

  const formatted = formatAiError(error);

  return (
    <div
      role="alert"
      className={cn(
        'space-y-2 rounded-lg border border-rose-200 bg-rose-50/90 px-3.5 py-3 text-[13px] leading-relaxed text-rose-800',
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
        <span className="font-semibold text-rose-900">AI request error</span>
        <Badge variant="danger">{formatted.title}</Badge>
      </div>

      <p className="text-rose-800">{formatted.message}</p>

      {formatted.hint && (
        <p className="text-rose-700/90">{formatted.hint}</p>
      )}

      {formatted.details && (
        <pre className="max-h-36 overflow-auto rounded-md border border-rose-200/80 bg-white/80 p-2.5 text-[12px] leading-relaxed whitespace-pre-wrap break-words text-slate-700">
          {formatted.details}
        </pre>
      )}
    </div>
  );
}
