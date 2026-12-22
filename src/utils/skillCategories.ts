import { SkillItem } from '../types';

export type StandardCategoryKey = 'Technical' | 'Soft Skills' | 'Languages' | 'Tools';

export interface CategoryTheme {
  id: string;
  label: string;
  iconName: 'code' | 'sparkles' | 'globe' | 'wrench' | 'tag';
  // Editor Tag visual styling
  tagBorder: string;
  tagBg: string;
  tagText: string;
  tagHover: string;
  // Badge styling
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  // Dot & accent
  dotColor: string;
  accentColor: string;
  // Card container styling in grouped view
  containerBorder: string;
  containerBg: string;
  // Description & quick suggestions
  description: string;
  quickSuggestions: string[];
}

export const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  Technical: {
    id: 'Technical',
    label: 'Technical',
    iconName: 'code',
    tagBorder: 'border-blue-200/90',
    tagBg: 'bg-blue-50/70',
    tagText: 'text-blue-900',
    tagHover: 'hover:border-blue-400 hover:bg-blue-50',
    badgeBg: 'bg-blue-100',
    badgeText: 'text-blue-800',
    badgeBorder: 'border-blue-200',
    dotColor: 'bg-blue-600',
    accentColor: '#2563eb',
    containerBorder: 'border-blue-200/70',
    containerBg: 'bg-blue-50/20',
    description: 'Core engineering, coding languages, architectures & technical proficiencies',
    quickSuggestions: [
      'TypeScript',
      'React',
      'Python',
      'Node.js',
      'SQL',
      'Docker',
      'AWS',
      'GraphQL',
      'System Design',
      'REST APIs'
    ]
  },
  'Soft Skills': {
    id: 'Soft Skills',
    label: 'Soft Skills',
    iconName: 'sparkles',
    tagBorder: 'border-emerald-200/90',
    tagBg: 'bg-emerald-50/70',
    tagText: 'text-emerald-900',
    tagHover: 'hover:border-emerald-400 hover:bg-emerald-50',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-800',
    badgeBorder: 'border-emerald-200',
    dotColor: 'bg-emerald-600',
    accentColor: '#059669',
    containerBorder: 'border-emerald-200/70',
    containerBg: 'bg-emerald-50/20',
    description: 'Interpersonal strengths, leadership, communication & team collaboration',
    quickSuggestions: [
      'Agile / Scrum',
      'Cross-Functional Leadership',
      'Mentorship & Coaching',
      'Strategic Communication',
      'Problem Solving',
      'Stakeholder Management',
      'Critical Thinking'
    ]
  },
  Languages: {
    id: 'Languages',
    label: 'Languages',
    iconName: 'globe',
    tagBorder: 'border-amber-200/90',
    tagBg: 'bg-amber-50/70',
    tagText: 'text-amber-900',
    tagHover: 'hover:border-amber-400 hover:bg-amber-50',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-800',
    badgeBorder: 'border-amber-200',
    dotColor: 'bg-amber-600',
    accentColor: '#d97706',
    containerBorder: 'border-amber-200/70',
    containerBg: 'bg-amber-50/20',
    description: 'Spoken and written language competencies with fluency levels',
    quickSuggestions: [
      'English (Native)',
      'Spanish (Fluent)',
      'French (Conversational)',
      'German (Professional)',
      'Mandarin (Basic)',
      'Japanese (Conversational)'
    ]
  },
  Tools: {
    id: 'Tools',
    label: 'Tools & Software',
    iconName: 'wrench',
    tagBorder: 'border-purple-200/90',
    tagBg: 'bg-purple-50/70',
    tagText: 'text-purple-900',
    tagHover: 'hover:border-purple-400 hover:bg-purple-50',
    badgeBg: 'bg-purple-100',
    badgeText: 'text-purple-800',
    badgeBorder: 'border-purple-200',
    dotColor: 'bg-purple-600',
    accentColor: '#7c3aed',
    containerBorder: 'border-purple-200/70',
    containerBg: 'bg-purple-50/20',
    description: 'Platforms, software suites, IDEs, and workflow infrastructure',
    quickSuggestions: [
      'Git & GitHub',
      'Kubernetes',
      'Figma',
      'Jira / Linear',
      'Postman',
      'VS Code',
      'CI/CD Pipelines',
      'Terraform'
    ]
  },
  Other: {
    id: 'Other',
    label: 'Other / General',
    iconName: 'tag',
    tagBorder: 'border-stone-200/90',
    tagBg: 'bg-stone-100/70',
    tagText: 'text-stone-800',
    tagHover: 'hover:border-stone-400 hover:bg-stone-100',
    badgeBg: 'bg-stone-200',
    badgeText: 'text-stone-700',
    badgeBorder: 'border-stone-300',
    dotColor: 'bg-stone-600',
    accentColor: '#57534e',
    containerBorder: 'border-stone-200/70',
    containerBg: 'bg-stone-50/50',
    description: 'Custom domain knowledge and specialized certifications',
    quickSuggestions: []
  }
};

export const STANDARD_CATEGORY_KEYS: string[] = ['Technical', 'Soft Skills', 'Languages', 'Tools'];

/**
 * Returns the theme metadata for a given category name, falling back to custom/other styling.
 */
export function getCategoryTheme(category: string): CategoryTheme {
  const normalized = normalizeCategory(category);
  if (CATEGORY_THEMES[normalized]) {
    return CATEGORY_THEMES[normalized];
  }
  return {
    ...CATEGORY_THEMES.Other,
    id: category,
    label: category,
  };
}

/**
 * Maps legacy or ad-hoc category names to our canonical groups
 */
export function normalizeCategory(rawCat?: string): string {
  if (!rawCat || !rawCat.trim()) return 'Technical';
  const c = rawCat.trim().toLowerCase();

  if (c === 'technical' || c === 'tech' || c === 'frontend' || c === 'backend' || c === 'database' || c === 'architecture' || c === 'engineering' || c === 'hardware') {
    return 'Technical';
  }
  if (c === 'soft skills' || c === 'soft' || c === 'leadership' || c === 'interpersonal' || c === 'people' || c === 'communication') {
    return 'Soft Skills';
  }
  if (c === 'languages' || c === 'language' || c === 'spoken languages' || c === 'linguistics') {
    return 'Languages';
  }
  if (c === 'tools' || c === 'tools & software' || c === 'software' || c === 'devops' || c === 'platforms' || c === 'infrastructure' || c === 'tooling') {
    return 'Tools';
  }

  // Preserve custom capitalized category names if provided
  return rawCat.trim();
}

/**
 * Intelligent heuristic to classify a skill name into Technical, Soft Skills, Languages, or Tools
 */
export function autoClassifySkillName(name: string): 'Technical' | 'Soft Skills' | 'Languages' | 'Tools' {
  const lower = name.toLowerCase().trim();

  // 1. Language heuristics
  const languageKeywords = [
    'english', 'spanish', 'french', 'german', 'mandarin', 'chinese', 'japanese',
    'korean', 'italian', 'portuguese', 'russian', 'arabic', 'hindi', 'dutch',
    'swedish', 'polish', 'turkish', 'vietnamese', 'hebrew', 'native', 'fluent',
    'bilingual', 'conversational', 'proficient'
  ];
  if (languageKeywords.some((lang) => lower.includes(lang))) {
    // Exclude programming languages like "R" or "C" when standalone
    if (lower !== 'r' && lower !== 'c' && lower !== 'go' && lower !== 'rust') {
      return 'Languages';
    }
  }

  // 2. Soft skills heuristics
  const softSkillKeywords = [
    'leadership', 'management', 'communication', 'agile', 'scrum', 'problem solving',
    'mentoring', 'mentorship', 'teamwork', 'collaboration', 'critical thinking',
    'presentation', 'negotiation', 'adaptability', 'empathy', 'time management',
    'conflict', 'strategic', 'stakeholder', 'interpersonal', 'creativity',
    'ownership', 'decision making', 'prioritization', 'coaching', 'public speaking'
  ];
  if (softSkillKeywords.some((kw) => lower.includes(kw))) {
    return 'Soft Skills';
  }

  // 3. Tools & Software heuristics
  const toolKeywords = [
    'git', 'github', 'gitlab', 'jira', 'confluence', 'linear', 'figma', 'postman',
    'vscode', 'vs code', 'jenkins', 'docker', 'kubernetes', 'terraform', 'datadog',
    'ansible', 'helm', 'argocd', 'webpack', 'vite', 'grafana', 'prometheus', 'miro',
    'notion', 'slack', 'trello', 'tableau', 'powerbi', 'dbt', 'airflow'
  ];
  if (toolKeywords.some((tool) => lower.includes(tool))) {
    return 'Tools';
  }

  // Default to Technical
  return 'Technical';
}

/**
 * Organizes skills into an ordered dictionary grouped by category
 */
export function groupSkills(skills: SkillItem[]): Record<string, SkillItem[]> {
  const grouped: Record<string, SkillItem[]> = {
    Technical: [],
    'Soft Skills': [],
    Languages: [],
    Tools: []
  };

  for (const skill of skills) {
    const cat = normalizeCategory(skill.category);
    if (!grouped[cat]) {
      grouped[cat] = [];
    }
    grouped[cat].push(skill);
  }

  return grouped;
}
