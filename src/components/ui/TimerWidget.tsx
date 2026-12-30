import { useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useTimer } from '../../hooks/useTimer';
import { cn } from '../../lib/cn';
import { Badge, type BadgeVariant } from './Badge';
import { Button } from './Button';
import { Card, CardContent, CardHeader, CardTitle } from './Card';

export interface TimerPreset {
  label: string;
  seconds: number;
}

export const DEFAULT_IELTS_PRESETS: TimerPreset[] = [
  { label: '2 min', seconds: 120 },
  { label: '20 min', seconds: 1200 },
  { label: '40 min', seconds: 2400 },
  { label: '60 min', seconds: 3600 },
];

export interface TimerWidgetProps {
  initialSeconds?: number;
  title?: string;
  presets?: TimerPreset[];
  warningThresholdSeconds?: number;
  layout?: 'card' | 'bar';
  onFinish?: () => void;
  className?: string;
}

function formatTime(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function TimerWidget({
  initialSeconds = 1200,
  title = 'Practice timer',
  presets = DEFAULT_IELTS_PRESETS,
  warningThresholdSeconds = 300,
  layout = 'card',
  onFinish,
  className,
}: TimerWidgetProps) {
  const [selectedSeconds, setSelectedSeconds] = useState<number>(initialSeconds);
  const { start, pause, reset, secondsLeft, isRunning, isFinished } = useTimer(
    initialSeconds,
    { onFinish },
  );

  const hasElapsed = secondsLeft < selectedSeconds;
  const isLowTime =
    warningThresholdSeconds > 0 &&
    selectedSeconds > warningThresholdSeconds &&
    secondsLeft > 0 &&
    secondsLeft < warningThresholdSeconds;
  const progress =
    selectedSeconds > 0
      ? Math.min(100, Math.max(0, ((selectedSeconds - secondsLeft) / selectedSeconds) * 100))
      : 0;

  let statusLabel = 'Ready';
  let statusVariant: BadgeVariant = 'neutral';

  if (isFinished) {
    statusLabel = "Time's up";
    statusVariant = 'success';
  } else if (isLowTime && isRunning) {
    statusLabel = 'Under 5 min';
    statusVariant = 'danger';
  } else if (isLowTime && !isRunning) {
    statusLabel = 'Paused';
    statusVariant = 'danger';
  } else if (isRunning) {
    statusLabel = 'Running';
    statusVariant = 'indigo';
  } else if (hasElapsed) {
    statusLabel = 'Paused';
    statusVariant = 'warning';
  }

  const presetGridCols =
    presets.length === 2
      ? 'grid-cols-2'
      : presets.length === 3
        ? 'grid-cols-3'
        : 'grid-cols-4';

  const handleSelectPreset = (seconds: number) => {
    setSelectedSeconds(seconds);
    reset(seconds);
  };

  const handlePrimaryAction = () => {
    if (isFinished) {
      reset(selectedSeconds);
      start();
      return;
    }

    if (isRunning) {
      pause();
      return;
    }

    start();
  };

  const presetSwitcher = presets.length > 0 && (
    <div
      role="radiogroup"
      aria-label="Timer duration presets"
      className={cn(
        layout === 'bar' ? 'inline-grid' : 'grid',
        presetGridCols,
        'gap-0.5 rounded-full bg-slate-100 p-0.5',
      )}
    >
      {presets.map((preset) => {
        const isSelected = preset.seconds === selectedSeconds;
        return (
          <button
            key={preset.seconds}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => handleSelectPreset(preset.seconds)}
            className={cn(
              'rounded-full py-1.5 text-[13px] font-medium whitespace-nowrap tabular-nums transition-colors duration-150 ease-out',
              layout === 'bar' && 'px-3',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
              isSelected
                ? 'bg-white text-slate-900 border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900',
            )}
          >
            {preset.label}
          </button>
        );
      })}
    </div>
  );

  if (layout === 'bar') {
    return (
      <Card
        className={cn(
          'overflow-hidden transition-colors duration-200',
          isLowTime && 'border-rose-300/90 bg-rose-50/35',
          className,
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <CardTitle className="text-base">{title}</CardTitle>
            <Badge variant={statusVariant}>{statusLabel}</Badge>
            {presetSwitcher}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              className={cn(
                'text-2xl font-sans font-medium tracking-[-0.03em] tabular-nums transition-colors duration-200',
                isLowTime ? 'text-rose-600' : 'text-slate-900',
              )}
              aria-live="off"
            >
              {formatTime(secondsLeft)}
            </div>

            <div className="flex items-center gap-2">
              <Button variant="primary" size="sm" onClick={handlePrimaryAction}>
                {isRunning ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    {isFinished ? 'Restart' : hasElapsed ? 'Resume' : 'Start'}
                  </>
                )}
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => reset()}
                disabled={!hasElapsed && !isRunning && !isFinished}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </Button>
            </div>
          </div>
        </div>

        <div
          className={cn(
            'h-1 w-full overflow-hidden transition-colors duration-200',
            isLowTime ? 'bg-rose-100' : 'bg-slate-100',
          )}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={selectedSeconds}
          aria-valuenow={selectedSeconds - secondsLeft}
          aria-label="Timer progress"
        >
          <div
            className={cn(
              'h-full transition-[width,background-color] duration-300 ease-out',
              isLowTime ? 'bg-rose-500' : 'bg-indigo-600',
            )}
            style={{ width: `${progress}%` }}
          />
        </div>

        <span className="sr-only" aria-live="polite">
          {isFinished ? 'Timer finished.' : ''}
        </span>
      </Card>
    );
  }

  return (
    <Card
      className={cn(
        'transition-colors duration-200',
        isLowTime && 'border-rose-300/90 bg-rose-50/35',
        className,
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-5">
        <CardTitle>{title}</CardTitle>
        <Badge variant={statusVariant}>{statusLabel}</Badge>
      </CardHeader>

      <CardContent className="space-y-6">
        {presetSwitcher}

        <div className="space-y-3">
          <div
            className={cn(
              'text-5xl font-sans font-medium tracking-[-0.03em] tabular-nums transition-colors duration-200',
              isLowTime ? 'text-rose-600' : 'text-slate-900',
            )}
            aria-live="off"
          >
            {formatTime(secondsLeft)}
          </div>

          <div
            className={cn(
              'h-1.5 w-full overflow-hidden rounded-full transition-colors duration-200',
              isLowTime ? 'bg-rose-100' : 'bg-slate-100',
            )}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={selectedSeconds}
            aria-valuenow={selectedSeconds - secondsLeft}
            aria-label="Timer progress"
          >
            <div
              className={cn(
                'h-full rounded-full transition-[width,background-color] duration-300 ease-out',
                isLowTime ? 'bg-rose-500' : 'bg-indigo-600',
              )}
              style={{ width: `${progress}%` }}
            />
          </div>

          <span className="sr-only" aria-live="polite">
            {isFinished ? 'Timer finished.' : ''}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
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
                {isFinished ? 'Restart' : hasElapsed ? 'Resume' : 'Start'}
              </>
            )}
          </Button>

          <Button
            variant="secondary"
            onClick={() => reset()}
            disabled={!hasElapsed && !isRunning && !isFinished}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
