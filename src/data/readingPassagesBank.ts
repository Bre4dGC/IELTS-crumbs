import type { ReadingPassage } from '../types';

export const READING_PASSAGES_BANK: ReadingPassage[] = [
  {
    id: 'rp-urban-microclimates',
    title: 'The Architecture of Urban Microclimates',
    category: 'Environment',
    content: `Modern cities are measurably warmer than the rural landscapes surrounding them, a phenomenon climatologists refer to as the urban heat island effect. Dense clusters of asphalt roads, concrete facades, and dark rooftops absorb solar radiation throughout the afternoon and release it slowly after sunset. On calm summer nights, when open agricultural land cools rapidly, central business districts can remain up to four degrees Celsius warmer than villages only a few kilometres away. This thermal gap increases electricity demand for air conditioning and places measurable strain on older residents during prolonged heatwaves.

In recent decades, urban planners have started treating heat mitigation as core infrastructure rather than cosmetic landscaping. Interventions vary considerably depending on local climate, budget, and street geometry. Some municipalities mandate reflective white coatings on commercial flat roofs, which deflect incoming sunlight back into the atmosphere and reduce peak indoor cooling loads. Others invest in pocket parks, shaded pedestrian corridors, and permeable pavements that retain rainwater and allow gradual evaporation during dry spells.

Researchers emphasise, however, that no single measure solves the problem across an entire metropolis. Narrow historic quarters rarely offer sufficient width for mature tree canopies, while intensely reflective pavements can produce uncomfortable glare for residents in upper-storey apartments. Moreover, vegetation that performs well in temperate regions often demands unsustainable irrigation in arid climates, forcing city agencies to rethink planting lists around drought-tolerant native species.

The most durable results tend to emerge when local councils combine engineering standards with long-term ecological maintenance and clear incentives for private building owners. In Melbourne and Singapore, for example, developers who integrate vertical greenery or shaded public plazas receive faster planning approvals and modest floor-area bonuses. By aligning financial motivation with passive cooling design, these cities demonstrate that managing urban temperatures is as much a question of governance as of materials science.`,
    questions: [
      {
        id: 'um-q1',
        type: 'tfng',
        question: 'Central business districts cool faster after sunset than surrounding rural farmland.',
        answer: 'False',
        explanation: 'Paragraph 1 states open agricultural land cools rapidly while central districts remain up to four degrees warmer.',
      },
      {
        id: 'um-q2',
        type: 'tfng',
        question: 'Reflective white roof coatings help lower the energy required for indoor cooling.',
        answer: 'True',
        explanation: 'Paragraph 2 explains reflective coatings deflect sunlight and reduce peak indoor cooling loads.',
      },
      {
        id: 'um-q3',
        type: 'tfng',
        question: 'Singapore currently pays full construction costs for every private green roof.',
        answer: 'Not Given',
        explanation: 'The passage only mentions faster planning approvals and modest floor-area bonuses, not full cost coverage.',
      },
      {
        id: 'um-mcq1',
        type: 'mcq',
        question: 'According to the passage, why do dense cities remain warmer at night?',
        options: [
          'A. Urban surfaces absorb daytime solar heat and release it slowly.',
          'B. Underground metro lines heat the air across rural fields.',
          'C. Street lighting generates more heat than solar radiation.',
          'D. Coastal winds trap warm air above agricultural villages.',
        ],
        answer: 'A',
        explanation: 'Paragraph 1 states asphalt, concrete, and dark rooftops absorb solar radiation and release it slowly after sunset.',
      },
      {
        id: 'um-mcq2',
        type: 'mcq',
        question: 'Which limitation is mentioned regarding tree planting in historic neighbourhoods?',
        options: [
          'A. Trees always cause structural damage to reflective roofs.',
          'B. Narrow streets often lack enough space for mature canopies.',
          'C. Local councils ban trees near commercial properties.',
          'D. Shade trees raise electricity demand during summer.',
        ],
        answer: 'B',
        explanation: 'Paragraph 3 notes narrow historic quarters rarely offer sufficient width for mature tree canopies.',
      },
      {
        id: 'um-mcq3',
        type: 'mcq',
        question: 'What is the main point of the final paragraph?',
        options: [
          'A. Only materials science can solve urban overheating.',
          'B. Private developers resist all forms of passive cooling.',
          'C. Combining policy incentives with engineering brings lasting results.',
          'D. Melbourne has abandoned vertical greenery initiatives.',
        ],
        answer: 'C',
        explanation: 'Paragraph 4 highlights aligning engineering standards, ecological maintenance, and incentives for private owners.',
      },
      {
        id: 'um-q4',
        type: 'short',
        question: 'How much warmer can city centres stay at night compared to nearby villages?',
        answer: 'four degrees Celsius',
        explanation: 'Paragraph 1 notes central business districts can remain up to four degrees Celsius warmer.',
      },
      {
        id: 'um-q5',
        type: 'short',
        question: 'What visual discomfort can high-reflectance pavements cause for upper-storey residents?',
        answer: 'glare',
        explanation: 'Paragraph 3 states intensely reflective pavements can produce uncomfortable glare.',
      },
      {
        id: 'um-q6',
        type: 'short',
        question: 'What type of plants are cities in dry climates increasingly choosing?',
        answer: 'drought-tolerant native species',
        explanation: 'Paragraph 3 mentions rethinking planting lists around drought-tolerant native species.',
      },
    ],
  },
  {
    id: 'rp-sleep-memory',
    title: 'How Sleep Consolidates Human Memory',
    category: 'Health',
    content: `For much of the twentieth century, neuroscientists assumed that sleep functioned largely as an idle shutdown period for the tired brain. Today, brain-imaging tools and overnight electrode recordings paint a far more active picture. Rather than switching off, the sleeping mind runs coordinated electrical cycles that sort, stabilise, and connect newly acquired information from the preceding day.

During deep non-rapid eye movement sleep, often termed slow-wave sleep, the hippocampus rapidly replays recent memories to the neocortex. Think of the hippocampus as a fast but limited notebook that captures raw events throughout waking hours, while the neocortex acts as a vast long-term archive. Each burst of slow-wave activity strengthens specific neural pathways, gradually transferring fragile short-term traces into durable knowledge that is less vulnerable to interference.

Later in the night, rapid eye movement sleep takes on a complementary role. Instead of simply preserving exact facts, the brain links fresh memories to older experiences, distant concepts, and emotional context. Laboratory experiments consistently show that participants who obtain a full cycle of both deep and dream sleep perform better on creative problem-solving tasks than peers who remain awake for the same interval. Strikingly, even brief ninety-minute afternoon naps can produce measurable gains in motor skills such as typing sequences or playing musical passages.

These findings carry practical consequences for students and professionals alike. Pulling an all-night study session before an examination may cram temporary details into working memory, yet it disrupts the very biological process required to retrieve that material accurately under pressure. Spreading study across several consecutive days and protecting seven to nine hours of regular sleep yields markedly stronger recall than marathon revision sessions undertaken at the expense of rest.`,
    questions: [
      {
        id: 'sm-q1',
        type: 'tfng',
        question: 'Twentieth-century neuroscientists always knew sleep was highly active for memory sorting.',
        answer: 'False',
        explanation: 'Paragraph 1 states they assumed sleep functioned largely as an idle shutdown period.',
      },
      {
        id: 'sm-q2',
        type: 'tfng',
        question: 'During slow-wave sleep, information is transferred gradually from the hippocampus toward the neocortex.',
        answer: 'True',
        explanation: 'Paragraph 2 describes the hippocampus replaying recent memories to the neocortex during slow-wave sleep.',
      },
      {
        id: 'sm-q3',
        type: 'tfng',
        question: 'Ninety-minute naps are equally effective for every age group regardless of caffeine intake.',
        answer: 'Not Given',
        explanation: 'The text does not discuss age-group comparisons or caffeine intake.',
      },
      {
        id: 'sm-mcq1',
        type: 'mcq',
        question: 'In the passage analogy, what role does the neocortex play?',
        options: [
          'A. A fast notebook capturing brief daytime impressions.',
          'B. A vast archive storing long-term knowledge.',
          'C. A chemical switch that ends rapid eye movement.',
          'D. A filter blocking emotional context from memory.',
        ],
        answer: 'B',
        explanation: 'Paragraph 2 states the neocortex acts as a vast long-term archive.',
      },
      {
        id: 'sm-mcq2',
        type: 'mcq',
        question: 'What benefit is linked to completing both deep and dream sleep cycles?',
        options: [
          'A. Needing fewer than five hours of total rest.',
          'B. Stronger performance on creative problem-solving tasks.',
          'C. Complete immunity from examination anxiety.',
          'D. Instant mastery of unfamiliar foreign languages.',
        ],
        answer: 'B',
        explanation: 'Paragraph 3 says participants with full cycles perform better on creative problem-solving tasks.',
      },
      {
        id: 'sm-mcq3',
        type: 'mcq',
        question: 'Why does the author advise against all-night study sessions?',
        options: [
          'A. They permanently erase memories stored in childhood.',
          'B. They disrupt the biological process needed for reliable recall.',
          'C. Working memory stops functioning entirely after midnight.',
          'D. Afternoon naps completely replace overnight revision.',
        ],
        answer: 'B',
        explanation: 'Paragraph 4 explains cramming overnight disrupts the biological process required to retrieve material under pressure.',
      },
      {
        id: 'sm-q4',
        type: 'short',
        question: 'What metaphor does the passage use to describe the hippocampus?',
        answer: 'a notebook',
        explanation: 'Paragraph 2 says to think of the hippocampus as a fast but limited notebook.',
      },
      {
        id: 'sm-q5',
        type: 'short',
        question: 'Which stage of sleep links new memories with older experiences and creative insight?',
        answer: 'rapid eye movement sleep',
        explanation: 'Paragraph 3 attributes linking fresh memories to older experiences and concepts to rapid eye movement sleep.',
      },
      {
        id: 'sm-q6',
        type: 'short',
        question: 'How many hours of regular sleep are recommended for stronger recall?',
        answer: 'seven to nine hours',
        explanation: 'Paragraph 4 advises protecting seven to nine hours of regular sleep.',
      },
    ],
  },
  {
    id: 'rp-modular-credentials',
    title: 'From Apprenticeships to Modular Credentials',
    category: 'Education & Work',
    content: `Throughout modern economic history, the structure of education has mirrored the pace of industrial change. During the nineteenth century, craft guilds and formal apprenticeships prepared workers for specialised trades that remained largely unchanged across an entire lifetime. As twentieth-century corporations expanded, universities stepped into the foreground, awarding multi-year degrees designed to certify broad analytical maturity before a graduate entered the labour market.

Today, rapid shifts in software, healthcare, and green manufacturing have placed pressure on that front-loaded model. A single undergraduate qualification completed at age twenty-two rarely equips an employee to navigate forty years of evolving tools and regulatory standards. In response, employers and academic institutions are experimenting with modular credentials, often called micro-credentials: compact, assessed courses focused on one verifiable competency such as clinical data auditing or solar-grid maintenance.

Supporters argue that modular learning lowers financial barriers and allows mid-career adults to update their capabilities without leaving full-time employment. Furthermore, stackable certificates let learners assemble tailored pathways that match real regional job shortages. Critics, however, caution that over-emphasis on narrow technical badges risks eroding the broader critical thinking, ethical judgement, and writing depth cultivated by traditional degree programmes. Without transparent quality standards, hiring managers may also struggle to distinguish rigorous assessments from superficial online completions.

Consequently, many policy analysts favour a hybrid model rather than replacing degrees outright. Under this approach, foundational education continues to build enduring intellectual habits, while verified short modules supply timely practical agility across a career. The long-term credibility of modular credentials will ultimately depend on independent accreditation and genuine collaboration between universities, professional bodies, and industry employers.`,
    questions: [
      {
        id: 'mc-q1',
        type: 'tfng',
        question: 'Nineteenth-century apprenticeships trained people for trades that evolved rapidly every year.',
        answer: 'False',
        explanation: 'Paragraph 1 notes those trades remained largely unchanged across an entire lifetime.',
      },
      {
        id: 'mc-q2',
        type: 'tfng',
        question: 'Micro-credentials allow working adults to build targeted skills without resigning from their jobs.',
        answer: 'True',
        explanation: 'Paragraph 3 states they allow mid-career adults to update capabilities without leaving full-time employment.',
      },
      {
        id: 'mc-q3',
        type: 'tfng',
        question: 'Most universities worldwide have stopped offering traditional three-year degrees since 2020.',
        answer: 'Not Given',
        explanation: 'No claim about universities abandoning traditional degrees appears in the passage.',
      },
      {
        id: 'mc-mcq1',
        type: 'mcq',
        question: 'Why did twentieth-century universities expand their role in career preparation?',
        options: [
          'A. Craft guilds became illegal across industrial nations.',
          'B. Expanding corporations sought broad analytical maturity in graduates.',
          'C. Employees changed careers every twelve months.',
          'D. Modular online courses replaced classroom teaching.',
        ],
        answer: 'B',
        explanation: 'Paragraph 1 states universities awarded degrees to certify broad analytical maturity as corporations expanded.',
      },
      {
        id: 'mc-mcq2',
        type: 'mcq',
        question: 'Which risk do critics associate with focusing too heavily on short technical badges?',
        options: [
          'A. Universities would close all science laboratories.',
          'B. Broad critical thinking and writing depth could decline.',
          'C. Regional job shortages would immediately double.',
          'D. Learners would lose access to clinical software.',
        ],
        answer: 'B',
        explanation: 'Paragraph 3 warns over-emphasis risks eroding broader critical thinking, ethical judgement, and writing depth.',
      },
      {
        id: 'mc-mcq3',
        type: 'mcq',
        question: 'What approach do many policy analysts recommend for the future?',
        options: [
          'A. Eliminating undergraduate education altogether.',
          'B. Returning exclusively to nineteenth-century guilds.',
          'C. Combining foundational degrees with accredited short modules.',
          'D. Letting employers reject all external certificates.',
        ],
        answer: 'C',
        explanation: 'Paragraph 4 states analysts favour a hybrid model uniting foundational education and verified short modules.',
      },
      {
        id: 'mc-q4',
        type: 'short',
        question: 'What term describes compact courses focused on one verifiable competency?',
        answer: 'micro-credentials',
        explanation: 'Paragraph 2 introduces the term micro-credentials (also modular credentials).',
      },
      {
        id: 'mc-q5',
        type: 'short',
        question: 'Which challenge do hiring managers face when quality standards are unclear?',
        answer: 'distinguishing rigorous assessments',
        explanation: 'Paragraph 3 notes managers may struggle to distinguish rigorous assessments from superficial completions.',
      },
      {
        id: 'mc-q6',
        type: 'short',
        question: 'What ensures the long-term credibility of modular credentials according to the final paragraph?',
        answer: 'independent accreditation',
        explanation: 'Paragraph 4 points to independent accreditation and collaboration between universities, professional bodies, and employers.',
      },
    ],
  },
  {
    id: 'rp-undersea-cables',
    title: 'The Hidden Geography of Undersea Fibre Cables',
    category: 'Technology',
    content: `Despite the popular metaphor of data living in an ethereal cloud, nearly ninety-eight percent of intercontinental internet traffic travels beneath the ocean inside slender glass fibres. Each submarine cable is roughly the thickness of a garden hose along deep abyssal plains, containing hair-thin optical strands wrapped in steel armour, copper conductors, and waterproof polyethylene. Powered by high-voltage feed equipment on distant shores, tiny lasers pulse digital information across oceans at close to two-thirds the speed of light.

Unlike satellites, which orbit far above Earth and handle only a modest fraction of global bandwidth, subsea fibre offers lower latency and far greater carrying capacity at lower cost per gigabyte. Yet laying a cable across thousands of kilometres demands extraordinary precision. Survey vessels first map underwater canyons, volcanic ridges, and tectonic fault zones to select the safest corridor. In shallow coastal waters, where heavy trawler nets and dragging anchors pose constant hazards, engineers deploy armoured ploughs that bury the cable beneath the seabed.

Even with careful routing, roughly one hundred cable faults occur worldwide each year, the vast majority caused by accidental human fishing and shipping activity rather than natural disasters. When a line breaks, specialised repair ships sail to the damaged coordinates, haul the severed ends onto the deck using grappling hooks, splice microscopic glass fibres by hand, and lower the mended loop back into the sea. During major outages, operators reroute traffic automatically through backup corridors so ordinary users rarely notice more than a fleeting slowdown.

Because modern banking, scientific research, and cloud communication rely on this quiet infrastructure, governments increasingly regard submarine routes as critical strategic assets. Expanding redundancy through newly diversified landings in Africa, Southeast Asia, and Latin America reduces regional vulnerability while closing persistent gaps in global digital access.`,
    questions: [
      {
        id: 'uc-q1',
        type: 'tfng',
        question: 'Satellites currently carry the vast majority of intercontinental internet data.',
        answer: 'False',
        explanation: 'Paragraph 1 states nearly ninety-eight percent travels through undersea fibre cables, and paragraph 2 says satellites carry only a modest fraction.',
      },
      {
        id: 'uc-q2',
        type: 'tfng',
        question: 'Most submarine cable faults are triggered by accidental human maritime activity.',
        answer: 'True',
        explanation: 'Paragraph 3 notes the vast majority are caused by accidental fishing and shipping activity.',
      },
      {
        id: 'uc-q3',
        type: 'tfng',
        question: 'Repair ships use autonomous underwater robots to complete every glass-fibre splice.',
        answer: 'Not Given',
        explanation: 'The passage says crews haul severed ends onto the deck and splice fibres by hand; it does not mention autonomous robots.',
      },
      {
        id: 'uc-mcq1',
        type: 'mcq',
        question: 'What advantage does subsea fibre have over satellites according to paragraph 2?',
        options: [
          'A. It requires no landing equipment on shore.',
          'B. It delivers lower latency and higher capacity at lower unit cost.',
          'C. It is completely immune to fishing nets.',
          'D. It travels faster than the speed of light.',
        ],
        answer: 'B',
        explanation: 'Paragraph 2 cites lower latency, greater carrying capacity, and lower cost per gigabyte.',
      },
      {
        id: 'uc-mcq2',
        type: 'mcq',
        question: 'Why do users seldom experience total outages during a single cable break?',
        options: [
          'A. Operators automatically reroute traffic through backup corridors.',
          'B. Repair ships splice cables within five minutes.',
          'C. Banking data switches permanently to paper records.',
          'D. Coastal ploughs immediately seal broken glass strands.',
        ],
        answer: 'A',
        explanation: 'Paragraph 3 notes operators reroute traffic automatically through backup corridors.',
      },
      {
        id: 'uc-mcq3',
        type: 'mcq',
        question: 'Why are new cable landings being diversified across more continents?',
        options: [
          'A. To reduce regional vulnerability and expand digital access.',
          'B. To retire deep-sea optical fibres in favour of copper.',
          'C. To avoid mapping underwater canyons.',
          'D. To restrict scientific research to local networks.',
        ],
        answer: 'A',
        explanation: 'Paragraph 4 states diversified landings reduce regional vulnerability and close gaps in global digital access.',
      },
      {
        id: 'uc-q4',
        type: 'short',
        question: 'What everyday object is compared in thickness to a deep-ocean fibre cable?',
        answer: 'a garden hose',
        explanation: 'Paragraph 1 compares the cable thickness to a garden hose.',
      },
      {
        id: 'uc-q5',
        type: 'short',
        question: 'Why are cables buried beneath the seabed near coastal areas?',
        answer: 'trawler nets and anchors',
        explanation: 'Paragraph 2 cites heavy trawler nets and dragging anchors as constant hazards in shallow waters.',
      },
      {
        id: 'uc-q6',
        type: 'short',
        question: 'How many submarine cable faults happen globally in a typical year?',
        answer: 'roughly one hundred',
        explanation: 'Paragraph 3 states roughly one hundred cable faults occur worldwide each year.',
      },
    ],
  },
];

export function getRandomReadingPassage(excludeId?: string): ReadingPassage {
  let pool = READING_PASSAGES_BANK;
  if (excludeId && pool.length > 1) {
    pool = pool.filter((item) => item.id !== excludeId);
  }
  return pool[Math.floor(Math.random() * pool.length)] ?? READING_PASSAGES_BANK[0];
}
