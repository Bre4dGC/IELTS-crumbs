import type { SpeakingCard } from '../types';

export const DEFAULT_SPEAKING_CARDS: SpeakingCard[] = [
  // Part 1: Familiar everyday topics
  {
    id: 'part1-1',
    part: 1,
    topic: 'Hometown and neighbourhood',
    questions: [
      'What kind of place is your hometown?',
      'What do you like most about living in your current neighbourhood?',
      'Has your hometown changed much over the last ten years?',
      'Would you recommend your hometown as a place to live for young people?',
    ],
  },
  {
    id: 'part1-2',
    part: 1,
    topic: 'Daily routine and time management',
    questions: [
      'Are you more productive in the morning or in the evening?',
      'Do you usually plan your day in advance?',
      'Is there any part of your daily routine you would like to change?',
      'How do you unwind after a busy day?',
    ],
  },
  {
    id: 'part1-3',
    part: 1,
    topic: 'Reading and podcasts',
    questions: [
      'Do you prefer reading books, articles, or listening to podcasts?',
      'What kinds of topics usually catch your interest?',
      'Did you read a lot when you were a child?',
      'Do you think electronic books will eventually replace printed ones?',
    ],
  },
  {
    id: 'part1-4',
    part: 1,
    topic: 'Work, study, and focus',
    questions: [
      'Do you prefer working or studying alone or with other people?',
      'What kind of environment helps you concentrate best?',
      'Do you take regular breaks when you study for a long time?',
      'What is the most enjoyable aspect of what you do every day?',
    ],
  },

  // Part 2: Long-turn cue cards (1 min prep, 2 min speaking)
  {
    id: 'part2-1',
    part: 2,
    topic: 'Describe a useful skill you learned outside school or university.',
    questions: [
      'What the skill is and when you learned it',
      'How you learned it and who helped you',
      'What difficulties you faced while practicing it',
      'Explain why this skill is important to you now',
    ],
  },
  {
    id: 'part2-2',
    part: 2,
    topic: 'Describe a memorable journey you made using public transport.',
    questions: [
      'Where you were travelling to and from',
      'What type of public transport you used',
      'What happened during the journey that made it stand out',
      'Explain how you felt about the experience overall',
    ],
  },
  {
    id: 'part2-3',
    part: 2,
    topic: 'Describe a piece of technology you find difficult or frustrating to use.',
    questions: [
      'What the device or application is',
      'How often you have to use it',
      'Why you find it confusing or frustrating',
      'Explain how you would improve its design',
    ],
  },
  {
    id: 'part2-4',
    part: 2,
    topic: 'Describe a quiet place where you like to spend time.',
    questions: [
      'Where this place is located',
      'How often you go there and who you go with',
      'What you usually do while you are there',
      'Explain why this place helps you feel calm or focused',
    ],
  },

  // Part 3: Abstract discussion questions
  {
    id: 'part3-1',
    part: 3,
    topic: 'Technology and human connection',
    questions: [
      'How has instant messaging changed the way people maintain friendships?',
      'Do you think online communities can ever replace face-to-face relationships?',
      'Should schools limit students use of smartphones during the school day?',
      'What communication skills might younger generations lose in a digital world?',
    ],
  },
  {
    id: 'part3-2',
    part: 3,
    topic: 'Urban design and public spaces',
    questions: [
      'Why are parks and green areas important in densely populated cities?',
      'Should city governments prioritize public transport over private cars?',
      'How does the design of a neighbourhood influence community trust?',
      'What challenges do rapidly growing cities face when housing new residents?',
    ],
  },
  {
    id: 'part3-3',
    part: 3,
    topic: 'Lifelong learning and modern careers',
    questions: [
      'Why do adults increasingly need to retrain throughout their careers?',
      'Are universities still the best preparation for most professions today?',
      'What responsibility do employers have to support employee education?',
      'How might automation reshape the types of skills societies value most?',
    ],
  },
  {
    id: 'part3-4',
    part: 3,
    topic: 'Environmental responsibility',
    questions: [
      'Who should bear greater responsibility for climate action: individuals or governments?',
      'How effective are financial incentives in encouraging greener habits?',
      'Do you think consumers are genuinely willing to pay more for sustainable goods?',
      'What role does education play in changing long-term attitudes toward waste?',
    ],
  },
];
