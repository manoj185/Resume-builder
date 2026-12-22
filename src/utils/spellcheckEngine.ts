export interface SpellcheckIssue {
  id: string;
  word: string;
  startIndex: number;
  endIndex: number;
  type: 'spelling' | 'grammar' | 'style' | 'word-choice';
  message: string;
  suggestions: string[];
  severity: 'error' | 'warning' | 'info';
}

// Tech words, acronyms, and proper nouns that should never be marked as typos
const TECH_WHITELIST = new Set([
  'javascript', 'typescript', 'python', 'react', 'nextjs', 'next.js', 'vue', 'angular',
  'nodejs', 'node.js', 'express', 'nestjs', 'fastapi', 'flask', 'django', 'spring',
  'postgresql', 'postgres', 'mysql', 'mongodb', 'redis', 'dynamodb', 'sqlite', 'cassandra',
  'graphql', 'restful', 'grpc', 'websocket', 'websockets', 'kafka', 'rabbitmq',
  'docker', 'kubernetes', 'k8s', 'helm', 'terraform', 'ansible', 'argocd', 'prometheus', 'grafana',
  'aws', 'gcp', 'azure', 'lambda', 's3', 'ec2', 'ecs', 'eks', 'gke', 'cloudwatch', 'datadog',
  'figma', 'figjam', 'framer', 'storybook', 'tailwind', 'tailwindcss', 'css3', 'html5',
  'git', 'github', 'gitlab', 'bitbucket', 'jira', 'confluence', 'trello', 'asana', 'slack',
  'ci/cd', 'cicd', 'agile', 'scrum', 'kanban', 'devops', 'devsecops', 'sre', 'finops', 'mlops',
  'saas', 'b2b', 'b2c', 'd2c', 'api', 'apis', 'sdk', 'sdks', 'cli', 'gui', 'ui', 'ux',
  'star', 'rice', 'moscow', 'okr', 'okrs', 'kpi', 'kpis', 'roi', 'cac', 'ltv', 'arr', 'mrr',
  'soc2', 'iso27001', 'hipaa', 'gdpr', 'pci-dss', 'owasp', 'wcag', 'oauth', 'jwt',
  'llm', 'llms', 'rag', 'pytorch', 'tensorflow', 'scikit-learn', 'pandas', 'numpy', 'dbt',
  'snowflake', 'bigquery', 'redshift', 'databricks', 'tableau', 'powerbi', 'airflow',
  'playwright', 'cypress', 'selenium', 'jest', 'vitest', 'postman', 'swagger', 'linux', 'unix',
  'frontend', 'backend', 'fullstack', 'monorepo', 'microservices', 'microfrontends',
  'p99', 'p95', 'sla', 'slas', 'slo', 'slos', 'mttr', 'mttd', 'qbr', 'gtm', 'crm', 'erp'
]);

// Common resume typos and their direct replacements
const COMMON_TYPOS: Record<string, string[]> = {
  'managment': ['management'],
  'maneger': ['manager'],
  'reponsible': ['responsible'],
  'responisble': ['responsible'],
  'responsbility': ['responsibility'],
  'responsibilty': ['responsibility'],
  'acheived': ['achieved'],
  'acheive': ['achieve'],
  'acheiving': ['achieving'],
  'implmented': ['implemented'],
  'implment': ['implement'],
  'implmenting': ['implementing'],
  'experiance': ['experience'],
  'experianced': ['experienced'],
  'engeneer': ['engineer'],
  'engeneering': ['engineering'],
  'enginere': ['engineer'],
  'architectured': ['architected'],
  'architechture': ['architecture'],
  'architecure': ['architecture'],
  'architech': ['architect'],
  'developped': ['developed'],
  'developper': ['developer'],
  'developement': ['development'],
  'colaborated': ['collaborated'],
  'colaboration': ['collaboration'],
  'cordinated': ['coordinated'],
  'cordinating': ['coordinating'],
  'calender': ['calendar'],
  'seperate': ['separate'],
  'seperated': ['separated'],
  'definately': ['definitely'],
  'definate': ['definite'],
  'recieved': ['received'],
  'recieve': ['receive'],
  'recieving': ['receiving'],
  'successfull': ['successful'],
  'successfully': ['successfully'],
  'supervized': ['supervised'],
  'supervize': ['supervise'],
  'enviroment': ['environment'],
  'enviroments': ['environments'],
  'maintainance': ['maintenance'],
  'maintanance': ['maintenance'],
  'untill': ['until'],
  'occured': ['occurred'],
  'occuring': ['occurring'],
  'neccessary': ['necessary'],
  'necesary': ['necessary'],
  'truely': ['truly'],
  'performence': ['performance'],
  'performace': ['performance'],
  'technolgy': ['technology'],
  'technolgies': ['technologies'],
  'delievered': ['delivered'],
  'deliever': ['deliver'],
  'delievery': ['delivery'],
  'optmized': ['optimized'],
  'optmize': ['optimize'],
  'optmization': ['optimization'],
  'intregated': ['integrated'],
  'intregation': ['integration'],
  'commited': ['committed'],
  'commiting': ['committing'],
  'transfered': ['transferred'],
  'targetted': ['targeted'],
  'analisys': ['analysis'],
  'anlysis': ['analysis'],
  'analitics': ['analytics'],
  'stratagy': ['strategy'],
  'strategys': ['strategies'],
  'effeciency': ['efficiency'],
  'effecient': ['efficient'],
  'guarenteed': ['guaranteed'],
  'guarentee': ['guarantee'],
  'goverment': ['government'],
  'acessible': ['accessible'],
  'acessibility': ['accessibility'],
  'compatability': ['compatibility'],
  'compatable': ['compatible'],
  'existance': ['existence'],
  'existant': ['existent'],
  'recommand': ['recommend'],
  'recommanded': ['recommended'],
  'recommandation': ['recommendation'],
  'recommandations': ['recommendations'],
  'proffesional': ['professional'],
  'profesional': ['professional'],
  'profesionally': ['professionally'],
  'leadship': ['leadership'],
  'oppurtunity': ['opportunity'],
  'oppurtunities': ['opportunities'],
  'independant': ['independent'],
  'independantly': ['independently'],
  'consistant': ['consistent'],
  'consistantly': ['consistently'],
  'spearhead': ['spearheaded'],
  'faciliated': ['facilitated'],
  'leaveraged': ['leveraged'],
  'leverageing': ['leveraging'],
  'automted': ['automated'],
  'autmation': ['automation'],
  'deployement': ['deployment'],
  'configuation': ['configuration'],
  'compatibilty': ['compatibility'],
  'scalable': ['scalable'],
  'scallable': ['scalable'],
  'monitering': ['monitoring'],
  'monitered': ['monitored'],
  'troubleshot': ['troubleshot', 'troubleshooted'],
  'troublshooting': ['troubleshooting'],
  'documentaion': ['documentation'],
  'documenation': ['documentation'],
};

// Homophones and easily confused word pairs with context clues
const CONFUSED_WORDS: { pattern: RegExp; correction: string; reason: string }[] = [
  { pattern: /\btheir\s+(is|are|was|were)\b/i, correction: 'there $1', reason: 'Use "there" to indicate existence or location.' },
  { pattern: /\bthey're\s+(car|team|system|company|product|code|work)\b/i, correction: 'their $1', reason: 'Use "their" to indicate possession.' },
  { pattern: /\b(a|an|the)\s+affect\b/i, correction: '$1 effect', reason: '"Effect" is usually a noun meaning a result, while "affect" is usually a verb.' },
  { pattern: /\bto\s+effect\s+(change|policy|transformation)\b/i, correction: 'to effect $1', reason: 'Correct usage: "to effect change" means to bring it about.' },
  { pattern: /\bits\s+(been|important|critical|essential|proven)\b/i, correction: "it's $1", reason: 'Use "it\'s" as a contraction for "it is" or "it has".' },
  { pattern: /\bit's\s+(features|scalability|performance|design|architecture|revenue)\b/i, correction: 'its $1', reason: 'Use "its" as the possessive pronoun without an apostrophe.' },
  { pattern: /\bloose\s+(customers|users|revenue|market share|money|data)\b/i, correction: 'lose $1', reason: '"Lose" means to suffer a loss; "loose" means not tight.' },
  { pattern: /\binsure\s+that\b/i, correction: 'ensure that', reason: 'Use "ensure" to mean make certain, while "insure" refers to financial insurance.' },
  { pattern: /\bcompliment\s+(the\s+architecture|the\s+system|the\s+design|the\s+code)\b/i, correction: 'complement $1', reason: '"Complement" means to complete or pair well with; "compliment" is praise.' },
  { pattern: /\bprincipal\s+(engineer|architect|designer|scientist|investigator)\b/i, correction: 'principal $1', reason: '"Principal" is the correct title for senior technical leaders.' },
  { pattern: /\bprinciple\s+(engineer|architect|designer)\b/i, correction: 'principal $1', reason: '"Principal" denotes title/rank, while "principle" means a fundamental truth.' },
];

// Weak resume action phrases to suggest strong action verbs
const WEAK_RESUME_PHRASES: { pattern: RegExp; suggestions: string[]; message: string }[] = [
  {
    pattern: /\b(responsible for|was responsible for)\s+([a-z]+ing)\b/i,
    suggestions: ['Spearheaded', 'Directed', 'Orchestrated', 'Executed'],
    message: 'Replace passive "responsible for" with a strong active verb.',
  },
  {
    pattern: /\b(helped\s+with|assisted\s+with)\b/i,
    suggestions: ['Collaborated on', 'Co-developed', 'Facilitated', 'Contributed to'],
    message: '"Assisted with" weakens your impact. Use a more assertive collaborative verb.',
  },
  {
    pattern: /\b(worked\s+on)\b/i,
    suggestions: ['Architected', 'Engineered', 'Developed', 'Delivered'],
    message: '"Worked on" is vague. Specify whether you engineered, delivered, or architected it.',
  },
  {
    pattern: /\b(handled|handled duties)\b/i,
    suggestions: ['Managed', 'Oversaw', 'Administered', 'Directed'],
    message: '"Handled" lacks authority. Use "Managed", "Oversaw", or "Directed".',
  },
  {
    pattern: /\b(duties included)\b/i,
    suggestions: ['Key contributions included', 'Led initiatives to', 'Delivered'],
    message: 'Avoid "duties included" on modern resumes. Focus on achievements and actions.',
  },
];

// Common contractions that should be expanded for formal resume tone
const CONTRACTIONS: Record<string, string> = {
  "didn't": "did not",
  "don't": "do not",
  "can't": "cannot",
  "couldn't": "could not",
  "wouldn't": "would not",
  "shouldn't": "should not",
  "wasn't": "was not",
  "weren't": "were not",
  "haven't": "have not",
  "hasn't": "has not",
  "hadn't": "had not",
  "won't": "will not",
  "isn't": "is not",
  "aren't": "are not",
  "it's": "it is",
  "we've": "we have",
  "they've": "they have",
  "i've": "I have",
};

/**
 * Calculates Damerau-Levenshtein distance between two strings
 */
function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,       // deletion
        dp[i][j - 1] + 1,       // insertion
        dp[i - 1][j - 1] + cost // substitution
      );

      // Transposition
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }

  return dp[m][n];
}

/**
 * Performs real-time spellcheck and grammar evaluation on given text
 */
export function checkTextSpelling(
  text: string,
  options?: { isPastRole?: boolean; customDictionary?: string[] }
): SpellcheckIssue[] {
  if (!text || text.trim().length === 0) return [];

  const issues: SpellcheckIssue[] = [];
  const customSet = new Set((options?.customDictionary || []).map((w) => w.toLowerCase()));

  // 1. Check double words (e.g. "the the", "in in", "with with")
  const doubleWordRegex = /\b([a-zA-Z]+)\s+\1\b/gi;
  let match: RegExpExecArray | null;

  while ((match = doubleWordRegex.exec(text)) !== null) {
    const word = match[1];
    // Ignore valid repetitions like "that that" if rare, but flag most
    if (word.length > 1) {
      issues.push({
        id: `double-${match.index}`,
        word: match[0],
        startIndex: match.index,
        endIndex: match.index + match[0].length,
        type: 'grammar',
        message: `Repeated word "${word}".`,
        suggestions: [word],
        severity: 'warning',
      });
    }
  }

  // 2. Check spacing before punctuation (e.g. "word ,", "sentence .")
  const badPunctRegex = /\b([a-zA-Z0-9]+)\s+([,.:;?!])/g;
  while ((match = badPunctRegex.exec(text)) !== null) {
    issues.push({
      id: `punct-${match.index}`,
      word: match[0],
      startIndex: match.index,
      endIndex: match.index + match[0].length,
      type: 'grammar',
      message: `Unnecessary space before "${match[2]}".`,
      suggestions: [`${match[1]}${match[2]}`],
      severity: 'warning',
    });
  }

  // 3. Check contractions for formal tone
  Object.entries(CONTRACTIONS).forEach(([contraction, expansion]) => {
    const regex = new RegExp(`\\b${contraction}\\b`, 'gi');
    while ((match = regex.exec(text)) !== null) {
      const original = match[0];
      const suggestion = original[0] === original[0].toUpperCase()
        ? expansion.charAt(0).toUpperCase() + expansion.slice(1)
        : expansion;

      issues.push({
        id: `contraction-${match.index}`,
        word: original,
        startIndex: match.index,
        endIndex: match.index + original.length,
        type: 'style',
        message: `Avoid contractions in formal resume bullet points.`,
        suggestions: [suggestion],
        severity: 'info',
      });
    }
  });

  // 4. Check confused words and homophones
  CONFUSED_WORDS.forEach(({ pattern, correction, reason }, i) => {
    const regex = new RegExp(pattern.source, pattern.flags);
    while ((match = regex.exec(text)) !== null) {
      const fixed = match[0].replace(pattern, correction);
      if (fixed !== match[0]) {
        issues.push({
          id: `confused-${i}-${match.index}`,
          word: match[0],
          startIndex: match.index,
          endIndex: match.index + match[0].length,
          type: 'word-choice',
          message: reason,
          suggestions: [fixed],
          severity: 'warning',
        });
      }
    }
  });

  // 5. Check weak action phrases
  WEAK_RESUME_PHRASES.forEach(({ pattern, suggestions, message }, idx) => {
    const regex = new RegExp(pattern.source, pattern.flags);
    while ((match = regex.exec(text)) !== null) {
      issues.push({
        id: `weak-${idx}-${match.index}`,
        word: match[0],
        startIndex: match.index,
        endIndex: match.index + match[0].length,
        type: 'style',
        message,
        suggestions,
        severity: 'info',
      });
    }
  });

  // 6. Word-level spellcheck & typo detection
  // Matches English words (excluding URLs, emails, numbers, code identifiers)
  const wordRegex = /\b[a-zA-Z']+\b/g;
  while ((match = wordRegex.exec(text)) !== null) {
    const rawWord = match[0];
    const cleanWord = rawWord.toLowerCase().replace(/^'+|'+$/g, '');

    // Skip short words or words already covered by contraction check
    if (cleanWord.length <= 2 || CONTRACTIONS[cleanWord]) continue;

    // Skip whitelisted tech terms or user custom dictionary
    if (TECH_WHITELIST.has(cleanWord) || customSet.has(cleanWord)) continue;

    // Check direct known typo dictionary
    if (COMMON_TYPOS[cleanWord]) {
      const suggestions = COMMON_TYPOS[cleanWord].map((sug) => {
        // Preserve original capitalization
        if (rawWord[0] === rawWord[0].toUpperCase()) {
          return sug.charAt(0).toUpperCase() + sug.slice(1);
        }
        return sug;
      });

      issues.push({
        id: `typo-${match.index}`,
        word: rawWord,
        startIndex: match.index,
        endIndex: match.index + rawWord.length,
        type: 'spelling',
        message: `Misspelling detected for "${rawWord}".`,
        suggestions,
        severity: 'error',
      });
      continue;
    }

    // Past tense check: if this role is marked as past and bullet starts with present "Lead"
    if (options?.isPastRole && match.index === 0 && cleanWord === 'lead') {
      issues.push({
        id: `tense-${match.index}`,
        word: rawWord,
        startIndex: match.index,
        endIndex: match.index + rawWord.length,
        type: 'grammar',
        message: `For past roles, use past tense action verbs (e.g. "Led" instead of "Lead").`,
        suggestions: ['Led'],
        severity: 'warning',
      });
    }
  }

  // Sort issues by appearance in text
  issues.sort((a, b) => a.startIndex - b.startIndex);

  // Filter overlapping issues, giving priority to longer or error-level issues
  const deduplicated: SpellcheckIssue[] = [];
  let lastEnd = -1;

  for (const issue of issues) {
    if (issue.startIndex >= lastEnd) {
      deduplicated.push(issue);
      lastEnd = issue.endIndex;
    }
  }

  return deduplicated;
}

/**
 * Replaces an erroneous word in the original text with a chosen suggestion
 */
export function applyCorrection(
  text: string,
  issue: SpellcheckIssue,
  replacement: string
): string {
  const before = text.slice(0, issue.startIndex);
  const after = text.slice(issue.endIndex);
  return `${before}${replacement}${after}`;
}

/**
 * Applies all suggested corrections in reverse order to preserve string indices
 */
export function applyAllCorrections(
  text: string,
  issues: SpellcheckIssue[]
): string {
  if (issues.length === 0) return text;

  // Sort descending by startIndex
  const sorted = [...issues].sort((a, b) => b.startIndex - a.startIndex);
  let updated = text;

  for (const issue of sorted) {
    if (issue.suggestions.length > 0) {
      const chosen = issue.suggestions[0];
      updated = `${updated.slice(0, issue.startIndex)}${chosen}${updated.slice(issue.endIndex)}`;
    }
  }

  return updated;
}
