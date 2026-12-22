import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Check, 
  AlertCircle, 
  Sparkles, 
  X, 
  ChevronRight, 
  CheckCheck,
  Loader2,
  BookA,
  Wand2
} from 'lucide-react';
import { 
  checkTextSpelling, 
  applyCorrection, 
  applyAllCorrections, 
  SpellcheckIssue 
} from '../utils/spellcheckEngine';
import { 
  fetchDictionarySuggestions, 
  RESUME_TECH_WHITELIST,
  COMMON_TYPOS_MAP 
} from '../utils/dictionaryApi';

interface SpellcheckFieldProps {
  value: string;
  onChange: (newValue: string) => void;
  isTextarea?: boolean;
  rows?: number;
  placeholder?: string;
  className?: string;
  label?: React.ReactNode;
  headerActions?: React.ReactNode;
  isPastRole?: boolean;
  disabled?: boolean;
  fieldId?: string;
}

export const SpellcheckField: React.FC<SpellcheckFieldProps> = ({
  value,
  onChange,
  isTextarea = true,
  rows = 3,
  placeholder,
  className = '',
  label,
  headerActions,
  isPastRole = false,
  disabled = false,
  fieldId,
}) => {
  const [ignoredIds, setIgnoredIds] = useState<Set<string>>(new Set());
  const [justFixed, setJustFixed] = useState(false);
  const [apiIssues, setApiIssues] = useState<SpellcheckIssue[]>([]);
  const [isLoadingApi, setIsLoadingApi] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  // 1. Instant local heuristic check (typos, grammar, contractions)
  const localIssues = useMemo(() => {
    return checkTextSpelling(value, { isPastRole });
  }, [value, isPastRole]);

  // 2. Asynchronous Lightweight Dictionary API Check for unknown words
  useEffect(() => {
    if (!value || value.trim().length < 3) {
      setApiIssues([]);
      return;
    }

    const timer = setTimeout(async () => {
      // Find candidate words in text
      const wordRegex = /\b[a-zA-Z']+\b/g;
      let match: RegExpExecArray | null;
      const candidates: Array<{ word: string; start: number; end: number }> = [];

      while ((match = wordRegex.exec(value)) !== null) {
        const rawWord = match[0];
        const clean = rawWord.toLowerCase().replace(/^'+|'+$/g, '');
        if (clean.length >= 3 && !RESUME_TECH_WHITELIST.has(clean)) {
          // If not already flagged by local check, check with dictionary API
          const alreadyFlagged = localIssues.some((iss) => iss.startIndex === match!.index);
          if (!alreadyFlagged) {
            candidates.push({ word: rawWord, start: match.index, end: match.index + rawWord.length });
          }
        }
      }

      if (candidates.length === 0) {
        setApiIssues([]);
        return;
      }

      setIsLoadingApi(true);
      const newDiscoveredIssues: SpellcheckIssue[] = [];

      try {
        // Query dictionary API for candidate words in parallel (capped at 5 to keep it lightweight)
        const toCheck = candidates.slice(0, 5);
        await Promise.all(
          toCheck.map(async (item) => {
            const res = await fetchDictionarySuggestions(item.word);
            if (!res.isCorrect && res.suggestions.length > 0) {
              newDiscoveredIssues.push({
                id: `api-typo-${item.start}`,
                word: item.word,
                startIndex: item.start,
                endIndex: item.end,
                type: 'spelling',
                message: `Typo found via dictionary API for "${item.word}".`,
                suggestions: res.suggestions,
                severity: 'error',
              });
            }
          })
        );
      } catch (err) {
        console.warn('Dictionary API check notice:', err);
      } finally {
        setIsLoadingApi(false);
        setApiIssues(newDiscoveredIssues);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [value, localIssues]);

  // Combine and deduplicate active issues
  const combinedIssues = useMemo(() => {
    const all = [...localIssues, ...apiIssues];
    all.sort((a, b) => a.startIndex - b.startIndex);

    const filtered: SpellcheckIssue[] = [];
    let lastEnd = -1;
    for (const iss of all) {
      if (iss.startIndex >= lastEnd && !ignoredIds.has(iss.id)) {
        filtered.push(iss);
        lastEnd = iss.endIndex;
      }
    }
    return filtered;
  }, [localIssues, apiIssues, ignoredIds]);

  // Sync backdrop scroll with textarea scroll
  const handleScroll = () => {
    if (textareaRef.current && backdropRef.current) {
      backdropRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleApplySingle = (issue: SpellcheckIssue, replacement: string) => {
    const updated = applyCorrection(value, issue, replacement);
    onChange(updated);
    setJustFixed(true);
    setTimeout(() => setJustFixed(false), 2000);
  };

  const handleApplyAll = () => {
    if (combinedIssues.length === 0) return;
    const updated = applyAllCorrections(value, combinedIssues);
    onChange(updated);
    setJustFixed(true);
    setTimeout(() => setJustFixed(false), 2500);
  };

  const handleIgnore = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setIgnoredIds((prev) => new Set(prev).add(id));
  };

  // Build rendered tokens for mirror backdrop (highlights typos in red)
  const renderHighlightedBackdrop = () => {
    if (!value) return null;
    if (combinedIssues.length === 0) return <span className="opacity-0">{value}</span>;

    const elements: React.ReactNode[] = [];
    let currentIndex = 0;

    combinedIssues.forEach((issue, idx) => {
      // Normal text preceding the typo
      if (issue.startIndex > currentIndex) {
        elements.push(
          <span key={`normal-${idx}`} className="opacity-0 select-none">
            {value.slice(currentIndex, issue.startIndex)}
          </span>
        );
      }

      // Typo highlighted in bold red with squiggly underline
      elements.push(
        <mark
          key={`typo-${idx}`}
          className="bg-red-100/90 text-transparent rounded-xs border-b-2 border-red-500 underline decoration-red-500 decoration-wavy py-0.5 select-none"
        >
          {value.slice(issue.startIndex, issue.endIndex)}
        </mark>
      );

      currentIndex = issue.endIndex;
    });

    if (currentIndex < value.length) {
      elements.push(
        <span key="normal-tail" className="opacity-0 select-none">
          {value.slice(currentIndex)}
        </span>
      );
    }

    return elements;
  };

  const typoErrors = combinedIssues.filter((i) => i.severity === 'error' || i.type === 'spelling');
  const grammarWarnings = combinedIssues.filter((i) => i.severity !== 'error' && i.type !== 'spelling');

  return (
    <div className="space-y-1.5 w-full">
      {/* Optional Field Header */}
      {(label || headerActions) && (
        <div className="flex justify-between items-center text-xs">
          {label && <div className="font-semibold text-stone-700">{label}</div>}
          <div className="flex items-center gap-2">
            {/* Inline Spellcheck Status Badge */}
            {value.trim().length > 3 && (
              <div className="flex items-center gap-1 text-[11px] font-semibold">
                {justFixed ? (
                  <span className="text-emerald-600 flex items-center gap-0.5 animate-fadeIn">
                    <Check className="w-3 h-3" /> Corrected!
                  </span>
                ) : typoErrors.length > 0 ? (
                  <span className="text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded-full flex items-center gap-1 text-[10px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                    <span>{typoErrors.length} {typoErrors.length === 1 ? 'typo' : 'typos'}</span>
                  </span>
                ) : grammarWarnings.length > 0 ? (
                  <span className="text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-full flex items-center gap-1 text-[10px] font-bold">
                    <AlertCircle className="w-3 h-3 text-amber-600" />
                    <span>{grammarWarnings.length} suggestion{grammarWarnings.length > 1 ? 's' : ''}</span>
                  </span>
                ) : (
                  <span className="text-stone-400 flex items-center gap-0.5 text-[10px]">
                    <Check className="w-3 h-3 text-emerald-500" /> Spellcheck Clean
                  </span>
                )}
              </div>
            )}
            {headerActions}
          </div>
        </div>
      )}

      {/* Input or Textarea with Red Typo Highlighting Layer */}
      <div className="relative rounded-xl overflow-hidden">
        {isTextarea ? (
          <div className="relative">
            {/* Synchronized Mirror Backdrop: Highlights typos in red beneath text */}
            <div
              ref={backdropRef}
              aria-hidden="true"
              className="absolute inset-0 p-2.5 text-xs rounded-xl border border-transparent leading-relaxed overflow-hidden pointer-events-none font-sans whitespace-pre-wrap break-words select-none z-0 text-stone-800"
              style={{
                fontFamily: 'inherit',
                fontSize: '12px',
                lineHeight: '1.625',
              }}
            >
              {renderHighlightedBackdrop()}
            </div>

            {/* Interactive Foreground Textarea */}
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onScroll={handleScroll}
              rows={rows}
              placeholder={placeholder}
              disabled={disabled}
              spellCheck={false}
              className={`w-full p-2.5 text-xs text-stone-900 rounded-xl border transition-colors leading-relaxed font-sans bg-transparent relative z-10 focus:outline-none ${
                typoErrors.length > 0
                  ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-400/30'
                  : combinedIssues.length > 0
                  ? 'border-amber-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-400/30'
                  : 'border-stone-200 focus:border-blue-500'
              } ${className}`}
              style={{
                fontSize: '12px',
                lineHeight: '1.625',
              }}
            />
          </div>
        ) : (
          <div className="relative">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              disabled={disabled}
              spellCheck={false}
              className={`w-full p-2 text-xs text-stone-900 rounded-xl border transition-colors ${
                typoErrors.length > 0
                  ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-400/30'
                  : combinedIssues.length > 0
                  ? 'border-amber-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-400/30'
                  : 'border-stone-200 focus:border-blue-500'
              } ${className}`}
            />
          </div>
        )}
      </div>

      {/* Real-time Red Typos & Dictionary Suggestions Bar */}
      {combinedIssues.length > 0 && (
        <div className={`p-2.5 rounded-xl space-y-2 animate-fadeIn text-xs shadow-2xs border ${
          typoErrors.length > 0
            ? 'bg-red-50/70 border-red-200 text-red-950'
            : 'bg-amber-50/70 border-amber-200 text-amber-950'
        }`}>
          {/* Header Row */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 font-bold text-[11px]">
              {typoErrors.length > 0 ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                  <span className="text-red-900 font-extrabold">
                    {typoErrors.length} Typo{typoErrors.length > 1 ? 's' : ''} Found:
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span className="text-amber-900 font-bold">
                    {grammarWarnings.length} Suggestion{grammarWarnings.length > 1 ? 's' : ''}:
                  </span>
                </>
              )}

              {isLoadingApi && (
                <span className="text-[10px] text-stone-500 flex items-center gap-1 font-normal">
                  <Loader2 className="w-3 h-3 animate-spin text-stone-400" />
                  Dictionary lookup...
                </span>
              )}
            </div>

            {/* Quick Action: Fix All */}
            {combinedIssues.length > 1 && (
              <button
                type="button"
                onClick={handleApplyAll}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer shadow-2xs ${
                  typoErrors.length > 0
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-amber-600 hover:bg-amber-700 text-white'
                }`}
                title="Apply all suggested corrections at once"
              >
                <CheckCheck className="w-3 h-3" />
                <span>Fix All ({combinedIssues.length})</span>
              </button>
            )}
          </div>

          {/* Interactive Red Typo Chips with Dictionary API Suggestions */}
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {combinedIssues.map((issue) => {
              const isTypo = issue.severity === 'error' || issue.type === 'spelling';
              const topSuggestions = issue.suggestions.slice(0, 3);

              return (
                <div
                  key={issue.id}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs transition-all ${
                    isTypo
                      ? 'bg-white border-red-300 text-red-950 shadow-xs'
                      : 'bg-white border-amber-200 text-amber-950 shadow-xs'
                  }`}
                >
                  {/* Problematic word highlighted in red */}
                  <span className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded ${
                    isTypo
                      ? 'bg-red-100 text-red-700 line-through decoration-red-500'
                      : 'bg-amber-100 text-amber-800 line-through'
                  }`}>
                    {issue.word}
                  </span>

                  <ChevronRight className="w-3 h-3 text-stone-400 shrink-0" />

                  {/* Suggestions provided by dictionary API */}
                  <div className="flex items-center gap-1 flex-wrap">
                    {topSuggestions.map((sug, sIdx) => (
                      <button
                        key={sIdx}
                        type="button"
                        onClick={() => handleApplySingle(issue, sug)}
                        className="px-1.5 py-0.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 hover:border-emerald-400 rounded text-[11px] font-bold flex items-center gap-0.5 transition-colors cursor-pointer"
                        title={`Replace "${issue.word}" with "${sug}"`}
                      >
                        <span>{sug}</span>
                        <Check className="w-2.5 h-2.5 text-emerald-600" />
                      </button>
                    ))}
                  </div>

                  {/* Dismiss / Ignore button */}
                  <button
                    type="button"
                    onClick={(e) => handleIgnore(issue.id, e)}
                    className="p-0.5 text-stone-400 hover:text-stone-600 rounded cursor-pointer ml-1"
                    title="Ignore this spelling suggestion"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
