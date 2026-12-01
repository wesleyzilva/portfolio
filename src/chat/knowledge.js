import {
  tabs,
  projectCards,
  skillGroups,
  chronologyEntries,
  certifications,
  atsCvDownloads,
  lastTwoYearsFocus,
  recruiterQuickRead,
  workModel,
} from '../data/cvData.js';
import { tpmChunks, tpmQuestions } from './tpmChunks.js';
import { storyChunks, storyQuestions } from './storyChunks.js';

const profileChunks = [
  {
    id: 'profile-summary',
    type: 'profile',
    showMatch: false,
    title: 'Professional summary',
    section: 'about',
    lead: 'Wesley is an Agentic Project Manager (PSM III) and Product Delivery Lead with 14+ years managing global engineering squads across LATAM, the US, the UK, South Africa and India.',
    bullets: [...recruiterQuickRead],
    keywords: 'summary overview who about background experience years seniority profile intro introduce wesley',
  },
  {
    id: 'profile-contact',
    type: 'profile',
    title: 'Contact channels',
    section: 'contact',
    lead: 'You can reach Wesley directly and he replies within 24h.',
    bullets: [
      'Email: wesley.zilva@gmail.com',
      'LinkedIn: linkedin.com/in/wesleyzilva',
      'GitHub: github.com/wesleyzilva',
      'WhatsApp and phone are available from the Contact section.',
    ],
    keywords: 'contact reach email phone whatsapp linkedin github interview schedule call talk hire hiring respond response',
  },
  {
    id: 'profile-availability',
    type: 'profile',
    title: 'Availability and work model',
    section: 'about',
    lead: 'Wesley is open to nearshore, offshore and international roles, working from Brazil.',
    bullets: [...workModel, 'Timezone overlap compatible with Brazil (±4h).'],
    keywords: 'availability available open remote timezone nearshore offshore international contract full-time hire start notice location brazil relocation overlap',
  },
  {
    id: 'profile-cv',
    type: 'profile',
    title: 'Updated CV (ATS format)',
    section: 'contact',
    lead: "Wesley's latest CV is available in an ATS-friendly format, ready to import into any recruiting platform.",
    bullets: [
      ...atsCvDownloads.map((cv) => `${cv.label}: ${cv.description}`),
      'The classic CV is also available in Portuguese, English, French, Arabic, Hindi and Chinese from the Contact section.',
    ],
    keywords: 'cv resume curriculum download pdf ats updated latest language languages english portuguese french arabic hindi chinese',
  },
  {
    id: 'profile-current-role',
    type: 'profile',
    title: 'Current role',
    section: 'about',
    lead: 'Wesley is currently an Agentic Product Owner and Applied AI Engineer (Data Centric) at Serasa Experian, since August 2026.',
    bullets: [
      'Applied AI Engineer focus: an agent connected to Databricks through MCP over user-journey and payments data, with guardrails and a governed semantic layer.',
      'Orchestrates technical product discovery for B2B payment flows with agentic workflows (MCP, Databricks, Amplitude, Datadog).',
      'Accelerates engineering and product definition with GenAI tools: Claude, ChatGPT, Cursor and GitHub Copilot.',
      'Previously IT Coordinator and Agentic Tech Project Manager (Nov 2024 to Aug 2026).',
    ],
    keywords: 'current present role job title position currently working employer serasa agentic product owner data centric',
  },
  {
    id: 'profile-certifications',
    type: 'profile',
    title: 'Certifications',
    section: 'about',
    lead: 'Wesley holds Scrum, Lean Six Sigma, Angular, JavaScript and Datadog certifications.',
    bullets: certifications,
    maxBullets: 6,
    keywords: 'certification certifications certified certificate credential psm scrum master professional lean six sigma yellow belt angular javascript datadog training',
  },
  {
    id: 'brand-latam-aigile',
    type: 'profile',
    title: 'LatAm.AIgile brand',
    section: 'about',
    showMatch: false,
    lead: 'LatAm.AIgile is the brand Wesley is building to deliver projects with AI agents while keeping people at the center, making work easier for the people who use it.',
    bullets: [
      'Agent-powered project delivery with a people-first focus.',
      'Combines AI and Agile delivery discipline with LATAM nearshore collaboration.',
      'Fits his current work with agentic workflows and MCP connections for business context.',
    ],
    keywords: 'latamaigile aigile brand company venture initiative project agents agentic people human facilitate easier',
  },
  {
    id: 'profile-languages',
    type: 'profile',
    plainLead: true,
    title: 'Languages',
    section: 'about',
    lead: "English is Wesley's working language (Full Professional), and he also speaks Spanish and Chinese at Elementary level.",
    bullets: [
      'Currently improving his English toward C2 level with AI.',
      'Currently learning Chinese with AI.',
    ],
    keywords: 'language languages speak spoken fluent fluency english spanish chinese mandarin portuguese c2 proficiency communication',
  },
  {
    id: 'interests-overview',
    type: 'interest',
    standalone: true,
    title: 'Beyond the CV: curiosities',
    section: 'about',
    showMatch: false,
    lead: 'Beyond delivery work, Wesley is curious about electrical engineering with AI, EdTech, healthcare, automation, trading and learning with AI.',
    bullets: [
      'Electrical engineering and AI, his original background.',
      'EdTech: teaching programming and gamification.',
      'Healthcare, especially dentistry and orofacial harmonization.',
      'Updating administrative and secretarial routines, and automating processes with n8n.',
      'Trading.',
      'Learning Chinese with AI.',
      'Improving his English to C2 level with AI.',
    ],
    maxBullets: 8,
    keywords: 'interests interest hobbies hobby curiosity curiosities curious outside personal passion passions free time fun beyond cv person human',
  },
  {
    id: 'interest-healthcare',
    type: 'interest',
    title: 'Curiosity: healthcare and dentistry',
    section: 'about',
    showMatch: false,
    lead: 'Healthcare is a personal interest of Wesley, especially dentistry and orofacial harmonization.',
    bullets: ['A personal curiosity, separate from his professional delivery experience.'],
    keywords: 'healthcare health dentist dentists dentistry dental teeth orofacial harmonization aesthetic clinic medical interest curious personal',
  },
  {
    id: 'interest-automation',
    type: 'interest',
    title: 'Curiosity: process automation with n8n',
    section: 'about',
    showMatch: false,
    lead: 'Wesley is interested in modernizing secretarial and administrative routines and automating processes with n8n.',
    bullets: ['A personal interest in making everyday administrative work easier for people.'],
    keywords: 'n8n automation automate workflow workflows secretary secretaries secretarial administrative assistant routine routines process processes no-code low-code interest curious personal',
  },
  {
    id: 'interest-trading',
    type: 'interest',
    title: 'Curiosity: trading',
    section: 'about',
    showMatch: false,
    lead: 'Trading is one of the things Wesley follows out of personal interest.',
    bullets: ['A personal curiosity, outside his professional delivery experience.'],
    keywords: 'trade trader trading markets market interest curious personal hobby',
  },
  {
    id: 'interest-learning',
    type: 'interest',
    title: 'Curiosity: learning languages with AI',
    section: 'about',
    showMatch: false,
    lead: 'Wesley uses AI to keep learning: studying Chinese and working toward C2 level English.',
    bullets: [
      'Chinese: currently Elementary, learning with AI.',
      'English: currently Full Professional, aiming for C2 with AI.',
    ],
    keywords: 'learning learn study studying chinese mandarin english c2 ai tutor improve improving language languages education curious personal',
  },
  {
    id: 'profile-ai',
    type: 'profile',
    title: 'AI agents and MCP connections',
    section: 'about',
    lead: 'Wesley applies AI agents and MCP connections to bring business context into delivery work.',
    bullets: [
      'Currently runs distributed teams with an AI-powered squad framework and async-first delivery.',
      'Designed an AI-powered search and triage workflow for LegalTech that cut legal operation SLA by 12%.',
    ],
    keywords: 'ai artificial intelligence agents agentic mcp llm rag automation genai copilot machine learning',
  },
];

const impactChunk = {
  id: 'profile-impact',
  type: 'profile',
  title: 'Measurable impact highlights',
  section: 'portfolio',
  lead: 'Wesley backs his delivery work with measured numbers. These are the headline results from his projects.',
  bullets: projectCards.flatMap((project) => project.results
    .filter((result) => /\d/.test(result))
    .map((result) => `${result.replace(/\.$/, '')} (${project.category})`)),
  maxBullets: 6,
  keywords: 'impact result results measurable metrics numbers achievement achievements highlight highlights kpi outcome outcomes biggest proud best',
};

const qualityChunk = {
  id: 'profile-quality',
  type: 'profile',
  title: 'Quality and release guardrails',
  section: 'last-two-years',
  lead: 'Wesley builds quality into delivery through automated gates, policy checks and continuous improvement.',
  bullets: [
    'Automated security gates and policy checks embedded in every release (Veracode, Rapid7, Checkmarx, CI/CD).',
    'Risk-based prioritization with EPSS-scored dashboards, so effort goes where quality risk is highest.',
    'Continuous improvement cycles with Lean Six Sigma (DMAIC) and knowledge standardization.',
    'Observability and alerting with Datadog and Dynatrace to catch issues before users do.',
  ],
  keywords: 'quality guardrails gates release assurance compliance continuous improvement reliability',
};

const projectChunks = projectCards.map((project) => ({
  id: `project-${project.id}`,
  type: 'project',
  title: project.title,
  section: 'portfolio',
  lead: project.summary,
  bullets: [
    `Context: ${project.context}`,
    `Role: ${project.role}`,
    ...project.actions.map((item) => `Action: ${item}`),
    ...project.results.map((item) => `Result: ${item}`),
  ],
  facts: `${project.duration} · ${project.status} · ${project.location.join(', ')}`,
  keywords: [project.category, ...project.tags, ...project.references, ...project.location].join(' '),
}));

const skillChunks = skillGroups.map((group) => ({
  id: `skills-${group.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  type: 'skills',
  title: group.title,
  section: 'skills',
  lead: group.description,
  bullets: [`Tools: ${group.items.join(', ')}`],
  keywords: group.items.join(' '),
}));

const careerChunks = chronologyEntries.map((entry) => ({
  id: `career-${entry.year}-${entry.title}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  type: 'career',
  title: `${entry.title} (${entry.year})`,
  section: 'about',
  lead: entry.text,
  bullets: [`Company: ${entry.company}`, `Period: ${entry.year}`],
  keywords: `career job role position employer work history ${entry.company}`,
}));

const focusChunks = lastTwoYearsFocus.map((focus) => ({
  id: `focus-${focus.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  type: 'focus',
  title: `Last 2 years: ${focus.title}`,
  section: 'last-two-years',
  lead: focus.summary,
  bullets: focus.highlights,
  keywords: `recent latest current serasa m&a acquisition payments pix ${focus.title}`,
}));

const recentChunk = {
  id: 'recent-journey',
  type: 'focus',
  title: 'Last 2 years: M&A and payments',
  section: 'last-two-years',
  lead: tabs.find((tab) => tab.id === 'last-two-years').summary,
  bullets: tabs.find((tab) => tab.id === 'last-two-years').points,
  keywords: 'recent latest current serasa acquired acquisition m&a payments gateway utilities pix nubank bacen regulated fintech',
};

const recruiterChunks = [
  {
    id: 'profile-education',
    type: 'profile',
    plainLead: true,
    showMatch: false,
    title: 'Education',
    section: 'about',
    lead: "Wesley's original degree is a Bachelor's in Electrical Engineering (UNICEP, 2005 to 2011), followed by a postgraduate degree in Software Engineering, Web, Java and Databases (Federal University of São Carlos, 2018 to 2019). He is now completing a postgraduate degree in AI Engineering, expected in 2027.",
    bullets: [
      'In progress: Postgraduate in AI Engineering, expected completion in 2027, alongside his hands-on Applied AI work.',
      'Electrical engineering gave him the systems-thinking base he applies to software delivery and AI work.',
      'Publications: "A block programming interface for educational mobile robots" and "Retrofit of reclosers in electric power grids".',
      'Certifications on top: PSM III, Lean Six Sigma Yellow Belt, Angular, JavaScript and Datadog.',
    ],
    keywords: 'education degree degrees graduate graduated graduation university college school studied study academic formation background bachelor postgraduate postgraduation masters specialization studying ai engineering electrical engineering software engineering unicep ufscar publications papers',
  },
  {
    id: 'interest-engineering-ai',
    type: 'interest',
    showMatch: false,
    title: 'Curiosity: electrical engineering and AI',
    section: 'about',
    lead: 'Electrical engineering is where Wesley started, and he is curious about bringing it together with AI.',
    bullets: [
      'Electrical Engineering is his original degree (UNICEP, 2005 to 2011).',
      'His publications cover educational robotics and electric power grids, and he currently works with AI agents and MCP connections.',
    ],
    keywords: 'electrical electric engineering engineer electronics energy power grid hardware robotics automation ai artificial intelligence interest interested curious passion formation original background combine',
  },
  {
    id: 'profile-edtech',
    type: 'profile',
    plainLead: true,
    showMatch: false,
    title: 'EdTech, teaching programming and gamification',
    section: 'about',
    lead: 'EdTech is a long-running interest of Wesley: he started as a Product Owner at an EdTech startup and is passionate about teaching programming and gamification.',
    bullets: [
      'Product Owner at XBot (EdTech startup, 2010 to 2013): roadmaps for educational robotics and simulators, and go-to-market across 12 distributed sales teams, generating R$4 million in sales over 3 years.',
      'Published "A block programming interface for educational mobile robots".',
      'Created a gamified framework for agile maturity evolution in his B2B digital transformation project.',
      'Mentored teams internationally on agile culture, and holds Angular and JavaScript certifications.',
    ],
    maxBullets: 5,
    keywords: 'edtech education educational teach teaching teacher programming coding learn learning course courses gamification gamified gamify games game students school robotics xbot mentor mentoring training interest interested passionate',
  },
  {
    id: 'profile-calendar',
    type: 'profile',
    plainLead: true,
    showMatch: false,
    title: 'Scheduling an interview (calendar)',
    section: 'contact',
    lead: 'Scheduling with Wesley is easy: send him two or three time slots with your timezone and he replies within 24h to confirm.',
    bullets: [
      'Email: wesley.zilva@gmail.com (the Email button in the Contact section pre-fills an interview request).',
      'He works from Brazil (BRT, UTC-3) with timezone overlap for the US and Europe, so most recruiter and hiring-manager time zones work.',
      'You can also reach him on LinkedIn (linkedin.com/in/wesleyzilva) or WhatsApp from the Contact section.',
      'Start date, contract model and compensation are aligned directly with him in that first conversation.',
    ],
    maxBullets: 4,
    keywords: 'calendar schedule scheduling book booking meeting meet interview call slot slots time times date dates day days week when timezone timezones appointment screening talk chat agenda calendly zoom hangout',
  },
  {
    id: 'profile-compensation',
    type: 'profile',
    plainLead: true,
    showMatch: false,
    title: 'Salary, start date and contract model',
    section: 'contact',
    lead: 'Compensation, start date and contract model are best aligned directly with Wesley, and he replies within 24h.',
    bullets: [
      'He is open to nearshore, offshore and international full-time roles, working from Brazil.',
      'Email wesley.zilva@gmail.com with the role, location and range, and he will answer quickly.',
    ],
    keywords: 'salary salaries compensation pay payment rate rates expectation expectations expect range budget package benefits start starting notice period join joining contract contractor clt pj employment model full-time hire',
  },
  {
    id: 'profile-agentic',
    type: 'profile',
    showMatch: false,
    title: 'Agentic delivery: what Wesley knows and has built',
    section: 'about',
    lead: 'Wesley works hands-on with agentic delivery: using AI agents and MCP connections to bring business context into product discovery and project management.',
    bullets: [
      'Currently (Agentic Product Owner, Serasa Experian): agentic workflows with MCP, Databricks, Amplitude and Datadog to map real user friction in B2B payment flows.',
      'Daily GenAI toolkit: Claude, ChatGPT, Cursor and GitHub Copilot to speed up engineering and product definition.',
      'AI-powered squad framework with async-first delivery for distributed teams.',
      'AI for LegalTech: smart search and triage workflow that cut legal operation SLA by 12%.',
      'Applied AI Engineer on user-journey and payments data: Claude + MCP + Databricks with read-only SQL guardrails, a governed semantic layer and a RAG index over past findings.',
      'Local AI (RAG) assistant over Confluence docs: onboarding of 150+ third-party developers dropped from 6 to 3 months.',
      'This chat (#askToTPM_agentic): a CV-grounded Q&A prototype built with React and Vite, designed to swap in a real RAG backend.',
      'Building the LatAm.AIgile brand: agent-powered project delivery with a people-first focus.',
    ],
    maxBullets: 8,
    keywords: 'applied ai engineer agentic agent agents orchestration orchestrate workflow workflows mcp model context protocol claude chatgpt cursor copilot genai generative ai llm rag prompt automation know knows knowledge familiar projects related built built delivered hands-on',
  },
];

export const knowledgeBase = [
  ...profileChunks,
  ...recruiterChunks,
  ...tpmChunks,
  ...storyChunks,
  impactChunk,
  qualityChunk,
  recentChunk,
  ...focusChunks,
  ...careerChunks,
  ...projectChunks,
  ...skillChunks,
];

export const canonicalNames = Object.fromEntries(
  skillGroups
    .flatMap((group) => group.items)
    .flatMap((item) => item.split('/'))
    .map((item) => item.trim())
    .filter((item) => item && !item.includes(' '))
    .map((item) => [item.toLowerCase(), item]),
);

export const suggestedQuestions = [
  tpmQuestions.milestones,
  tpmQuestions.stakeholders,
  storyQuestions.principles,
  'What does he know about agentic delivery?',
  'What is his Applied AI Engineer experience with journey and payments data?',
  storyQuestions.conflictingPriorities,
  'How can I schedule an interview with Wesley?',
  'Can I get an updated CV in ATS format?',
  tpmQuestions.planning,
  'Does he know QA and AWS projects?',
  'What was his biggest measurable impact?',
  storyQuestions.simpleSolution,
  storyQuestions.technical,
  tpmQuestions.risks,
  tpmQuestions.fit,
  tpmQuestions.governance,
  'Has he led distributed or global teams?',
  'What is LatAm.AIgile?',
  'What is Wesley curious about outside work?',
  'What AI projects has he delivered?',
  'Is he available for nearshore roles?',
];

export const cvDownloadOptions = atsCvDownloads;

const Q = {
  ...tpmQuestions,
  ...storyQuestions,
  impact: 'What was his biggest measurable impact?',
  distributed: 'Has he led distributed or global teams?',
  cv: 'Can I get an updated CV in ATS format?',
  current: 'What is his current role?',
  availability: 'Is he available for nearshore roles?',
  ai: 'What AI projects has he delivered?',
  appliedAiData: 'What is his Applied AI Engineer experience with journey and payments data?',
  brand: 'What is LatAm.AIgile?',
  interests: 'What is Wesley curious about outside work?',
  qaAws: 'Does he know QA and AWS projects?',
  security: 'Tell me about the vulnerability reduction project',
  databricks: 'Tell me about the Databricks migration',
  agile: 'Tell me about the agile transformation project',
  sixSigma: 'Tell me about the Six Sigma Empower program',
  journey: 'Tell me about the digital journey analytics project',
  certifications: 'What certifications does he hold?',
  languages: 'Which languages does he speak?',
  serviceNow: 'Does he know ServiceNow?',
  mna: 'What did he do in M&A and payments?',
  contact: 'How can I contact Wesley?',
  legacy: 'Tell me about the .NET legacy migration',
  support: 'Tell me about the critical support for legacy CRM and billing',
  mentoring: 'Tell me about his international mentoring',
  dataManagement: 'Tell me about the data management implementation',
  quality: 'How does he build quality into releases?',
  career: 'Tell me about his IT Coordinator role',
  education: 'What is his education?',
  engineeringAi: 'Is he interested in electrical engineering and AI?',
  edtech: 'Does he have EdTech experience?',
  compensation: 'What are his salary expectations?',
  calendar: 'How can I schedule an interview with Wesley?',
  agentic: 'What does he know about agentic delivery?',
  healthcare: 'Is Wesley interested in healthcare?',
  automation: 'Is he interested in automation with n8n?',
  learning: 'How is he learning Chinese and English with AI?',
};

// Each chunk lists the questions a recruiter is most likely to ask next, closest topic first.
const followUpsById = {
  'profile-summary': [Q.milestones, Q.fit, Q.agentic],
  'profile-contact': [Q.calendar, Q.availability, Q.cv],
  'profile-availability': [Q.calendar, Q.contact, Q.distributed],
  'profile-cv': [Q.current, Q.availability, Q.certifications],
  'profile-current-role': [Q.agentic, Q.governance, Q.mna],
  'profile-certifications': [Q.education, Q.current, Q.agile],
  'brand-latam-aigile': [Q.agentic, Q.ai, Q.interests],
  'profile-languages': [Q.learning, Q.education, Q.distributed],
  'interests-overview': [Q.engineeringAi, Q.edtech, Q.healthcare],
  'interest-healthcare': [Q.interests, Q.automation, Q.engineeringAi],
  'interest-automation': [Q.agentic, Q.interests, Q.edtech],
  'interest-trading': [Q.interests, Q.engineeringAi, Q.learning],
  'interest-learning': [Q.edtech, Q.languages, Q.interests],
  'tpm-milestones-career': [Q.planning, Q.current, Q.impact],
  'tpm-planning-milestones': [Q.risks, Q.stakeholders, Q.metrics],
  'tpm-stakeholders': [Q.metrics, Q.risks, Q.leadership],
  'tpm-risk-dependencies': [Q.planning, Q.prioritization, Q.story],
  'tpm-metrics': [Q.stakeholders, Q.impact, Q.planning],
  'tpm-prioritization': [Q.stakeholders, Q.risks, Q.planning],
  'tpm-team-leadership': [Q.stakeholders, Q.distributed, Q.mentoring],
  'tpm-role-fit': [Q.principles, Q.technical, Q.agentic],
  'tpm-star-story': [Q.principles, Q.endToEnd, Q.risks],
  'tpm-agentic-governance': [Q.agentic, Q.risks, Q.metrics],
  'story-leadership-principles': [Q.conflictingPriorities, Q.rootCause, Q.simpleSolution],
  'story-conflicting-priorities': [Q.endToEnd, Q.stakeholders, Q.standards],
  'story-end-to-end-program': [Q.conflictingPriorities, Q.planning, Q.principles],
  'story-ai-adoption': [Q.simpleSolution, Q.agentic, Q.principles],
  'story-simple-solution-rag': [Q.aiAdoption, Q.agentic, Q.learning],
  'story-decision-without-data': [Q.rootCause, Q.technical, Q.principles],
  'story-root-cause': [Q.noData, Q.technical, Q.improveProduct],
  'story-highest-standards': [Q.improveProduct, Q.governance, Q.stakeholders],
  'story-improve-working-product': [Q.standards, Q.metrics, Q.rootCause],
  'story-technical-depth': [Q.noData, Q.rootCause, Q.education],
  'story-learn-new-skill': [Q.simpleSolution, Q.agentic, Q.certifications],
  'profile-education': [Q.engineeringAi, Q.certifications, Q.edtech],
  'interest-engineering-ai': [Q.education, Q.edtech, Q.agentic],
  'profile-edtech': [Q.engineeringAi, Q.agile, Q.education],
  'profile-calendar': [Q.availability, Q.compensation, Q.cv],
  'profile-compensation': [Q.calendar, Q.availability, Q.cv],
  'profile-agentic': [Q.simpleSolution, Q.governance, Q.ai],
  'profile-ai': [Q.agentic, Q.brand, Q.impact],
  'profile-impact': [Q.story, Q.metrics, Q.security],
  'profile-quality': [Q.risks, Q.governance, Q.security],
  'recent-journey': [Q.current, Q.dataManagement, Q.impact],
  'focus-cybersecurity': [Q.security, Q.quality, Q.qaAws],
  'focus-data-management': [Q.dataManagement, Q.databricks, Q.mna],
  'project-security-compliance': [Q.story, Q.risks, Q.quality],
  'project-data-engineering': [Q.databricks, Q.mna, Q.current],
  'project-data-modernization': [Q.dataManagement, Q.impact, Q.qaAws],
  'project-agile-transformation': [Q.stakeholders, Q.metrics, Q.edtech],
  'project-applied-ai': [Q.agentic, Q.ai, Q.impact],
  'project-applied-ai-journey-payments': [Q.agentic, Q.databricks, Q.journey],
  'project-operations-product': [Q.journey, Q.support, Q.impact],
  'project-customer-experience': [Q.agile, Q.databricks, Q.impact],
  'project-application-modernization': [Q.qaAws, Q.security, Q.support],
  'project-operational-excellence': [Q.agile, Q.certifications, Q.impact],
  'project-global-leadership': [Q.leadership, Q.distributed, Q.agile],
  'project-critical-support': [Q.legacy, Q.serviceNow, Q.career],
  'project-knowledge-transfer': [Q.mentoring, Q.support, Q.career],
  'skills-delivery-collaboration': [Q.stakeholders, Q.planning, Q.distributed],
  'skills-agile-frameworks': [Q.metrics, Q.planning, Q.agile],
  'skills-itsm-incident-management': [Q.support, Q.quality, Q.career],
  'skills-reporting-analytics': [Q.journey, Q.databricks, Q.impact],
  'skills-crm-stakeholder-alignment': [Q.stakeholders, Q.support, Q.journey],
  'skills-cloud-infrastructure-pm-level-': [Q.security, Q.databricks, Q.legacy],
  'skills-security-compliance-governance': [Q.security, Q.quality, Q.qaAws],
  'skills-finance-erp': [Q.mna, Q.current, Q.impact],
};

const followUpsByType = {
  career: [Q.career, Q.current, Q.impact],
  focus: [Q.current, Q.impact, Q.mna],
  project: [Q.impact, Q.current, Q.cv],
  skills: [Q.impact, Q.current, Q.qaAws],
  interest: [Q.interests, Q.brand, Q.current],
  profile: [Q.impact, Q.current, Q.cv],
};

export const followUpsFor = (chunk) => followUpsById[chunk.id] ?? followUpsByType[chunk.type] ?? followUpsByType.profile;

export const allFollowUpQuestions = [...new Set([
  ...Object.values(followUpsById).flat(),
  ...Object.values(followUpsByType).flat(),
])];
// Pergunta estratégica sobre a versatilidade de papéis
export const strategicRoleQuestionEN = "Why IT Coordinator or TPM or Agentic or Product Owner?";
export const strategicRoleQuestionPT = "Por que IT Coordinator, TPM, Agentic ou Product Owner?";

// Adicione este bloco aos chunks de TPM em tpmChunks.js ou knowledge.js
const roleRationaleChunk = {
  id: 'tpm-role-rationale',
  type: 'profile',
  title: 'Why IT Coordinator, TPM, Agentic or Product Owner?',
  section: 'about',
  lead: 'Wesley blends technical depth, agile delivery management and product ownership, making him equally effective as an IT Coordinator, TPM, Agentic Lead, or Tech Product Owner depending on organizational scale.',
  bullets: [
    'As an IT Coordinator / Delivery Lead: owns end-to-end execution, vendor governance, budget accountability and 24/7 ITIL operations (e.g., eliminating 1,200+ vulnerabilities and managing R$ 500M+/month payment flows).',
    'As a Technical Program Manager (TPM): coordinates cross-functional, distributed international squads (LATAM, US, UK, South Africa) aligning C-level OKRs with execution flow metrics.',
    'As an Agentic / Tech Product Owner: drives technical discovery, essentialist usability, and integrates AI agents (MCP, Claude, Cursor) to cut cycle times by 35%-45%.',
    'Core unifying trait: he is technical enough to understand architecture (Databricks, Spark, Microservices) and senior enough to own business outcomes.',
  ],
  keywords: 'why it coordinator tpm agentic product owner role title fit position executive leadership synergy',
};

// Função para variar as sugestões dinamicamente a cada refresh
export const getShuffledSuggestions = (isPt = false) => {
  const baseQuestions = [
    isPt ? strategicRoleQuestionPT : strategicRoleQuestionEN,
    isPt ? "Quais são os marcos principais da carreira dele?" : tpmQuestions.milestones,
    isPt ? "Como ele gerencia stakeholders?" : tpmQuestions.stakeholders,
    isPt ? "Quais princípios de liderança ele aplica?" : storyQuestions.principles,
    isPt ? "O que ele sabe sobre entrega agentic e IA?" : 'What does he know about agentic delivery?',
    isPt ? "Como ele lida com prioridades conflitantes?" : storyQuestions.conflictingPriorities,
    isPt ? "Como posso agendar uma entrevista?" : 'How can I schedule an interview with Wesley?',
    isPt ? "Posso ver o currículo atualizado em formato ATS?" : 'Can I get an updated CV in ATS format?',
  ];
  
  // Embaralha de forma aleatória a cada refresh da página
  return baseQuestions.sort(() => Math.random() - 0.5);
};