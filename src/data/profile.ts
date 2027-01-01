/**
 * Single source of truth for the site. The page, /llms.txt, /resume.json,
 * JSON-LD, the "Ask Lucy" box and the curl card are all generated from it.
 *
 * - Facts come from the resume PDF.
 * - `todo` marks text the resume does not support. It is never published;
 *   the build prints every TODO that remains.
 */

export interface CaseStudy {
  id: string;
  title: string;
  status: 'Shipped' | 'Designed';
  summary: string;
  context: string;
  decision: string;
  tradeOff: string;
  whereItBreaks: string;
  atTenX: string;
  todo: string[];
}

export const profile = {
  name: 'Mohan Tagore R',
  title: 'Lead Backend & Platform Engineer',
  location: 'Bengaluru, India',
  pitch:
    'I build backend platforms from zero, keep them fast and reliable in production, and lead the teams behind them.',
  summary:
    'Lead backend and platform engineer with 12 years of experience in Java and Spring Boot across agri-tech, insurance and healthcare. Founding engineering lead of an agri-tech e-commerce platform that went from zero to 400K+ registered farmers.',
  about: [
    "I've spent 12 years building backend systems across healthcare, insurance and agri-tech. I started by moving healthcare services from SOAP to REST, went on to turn around critical insurance systems, and now lead engineering on a platform I took from zero to 400K+ registered farmers.",
    'My work covers architecture, production and people. I choose the trade-offs, lead the incident response, and own hiring, code reviews and engineering standards for the team.',
    'I also build AI-powered internal tools that put live data in front of business teams.',
  ],

  /** What Lucy says. Written for the ear: spell numbers out and keep sentences short. */
  lucy: [
    {
      topic: 'Intro',
      lines: [
        "Hi, I'm Lucy, Mohan's voice guide.",
        'Mohan is a lead backend and platform engineer in Bengaluru, with 12 years of experience building backend systems.',
        'As founding engineering lead, Mohan took an agri-tech platform from zero to over 400,000 registered farmers.',
        'Before that, Mohan rebuilt a key insurance module, cutting failures from about 30 percent to about 1 percent, and grew to lead 20 engineers.',
        'Mohan is open to Staff Engineer, Tech Lead and hands-on Engineering Lead roles.',
      ],
    },
    {
      topic: 'Career',
      lines: [
        'Mohan started at Accenture in 2014, and led the technical execution of moving over 100 SOAP services to REST with zero downtime.',
        'In 2019 Mohan joined Go Digit General Insurance, and was promoted to Lead Engineer in 2022.',
        'Since 2023 Mohan has been at Zuari FarmHub, first as Team Lead and now as Senior Team Lead.',
      ],
    },
    {
      topic: 'Architecture',
      lines: [
        'Mohan chose a modular monolith first, so a lean team could ship quickly.',
        'Only the bursty work, notifications and events, was split out, so campaigns would not slow down checkout.',
        'Mohan then designed a target architecture for ten times the scale, with a phased roadmap to reach it.',
      ],
    },
    {
      topic: 'Leadership',
      lines: [
        'Mohan leads a team of 10 across backend, React Native and web, and owns hiring, planning and code reviews.',
        'At Go Digit, Mohan grew to lead 20 engineers and mentored people from freshers to senior level.',
        'When production breaks, Mohan leads the response, from triage to post-mortem.',
      ],
    },
  ],

  /**
   * Set answers for questions that keyword search gets wrong. Checked first, in order.
   * Write phrases as if asked to you: "Mohan", "he", "she" and "they" all become "you".
   * End a phrase with $ to match only at the end of the question.
   */
  lucyAnswers: [
    {
      phrases: [
        'leaving', 'leave your', 'switch jobs', 'changing jobs', 'looking for a change', 'salary', 'ctc', 'compensation',
        'notice period', 'weakness', 'weaknesses', 'relocate', 'relocation', 'remote', 'visa',
      ],
      lines: ["That's one to ask Mohan directly. I only know what's in the resume."],
      href: '#contact',
    },
    {
      phrases: ['about yourself', 'about you$', 'who are you', 'who is you', 'introduce yourself', 'introduce you', 'your background'],
      lines: [
        "I'm Lucy, a scripted voice guide. Here's the short version on Mohan.",
        'Mohan is a lead backend and platform engineer in Bengaluru, with 12 years of experience building backend systems.',
        'As founding engineering lead, Mohan took an agri-tech platform from zero to over 400,000 registered farmers.',
      ],
      href: '#about',
    },
    {
      phrases: ['hire you', 'hiring you', 'why you$', 'stand out', 'strength', 'strengths', 'good fit', 'biggest achievement', 'proudest'],
      lines: [
        'Three results stand out.',
        'Mohan took an agri-tech platform from zero to over 400,000 registered farmers, with 95th percentile API latency under 300 milliseconds.',
        'At Go Digit, Mohan rebuilt an insurance module and cut failures from about 30 percent to about 1 percent.',
        'And Mohan has led teams of up to 20 engineers.',
      ],
      href: '#impact',
    },
    {
      phrases: ['you scale', 'scale the', 'scale it', 'scale this', 'scaling', '10x', 'ten times'],
      lines: [
        'Mohan designed a target architecture for ten times the scale, with a phased roadmap instead of a rewrite.',
        'It uses autoscaling on AWS, a transactional outbox, event-driven integration, read replicas and automated rollback.',
      ],
      href: '#ten-x-architecture',
    },
    {
      phrases: ['speak', 'spoken', 'mother tongue', 'native language'],
      lines: ['Mohan speaks Telugu, English, Tamil, Kannada and some Hindi. Telugu is the native language.'],
      href: '#about',
    },
  ],

  status: 'All systems operational · Open to Staff / Tech Lead roles',
  targetRoles: ['Staff Engineer', 'Tech Lead', 'Engineering Lead (hands-on)'],

  links: {
    email: 'mohantagorer@gmail.com',
    linkedin: 'https://www.linkedin.com/in/mohan-tagore-r',
    github: 'https://github.com/mohan-tagore-r',
    resume: '/Mohan_Tagore_R_Resume.pdf',
  },

  /** Before/after values are real. Single values get no sparkline, so no trend is implied. */
  impact: [
    { value: '400K+', label: 'registered farmers', note: 'Platform taken from 0 to 1, across 4 Indian states' },
    { value: '< 300 ms', label: 'p95 API latency', note: 'Agri-tech e-commerce platform' },
    {
      value: '~30% → ~1%',
      label: 'transaction failures and bugs',
      note: 'Insurance policy endorsement rebuild',
      series: [30, 1],
    },
    { value: '60K+', label: 'monthly active users', note: '~7K daily active users' },
    { value: '12 yrs', label: 'uptime', note: 'Building backend systems since 2014' },
    { value: '100+', label: 'SOAP services moved to REST', note: 'Zero-downtime cutover' },
    { value: '20', label: 'engineers, largest team led', note: 'In insurance. Currently leading 10' },
  ] as { value: string; label: string; note: string; series?: [number, number] }[],

  experience: [
    {
      company: 'Zuari FarmHub',
      descriptor: 'An agri-tech e-commerce platform (part of a large agri-retail group)',
      start: '2023-06',
      end: null,
      spans: [
        { role: 'Senior Team Lead', start: '2025-04', end: null },
        { role: 'Team Lead', start: '2023-06', end: '2025-03' },
      ],
      highlights: [
        'Founding engineering lead: took the platform from zero to 400K+ registered farmers (60K+ monthly, ~7K daily active users) across 4 states, with p95 API latency under 300 ms.',
        'Chose a modular monolith with extracted notification and events services, so a lean team could ship fast and campaigns would not slow checkout.',
        'Designed the 10× target architecture and a phased migration roadmap.',
        'Architected an event-driven notification pipeline on RabbitMQ to absorb campaign bursts.',
        'Lead production incident response end to end: triage, mitigation, root-cause analysis and post-mortems.',
        'Built AI-powered internal tools: read-only, OAuth-secured MCP connectors for business dashboards, and a marketing analytics tool (beta).',
        'Lead a team of 10 across backend, React Native and web, owning hiring, planning, code reviews and engineering standards.',
      ],
    },
    {
      company: 'Go Digit General Insurance',
      descriptor: 'General insurance',
      start: '2019-11',
      end: '2023-06',
      spans: [
        { role: 'Lead Engineer', start: '2022-03', end: '2023-06' },
        { role: 'Senior Software Engineer', start: '2019-11', end: '2022-02' },
      ],
      highlights: [
        'Rebuilt the policy endorsement module, cutting transaction failures and bugs from ~30% to ~1% with daily deployments; promoted to lead it as a result.',
        'Took over a critical vehicle pre-inspection platform and stabilised its workflows to near bug-free using Drools and Camunda BPMN.',
        'Built a reusable in-memory caching library to speed up policy lookups.',
        'Built APIs to stream vehicle inspection videos for remote underwriting review.',
        'Owned 5 microservices in a 200+ service ecosystem, using distributed tracing to find and fix failures quickly.',
        'Grew to lead 20 engineers, mentoring from freshers to senior level, and set up a tech ops team from scratch.',
      ],
    },
    {
      company: 'Accenture',
      descriptor: 'US health and public sector applications',
      start: '2014-09',
      end: '2019-08',
      // The resume gives one date range for both titles, so this is one span.
      spans: [
        {
          role: 'Associate Software Engineer → Application Development Senior Analyst',
          start: '2014-09',
          end: '2019-08',
        },
      ],
      highlights: [
        'Led technical execution of the migration of 100+ SOAP services to REST using Apache CXF and Java, with a zero-downtime cutover.',
        'Extracted and migrated business logic from legacy database, middleware and rules-engine systems to a Java-based stack.',
        'Resolved production issues in HIPAA-compliant distributed healthcare systems.',
      ],
    },
  ],

  caseStudies: [
    {
      id: 'modular-monolith',
      title: 'From zero: why a modular monolith first',
      status: 'Shipped',
      summary: 'One deployable with clear modules, and separate services only for bursty work.',
      context:
        'I was the founding engineering lead on an agri-tech e-commerce platform, with a lean team and a product that did not exist yet.',
      decision:
        'I chose a Spring Boot modular monolith and extracted only notifications and events, the two workloads that arrive in bursts.',
      tradeOff:
        'We gave up independent scaling and deployment for most modules. In return we got fast delivery and far less to operate, while campaigns stayed isolated from checkout.',
      whereItBreaks:
        'Modules share a deployment, so one heavy module can affect the others, and releases need more coordination as the team grows.',
      atTenX:
        'I would extract a module only when its load or release pace demands it, and use a transactional outbox so events stay consistent with the data.',
      todo: [],
    },
    {
      id: 'burst-ingestion',
      title: 'Event ingestion that absorbs traffic bursts',
      status: 'Shipped',
      summary: 'Accept quickly, queue the work, and process it at a steady pace.',
      context:
        'Multi-channel campaigns send traffic in sharp bursts, and that load must not slow down customers who are checking out.',
      decision:
        'I architected an event-driven pipeline on RabbitMQ in services separate from the core platform, so bursts wait in a queue while consumers work through them.',
      tradeOff:
        'Processing becomes eventually consistent. Callers learn that work was accepted, not that it finished, so failures need their own visibility.',
      whereItBreaks:
        'If bursts outlast the spare consumer capacity, the queue keeps growing and messages arrive too late to be useful.',
      atTenX:
        'I would scale consumers on queue depth, make every consumer idempotent, and separate urgent messages from bulk ones.',
      todo: [],
    },
    {
      id: 'queue-bottleneck',
      title: 'Diagnosing a message-queue bottleneck in production',
      status: 'Designed',
      summary: 'The queue was asynchronous. Publishing to it was not.',
      context: 'The platform became overloaded during campaigns, even though the heavy work was already queued.',
      decision:
        'I traced the overload to request threads publishing to the broker synchronously, then designed a remediation that moves publishing off those threads.',
      tradeOff:
        'Asynchronous publishing frees request threads, but a message can be lost if the process dies before it is sent. That gap has to be handled deliberately.',
      whereItBreaks:
        'An in-memory publish buffer only moves the limit. If the broker stays slow, the buffer fills and something must be rejected or dropped.',
      atTenX:
        'I would write events to a transactional outbox and relay them separately, with publisher confirms and alerts on publish latency.',
      todo: [],
    },
    {
      id: 'ten-x-architecture',
      title: 'The 10× target architecture',
      status: 'Designed',
      summary: 'A phased path to ten times the scale, without a rewrite.',
      context:
        'The platform had grown to 400K+ registered farmers. I needed a credible path to 10× that a lean team could deliver in steps.',
      decision:
        'I designed the HLD, LLD and a phased roadmap: managed AWS compute with autoscaling, a transactional outbox, event-driven integration, read replicas, centralised observability, and CI/CD with automated rollback.',
      tradeOff:
        'Phasing takes longer than one large migration and means running old and new side by side, but each step can be rolled back and delivers value by itself.',
      whereItBreaks:
        'Read replicas lag and do not help with writes. Flows that must read their own writes still need the primary.',
      atTenX:
        'This is the 10× design. Beyond it, I would look at partitioning the busiest write paths, guided by measurements.',
      todo: [],
    },
  ] satisfies CaseStudy[],

  skills: [
    { table: 'languages', rows: ['Java (8, 11, 17)', 'SQL', 'JavaScript'] },
    { table: 'frameworks', rows: ['Spring Boot', 'Spring MVC', 'Hibernate', 'JPA', 'Apache CXF', 'Drools', 'Camunda BPMN'] },
    {
      table: 'architecture',
      rows: ['System design (HLD/LLD)', 'Microservices', 'Modular monolith', 'Event-driven architecture', 'RESTful API design'],
    },
    { table: 'data', rows: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Elasticsearch'] },
    { table: 'messaging', rows: ['RabbitMQ'] },
    { table: 'cloud_devops', rows: ['AWS (EC2, RDS)', 'Docker', 'Nginx', 'Git', 'Maven', 'Gradle'] },
    { table: 'observability', rows: ['Prometheus', 'Grafana', 'Dynatrace'] },
    { table: 'ai_tooling', rows: ['MCP (Model Context Protocol)', 'Claude', 'Gemini API'] },
    { table: 'testing', rows: ['JUnit', 'RestAssured', 'JMeter', 'Postman'] },
    {
      table: 'leadership',
      rows: ['Hiring', 'Mentoring', 'Sprint planning', 'Code reviews', 'Incident response', 'Post-mortems'],
    },
    { table: 'working_knowledge', rows: ['React Native', 'React JS'] },
  ],

  designs: [
    { title: 'Ticket booking HLD', url: 'DESIGN_LINK_1' },
    { title: 'Prometheus capability map', url: 'DESIGN_LINK_2' },
    { title: 'System design cheatsheet', url: 'DESIGN_LINK_3' },
  ],

  education: {
    degree: 'B.E., Electronics and Communication Engineering',
    school: 'PSG College of Technology, Coimbatore',
    year: 2014,
    grade: 'CGPA 8.14/10, First Class with Distinction',
  },

  spokenLanguages: [
    { language: 'Telugu', fluency: 'Native' },
    { language: 'English', fluency: 'Proficient' },
    { language: 'Tamil', fluency: 'Proficient' },
    { language: 'Kannada', fluency: 'Intermediate' },
    { language: 'Hindi', fluency: 'Elementary' },
  ],

  awards: [
    { title: 'Best Performer', by: 'Zuari FarmHub', years: '2024' },
    { title: 'Wall of Awesomeness', by: 'Go Digit', years: '2023' },
    { title: 'Tech Titan ×3', by: 'Go Digit', years: '2021–2022' },
    { title: 'Face of the Month ×2', by: 'Accenture', years: '2018, 2019' },
  ],
};
