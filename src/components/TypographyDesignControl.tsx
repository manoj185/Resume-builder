import React, { useState } from 'react';
import { 
  Type, 
  Sparkles, 
  Check, 
  Search, 
  Layers, 
  BookOpen, 
  Code2, 
  ExternalLink,
  Info
} from 'lucide-react';
import { DesignConfig, FontCategory, TypographyConfig } from '../types';
import { 
  GOOGLE_FONTS_CATALOG, 
  GoogleFontMeta, 
  loadGoogleFont, 
  resolveTypography 
} from '../utils/googleFonts';

interface TypographyDesignControlProps {
  design: DesignConfig;
  onChange: (updatedDesign: DesignConfig) => void;
}

export const TypographyDesignControl: React.FC<TypographyDesignControlProps> = ({
  design,
  onChange,
}) => {
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<FontCategory | 'all'>('sans');
  const [customFontInput, setCustomFontInput] = useState('');
  const [customFontError, setCustomFontError] = useState('');
  const [isApplyingCustom, setIsApplyingCustom] = useState(false);

  // Resolved current active typography
  const { activeFontMeta, category: currentCategory } = resolveTypography(design);

  // Sync category filter with active font on first mount or when category changes
  const effectiveFilter = activeCategoryFilter === 'all' ? 'all' : (activeCategoryFilter || currentCategory);

  const filteredFonts = GOOGLE_FONTS_CATALOG.filter((f) => {
    if (effectiveFilter === 'all') return true;
    return f.category === effectiveFilter;
  });

  // Handler for category toggle button (Sans-Serif vs Serif vs Mono)
  const handleCategoryToggle = (category: FontCategory) => {
    setActiveCategoryFilter(category);

    // Pick top font for this category
    const defaultForCategory = GOOGLE_FONTS_CATALOG.find((f) => f.category === category);
    if (!defaultForCategory) return;

    // Load via Google Fonts API
    loadGoogleFont(defaultForCategory.googleFontFamily, defaultForCategory.weights);

    const updatedTypography: TypographyConfig = {
      category,
      fontFamily: defaultForCategory.googleFontFamily,
      headingFontFamily: design.typography?.headingFontFamily,
      pairMode: design.typography?.pairMode || 'unified',
    };

    onChange({
      ...design,
      font: defaultForCategory.id,
      typography: updatedTypography,
    });
  };

  // Handler for selecting specific font
  const handleSelectFont = (font: GoogleFontMeta) => {
    loadGoogleFont(font.googleFontFamily, font.weights);

    const updatedTypography: TypographyConfig = {
      category: font.category,
      fontFamily: font.googleFontFamily,
      headingFontFamily: design.typography?.headingFontFamily,
      pairMode: design.typography?.pairMode || 'unified',
    };

    onChange({
      ...design,
      font: font.id,
      typography: updatedTypography,
    });
  };

  // Handler for heading & body pairing mode
  const handlePairModeChange = (pairMode: TypographyConfig['pairMode']) => {
    const currentTypo = design.typography || {
      category: currentCategory,
      fontFamily: activeFontMeta.googleFontFamily,
    };

    let headingFamily = currentTypo.headingFontFamily;
    if (pairMode === 'serif-heading-sans-body') {
      headingFamily = 'Playfair Display';
      loadGoogleFont('Playfair Display', [600, 700]);
    } else if (pairMode === 'sans-heading-serif-body') {
      headingFamily = 'Plus Jakarta Sans';
      loadGoogleFont('Plus Jakarta Sans', [600, 700]);
    }

    onChange({
      ...design,
      typography: {
        ...currentTypo,
        pairMode,
        headingFontFamily: headingFamily,
      },
    });
  };

  // Handler for applying custom Google Font from input
  const handleApplyCustomFont = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customFontInput.trim();
    if (!trimmed) {
      setCustomFontError('Please enter a Google Font name');
      return;
    }

    setIsApplyingCustom(true);
    setCustomFontError('');

    try {
      // Inject Google Font
      loadGoogleFont(trimmed, [400, 500, 600, 700]);

      // Detect if user intended serif or sans
      const lower = trimmed.toLowerCase();
      const detectedCat: FontCategory = 
        lower.includes('serif') || lower.includes('garamond') || lower.includes('baskerville') || lower.includes('minion')
          ? 'serif'
          : lower.includes('mono') || lower.includes('code')
          ? 'mono'
          : 'sans';

      const updatedTypography: TypographyConfig = {
        category: detectedCat,
        fontFamily: trimmed,
        pairMode: 'unified',
      };

      onChange({
        ...design,
        font: trimmed,
        typography: updatedTypography,
      });

      setCustomFontInput('');
      setIsApplyingCustom(false);
    } catch {
      setCustomFontError('Could not load font. Please verify name.');
      setIsApplyingCustom(false);
    }
  };

  return (
    <div className="space-y-4 pt-2">
      {/* Header and API indicator */}
      <div className="flex items-center justify-between">
        <div>
          <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block">
            Typography Style
          </label>
          <span className="text-[11px] text-stone-500">
            Professional Google Fonts curated for recruitment & ATS readability
          </span>
        </div>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center gap-1">
          <Sparkles className="w-2.5 h-2.5" /> Google Fonts API
        </span>
      </div>

      {/* Primary Category Quick Toggle: Sans-Serif vs Serif vs Mono */}
      <div className="p-1.5 bg-stone-100 rounded-xl flex items-center gap-1 border border-stone-200/80">
        <button
          type="button"
          onClick={() => handleCategoryToggle('sans')}
          className={`flex-1 py-2 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            currentCategory === 'sans' && activeCategoryFilter === 'sans'
              ? 'bg-white text-stone-900 shadow-xs border border-stone-200/80'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50/60'
          }`}
        >
          <Type className="w-3.5 h-3.5 text-blue-600" />
          <span>Sans-Serif</span>
          <span className="text-[9px] px-1.5 py-0.2 bg-blue-50 text-blue-700 rounded-full font-semibold hidden sm:inline">
            Clean / ATS
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleCategoryToggle('serif')}
          className={`flex-1 py-2 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            currentCategory === 'serif' || activeCategoryFilter === 'serif'
              ? 'bg-white text-stone-900 shadow-xs border border-stone-200/80'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50/60'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 text-amber-600" />
          <span className="font-serif">Serif</span>
          <span className="text-[9px] px-1.5 py-0.2 bg-amber-50 text-amber-700 rounded-full font-semibold hidden sm:inline">
            Executive
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleCategoryToggle('mono')}
          className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
            currentCategory === 'mono' || activeCategoryFilter === 'mono'
              ? 'bg-white text-stone-900 shadow-xs border border-stone-200/80'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50/60'
          }`}
          title="Monospace developer & engineering typography"
        >
          <Code2 className="w-3.5 h-3.5 text-purple-600" />
          <span className="font-mono text-[11px]">Mono</span>
        </button>
      </div>

      {/* Active Font Card with Live Specimen */}
      <div className="p-3 bg-gradient-to-r from-stone-50 to-stone-100/60 border border-stone-200 rounded-xl">
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="text-stone-500 font-medium">Active Typeface</span>
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-white text-stone-700 border border-stone-200">
            {activeFontMeta.bestFor}
          </span>
        </div>
        <div 
          className="text-lg font-bold text-stone-900 tracking-tight"
          style={{ fontFamily: `'${activeFontMeta.googleFontFamily}', ${activeFontMeta.fallback}` }}
        >
          {activeFontMeta.name}
        </div>
        <p className="text-[11px] text-stone-500 mt-0.5">
          {activeFontMeta.tagline}
        </p>
        <div 
          className="mt-2 text-xs text-stone-700 p-2 bg-white rounded-lg border border-stone-200/80 italic"
          style={{ fontFamily: `'${activeFontMeta.googleFontFamily}', ${activeFontMeta.fallback}` }}
        >
          &ldquo;Senior Engineering Leader with 8+ years scaling high-availability distributed systems.&rdquo;
        </div>
      </div>

      {/* Curated Font Options Grid */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-stone-700 uppercase tracking-wider">
            {effectiveFilter === 'sans' ? 'Professional Sans-Serif Fonts' : effectiveFilter === 'serif' ? 'Distinguished Serif Fonts' : 'Font Catalog'}
          </span>
          <span className="text-[10px] text-stone-400">
            {filteredFonts.length} curated Google fonts
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
          {filteredFonts.map((font) => {
            const isSelected =
              activeFontMeta.googleFontFamily.toLowerCase() === font.googleFontFamily.toLowerCase() ||
              design.font === font.id;

            return (
              <button
                key={font.id}
                type="button"
                onClick={() => handleSelectFont(font)}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer relative group ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-500/30'
                    : 'border-stone-200 hover:border-stone-300 bg-white hover:bg-stone-50/40 text-stone-800'
                }`}
              >
                <div className="flex items-start justify-between gap-1 mb-1">
                  <div 
                    className="font-bold text-sm text-stone-900 group-hover:text-blue-900 leading-tight"
                    style={{ fontFamily: `'${font.googleFontFamily}', ${font.fallback}` }}
                  >
                    {font.name}
                  </div>
                  {isSelected && (
                    <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-1 text-[10px]">
                  <span className="text-stone-500 truncate">{font.bestFor}</span>
                  <span className="px-1.5 py-0.2 rounded bg-stone-100 text-stone-600 font-mono text-[9px] shrink-0">
                    {font.category}
                  </span>
                </div>

                <div 
                  className="mt-1.5 text-[11px] text-stone-600 line-clamp-1 border-t border-stone-100 pt-1"
                  style={{ fontFamily: `'${font.googleFontFamily}', ${font.fallback}` }}
                >
                  The quick brown fox jumps over 123
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Typography Pairing Presets */}
      <div className="p-3 bg-stone-50/60 rounded-xl border border-stone-200/80 space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-stone-800">
          <Layers className="w-3.5 h-3.5 text-purple-600" />
          <span>Hierarchy & Pairing</span>
        </div>
        <p className="text-[11px] text-stone-500">
          Combine serif headings with sans-serif body text for high editorial contrast.
        </p>

        <div className="grid grid-cols-2 gap-1.5 pt-1">
          {[
            { id: 'unified', label: 'Unified Single Font', sub: 'Balanced, consistent' },
            { id: 'serif-heading-sans-body', label: 'Serif Headings + Sans Body', sub: 'Editorial Executive' },
          ].map((mode) => {
            const isPairActive =
              (design.typography?.pairMode || 'unified') === mode.id;

            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => handlePairModeChange(mode.id as TypographyConfig['pairMode'])}
                className={`p-2 rounded-lg border text-left text-xs transition-all cursor-pointer ${
                  isPairActive
                    ? 'border-purple-600 bg-purple-50 text-purple-900 font-bold'
                    : 'border-stone-200 hover:border-stone-300 bg-white text-stone-700'
                }`}
              >
                <div className="leading-tight">{mode.label}</div>
                <div className="text-[10px] text-stone-400 font-normal mt-0.5">{mode.sub}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Google Font Search / Input */}
      <div className="pt-1">
        <form onSubmit={handleApplyCustomFont} className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-stone-700">
            <span className="flex items-center gap-1">
              <Search className="w-3 h-3 text-stone-400" /> Load Any Google Font
            </span>
            <a
              href="https://fonts.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] text-blue-600 hover:underline flex items-center gap-0.5"
            >
              Browse Google Fonts <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={customFontInput}
              onChange={(e) => {
                setCustomFontInput(e.target.value);
                setCustomFontError('');
              }}
              placeholder="e.g. Work Sans, Bitter, Outfit"
              className="flex-1 p-2 text-xs rounded-xl border border-stone-200 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
            />
            <button
              type="submit"
              disabled={isApplyingCustom || !customFontInput.trim()}
              className="px-3 py-2 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-200 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              {isApplyingCustom ? 'Loading...' : 'Apply Font'}
            </button>
          </div>

          {customFontError && (
            <p className="text-[11px] text-red-600 flex items-center gap-1">
              <Info className="w-3 h-3" /> {customFontError}
            </p>
          )}
        </form>
      </div>
    </div>
  );
};
