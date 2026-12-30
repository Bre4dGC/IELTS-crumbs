import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseAudioRecorderReturn {
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  audioUrl: string | null;
  isRecording: boolean;
  error: string | null;
  recordingSeconds: number;
  downloadRecording: (filename?: string) => void;
}

function getSupportedMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return undefined;
  }

  if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
    return 'audio/webm;codecs=opus';
  }
  if (MediaRecorder.isTypeSupported('audio/webm')) {
    return 'audio/webm';
  }
  return undefined;
}

function getFriendlyRecorderError(err: unknown): string {
  if (err instanceof DOMException) {
    if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
      return 'Microphone access was denied. Allow microphone permission in your browser settings and try again.';
    }
    if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
      return 'No microphone was found on this device.';
    }
    if (err.name === 'NotReadableError') {
      return 'Your microphone is currently in use by another application.';
    }
  }
  return 'Could not start audio recording. Please check your microphone settings.';
}

function buildDefaultFilename(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const datePart = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const timePart = `${pad(now.getHours())}${pad(now.getMinutes())}`;
  return `ielts-speaking-${datePart}-${timePart}.webm`;
}

export function useAudioRecorder(): UseAudioRecorderReturn {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioUrlRef = useRef<string | null>(null);
  const mimeTypeRef = useRef<string>('audio/webm');
  const isMountedRef = useRef(true);

  const stopTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isRecording) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setRecordingSeconds((prev) => prev + 1);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRecording]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== 'inactive'
      ) {
        mediaRecorderRef.current.onstop = null;
        mediaRecorderRef.current.stop();
      }
      stopTracks();
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
    };
  }, [stopTracks]);

  const startRecording = useCallback(async () => {
    setError(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setError('Audio recording is not supported in this browser.');
      return;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      setError(getFriendlyRecorderError(err));
      return;
    }

    if (!isMountedRef.current) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }

    const selectedMime = getSupportedMimeType();
    mimeTypeRef.current = selectedMime || 'audio/webm';
    chunksRef.current = [];
    streamRef.current = stream;

    try {
      const recorder = selectedMime
        ? new MediaRecorder(stream, { mimeType: selectedMime })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeTypeRef.current });
        chunksRef.current = [];
        stopTracks();

        if (!isMountedRef.current) {
          return;
        }

        if (audioUrlRef.current) {
          URL.revokeObjectURL(audioUrlRef.current);
        }

        const nextUrl = URL.createObjectURL(blob);
        audioUrlRef.current = nextUrl;
        setAudioUrl(nextUrl);
        setIsRecording(false);
        mediaRecorderRef.current = null;
      };

      recorder.onerror = () => {
        stopTracks();
        if (!isMountedRef.current) {
          return;
        }
        setIsRecording(false);
        setError('An error occurred while recording audio. Please try again.');
        mediaRecorderRef.current = null;
      };

      mediaRecorderRef.current = recorder;
      setRecordingSeconds(0);
      recorder.start();
      setIsRecording(true);
    } catch (err) {
      stopTracks();
      setIsRecording(false);
      setError(getFriendlyRecorderError(err));
    }
  }, [stopTracks]);

  const stopRecording = useCallback(() => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop();
    }
  }, []);

  const downloadRecording = useCallback((filename?: string) => {
    if (!audioUrlRef.current || typeof document === 'undefined') {
      return;
    }

    const baseName = filename?.trim() || buildDefaultFilename();
    const safeName = baseName.endsWith('.webm') ? baseName : `${baseName}.webm`;

    const link = document.createElement('a');
    link.href = audioUrlRef.current;
    link.download = safeName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  return {
    startRecording,
    stopRecording,
    audioUrl,
    isRecording,
    error,
    recordingSeconds,
    downloadRecording,
  };
}
