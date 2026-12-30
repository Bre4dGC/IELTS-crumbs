import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseTimerOptions {
  onFinish?: () => void;
}

export interface UseTimerReturn {
  start: () => void;
  pause: () => void;
  reset: (nextSeconds?: number) => void;
  secondsLeft: number;
  isRunning: boolean;
  isFinished: boolean;
}

function normalizeSeconds(seconds: number): number {
  if (!Number.isFinite(seconds)) {
    return 0;
  }
  return Math.max(0, Math.floor(seconds));
}

export function useTimer(
  initialSeconds: number,
  options: UseTimerOptions = {},
): UseTimerReturn {
  const initialNormalized = normalizeSeconds(initialSeconds);

  const [baseSeconds, setBaseSeconds] = useState<number>(initialNormalized);
  const [secondsLeft, setSecondsLeft] = useState<number>(initialNormalized);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(initialNormalized === 0);

  const onFinishRef = useRef<UseTimerOptions['onFinish']>(options.onFinish);
  onFinishRef.current = options.onFinish;

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  useEffect(() => {
    if (isRunning && secondsLeft === 0) {
      setIsRunning(false);
      setIsFinished(true);
      onFinishRef.current?.();
    }
  }, [isRunning, secondsLeft]);

  const start = useCallback(() => {
    setSecondsLeft((current) => {
      if (current > 0) {
        setIsFinished(false);
        setIsRunning(true);
      }
      return current;
    });
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(
    (nextSeconds?: number) => {
      const target =
        nextSeconds !== undefined ? normalizeSeconds(nextSeconds) : baseSeconds;
      if (nextSeconds !== undefined) {
        setBaseSeconds(target);
      }
      setIsRunning(false);
      setSecondsLeft(target);
      setIsFinished(target === 0);
    },
    [baseSeconds],
  );

  return {
    start,
    pause,
    reset,
    secondsLeft,
    isRunning,
    isFinished,
  };
}
