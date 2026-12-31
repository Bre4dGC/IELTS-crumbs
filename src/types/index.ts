export type EssayTaskType = 'Task 1' | 'Task 2';

export interface EssayCriterionFeedback {
  criterion: string;
  band: number;
  feedback: string;
}

export interface EssayImprovement {
  original: string;
  improved: string;
  reason: string;
}

export interface EssayEvaluation {
  overallBand: number;
  summary: string;
  criteria: EssayCriterionFeedback[];
  improvements: EssayImprovement[];
  evaluatedAt: string;
  isRawFallback?: boolean;
  rawText?: string;
}

export interface Essay {
  id: string;
  taskType: EssayTaskType;
  prompt: string;
  content: string;
  wordCount: number;
  createdAt: string;
  evaluation?: EssayEvaluation;
  visual?: Task1VisualData;
}

export type VocabTag =
  | 'Environment'
  | 'Education'
  | 'Technology'
  | 'Health'
  | 'Grammar'
  | 'Other';

export type VocabStatus = 'new' | 'review' | 'learned';

export interface VocabItem {
  id: string;
  term: string;
  definition: string;
  example: string;
  collocations?: string[];
  tag: VocabTag;
  status: VocabStatus;
  createdAt: string;
}

export interface GeneratedVocabItem {
  term: string;
  collocations: string[];
  definition: string;
  example: string;
  tag: VocabTag;
}

export interface MockReadingAttemptItem {
  questionId: string;
  passageId: string;
  passageTitle: string;
  type: ReadingQuestionType;
  question: string;
  options?: string[];
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation?: string;
}

export interface MockExamAttemptDetails {
  mode: 'mock-exam';
  includedSections: {
    listening: boolean;
    reading: boolean;
    writing: boolean;
    speaking: boolean;
  };
  readingCorrect: number;
  readingTotal: number;
  readingBand: number;
  passageTitles: string[];
  readingItems: MockReadingAttemptItem[];
  writingPrompt?: string;
  writingContent?: string;
  writingWordCount?: number;
  writingBand?: number;
  writingEvaluation?: EssayEvaluation;
  completedAt: string;
}

export interface MockResult {
  id: string;
  date: string;
  listening: number;
  reading: number;
  writing: number;
  speaking: number;
  overall: number;
  details?: MockExamAttemptDetails;
}

export interface CompletedMockExam extends MockResult {
  details: MockExamAttemptDetails;
}

export type SpeakingPart = 1 | 2 | 3;

export interface SpeakingCard {
  id: string;
  part: SpeakingPart;
  topic: string;
  questions: string[];
  notes?: string;
}

export interface SpeakingFollowUp {
  question: string;
  keyPoints: string[];
}

export type WritingPromptCategory =
  | 'Technology'
  | 'Environment'
  | 'Education'
  | 'Work'
  | 'Health'
  | 'Society';

export interface WritingPromptItem {
  id: string;
  taskType: EssayTaskType;
  category: WritingPromptCategory;
  prompt: string;
  visual?: Task1VisualData;
}

export interface Task1LineVisual {
  type: 'line';
  title: string;
  unit: string;
  labels: string[];
  series: Array<{ name: string; values: number[] }>;
}

export interface Task1BarVisual {
  type: 'bar';
  title: string;
  unit: string;
  labels: string[];
  series: Array<{ name: string; values: number[] }>;
}

export interface Task1TableVisual {
  type: 'table';
  title: string;
  unit: string;
  columns: string[];
  rows: Array<{ label: string; values: Array<string | number> }>;
}

export interface Task1PieChartSlice {
  label: string;
  value: number;
}

export interface Task1PieVisual {
  type: 'pie';
  title: string;
  unit: string;
  charts: Array<{ label: string; slices: Task1PieChartSlice[] }>;
}

export interface Task1MapZone {
  label: string;
  kind: 'water' | 'park' | 'building' | 'plaza' | 'road';
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Task1MapsVisual {
  type: 'maps';
  title: string;
  maps: Array<{ label: string; zones: Task1MapZone[] }>;
}

export type Task1VisualData =
  | Task1LineVisual
  | Task1BarVisual
  | Task1TableVisual
  | Task1PieVisual
  | Task1MapsVisual;

export interface ChatMessageItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export type ReadingQuestionType = 'tfng' | 'mcq' | 'short';

export interface ReadingQuestion {
  id: string;
  type: ReadingQuestionType;
  question: string;
  options?: string[];
  answer: string;
  explanation?: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  category: string;
  content: string;
  questions: ReadingQuestion[];
}

export interface AiConfig {
  apiUrl: string;
  apiKey: string;
  model: string;
}

export type EnglishLevel = 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type IeltsTestType = 'Academic' | 'General Training';
export type IeltsSkill = 'Listening' | 'Reading' | 'Writing' | 'Speaking';
export type AiExplanationLanguage = 'auto' | 'en' | 'ru';

export interface UserProfile {
  name: string;
  testType: IeltsTestType;
  currentLevel: EnglishLevel;
  targetBand: number;
  examDate: string;
  weakSkills: IeltsSkill[];
  aiLanguage: AiExplanationLanguage;
  studyGoal: string;
  onboardingCompleted: boolean;
  updatedAt: string;
}

export type ListeningPart = 1 | 2 | 3 | 4;
export type ListeningQuestionType = 'blank' | 'mcq';

export interface ListeningQuestion {
  id: string;
  type: ListeningQuestionType;
  question: string;
  options?: string[];
  answer: string;
  acceptedAnswers?: string[];
  explanation?: string;
}

export interface ListeningTranscriptLine {
  speaker: string;
  text: string;
}

export interface ListeningPracticeItem {
  id: string;
  part: ListeningPart;
  title: string;
  context: string;
  category: string;
  transcript: ListeningTranscriptLine[];
  questions: ListeningQuestion[];
}
