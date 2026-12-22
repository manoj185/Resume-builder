export interface SummaryTemplate {
  id: string;
  archetypeId: string;
  archetypeName: string;
  style: 'High-Impact & Quantified' | 'Technical & Systems' | 'Strategic & Visionary' | 'Modern & Growth';
  text: string;
  tags: string[];
}

export interface ExperiencePositionTemplate {
  id: string;
  archetypeId: string;
  archetypeName: string;
  position: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
  tags: string[];
}

export interface IndustryArchetype {
  id: string;
  name: string;
  iconName: 'code' | 'brain' | 'compass' | 'palette' | 'shield' | 'trending-up' | 'target' | 'dollar-sign' | 'activity' | 'briefcase';
  description: string;
  targetRoles: string[];
  summaries: SummaryTemplate[];
  experiences: ExperiencePositionTemplate[];
}

export const INDUSTRY_ARCHETYPES: IndustryArchetype[] = [
  {
    id: 'software-engineering',
    name: 'Software Engineering & Tech',
    iconName: 'code',
    description: 'Full-stack, backend, frontend, and distributed systems engineering roles.',
    targetRoles: ['Full Stack Engineer', 'Frontend Developer', 'Backend Engineer', 'Software Architect'],
    summaries: [
      {
        id: 'se-sum-1',
        archetypeId: 'software-engineering',
        archetypeName: 'Software Engineering & Tech',
        style: 'High-Impact & Quantified',
        text: 'Results-driven Senior Full Stack Software Engineer with 7+ years of experience architecting resilient distributed systems and responsive web applications. Proven track record scaling microservices to 10M+ daily requests while cutting p99 latency by 42%. Champion of TypeScript, React, Node.js, and cloud-native CI/CD practices that accelerate engineering release velocity.',
        tags: ['TypeScript', 'React', 'Microservices', 'Latency', 'Scale'],
      },
      {
        id: 'se-sum-2',
        archetypeId: 'software-engineering',
        archetypeName: 'Software Engineering & Tech',
        style: 'Technical & Systems',
        text: 'Full Stack Engineer specializing in modern JavaScript/TypeScript ecosystems, event-driven architectures, and scalable cloud deployments. Adept at bridging design systems with high-throughput PostgreSQL/Redis backends. Passionate about clean code, automated end-to-end testing, and mentoring junior developers in Agile Scrum sprints.',
        tags: ['Event-Driven', 'PostgreSQL', 'Redis', 'Clean Code', 'Testing'],
      },
      {
        id: 'se-sum-3',
        archetypeId: 'software-engineering',
        archetypeName: 'Software Engineering & Tech',
        style: 'Modern & Growth',
        text: 'Innovative product-minded engineer experienced in zero-to-one feature delivery and rapid iterative prototyping. Combines deep proficiency in Next.js, GraphQL, and AWS with sharp business acumen to translate ambiguous user needs into high-converting, robust digital products.',
        tags: ['Product-Minded', 'Next.js', 'GraphQL', 'AWS', 'Startups'],
      },
    ],
    experiences: [
      {
        id: 'se-exp-1',
        archetypeId: 'software-engineering',
        archetypeName: 'Software Engineering & Tech',
        position: 'Senior Full Stack Engineer',
        company: 'Stripe Ecosystem Partner / Cloud Payments',
        location: 'San Francisco, CA (Hybrid)',
        startDate: '2022',
        endDate: 'Present',
        current: true,
        bullets: [
          'Architected and delivered multi-tenant billing engine using React, TypeScript, and Node.js microservices, processing $18M+ in quarterly transactions with 99.99% uptime.',
          'Spearheaded frontend migration to Next.js 14 and Tailwind CSS, improving Core Web Vitals (LCP) by 48% and boosting SEO sign-up conversion by 24%.',
          'Engineered asynchronous event processing pipeline with Redis queues and PostgreSQL window functions, slashing background reconciliation duration from 45 to 3 minutes.',
          'Mentored 6 junior and mid-level engineers, instituted automated PR review gates, and elevated overall unit test coverage from 62% to 91%.',
        ],
        tags: ['FinTech', 'TypeScript', 'Node.js', 'Next.js', 'Redis'],
      },
      {
        id: 'se-exp-2',
        archetypeId: 'software-engineering',
        archetypeName: 'Software Engineering & Tech',
        position: 'Frontend Software Engineer',
        company: 'Vanguard SaaS Technologies',
        location: 'Austin, TX',
        startDate: '2019',
        endDate: '2022',
        current: false,
        bullets: [
          'Developed 35+ accessible, WCAG 2.1-compliant UI components in TypeScript and Storybook adopted across 4 major customer-facing web products.',
          'Reduced production bundle size by 38% through route-based code splitting, dynamic imports, and tree-shaking optimizations.',
          'Collaborated closely with UX design and product management to ship self-serve analytics dashboard, reducing customer support tickets by 31%.',
          'Established client-side performance monitoring with Sentry and web vitals telemetry, resolving top memory leaks within 2 sprints.',
        ],
        tags: ['Frontend', 'Accessibility', 'Storybook', 'Bundle Optimization'],
      },
    ],
  },
  {
    id: 'ai-data-science',
    name: 'AI, Machine Learning & Data',
    iconName: 'brain',
    description: 'Generative AI, machine learning engineering, data science, and analytics.',
    targetRoles: ['Machine Learning Engineer', 'Data Scientist', 'AI Researcher', 'Data Analytics Lead'],
    summaries: [
      {
        id: 'ai-sum-1',
        archetypeId: 'ai-data-science',
        archetypeName: 'AI, Machine Learning & Data',
        style: 'High-Impact & Quantified',
        text: 'Senior Machine Learning Engineer with 6+ years driving generative AI, computer vision, and predictive modeling from proof-of-concept to production inference at scale. Built low-latency RAG pipelines and fine-tuned open-source LLMs that reduced enterprise customer search time by 60% and unlocked $4.2M in annual recurring value.',
        tags: ['GenAI', 'RAG', 'LLMs', 'PyTorch', 'Inference'],
      },
      {
        id: 'ai-sum-2',
        archetypeId: 'ai-data-science',
        archetypeName: 'AI, Machine Learning & Data',
        style: 'Technical & Systems',
        text: 'Lead Data Scientist adept at translating complex multi-terabyte datasets into actionable executive insights and statistical predictive models. Deep expertise in Python, PyTorch, SQL, Snowflake, and BigQuery with a relentless focus on algorithmic fairness, hypothesis testing, and measurable business ROI.',
        tags: ['Data Science', 'Snowflake', 'BigQuery', 'A/B Testing', 'Statistics'],
      },
      {
        id: 'ai-sum-3',
        archetypeId: 'ai-data-science',
        archetypeName: 'AI, Machine Learning & Data',
        style: 'Modern & Growth',
        text: 'MLOps and AI engineer specializing in scalable model deployment, vector database retrieval, and GPU inference optimization. Proven ability to architect fault-tolerant model serving pipelines using Docker, Kubernetes, and Triton, cutting latency by 55% while maintaining strict data governance.',
        tags: ['MLOps', 'Vector DB', 'Kubernetes', 'Triton', 'GPU Optimization'],
      },
    ],
    experiences: [
      {
        id: 'ai-exp-1',
        archetypeId: 'ai-data-science',
        archetypeName: 'AI, Machine Learning & Data',
        position: 'Senior Machine Learning Engineer',
        company: 'Cognitive Systems AI Labs',
        location: 'New York, NY (Hybrid)',
        startDate: '2022',
        endDate: 'Present',
        current: true,
        bullets: [
          'Architected enterprise RAG intelligence engine leveraging vector embeddings and hybrid search, querying 2M+ legal and financial documents in under 220ms.',
          'Fine-tuned domain-specific LLM parameters using LoRA on custom datasets, improving token classification F1-score from 0.78 to 0.93.',
          'Built automated drift monitoring and retraining pipelines with MLflow and Airflow, reducing inference failure incidents by 85%.',
          'Partnered with enterprise security teams to implement robust guardrails and prompt-injection defenses compliant with SOC 2 guidelines.',
        ],
        tags: ['RAG', 'LoRA', 'MLflow', 'Airflow', 'Security'],
      },
      {
        id: 'ai-exp-2',
        archetypeId: 'ai-data-science',
        archetypeName: 'AI, Machine Learning & Data',
        position: 'Data Scientist & Analytics Specialist',
        company: 'Apex Data Platforms',
        location: 'Boston, MA',
        startDate: '2020',
        endDate: '2022',
        current: false,
        bullets: [
          'Constructed customer churn prediction model using gradient boosting (XGBoost), enabling preemptive outreach that preserved $1.8M in annual subscriptions.',
          'Designed centralized dbt data models and automated Snowflake pipelines, consolidating metrics across 8 siloed transactional databases.',
          'Formulated and evaluated 40+ multivariate A/B tests on core monetization funnels, driving a cumulative 18% lift in checkout conversion.',
          'Developed interactive executive dashboards in Tableau tracking customer lifetime value (LTV) and cohort retention metrics.',
        ],
        tags: ['XGBoost', 'Snowflake', 'dbt', 'A/B Testing', 'Tableau'],
      },
    ],
  },
  {
    id: 'product-management',
    name: 'Product Management & Agile',
    iconName: 'compass',
    description: 'B2B/B2C product management, technical roadmaps, and cross-functional leadership.',
    targetRoles: ['Senior Product Manager', 'Technical PM', 'Group PM', 'Head of Product'],
    summaries: [
      {
        id: 'pm-sum-1',
        archetypeId: 'product-management',
        archetypeName: 'Product Management & Agile',
        style: 'High-Impact & Quantified',
        text: 'Customer-obsessed Senior Product Manager with 8+ years guiding B2B and SaaS software products from discovery to multi-million dollar scale. Generated $12M+ in net-new ARR by aligning user pain points with technical feasibility and rigorous qualitative discovery. Expert in roadmap prioritization, North Star metric alignment, and cross-functional sprint delivery.',
        tags: ['Product Strategy', 'B2B SaaS', 'Discovery', 'ARR Growth', 'OKRs'],
      },
      {
        id: 'pm-sum-2',
        archetypeId: 'product-management',
        archetypeName: 'Product Management & Agile',
        style: 'Strategic & Visionary',
        text: 'Strategic Product Leader recognized for transforming complex technical capabilities into intuitive, market-winning consumer solutions. Proven ability to lead cross-functional squads of 15+ engineers and designers, fostering a culture of continuous customer validation, rapid experimentation, and data-driven prioritization.',
        tags: ['Cross-Functional', 'User Validation', 'Experimentation', 'Vision'],
      },
      {
        id: 'pm-sum-3',
        archetypeId: 'product-management',
        archetypeName: 'Product Management & Agile',
        style: 'Modern & Growth',
        text: 'Technical Product Manager with a strong computer science background bridging engineering, design, and enterprise customer stakeholders. Proven track record leading API-first platforms and developer tooling that expanded developer ecosystem adoption by 180%.',
        tags: ['Technical PM', 'API-First', 'Developer Tools', 'Ecosystem'],
      },
    ],
    experiences: [
      {
        id: 'pm-exp-1',
        archetypeId: 'product-management',
        archetypeName: 'Product Management & Agile',
        position: 'Senior Product Manager',
        company: 'Elevate Enterprise Software',
        location: 'Seattle, WA',
        startDate: '2021',
        endDate: 'Present',
        current: true,
        bullets: [
          'Spearheaded end-to-end product lifecycle for flagship workflow automation suite, scaling active monthly users from 120K to 450K within 14 months.',
          'Conducted 60+ discovery interviews and customer journey mapping sessions, uncovering unmet needs that informed a roadmap delivering $4.6M in expansion revenue.',
          'Instituted RICE prioritization framework across 3 engineering pods, decreasing average feature delivery lead time by 30% and eliminating 40+ backlogged items.',
          'Defined and reported North Star engagement metrics to C-suite and board members, maintaining 118% net revenue retention.',
        ],
        tags: ['Roadmap', 'RICE', 'Customer Discovery', 'Retention'],
      },
      {
        id: 'pm-exp-2',
        archetypeId: 'product-management',
        archetypeName: 'Product Management & Agile',
        position: 'Product Manager',
        company: 'Nexus Cloud Solutions',
        location: 'Denver, CO',
        startDate: '2018',
        endDate: '2021',
        current: false,
        bullets: [
          'Launched self-serve team collaboration workspace from inception to General Availability, onboarding 8,000+ business teams in the first quarter.',
          'Collaborated with product marketing and sales to craft GTM strategy, sales enablement collateral, and in-app onboarding walkthroughs.',
          'Iterated on core onboarding funnel via Mixpanel funnel drop-off analysis, increasing day-7 user retention by 22%.',
          'Managed bi-weekly sprint planning, backlog refinement, and retrospectives for 9 engineers and 2 UX designers in Jira.',
        ],
        tags: ['GTM', 'Mixpanel', 'Onboarding', 'Agile Scrum'],
      },
    ],
  },
  {
    id: 'product-design',
    name: 'Product Design & UI/UX',
    iconName: 'palette',
    description: 'UI/UX design, design systems, user research, and interaction design.',
    targetRoles: ['Senior Product Designer', 'Staff UX Designer', 'UI Architect', 'Design Lead'],
    summaries: [
      {
        id: 'des-sum-1',
        archetypeId: 'product-design',
        archetypeName: 'Product Design & UI/UX',
        style: 'High-Impact & Quantified',
        text: 'Senior Product Designer with 7+ years crafting scalable design systems and accessible digital experiences that drive measurable business outcomes. Led redesigns that increased user task completion rates by 35% and reduced drop-off in high-intent conversion flows. Champion of user research, interactive micro-prototypes, and WCAG AA accessibility.',
        tags: ['Design Systems', 'WCAG AA', 'User Research', 'Conversion Lift'],
      },
      {
        id: 'des-sum-2',
        archetypeId: 'product-design',
        archetypeName: 'Product Design & UI/UX',
        style: 'Technical & Systems',
        text: 'Staff UX/UI Designer specializing in multi-platform design tokens, modular component architectures, and Figma component libraries. Passionate about empowering engineering and design teams to build cohesive, delightful products with speed and precision.',
        tags: ['Figma Tokens', 'Component Library', 'Design Tokens', 'Design Ops'],
      },
      {
        id: 'des-sum-3',
        archetypeId: 'product-design',
        archetypeName: 'Product Design & UI/UX',
        style: 'Modern & Growth',
        text: 'Human-centered designer skilled at synthesizing qualitative user observations into elegant, intuitive interfaces. Adept at rapid wireframing, usability benchmarking, and cross-functional collaboration with frontend engineers to ensure pixel-perfect production execution.',
        tags: ['Human-Centered', 'Wireframing', 'Prototyping', 'Usability'],
      },
    ],
    experiences: [
      {
        id: 'des-exp-1',
        archetypeId: 'product-design',
        archetypeName: 'Product Design & UI/UX',
        position: 'Lead Product Designer',
        company: 'Aura Design Systems / FinTech',
        location: 'San Francisco, CA',
        startDate: '2022',
        endDate: 'Present',
        current: true,
        bullets: [
          'Conceived and unified enterprise design system of 200+ Figma components and design tokens adopted across 5 flagship web and mobile applications.',
          'Conducted 45 moderated usability testing sessions and card-sorting studies, identifying critical UX bottlenecks and improving checkout completion by 28%.',
          'Partnered with frontend engineering to ensure 100% WCAG 2.1 AA accessibility compliance across all production web applications.',
          'Mentored 4 junior designers in heuristic evaluation, micro-interaction prototyping in Framer, and stakeholder critique presentation.',
        ],
        tags: ['Design System', 'Accessibility', 'Figma', 'Framer'],
      },
      {
        id: 'des-exp-2',
        archetypeId: 'product-design',
        archetypeName: 'Product Design & UI/UX',
        position: 'Senior UX/UI Designer',
        company: 'Catalyst Digital Labs',
        location: 'Chicago, IL',
        startDate: '2019',
        endDate: '2022',
        current: false,
        bullets: [
          'Redesigned core mobile onboarding flow, shortening average account setup time from 9.2 to 3.4 minutes and boosting signup conversion by 33%.',
          'Created interactive high-fidelity prototypes for client presentations, securing $1.2M in annual enterprise software contract renewals.',
          'Established quantitative usability scorecards (SUS) to benchmark release-over-release user satisfaction improvements.',
          'Collaborated in Figma and FigJam with product managers to map user journey states, edge cases, and empty states.',
        ],
        tags: ['Mobile UX', 'Prototypes', 'SUS Score', 'User Journeys'],
      },
    ],
  },
  {
    id: 'devops-cloud-security',
    name: 'DevOps, Cloud & Security',
    iconName: 'shield',
    description: 'Cloud infrastructure, site reliability, CI/CD automation, and cybersecurity.',
    targetRoles: ['DevOps Engineer', 'Site Reliability Engineer', 'Cloud Architect', 'Cybersecurity Specialist'],
    summaries: [
      {
        id: 'ops-sum-1',
        archetypeId: 'devops-cloud-security',
        archetypeName: 'DevOps, Cloud & Security',
        style: 'High-Impact & Quantified',
        text: 'Senior Site Reliability & Cloud Architect with 8+ years architecting zero-downtime AWS/GCP infrastructure and automated CI/CD pipelines. Maintained 99.995% service availability across multi-region Kubernetes clusters supporting 25M+ active users. Expert in Terraform, GitOps, Datadog observability, and cloud cost optimization that saved $480K annually.',
        tags: ['Kubernetes', 'Terraform', 'AWS', 'Datadog', '99.995% SLA'],
      },
      {
        id: 'ops-sum-2',
        archetypeId: 'devops-cloud-security',
        archetypeName: 'DevOps, Cloud & Security',
        style: 'Strategic & Visionary',
        text: 'Cybersecurity & Infrastructure Engineer focused on DevSecOps, threat modeling, and zero-trust IAM architectures. Proven track record leading SOC 2 Type II and ISO 27001 compliance certifications while automating vulnerability remediation pipelines.',
        tags: ['SOC 2', 'ISO 27001', 'Zero Trust', 'DevSecOps', 'IAM'],
      },
      {
        id: 'ops-sum-3',
        archetypeId: 'devops-cloud-security',
        archetypeName: 'DevOps, Cloud & Security',
        style: 'Technical & Systems',
        text: 'DevOps Engineer passionate about immutable infrastructure, chaos engineering, and rapid automated release cycles. Skilled in Docker containerization, ArgoCD GitOps, and blameless post-mortem culture that slashes Mean Time to Recovery (MTTR) by 65%.',
        tags: ['Docker', 'ArgoCD', 'GitOps', 'MTTR Reduction', 'Chaos Engineering'],
      },
    ],
    experiences: [
      {
        id: 'ops-exp-1',
        archetypeId: 'devops-cloud-security',
        archetypeName: 'DevOps, Cloud & Security',
        position: 'Lead DevOps & SRE Engineer',
        company: 'Helios Global Cloud Infrastructure',
        location: 'Seattle, WA (Remote)',
        startDate: '2021',
        endDate: 'Present',
        current: true,
        bullets: [
          'Architected multi-region Kubernetes (EKS) infrastructure handling 18,000 requests/sec with automated horizontal pod autoscaling and zero recorded downtime.',
          'Engineered GitHub Actions CI/CD pipelines with automated canary rollouts, reducing deployment lead time from 2 hours to 8 minutes.',
          'Spearheaded cloud cost optimization (FinOps) initiative, rightsizing EC2 and RDS instances to reduce annual AWS expenditure by $340K (26%).',
          'Configured comprehensive Prometheus, Grafana, and Datadog monitoring alerts, reducing Mean Time to Detect (MTTD) incidents by 70%.',
        ],
        tags: ['Kubernetes', 'EKS', 'FinOps', 'Datadog', 'Canary Rollout'],
      },
      {
        id: 'ops-exp-2',
        archetypeId: 'devops-cloud-security',
        archetypeName: 'DevOps, Cloud & Security',
        position: 'Cloud Infrastructure & Security Engineer',
        company: 'Sentinel Defense Systems',
        location: 'Washington, DC',
        startDate: '2018',
        endDate: '2021',
        current: false,
        bullets: [
          'Automated full cloud environment provisioning via modular Terraform templates, enabling instant spin-up of staging and production environments.',
          'Led SOC 2 Type II audit readiness with zero major non-conformities, implementing least-privilege IAM policies and automated secret rotation.',
          'Integrated static code analysis (SonarQube) and container vulnerability scanning (Trivy) directly into PR checks, remediating 95% of security flaws pre-merge.',
          'Authored comprehensive disaster recovery playbooks and executed simulated failover exercises satisfying strict regulatory SLAs.',
        ],
        tags: ['Terraform', 'SOC 2', 'SonarQube', 'Disaster Recovery'],
      },
    ],
  },
  {
    id: 'marketing-brand',
    name: 'Growth Marketing & Brand',
    iconName: 'trending-up',
    description: 'Demand generation, SEO, performance marketing, content, and brand positioning.',
    targetRoles: ['Growth Marketing Manager', 'Demand Gen Lead', 'Brand Strategist', 'SEO Director'],
    summaries: [
      {
        id: 'mkt-sum-1',
        archetypeId: 'marketing-brand',
        archetypeName: 'Growth Marketing & Brand',
        style: 'High-Impact & Quantified',
        text: 'Data-driven Growth Marketing Director with 7+ years scaling B2B and D2C customer acquisition, organic search discoverability, and paid social funnels. Scaled ARR from $3M to $16M by orchestrating cross-channel paid campaigns with a 4.2x ROAS and building an SEO content engine generating 650K monthly organic visits.',
        tags: ['Growth Marketing', 'ROAS', 'SEO', 'Customer Acquisition', 'ARR Growth'],
      },
      {
        id: 'mkt-sum-2',
        archetypeId: 'marketing-brand',
        archetypeName: 'Growth Marketing & Brand',
        style: 'Strategic & Visionary',
        text: 'Senior Brand and Content Strategist adept at crafting resonant brand narratives, omnichannel campaigns, and compelling product messaging that elevate brand authority and drive sustainable organic demand.',
        tags: ['Brand Narrative', 'Omnichannel', 'Content Strategy', 'Messaging'],
      },
      {
        id: 'mkt-sum-3',
        archetypeId: 'marketing-brand',
        archetypeName: 'Growth Marketing & Brand',
        style: 'Modern & Growth',
        text: 'Performance Marketing Specialist focused on lifecycle email automation, conversion rate optimization (CRO), and attribution modeling. Increased email-driven revenue by 85% through behavioral segmentation and rigorous A/B subject line testing.',
        tags: ['CRO', 'Lifecycle Email', 'Attribution', 'Segmentation', 'A/B Testing'],
      },
    ],
    experiences: [
      {
        id: 'mkt-exp-1',
        archetypeId: 'marketing-brand',
        archetypeName: 'Growth Marketing & Brand',
        position: 'Head of Growth Marketing',
        company: 'Velocity Brand Group',
        location: 'New York, NY',
        startDate: '2021',
        endDate: 'Present',
        current: true,
        bullets: [
          'Managed $2.4M annual performance marketing budget across Google Ads, Meta, and LinkedIn, maintaining an average Customer Acquisition Cost (CAC) 28% below target.',
          'Built high-velocity SEO organic growth engine, publishing 120+ keyword-targeted articles that drove 800K+ monthly organic impressions.',
          'Spearheaded website CRO redesign in partnership with UX team, boosting landing page visitor-to-lead conversion rate from 2.8% to 5.4%.',
          'Implemented full multi-touch attribution model in Google Analytics 4 and HubSpot, eliminating $180K in wasted ad spend on non-performing channels.',
        ],
        tags: ['CAC Optimization', 'SEO Engine', 'CRO', 'Attribution Modeling'],
      },
      {
        id: 'mkt-exp-2',
        archetypeId: 'marketing-brand',
        archetypeName: 'Growth Marketing & Brand',
        position: 'Lifecycle & Demand Generation Manager',
        company: 'Summit SaaS Network',
        location: 'Los Angeles, CA',
        startDate: '2019',
        endDate: '2021',
        current: false,
        bullets: [
          'Architected 12 automated email nurture workflows in HubSpot, accelerating sales-qualified lead (SQL) pipeline velocity by 34%.',
          'Orchestrated co-marketing webinar series with industry leaders, attracting 4,500+ registrations and generating $620K in influenced pipeline.',
          'A/B tested promotional discount structures and checkout upsell modals, generating an immediate 14% lift in Average Order Value (AOV).',
          'Managed weekly paid social testing cycles, identifying top creative hooks and decreasing blended CPL by 21%.',
        ],
        tags: ['HubSpot', 'Email Nurture', 'Webinars', 'AOV Lift'],
      },
    ],
  },
  {
    id: 'sales-bd',
    name: 'B2B Sales & Business Development',
    iconName: 'target',
    description: 'Enterprise account closing, consultative selling, outbound prospecting, and partnerships.',
    targetRoles: ['Enterprise Account Executive', 'Sales Director', 'Business Development Manager', 'Account Manager'],
    summaries: [
      {
        id: 'sls-sum-1',
        archetypeId: 'sales-bd',
        archetypeName: 'B2B Sales & Business Development',
        style: 'High-Impact & Quantified',
        text: 'High-performing Enterprise Account Executive with 8+ years surpassing annual quotas in competitive B2B SaaS and enterprise cloud markets. Generated $14.5M in closed-won revenue, consistently exceeding quota by 135%+ through MEDDIC deal qualification, executive C-suite alignment, and consultative value-based selling.',
        tags: ['Quota Overachievement', 'MEDDIC', 'B2B SaaS', 'C-Suite Closing'],
      },
      {
        id: 'sls-sum-2',
        archetypeId: 'sales-bd',
        archetypeName: 'B2B Sales & Business Development',
        style: 'Strategic & Visionary',
        text: 'Sales Leader and Enterprise Deal Closer recognized for transforming complex technical propositions into undeniable business value. Proven success managing full sales lifecycles from cold outbound prospecting through multi-stakeholder contract negotiations and legal procurement.',
        tags: ['Consultative Selling', 'Contract Negotiation', 'Procurement', 'Deal Strategy'],
      },
      {
        id: 'sls-sum-3',
        archetypeId: 'sales-bd',
        archetypeName: 'B2B Sales & Business Development',
        style: 'Modern & Growth',
        text: 'Results-obsessed Business Development Manager specializing in Fortune 500 account penetration and strategic partnership alliances. Adept at navigating complex procurement matrices and maintaining high-velocity deal pipelines in Salesforce and Outreach.',
        tags: ['Fortune 500', 'Partnerships', 'Salesforce', 'Pipeline Velocity'],
      },
    ],
    experiences: [
      {
        id: 'sls-exp-1',
        archetypeId: 'sales-bd',
        archetypeName: 'B2B Sales & Business Development',
        position: 'Senior Enterprise Account Executive',
        company: 'Apex Enterprise Solutions',
        location: 'San Francisco, CA',
        startDate: '2022',
        endDate: 'Present',
        current: true,
        bullets: [
          'Closed $4.8M in net-new ARR across 22 enterprise accounts in FY25, achieving 142% of annual quota and earning President\'s Club honors.',
          'Navigated multi-stakeholder deals involving CIOs, CISOs, and legal procurement teams with average deal sizes exceeding $220K.',
          'Pioneered MEDDIC qualification framework across the regional sales team, increasing opportunity-to-close win rate from 21% to 34%.',
          'Partnered with Customer Success on strategic account plans, generating $1.1M in expansion ARR within existing enterprise accounts.',
        ],
        tags: ['President\'s Club', 'Enterprise Closing', 'Win Rate', 'MEDDIC'],
      },
      {
        id: 'sls-exp-2',
        archetypeId: 'sales-bd',
        archetypeName: 'B2B Sales & Business Development',
        position: 'Business Development Director',
        company: 'Beacon Cloud Partners',
        location: 'Boston, MA',
        startDate: '2019',
        endDate: '2022',
        current: false,
        bullets: [
          'Built strategic channel partnership program from scratch, generating 45% of total inbound enterprise lead flow and $3.2M in attributed pipeline.',
          'Trained and mentored 8 inbound/outbound SDRs, improving monthly qualified demo volume by 48% across all account tiers.',
          'Authored standardized RFP and pitch deck repository, reducing proposal turnaround time from 7 days to 48 hours.',
          'Maintained 100% CRM hygiene in Salesforce with detailed prospect mapping and executive touchpoint tracking.',
        ],
        tags: ['Channel Partnerships', 'SDR Coaching', 'RFP Response', 'Salesforce'],
      },
    ],
  },
  {
    id: 'finance-accounting',
    name: 'Finance & Corporate Strategy',
    iconName: 'dollar-sign',
    description: 'FP&A financial modeling, corporate budgeting, GAAP accounting, and valuation.',
    targetRoles: ['Senior Financial Analyst', 'FP&A Manager', 'Corporate Controller', 'Finance Director'],
    summaries: [
      {
        id: 'fin-sum-1',
        archetypeId: 'finance-accounting',
        archetypeName: 'Finance & Corporate Strategy',
        style: 'High-Impact & Quantified',
        text: 'Analytical Finance & FP&A Leader with 7+ years directing corporate budgeting, financial modeling, and variance analysis for high-growth enterprises. Oversaw $85M operating budget, built dynamic multi-scenario DCF models, and identified $3.8M in cost redundancies that improved operating margin by 420 bps.',
        tags: ['FP&A', 'DCF Valuation', 'Budgeting', 'Variance Analysis', 'Margin Lift'],
      },
      {
        id: 'fin-sum-2',
        archetypeId: 'finance-accounting',
        archetypeName: 'Finance & Corporate Strategy',
        style: 'Technical & Systems',
        text: 'Detail-oriented Corporate Controller and CPA adept at GAAP/IFRS financial reporting, internal controls, and audit leadership. Proven track record leading smooth Big 4 financial audits and automating month-end close schedules from 14 days down to 4 days.',
        tags: ['GAAP / IFRS', 'Month-End Close', 'Audit Readiness', 'Internal Controls'],
      },
      {
        id: 'fin-sum-3',
        archetypeId: 'finance-accounting',
        archetypeName: 'Finance & Corporate Strategy',
        style: 'Strategic & Visionary',
        text: 'Strategic Financial Analyst skilled at M&A financial due diligence, unit economics modeling, and capital allocation frameworks that support C-suite executive decision-making and investor board relations.',
        tags: ['M&A Due Diligence', 'Unit Economics', 'Capital Allocation', 'Board Reporting'],
      },
    ],
    experiences: [
      {
        id: 'fin-exp-1',
        archetypeId: 'finance-accounting',
        archetypeName: 'Finance & Corporate Strategy',
        position: 'Finance & FP&A Manager',
        company: 'Meridian Holdings / Global Tech',
        location: 'New York, NY',
        startDate: '2021',
        endDate: 'Present',
        current: true,
        bullets: [
          'Led annual operating budget planning and monthly rolling forecast models across 6 business units totaling $95M in combined annual expenses.',
          'Built dynamic SaaS revenue forecast model incorporating cohort churn, ARR expansion, and CAC payback periods, improving projection accuracy to within 2%.',
          'Identified $2.6M in vendor redundancies through comprehensive spend categorization, renegotiating contracts to yield $750K in immediate cash savings.',
          'Prepared executive financial decks and board presentations highlighting EBITDA progression, cash runway, and working capital optimization.',
        ],
        tags: ['Budgeting', 'Forecasting', 'SaaS Metrics', 'EBITDA'],
      },
      {
        id: 'fin-exp-2',
        archetypeId: 'finance-accounting',
        archetypeName: 'Finance & Corporate Strategy',
        position: 'Senior Corporate Accountant',
        company: 'Vanguard Financial Group',
        location: 'Philadelphia, PA',
        startDate: '2018',
        endDate: '2021',
        current: false,
        bullets: [
          'Automated multi-currency intercompany reconciliations in NetSuite, compressing month-end close cycle from 12 business days to 5 days.',
          'Led internal controls assessment adhering to Sarbanes-Oxley (SOX) Section 404, remediating 8 historical audit deficiencies.',
          'Managed comprehensive corporate tax schedules and external Big 4 audit engagements with zero material audit adjustments.',
          'Executed cash management strategies optimizing daily treasury liquidity and short-term commercial paper investments.',
        ],
        tags: ['NetSuite', 'SOX 404', 'Month-End Close', 'Audit'],
      },
    ],
  },
  {
    id: 'healthcare-clinical',
    name: 'Healthcare & Clinical Operations',
    iconName: 'activity',
    description: 'Nursing, clinical care, hospital operations, patient advocacy, and triage.',
    targetRoles: ['Registered Nurse (RN)', 'Clinical Nurse Specialist', 'Healthcare Administrator', 'ICU Nurse'],
    summaries: [
      {
        id: 'hc-sum-1',
        archetypeId: 'healthcare-clinical',
        archetypeName: 'Healthcare & Clinical Operations',
        style: 'High-Impact & Quantified',
        text: 'Dedicated Clinical Nurse Specialist and RN with 8+ years providing compassionate, evidence-based patient care in acute medical-surgical and ICU settings. Maintained a 98% patient satisfaction rating while leading clinical protocol improvements that reduced hospital-acquired infections by 27%. Champion of interdisciplinary collaboration, patient advocacy, and Epic EHR precision.',
        tags: ['ICU / Acute Care', 'Patient Satisfaction', 'Infection Prevention', 'Epic EHR'],
      },
      {
        id: 'hc-sum-2',
        archetypeId: 'healthcare-clinical',
        archetypeName: 'Healthcare & Clinical Operations',
        style: 'Strategic & Visionary',
        text: 'Healthcare Operations Leader with a proven background bridging bedside clinical excellence with hospital administrative efficiency. Adept at staffing resource management, regulatory compliance (JCAHO/HIPAA), and quality care initiatives that elevate hospital safety benchmarks.',
        tags: ['Healthcare Ops', 'JCAHO / HIPAA', 'Staffing', 'Patient Safety'],
      },
      {
        id: 'hc-sum-3',
        archetypeId: 'healthcare-clinical',
        archetypeName: 'Healthcare & Clinical Operations',
        style: 'Modern & Growth',
        text: 'Patient-centered Registered Nurse experienced in rapid triage, acute trauma care, and multidisciplinary care planning. Recognized for calm decision-making during high-acuity crises, compassionate patient/family education, and zero medication administration errors.',
        tags: ['Triage', 'Crisis Care', 'Medication Safety', 'Patient Advocacy'],
      },
    ],
    experiences: [
      {
        id: 'hc-exp-1',
        archetypeId: 'healthcare-clinical',
        archetypeName: 'Healthcare & Clinical Operations',
        position: 'Charge Nurse & Clinical Specialist (ICU/Acute Care)',
        company: 'St. Jude Regional Medical Center',
        location: 'Dallas, TX',
        startDate: '2021',
        endDate: 'Present',
        current: true,
        bullets: [
          'Delivered advanced critical care to 400+ high-acuity patients annually, maintaining zero medication administration or documentation errors.',
          'Supervised unit operations, shift triage, and patient flow for 24-bed ICU, coordinating interdisciplinary care teams of physicians, therapists, and staff nurses.',
          'Chaired unit-based clinical quality committee, implementing new Central Line infection prevention protocols that reduced CLABSI rates by 35%.',
          'Trained and precepted 12 newly licensed registered nurses in Epic EHR documentation, telemetry interpretation, and clinical safety standards.',
        ],
        tags: ['Charge Nurse', 'ICU', 'CLABSI Reduction', 'Epic EHR', 'Precepting'],
      },
      {
        id: 'hc-exp-2',
        archetypeId: 'healthcare-clinical',
        archetypeName: 'Healthcare & Clinical Operations',
        position: 'Staff Registered Nurse (Medical-Surgical)',
        company: 'Providence Health Network',
        location: 'Houston, TX',
        startDate: '2018',
        endDate: '2021',
        current: false,
        bullets: [
          'Managed comprehensive care plans, IV therapy, and post-operative recovery for up to 6 acute medical-surgical patients per shift.',
          'Educated patients and family members regarding post-discharge medication schedules and rehabilitation protocols, contributing to an 18% reduction in 30-day readmissions.',
          'Earned annual Daisy Award nomination for exceptional bedside manner and clinical advocacy.',
          'Audited clinical shift handover protocols to improve documentation continuity across rotating nursing squads.',
        ],
        tags: ['Med-Surg', 'Discharge Education', 'Readmission Reduction', 'Daisy Award'],
      },
    ],
  },
  {
    id: 'executive-management',
    name: 'Executive Leadership & Operations',
    iconName: 'briefcase',
    description: 'C-suite, VP, General Management, Chief of Staff, and operational scale.',
    targetRoles: ['Vice President of Operations', 'Chief of Staff', 'General Manager', 'Director of Operations'],
    summaries: [
      {
        id: 'exec-sum-1',
        archetypeId: 'executive-management',
        archetypeName: 'Executive Leadership & Operations',
        style: 'High-Impact & Quantified',
        text: 'Executive Operations Leader with 12+ years directing organizational scale, P&L management, and enterprise transformation across high-growth international businesses. Built operational infrastructure scaling revenue from $20M to $110M while improving operating margin by 320 bps. Champion of data-driven OKRs, cross-functional leadership, and high-performance cultures.',
        tags: ['P&L Management', 'Scale $20M to $110M', 'Operating Margin', 'OKRs'],
      },
      {
        id: 'exec-sum-2',
        archetypeId: 'executive-management',
        archetypeName: 'Executive Leadership & Operations',
        style: 'Strategic & Visionary',
        text: 'Transformational General Manager adept at steering strategic turnarounds, post-merger integrations, and multi-department alignment. Recognized for transparent executive communication, talent development, and cultivating organizational resilience under macroeconomic shifts.',
        tags: ['Turnaround', 'Post-Merger Integration', 'Talent Development', 'Strategy'],
      },
      {
        id: 'exec-sum-3',
        archetypeId: 'executive-management',
        archetypeName: 'Executive Leadership & Operations',
        style: 'Modern & Growth',
        text: 'Chief of Staff and Operations Director specialized in operational bottleneck elimination, organizational design, and board-level strategic execution. Trusted advisor to CEOs and board members in driving high-stakes enterprise initiatives.',
        tags: ['Chief of Staff', 'Board Relations', 'Organizational Design', 'Execution'],
      },
    ],
    experiences: [
      {
        id: 'exec-exp-1',
        archetypeId: 'executive-management',
        archetypeName: 'Executive Leadership & Operations',
        position: 'Vice President of Operations',
        company: 'Horizon Global Enterprises',
        location: 'Chicago, IL',
        startDate: '2021',
        endDate: 'Present',
        current: true,
        bullets: [
          'Held full P&L accountability for $65M operational budget across 4 global offices, driving annual operational cost efficiencies of $4.2M.',
          'Led company-wide enterprise transformation initiative, aligning 250+ employees around unified quarterly OKRs and performance scorecards.',
          'Orchestrated operational integration of $18M competitor acquisition within 90 days, retaining 94% of acquired team members and key customers.',
          'Instituted operational review cadences with executive leadership, cutting inter-departmental project delivery cycle time by 28%.',
        ],
        tags: ['P&L $65M', 'M&A Integration', 'Global Operations', 'OKRs'],
      },
      {
        id: 'exec-exp-2',
        archetypeId: 'executive-management',
        archetypeName: 'Executive Leadership & Operations',
        position: 'Director of Strategic Operations & Chief of Staff',
        company: 'Pinnacle Growth Partners',
        location: 'Atlanta, GA',
        startDate: '2017',
        endDate: '2021',
        current: false,
        bullets: [
          'Partnered directly with CEO to prioritize corporate strategic initiatives, prepare quarterly board presentations, and lead investor due diligence.',
          'Redesigned cross-functional resource allocation matrix, unlocking $1.8M in redeployed capital toward high-margin growth vectors.',
          'Spearheaded enterprise vendor consolidation, reducing external agency and software licensing spend by 22%.',
          'Instituted high-transparency bi-weekly company all-hands and employee engagement pulse surveys, increasing employee retention by 19%.',
        ],
        tags: ['Chief of Staff', 'Board Presentations', 'Vendor Consolidation', 'Culture'],
      },
    ],
  },
];

/**
 * Finds the most relevant archetype based on user's current job title
 */
export function getRecommendedArchetype(jobTitle: string): IndustryArchetype {
  const norm = (jobTitle || '').toLowerCase().trim();

  if (norm.includes('ai') || norm.includes('machine learning') || norm.includes('ml') || norm.includes('data') || norm.includes('statistic') || norm.includes('analytics')) {
    return INDUSTRY_ARCHETYPES.find((a) => a.id === 'ai-data-science') || INDUSTRY_ARCHETYPES[0];
  }
  if (norm.includes('product') || norm.includes('pm') || norm.includes('scrum') || norm.includes('owner') || norm.includes('agile')) {
    return INDUSTRY_ARCHETYPES.find((a) => a.id === 'product-management') || INDUSTRY_ARCHETYPES[0];
  }
  if (norm.includes('design') || norm.includes('ui') || norm.includes('ux') || norm.includes('creative') || norm.includes('graphic')) {
    return INDUSTRY_ARCHETYPES.find((a) => a.id === 'product-design') || INDUSTRY_ARCHETYPES[0];
  }
  if (norm.includes('devops') || norm.includes('sre') || norm.includes('cloud') || norm.includes('security') || norm.includes('cyber') || norm.includes('infrastructure')) {
    return INDUSTRY_ARCHETYPES.find((a) => a.id === 'devops-cloud-security') || INDUSTRY_ARCHETYPES[0];
  }
  if (norm.includes('market') || norm.includes('seo') || norm.includes('growth') || norm.includes('content') || norm.includes('brand')) {
    return INDUSTRY_ARCHETYPES.find((a) => a.id === 'marketing-brand') || INDUSTRY_ARCHETYPES[0];
  }
  if (norm.includes('sale') || norm.includes('account') || norm.includes('business dev') || norm.includes('bdr') || norm.includes('sdr')) {
    return INDUSTRY_ARCHETYPES.find((a) => a.id === 'sales-bd') || INDUSTRY_ARCHETYPES[0];
  }
  if (norm.includes('finance') || norm.includes('accountant') || norm.includes('financial') || norm.includes('fp&a') || norm.includes('controller') || norm.includes('audit')) {
    return INDUSTRY_ARCHETYPES.find((a) => a.id === 'finance-accounting') || INDUSTRY_ARCHETYPES[0];
  }
  if (norm.includes('nurse') || norm.includes('health') || norm.includes('medical') || norm.includes('clinical') || norm.includes('doctor') || norm.includes('care')) {
    return INDUSTRY_ARCHETYPES.find((a) => a.id === 'healthcare-clinical') || INDUSTRY_ARCHETYPES[0];
  }
  if (norm.includes('vp') || norm.includes('director') || norm.includes('chief') || norm.includes('executive') || norm.includes('general manager') || norm.includes('operations')) {
    return INDUSTRY_ARCHETYPES.find((a) => a.id === 'executive-management') || INDUSTRY_ARCHETYPES[0];
  }

  // Default to software engineering
  return INDUSTRY_ARCHETYPES[0];
}
