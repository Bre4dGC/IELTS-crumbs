import { Link } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/ui/Card';
import { PageStyleSwitch } from '../../components/ui/PageStyleSwitch';
import { TimerWidget } from '../../components/ui/TimerWidget';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import {
  openStudyProfileModal,
  useUserProfile,
} from '../../hooks/useUserProfile';
import { pageStyleClass, usePageStyle } from '../../hooks/usePageStyle';
import { cn } from '../../lib/cn';
import type { Essay, MockResult, VocabItem } from '../../types';
import { BackupControls } from './BackupControls';
import { ExamCountdownGrid } from './ExamCountdownGrid';
import { MockScoresTable } from './MockScoresTable';
import { formatBand, getRecentOverallAverage } from './dashboardUtils';

export function DashboardPage() {
  const [essays] = useLocalStorage<Essay[]>('ielts_essays', []);
  const [vocab] = useLocalStorage<VocabItem[]>('ielts_vocab', []);
  const [mocks, setMocks] = useLocalStorage<MockResult[]>('ielts_mocks', []);
  const { pageStyle, setPageStyle } = usePageStyle();
  const [weeklyFocus, setWeeklyFocus] = useLocalStorage<string>(
    'ielts_weekly_focus',
    '',
  );
  const { profile } = useUserProfile();
  const hasProfileSummary =
    profile.onboardingCompleted ||
    profile.name.length > 0 ||
    profile.studyGoal.length > 0;

  const learnedVocabCount = vocab.filter((item) => item.status === 'learned').length;
  const { average: recentOverall, count: recentCount } = getRecentOverallAverage(
    mocks,
    3,
  );

  const handleAddMock = (mock: MockResult) => {
    setMocks((prev) => [mock, ...prev]);
  };

  const handleDeleteMock = (id: string) => {
    setMocks((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-serif text-[34px] font-normal tracking-[-0.02em] text-slate-900 sm:text-[40px]">
            {profile.name ? `Welcome back, ${profile.name}` : 'Dashboard'}
          </h1>
          <p className="max-w-[60ch] text-[15px] leading-relaxed text-slate-600">
            Your quiet study sheet for mock scores, daily countdown, and weekly focus.
          </p>
        </div>

        {hasProfileSummary && (
          <button
            type="button"
            onClick={openStudyProfileModal}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[13px] text-slate-700 transition-all duration-150 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 active:scale-[0.98]"
          >
            <span className="font-semibold text-slate-900 tabular-nums">
              Target {profile.targetBand.toFixed(1)}
            </span>
            <span className="text-slate-400">·</span>
            <span>{profile.currentLevel}</span>
            <span className="hidden text-slate-400 sm:inline">·</span>
            <span className="hidden sm:inline">{profile.testType}</span>
            <span className="text-slate-500 underline decoration-slate-300 underline-offset-4">
              Edit
            </span>
          </button>
        )}
      </div>

      <Card className="animate-card-enter stagger-1 overflow-hidden">
        <div className="grid grid-cols-2 divide-y divide-slate-200/80 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="p-5 sm:px-6">
            <span className="text-[13px] font-medium text-slate-600">
              Essays written
            </span>
            <p className="mt-2 font-sans text-3xl font-medium tracking-[-0.025em] text-slate-900 tabular-nums">
              {essays.length}
            </p>
            <Link
              to="/writing"
              className="mt-1.5 inline-block text-[13px] text-slate-600 underline decoration-slate-300 underline-offset-4 transition-colors duration-150 hover:text-slate-900 hover:decoration-slate-900"
            >
              Open Writing
            </Link>
          </div>

          <div className="p-5 sm:px-6">
            <span className="text-[13px] font-medium text-slate-600">
              Vocabulary learned
            </span>
            <p className="mt-2 font-sans text-3xl font-medium tracking-[-0.025em] text-slate-900 tabular-nums">
              {learnedVocabCount}
              <span className="text-lg font-normal text-slate-400">
                {' '}
                / {vocab.length}
              </span>
            </p>
            <Link
              to="/vocabulary"
              className="mt-1.5 inline-block text-[13px] text-slate-600 underline decoration-slate-300 underline-offset-4 transition-colors duration-150 hover:text-slate-900 hover:decoration-slate-900"
            >
              Open Word bank
            </Link>
          </div>

          <div className="p-5 sm:px-6">
            <span className="text-[13px] font-medium text-slate-600">
              Mock tests
            </span>
            <p className="mt-2 font-sans text-3xl font-medium tracking-[-0.025em] text-slate-900 tabular-nums">
              {mocks.length}
            </p>
            <Link
              to="/mock-exam"
              className="mt-1.5 inline-block text-[13px] text-slate-600 underline decoration-slate-300 underline-offset-4 transition-colors duration-150 hover:text-slate-900 hover:decoration-slate-900"
            >
              Take a mock
            </Link>
          </div>

          <div className="p-5 sm:px-6">
            <span className="text-[13px] font-medium text-slate-600">
              Recent overall band
            </span>
            <p className="mt-2 font-sans text-3xl font-medium tracking-[-0.025em] text-slate-900 tabular-nums">
              {recentOverall !== null ? formatBand(recentOverall) : 'N/A'}
            </p>
            <p className="mt-1.5 text-[13px] text-slate-500 tabular-nums">
              {recentCount > 0
                ? `Last ${recentCount} ${recentCount === 1 ? 'test' : 'tests'}`
                : 'No tests logged'}
            </p>
          </div>
        </div>
      </Card>

      <div className="animate-card-enter stagger-2 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-6 lg:col-span-8">
          <ExamCountdownGrid />

          <MockScoresTable
            mocks={mocks}
            onAddMock={handleAddMock}
            onDeleteMock={handleDeleteMock}
          />
        </div>

        <div className="space-y-6 lg:col-span-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>Weekly focus</CardTitle>
                <span className="text-[13px] text-slate-500 whitespace-nowrap">
                  Auto-saved
                </span>
              </div>
              <CardDescription>
                Two or three targets for this week.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-3">
              <PageStyleSwitch value={pageStyle} onChange={setPageStyle} />
              <textarea
                aria-label="Weekly focus notes"
                rows={6}
                value={weeklyFocus}
                onChange={(event) => setWeeklyFocus(event.target.value)}
                placeholder={'1. Use articles accurately in Task 2\n2. Finish Reading Passage 3 in under 20 min\n3. Pause less in Speaking Part 2'}
                className={cn(
                  'w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3.5 text-[15px] leading-7 text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[var(--c-accent)]/15',
                  pageStyleClass(pageStyle),
                )}
              />
            </CardContent>
          </Card>

          <TimerWidget initialSeconds={1200} title="Study timer" />
        </div>
      </div>

      <div className="animate-card-enter stagger-3">
        <BackupControls />
      </div>
    </div>
  );
}
