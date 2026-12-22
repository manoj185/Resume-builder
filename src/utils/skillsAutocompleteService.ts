import { 
  getRoleKeywordsList, 
  getFallbackSkillsForRole,
  KeywordSuggestionItem 
} from './roleSkillsBenchmarks';
import { normalizeCategory } from './skillCategories';

export interface AutocompleteMatch extends KeywordSuggestionItem {
  isAlreadyAdded: boolean;
  score: number;
  highlightIndices?: [number, number];
}

// In-memory cache of fetched/computed keywords per role
const roleKeywordsCache = new Map<string, KeywordSuggestionItem[]>();
const pendingFetches = new Map<string, Promise<KeywordSuggestionItem[]>>();

/**
 * Normalizes role string for consistent cache key
 */
function normalizeRole(role: string): string {
  return (role || 'Software Engineer').trim().toLowerCase();
}

/**
 * Synchronously retrieves keywords from cache or local benchmarks
 */
export function getCachedRoleKeywords(jobTitle: string): KeywordSuggestionItem[] {
  const key = normalizeRole(jobTitle);
  if (roleKeywordsCache.has(key)) {
    return roleKeywordsCache.get(key)!;
  }
  const benchmarkKeywords = getRoleKeywordsList(jobTitle);
  roleKeywordsCache.set(key, benchmarkKeywords);
  return benchmarkKeywords;
}

/**
 * Fetches industry-standard keywords for a job title from the server/AI endpoint,
 * falling back seamlessly to local benchmarks.
 */
export async function fetchIndustryKeywordsForRole(
  jobTitle: string,
  currentSkills: string[] = []
): Promise<KeywordSuggestionItem[]> {
  const key = normalizeRole(jobTitle);

  // If already in cache with enriched items, return it
  if (roleKeywordsCache.has(key) && roleKeywordsCache.get(key)!.length > 15) {
    return roleKeywordsCache.get(key)!;
  }

  // Deduplicate ongoing network fetches
  if (pendingFetches.has(key)) {
    return pendingFetches.get(key)!;
  }

  const fetchPromise = (async () => {
    // Start with base benchmark keywords
    const baseKeywords = getRoleKeywordsList(jobTitle);
    roleKeywordsCache.set(key, baseKeywords);

    try {
      // Attempt to fetch from server endpoint
      const response = await fetch('/api/skills/keywords', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle: jobTitle || 'Software Engineer',
          currentSkills,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const incomingKeywords: KeywordSuggestionItem[] = [];

        // If returned in structured format
        if (Array.isArray(data.keywords)) {
          incomingKeywords.push(...data.keywords);
        } else {
          // If returned as hardSkills, tools, softSkills, industryKeywords
          if (Array.isArray(data.hardSkills)) {
            data.hardSkills.forEach((s: string, idx: number) => {
              incomingKeywords.push({
                name: s,
                category: 'Technical',
                relevance: idx < 3 ? 'top' : 'essential',
                badgeLabel: idx < 3 ? '🔥 Top ATS Keyword' : 'Industry Standard',
              });
            });
          }
          if (Array.isArray(data.tools)) {
            data.tools.forEach((t: string, idx: number) => {
              incomingKeywords.push({
                name: t,
                category: 'Tools',
                relevance: idx < 2 ? 'top' : 'essential',
                badgeLabel: 'Core Tool',
              });
            });
          }
          if (Array.isArray(data.softSkills)) {
            data.softSkills.forEach((ss: string) => {
              incomingKeywords.push({
                name: ss,
                category: 'Soft Skills',
                relevance: 'essential',
                badgeLabel: 'Recruiter Priority',
              });
            });
          }
          if (Array.isArray(data.industryKeywords)) {
            data.industryKeywords.forEach((ik: string) => {
              incomingKeywords.push({
                name: ik,
                category: 'Technical',
                relevance: 'trending',
                badgeLabel: 'Trending 2026',
              });
            });
          }
          if (Array.isArray(data.languages)) {
            data.languages.forEach((lang: string) => {
              incomingKeywords.push({
                name: lang,
                category: 'Languages',
                relevance: 'standard',
                badgeLabel: 'Language',
              });
            });
          }
        }

        if (incomingKeywords.length > 0) {
          // Merge deduplicated
          const merged = new Map<string, KeywordSuggestionItem>();
          // Base first
          baseKeywords.forEach((k) => merged.set(k.name.toLowerCase().trim(), k));
          // Server items override / enrich
          incomingKeywords.forEach((k) => {
            const normalized = k.name.toLowerCase().trim();
            if (merged.has(normalized)) {
              merged.set(normalized, { ...merged.get(normalized)!, ...k });
            } else {
              merged.set(normalized, k);
            }
          });

          const finalList = Array.from(merged.values());
          roleKeywordsCache.set(key, finalList);
          return finalList;
        }
      }
    } catch (err) {
      console.warn('Network keyword fetch note (using local benchmark):', err);
    } finally {
      pendingFetches.delete(key);
    }

    return baseKeywords;
  })();

  pendingFetches.set(key, fetchPromise);
  return fetchPromise;
}

export interface AutocompleteOptions {
  query: string;
  jobTitle: string;
  currentSkills: string[];
  categoryFilter?: string; // 'Technical' | 'Soft Skills' | 'Languages' | 'Tools' | 'all'
  limit?: number;
}

/**
 * Searches and ranks skills keywords for autocomplete suggestions
 */
export function getAutocompleteSuggestions({
  query,
  jobTitle,
  currentSkills,
  categoryFilter,
  limit = 8,
}: AutocompleteOptions): AutocompleteMatch[] {
  const pool = getCachedRoleKeywords(jobTitle);
  const normalizedQuery = query.trim().toLowerCase();
  const addedSet = new Set(currentSkills.map((s) => s.toLowerCase().trim()));

  // 1. If query is empty: Return top recommended keywords for this role
  if (!normalizedQuery) {
    let unadded = pool.filter((item) => !addedSet.has(item.name.toLowerCase().trim()));

    if (categoryFilter && categoryFilter !== 'all') {
      unadded = unadded.filter(
        (item) => normalizeCategory(item.category) === normalizeCategory(categoryFilter)
      );
    }

    // Sort: 'top' > 'essential' > 'trending' > 'standard'
    const rankMap: Record<string, number> = { top: 4, essential: 3, trending: 2, standard: 1 };
    unadded.sort((a, b) => (rankMap[b.relevance] || 0) - (rankMap[a.relevance] || 0));

    return unadded.slice(0, limit).map((item) => ({
      ...item,
      isAlreadyAdded: false,
      score: rankMap[item.relevance] || 1,
    }));
  }

  // 2. Query is provided: Match and rank
  const matches: AutocompleteMatch[] = [];

  for (const item of pool) {
    // Category filtering
    if (categoryFilter && categoryFilter !== 'all') {
      if (normalizeCategory(item.category) !== normalizeCategory(categoryFilter)) {
        continue;
      }
    }

    const itemName = item.name;
    const lowerName = itemName.toLowerCase();
    const isAlreadyAdded = addedSet.has(lowerName);

    let score = 0;
    let highlightIndices: [number, number] | undefined;

    // Exact match
    if (lowerName === normalizedQuery) {
      score = 1000;
      highlightIndices = [0, lowerName.length];
    }
    // Prefix match
    else if (lowerName.startsWith(normalizedQuery)) {
      score = 500 - (lowerName.length - normalizedQuery.length);
      highlightIndices = [0, normalizedQuery.length];
    }
    // Word boundary prefix match (e.g., query "sql" matches "Postgre SQL", "react" matches "React Native")
    else {
      const words = lowerName.split(/[\s/.,()\-]+/);
      let wordMatchIndex = -1;
      let charOffset = 0;

      for (const word of words) {
        const idxInName = lowerName.indexOf(word, charOffset);
        if (word.startsWith(normalizedQuery)) {
          wordMatchIndex = idxInName;
          break;
        }
        charOffset = idxInName + word.length;
      }

      if (wordMatchIndex !== -1) {
        score = 300 - wordMatchIndex;
        highlightIndices = [wordMatchIndex, wordMatchIndex + normalizedQuery.length];
      }
      // Substring match
      else {
        const subIdx = lowerName.indexOf(normalizedQuery);
        if (subIdx !== -1) {
          score = 150 - subIdx;
          highlightIndices = [subIdx, subIdx + normalizedQuery.length];
        }
      }
    }

    if (score > 0) {
      // Relevance bonuses
      if (item.relevance === 'top') score += 50;
      else if (item.relevance === 'essential') score += 30;
      else if (item.relevance === 'trending') score += 20;

      // Penalize already added items slightly so new skills show first
      if (isAlreadyAdded) {
        score -= 200;
      }

      matches.push({
        ...item,
        isAlreadyAdded,
        score,
        highlightIndices,
      });
    }
  }

  // Sort descending by score
  matches.sort((a, b) => b.score - a.score);

  return matches.slice(0, limit);
}
