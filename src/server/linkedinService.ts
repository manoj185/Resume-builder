import { GoogleGenAI } from '@google/genai';

export interface LinkedInParseResult {
  success: boolean;
  source?: 'direct_fetch' | 'search_grounded' | 'metadata_extracted' | 'heuristic';
  profileUrl: string;
  handle: string;
  data?: any;
  error?: string;
  suggestion?: string;
}

/**
 * Normalizes user-entered LinkedIn URL or handle into standard https://www.linkedin.com/in/{username}
 */
export function normalizeLinkedInUrl(input: string): {
  valid: boolean;
  normalizedUrl: string;
  handle: string;
} {
  const trimmed = input.trim();
  if (!trimmed) {
    return { valid: false, normalizedUrl: '', handle: '' };
  }

  // Handle bare handle (e.g., "satyanadella" or "@satyanadella")
  if (!trimmed.includes('/') && !trimmed.includes('.')) {
    const handle = trimmed.replace(/^@/, '');
    return {
      valid: true,
      normalizedUrl: `https://www.linkedin.com/in/${handle}`,
      handle,
    };
  }

  // Normalize protocol
  let urlStr = trimmed;
  if (!urlStr.startsWith('http://') && !urlStr.startsWith('https://')) {
    urlStr = `https://${urlStr}`;
  }

  try {
    const parsed = new URL(urlStr);
    const pathname = parsed.pathname;

    // Matches /in/username or /in/username/
    const inMatch = pathname.match(/\/in\/([a-zA-Z0-9\-_%]+)/i);
    if (inMatch && inMatch[1]) {
      const handle = decodeURIComponent(inMatch[1]);
      return {
        valid: true,
        normalizedUrl: `https://www.linkedin.com/in/${handle}`,
        handle,
      };
    }

    // Company or other linkedin urls
    if (parsed.hostname.includes('linkedin.com')) {
      const segments = pathname.split('/').filter(Boolean);
      const handle = segments[segments.length - 1] || 'profile';
      return {
        valid: true,
        normalizedUrl: `https://www.linkedin.com/in/${handle}`,
        handle,
      };
    }
  } catch (e) {
    // URL parse failed
  }

  return { valid: false, normalizedUrl: '', handle: '' };
}

/**
 * Extracts meta tags, JSON-LD, and text snippets from raw HTML
 */
function extractHtmlMetadata(html: string) {
  const metadata: {
    title?: string;
    ogTitle?: string;
    ogDescription?: string;
    metaDescription?: string;
    jsonLd?: any[];
    bodySnippet?: string;
  } = {};

  // Title tag
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  if (titleMatch) metadata.title = titleMatch[1].trim();

  // OpenGraph Title
  const ogTitleMatch = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i);
  if (ogTitleMatch) metadata.ogTitle = ogTitleMatch[1].trim();

  // OpenGraph Description
  const ogDescMatch = html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:description["']/i);
  if (ogDescMatch) metadata.ogDescription = ogDescMatch[1].trim();

  // Meta Description
  const metaDescMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
  if (metaDescMatch) metadata.metaDescription = metaDescMatch[1].trim();

  // JSON-LD scripts
  const jsonLdScripts = html.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  if (jsonLdScripts) {
    metadata.jsonLd = [];
    for (const scriptTag of jsonLdScripts) {
      try {
        const jsonContent = scriptTag.replace(/<script[^>]*>/i, '').replace(/<\/script>/i, '').trim();
        const parsed = JSON.parse(jsonContent);
        metadata.jsonLd.push(parsed);
      } catch {
        // ignore malformed JSON-LD
      }
    }
  }

  // Clean basic text snippet (strip scripts, styles, tags)
  const cleanBody = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  metadata.bodySnippet = cleanBody.slice(0, 4000);

  return metadata;
}

const RESUME_SCHEMA_PROMPT = `
Return ONLY a valid JSON object strictly matching this schema:
{
  "personal": {
    "name": "Full Name",
    "title": "Professional Headline or Current Title",
    "email": "Email if available or empty string",
    "phone": "Phone if available or empty string",
    "location": "City, State/Country or Location from profile",
    "website": "",
    "linkedin": "LinkedIn profile URL",
    "github": ""
  },
  "summary": "Professional about summary (3-4 sentences synthesizing background, domain expertise, and career focus)",
  "experiences": [
    {
      "id": "exp_1",
      "company": "Company Name",
      "position": "Job Title",
      "location": "Location or Remote",
      "startDate": "Month Year or Year",
      "endDate": "Month Year, Year, or Present",
      "current": false,
      "bullets": [
        "Quantified achievement or key responsibility with impact verb",
        "Technical or leadership contribution"
      ]
    }
  ],
  "educations": [
    {
      "id": "edu_1",
      "school": "University or School Name",
      "degree": "Degree and Field of Study",
      "location": "Location or empty string",
      "startDate": "Year or Month Year",
      "endDate": "Year or Month Year",
      "grade": ""
    }
  ],
  "skills": [
    { "name": "Core Skill Name", "level": 4, "category": "Technical" }
  ],
  "languages": [
    { "language": "Language", "fluency": "Native / Fluent / Professional" }
  ],
  "certifications": [
    { "name": "Certification or License", "issuer": "Issuer Organization", "date": "Year" }
  ]
}
`;

/**
 * Fetches and parses a public LinkedIn profile URL using Gemini AI & Search Grounding
 */
export async function parseLinkedInProfile(
  rawUrl: string,
  ai: GoogleGenAI | null
): Promise<LinkedInParseResult> {
  const { valid, normalizedUrl, handle } = normalizeLinkedInUrl(rawUrl);
  if (!valid || !handle) {
    return {
      success: false,
      profileUrl: rawUrl,
      handle: '',
      error: 'Invalid LinkedIn URL format. Please provide a profile URL such as https://www.linkedin.com/in/username',
    };
  }

  // Attempt 1: Direct HTTP fetch
  let html = '';
  let directFetchSuccess = false;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(normalizedUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cache-Control': 'no-cache',
      },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (response.ok) {
      html = await response.text();
      // Check if not an auth wall / redirect
      if (html.length > 500 && !html.includes('authwall') && !html.includes('login?')) {
        directFetchSuccess = true;
      }
    }
  } catch (err: any) {
    console.warn('Direct LinkedIn fetch note:', err?.message || err);
  }

  // If we got valid direct HTML
  if (directFetchSuccess && html) {
    const meta = extractHtmlMetadata(html);
    const hasPersonInfo =
      meta.ogTitle ||
      meta.metaDescription ||
      (meta.jsonLd && meta.jsonLd.length > 0) ||
      (meta.bodySnippet && meta.bodySnippet.length > 200);

    if (hasPersonInfo && ai) {
      try {
        const prompt = `You are an expert resume parsing specialist.
Extract and structure the professional resume data from this public LinkedIn profile web page.
Profile URL: ${normalizedUrl}
Handle: ${handle}
Title: ${meta.title || ''}
OG Title: ${meta.ogTitle || ''}
OG Description: ${meta.ogDescription || ''}
Meta Description: ${meta.metaDescription || ''}
JSON-LD Data: ${JSON.stringify(meta.jsonLd || []).slice(0, 3000)}
Visible Page Snippet:
"""
${meta.bodySnippet || ''}
"""

${RESUME_SCHEMA_PROMPT}`;

        const geminiRes = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });

        const parsedData = JSON.parse(geminiRes.text || '{}');
        if (parsedData.personal?.name || (parsedData.experiences && parsedData.experiences.length > 0)) {
          parsedData.personal = parsedData.personal || {};
          parsedData.personal.linkedin = normalizedUrl;
          return {
            success: true,
            source: 'direct_fetch',
            profileUrl: normalizedUrl,
            handle,
            data: parsedData,
          };
        }
      } catch (geminiErr: any) {
        console.warn('Gemini direct HTML parse note:', geminiErr?.message);
      }
    }
  }

  // Attempt 2: Search Grounding via Gemini
  // Since LinkedIn often serves login walls (HTTP 999/403) to server IPs,
  // Google Search grounding queries the public web search index for this exact public LinkedIn profile
  if (ai) {
    try {
      const searchPrompt = `Use Google Search to find public professional resume and career profile information for LinkedIn user: "${handle}" (${normalizedUrl}).
Find their:
- Full Name
- Current Professional Headline / Title
- Location
- About / Summary
- Work Experience history (Company names, job titles, employment dates, responsibilities and accomplishments)
- Education (Universities, degrees, graduation years)
- Core Skills, Technologies, and Competencies
- Certifications or Awards if publicly listed

Synthesize this public data accurately into full resume sections.`;

      const searchResponse = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: `${searchPrompt}\n\n${RESUME_SCHEMA_PROMPT}`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: 'application/json',
        },
      });

      const responseText = searchResponse.text || '{}';
      const parsedData = JSON.parse(responseText);

      if (
        parsedData &&
        (parsedData.personal?.name ||
          parsedData.personal?.title ||
          (parsedData.experiences && parsedData.experiences.length > 0) ||
          (parsedData.skills && parsedData.skills.length > 0))
      ) {
        parsedData.personal = parsedData.personal || {};
        if (!parsedData.personal.linkedin) {
          parsedData.personal.linkedin = normalizedUrl;
        }

        return {
          success: true,
          source: 'search_grounded',
          profileUrl: normalizedUrl,
          handle,
          data: parsedData,
        };
      }
    } catch (searchErr: any) {
      console.warn('Gemini search grounding note for LinkedIn profile:', searchErr?.message);
    }
  }

  // Attempt 3: Heuristic Fallback based on metadata or handle
  const cleanHandle = handle.replace(/[-_]/g, ' ').replace(/\d+$/, '');
  const candidateName = cleanHandle
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return {
    success: false,
    profileUrl: normalizedUrl,
    handle,
    error: 'LinkedIn profile is private or restricted by LinkedIn security.',
    suggestion:
      'LinkedIn frequently requires direct account login to view complete profiles. You can copy-paste your profile text or export your LinkedIn profile as PDF ("More" -> "Save to PDF" on LinkedIn) and upload it instantly!',
    data: {
      personal: {
        name: candidateName || 'Professional Candidate',
        title: 'Professional',
        linkedin: normalizedUrl,
        location: '',
        email: '',
        phone: '',
      },
      summary: '',
      experiences: [],
      educations: [],
      skills: [],
    },
  };
}
