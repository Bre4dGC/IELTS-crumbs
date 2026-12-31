import type { ListeningPart, ListeningPracticeItem } from '../types';

export const LISTENING_BANK: ListeningPracticeItem[] = [
  {
    id: 'listening-part-1-sports-centre',
    part: 1,
    title: 'Riverside Sports Centre Membership Enquiry',
    context:
      'A phone conversation between a receptionist and a new resident asking about membership options.',
    category: 'Everyday Dialogue',
    transcript: [
      {
        speaker: 'Receptionist',
        text: 'Good morning, Riverside Sports Centre. How can I help you today?',
      },
      {
        speaker: 'Caller',
        text: 'Hi, I just moved to the neighbourhood and I would like to join the gym and swimming pool.',
      },
      {
        speaker: 'Receptionist',
        text: 'Of course! We offer two main packages. Our Off-Peak pass is thirty-eight pounds a month, while the Full Access pass is fifty-two pounds. Oh, wait — starting this April, the Full Access pass includes a ten percent discount if you pay for six months upfront.',
      },
      {
        speaker: 'Caller',
        text: 'That sounds reasonable. What are the opening hours on weekdays?',
      },
      {
        speaker: 'Receptionist',
        text: 'Monday to Friday we open at six thirty in the morning and close at ten at night. On weekends, we open a little later at eight o’clock and close at seven.',
      },
      {
        speaker: 'Caller',
        text: 'Are there any beginner swimming sessions?',
      },
      {
        speaker: 'Receptionist',
        text: 'Yes, adult beginner lessons run every Tuesday evening from seven until eight in the small heated pool. You should bring a swim cap and a padlock for the lockers — towels can be rented at reception for two pounds.',
      },
      {
        speaker: 'Caller',
        text: 'Great, could I book a quick tour for this Thursday?',
      },
      {
        speaker: 'Receptionist',
        text: 'Certainly. My name is Hannah Miller, that’s M-I-L-L-E-R. Meet me near the bicycle racks by the east entrance at four thirty.',
      },
      {
        speaker: 'Caller',
        text: 'Perfect, thank you so much, Hannah. I will see you on Thursday.',
      },
    ],
    questions: [
      {
        id: 'l1-q1',
        type: 'blank',
        question: 'Monthly cost of the Off-Peak membership: £ ____',
        answer: '38',
        acceptedAnswers: ['38', 'thirty-eight', 'thirty eight', '£38'],
        explanation: 'The receptionist says the Off-Peak pass is thirty-eight pounds a month.',
      },
      {
        id: 'l1-q2',
        type: 'blank',
        question: 'Opening time on weekdays: ____ a.m.',
        answer: '6:30',
        acceptedAnswers: ['6:30', '6.30', 'six thirty', '6 30'],
        explanation: 'Monday to Friday the centre opens at six thirty in the morning.',
      },
      {
        id: 'l1-q3',
        type: 'mcq',
        question: 'When are adult beginner swimming lessons held?',
        options: [
          'A. Monday morning at 8:00',
          'B. Tuesday evening at 7:00',
          'C. Thursday afternoon at 4:30',
        ],
        answer: 'B',
        explanation: 'Adult beginner lessons run every Tuesday evening from seven until eight.',
      },
      {
        id: 'l1-q4',
        type: 'blank',
        question: 'Item members should bring for the lockers: a ____',
        answer: 'padlock',
        acceptedAnswers: ['padlock', 'a padlock', 'lock'],
        explanation: 'She recommends bringing a swim cap and a padlock for the lockers.',
      },
      {
        id: 'l1-q5',
        type: 'mcq',
        question: 'Where should the caller meet Hannah for the tour?',
        options: [
          'A. By the main car park',
          'B. Inside the heated pool',
          'C. Near the east entrance bicycle racks',
        ],
        answer: 'C',
        explanation: 'Hannah says to meet near the bicycle racks by the east entrance.',
      },
    ],
  },
  {
    id: 'listening-part-2-botanical-tour',
    part: 2,
    title: 'Harbour Botanical Gardens Audio Tour',
    context:
      'A guide introduces visitors to the layout, history, and afternoon workshops at a coastal botanical garden.',
    category: 'Everyday Monologue',
    transcript: [
      {
        speaker: 'Guide',
        text: 'Welcome to Harbour Botanical Gardens. Before you set off along the gravel paths, let me briefly explain what you can see today.',
      },
      {
        speaker: 'Guide',
        text: 'The gardens were originally opened in eighteen ninety-four by a local shipping merchant who collected rare ferns during his voyages across the Pacific.',
      },
      {
        speaker: 'Guide',
        text: 'Directly ahead of the ticket kiosk stands the Glass Conservatory. It is kept at a constant twenty-four degrees Celsius so tropical orchids can bloom all year round.',
      },
      {
        speaker: 'Guide',
        text: 'If you turn left past the ornamental pond, you will reach the Alpine Terrace. Please remember not to step onto the mossy stones, as several miniature plants there take over a decade to mature.',
      },
      {
        speaker: 'Guide',
        text: 'Families with children usually enjoy the Discovery Lawn on the western side, where there is a wooden play area and plenty of shaded picnic tables.',
      },
      {
        speaker: 'Guide',
        text: 'For lunch, the Courtyard Café serves hot soup and homemade pastries until three thirty. Visitors with dietary requirements will find clear labels on every counter.',
      },
      {
        speaker: 'Guide',
        text: 'Finally, at two o’clock this afternoon we are hosting a free forty-minute workshop on balcony herb gardening in the Old Greenhouse. Spaces are limited to sixteen participants, so collect a green wristband at the information desk if you wish to attend.',
      },
      {
        speaker: 'Guide',
        text: 'Enjoy your visit, and please return your audio handset before five thirty when the main gates lock.',
      },
    ],
    questions: [
      {
        id: 'l2-q1',
        type: 'blank',
        question: 'Year the gardens originally opened: ____',
        answer: '1894',
        acceptedAnswers: ['1894', 'eighteen ninety-four', 'eighteen ninety four'],
        explanation: 'The guide states the gardens originally opened in eighteen ninety-four.',
      },
      {
        id: 'l2-q2',
        type: 'blank',
        question: 'Temperature inside the Glass Conservatory: ____ °C',
        answer: '24',
        acceptedAnswers: ['24', 'twenty-four', 'twenty four'],
        explanation: 'It is maintained at a constant twenty-four degrees Celsius.',
      },
      {
        id: 'l2-q3',
        type: 'mcq',
        question: 'Why should visitors avoid stepping onto the stones at the Alpine Terrace?',
        options: [
          'A. They become slippery after rain',
          'B. Miniature plants there grow very slowly',
          'C. The area is closed for repairs',
        ],
        answer: 'B',
        explanation: 'Several miniature plants take over a decade to mature.',
      },
      {
        id: 'l2-q4',
        type: 'blank',
        question: 'Maximum number of participants for the herb workshop: ____',
        answer: '16',
        acceptedAnswers: ['16', 'sixteen'],
        explanation: 'Spaces are limited to sixteen participants.',
      },
      {
        id: 'l2-q5',
        type: 'mcq',
        question: 'What do visitors need to attend the afternoon workshop?',
        options: [
          'A. A green wristband from the information desk',
          'B. A printed café receipt',
          'C. Advance online payment',
        ],
        answer: 'A',
        explanation: 'The workshop is free, and attendees should collect a green wristband at the information desk.',
      },
    ],
  },
  {
    id: 'listening-part-3-cycling-study',
    part: 3,
    title: 'Urban Cycling Infrastructure Study',
    context:
      'Two university students discuss their survey findings and presentation plan with their tutor.',
    category: 'Academic Discussion',
    transcript: [
      {
        speaker: 'Daniel',
        text: 'Thanks for seeing us, Dr Patel. Maya and I finished analysing our commuter cycling survey from three local districts.',
      },
      {
        speaker: 'Dr Patel',
        text: 'Excellent. How many completed questionnaires did you end up with?',
      },
      {
        speaker: 'Maya',
        text: 'We initially hoped for five hundred, though after removing incomplete forms we had three hundred and forty valid responses.',
      },
      {
        speaker: 'Dr Patel',
        text: 'That is still a solid sample. What stood out as the biggest barrier to cycling regularly?',
      },
      {
        speaker: 'Daniel',
        text: 'Surprisingly, it was not the hilly terrain or unpredictable weather. Nearly sixty-two percent of respondents cited disconnected bike lanes near major junctions as their primary concern.',
      },
      {
        speaker: 'Maya',
        text: 'Yes, and secure workplace parking ranked second. Several people said they owned a bicycle but avoided riding to work because there was nowhere sheltered to lock it.',
      },
      {
        speaker: 'Dr Patel',
        text: 'Good distinction. In your seminar presentation next Wednesday, I suggest starting with a short comparison chart before moving into recommendations.',
      },
      {
        speaker: 'Daniel',
        text: 'Should we include the pilot project from Rotterdam as a case study?',
      },
      {
        speaker: 'Dr Patel',
        text: 'Definitely, but keep the case study under two minutes so you leave enough time for questions from the audience. Remember to email me your slide deck by Monday noon.',
      },
    ],
    questions: [
      {
        id: 'l3-q1',
        type: 'blank',
        question: 'Number of valid survey responses analysed: ____',
        answer: '340',
        acceptedAnswers: ['340', 'three hundred and forty', 'three hundred forty'],
        explanation: 'After removing incomplete forms, they had 340 valid responses.',
      },
      {
        id: 'l3-q2',
        type: 'mcq',
        question: 'What was the main barrier to cycling identified in the survey?',
        options: [
          'A. Hilly terrain',
          'B. Disconnected bike lanes near major junctions',
          'C. Unpredictable weather',
        ],
        answer: 'B',
        explanation: 'Nearly 62% of respondents cited disconnected bike lanes near major junctions.',
      },
      {
        id: 'l3-q3',
        type: 'blank',
        question: 'Percentage citing the main barrier: nearly ____%',
        answer: '62',
        acceptedAnswers: ['62', '62%', 'sixty-two', 'sixty two'],
        explanation: 'Daniel says nearly sixty-two percent cited disconnected bike lanes.',
      },
      {
        id: 'l3-q4',
        type: 'mcq',
        question: 'What does Dr Patel advise regarding the Rotterdam case study?',
        options: [
          'A. Remove it to focus on local data',
          'B. Keep it under two minutes',
          'C. Turn it into a handout instead of slides',
        ],
        answer: 'B',
        explanation: 'Dr Patel advises keeping the case study under two minutes to leave time for questions.',
      },
      {
        id: 'l3-q5',
        type: 'blank',
        question: 'Deadline to email the slide deck: ____ noon',
        answer: 'Monday',
        acceptedAnswers: ['monday', 'Monday'],
        explanation: 'Dr Patel asks them to email the slides by Monday noon.',
      },
    ],
  },
  {
    id: 'listening-part-4-hydrothermal-vents',
    part: 4,
    title: 'Deep-Sea Hydrothermal Vents',
    context:
      'A university marine biology lecture exploring ecosystems that thrive without sunlight.',
    category: 'Academic Lecture',
    transcript: [
      {
        speaker: 'Lecturer',
        text: 'Today we are examining one of the most remarkable discoveries in twentieth-century oceanography: hydrothermal vent ecosystems along the ocean floor.',
      },
      {
        speaker: 'Lecturer',
        text: 'Prior to nineteen seventy-seven, scientists assumed that complex life could not survive more than a few hundred metres below the surface, where sunlight completely disappears.',
      },
      {
        speaker: 'Lecturer',
        text: 'However, when researchers explored the Galapagos Rift using a submersible, they encountered thriving communities of giant tube worms, pale crabs, and dense clusters of mussels at depths exceeding two thousand five hundred metres.',
      },
      {
        speaker: 'Lecturer',
        text: 'These vents form near tectonic plate boundaries. Cold seawater seeps through cracks in the crust, gets heated by molten rock below to temperatures around four hundred degrees Celsius, and erupts back into the ocean rich in hydrogen sulphide.',
      },
      {
        speaker: 'Lecturer',
        text: 'Unlike surface food chains powered by photosynthesis, vent ecosystems rely on chemosynthesis. Specialized bacteria convert dissolved hydrogen sulphide into organic nutrients, forming the base of the entire food web.',
      },
      {
        speaker: 'Lecturer',
        text: 'Interestingly, the giant tube worms lack both a mouth and a digestive tract. Instead, they house billions of these bacteria inside a specialized internal organ called a trophosome.',
      },
      {
        speaker: 'Lecturer',
        text: 'Because vent sites can suddenly become dormant after decades of volcanic activity, conservationists warn that deep-sea mineral mining poses a severe threat to species found nowhere else on Earth.',
      },
    ],
    questions: [
      {
        id: 'l4-q1',
        type: 'blank',
        question: 'Year hydrothermal vent ecosystems were discovered: ____',
        answer: '1977',
        acceptedAnswers: ['1977', 'nineteen seventy-seven', 'nineteen seventy seven'],
        explanation: 'The lecturer contrasts assumptions made prior to 1977.',
      },
      {
        id: 'l4-q2',
        type: 'blank',
        question: 'Approximate temperature of heated vent water: ____ °C',
        answer: '400',
        acceptedAnswers: ['400', 'four hundred'],
        explanation: 'Seawater is heated to around four hundred degrees Celsius.',
      },
      {
        id: 'l4-q3',
        type: 'mcq',
        question: 'What energy process supports life around hydrothermal vents?',
        options: [
          'A. Photosynthesis',
          'B. Chemosynthesis',
          'C. Solar evaporation',
        ],
        answer: 'B',
        explanation: 'Vent ecosystems rely on chemosynthesis driven by specialized bacteria.',
      },
      {
        id: 'l4-q4',
        type: 'blank',
        question: 'Internal organ where tube worms store bacteria: ____',
        answer: 'trophosome',
        acceptedAnswers: ['trophosome', 'a trophosome'],
        explanation: 'The bacteria live inside a specialized organ called a trophosome.',
      },
      {
        id: 'l4-q5',
        type: 'mcq',
        question: 'Which human activity threatens hydrothermal vent species?',
        options: [
          'A. Coastal tourism',
          'B. Deep-sea mineral mining',
          'C. Offshore wind turbines',
        ],
        answer: 'B',
        explanation: 'Conservationists warn that deep-sea mineral mining threatens unique vent species.',
      },
    ],
  },
];

export function getRandomListeningPractice(
  part?: ListeningPart,
  excludeId?: string,
): ListeningPracticeItem {
  const pool = LISTENING_BANK.filter((item) => (part ? item.part === part : true));
  const candidates = pool.length > 0 ? pool : LISTENING_BANK;
  const filtered =
    candidates.length > 1 && excludeId
      ? candidates.filter((item) => item.id !== excludeId)
      : candidates;
  const index = Math.floor(Math.random() * filtered.length);
  return filtered[index] ?? LISTENING_BANK[0];
}

export function calculateListeningBand(correct: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  const scaled = Math.round((correct / total) * 40);
  if (scaled >= 39) return 9.0;
  if (scaled >= 37) return 8.5;
  if (scaled >= 35) return 8.0;
  if (scaled >= 32) return 7.5;
  if (scaled >= 30) return 7.0;
  if (scaled >= 26) return 6.5;
  if (scaled >= 23) return 6.0;
  if (scaled >= 18) return 5.5;
  if (scaled >= 16) return 5.0;
  if (scaled >= 13) return 4.5;
  if (scaled >= 10) return 4.0;
  if (scaled >= 8) return 3.5;
  if (scaled >= 6) return 3.0;
  if (scaled >= 4) return 2.5;
  return scaled > 0 ? 2.0 : 0;
}
