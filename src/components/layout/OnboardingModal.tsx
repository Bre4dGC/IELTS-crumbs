import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Sparkles, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { useUserProfile } from '../../hooks/useUserProfile';
import { cn } from '../../lib/cn';
import type {
  AiExplanationLanguage,
  EnglishLevel,
  IeltsSkill,
  IeltsTestType,
} from '../../types';

export interface OnboardingModalProps {
  isOpen: boolean;
  isFirstLaunch?: boolean;
  onClose: () => void;
}

const TRACKS: IeltsTestType[] = ['Academic', 'General Training'];

const CEFR_LEVELS: Array<{ code: EnglishLevel; label: string }> = [
  { code: 'A2', label: 'Elementary' },
  { code: 'B1', label: 'Intermediate' },
  { code: 'B2', label: 'Upper-Int' },
  { code: 'C1', label: 'Advanced' },
  { code: 'C2', label: 'Proficient' },
];

const BAND_TARGETS = [5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0];

const SKILLS: IeltsSkill[] = ['Listening', 'Reading', 'Writing', 'Speaking'];

const AI_LANGUAGES: Array<{
  value: AiExplanationLanguage;
  title: string;
  description: string;
}> = [
  {
    value: 'auto',
    title: 'Auto',
    description: 'Match the language of each prompt automatically.',
  },
  {
    value: 'en',
    title: 'English',
    description: 'All feedback, tips, and explanations in clear English.',
  },
  {
    value: 'ru',
    title: 'Русский',
    description: 'Explain rules and feedback in Russian; keep IELTS examples in English.',
  },
];

function getDatePlusMonths(months: number): string {
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function OnboardingModal({
  isOpen,
  isFirstLaunch = false,
  onClose,
}: OnboardingModalProps) {
  const { profile, saveProfile, skipOnboarding } = useUserProfile();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [name, setName] = useState(profile.name);
  const [testType, setTestType] = useState<IeltsTestType>(profile.testType);
  const [currentLevel, setCurrentLevel] = useState<EnglishLevel>(
    profile.currentLevel,
  );
  const [targetBand, setTargetBand] = useState<number>(profile.targetBand);
  const [examDate, setExamDate] = useState(profile.examDate);
  const [weakSkills, setWeakSkills] = useState<IeltsSkill[]>(profile.weakSkills);
  const [aiLanguage, setAiLanguage] = useState<AiExplanationLanguage>(
    profile.aiLanguage,
  );
  const [studyGoal, setStudyGoal] = useState(profile.studyGoal);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setStep(1);
    setName(profile.name);
    setTestType(profile.testType);
    setCurrentLevel(profile.currentLevel);
    setTargetBand(profile.targetBand);
    setExamDate(profile.examDate);
    setWeakSkills(profile.weakSkills);
    setAiLanguage(profile.aiLanguage);
    setStudyGoal(profile.studyGoal);
  }, [isOpen, profile]);

  useEffect(() => {
    if (!isOpen || isFirstLaunch) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isFirstLaunch, onClose]);

  if (!isOpen) {
    return null;
  }

  const toggleSkill = (skill: IeltsSkill) => {
    setWeakSkills((prev) =>
      prev.includes(skill)
        ? prev.filter((item) => item !== skill)
        : [...prev, skill],
    );
  };

  const handleFinish = () => {
    saveProfile({
      name,
      testType,
      currentLevel,
      targetBand,
      examDate,
      weakSkills,
      aiLanguage,
      studyGoal,
      onboardingCompleted: true,
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };

  const handleSkip = () => {
    skipOnboarding();
    onClose();
  };

  const progressPct = (step / 3) * 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={isFirstLaunch ? undefined : onClose}
        className="animate-modal-backdrop fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
        className="animate-modal-panel relative z-10 max-h-[90vh] w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white flex flex-col"
      >
        <div className="h-1 w-full bg-slate-100">
          <div
            className="h-full bg-[var(--c-accent)] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 pt-5 pb-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] text-slate-500 uppercase">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Step {step} of 3
            </span>
            <h2
              id="onboarding-title"
              className="font-serif text-[26px] font-normal tracking-[-0.02em] text-slate-900"
            >
              {isFirstLaunch ? 'Welcome to IELTS Crumbs' : 'Study profile'}
            </h2>
            <p className="text-[13.5px] leading-relaxed text-slate-600">
              {step === 1
                ? 'Tell us a little about your English background so the AI tutor matches your level.'
                : step === 2
                  ? 'Set your target Band, approximate test date, and sections you want to sharpen.'
                  : 'Choose how AI feedback should read and review your study plan.'}
            </p>
          </div>

          {!isFirstLaunch && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close study profile"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-accent)]/35"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 1 && (
            <div key="step-1" className="animate-step-enter space-y-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-name"
                  className="block text-sm font-medium text-slate-700"
                >
                  Your name <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Alex"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-[var(--c-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--c-accent)]/15"
                />
              </div>

              <div className="space-y-2">
                <span className="block text-sm font-medium text-slate-700">
                  IELTS test track
                </span>
                <div
                  role="radiogroup"
                  aria-label="IELTS test track"
                  className="grid grid-cols-2 gap-2"
                >
                  {TRACKS.map((track) => {
                    const active = testType === track;
                    return (
                      <button
                        key={track}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setTestType(track)}
                        className={cn(
                          'rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-150',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-accent)]/35',
                          active
                            ? 'border-[var(--c-accent)] bg-[var(--c-accent)] text-[var(--c-on-accent)]'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-100/70',
                        )}
                      >
                        {track}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-sm font-medium text-slate-700">
                  Current English level
                </span>
                <div
                  role="radiogroup"
                  aria-label="Current English level"
                  className="grid grid-cols-3 gap-2 sm:grid-cols-5"
                >
                  {CEFR_LEVELS.map(({ code, label }) => {
                    const active = currentLevel === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setCurrentLevel(code)}
                        className={cn(
                          'flex flex-col items-center rounded-xl border px-2 py-2.5 text-center transition-all duration-150',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-accent)]/35',
                          active
                            ? 'border-[var(--c-accent)] bg-[var(--c-accent)] text-[var(--c-on-accent)]'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-100/70',
                        )}
                      >
                        <span className="text-sm font-semibold">{code}</span>
                        <span
                          className={cn(
                            'mt-0.5 text-[10.5px] leading-tight',
                            active
                              ? 'text-[var(--c-on-accent)]/80'
                              : 'text-slate-500',
                          )}
                        >
                          {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div key="step-2" className="animate-step-enter space-y-5">
              <div className="space-y-2">
                <span className="block text-sm font-medium text-slate-700">
                  Target overall Band
                </span>
                <div
                  role="radiogroup"
                  aria-label="Target Band score"
                  className="grid grid-cols-4 gap-2"
                >
                  {BAND_TARGETS.map((band) => {
                    const active = targetBand === band;
                    return (
                      <button
                        key={band}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setTargetBand(band)}
                        className={cn(
                          'rounded-xl border py-2.5 text-sm font-semibold tabular-nums transition-all duration-150',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-accent)]/35',
                          active
                            ? 'border-[var(--c-accent)] bg-[var(--c-accent)] text-[var(--c-on-accent)]'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-100/70',
                        )}
                      >
                        {band.toFixed(1)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="profile-exam-date"
                  className="block text-sm font-medium text-slate-700"
                >
                  Approximate test date{' '}
                  <span className="font-normal text-slate-400">
                    (syncs to Dashboard countdown)
                  </span>
                </label>
                <input
                  id="profile-exam-date"
                  type="date"
                  value={examDate}
                  onChange={(event) => setExamDate(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 tabular-nums transition-colors duration-150 focus:border-[var(--c-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--c-accent)]/15"
                />
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {[
                    { label: '+1 month', value: getDatePlusMonths(1) },
                    { label: '+2 months', value: getDatePlusMonths(2) },
                    { label: '+3 months', value: getDatePlusMonths(3) },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setExamDate(preset.value)}
                      className={cn(
                        'rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-150',
                        examDate === preset.value
                          ? 'border-[var(--c-accent)] bg-slate-100 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900',
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
                  {examDate && (
                    <button
                      type="button"
                      onClick={() => setExamDate('')}
                      className="rounded-full border border-transparent px-2.5 py-1 text-xs text-slate-500 transition-colors duration-150 hover:text-slate-900"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-sm font-medium text-slate-700">
                  Weakest sections to focus on
                </span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {SKILLS.map((skill) => {
                    const active = weakSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleSkill(skill)}
                        className={cn(
                          'inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-[13px] font-medium transition-all duration-150',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-accent)]/35',
                          active
                            ? 'border-[var(--c-accent)] bg-slate-100 text-slate-900'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900',
                        )}
                      >
                        {active && (
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div key="step-3" className="animate-step-enter space-y-5">
              <div className="space-y-2">
                <span className="block text-sm font-medium text-slate-700">
                  Preferred AI explanation language
                </span>
                <div
                  role="radiogroup"
                  aria-label="Preferred AI explanation language"
                  className="space-y-2"
                >
                  {AI_LANGUAGES.map((option) => {
                    const active = aiLanguage === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setAiLanguage(option.value)}
                        className={cn(
                          'flex w-full items-start justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-150',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-accent)]/35',
                          active
                            ? 'border-[var(--c-accent)] bg-slate-100/80'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-100/40',
                        )}
                      >
                        <div>
                          <div className="text-sm font-medium text-slate-900">
                            {option.title}
                          </div>
                          <div className="mt-0.5 text-[12.5px] leading-relaxed text-slate-600">
                            {option.description}
                          </div>
                        </div>
                        <span
                          className={cn(
                            'mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-150',
                            active
                              ? 'border-[var(--c-accent)] bg-[var(--c-accent)] text-[var(--c-on-accent)]'
                              : 'border-slate-300',
                          )}
                        >
                          {active && <Check className="h-2.5 w-2.5" aria-hidden="true" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-goal"
                  className="block text-sm font-medium text-slate-700"
                >
                  Short study goal{' '}
                  <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="profile-goal"
                  type="text"
                  value={studyGoal}
                  onChange={(event) => setStudyGoal(event.target.value)}
                  placeholder="e.g. Band 7.0+ in Writing for university admission"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-[var(--c-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--c-accent)]/15"
                />
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-[13px] leading-relaxed text-slate-700">
                <span className="block text-[11px] font-medium tracking-[0.12em] text-slate-500 uppercase">
                  Active AI profile preview
                </span>
                <p className="mt-1 tabular-nums">
                  {name.trim() ? `${name.trim()} · ` : ''}
                  <strong className="font-semibold text-slate-900">
                    Target Band {targetBand.toFixed(1)}
                  </strong>{' '}
                  · {currentLevel} · {testType}
                  {weakSkills.length > 0 ? ` · Focus: ${weakSkills.join(', ')}` : ''}
                  {examDate ? ` · Test: ${examDate}` : ''}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-6 py-4">
          {step === 1 ? (
            isFirstLaunch ? (
              <Button variant="ghost" size="sm" onClick={handleSkip}>
                Skip for now
              </Button>
            ) : (
              <Button variant="ghost" size="sm" onClick={onClose}>
                Cancel
              </Button>
            )
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setStep((prev) => (prev === 3 ? 2 : 1))}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back
            </Button>
          )}

          {step < 3 ? (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setStep((prev) => (prev === 1 ? 2 : 3))}
            >
              Continue
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          ) : (
            <Button variant="primary" size="sm" onClick={handleFinish}>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {isFirstLaunch ? 'Save & start studying' : 'Save profile'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
