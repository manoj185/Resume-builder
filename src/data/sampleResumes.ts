import { ResumeData, CoverLetterData } from '../types';

export const DEFAULT_COVER_LETTER: CoverLetterData = {
  recipientName: 'Hiring Team',
  recipientTitle: 'Head of Engineering',
  companyName: 'Stripe',
  companyAddress: '510 Townsend Street, San Francisco, CA 94103',
  date: 'September 21, 2026',
  subject: 'Application for Staff Software Engineer / Systems Architect',
  salutation: 'Dear Hiring Team,',
  body: `I am writing to express my enthusiastic interest in the Staff Software Engineer position at Stripe. With over seven years of experience architecting high-throughput distributed systems, modern micro-frontends, and cloud infrastructure, I have consistently delivered robust software solutions that accelerate business growth and developer productivity.

At Veloce Technologies, I spearheaded our transition to a modern frontend and microservices architecture, reducing initial web application bundle sizes by 38% and elevating Core Web Vitals to a 99/100 benchmark. In addition, I designed an edge caching layer using Cloudflare Workers and Redis that slashed latency for international queries by 220ms, while actively mentoring eight engineers on code quality and distributed architecture patterns.

Prior to that, at Synthetix Cloud, I led the redesign of our real-time client analytics dashboard, processing over 15 million time-series telemetry events per second. By championing automated CI/CD deployment pipelines on Kubernetes, my team succeeded in cutting release cycle times from four hours to under twelve minutes.

Stripe’s commitment to developer ergonomics, bulletproof infrastructure, and global economic empowerment deeply resonates with my engineering philosophy. I would welcome the opportunity to bring my passion for scalable architectures, clean code, and collaborative leadership to your engineering organization.

Thank you very much for your time and consideration. I look forward to the possibility of discussing how my technical background and leadership skills can contribute to Stripe's ongoing mission.`,
  signoff: 'Sincerely,',
};

export const DEFAULT_RESUME: ResumeData = {
  id: 'software-engineer-default',
  name: 'Alex Rivera - Senior Software Engineer',
  updatedAt: new Date().toISOString(),
  personal: {
    name: 'Alex Rivera',
    title: 'Senior Full-Stack Engineer',
    email: 'alex.rivera@example.com',
    phone: '+1 (555) 382-9102',
    location: 'San Francisco, CA (Open to Remote)',
    website: 'https://alexrivera.dev',
    linkedin: 'linkedin.com/in/alexrivera-dev',
    github: 'github.com/alexrivera',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    showPhoto: true,
  },
  summary:
    'High-impact Senior Full-Stack Engineer with 7+ years of expertise architecting high-throughput distributed systems and responsive web applications. Proven track record reducing API latency by 45% and leading cross-functional squads to scale SaaS products from 100K to 4M+ daily active users.',
  experiences: [
    {
      id: 'exp-1',
      company: 'Veloce Technologies',
      position: 'Staff Frontend & Systems Engineer',
      location: 'San Francisco, CA',
      startDate: 'Jan 2023',
      endDate: 'Present',
      current: true,
      bullets: [
        'Architected modern micro-frontend architecture using React, TypeScript, and Vite, decreasing web app initial bundle size by 38% and accelerating Core Web Vitals to 99/100.',
        'Mentored 8 mid-level engineers and established weekly code quality benchmarks, reducing post-release defect tickets by 32%.',
        'Implemented edge caching layer using Cloudflare Workers and Redis, boosting international query speeds by 220ms.'
      ],
    },
    {
      id: 'exp-2',
      company: 'Synthetix Cloud',
      position: 'Senior Software Engineer',
      location: 'Austin, TX',
      startDate: 'Mar 2020',
      endDate: 'Dec 2022',
      current: false,
      bullets: [
        'Spearheaded the redesign of the client analytics dashboard, handling 15M+ real-time time-series telemetry events per second.',
        'Championed automated CI/CD deployment pipelines on Kubernetes, slicing release cycle duration from 4 hours to under 12 minutes.',
        'Collaborated closely with Product and UX leads to introduce an AI-assisted search feature that grew user conversion by 27%.'
      ],
    },
    {
      id: 'exp-3',
      company: 'Apex Digital Labs',
      position: 'Full-Stack Developer',
      location: 'Denver, CO',
      startDate: 'Jul 2018',
      endDate: 'Feb 2020',
      current: false,
      bullets: [
        'Built full-stack web applications using Node.js, Express, PostgreSQL, and React, serving 500K+ concurrent consumers.',
        'Integrated third-party payment infrastructure (Stripe, PayPal) resulting in over $12M processed revenue without compliance incidents.'
      ],
    },
  ],
  educations: [
    {
      id: 'edu-1',
      school: 'University of California, Berkeley',
      degree: 'B.S. in Computer Science',
      location: 'Berkeley, CA',
      startDate: '2014',
      endDate: '2018',
      grade: '3.88 GPA • Dean\'s Honor List',
      highlights: ['Specialization in Distributed Systems & HCI', 'President of Berkeley Open Source Society'],
    },
  ],
  skills: [
    { id: 'sk-1', name: 'TypeScript & React', level: 5, category: 'Technical' },
    { id: 'sk-2', name: 'Node.js & Express', level: 5, category: 'Technical' },
    { id: 'sk-3', name: 'System Design & Architecture', level: 5, category: 'Technical' },
    { id: 'sk-4', name: 'PostgreSQL & Redis', level: 4, category: 'Technical' },
    { id: 'sk-5', name: 'Docker & Kubernetes', level: 4, category: 'Tools' },
    { id: 'sk-6', name: 'Git & GitHub CI/CD', level: 5, category: 'Tools' },
    { id: 'sk-7', name: 'Agile Team Leadership', level: 5, category: 'Soft Skills' },
    { id: 'sk-8', name: 'Cross-Functional Collaboration', level: 4, category: 'Soft Skills' },
    { id: 'sk-9', name: 'English (Native)', level: 5, category: 'Languages' },
    { id: 'sk-10', name: 'Spanish (Professional)', level: 4, category: 'Languages' },
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'DevPulse Telemetry Engine',
      subtitle: 'Open Source Cloud Observability',
      link: 'https://github.com/alexrivera/devpulse',
      description: 'Distributed lightweight performance monitor built with Rust and React dashboard.',
      bullets: [
        'Earned 3,400+ GitHub stars and featured in Hacker News front page.',
        'Integrated live WebSocket streaming for sub-50ms latency graph updates.'
      ],
    },
    {
      id: 'proj-2',
      title: 'AutoDoc AI CLI',
      subtitle: 'Developer Tooling & Generative AI',
      link: 'https://autodoc-cli.io',
      description: 'Command line interface that scans codebases and synthesizes interactive API specs.',
      bullets: [
        'Adopted by 120+ software teams with over 45,000 monthly npm downloads.'
      ],
    },
  ],
  strengths: [
    {
      id: 'str-1',
      title: 'System Scalability Leader',
      description: 'Proven record taking monoliths to modular distributed architectures serving millions of users.',
    },
    {
      id: 'str-2',
      title: 'Product-Minded Engineer',
      description: 'Deep empathy for user delight, accessibility, and speed alongside clean architecture.',
    },
    {
      id: 'str-3',
      title: 'Technical Mentorship',
      description: 'Passionate about engineering excellence, active code reviews, and squad growth.',
    },
  ],
  dayInLife: [
    { id: 'day-1', label: 'Architecture & Coding', percentage: 45, color: '#2563eb' },
    { id: 'day-2', label: 'Code Reviews & Mentoring', percentage: 20, color: '#059669' },
    { id: 'day-3', label: 'Product & Sprint Strategy', percentage: 20, color: '#f59e0b' },
    { id: 'day-4', label: 'Tech Exploration & Reading', percentage: 15, color: '#8b5cf6' },
  ],
  languages: [
    { id: 'lang-1', language: 'English', fluency: 'Native / Bilingual', level: 5 },
    { id: 'lang-2', language: 'Spanish', fluency: 'Full Professional', level: 4 },
    { id: 'lang-3', language: 'German', fluency: 'Conversational', level: 2 },
  ],
  certifications: [
    { id: 'cert-1', name: 'AWS Certified Solutions Architect - Professional', issuer: 'Amazon Web Services', date: '2023' },
    { id: 'cert-2', name: 'Certified Kubernetes Administrator (CKA)', issuer: 'Cloud Native Computing Foundation', date: '2022' },
  ],
  customSections: [],
  sections: [
    { id: 'summary', label: 'Summary', visible: true, column: 'main' },
    { id: 'experience', label: 'Work Experience', visible: true, column: 'main' },
    { id: 'projects', label: 'Projects', visible: true, column: 'main' },
    { id: 'education', label: 'Education', visible: true, column: 'left' },
    { id: 'skills', label: 'Skills & Tech Stack', visible: true, column: 'left' },
    { id: 'strengths', label: 'Key Strengths', visible: true, column: 'left' },
    { id: 'dayInLife', label: 'A Day in My Life', visible: true, column: 'left' },
    { id: 'languages', label: 'Languages', visible: true, column: 'left' },
    { id: 'certifications', label: 'Certifications', visible: true, column: 'left' },
  ],
  design: {
    template: 'modern',
    primaryColor: '#2563eb', // Royal Blue
    font: 'modern',
    density: 'normal',
    layout: 'two-column-left',
    avatarShape: 'circle',
    skillsHeatmap: {
      enabled: false,
      style: 'matrix',
      colorScheme: 'primary',
      showLegend: true,
      showSkillCount: true,
      replaceBadges: false,
      showSeniorityLabels: true,
    },
    qrCode: {
      enabled: false,
      target: 'linkedin',
      position: 'header-right',
      size: 72,
      label: 'LinkedIn Profile',
      showLabel: true,
    },
    sectionIcons: {
      enabled: true,
      style: 'minimal',
    },
  },
  coverLetter: DEFAULT_COVER_LETTER,
};

export const SAMPLE_RESUMES: Record<string, ResumeData> = {
  softwareEngineer: DEFAULT_RESUME,

  productManager: {
    id: 'product-manager-sample',
    name: 'Elena Rostova - Senior Product Manager',
    updatedAt: new Date().toISOString(),
    personal: {
      name: 'Elena Rostova',
      title: 'Principal Product Manager',
      email: 'elena.rostova@example.com',
      phone: '+1 (555) 492-1188',
      location: 'New York, NY',
      website: 'https://elenaproduct.io',
      linkedin: 'linkedin.com/in/elena-rostova-pm',
      github: '',
      photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
      showPhoto: true,
    },
    summary:
      'Customer-obsessed Principal Product Manager with 8+ years leading zero-to-one B2B SaaS and consumer fintech product lines. Expert in PLG growth loops, rapid experimentation, and cross-disciplinary executive alignment, having directly driven $34M in net ARR expansion.',
    experiences: [
      {
        id: 'pm-exp-1',
        company: 'FinPulse Global',
        position: 'Principal Product Manager, Core Growth',
        location: 'New York, NY',
        startDate: 'Jan 2022',
        endDate: 'Present',
        current: true,
        bullets: [
          'Led product strategy and roadmap for self-serve onboarding engine, improving signup-to-activation conversion by 41% across 180K monthly users.',
          'Spearheaded enterprise collaboration tier that unlocked $14.2M new pipeline in under 9 months.',
          'Managed 3 agile squads (16 engineers, 2 designers, 1 data scientist) using OKR and continuous discovery frameworks.'
        ],
      },
      {
        id: 'pm-exp-2',
        company: 'Aura Commerce',
        position: 'Senior Product Manager',
        location: 'Boston, MA',
        startDate: '2019',
        endDate: '2021',
        current: false,
        bullets: [
          'Launched merchant checkout intelligence suite, reducing cart drop-off by 19% across 12,000 Shopify merchants.',
          'Conducted 70+ in-depth user interviews to pivot value proposition, doubling 30-day retention.'
        ],
      },
    ],
    educations: [
      {
        id: 'pm-edu-1',
        school: 'Columbia Business School',
        degree: 'Master of Business Administration (MBA)',
        location: 'New York, NY',
        startDate: '2017',
        endDate: '2019',
        grade: 'Dean\'s Honors',
      },
      {
        id: 'pm-edu-2',
        school: 'Cornell University',
        degree: 'B.S. in Information Science',
        location: 'Ithaca, NY',
        startDate: '2012',
        endDate: '2016',
        grade: 'Magna Cum Laude',
      },
    ],
    skills: [
      { id: 'pms-1', name: 'Product Strategy & Roadmap', level: 5, category: 'Product' },
      { id: 'pms-2', name: 'A/B Testing & Mixpanel', level: 5, category: 'Analytics' },
      { id: 'pms-3', name: 'PLG & User Funnels', level: 5, category: 'Growth' },
      { id: 'pms-4', name: 'SQL & Data Analysis', level: 4, category: 'Data' },
      { id: 'pms-5', name: 'Figma & Wireframing', level: 4, category: 'Design' },
      { id: 'pms-6', name: 'Customer Journey Mapping', level: 5, category: 'Product' },
    ],
    projects: [
      {
        id: 'pm-prj-1',
        title: 'Global Checkout 2.0',
        subtitle: 'Fintech Platform Overhaul',
        link: 'https://finpulse.com/case-study',
        description: 'Multi-currency one-click payment checkout serving 22 countries.',
        bullets: ['Processed $450M GMV in Year 1 with 99.98% reliability.'],
      },
    ],
    strengths: [
      { id: 'pms-str-1', title: 'Data-Driven Decision Maker', description: 'Combines rigorous quantitative metrics with deep qualitative customer empathy.' },
      { id: 'pms-str-2', title: 'Cross-Functional Orchestrator', description: 'Bridges engineering velocity with executive business requirements seamlessly.' },
    ],
    dayInLife: [
      { id: 'pm-day-1', label: 'User Interviews & Discovery', percentage: 30, color: '#7c3aed' },
      { id: 'pm-day-2', label: 'Squad Syncs & Spec Writing', percentage: 35, color: '#2563eb' },
      { id: 'pm-day-3', label: 'Data Analysis & Metrics Review', percentage: 20, color: '#059669' },
      { id: 'pm-day-4', label: 'Executive Strategy & Alignment', percentage: 15, color: '#ea580c' },
    ],
    languages: [
      { id: 'pml-1', language: 'English', fluency: 'Native', level: 5 },
      { id: 'pml-2', language: 'French', fluency: 'Bilingual', level: 5 },
    ],
    certifications: [
      { id: 'pmc-1', name: 'Reforge Advanced Growth Series', issuer: 'Reforge', date: '2022' },
      { id: 'pmc-2', name: 'Pragmatic Institute Certified (PMC-III)', issuer: 'Pragmatic', date: '2021' },
    ],
    customSections: [],
    sections: [
      { id: 'summary', label: 'Summary', visible: true, column: 'main' },
      { id: 'experience', label: 'Experience', visible: true, column: 'main' },
      { id: 'projects', label: 'Key Initiatives', visible: true, column: 'main' },
      { id: 'education', label: 'Education', visible: true, column: 'left' },
      { id: 'skills', label: 'Skills & Tools', visible: true, column: 'left' },
      { id: 'strengths', label: 'Superpowers', visible: true, column: 'left' },
      { id: 'dayInLife', label: 'My Time Breakdown', visible: true, column: 'left' },
      { id: 'certifications', label: 'Certifications', visible: true, column: 'left' },
    ],
    design: {
      template: 'executive',
      primaryColor: '#7c3aed', // Purple Violet
      font: 'serif',
      density: 'normal',
      layout: 'two-column-left',
      avatarShape: 'rounded',
    },
  },

  growthMarketer: {
    id: 'growth-marketer-sample',
    name: 'Marcus Vance - Head of Growth Marketing',
    updatedAt: new Date().toISOString(),
    personal: {
      name: 'Marcus Vance',
      title: 'Head of Growth Marketing',
      email: 'marcus.vance@growthhq.io',
      phone: '+1 (555) 723-9014',
      location: 'San Francisco, CA',
      website: 'https://marcusgrowth.com',
      linkedin: 'linkedin.com/in/marcus-vance-growth',
      github: '',
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
      showPhoto: true,
    },
    summary:
      'Performance-driven Growth Marketing Leader with 9+ years experience scaling high-growth B2B and consumer brands from Seed to Series D. Scaled paid acquisition spend from $50K to $1.2M/mo while improving blended CAC by 34% and sustaining an 8.2x LTV/CAC ratio.',
    experiences: [
      {
        id: 'gm-exp-1',
        company: 'HyperScale AI',
        position: 'VP of Growth & Demand Gen',
        location: 'San Francisco, CA',
        startDate: 'Feb 2022',
        endDate: 'Present',
        current: true,
        bullets: [
          'Engineered full-funnel paid and organic demand generation strategy that propelled ARR from $4M to $22M within 20 months.',
          'Built proprietary multi-touch attribution model in BigQuery, reallocating $3M budget into high-ROI video and podcast sponsorships.',
          'Launched viral developer referral engine that generated 45,000 net-new organic activations with zero paid spend.'
        ],
      },
      {
        id: 'gm-exp-2',
        company: 'Kinetix Media',
        position: 'Director of Performance Marketing',
        location: 'Los Angeles, CA',
        startDate: '2019',
        endDate: '2022',
        current: false,
        bullets: [
          'Managed 7-figure quarterly ad spend across Meta, Google Search, TikTok, and LinkedIn.',
          'Formed in-house creative production team testing 80+ ad creatives weekly, boosting CTR by 65%.'
        ],
      },
    ],
    educations: [
      {
        id: 'gm-edu-1',
        school: 'University of Southern California (USC)',
        degree: 'B.S. in Business Administration (Marketing Concentration)',
        location: 'Los Angeles, CA',
        startDate: '2013',
        endDate: '2017',
        grade: '3.8 GPA',
      },
    ],
    skills: [
      { id: 'gms-1', name: 'Paid Ads (Meta, Google, TikTok)', level: 5, category: 'Growth' },
      { id: 'gms-2', name: 'Attribution & SQL (BigQuery)', level: 4, category: 'Analytics' },
      { id: 'gms-3', name: 'SEO & Content Funnels', level: 5, category: 'Growth' },
      { id: 'gms-4', name: 'HubSpot & Marketo CRM', level: 5, category: 'Tooling' },
      { id: 'gms-5', name: 'Conversion Rate Optimization (CRO)', level: 5, category: 'Growth' },
    ],
    projects: [
      {
        id: 'gm-prj-1',
        title: 'Zero-CAC Viral Acquisition Loop',
        subtitle: 'Growth Engine Case Study',
        link: 'https://growthhq.io/case-study',
        description: 'Interactive ROI calculator generating 14,000 qualified enterprise leads in 60 days.',
        bullets: ['Featured by Reforge and Demand Curve as Top 5 Growth Case Studies of the Year.'],
      },
    ],
    strengths: [
      { id: 'gm-str-1', title: 'ROI Obsessed', description: 'Zero tolerance for vanity metrics; relentless focus on pipeline velocity and net revenue.' },
      { id: 'gm-str-2', title: 'Creative Strategist', description: 'Marries behavioral psychology with scientific experimentation cadence.' },
    ],
    dayInLife: [
      { id: 'gm-day-1', label: 'Ad Performance & CAC Tracking', percentage: 35, color: '#ea580c' },
      { id: 'gm-day-2', label: 'Creative Testing & Copywriting', percentage: 25, color: '#f59e0b' },
      { id: 'gm-day-3', label: 'Funnel Optimization & Landing Pages', percentage: 25, color: '#059669' },
      { id: 'gm-day-4', label: 'Cross-functional Growth Syncs', percentage: 15, color: '#2563eb' },
    ],
    languages: [
      { id: 'gml-1', language: 'English', fluency: 'Native', level: 5 },
    ],
    certifications: [
      { id: 'gmc-1', name: 'Google Ads Search & Video Certified', issuer: 'Google', date: '2023' },
      { id: 'gmc-2', name: 'Meta Certified Media Buying Professional', issuer: 'Meta', date: '2023' },
    ],
    customSections: [],
    sections: [
      { id: 'summary', label: 'Executive Summary', visible: true, column: 'main' },
      { id: 'experience', label: 'Work Experience', visible: true, column: 'main' },
      { id: 'projects', label: 'Growth Campaigns', visible: true, column: 'main' },
      { id: 'education', label: 'Education', visible: true, column: 'left' },
      { id: 'skills', label: 'Core Competencies', visible: true, column: 'left' },
      { id: 'strengths', label: 'Strengths', visible: true, column: 'left' },
      { id: 'dayInLife', label: 'How I Spend My Time', visible: true, column: 'left' },
      { id: 'certifications', label: 'Certifications', visible: true, column: 'left' },
    ],
    design: {
      template: 'creative',
      primaryColor: '#ea580c', // Sunset Coral
      font: 'modern',
      density: 'normal',
      layout: 'two-column-left',
      avatarShape: 'rounded',
    },
  },
};
