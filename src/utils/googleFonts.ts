// Google Fonts API utility and curated professional resume typography catalog
import { FontCategory, TypographyConfig, DesignConfig, FontChoice } from '../types';

export interface GoogleFontMeta {
  id: string;
  name: string;
  category: FontCategory;
  googleFontFamily: string;
  weights: number[];
  fallback: string;
  bestFor: string;
  tagline: string;
  previewText?: string;
  isPopular?: boolean;
}

export const GOOGLE_FONTS_CATALOG: GoogleFontMeta[] = [
  // --- Professional Sans-Serif Fonts ---
  {
    id: 'plus-jakarta-sans',
    name: 'Plus Jakarta Sans',
    category: 'sans',
    googleFontFamily: 'Plus Jakarta Sans',
    weights: [300, 400, 500, 600, 700, 800],
    fallback: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    bestFor: 'Modern Tech & ATS',
    tagline: 'Crisp geometric clarity with modern tech industry aesthetic',
    isPopular: true,
  },
  {
    id: 'inter',
    name: 'Inter',
    category: 'sans',
    googleFontFamily: 'Inter',
    weights: [300, 400, 500, 600, 700],
    fallback: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    bestFor: 'Executive Tech & Product',
    tagline: 'Silicon Valley standard for UI & high-density readability',
    isPopular: true,
  },
  {
    id: 'roboto',
    name: 'Roboto',
    category: 'sans',
    googleFontFamily: 'Roboto',
    weights: [300, 400, 500, 700],
    fallback: 'Arial, sans-serif',
    bestFor: 'Corporate Standard',
    tagline: 'Balanced, neutral geometry with universal recruiter comfort',
    isPopular: true,
  },
  {
    id: 'open-sans',
    name: 'Open Sans',
    category: 'sans',
    googleFontFamily: 'Open Sans',
    weights: [300, 400, 600, 700],
    fallback: 'Helvetica, Arial, sans-serif',
    bestFor: 'Healthcare & Operations',
    tagline: 'Approachable humanist letterforms with open counters',
    isPopular: false,
  },
  {
    id: 'lato',
    name: 'Lato',
    category: 'sans',
    googleFontFamily: 'Lato',
    weights: [300, 400, 700],
    fallback: 'Helvetica, sans-serif',
    bestFor: 'Consulting & Business',
    tagline: 'Warm harmony with semi-rounded corporate elegance',
    isPopular: true,
  },
  {
    id: 'poppins',
    name: 'Poppins',
    category: 'sans',
    googleFontFamily: 'Poppins',
    weights: [300, 400, 500, 600, 700],
    fallback: 'sans-serif',
    bestFor: 'Creative & Marketing',
    tagline: 'Geometric design with striking contemporary headers',
    isPopular: true,
  },
  {
    id: 'montserrat',
    name: 'Montserrat',
    category: 'sans',
    googleFontFamily: 'Montserrat',
    weights: [300, 400, 500, 600, 700],
    fallback: 'sans-serif',
    bestFor: 'Architecture & Design',
    tagline: 'Urban architectural proportions with strong visual weight',
    isPopular: false,
  },
  {
    id: 'raleway',
    name: 'Raleway',
    category: 'sans',
    googleFontFamily: 'Raleway',
    weights: [300, 400, 500, 600, 700],
    fallback: 'sans-serif',
    bestFor: 'Fashion & Luxury',
    tagline: 'Sophisticated thin strokes with refined modern presence',
    isPopular: false,
  },

  // --- Professional Serif Fonts ---
  {
    id: 'merriweather',
    name: 'Merriweather',
    category: 'serif',
    googleFontFamily: 'Merriweather',
    weights: [300, 400, 700],
    fallback: 'Georgia, "Times New Roman", serif',
    bestFor: 'Editorial & Academic',
    tagline: 'Engineered specifically for screen readability and printed paper',
    isPopular: true,
  },
  {
    id: 'playfair-display',
    name: 'Playfair Display',
    category: 'serif',
    googleFontFamily: 'Playfair Display',
    weights: [400, 500, 600, 700, 800],
    fallback: 'Georgia, serif',
    bestFor: 'Executive Leadership',
    tagline: 'High-contrast luxury serif with commanding C-suite presence',
    isPopular: true,
  },
  {
    id: 'lora',
    name: 'Lora',
    category: 'serif',
    googleFontFamily: 'Lora',
    weights: [400, 500, 600, 700],
    fallback: 'Georgia, serif',
    bestFor: 'Publishing & Media',
    tagline: 'Calligraphic curves with balanced contemporary cadence',
    isPopular: true,
  },
  {
    id: 'eb-garamond',
    name: 'EB Garamond',
    category: 'serif',
    googleFontFamily: 'EB Garamond',
    weights: [400, 500, 600, 700],
    fallback: '"Garamond", "Baskerville", serif',
    bestFor: 'Legal & Heritage',
    tagline: 'Timeless Renaissance elegance steeped in classical tradition',
    isPopular: true,
  },
  {
    id: 'cormorant-garamond',
    name: 'Cormorant Garamond',
    category: 'serif',
    googleFontFamily: 'Cormorant Garamond',
    weights: [400, 500, 600, 700],
    fallback: 'Georgia, serif',
    bestFor: 'High-End Prestige',
    tagline: 'Aristocratic delicacy with razor-sharp serif finishes',
    isPopular: false,
  },
  {
    id: 'libre-baskerville',
    name: 'Libre Baskerville',
    category: 'serif',
    googleFontFamily: 'Libre Baskerville',
    weights: [400, 700],
    fallback: 'Baskerville, Georgia, serif',
    bestFor: 'Finance & Banking',
    tagline: 'Established Anglo-American corporate & legal authority',
    isPopular: true,
  },
  {
    id: 'pt-serif',
    name: 'PT Serif',
    category: 'serif',
    googleFontFamily: 'PT Serif',
    weights: [400, 700],
    fallback: 'Georgia, serif',
    bestFor: 'Government & Research',
    tagline: 'Sturdy transitional serif with dependable typographic weight',
    isPopular: false,
  },
  {
    id: 'cinzel',
    name: 'Cinzel',
    category: 'serif',
    googleFontFamily: 'Cinzel',
    weights: [400, 600, 700],
    fallback: 'Georgia, serif',
    bestFor: 'Classical Roman Titles',
    tagline: 'Imperial stone-carved capitals for prestigious headers',
    isPopular: false,
  },

  // --- Technical Monospace Fonts ---
  {
    id: 'jetbrains-mono',
    name: 'JetBrains Mono',
    category: 'mono',
    googleFontFamily: 'JetBrains Mono',
    weights: [400, 500, 600, 700],
    fallback: 'Consolas, Monaco, "Courier New", monospace',
    bestFor: 'Software Engineers',
    tagline: 'Developer-crafted monospaced font with high code legibility',
    isPopular: true,
  },
  {
    id: 'fira-code',
    name: 'Fira Code',
    category: 'mono',
    googleFontFamily: 'Fira Code',
    weights: [400, 500, 600, 700],
    fallback: 'monospace',
    bestFor: 'Full-Stack Developers',
    tagline: 'Technical clarity with clean character discrimination',
    isPopular: false,
  },
  {
    id: 'roboto-mono',
    name: 'Roboto Mono',
    category: 'mono',
    googleFontFamily: 'Roboto Mono',
    weights: [400, 500, 700],
    fallback: 'monospace',
    bestFor: 'Data Science & DevOps',
    tagline: 'Even tabular spacing tailored for data-dense resumes',
    isPopular: false,
  },
];

// Cache of dynamically loaded fonts to prevent redundant network requests
const loadedFontFamilies = new Set<string>();

/**
 * Dynamically injects a Google Fonts API stylesheet <link> tag into document.head
 */
export function loadGoogleFont(fontFamily: string, weights = [400, 500, 600, 700]): void {
  if (typeof window === 'undefined' || !document || !document.head) return;

  const normalized = fontFamily.trim();
  if (!normalized) return;

  // Don't duplicate if already requested
  const cacheKey = `${normalized}-${weights.join(',')}`;
  if (loadedFontFamilies.has(cacheKey)) return;
  loadedFontFamilies.add(cacheKey);

  // Check if link tag already exists in DOM
  const existingLink = document.querySelector(`link[data-font="${normalized}"]`);
  if (existingLink) return;

  try {
    // Ensure preconnect links exist
    if (!document.querySelector('link[rel="preconnect"][href="https://fonts.googleapis.com"]')) {
      const pc1 = document.createElement('link');
      pc1.rel = 'preconnect';
      pc1.href = 'https://fonts.googleapis.com';
      document.head.appendChild(pc1);

      const pc2 = document.createElement('link');
      pc2.rel = 'preconnect';
      pc2.href = 'https://fonts.gstatic.com';
      pc2.crossOrigin = 'anonymous';
      document.head.appendChild(pc2);
    }

    // Build Google Fonts API URL
    const weightParam = weights.sort((a, b) => a - b).join(';');
    const familyParam = encodeURIComponent(normalized);
    const href = `https://fonts.googleapis.com/css2?family=${familyParam}:wght@${weightParam}&display=swap`;

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.setAttribute('data-font', normalized);
    document.head.appendChild(link);
  } catch (err) {
    console.warn(`Failed to inject Google Font "${normalized}":`, err);
  }
}

/**
 * Preloads popular core font selections so switching between serif and sans-serif is instantaneous
 */
export function preloadCoreGoogleFonts(): void {
  if (typeof window === 'undefined') return;

  const corePopular = [
    'Plus Jakarta Sans',
    'Inter',
    'Roboto',
    'Merriweather',
    'Playfair Display',
    'Lora',
    'EB Garamond',
    'Libre Baskerville',
    'JetBrains Mono',
  ];

  corePopular.forEach((fam) => loadGoogleFont(fam, [400, 600, 700]));
}

/**
 * Resolves a FontChoice or TypographyConfig into concrete CSS fontFamily properties
 */
export function resolveTypography(design?: DesignConfig): {
  fontFamily: string;
  headingFontFamily: string;
  category: FontCategory;
  activeFontMeta: GoogleFontMeta;
} {
  const defaultSans = GOOGLE_FONTS_CATALOG.find((f) => f.id === 'plus-jakarta-sans')!;
  const defaultSerif = GOOGLE_FONTS_CATALOG.find((f) => f.id === 'merriweather')!;
  const defaultPlayfair = GOOGLE_FONTS_CATALOG.find((f) => f.id === 'playfair-display')!;
  const defaultMono = GOOGLE_FONTS_CATALOG.find((f) => f.id === 'jetbrains-mono')!;

  if (!design) {
    return {
      fontFamily: `'${defaultSans.googleFontFamily}', ${defaultSans.fallback}`,
      headingFontFamily: `'${defaultSans.googleFontFamily}', ${defaultSans.fallback}`,
      category: 'sans',
      activeFontMeta: defaultSans,
    };
  }

  const typo = design.typography;
  const legacyFont = design.font;

  // 1. Check if user configured explicit typography config
  if (typo && typo.fontFamily) {
    const meta =
      GOOGLE_FONTS_CATALOG.find(
        (f) =>
          f.googleFontFamily.toLowerCase() === typo.fontFamily.toLowerCase() ||
          f.id === typo.fontFamily.toLowerCase()
      ) || {
        id: typo.fontFamily.toLowerCase().replace(/\s+/g, '-'),
        name: typo.fontFamily,
        category: typo.category || 'sans',
        googleFontFamily: typo.fontFamily,
        weights: [400, 500, 600, 700],
        fallback: typo.category === 'serif' ? 'serif' : 'sans-serif',
        bestFor: 'Custom Font',
        tagline: 'Custom Google Font',
      };

    // Ensure font is loaded
    loadGoogleFont(meta.googleFontFamily, meta.weights);

    const bodyCss = `'${meta.googleFontFamily}', ${meta.fallback}`;
    let headingCss = bodyCss;

    if (typo.pairMode === 'serif-heading-sans-body') {
      const headingFam = typo.headingFontFamily || 'Playfair Display';
      loadGoogleFont(headingFam, [600, 700]);
      headingCss = `'${headingFam}', Georgia, serif`;
    } else if (typo.pairMode === 'sans-heading-serif-body') {
      const headingFam = typo.headingFontFamily || 'Plus Jakarta Sans';
      loadGoogleFont(headingFam, [600, 700]);
      headingCss = `'${headingFam}', sans-serif`;
    } else if (typo.headingFontFamily) {
      loadGoogleFont(typo.headingFontFamily, [600, 700]);
      headingCss = `'${typo.headingFontFamily}', serif`;
    }

    return {
      fontFamily: bodyCss,
      headingFontFamily: headingCss,
      category: typo.category || meta.category,
      activeFontMeta: meta,
    };
  }

  // 2. Check if design.font matches a catalog font ID or Google Font name
  const matchById = GOOGLE_FONTS_CATALOG.find(
    (f) =>
      f.id === legacyFont ||
      f.name.toLowerCase() === legacyFont?.toLowerCase() ||
      f.googleFontFamily.toLowerCase() === legacyFont?.toLowerCase()
  );

  if (matchById) {
    loadGoogleFont(matchById.googleFontFamily, matchById.weights);
    return {
      fontFamily: `'${matchById.googleFontFamily}', ${matchById.fallback}`,
      headingFontFamily: `'${matchById.googleFontFamily}', ${matchById.fallback}`,
      category: matchById.category,
      activeFontMeta: matchById,
    };
  }

  // 3. Fallback to legacy string values
  switch (legacyFont) {
    case 'serif':
      loadGoogleFont('Playfair Display', [400, 600, 700]);
      return {
        fontFamily: `'Playfair Display', ${defaultPlayfair.fallback}`,
        headingFontFamily: `'Playfair Display', ${defaultPlayfair.fallback}`,
        category: 'serif',
        activeFontMeta: defaultPlayfair,
      };
    case 'classic':
      loadGoogleFont('Merriweather', [300, 400, 700]);
      return {
        fontFamily: `'Merriweather', ${defaultSerif.fallback}`,
        headingFontFamily: `'Merriweather', ${defaultSerif.fallback}`,
        category: 'serif',
        activeFontMeta: defaultSerif,
      };
    case 'mono':
      loadGoogleFont('JetBrains Mono', [400, 500, 700]);
      return {
        fontFamily: `'JetBrains Mono', ${defaultMono.fallback}`,
        headingFontFamily: `'JetBrains Mono', ${defaultMono.fallback}`,
        category: 'mono',
        activeFontMeta: defaultMono,
      };
    case 'modern':
    default:
      loadGoogleFont('Plus Jakarta Sans', [400, 500, 600, 700]);
      return {
        fontFamily: `'Plus Jakarta Sans', ${defaultSans.fallback}`,
        headingFontFamily: `'Plus Jakarta Sans', ${defaultSans.fallback}`,
        category: 'sans',
        activeFontMeta: defaultSans,
      };
  }
}
