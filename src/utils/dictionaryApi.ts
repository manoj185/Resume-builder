/**
 * Lightweight Dictionary & Spellcheck API Integration
 * Integrates with Datamuse API (and server proxy) for real-time word validation and typo suggestions.
 */

export interface DictionarySuggestionResult {
  word: string;
  isCorrect: boolean;
  suggestions: string[];
}

// In-memory cache for fast, repeated lookup during user typing
const dictionaryCache = new Map<string, DictionarySuggestionResult>();

// Whitelist of technical skills, frameworks, and resume acronyms that are always valid
export const RESUME_TECH_WHITELIST = new Set([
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
  'p99', 'p95', 'sla', 'slas', 'slo', 'slos', 'mttr', 'mttd', 'qbr', 'gtm', 'crm', 'erp',
  'enhancv', 'linkedin', 'github', 'gmail', 'portfolio'
]);

// Well-known common resume typos mapping for instant offline correction
export const COMMON_TYPOS_MAP: Record<string, string[]> = {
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
  'developpr': ['developer'],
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
  'progammatic': ['programmatic'],
  'progam': ['program'],
  'inovative': ['innovative'],
  'inovation': ['innovation'],
  'stratagy': ['strategy'],
  'strategys': ['strategies'],
  'analisys': ['analysis'],
  'leaded': ['led'],
  'catagory': ['category'],
  'goverment': ['government'],
  'reccomend': ['recommend'],
  'reccomended': ['recommended'],
  'posession': ['possession'],
  'ocurred': ['occurred'],
};

/**
 * Queries the lightweight dictionary API (Datamuse API) for spelling suggestions
 */
export async function fetchDictionarySuggestions(rawWord: string): Promise<DictionarySuggestionResult> {
  const cleanWord = rawWord.trim().toLowerCase().replace(/[^a-z']/g, '');

  if (!cleanWord || cleanWord.length < 2) {
    return { word: rawWord, isCorrect: true, suggestions: [] };
  }

  // Whitelisted words or tech keywords are always correct
  if (RESUME_TECH_WHITELIST.has(cleanWord)) {
    return { word: rawWord, isCorrect: true, suggestions: [] };
  }

  // Check in-memory cache
  if (dictionaryCache.has(cleanWord)) {
    return dictionaryCache.get(cleanWord)!;
  }

  // Check known offline dictionary first
  if (COMMON_TYPOS_MAP[cleanWord]) {
    const suggestions = COMMON_TYPOS_MAP[cleanWord].map((sug) => {
      if (rawWord[0] === rawWord[0].toUpperCase()) {
        return sug.charAt(0).toUpperCase() + sug.slice(1);
      }
      return sug;
    });

    const result: DictionarySuggestionResult = {
      word: rawWord,
      isCorrect: false,
      suggestions,
    };
    dictionaryCache.set(cleanWord, result);
    return result;
  }

  try {
    // Query Datamuse Dictionary API with spelling hint query
    const url = `https://api.datamuse.com/words?sp=${encodeURIComponent(cleanWord)}&max=6`;
    const response = await fetch(url, { signal: AbortSignal.timeout(3500) });

    if (!response.ok) {
      throw new Error(`Dictionary API error: ${response.status}`);
    }

    const data: Array<{ word: string; score: number }> = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
      // No match found
      const result: DictionarySuggestionResult = {
        word: rawWord,
        isCorrect: false,
        suggestions: [],
      };
      dictionaryCache.set(cleanWord, result);
      return result;
    }

    // Check if the exact word exists as the top high-scoring entry
    const exactMatch = data.find((item) => item.word.toLowerCase() === cleanWord);
    const topEntry = data[0];

    // If exact match exists with high score, word is correct
    if (exactMatch && exactMatch.score > 1000) {
      const result: DictionarySuggestionResult = {
        word: rawWord,
        isCorrect: true,
        suggestions: [],
      };
      dictionaryCache.set(cleanWord, result);
      return result;
    }

    // Otherwise, it's considered a typo; extract top distinct suggestions
    const suggestions = data
      .map((item) => item.word.toLowerCase())
      .filter((w) => w !== cleanWord && w.length >= 2)
      .slice(0, 4)
      .map((sug) => {
        if (rawWord[0] === rawWord[0].toUpperCase()) {
          return sug.charAt(0).toUpperCase() + sug.slice(1);
        }
        return sug;
      });

    const isCorrect = suggestions.length === 0;
    const result: DictionarySuggestionResult = {
      word: rawWord,
      isCorrect,
      suggestions,
    };

    dictionaryCache.set(cleanWord, result);
    return result;
  } catch (err) {
    // Graceful offline fallback: if API fails or times out, check if it looks like a known typo
    const hasKnownTypo = Boolean(COMMON_TYPOS_MAP[cleanWord]);
    return {
      word: rawWord,
      isCorrect: !hasKnownTypo,
      suggestions: COMMON_TYPOS_MAP[cleanWord] || [],
    };
  }
}

/**
 * Synchronous quick check for instant UI response while API confirms
 */
export function quickCheckWord(rawWord: string): { isTypo: boolean; suggestions: string[] } {
  const cleanWord = rawWord.trim().toLowerCase().replace(/[^a-z']/g, '');
  if (!cleanWord || cleanWord.length < 2) return { isTypo: false, suggestions: [] };
  if (RESUME_TECH_WHITELIST.has(cleanWord)) return { isTypo: false, suggestions: [] };

  if (dictionaryCache.has(cleanWord)) {
    const cached = dictionaryCache.get(cleanWord)!;
    return { isTypo: !cached.isCorrect, suggestions: cached.suggestions };
  }

  if (COMMON_TYPOS_MAP[cleanWord]) {
    const suggestions = COMMON_TYPOS_MAP[cleanWord].map((sug) => {
      if (rawWord[0] === rawWord[0].toUpperCase()) {
        return sug.charAt(0).toUpperCase() + sug.slice(1);
      }
      return sug;
    });
    return { isTypo: true, suggestions };
  }

  return { isTypo: false, suggestions: [] };
}
