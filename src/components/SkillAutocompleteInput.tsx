import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Tag, 
  Sparkles, 
  Check, 
  Plus, 
  Search, 
  X, 
  Code2, 
  Wrench, 
  Globe, 
  CornerDownLeft,
  ChevronRight,
  TrendingUp,
  SlidersHorizontal,
  Loader2
} from 'lucide-react';
import { 
  getAutocompleteSuggestions, 
  fetchIndustryKeywordsForRole,
  AutocompleteMatch 
} from '../utils/skillsAutocompleteService';
import { getCategoryTheme, normalizeCategory } from '../utils/skillCategories';

interface SkillAutocompleteInputProps {
  value: string;
  onChange: (value: string) => void;
  onAddSkill: (skillName: string, category: string, level?: number) => void;
  jobTitle: string;
  currentSkills: string[];
  selectedCategory: string;
  accentColor?: string;
  placeholder?: string;
  onTargetJobTitleChange?: (newTitle: string) => void;
  onCategoryChange?: (category: string) => void;
}

export const SkillAutocompleteInput: React.FC<SkillAutocompleteInputProps> = ({
  value,
  onChange,
  onAddSkill,
  jobTitle,
  currentSkills,
  selectedCategory,
  accentColor = '#2563eb',
  placeholder,
  onTargetJobTitleChange,
  onCategoryChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [isFetchingKeywords, setIsFetchingKeywords] = useState(false);
  const [isEditingRole, setIsEditingRole] = useState(false);
  const [roleInput, setRoleInput] = useState(jobTitle || 'Software Engineer');

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Sync role input with incoming prop
  useEffect(() => {
    setRoleInput(jobTitle || 'Software Engineer');
  }, [jobTitle]);

  // Fetch / warm up keywords for this role in background
  useEffect(() => {
    let isMounted = true;
    const loadKeywords = async () => {
      setIsFetchingKeywords(true);
      try {
        await fetchIndustryKeywordsForRole(jobTitle, currentSkills);
      } catch (e) {
        // Handled silently with benchmarks fallback
      } finally {
        if (isMounted) setIsFetchingKeywords(false);
      }
    };
    loadKeywords();
    return () => {
      isMounted = false;
    };
  }, [jobTitle]);

  // Compute suggestions based on current query and category filter
  const suggestions = useMemo<AutocompleteMatch[]>(() => {
    return getAutocompleteSuggestions({
      query: value,
      jobTitle: jobTitle || 'Software Engineer',
      currentSkills,
      categoryFilter,
      limit: 10,
    });
  }, [value, jobTitle, currentSkills, categoryFilter]);

  // Reset highlighted index when suggestions change
  useEffect(() => {
    setHighlightedIndex(suggestions.length > 0 ? 0 : -1);
  }, [suggestions]);

  // Auto-scroll list when highlighted item changes
  useEffect(() => {
    if (highlightedIndex >= 0 && listRef.current) {
      const activeEl = listRef.current.children[highlightedIndex] as HTMLElement;
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightedIndex]);

  // Handle outside click to close dropdown
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setIsEditingRole(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Submit and add a skill
  const handleSelectSkill = (name: string, category: string) => {
    if (!name.trim()) return;
    onAddSkill(name.trim(), category || selectedCategory);
    onChange('');
    setIsOpen(true);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true);
        return;
      }
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (suggestions.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (suggestions.length > 0) {
        setHighlightedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
      }
    } else if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < suggestions.length) {
        const item = suggestions[highlightedIndex];
        if (!item.isAlreadyAdded) {
          handleSelectSkill(item.name, item.category);
          return;
        }
      }
      // If no valid highlighted selection, add typed custom skill
      if (value.trim()) {
        handleSelectSkill(value.trim(), selectedCategory);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  // Render icon for category
  const renderCategoryIcon = (cat: string) => {
    const norm = normalizeCategory(cat);
    switch (norm) {
      case 'Technical':
        return <Code2 className="w-3 h-3 text-blue-600 shrink-0" />;
      case 'Soft Skills':
        return <Sparkles className="w-3 h-3 text-emerald-600 shrink-0" />;
      case 'Languages':
        return <Globe className="w-3 h-3 text-amber-600 shrink-0" />;
      case 'Tools':
        return <Wrench className="w-3 h-3 text-purple-600 shrink-0" />;
      default:
        return <Tag className="w-3 h-3 text-stone-500 shrink-0" />;
    }
  };

  // Highlight matched substrings
  const renderHighlightedText = (text: string, indices?: [number, number]) => {
    if (!indices || indices[0] < 0 || indices[1] <= indices[0]) {
      return <span>{text}</span>;
    }
    const [start, end] = indices;
    const before = text.slice(0, start);
    const match = text.slice(start, end);
    const after = text.slice(end);

    return (
      <span>
        {before}
        <mark className="bg-amber-100 text-amber-900 font-bold px-0.5 rounded">
          {match}
        </mark>
        {after}
      </span>
    );
  };

  const handleRoleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (roleInput.trim() && onTargetJobTitleChange) {
      onTargetJobTitleChange(roleInput.trim());
    }
    setIsEditingRole(false);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Input container */}
      <div className="relative flex items-center">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-stone-400">
          {value ? (
            <Search className="w-3.5 h-3.5 text-blue-500" />
          ) : (
            <Tag className="w-3.5 h-3.5" />
          )}
        </div>

        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={
            placeholder ||
            `Search industry keywords for ${jobTitle || 'your role'} (or type custom)...`
          }
          className="w-full pl-9 pr-14 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50/60 focus:bg-white focus:outline-none focus:border-blue-500 font-medium transition-all shadow-2xs"
          autoComplete="off"
          spellCheck="false"
        />

        {/* Clear or helper indicator */}
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {value ? (
            <button
              type="button"
              onClick={() => {
                onChange('');
                inputRef.current?.focus();
              }}
              className="p-1 text-stone-400 hover:text-stone-700 rounded-md hover:bg-stone-100 cursor-pointer"
              title="Clear input"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span
              className="text-[10px] font-bold text-stone-400 px-1.5 py-0.5 bg-stone-100 border border-stone-200 rounded text-center pointer-events-none"
              title="Auto-completes industry keywords based on your job title"
            >
              Role ATS
            </span>
          )}
        </div>
      </div>

      {/* Autocomplete Dropdown Popover */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-stone-200 rounded-2xl shadow-xl z-50 overflow-hidden animate-fadeIn text-stone-800">
          {/* Header with Role Grounding & Switcher */}
          <div className="p-2.5 bg-gradient-to-r from-stone-50 via-blue-50/30 to-indigo-50/20 border-b border-stone-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              {isEditingRole ? (
                <form onSubmit={handleRoleSave} className="flex items-center gap-1 flex-1">
                  <input
                    type="text"
                    value={roleInput}
                    onChange={(e) => setRoleInput(e.target.value)}
                    placeholder="Enter target job title..."
                    className="flex-1 px-2 py-0.5 text-xs rounded border border-blue-300 bg-white font-semibold focus:outline-none"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="px-2 py-0.5 bg-blue-600 text-white rounded text-[10px] font-bold cursor-pointer"
                  >
                    Set
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingRole(false)}
                    className="p-0.5 text-stone-400 hover:text-stone-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-1.5 truncate">
                  <span className="text-[11px] font-bold text-stone-800 truncate">
                    Keywords for: <strong className="text-blue-700">{jobTitle || 'Software Engineer'}</strong>
                  </span>
                  {isFetchingKeywords && (
                    <Loader2 className="w-3 h-3 text-blue-500 animate-spin shrink-0" />
                  )}
                  {onTargetJobTitleChange && (
                    <button
                      type="button"
                      onClick={() => setIsEditingRole(true)}
                      className="text-[10px] font-bold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer ml-1 shrink-0"
                    >
                      Change
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="text-[10px] text-stone-400 font-medium shrink-0">
              {suggestions.length} {suggestions.length === 1 ? 'match' : 'matches'}
            </div>
          </div>

          {/* Category Filter Pills inside dropdown */}
          <div className="px-2.5 py-1.5 border-b border-stone-100 flex items-center gap-1 overflow-x-auto text-[10px] bg-stone-50/50">
            <span className="text-stone-400 font-bold uppercase tracking-wider text-[9px] mr-1">Filter:</span>
            {['all', 'Technical', 'Tools', 'Soft Skills', 'Languages'].map((cat) => {
              const isSelected = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2 py-0.5 rounded-lg font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-stone-900 text-white shadow-2xs'
                      : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
                  }`}
                >
                  {cat === 'all' ? 'All Groups' : cat}
                </button>
              );
            })}
          </div>

          {/* Suggestions List */}
          <div ref={listRef} className="max-h-60 overflow-y-auto divide-y divide-stone-50 p-1">
            {suggestions.length === 0 ? (
              <div className="p-4 text-center text-xs text-stone-500">
                <p className="font-semibold text-stone-700 mb-1">No exact industry match found</p>
                <p className="text-[11px] text-stone-400">
                  Press <strong className="text-stone-700">Enter</strong> to add &ldquo;{value}&rdquo; as a custom skill.
                </p>
              </div>
            ) : (
              suggestions.map((item, idx) => {
                const isHighlighted = idx === highlightedIndex;
                const theme = getCategoryTheme(item.category);

                return (
                  <div
                    key={`${item.name}-${idx}`}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => {
                      if (!item.isAlreadyAdded) {
                        handleSelectSkill(item.name, item.category);
                      }
                    }}
                    className={`px-3 py-2 rounded-xl flex items-center justify-between gap-2.5 transition-colors cursor-pointer select-none ${
                      isHighlighted
                        ? 'bg-blue-50/80 text-blue-950'
                        : 'hover:bg-stone-50/90 text-stone-800'
                    }`}
                  >
                    {/* Left: Category Icon, Name, and Badges */}
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <div className="w-5 h-5 rounded-md bg-white border border-stone-200/80 flex items-center justify-center shadow-2xs shrink-0">
                        {renderCategoryIcon(item.category)}
                      </div>

                      <div className="truncate flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold truncate">
                            {renderHighlightedText(item.name, item.highlightIndices)}
                          </span>

                          {/* Relevance / ATS Badge */}
                          {item.badgeLabel && (
                            <span
                              className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-full border ${
                                item.relevance === 'top'
                                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                                  : item.relevance === 'trending'
                                  ? 'bg-indigo-100 text-indigo-900 border-indigo-200'
                                  : 'bg-stone-100 text-stone-600 border-stone-200'
                              }`}
                            >
                              {item.badgeLabel}
                            </span>
                          )}
                        </div>

                        {/* Category Label */}
                        <span className="text-[10px] text-stone-400 block truncate font-medium">
                          {theme.label} {item.description ? `• ${item.description}` : ''}
                        </span>
                      </div>
                    </div>

                    {/* Right: Added state or Add action */}
                    <div className="shrink-0 flex items-center">
                      {item.isAlreadyAdded ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span>Added</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectSkill(item.name, item.category);
                          }}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all shadow-2xs cursor-pointer ${
                            isHighlighted
                              ? 'bg-blue-600 text-white hover:bg-blue-700'
                              : 'bg-white hover:bg-blue-600 hover:text-white text-stone-700 border border-stone-200'
                          }`}
                        >
                          <Plus className="w-3 h-3" />
                          <span>Add</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer: Custom text prompt & keyboard tip */}
          <div className="p-2 bg-stone-50 border-t border-stone-100 flex items-center justify-between text-[10px] text-stone-500 font-medium">
            {value.trim() ? (
              <button
                type="button"
                onClick={() => handleSelectSkill(value.trim(), selectedCategory)}
                className="flex items-center gap-1 text-blue-700 hover:underline font-bold cursor-pointer"
              >
                <Plus className="w-3 h-3 text-blue-600" />
                <span>Add &ldquo;{value}&rdquo; as custom {selectedCategory} skill</span>
                <span className="text-[9px] px-1 py-0.2 bg-stone-200 text-stone-700 rounded font-mono">↵ Enter</span>
              </button>
            ) : (
              <span className="text-stone-400">
                Recommended keywords tailored to <strong>{jobTitle || 'Software Engineer'}</strong>
              </span>
            )}

            <div className="hidden sm:flex items-center gap-2 text-stone-400 text-[9px] font-mono">
              <span>↑↓ navigate</span>
              <span>•</span>
              <span>↵ select</span>
              <span>•</span>
              <span>esc close</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
