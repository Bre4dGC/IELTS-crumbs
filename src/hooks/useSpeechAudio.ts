import { useCallback, useEffect, useRef, useState } from 'react';
import type { ListeningTranscriptLine } from '../types';

export function useSpeechAudio(transcript: ListeningTranscriptLine[]) {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentLineIndex, setCurrentLineIndex] = useState(-1);
  const [rate, setRate] = useState<number>(1.0);

  const transcriptRef = useRef(transcript);
  const rateRef = useRef(rate);
  const runIdRef = useRef(0);
  const speakerPitchRef = useRef<Map<string, number>>(new Map());

  transcriptRef.current = transcript;
  rateRef.current = rate;

  const stop = useCallback(() => {
    runIdRef.current += 1;
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setIsPaused(false);
    setCurrentLineIndex(-1);
  }, [isSupported]);

  useEffect(() => {
    speakerPitchRef.current.clear();
    const uniqueSpeakers = Array.from(
      new Set(transcript.map((line) => line.speaker)),
    );
    uniqueSpeakers.forEach((speaker, index) => {
      speakerPitchRef.current.set(speaker, index % 2 === 0 ? 0.96 : 1.09);
    });
    stop();
  }, [transcript, stop]);

  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  const speakFrom = useCallback(
    (startIndex: number, runId: number) => {
      if (!isSupported) {
        return;
      }
      const lines = transcriptRef.current;
      if (runId !== runIdRef.current || startIndex >= lines.length) {
        if (runId === runIdRef.current) {
          setIsPlaying(false);
          setIsPaused(false);
          setCurrentLineIndex(-1);
        }
        return;
      }

      const line = lines[startIndex];
      const utterance = new window.SpeechSynthesisUtterance(line.text);
      utterance.lang = 'en-GB';
      utterance.rate = rateRef.current;
      utterance.pitch = speakerPitchRef.current.get(line.speaker) ?? 1.0;

      const voices = window.speechSynthesis.getVoices();
      const englishVoices = voices.filter((voice) =>
        voice.lang.toLowerCase().startsWith('en'),
      );
      if (englishVoices.length > 0) {
        const speakerIndex = Math.max(
          0,
          Array.from(speakerPitchRef.current.keys()).indexOf(line.speaker),
        );
        const gbVoices = englishVoices.filter((voice) =>
          voice.lang.toLowerCase().includes('gb'),
        );
        const pool = gbVoices.length >= 2 ? gbVoices : englishVoices;
        utterance.voice = pool[speakerIndex % pool.length];
      }

      utterance.onstart = () => {
        if (runId === runIdRef.current) {
          setCurrentLineIndex(startIndex);
          setIsPlaying(true);
          setIsPaused(false);
        }
      };

      utterance.onend = () => {
        if (runId !== runIdRef.current) {
          return;
        }
        window.setTimeout(() => {
          speakFrom(startIndex + 1, runId);
        }, 280);
      };

      utterance.onerror = () => {
        if (runId === runIdRef.current) {
          setIsPlaying(false);
          setIsPaused(false);
        }
      };

      window.speechSynthesis.speak(utterance);
    },
    [isSupported],
  );

  const play = useCallback(
    (startIndex = 0) => {
      if (!isSupported || transcriptRef.current.length === 0) {
        return;
      }
      runIdRef.current += 1;
      const runId = runIdRef.current;
      window.speechSynthesis.cancel();
      const safeIndex = Math.max(
        0,
        Math.min(startIndex, transcriptRef.current.length - 1),
      );
      setCurrentLineIndex(safeIndex);
      setIsPlaying(true);
      setIsPaused(false);
      speakFrom(safeIndex, runId);
    },
    [isSupported, speakFrom],
  );

  const pause = useCallback(() => {
    if (!isSupported || !isPlaying) {
      return;
    }
    window.speechSynthesis.pause();
    setIsPaused(true);
  }, [isSupported, isPlaying]);

  const resume = useCallback(() => {
    if (!isSupported || !isPaused) {
      return;
    }
    window.speechSynthesis.resume();
    setIsPaused(false);
  }, [isSupported, isPaused]);

  return {
    isSupported,
    isPlaying,
    isPaused,
    currentLineIndex,
    rate,
    setRate,
    play,
    pause,
    resume,
    stop,
  } as const;
}
