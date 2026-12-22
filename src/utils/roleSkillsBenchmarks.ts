export interface RoleSkillsBenchmark {
  roleOverview: string;
  hardSkills: string[];
  softSkills: string[];
  tools: string[];
  industryKeywords: string[];
  languages?: string[];
  sources?: { title: string; url: string }[];
}

export interface KeywordSuggestionItem {
  name: string;
  category: 'Technical' | 'Soft Skills' | 'Languages' | 'Tools';
  relevance: 'top' | 'essential' | 'trending' | 'standard';
  badgeLabel?: string;
  description?: string;
}

const ROLE_DICTIONARY: Record<string, RoleSkillsBenchmark> = {
  frontend: {
    roleOverview: "Modern Frontend Engineering centers on responsive component architecture, state management, web performance optimization, and accessibility.",
    hardSkills: ["TypeScript", "React 19 / Next.js", "State Management (Zustand/Redux)", "Tailwind CSS & CSS Grid", "Web Performance & Core Web Vitals", "RESTful & GraphQL Integration", "Client-Side Routing", "Unit & E2E Testing (Jest/Playwright)", "HTML5 & Semantic Markup", "Browser Storage & Service Workers"],
    softSkills: ["UI/UX Empathy", "Cross-Functional Collaboration", "Agile Execution", "Code Review Excellence", "Design System Alignment"],
    tools: ["Vite", "Webpack", "Figma", "Git & GitHub Actions", "Chrome DevTools", "npm/pnpm", "Storybook", "Postman"],
    industryKeywords: ["Component Lifecycle", "Accessibility (WCAG 2.1)", "Bundle Splitting", "SSR & SSG", "Micro-Frontends", "Progressive Web Apps (PWA)"],
    languages: ["English (Professional)", "TypeScript / JavaScript"]
  },
  backend: {
    roleOverview: "Backend development focuses on scalable API architectures, high-throughput database design, microservices, and system reliability.",
    hardSkills: ["Node.js / Express / NestJS", "PostgreSQL & Query Optimization", "Redis & In-Memory Caching", "REST & gRPC Microservices", "Authentication (OAuth2/JWT)", "Distributed System Design", "Docker & Containerization", "Data Modeling & Migrations", "Kafka / Event Streaming", "Database Indexing & Sharding"],
    softSkills: ["Systemic Problem Solving", "Incident Post-Mortems", "Technical Mentorship", "Stakeholder Communication", "Architectural Decision Records (ADRs)"],
    tools: ["Postman", "Docker", "Kubernetes", "Kafka / RabbitMQ", "Datadog", "AWS / GCP", "Prisma / TypeORM", "GitHub Actions"],
    industryKeywords: ["ACID Transactions", "Event-Driven Architecture", "API Gateway", "Rate Limiting", "High Availability", "Horizontal Scalability"],
    languages: ["English (Professional)"]
  },
  fullstack: {
    roleOverview: "Full-Stack development spans seamless client-side interfaces down to distributed backend services and cloud deployment pipelines.",
    hardSkills: ["TypeScript / JavaScript", "React / Next.js", "Node.js & Express", "Relational & NoSQL Databases", "RESTful & GraphQL APIs", "CI/CD Pipeline Automation", "Cloud Infrastructure (AWS/GCP)", "Automated Testing", "Serverless Architecture", "Database Schema Design"],
    softSkills: ["End-to-End Ownership", "Rapid Prototyping", "Pragmatic Architecture", "Cross-Team Alignment", "Feature Prioritization"],
    tools: ["Docker", "Git / GitHub", "Vercel / Cloud Run", "PostgreSQL", "Tailwind CSS", "Redis", "Figma", "VS Code"],
    industryKeywords: ["Full-Stack Architecture", "Monorepo Management", "Continuous Deployment", "Data Synchronization", "Scalability", "Full Lifecycle Delivery"],
    languages: ["English (Professional)"]
  },
  ai: {
    roleOverview: "AI & Machine Learning roles prioritize model fine-tuning, RAG architectures, prompt engineering, vector search, and scalable inference.",
    hardSkills: ["Python & PyTorch", "Large Language Model (LLM) Integration", "Retrieval-Augmented Generation (RAG)", "Vector Databases (Pinecone, Chroma)", "Prompt Engineering & Evaluation", "Data Pipelines & Preprocessing", "Model Deployment & Serving", "LangChain / LlamaIndex", "Fine-Tuning (LoRA/PEFT)", "Agents & Tool Calling"],
    softSkills: ["Experimental Rigor", "AI Ethics & Safety", "Research-to-Production Velocity", "Cross-Functional Translation", "Curiosity & Innovation"],
    tools: ["Hugging Face", "Ollama", "Jupyter Notebooks", "Docker", "Weights & Biases", "Google Cloud Vertex AI", "LangSmith", "vLLM"],
    industryKeywords: ["Embeddings & Cosine Similarity", "Fine-Tuning", "Inference Latency Optimization", "Context Windows", "Hallucination Mitigation", "Guardrails"],
    languages: ["English (Professional)"]
  },
  mobile: {
    roleOverview: "Mobile engineering demands performant cross-platform or native app architecture, smooth offline experiences, and flawless store deployment.",
    hardSkills: ["React Native", "Swift / iOS Development", "Kotlin / Android Development", "Flutter / Dart", "Mobile State Management", "Offline Caching & SQLite", "Push Notifications (APNs/FCM)", "Deep Linking & Universal Links", "Mobile Security & Keychain", "App Performance & Battery Optimization"],
    softSkills: ["User Touchpoint Empathy", "Attention to Micro-Details", "Platform Guideline Adherence", "Agile Sprint Delivery"],
    tools: ["Xcode", "Android Studio", "Fastlane", "Firebase Crashlytics", "App Store Connect", "Google Play Console", "Expo"],
    industryKeywords: ["Native Modules", "App Bundle Size Optimization", "In-App Purchases (IAP)", "Memory Leak Profiling", "Material Design / Human Interface Guidelines"]
  },
  qa: {
    roleOverview: "QA Engineering and Test Automation ensure flawless software delivery through automated regression suites, continuous testing, and quality governance.",
    hardSkills: ["Automated Testing (Playwright / Cypress)", "Integration & E2E Testing", "API Automation (Postman / REST Assured)", "Performance & Load Testing (k6 / JMeter)", "Test Case Design & Matrix", "CI/CD Test Pipeline Integration", "Defect Tracking & Triage", "Selenium WebDriver", "Behavior-Driven Development (BDD / Cucumber)"],
    softSkills: ["Analytical Skepticism", "Root Cause Analysis", "Clear Bug Documentation", "Cross-Functional Advocacy"],
    tools: ["Playwright", "Cypress", "Postman", "Jira / Xray", "GitHub Actions", "k6", "BrowserStack"],
    industryKeywords: ["Test Coverage", "Regression Automation", "Flaky Test Mitigation", "Shift-Left Testing", "Smoke Testing"]
  },
  data: {
    roleOverview: "Data Science and Analytics drive high-impact business decisions through statistical modeling, metric pipelines, and predictive insight.",
    hardSkills: ["SQL & Advanced Window Functions", "Python (Pandas, NumPy, Scikit-Learn)", "Data Warehousing (Snowflake, BigQuery)", "Statistical Hypothesis Testing", "Data Visualization & Dashboards", "ETL / ELT Pipeline Architecture", "Predictive Modeling", "Exploratory Data Analysis", "dbt Modeling", "Metric Definition & Governance"],
    softSkills: ["Data Storytelling", "Executive Presentation", "Curiosity & Critical Thinking", "Business Acumen", "Hypothesis Formulation"],
    tools: ["Tableau", "PowerBI", "dbt", "Airflow", "Jupyter Notebooks", "Git", "Snowflake", "Google BigQuery"],
    industryKeywords: ["Metric Governance", "Cohort Analysis", "Data Lineage", "Feature Engineering", "A/B Testing", "Dimensional Modeling"]
  },
  devops: {
    roleOverview: "DevOps & SRE focus on immutable infrastructure-as-code, zero-downtime deployments, observability, and cloud security.",
    hardSkills: ["Kubernetes & Helm", "Terraform / Infrastructure-as-Code", "CI/CD (GitHub Actions, GitLab CI)", "Cloud Architecture (AWS/GCP/Azure)", "Linux System Administration", "Observability (Prometheus, Grafana)", "Container Security & IAM", "Site Reliability Engineering (SLOs/SLAs)", "Networking & DNS / VPC", "Shell Scripting & Bash Automation"],
    softSkills: ["Crisis Management & Incident Response", "Operational Discipline", "Automation Mindset", "Collaborative Blameless Culture"],
    tools: ["Docker", "Terraform", "Kubernetes", "Datadog", "Ansible", "ArgoCD", "AWS CloudFormation", "Grafana / Prometheus"],
    industryKeywords: ["GitOps", "Zero Trust Architecture", "Disaster Recovery", "Cost FinOps", "Chaos Engineering", "Immutable Infrastructure"]
  },
  cloud: {
    roleOverview: "Cloud Architecture designs resilient, multi-region cloud infrastructures, cost-optimized resources, and high-availability enterprise services.",
    hardSkills: ["AWS Architecture (ECS, EKS, RDS, S3, Lambda)", "Google Cloud Platform (Cloud Run, GKE)", "Azure Cloud Services", "Cloud Security & Compliance", "Cost Optimization & FinOps", "Disaster Recovery & Multi-Region Failover", "Hybrid Cloud & Migration Strategy", "Microservice Decomposition"],
    softSkills: ["Strategic Architectural Vision", "Executive Buy-In & Presentation", "Vendor Negotiation", "Risk Mitigation"],
    tools: ["AWS Management Console", "Google Cloud Console", "Terraform", "CloudWatch", "HashiCorp Vault", "Lucidchart"],
    industryKeywords: ["Well-Architected Framework", "High Availability (HA)", "Multi-Cloud Strategy", "Serverless Computing", "SLA / SLO Compliance"]
  },
  product: {
    roleOverview: "Product Management aligns customer problem discovery, business strategy, technical feasibility, and high-velocity roadmap execution.",
    hardSkills: ["Product Roadmap Strategy", "User Journey & Persona Mapping", "Quantitative & Qualitative Discovery", "A/B Testing & Experimentation", "Feature Prioritization (RICE/MoSCoW)", "Go-To-Market (GTM) Strategy", "PRD Specification Writing", "KPI & OKR Tracking", "Customer Interviewing", "Competitive Landscape Analysis"],
    softSkills: ["Executive Stakeholder Influence", "Customer Empathy", "Cross-Functional Leadership", "Decisiveness Under Ambiguity", "Negotiation & Consensus Building"],
    tools: ["Jira / Linear", "Mixpanel / Amplitude", "Figma", "Notion", "Google Analytics", "Miro", "Productboard"],
    industryKeywords: ["Product-Market Fit", "Customer Retention", "North Star Metric", "Sprint Planning", "Discovery Sprints", "Product Lifecycle Management"]
  },
  design: {
    roleOverview: "Product and UI/UX Design crafts intuitive, accessible, and delightful digital user journeys backed by design systems and user research.",
    hardSkills: ["Design Systems & Component Libraries", "Wireframing & Interactive Prototyping", "User Research & Usability Testing", "Information Architecture", "Typography & Visual Hierarchy", "Responsive Web & Mobile Guidelines", "Accessibility (WCAG 2.1)", "Interaction Design & Micro-Animations", "Design Tokens", "Design QA & Hand-off"],
    softSkills: ["Empathy & Active Listening", "Constructive Design Critique", "Engineering Partnership", "Storytelling", "Advocacy for the User"],
    tools: ["Figma", "FigJam", "Adobe Creative Cloud", "Framer", "Lottie", "Zeroheight", "Maze"],
    industryKeywords: ["User Personas", "Design Tokens", "Affordance & Heuristics", "Rapid Prototyping", "Usability Benchmarking", "Design Thinking"]
  },
  marketing: {
    roleOverview: "Modern Growth Marketing drives customer acquisition, brand resonance, organic discoverability, and conversion funnel optimization.",
    hardSkills: ["SEO & Content Strategy", "Paid Acquisition (SEM/Social Ads)", "Conversion Rate Optimization (CRO)", "Email Lifecycle Marketing", "Analytics & Attribution Modeling", "Brand Positioning & Messaging", "Copywriting & Storytelling", "Social Media & Community Engagement", "Marketing Automation", "A/B Testing"],
    softSkills: ["Creative Ideation", "Analytical Agility", "Cross-Channel Strategy", "Campaign Execution", "Brand Voice Integrity"],
    tools: ["Google Analytics 4", "Semrush / Ahrefs", "HubSpot", "Meta Ads Manager", "Mailchimp", "Canva", "Google Tag Manager"],
    industryKeywords: ["Customer Acquisition Cost (CAC)", "Lifetime Value (LTV)", "Funnel Optimization", "Search Intent", "Lead Nurturing", "Return on Ad Spend (ROAS)"]
  },
  project: {
    roleOverview: "Project Management and Agile Scrum mastery guarantee predictable delivery, risk mitigation, and cross-team execution speed.",
    hardSkills: ["Agile & Scrum Methodologies", "Sprint Planning & Backlog Grooming", "Risk Management & Mitigation", "Resource & Capacity Planning", "Project Governance & Timelines", "Budget & Vendor Management", "Scope Definition (WBS)", "Process Optimization", "Change Management", "Kanban Workflow Management"],
    softSkills: ["Servant Leadership", "Conflict Resolution", "Negotiation & Influence", "Clear Communication", "Team Empowerment"],
    tools: ["Jira", "Asana", "Trello", "Smartsheet", "Confluence", "Slack", "Monday.com", "MS Project"],
    industryKeywords: ["Velocity Tracking", "Burndown Charts", "Critical Path Method", "Retrospectives", "Stakeholder Alignment", "Delivery Milestones"]
  },
  security: {
    roleOverview: "Cybersecurity safeguards corporate assets, cloud infrastructure, and sensitive customer data against threats and compliance violations.",
    hardSkills: ["Vulnerability Assessment & Pentesting", "Cloud Security (IAM, VPC, GuardDuty)", "Incident Response & Forensics", "Network Security & Firewalls", "SIEM Monitoring & Threat Hunting", "Compliance (SOC2, ISO 27001, GDPR)", "Zero Trust Architecture", "Secure Code Review (OWASP)", "Identity & Access Management (IAM)", "Cryptography & PKI"],
    softSkills: ["Risk Communication", "Calm Under Pressure", "Ethical Mindset", "Analytical Tenacity", "Executive Advisory"],
    tools: ["Splunk", "Wireshark", "Burp Suite", "Nessus", "CrowdStrike", "HashiCorp Vault", "Wiz", "Qualys"],
    industryKeywords: ["OWASP Top 10", "Penetration Testing", "Threat Vector", "Least Privilege", "Encryption at Rest", "Security Incident Handling"]
  },
  sales: {
    roleOverview: "High-performance B2B & Enterprise Sales drives strategic pipeline creation, relationship building, value-based selling, and deal closing.",
    hardSkills: ["Enterprise Deal Closing", "MEDDIC / BANT Qualification", "Pipeline Generation & Prospecting", "Solution Selling & Discovery", "Contract Negotiation & RFP Responses", "Client Relationship Management (CRM)", "Revenue Forecasting", "Territory Management", "Cross-Selling & Upselling", "Executive Pitching"],
    softSkills: ["Active Listening", "Persuasion & Resilience", "Emotional Intelligence", "Executive Presence", "Customer-First Mindset"],
    tools: ["Salesforce", "HubSpot CRM", "Outreach / Salesloft", "LinkedIn Sales Navigator", "ZoomInfo", "Gong", "DocuSign"],
    industryKeywords: ["Annual Recurring Revenue (ARR)", "Quota Attainment", "Value Proposition", "Win Rate", "Sales Cycle Velocity", "Gross Retention"]
  },
  finance: {
    roleOverview: "Corporate Finance & Accounting ensures financial integrity, rigorous forecasting, GAAP compliance, and strategic capital allocation.",
    hardSkills: ["Financial Modeling & DCF Valuation", "Budgeting & Variance Analysis", "GAAP / IFRS Compliance", "Financial Statement Analysis", "Forecasting & Strategic Planning", "ERP Financial Systems", "Cost Accounting & Capital Planning", "Auditing & Internal Controls", "Excel Advanced Formulas & Macros", "M&A Financial Due Diligence"],
    softSkills: ["Attention to Numerical Precision", "Executive Reporting", "Integrity & Discretion", "Analytical Problem Solving"],
    tools: ["Advanced Microsoft Excel", "NetSuite", "SAP ERP", "QuickBooks", "Adaptive Planning", "Bloomberg Terminal"],
    industryKeywords: ["EBITDA Optimization", "Working Capital Management", "Cash Flow Forecasting", "Sarbanes-Oxley (SOX)", "General Ledger Reconciliation"]
  },
  hr: {
    roleOverview: "Human Resources and People Operations champion talent acquisition, high-retention culture, compliant employee relations, and organizational development.",
    hardSkills: ["Full-Cycle Talent Acquisition", "Technical & Executive Recruiting", "Employee Relations & Conflict Resolution", "Performance Management Systems", "HRIS Administration", "Compensation & Benefits Strategy", "Onboarding & Offboarding Lifecycle", "DE&I Strategy Implementation", "Employment Law Compliance", "Succession Planning"],
    softSkills: ["High Empathy & Discretion", "Relationship Building", "Conflict De-escalation", "Organizational Intuition"],
    tools: ["Workday", "Greenhouse / Lever", "BambooHR", "Lattice", "Culture Amp", "LinkedIn Recruiter"],
    industryKeywords: ["Employee Retention Rate", "Time-to-Hire Optimization", "Candidate Experience", "Talent Pipeline", "Employer Brand"]
  },
  customer: {
    roleOverview: "Customer Success & Client Relations foster customer lifetime value, rapid time-to-value onboarding, and proactive retention.",
    hardSkills: ["Customer Onboarding & Implementation", "Account Health Scoring & Monitoring", "Churn Prevention & Mitigation", "Upsell & Expansion Identification", "Executive Business Reviews (QBRs)", "Customer Advocacy & Case Studies", "Ticket Escalation Management", "Product Adoption Analytics", "NPS & CSAT Measurement"],
    softSkills: ["Active Empathy & Patient Listening", "Customer Advocacy", "Diplomatic Communication", "Relationship Nurturing"],
    tools: ["Gainsight", "Zendesk", "Salesforce Service Cloud", "Intercom", "ChurnZero", "Mixpanel"],
    industryKeywords: ["Net Retention Rate (NRR)", "Time to Value (TTV)", "Customer Lifetime Value (LTV)", "Churn Reduction", "Customer Health Score"]
  },
  operations: {
    roleOverview: "Business Operations & Supply Chain management orchestrate cross-functional efficiency, inventory planning, vendor governance, and scale.",
    hardSkills: ["Process Mapping & Re-engineering", "Supply Chain & Logistics Management", "Vendor & Procurement Governance", "Lean Six Sigma Methodologies", "Inventory Control & Demand Forecasting", "Operations KPI Dashboards", "ERP Workflow Optimization", "Cost Reduction Initiatives", "Standard Operating Procedures (SOPs)"],
    softSkills: ["Operational Pragmatism", "Cross-Departmental Diplomacy", "Problem Deconstruction", "Resource Allocation"],
    tools: ["SAP S/4HANA", "Oracle NetSuite", "Tableau", "Microsoft Excel", "Jira", "Asana"],
    industryKeywords: ["Bottleneck Elimination", "Cycle Time Reduction", "Cost of Goods Sold (COGS)", "Continuous Improvement (Kaizen)", "Root Cause Corrective Action"]
  },
  healthcare: {
    roleOverview: "Healthcare and Nursing excellence pairs rigorous clinical standards, patient advocacy, electronic records, and compassionate care.",
    hardSkills: ["Patient Assessment & Triage", "Electronic Health Records (Epic / Cerner)", "Medication Administration & Safety", "Clinical Documentation", "Vital Signs Monitoring", "Infection Control & PPE Protocols", "Care Plan Development", "Patient & Family Education", "Emergency Response & BLS/ACLS", "Telemetry & Diagnostics"],
    softSkills: ["Compassionate Bedside Manner", "Rapid Critical Thinking", "Interdisciplinary Teamwork", "Resilience & Stamina", "Patient Advocacy"],
    tools: ["Epic Systems", "Cerner", "Omnicell / Pyxis", "Telehealth Platforms", "Stethoscopes & Monitors", "Meditech"],
    industryKeywords: ["HIPAA Compliance", "Evidence-Based Practice", "Acuity Scoring", "Continuity of Care", "Patient Safety Standards", "Clinical Pathway"]
  }
};

export function getFallbackSkillsForRole(rawJobTitle: string): RoleSkillsBenchmark {
  const normalized = (rawJobTitle || "").toLowerCase().trim();

  // Pattern matching
  if (normalized.includes("mobile") || normalized.includes("ios") || normalized.includes("android") || normalized.includes("swift") || normalized.includes("kotlin") || normalized.includes("flutter")) {
    return ROLE_DICTIONARY.mobile;
  }
  if (normalized.includes("qa") || normalized.includes("test") || normalized.includes("quality") || normalized.includes("automation") || normalized.includes("sdet")) {
    return ROLE_DICTIONARY.qa;
  }
  if (normalized.includes("cloud") || normalized.includes("architect") || normalized.includes("aws") || normalized.includes("azure")) {
    return ROLE_DICTIONARY.cloud;
  }
  if (normalized.includes("front") || normalized.includes("react") || normalized.includes("angular") || normalized.includes("vue") || normalized.includes("web dev") || normalized.includes("ui engineer")) {
    return ROLE_DICTIONARY.frontend;
  }
  if (normalized.includes("back") || normalized.includes("node") || normalized.includes("java") || normalized.includes("golang") || normalized.includes("api") || normalized.includes("c#") || normalized.includes(".net")) {
    return ROLE_DICTIONARY.backend;
  }
  if (normalized.includes("full") || normalized.includes("software engineer") || normalized.includes("developer") || normalized.includes("engineer")) {
    return ROLE_DICTIONARY.fullstack;
  }
  if (normalized.includes("ai") || normalized.includes("machine learning") || normalized.includes("ml") || normalized.includes("llm") || normalized.includes("prompt") || normalized.includes("deep learning") || normalized.includes("genai")) {
    return ROLE_DICTIONARY.ai;
  }
  if (normalized.includes("data") || normalized.includes("analytics") || normalized.includes("bi") || normalized.includes("business intelligence") || normalized.includes("statistic")) {
    return ROLE_DICTIONARY.data;
  }
  if (normalized.includes("devops") || normalized.includes("sre") || normalized.includes("infrastructure") || normalized.includes("platform") || normalized.includes("sysadmin")) {
    return ROLE_DICTIONARY.devops;
  }
  if (normalized.includes("product") || normalized.includes("pm") || normalized.includes("owner") || normalized.includes("scrum master")) {
    return ROLE_DICTIONARY.product;
  }
  if (normalized.includes("design") || normalized.includes("ui") || normalized.includes("ux") || normalized.includes("creative") || normalized.includes("graphic") || normalized.includes("art")) {
    return ROLE_DICTIONARY.design;
  }
  if (normalized.includes("market") || normalized.includes("seo") || normalized.includes("growth") || normalized.includes("content") || normalized.includes("brand") || normalized.includes("social")) {
    return ROLE_DICTIONARY.marketing;
  }
  if (normalized.includes("project") || normalized.includes("program") || normalized.includes("agile") || normalized.includes("delivery manager")) {
    return ROLE_DICTIONARY.project;
  }
  if (normalized.includes("security") || normalized.includes("cyber") || normalized.includes("infosec") || normalized.includes("soc") || normalized.includes("compliance")) {
    return ROLE_DICTIONARY.security;
  }
  if (normalized.includes("sale") || normalized.includes("account") || normalized.includes("business dev") || normalized.includes("bdr") || normalized.includes("sdr") || normalized.includes("commercial")) {
    return ROLE_DICTIONARY.sales;
  }
  if (normalized.includes("finance") || normalized.includes("accountant") || normalized.includes("financial") || normalized.includes("audit") || normalized.includes("banking") || normalized.includes("controller")) {
    return ROLE_DICTIONARY.finance;
  }
  if (normalized.includes("hr") || normalized.includes("human resources") || normalized.includes("recruit") || normalized.includes("talent") || normalized.includes("people")) {
    return ROLE_DICTIONARY.hr;
  }
  if (normalized.includes("customer") || normalized.includes("client") || normalized.includes("success") || normalized.includes("support") || normalized.includes("service")) {
    return ROLE_DICTIONARY.customer;
  }
  if (normalized.includes("operation") || normalized.includes("supply chain") || normalized.includes("logistics") || normalized.includes("procurement")) {
    return ROLE_DICTIONARY.operations;
  }
  if (normalized.includes("nurse") || normalized.includes("health") || normalized.includes("medical") || normalized.includes("clinical") || normalized.includes("doctor") || normalized.includes("care")) {
    return ROLE_DICTIONARY.healthcare;
  }

  // General professional fallback
  const titleDisplay = rawJobTitle || "Professional";
  return {
    roleOverview: `Key core competencies and industry-standard tools required for successful execution as a ${titleDisplay}.`,
    hardSkills: [
      `${titleDisplay} Domain Expertise`,
      "Strategic Planning & Execution",
      "Process Optimization & Quality Assurance",
      "Quantitative Data Analysis",
      "Cross-Functional Project Management",
      "Compliance & Industry Best Practices",
      "Performance Metrics & KPI Tracking",
      "Workflow Automation"
    ],
    softSkills: [
      "Executive Communication",
      "Problem Solving & Critical Thinking",
      "Team Leadership & Mentorship",
      "Adaptability & Continuous Learning",
      "Stakeholder Management"
    ],
    tools: [
      "Google Workspace / MS 365",
      "Project Management (Jira/Asana)",
      "Analytics & Reporting Tools",
      "Enterprise Collaboration (Slack/Teams)"
    ],
    industryKeywords: [
      "Process Improvement",
      "Stakeholder Management",
      "Strategic Alignment",
      "Performance Metrics",
      "Operational Excellence"
    ],
    languages: ["English (Professional)"]
  };
}

/**
 * Returns a prioritized, categorized flat list of keyword items for a given job title,
 * suitable for auto-complete and recommendations.
 */
export function getRoleKeywordsList(rawJobTitle: string): KeywordSuggestionItem[] {
  const benchmark = getFallbackSkillsForRole(rawJobTitle);
  const items: KeywordSuggestionItem[] = [];
  const seen = new Set<string>();

  const addItem = (
    name: string,
    category: 'Technical' | 'Soft Skills' | 'Languages' | 'Tools',
    relevance: 'top' | 'essential' | 'trending' | 'standard',
    badgeLabel?: string,
    description?: string
  ) => {
    const key = name.toLowerCase().trim();
    if (!key || seen.has(key)) return;
    seen.add(key);
    items.push({
      name,
      category,
      relevance,
      badgeLabel,
      description,
    });
  };

  // 1. Top Hard Skills
  benchmark.hardSkills.forEach((skill, index) => {
    const relevance = index < 3 ? 'top' : index < 6 ? 'essential' : 'standard';
    const badgeLabel = index < 3 ? '🔥 Top ATS Keyword' : 'Industry Standard';
    addItem(skill, 'Technical', relevance, badgeLabel);
  });

  // 2. Essential Tools & Platforms
  benchmark.tools.forEach((tool, index) => {
    const relevance = index < 2 ? 'top' : 'essential';
    const badgeLabel = index < 2 ? 'Core Tool' : 'Platform Benchmark';
    addItem(tool, 'Tools', relevance, badgeLabel);
  });

  // 3. Soft Skills & Leadership
  benchmark.softSkills.forEach((skill, index) => {
    const relevance = index < 2 ? 'essential' : 'standard';
    const badgeLabel = index < 2 ? 'Recruiter Priority' : 'Competency';
    addItem(skill, 'Soft Skills', relevance, badgeLabel);
  });

  // 4. Industry Keywords / Standards
  benchmark.industryKeywords.forEach((kw) => {
    addItem(kw, 'Technical', 'trending', 'Trending 2026');
  });

  // 5. Languages if specified
  if (benchmark.languages) {
    benchmark.languages.forEach((lang) => {
      addItem(lang, 'Languages', 'standard', 'Language Proficiency');
    });
  }

  return items;
}
