export const tabs = [
  {
    id: 'about',
    label: '1. About',
    title: 'About',
    summary: '14+ years across LATAM, the US, the UK, South Africa and India. Technical enough to architect. Senior enough to own the outcome.',
    points: ['Applied AI Engineer & Agentic TPM', 'AI & data products (Databricks, Cloud)', 'Global delivery leadership across 20+ initiatives', 'Engineer & Founder of DataSocIAl (ONGanizator)', 'Executive communication and alignment'],
  },
  {
    id: 'last-two-years',
    label: '2. Last 2 years',
    title: 'Last 2 years',
    summary: 'A startup M&A journey: acquired by Serasa and integrated into a payments gateway platform serving utilities, with regulated flows for Pix, Nubank and other Bacen-compliant methods.',
    points: ['M&A and post-acquisition integration', 'Payments infrastructure for utilities', 'Regulated flows for Pix, Nubank and Bacen-compliant rails'],
  },
  {
    id: 'portfolio',
    label: '3. Projects portfolio',
    title: 'Projects portfolio',
    summary: 'From cloud migration and onboarding to DevSecOps and agile delivery governance, I have delivered 20+ projects. The 10 I keep ready to present have context, role, actions and results on every card.',
    points: ['Cloud migration and onboarding', 'DevSecOps and platform hardening', 'Agile delivery for scoped initiatives'],
  },
  {
    id: 'skills',
    label: '4. Skills',
    title: 'Skills & Tools',
    summary: 'The full stack of a delivery leader, with tools I have used to ship, not just to list on a CV.',
    points: ['Product strategy', 'AI agents and automation', 'Agile delivery', 'Stakeholder orchestration'],
  },
  {
    id: 'contact',
    label: '5. Contact',
    title: 'Contact',
    summary: 'Open to international contracts, nearshore delivery roles and product leadership positions. 24h response.',
    points: ['Email: wesley.zilva@gmail.com', 'LinkedIn: linkedin.com/in/wesleyzilva'],
  },
];

export const projectCards = [
  {
    id: 'applied-ai-journey-payments',
    featured: true,
    focus: ['applied-ai', 'data'],
    number: '01',
    category: 'Applied AI and Payments Data',
    title: 'Applied AI Engineer | Payments Data: Data-Driven B2B Payment Journeys',
    location: ['Pato Branco, Brazil', 'Remote'],
    duration: 'Aug 2026 – present',
    status: 'Measured',
    summary: 'Evolves the payment-journey data at Flexpag (Serasa Experian) after the M&A: builds AI agents and agent skills inside the lakehouse ecosystem, and combines journey analytics, an LLM-based recommendation system and GenAI workflows to cut friction and lift payment conversion.',
    context: 'In a post-M&A payments environment, high-volume B2B payment flows for enterprise utility billing showed drop-offs across the payment journey, while slow feature definition and PRD cycles delayed the response.',
    role: 'Applied AI Engineer | Payments Data: technical product discovery, backlog execution and the AI architecture behind the payment journey.',
    actions: [
      'Builds, hands-on, the AI agents and agent skills that run inside the Databricks lakehouse ecosystem to evolve the payment-journey data.',
      'Mapped user friction points and drop-offs across payment journeys with Databricks, Amplitude and Datadog, using agentic workflows connected through MCP.',
      'Spearheaded the architecture and fine-tuning of an LLM-based recommendation system that anticipates the customer journey and delivers personalized touchpoints.',
      'Integrated GenAI workflows (Claude, ChatGPT, Cursor, GitHub Copilot) into discovery and refinement loops.',
      'Streamlined payment recurrence with an essentialist usability framework: only data-backed features that solve real usability problems.',
    ],
    results: [
      '20% fewer checkout transaction drop-offs, with higher payment conversion across enterprise utility billing flows.',
      '35% shorter feature definition and PRD delivery cycles.',
      'Higher user payment intent and engagement through personalized, LLM-driven touchpoints.',
    ],
    references: ['LinkedIn: Project 21', 'Flexpag (Serasa Experian)', 'Databricks', 'Amplitude', 'Datadog'],
    tags: ['Applied AI', 'Payments Data', 'AI agents', 'Agent skills', 'Lakehouse', 'LLM', 'Recommender systems', 'MCP', 'Databricks', 'Amplitude'],
  },
  {
    id: 'security-compliance',
    featured: true,
    focus: ['delivery', 'engineering'],
    number: '02',
    category: 'Security & Compliance',
    title: 'Vulnerability Reduction Across 110 Java/Angular Applications',
    location: ['India', 'Costa Rica'],
    duration: '9 months',
    status: 'Measured',
    summary: 'Led a DevSecOps remediation stream that reduced vulnerabilities and built a repeatable compliance baseline for a large application estate.',
    context: 'A third-party delivery squad needed a fixed-deadline security remediation program without losing business continuity.',
    role: 'IT Manager and technical lead for the DevSecOps delivery stream.',
    actions: ['Structured backlog by risk, severity and dependency.', 'Implemented continuous flow with Veracode, Rapid7 and CI/CD.', 'Led agile rituals and executive reporting without a dedicated Scrum Master.'],
    results: ['1200 → 300 total vulnerabilities in 9 months.', '47 → 3 critical/high findings in the main cycle.', 'Established a continuous compliance baseline with zero internal critical findings.'],
    references: ['Veracode', 'Rapid7', 'CI/CD delivery governance'],
    tags: ['Java', 'Angular', 'DevSecOps', 'Veracode'],
  },
  {
    id: 'data-modernization',
    featured: true,
    focus: ['data', 'delivery'],
    number: '03',
    category: 'Data Modernization',
    title: 'Pentaho → Databricks and Tableau → Power BI Migration',
    location: ['Remote'],
    duration: '9 months',
    status: 'Measured',
    summary: 'Delivered a modernization roadmap that reduced operational risk while moving reporting and analytics to a more sustainable stack.',
    context: 'High turnover required knowledge transfer and a platform transition with minimum service disruption.',
    role: 'Managed technology transition and operational continuity.',
    actions: ['Led migration by data domain and business criticality.', 'Standardized monitoring and operational triggers.', 'Automated communications to reduce turnaround times.'],
    results: ['100% transactional accuracy for R$500M+ a month in payment flows on the Databricks/Spark lakehouse, under BACEN and FEBRABAN rules.', '40% reduction in ETL processing time.', 'Higher stability for a predominantly mid-level team.', 'Created a modern analytics baseline for future evolution.'],
    references: ['Databricks', 'Power BI', 'Pentaho'],
    tags: ['Databricks', 'Spark', 'MLOps', 'Power BI', 'Pentaho', 'Tableau'],
  },
  {
    id: 'cloud-migration',
    featured: true,
    focus: ['engineering', 'delivery'],
    number: '04',
    category: 'Cloud Migration',
    title: 'AWS Cloud Migration with Kubernetes and Terraform after an Acquisition',
    location: ['Recife, Brazil', 'Remote'],
    duration: '1.5 years',
    status: 'Measured',
    summary: 'Moved the platform to AWS after the acquisition, with Kubernetes and Terraform as infrastructure as code, as one of three post-acquisition workstreams alongside cybersecurity and data.',
    context: 'After the acquisition, cybersecurity, cloud migration and data all had to move at once, with ambiguity on scope.',
    role: 'IT Coordinator | Tech Project Manager, hands-on with Kubernetes and Terraform on AWS while running the cloud workstream.',
    actions: [
      'Ran the AWS cloud migration workstream with Kubernetes and Terraform (infrastructure as code), one of three post-acquisition workstreams alongside cybersecurity and data.',
      'Migrated the infrastructure with the SRE track under zero-downtime criteria and automated rollback controls.',
      'Measured throughput with agile metrics and kept deadlines realistic across the three workstreams.',
    ],
    results: [
      'The post-acquisition program, with the security and data workstreams, was delivered in 1.5 years against a 2-year plan.',
      'Workloads on Kubernetes in AWS, provisioned as code with Terraform.',
    ],
    references: ['AWS', 'Kubernetes', 'Terraform', 'Serasa Experian (Flexpag)'],
    tags: ['AWS', 'Kubernetes', 'Terraform', 'Infrastructure as code', 'Cloud migration', 'M&A'],
  },
  {
    id: 'data-engineering',
    featured: true,
    focus: ['data', 'delivery'],
    number: '05',
    category: 'Data Engineering',
    title: 'Data Management Implementation in M&A Context',
    location: ['Remote'],
    duration: '9 months',
    status: 'Measured',
    summary: 'Designed the operating model for data management and monitoring after a merger, improving reliability and governance.',
    context: 'The newly integrated environment needed clearer ownership across analytics, engineering and ETL operations.',
    role: 'Led team structure and data-driven operating model design.',
    actions: ['Defined responsibilities by value stream.', 'Implemented monitoring with Datadog and Teams/Power Automate alerts.', 'Created executive indicators for reliability and delivery health.'],
    results: ['Scaled operations to 80M+ transactions per day.', 'Managed R$500M+ monthly reconciliation under structured monitoring.', 'Raised predictability across the full data ecosystem.'],
    references: ['Datadog', 'Power Automate', 'M&A data governance'],
    tags: ['Datadog', 'Power Automate', 'Analytics', 'ETL'],
  },
  {
    id: 'applied-ai',
    featured: true,
    focus: ['applied-ai'],
    number: '06',
    category: 'Applied AI',
    title: 'AI for LegalTech — Smart Search & Triage',
    location: ['Remote'],
    duration: '1 year',
    status: 'Measured',
    summary: 'Designed and coordinated an AI-powered search and triage workflow that accelerated legal operations with better context.',
    context: 'The legal area needed to reduce effort in level 1 and level 2 analyses without sacrificing precision.',
    role: 'Technical product lead and implementation coordinator.',
    actions: ['Designed the AI and smart-search solution over legal data.', 'Integrated the service flow using a low-code stack and Elasticsearch.', 'Aligned backlog priorities to SLA goals.'],
    results: ['12% reduction in legal operation SLA.', 'Faster triage and response for recurring requests.', 'Improved analysis quality with AI-consolidated context.'],
    references: ['Serasa Experian B2B', 'Elasticsearch', 'Low-code workflows'],
    tags: ['AI', 'Elasticsearch', 'Low-code', 'Product thinking'],
  },
  {
    id: 'agile-transformation',
    featured: true,
    focus: ['delivery'],
    number: '07',
    category: 'Agile Transformation',
    title: 'B2B Digital Transformation with Agile Metrics',
    location: ['London'],
    duration: '3 years',
    status: 'Measured',
    summary: 'Helped scale delivery rigor across multiple squads and improve executive visibility through agile metrics.',
    context: 'The organization needed stronger squad performance and more transparent governance for leadership.',
    role: 'Agile lead across multiple teams and governance facilitator.',
    actions: ['Created a gamified framework for agile maturity evolution.', 'Implemented dashboards connected to Jira and ServiceNow.', 'Introduced Scrum-of-Scrums and SAFe practices.'],
    results: ['35% sprint velocity increase.', '50% reduction in cross-squad blockers.', 'Higher delivery predictability for executive leadership.'],
    references: ['Serasa Experian B2B', 'Jira', 'ServiceNow'],
    tags: ['Scrum', 'SAFe', 'Jira', 'Leadership'],
  },
  {
    id: 'application-modernization',
    featured: true,
    focus: ['engineering'],
    number: '08',
    category: 'Application Modernization',
    title: '.NET Legacy Migration to Angular/Java Architecture',
    location: ['Remote'],
    duration: '3 years',
    status: 'Measured',
    summary: 'Coordinated modernization waves for a complex legacy portfolio, reducing cost and increasing maintainability.',
    context: 'A portfolio of around 50 applications carried high maintenance debt and limited scalability.',
    role: 'Technical coordination and backlog prioritization without a dedicated product owner.',
    actions: ['Mapped criticality by business unit and dependency chain.', 'Planned migration waves with safe decommission criteria.', 'Oversaw execution focused on business continuity.'],
    results: ['20 critical applications migrated or decommissioned.', 'Lowered technical debt in sales and customer service domains.', 'Created a more modern architectural baseline for continuous evolution.'],
    references: ['.NET', 'Angular', 'Java architecture'],
    tags: ['.NET', 'Angular', 'Java', 'Migration'],
  },
  {
    id: 'customer-experience',
    featured: true,
    focus: ['data', 'delivery'],
    number: '09',
    category: 'Customer Experience',
    title: 'Digital Journey Evolution Driven by Analytics',
    location: ['USA', 'India'],
    duration: '2 years',
    status: 'Measured',
    summary: 'Orchestrated customer experience improvements using analytics and operational insight to reduce friction in key journeys.',
    context: 'The digital journey needed better resilience and smarter prioritization across incident and adoption signals.',
    role: 'Indirectly led a partner team with data-driven prioritization.',
    actions: ['Prioritized improvements from Adobe Analytics and incidents.', 'Supported architecture and integration reviews.', 'Connected operational indicators to experience goals.'],
    results: ['99% availability in the main journey.', 'Reduced repetitive incidents in critical flows.', 'Improved alignment between technology and business expectations.'],
    references: ['Adobe Analytics', 'Salesforce', '.NET integration'],
    tags: ['Adobe Analytics', 'Salesforce', '.NET', 'Journey design'],
  },
  {
    id: 'critical-support',
    featured: true,
    focus: ['engineering'],
    number: '10',
    category: 'Critical Support',
    title: 'Firefighters for Legacy CRM/Billing (Telco)',
    location: ['India', 'Brazil'],
    duration: '3 years',
    status: 'Measured',
    summary: 'Led a 24x7 support squad that stabilized legacy systems and reduced incident volume in a high-pressure telco environment.',
    context: 'The legacy environment carried high incident volume and required strong handover discipline across global shifts.',
    role: 'Led an international support squad for stabilization and operations.',
    actions: ['Organized handovers across India and Brazil.', 'Automated recurring data-fix routines.', 'Defined preventive rituals for recurring incidents.'],
    results: ['300 → 100 daily incidents in the main operation.', '99.9% uptime in critical billing systems.', 'Lower operational impact during peak windows.'],
    references: ['Amdocs', 'Telco operations', 'Legacy CRM'],
    tags: ['Unix/Linux', 'Shell Script', 'CRM', 'Billing'],
  },
  {
    id: 'operations-product',
    focus: ['delivery'],
    number: '11',
    category: 'Operations & Product',
    title: 'Customer Care with Synchronized Backlog',
    location: ['Remote'],
    duration: '2 years',
    status: 'Estimated',
    summary: 'Improved product and support coordination through a synchronized backlog and more visible operating routines.',
    context: 'Customer care teams needed a tighter connection between operations, prioritization and support readiness.',
    role: 'Led backlog governance and cross-functional coordination.',
    actions: ['Aligned priorities around customer impact and team capacity.', 'Connected operational indicators to backlog health.', 'Improved handoffs across product, support and engineering.'],
    results: ['Higher predictability across the care stream.', 'Faster issue prioritization and fewer silent blockers.', 'Better shared understanding between business and product teams.'],
    references: ['ServiceNow', 'Jira', 'Backlog management'],
    tags: ['ServiceNow', 'Jira', 'Backlog management', 'Operations'],
  },
  {
    id: 'operational-excellence',
    focus: ['delivery'],
    number: '12',
    category: 'Operational Excellence',
    title: 'Empower Program with Six Sigma Yellow Belt',
    location: ['Remote'],
    duration: '1 year',
    status: 'Qualitative',
    summary: 'Applied Lean Six Sigma practices to improve support flows, reduce incident churn and strengthen team autonomy.',
    context: 'The social and operational program required more predictable and efficient IT processes.',
    role: 'Technical leader applying Lean Six Sigma methods.',
    actions: ['Analyzed incident, change and problem flows in ServiceNow.', 'Implemented continuous improvement cycles based on data.', 'Created knowledge assets to speed up L1 resolution.'],
    results: ['Reduced daily L1 incident volume.', 'Improved resolution time through knowledge standardization.', 'Increased first-level operational autonomy.'],
    references: ['Lean Six Sigma', 'ServiceNow', 'Continuous improvement'],
    tags: ['Lean Six Sigma', 'DMAIC', 'ServiceNow', 'Ops'],
  },
  {
    id: 'global-leadership',
    focus: ['delivery'],
    number: '13',
    category: 'Global Leadership',
    title: 'International Mentoring for Agile Culture',
    location: ['Africa', 'Colombia'],
    duration: '1 year',
    status: 'Qualitative',
    summary: 'Built cross-cultural leadership maturity by mentoring professionals across distributed teams and geographies.',
    context: 'Leadership growth was needed in internationally distributed environments with high autonomy expectations.',
    role: 'International mentee and later mentor for peers in multiple countries.',
    actions: ['Learned agile practices in the European context.', 'Adapted approaches for LATAM and nearshore teams.', 'Mentored professionals in Brazil, India and South Africa.'],
    results: ['Mentored three professionals across three countries.', 'Raised intercultural leadership maturity.', 'Strengthened the foundation for high-autonomy nearshore management.'],
    references: ['Leadership mentoring', 'Cross-cultural delivery'],
    tags: ['Mentoring', 'Leadership', 'Communication'],
  },
  {
    id: 'knowledge-transfer',
    focus: ['delivery', 'engineering'],
    number: '14',
    category: 'Knowledge Transfer',
    title: 'Technical Internalization in São Carlos Operation',
    location: ['São Carlos, Brazil'],
    duration: '2 years',
    status: 'Qualitative',
    summary: 'Structured the transfer of critical technical knowledge into the local operation and reduced dependence on external consultancies.',
    context: 'Critical technical know-how was concentrated in consultancies and had to be internalized for continuity.',
    role: 'Led knowledge transfer between business and engineering.',
    actions: ['Created functional and technical documentation for key applications.', 'Connected business analysts to engineering to reduce execution noise.', 'Designed onboarding for internal support teams.'],
    results: ['Critical know-how internalized into the local operation.', 'Raised technical autonomy for evolution and support.', 'Enabled a safer transition to the organization’s agile model.'],
    references: ['Documentation', 'Knowledge transfer', 'Agile enablement'],
    tags: ['Documentation', 'Onboarding', 'Knowledge transfer', 'Agile'],
  },
  {
    id: 'datasocial-onganizator',
    focus: ['founder', 'engineering'],
    number: '15',
    category: 'Founder & Social Impact',
    title: 'DataSocIAl: ONGanizator, a Social Impact Platform',
    location: ['Brazil'],
    duration: '2025 – present',
    status: 'Qualitative',
    summary: 'As Engineer & Founder of DataSocIAl, designed and built ONGanizator, a governance, fundraising and impact-monitoring platform that connects social-impact organizations with funders.',
    context: 'Funders lack visibility into the maturity and compliance of impact organizations, while NGOs, cooperatives and social businesses struggle to prove institutional capacity and face long fundraising cycles.',
    role: 'Engineer & Founder: product thesis, architecture and full-stack build of the MVP.',
    actions: [
      'Built the MVP as a monorepo with Next.js 15, React 19, Tailwind CSS and a modular NestJS 11 API, deployed as a live demo on GitHub Pages.',
      'Designed a gamified onboarding and a maturity diagnostic across five dimensions that issues Bronze, Silver and Gold seals.',
      'Implemented a project marketplace filtered by SDG, region and funding range, with automatic matching between investors and projects.',
      'Added impact monitoring and ESG/SDG reporting, plus role-based journeys for NGOs, investors, lawyers, accountants and foundations.',
      'Wrote AI guardrails for the product: AI output is a suggestion for human decision, never the single source of truth, and its use must be auditable.',
    ],
    results: [
      'Live MVP demo with role-based journeys for six user profiles, running on mock data.',
      'One platform for onboarding, diagnostic, marketplace, matching and impact reporting.',
      'Documented architecture trade-offs, benchmark and one-page thesis ready for funder conversations.',
    ],
    references: ['ONGanizator live demo', 'Next.js', 'NestJS'],
    tags: ['DataSocIAl', 'Founder', 'Next.js', 'NestJS', 'TypeScript', 'ESG', 'Social impact'],
  },
];

export const skillGroups = [
  {
    title: 'Delivery & Collaboration',
    description: 'Enterprise platforms, cloud, observability and delivery tools used in production across fintech, payments and data.',
    items: ['Jira / Jira Service Mgmt', 'Monday.com', 'Azure DevOps / Boards', 'Slack / MS Teams', 'Confluence / Notion', 'GitHub / GitHub Actions', 'Figma'],
  },
  {
    title: 'Applied AI & Data',
    description: 'AI agents, retrieval and analytics tools applied to user-journey and payments data.',
    items: ['Claude', 'MCP', 'RAG', 'Databricks', 'Amplitude', 'Datadog', 'SQL', 'Python'],
  },
  {
    title: 'Agile & Frameworks',
    description: 'Delivery systems built for speed, clarity and resilience across squads and programs.',
    items: ['Scrum', 'SAFe', 'Kanban', 'OKRs / KPIs', 'DORA Metrics'],
  },
  {
    title: 'ITSM & Incident Management',
    description: 'Operational discipline for enterprise environments and high-velocity support teams.',
    items: ['ServiceNow', 'Zendesk', 'Freshdesk', 'Datadog', 'Dynatrace'],
  },
  {
    title: 'Reporting & Analytics',
    description: 'Decision support and stakeholder visibility through analytics, reporting and product insight.',
    items: ['Power BI', 'Tableau', 'Google Analytics', 'Microsoft Clarity', 'Amplitude', 'Adobe Analytics', 'Databricks'],
  },
  {
    title: 'CRM & Stakeholder Alignment',
    description: 'Cross-functional alignment for customer, partner and revenue-focused delivery motions.',
    items: ['Salesforce', 'HubSpot', 'Dynamics 365'],
  },
  {
    title: 'Cloud & Infrastructure',
    description: 'Cloud migration and infrastructure as code on AWS, with Kubernetes and Terraform.',
    items: ['AWS', 'Azure', 'GCP', 'Docker / Kubernetes', 'Terraform'],
  },
  {
    title: 'Security, Compliance & Governance',
    description: 'Security and regulatory delivery practices for regulated and high-risk environments.',
    items: ['Veracode', 'Checkmarx', 'PCI-DSS / BACEN', 'FEBRABAN'],
  },
  {
    title: 'Finance & ERP',
    description: 'Delivery support for financial operations, ERP programs and reconciliation-heavy solutions.',
    items: ['SAP', 'Oracle ERP', 'TOTVS Protheus', 'Billing Systems', 'Pentaho ETL'],
  },
];

export const chronologyEntries = [
  {
    year: 'Aug 2026 – present',
    title: 'Applied AI Engineer | Payments Data',
    company: 'Serasa Experian (Flexpag) · Pato Branco, Brazil',
    text: 'Leads key engineering projects at Flexpag (digital payments and billing), including a hub integration with a white-label frontend and client API integrations. Builds AI agents and agent skills inside the lakehouse ecosystem to evolve the payment-journey data after the M&A. Data-driven B2B payment journeys with Databricks, Amplitude and Datadog, an LLM-based recommendation system that anticipates the customer journey, GenAI workflows that cut feature definition and PRD cycles by 35%, and essentialist usability that reduced checkout drop-offs by 20%.',
  },
  {
    year: '2025 – present',
    title: 'Engineer & Founder',
    company: 'DataSocIAl · Brazil',
    text: 'Founded DataSocIAl and built ONGanizator, a governance, fundraising and impact-monitoring platform for social-impact organizations and their funders (Next.js, NestJS, TypeScript). Live demo: wesleyzilva.github.io/ONGanizator.',
  },
  {
    year: 'Present',
    title: 'LATAM Agile Project Delivery | AI Agents',
    company: 'Contractor / Part Time · Global',
    text: 'Running distributed teams with an AI-powered squad framework and supporting global stakeholders from LATAM with async-first delivery.',
  },
  {
    year: 'Nov 2024 – Aug 2026',
    title: 'IT Coordinator | Tech Project Manager',
    company: 'Serasa Experian (Flexpag) · Recife, Brazil',
    text: 'A DevSecOps guardrail framework across 100+ applications with Veracode, Rapid7 and Wiz that cut security risk by 90% by eliminating 1,200+ vulnerabilities in 6 months (PCI-DSS, LGPD), within a cybersecurity remediation and an AWS cloud migration with Kubernetes and Terraform (infrastructure as code); and a legacy-to-Databricks/Spark migration with MLOps delivering 100% transactional accuracy for R$500M+ per month under BACEN and FEBRABAN rules.',
  },
  {
    year: 'Apr 2021 – Nov 2024',
    title: 'Agile Delivery Manager',
    company: 'Serasa Experian (Shared Services) · São Carlos, Brazil',
    text: 'Managed global delivery across the UK, the US and LATAM: SAFe PI Planning for 5 international squads (35+ members), GitHub Copilot and GenAI rollout (up to 45% faster SDLC), Customer Success portals and a design system with Figma, 24/7 Level 3 ITIL billing operations with 100% transactional accuracy, and fixed-scope Legal Tech AI and HR platforms on OutSystems.',
  },
  {
    year: 'Mar 2016 – Apr 2021',
    title: 'Full Stack Engineer',
    company: 'Serasa Experian · São Carlos, Brazil',
    text: 'Core Financial Operations: full-stack Java, Spring and cloud engineering for billing and CRM platforms, mainframe modernization into cloud-native microservices (Java, Spring Boot, .NET) with CI/CD and automated security checks, self-service portals with CRM integration, 24/7 L3 support with Dynatrace and Datadog, and a vendor-to-internal insourcing transition.',
  },
  {
    year: 'Jul 2013 – Mar 2016',
    title: 'Technical Support Specialist',
    company: 'Amdocs · São Carlos, Brazil',
    text: 'Telecom BSS/OSS platforms: global Tier 2/3 incident management with engineering hubs in India and the US (Remedy, Clarify CRM), Shell Script and PL/SQL automation for OracleDB batch tuning, and Tuxedo and WebLogic middleware tuning for high availability.',
  },
  {
    year: 'Nov 2010 – Jul 2013',
    title: 'Product Owner | EdTech Startup',
    company: 'XBot · São Carlos, Brazil',
    text: 'Product ownership for educational robotics and logic tools and for industrial safety simulators, plus go-to-market across 12 distributed sales teams in Brazil, generating R$4 million in sales over 3 years.',
  },
  {
    year: 'Jan 2010 – Dec 2010',
    title: 'International Consultant (French Contractor) | Brazilian Tender',
    company: 'Bernardin Consultants · Cotia, Brazil',
    text: 'B2B market prospecting and financial feasibility for European corporations entering Latin America, and technical and commercial liaison with Brazilian entities in defense, precision industry and military aviation.',
  },
];

export const lastTwoYearsFocus = [
  {
    title: 'Cybersecurity',
    summary: 'Dual-track execution: SRE squad for infra migration + developer squad for framework hardening — both running automated security gates and risk dashboards.',
    loomUrl: 'https://www.loom.com/embed/REPLACE-CYBERSECURITY-VIDEO-ID',
    highlights: [
      'SRE track: infra migration with zero-downtime criteria and automated rollback controls.',
      'Developer track: framework hardening, CI/CD guardrails and policy checks embedded in every release.',
      'Data-driven prioritization using EPSS-scored QIZ dashboards — effort focused where risk was highest.',
    ],
  },
  {
    title: 'Data Management',
    summary: 'M&A integration with a full ownership redesign: three streams, clear SLAs, MLOps-ready foundation and governance that held at 80M+ transactions/day.',
    loomUrl: 'https://www.loom.com/embed/REPLACE-DATA-MANAGEMENT-VIDEO-ID',
    highlights: [
      'Restructured squad into three accountable streams: data engineering, processing and analysis.',
      'Adapted legacy ETL workflows to MLOps standards — improving model lifecycle and reducing manual intervention.',
      'Established observability, alerting and executive reporting that scaled with transaction volume.',
    ],
  },
];

export const recruiterQuickRead = [
  'Applied AI Engineer & Agentic TPM: 14+ years and 20+ mission-critical initiatives across LATAM, the US, the UK, South Africa and India. English-first, async-ready, US and Europe overlap.',
  'Payments data: 20% fewer checkout drop-offs, R$500M+ per month at 100% transactional accuracy, 80M+ transactions/day. Plus 90% less security risk and up to 45% faster SDLC. Real numbers, not estimates.',
  'Bridges CTO-level strategy and squad-level execution without losing either end.',
  'Available for nearshore, offshore and international full-time roles — starting conversation now.',
];

// The last four projects, most recent first. **…** marks the number to set in bold.
export const lastFourProjects = [
  {
    id: 'applied-ai-journey-payments',
    label: 'Now: payments data',
    text: '**−20%** checkout drop-offs, with AI agents and skills built inside the lakehouse',
    summary: 'Now, payments-journey data: AI agents and agent skills built inside the Databricks lakehouse ecosystem after the M&A, with 20% fewer checkout drop-offs.',
  },
  {
    id: 'security-compliance',
    label: 'Security',
    text: '**−90%** security risk: 1,200+ vulnerabilities across 100+ apps in 6 months',
    summary: 'Security: 90% less security risk, with 1,200+ vulnerabilities eliminated across 100+ applications in 6 months.',
  },
  {
    id: 'data-modernization',
    label: 'Data migration',
    text: '**R$500M+** a month in payment flows on Databricks, at 100% accuracy',
    summary: 'Data migration: legacy analytics to a Databricks/Spark lakehouse, with 100% transactional accuracy for R$500M+ a month in payment flows.',
  },
  {
    id: 'cloud-migration',
    label: 'Cloud migration',
    text: 'AWS with Kubernetes and Terraform, in a program delivered **6 months early**',
    summary: 'Cloud migration: AWS with Kubernetes and Terraform (infrastructure as code), in a post-acquisition program delivered in 1.5 years against a 2-year plan.',
  },
];

export const projectsDelivered = '20+';

// Where each technology on the page was used hands-on. Every line repeats facts from the CV and the project cards.
// `did` is the first-person line on the page; `chat` is the same fact in #askToTPM's voice, when the wording differs.
export const handsOn = [
  {
    id: 'lakehouse',
    stack: 'Databricks, Spark SQL, Python',
    did: 'I map friction and drop-offs in the payment-journey data on Databricks myself, and build the AI agents and agent skills that run inside the lakehouse ecosystem.',
    chat: 'Maps friction and drop-offs in the payment-journey data on Databricks himself, and builds the AI agents and agent skills that run inside the lakehouse ecosystem.',
    proof: 'project-applied-ai-journey-payments',
  },
  {
    id: 'agents',
    stack: 'LLMs, RAG, MCP, agents',
    did: 'I connect agents to Databricks, Amplitude and Datadog through MCP, and I built #askToTPM, the agent on this page: retrieval, job matching and an optional on-device LLM.',
    chat: 'Connects agents to Databricks, Amplitude and Datadog through MCP, and built #askToTPM, the agent on his portfolio: retrieval, job matching and an optional on-device LLM.',
    proof: 'project-applied-ai-journey-payments',
    code: 'https://github.com/wesleyzilva/portfolio/tree/main/src/chat',
    codeLabel: 'Code of #askToTPM',
  },
  {
    id: 'cloud',
    stack: 'AWS, Kubernetes, Terraform',
    did: 'Hands-on in the post-acquisition cloud migration: workloads on Kubernetes in AWS, infrastructure as code with Terraform, zero-downtime criteria and automated rollback.',
    proof: 'project-cloud-migration',
  },
  {
    id: 'security',
    stack: 'Veracode, Rapid7, Wiz, CI/CD',
    did: 'I built the DevSecOps guardrails and ran the remediation of 1,200+ vulnerabilities across 100+ applications.',
    chat: 'Built the DevSecOps guardrails and ran the remediation of 1,200+ vulnerabilities across 100+ applications.',
    proof: 'project-security-compliance',
  },
  {
    id: 'full-stack',
    stack: 'Java, Spring Boot, Angular, .NET',
    did: 'Five years as a full stack engineer on billing and CRM platforms, including mainframe modernization into cloud-native microservices. Certified Angular and JavaScript developer.',
    proof: 'career',
    proofLabel: 'Career, 2016 – 2021',
  },
  {
    id: 'operations',
    stack: 'Oracle, PL/SQL, Shell, Unix/Linux',
    did: 'Shell Script and PL/SQL automation for OracleDB batch tuning on telecom BSS/OSS platforms, plus Tuxedo and WebLogic tuning for high availability.',
    proof: 'career',
    proofLabel: 'Career, 2013 – 2016',
  },
  {
    id: 'product',
    stack: 'Next.js, NestJS, TypeScript',
    did: 'I built ONGanizator end to end as founder of DataSocIAl: Next.js and React on the front end and a modular NestJS API, in one TypeScript monorepo.',
    chat: 'Built ONGanizator end to end as founder of DataSocIAl: Next.js and React on the front end and a modular NestJS API, in one TypeScript monorepo.',
    proof: 'brand-datasocial',
    proofLabel: 'Founder section',
    code: 'https://github.com/wesleyzilva/ONGanizator',
    codeLabel: 'Code on GitHub',
  },
];

export const workModel = [
  'Remote-first and distributed teams',
  'Timezone overlap with US and Europe',
  'Nearshore and offshore readiness',
  '24h response for interview and project discussions',
];

export const certifications = [
  'Professional Scrum Master III (PSM III)',
  'Lean Six Sigma Yellow Belt',
  'Certified Angular Developer',
  'Certified JavaScript Developer',
  'Datadog - Tagging Best Practices',
  'Datadog - Dashboards',
];

// Every CV is a Harvard Resume, the one format for every CV: built by scripts/cv/build_cvs.py from
// scripts/cv/content/<lang>.json, ATS-friendly,
// 2 pages, with the same roles, dates and numbers as LinkedIn and this site. English and Portuguese carry both
// profiles; the other languages carry the Applied AI Engineer & Agentic TPM CV. Old classic CV links keep working:
// the build copies each language's current CV over its old file name.
export const cvLanguages = [
  { lang: 'en', name: 'English', namePt: 'inglês', native: 'English' },
  { lang: 'pt', name: 'Portuguese', namePt: 'português', native: 'Português' },
  { lang: 'es', name: 'Spanish', namePt: 'espanhol', native: 'Español' },
  { lang: 'fr', name: 'French', namePt: 'francês', native: 'Français' },
  { lang: 'zh', name: 'Chinese', namePt: 'chinês', native: '中文' },
  { lang: 'ar', name: 'Arabic', namePt: 'árabe', native: 'العربية' },
  { lang: 'hi', name: 'Hindi', namePt: 'hindi', native: 'हिंदी' },
];

const AGENTIC_CV = 'Applied AI Engineer & Agentic TPM';

const cvLabels = ({ lang, title }) => {
  const language = cvLanguages.find((item) => item.lang === lang);
  if (lang === 'en') return { label: `Harvard Resume: ${title}`, labelPt: `CV Harvard em inglês: ${title}` };
  if (lang === 'pt') return { label: `Harvard Resume in Portuguese: ${title}`, labelPt: `CV Harvard em português: ${title}` };
  return {
    label: `Harvard Resume in ${language.name} (${language.native}): ${title}`,
    labelPt: `CV Harvard em ${language.namePt} (${language.native}): ${title}`,
  };
};

export const cvFiles = [
  {
    id: 'agentic-tpm',
    lang: 'en',
    title: AGENTIC_CV,
    fileName: 'WesleySilva_TPM_AIengineer_EN.pdf',
    description: 'Applied AI on payments data, agentic delivery, MCP, GenAI, Databricks, DevSecOps and SAFe.',
  },
  {
    id: 'it-coordinator',
    lang: 'en',
    title: 'IT Coordinator',
    fileName: 'WesleySilva_ITCoordinator_EN.pdf',
    description: 'Squad and vendor coordination, ITIL/ITSM operations, DevSecOps compliance and data platforms.',
  },
  {
    id: 'agentic-tpm',
    lang: 'pt',
    title: AGENTIC_CV,
    fileName: 'WesleySilva_TPM_AIengineer_PT.pdf',
    description: 'IA aplicada em dados de pagamentos, entrega agentic, MCP, GenAI, Databricks, DevSecOps e SAFe.',
  },
  {
    id: 'it-coordinator',
    lang: 'pt',
    title: 'IT Coordinator',
    fileName: 'WesleySilva_ITCoordinator_PT.pdf',
    description: 'Coordenação de squads e fornecedores, operações ITIL/ITSM, compliance DevSecOps e plataformas de dados.',
  },
  { id: 'agentic-tpm', lang: 'es', title: AGENTIC_CV, fileName: 'WesleySilva_TPM_AIengineer_ES.pdf' },
  { id: 'agentic-tpm', lang: 'fr', title: AGENTIC_CV, fileName: 'WesleySilva_TPM_AIengineer_FR.pdf' },
  { id: 'agentic-tpm', lang: 'zh', title: AGENTIC_CV, fileName: 'WesleySilva_TPM_AIengineer_ZH.pdf' },
  { id: 'agentic-tpm', lang: 'ar', title: AGENTIC_CV, fileName: 'WesleySilva_TPM_AIengineer_AR.pdf' },
  { id: 'agentic-tpm', lang: 'hi', title: AGENTIC_CV, fileName: 'WesleySilva_TPM_AIengineer_HI.pdf' },
].map((cv) => ({ ...cv, ...cvLabels(cv), language: cvLanguages.find((item) => item.lang === cv.lang).native }));

// The CV of a profile in a language; the Applied AI Engineer & Agentic TPM CV exists in every language.
export const cvFor = (lang, id = 'agentic-tpm') => cvFiles.find((cv) => cv.lang === lang && cv.id === id) ?? null;

export const atsCvDownloads = cvFiles.filter((cv) => cv.lang === 'en');

// The short link of a CV (public/cv/<code>/, from scripts/cv/build_cvs.py): it opens the PDF on a phone and counts
// the download. The chat shows its QR code (public/cv/<code>/qr.svg) next to the download button.
export const cvShortCode = (cv) => (cv.id === 'it-coordinator' ? `${cv.lang}-itc` : cv.lang);
export const cvShortLink = (cv) => `wesleyzilva.github.io/portfolio/cv/${cvShortCode(cv)}`;

// "Squad and vendor…" reads "squad and vendor…" inside a sentence; acronyms such as "IA" stay as they are.
const lowerFirst = (text) => (/^[A-Z][a-zà-ú]/.test(text) ? `${text[0].toLowerCase()}${text.slice(1)}` : text);

// What a CV profile covers, in English or Portuguese, for the chat and llms.txt.
export const cvCoverage = (cv, isPt = false) => (isPt
  ? `O CV de ${cv.title} cobre ${lowerFirst(cvFor('pt', cv.id).description)}`
  : `The ${cv.title} CV covers ${lowerFirst(cvFor('en', cv.id).description)}`);

export const workFilters = [
  { id: 'all', label: 'All work', labelPt: 'Tudo' },
  { id: 'applied-ai', label: 'Applied AI', labelPt: 'IA aplicada' },
  { id: 'delivery', label: 'Program delivery', labelPt: 'Entrega de programas' },
  { id: 'data', label: 'Data platforms', labelPt: 'Plataformas de dados' },
  { id: 'engineering', label: 'Engineering and operations', labelPt: 'Engenharia e operações' },
  { id: 'founder', label: 'Founder', labelPt: 'Founder' },
];

// Same facts as the LinkedIn profile (source of truth) and the ATS CVs.
export const resultsLedger = [
  { period: 'Aug 2026 – present', what: 'Checkout transaction drop-offs in enterprise utility billing flows', result: '−20%', proof: 'project-applied-ai-journey-payments' },
  { period: 'Aug 2026 – present', what: 'Feature definition and PRD delivery cycle time, with GenAI workflows', result: '−35%', proof: 'project-applied-ai-journey-payments' },
  { period: 'Nov 2024 – Aug 2026', what: 'Payment flows a month on a Databricks/Spark lakehouse, at 100% transactional accuracy', result: 'R$500M+', proof: 'project-data-modernization' },
  { period: 'Nov 2024 – Aug 2026', what: 'Security risk across 100+ applications in 6 months, 1,200+ vulnerabilities eliminated', result: '−90%', proof: 'project-security-compliance' },
  { period: 'Apr 2021 – Nov 2024', what: 'SDLC delivery speed after the GitHub Copilot and GenAI rollout', result: 'up to +45%', proof: 'career' },
  { period: 'Apr 2021 – Nov 2024', what: 'International squads synchronized in SAFe PI Planning', result: '5 squads, 35+ people', proof: 'career' },
];

export const focusRoles = [
  {
    id: 'applied-ai',
    title: 'Applied AI Engineer',
    summary: 'AI that ships on payments data: models, retrieval and agents grounded in real journeys.',
    question: 'What has he built as an Applied AI Engineer?',
    questionPt: 'O que ele construiu como Applied AI Engineer?',
    points: [
      { text: 'An LLM-based recommendation system that anticipates the customer journey, with 20% fewer checkout drop-offs.', proof: 'project-applied-ai-journey-payments' },
      { text: 'Journey analytics on Databricks, Amplitude and Datadog to find where users drop off in B2B payment flows.', proof: 'project-applied-ai-journey-payments' },
      { text: 'Retrieval and agents: #askToTPM, the agent on this page, answers only from my CV, with sources and guardrails.', proof: 'profile-agentic' },
      { text: 'AI search and triage for LegalTech that cut the legal operation SLA by 12%.', proof: 'project-applied-ai' },
      { text: 'TensorFlow.js labs for my postgraduate in AI Engineering: a recommender system and YOLO computer vision.', href: 'https://github.com/wesleyzilva/AppliedAIEngineer' },
    ],
  },
  {
    id: 'agentic-tpm',
    title: 'Agentic TPM',
    summary: 'Technical programs run with AI agents in the loop and people accountable for the outcome.',
    question: 'What does he know about agentic delivery?',
    questionPt: 'O que ele sabe sobre entrega agentic e IA?',
    points: [
      { text: 'SAFe PI Planning for 5 international squads (35+ people), aligned with C-level OKRs.', proof: 'career' },
      { text: 'GitHub Copilot and GenAI rollout across engineering teams: up to 45% faster SDLC.', proof: 'career' },
      { text: 'Agentic workflows with MCP and GenAI in discovery: 35% shorter feature definition and PRD cycles.', proof: 'project-applied-ai-journey-payments' },
      { text: 'DevSecOps program across 100+ applications: 90% less security risk in 6 months.', proof: 'project-security-compliance' },
      { text: 'Databricks/Spark lakehouse migration with MLOps: 100% transactional accuracy for R$500M+ a month.', proof: 'project-data-modernization' },
    ],
  },
];

export const education = [
  { school: 'Centro Universitário Plínio Leite', program: 'Postgraduate in AI Engineering', period: 'Oct 2026 – 2027 (expected)' },
  { school: 'Federal University of São Carlos (UFSCar)', program: 'Postgraduate in Software Engineering, Web, Java and Databases', period: '2018 – 2019' },
  { school: 'Centro Universitário Central Paulista (UNICEP)', program: "Bachelor's Degree in Electrical Engineering", period: '2005 – 2011' },
];

export const languages = [
  { name: 'English', level: 'Full professional' },
  { name: 'Spanish', level: 'Elementary' },
  { name: 'Chinese', level: 'Elementary' },
  { name: 'Portuguese', level: 'Native' },
];

export const contactLinks = {
  email: 'wesley.zilva@gmail.com',
  phone: '+5516997212966',
  whatsapp: 'https://wa.me/5516997212966?text=Hi%20Wesley%2C%20I%20found%20your%20portfolio',
  linkedin: 'https://www.linkedin.com/in/wesleyzilva/',
  github: 'https://github.com/wesleyzilva',
  loom: 'https://www.loom.com/share/3d9412b9affd42d4b438aa9bb0d58c21',
  onganizator: 'https://wesleyzilva.github.io/ONGanizator/',
  onganizatorCode: 'https://github.com/wesleyzilva/ONGanizator',
};
