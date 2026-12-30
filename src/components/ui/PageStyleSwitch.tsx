import { cn } from '../../lib/cn';
import type { PageStyle } from '../../hooks/usePageStyle';

const OPTIONS: { value: PageStyle; label: string }[] = [
  { value: 'blank', label: 'Blank' },
  { value: 'ruled', label: 'Ruled' },
  { value: 'grid', label: 'Grid' },
];

export interface PageStyleSwitchProps {
  value: PageStyle;
  onChange: (value: PageStyle) => void;
  className?: string;
}

export function PageStyleSwitch({
  value,
  onChange,
  className,
}: PageStyleSwitchProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Page background"
      className={cn(
        'inline-grid grid-cols-3 gap-0.5 rounded-full bg-slate-100 p-0.5',
        className,
      )}
    >
      {OPTIONS.map((option) => {
        const selected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              'rounded-full px-3 py-1 text-[13px] font-medium whitespace-nowrap transition-colors duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-accent)]/35',
              selected
                ? 'bg-white text-slate-900 border border-slate-200/80'
                : 'border border-transparent text-slate-600 hover:text-slate-900',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
