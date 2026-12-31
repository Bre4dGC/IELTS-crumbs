import { useCallback, useEffect, useState } from 'react';
import type { UserProfile } from '../types';

export const USER_PROFILE_STORAGE_KEY = 'ielts_user_profile';
export const EXAM_DATE_STORAGE_KEY = 'ielts_exam_date';
export const PROFILE_SYNC_EVENT = 'ielts-profile-sync';
export const EXAM_DATE_SYNC_EVENT = 'ielts-exam-date-sync';
export const OPEN_PROFILE_EVENT = 'ielts-open-profile';

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: '',
  testType: 'Academic',
  currentLevel: 'B2',
  targetBand: 7.5,
  examDate: '',
  weakSkills: ['Writing'],
  aiLanguage: 'auto',
  studyGoal: '',
  onboardingCompleted: false,
  updatedAt: '',
};

function readRawExamDate(): string {
  if (typeof window === 'undefined') {
    return '';
  }
  try {
    const raw = window.localStorage.getItem(EXAM_DATE_STORAGE_KEY);
    if (!raw) {
      return '';
    }
    const parsed = JSON.parse(raw);
    return typeof parsed === 'string' ? parsed : '';
  } catch {
    return '';
  }
}

export function getStoredUserProfile(): UserProfile | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(USER_PROFILE_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }

    return {
      ...DEFAULT_USER_PROFILE,
      ...parsed,
      weakSkills: Array.isArray(parsed.weakSkills)
        ? parsed.weakSkills
        : DEFAULT_USER_PROFILE.weakSkills,
      examDate:
        typeof parsed.examDate === 'string'
          ? parsed.examDate
          : readRawExamDate(),
    };
  } catch {
    return null;
  }
}

export function saveStoredUserProfile(next: UserProfile): UserProfile {
  const normalized: UserProfile = {
    ...DEFAULT_USER_PROFILE,
    ...next,
    name: next.name.trim(),
    studyGoal: next.studyGoal.trim(),
    examDate: next.examDate.trim(),
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        USER_PROFILE_STORAGE_KEY,
        JSON.stringify(normalized),
      );

      if (normalized.examDate) {
        window.localStorage.setItem(
          EXAM_DATE_STORAGE_KEY,
          JSON.stringify(normalized.examDate),
        );
        window.dispatchEvent(
          new CustomEvent<string>(EXAM_DATE_SYNC_EVENT, {
            detail: normalized.examDate,
          }),
        );
      }

      window.dispatchEvent(
        new CustomEvent<UserProfile>(PROFILE_SYNC_EVENT, {
          detail: normalized,
        }),
      );
    } catch {
      // Ignore storage access errors
    }
  }

  return normalized;
}

export function openStudyProfileModal(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(OPEN_PROFILE_EVENT));
  }
}

export function buildAiProfileContext(): string {
  const profile = getStoredUserProfile();
  if (!profile) {
    return '';
  }

  const hasCustomData =
    profile.onboardingCompleted ||
    profile.name.length > 0 ||
    profile.studyGoal.length > 0 ||
    profile.examDate.length > 0;

  if (!hasCustomData) {
    return '';
  }

  const parts: string[] = [];
  if (profile.name) {
    parts.push(`Student name: ${profile.name}`);
  }
  parts.push(`IELTS track: ${profile.testType}`);
  parts.push(`Current English level: ${profile.currentLevel}`);
  parts.push(`Target Band score: ${profile.targetBand.toFixed(1)}`);

  if (profile.weakSkills.length > 0) {
    parts.push(`Priority / weakest skills: ${profile.weakSkills.join(', ')}`);
  }

  if (profile.examDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exam = new Date(`${profile.examDate}T00:00:00`);
    const daysLeft = Math.round(
      (exam.getTime() - today.getTime()) / 86_400_000,
    );
    if (Number.isFinite(daysLeft)) {
      parts.push(
        daysLeft >= 0
          ? `Exam date: ${profile.examDate} (${daysLeft} days remaining)`
          : `Exam date: ${profile.examDate}`,
      );
    }
  }

  if (profile.studyGoal) {
    parts.push(`Personal goal: ${profile.studyGoal}`);
  }

  if (profile.aiLanguage === 'ru') {
    parts.push(
      'Preferred explanation language: Write prose explanations, feedback, and study tips in Russian, while keeping IELTS prompts, sample answers, vocabulary terms, and corrected English sentences in English.',
    );
  } else if (profile.aiLanguage === 'en') {
    parts.push(
      'Preferred explanation language: Write all explanations, feedback, and tips in clear English calibrated to the student’s current level.',
    );
  }

  return `\n\nLEARNER PROFILE (adapt difficulty, tone, advice, and examples to this student):\n- ${parts.join('\n- ')}`;
}

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile>(() => {
    const stored = getStoredUserProfile();
    if (stored) {
      return stored;
    }
    return {
      ...DEFAULT_USER_PROFILE,
      examDate: readRawExamDate(),
    };
  });

  useEffect(() => {
    const handleSync = (event: Event) => {
      const custom = event as CustomEvent<UserProfile>;
      if (custom.detail) {
        setProfile(custom.detail);
      } else {
        setProfile(getStoredUserProfile() ?? DEFAULT_USER_PROFILE);
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === USER_PROFILE_STORAGE_KEY) {
        setProfile(getStoredUserProfile() ?? DEFAULT_USER_PROFILE);
      }
    };

    window.addEventListener(PROFILE_SYNC_EVENT, handleSync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(PROFILE_SYNC_EVENT, handleSync);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const saveProfile = useCallback((next: UserProfile) => {
    const saved = saveStoredUserProfile(next);
    setProfile(saved);
    return saved;
  }, []);

  const skipOnboarding = useCallback(() => {
    const saved = saveStoredUserProfile({
      ...profile,
      onboardingCompleted: true,
    });
    setProfile(saved);
    return saved;
  }, [profile]);

  return {
    profile,
    saveProfile,
    skipOnboarding,
  } as const;
}
