import {
  BookOpen,
  ClipboardCheck,
  Headphones,
  LayoutDashboard,
  Library,
  MessageSquare,
  Mic,
  PenLine,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    path: '/',
    icon: LayoutDashboard,
    description: 'Overview and timed study sessions.',
  },
  {
    label: 'Writing',
    path: '/writing',
    icon: PenLine,
    description: 'Draft and review Task 1 and Task 2 responses with word counts.',
  },
  {
    label: 'Speaking',
    path: '/speaking',
    icon: Mic,
    description: 'Practice Part 1, 2, and 3 cue cards with preparation notes.',
  },
  {
    label: 'Reading',
    path: '/reading',
    icon: BookOpen,
    description: 'Run timed reading sessions and track mock test scores.',
  },
  {
    label: 'Listening',
    path: '/listening',
    icon: Headphones,
    description: 'Practice Parts 1–4 with audio scripts, replay controls, and answer checks.',
  },
  {
    label: 'Vocabulary',
    path: '/vocabulary',
    icon: Library,
    description: 'Organize topic-based words and monitor review progress.',
  },
  {
    label: 'Mock Exam',
    path: '/mock-exam',
    icon: ClipboardCheck,
    description: 'Take timed Reading and Writing mock exams with band scoring.',
  },
  {
    label: 'AI Chat',
    path: '/chat',
    icon: MessageSquare,
    description: 'Ask about grammar, idioms, collocations, and rewrites.',
  },
];

export const MODULE_ITEMS = NAV_ITEMS.filter((item) => item.path !== '/');
