import type {
  EssayTaskType,
  WritingPromptCategory,
  WritingPromptItem,
} from '../types';

export const WRITING_PROMPT_CATEGORIES: WritingPromptCategory[] = [
  'Technology',
  'Environment',
  'Education',
  'Work',
  'Health',
  'Society',
];

export const WRITING_PROMPTS_BANK: WritingPromptItem[] = [
  // Task 2 — Technology (3)
  {
    id: 't2-tech-1',
    taskType: 'Task 2',
    category: 'Technology',
    prompt:
      'Some people believe that artificial intelligence will create more jobs than it destroys, while others argue it will lead to widespread unemployment. Discuss both views and give your own opinion.',
  },
  {
    id: 't2-tech-2',
    taskType: 'Task 2',
    category: 'Technology',
    prompt:
      'Instant messaging and social media have made it easier to stay in touch, yet many adults report feeling lonelier than ever. Why is this happening, and what solutions could address this problem?',
  },
  {
    id: 't2-tech-3',
    taskType: 'Task 2',
    category: 'Technology',
    prompt:
      'Governments should strictly regulate the collection of personal data by technology companies, even if it slows down innovation. To what extent do you agree or disagree?',
  },

  // Task 2 — Environment (3)
  {
    id: 't2-env-1',
    taskType: 'Task 2',
    category: 'Environment',
    prompt:
      'Many people believe individuals should change their daily habits to protect the environment, whereas others think only governments and large corporations can make a real difference. Discuss both views and give your own opinion.',
  },
  {
    id: 't2-env-2',
    taskType: 'Task 2',
    category: 'Environment',
    prompt:
      'In many cities, air pollution continues to rise despite investment in public transport. What are the main causes of this issue, and what measures could governments take to reduce urban emissions?',
  },
  {
    id: 't2-env-3',
    taskType: 'Task 2',
    category: 'Environment',
    prompt:
      'Increasing the price of petrol is often suggested as the best way to solve traffic congestion and environmental damage. To what extent do you agree or disagree?',
  },

  // Task 2 — Education (3)
  {
    id: 't2-edu-1',
    taskType: 'Task 2',
    category: 'Education',
    prompt:
      'Universities should focus primarily on practical career skills rather than academic theory and general knowledge. To what extent do you agree or disagree?',
  },
  {
    id: 't2-edu-2',
    taskType: 'Task 2',
    category: 'Education',
    prompt:
      'Some educators argue that online learning platforms can fully replace traditional classroom teaching for adult learners. Do the advantages of online education outweigh the disadvantages?',
  },
  {
    id: 't2-edu-3',
    taskType: 'Task 2',
    category: 'Education',
    prompt:
      'In some countries, secondary school students are required to study a foreign language for several years, while others believe that time should be spent on science and coding. Discuss both views and give your own opinion.',
  },

  // Task 2 — Work (3)
  {
    id: 't2-work-1',
    taskType: 'Task 2',
    category: 'Work',
    prompt:
      'More companies now allow employees to work remotely for part or all of the week. Do the advantages of remote work outweigh the disadvantages for both employers and staff?',
  },
  {
    id: 't2-work-2',
    taskType: 'Task 2',
    category: 'Work',
    prompt:
      'Some people stay in the same career for their entire working life, while others switch jobs and industries several times. What are the benefits and drawbacks of changing careers frequently?',
  },
  {
    id: 't2-work-3',
    taskType: 'Task 2',
    category: 'Work',
    prompt:
      'Long working hours are widely viewed as a barrier to productivity and family life. Should governments introduce a legal four-day working week? Give reasons for your answer.',
  },

  // Task 2 — Health (3)
  {
    id: 't2-health-1',
    taskType: 'Task 2',
    category: 'Health',
    prompt:
      'Some experts argue that governments should spend more money on preventing illness through public health campaigns than on treating patients in hospitals. To what extent do you agree or disagree?',
  },
  {
    id: 't2-health-2',
    taskType: 'Task 2',
    category: 'Health',
    prompt:
      'In many nations, rates of obesity and lifestyle-related diseases have increased sharply over the past twenty years. What are the primary causes, and how can society encourage healthier habits?',
  },
  {
    id: 't2-health-3',
    taskType: 'Task 2',
    category: 'Health',
    prompt:
      'High taxes on sugary drinks and ultra-processed foods are unfair to low-income households. To what extent do you agree or disagree?',
  },

  // Task 2 — Society (3)
  {
    id: 't2-soc-1',
    taskType: 'Task 2',
    category: 'Society',
    prompt:
      'In many major cities, the cost of housing has risen far faster than average incomes. What problems does this trend create for society, and what solutions should governments consider?',
  },
  {
    id: 't2-soc-2',
    taskType: 'Task 2',
    category: 'Society',
    prompt:
      'As populations grow older in many developed countries, the number of retired people is increasing rapidly. Is this demographic shift a positive or negative development?',
  },
  {
    id: 't2-soc-3',
    taskType: 'Task 2',
    category: 'Society',
    prompt:
      'Some people believe public libraries are no longer necessary because most information is freely available online. Others argue libraries remain vital community spaces. Discuss both views and give your own opinion.',
  },

  // Task 1 — Academic prompts across all 6 categories (6)
  {
    id: 't1-tech-1',
    taskType: 'Task 1',
    category: 'Technology',
    prompt:
      'The line graph shows the percentage of households in three European countries with high-speed internet access between 2005 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    visual: {
      type: 'line',
      title: 'Households with high-speed internet access (2005–2025)',
      unit: '%',
      labels: ['2005', '2010', '2015', '2020', '2025'],
      series: [
        { name: 'Sweden', values: [38, 64, 82, 91, 96] },
        { name: 'Germany', values: [24, 52, 70, 84, 92] },
        { name: 'Italy', values: [12, 31, 49, 68, 81] },
      ],
    },
  },
  {
    id: 't1-env-1',
    taskType: 'Task 1',
    category: 'Environment',
    prompt:
      'The bar chart compares the proportion of electricity generated from renewable sources in five countries in 2010 and 2022. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    visual: {
      type: 'bar',
      title: 'Share of electricity from renewable sources (2010 vs 2022)',
      unit: '%',
      labels: ['Norway', 'Brazil', 'Spain', 'Germany', 'Japan'],
      series: [
        { name: '2010', values: [96, 84, 33, 17, 10] },
        { name: '2022', values: [98, 88, 47, 46, 22] },
      ],
    },
  },
  {
    id: 't1-edu-1',
    taskType: 'Task 1',
    category: 'Education',
    prompt:
      'The table illustrates the number of international students enrolled in four university faculties in Australia in 2015, 2019, and 2023. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    visual: {
      type: 'table',
      title: 'International student enrolments by faculty in Australia',
      unit: 'students',
      columns: ['2015', '2019', '2023'],
      rows: [
        { label: 'Business & Management', values: ['42,300', '56,800', '59,400'] },
        { label: 'Information Technology', values: ['24,100', '39,500', '48,900'] },
        { label: 'Engineering', values: ['21,400', '27,200', '25,600'] },
        { label: 'Health Sciences', values: ['15,800', '22,900', '31,200'] },
      ],
    },
  },
  {
    id: 't1-work-1',
    taskType: 'Task 1',
    category: 'Work',
    prompt:
      'The pie charts show the distribution of working hours across five sectors (office-based, remote, hybrid, shift work, and freelance) in one metropolitan region in 2014 and 2024. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    visual: {
      type: 'pie',
      title: 'Distribution of working hours by work arrangement',
      unit: '%',
      charts: [
        {
          label: '2014',
          slices: [
            { label: 'Office-based', value: 58 },
            { label: 'Shift work', value: 22 },
            { label: 'Freelance', value: 10 },
            { label: 'Hybrid', value: 6 },
            { label: 'Remote', value: 4 },
          ],
        },
        {
          label: '2024',
          slices: [
            { label: 'Office-based', value: 31 },
            { label: 'Hybrid', value: 27 },
            { label: 'Shift work', value: 19 },
            { label: 'Remote', value: 13 },
            { label: 'Freelance', value: 10 },
          ],
        },
      ],
    },
  },
  {
    id: 't1-health-1',
    taskType: 'Task 1',
    category: 'Health',
    prompt:
      'The line graph displays average weekly minutes of moderate physical activity across four age groups in Canada from 2000 to 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    visual: {
      type: 'line',
      title: 'Weekly moderate physical activity by age group (Canada)',
      unit: ' min',
      labels: ['2000', '2005', '2010', '2015', '2020'],
      series: [
        { name: '18–29', values: [215, 205, 198, 204, 190] },
        { name: '30–49', values: [165, 158, 162, 174, 182] },
        { name: '50–64', values: [130, 140, 152, 168, 179] },
        { name: '65+', values: [88, 96, 112, 128, 145] },
      ],
    },
  },
  {
    id: 't1-soc-1',
    taskType: 'Task 1',
    category: 'Society',
    prompt:
      'The two maps show the redevelopment of a coastal town centre between 1995 and the present day, including changes to housing, green spaces, and transport links. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    visual: {
      type: 'maps',
      title: 'Coastal town centre redevelopment (1995 vs Present)',
      maps: [
        {
          label: '1995',
          zones: [
            { label: 'Sea', kind: 'water', x: 0, y: 0, w: 320, h: 42 },
            { label: 'Harbour', kind: 'water', x: 18, y: 42, w: 92, h: 30 },
            { label: 'Old Factory', kind: 'building', x: 18, y: 88, w: 108, h: 52 },
            { label: 'Car Park', kind: 'plaza', x: 142, y: 88, w: 72, h: 52 },
            { label: 'Shops', kind: 'building', x: 230, y: 88, w: 74, h: 52 },
            { label: 'Main Road', kind: 'road', x: 0, y: 152, w: 320, h: 16 },
            { label: 'Houses', kind: 'building', x: 18, y: 178, w: 132, h: 32 },
            { label: 'Small Park', kind: 'park', x: 166, y: 178, w: 68, h: 32 },
            { label: 'Bus Stop', kind: 'plaza', x: 248, y: 178, w: 56, h: 32 },
          ],
        },
        {
          label: 'Present Day',
          zones: [
            { label: 'Sea', kind: 'water', x: 0, y: 0, w: 320, h: 42 },
            { label: 'Promenade', kind: 'plaza', x: 18, y: 42, w: 286, h: 28 },
            { label: 'Cultural Centre', kind: 'building', x: 18, y: 84, w: 108, h: 54 },
            { label: 'Pedestrian Plaza', kind: 'plaza', x: 142, y: 84, w: 72, h: 54 },
            { label: 'Cafes & Retail', kind: 'building', x: 230, y: 84, w: 74, h: 54 },
            { label: 'Main Road (Traffic-calmed)', kind: 'road', x: 0, y: 150, w: 320, h: 16 },
            { label: 'Apartments', kind: 'building', x: 18, y: 176, w: 104, h: 34 },
            { label: 'Expanded Park', kind: 'park', x: 134, y: 176, w: 98, h: 34 },
            { label: 'Train Station', kind: 'building', x: 244, y: 176, w: 60, h: 34 },
          ],
        },
      ],
    },
  },
];

export function getRandomWritingPrompt(
  taskType?: EssayTaskType,
  category?: WritingPromptCategory,
  excludeId?: string,
): WritingPromptItem {
  let pool = WRITING_PROMPTS_BANK;

  if (taskType) {
    pool = pool.filter((item) => item.taskType === taskType);
  }
  if (category) {
    const byCategory = pool.filter((item) => item.category === category);
    if (byCategory.length > 0) {
      pool = byCategory;
    }
  }
  if (excludeId && pool.length > 1) {
    pool = pool.filter((item) => item.id !== excludeId);
  }

  return pool[Math.floor(Math.random() * pool.length)] ?? WRITING_PROMPTS_BANK[0];
}
