import React, { useState, useMemo } from 'react';
import { 
  Sparkles, 
  Plus, 
  Check, 
  X, 
  Search, 
  Wand2, 
  Layers, 
  LayoutGrid, 
  RefreshCw, 
  Code2, 
  Wrench, 
  HeartHandshake, 
  Briefcase, 
  Globe, 
  Filter
} from 'lucide-react';
import { ResumeData, SkillItem } from '../types';
import { 
  getFallbackSkillsForRole, 
  KeywordSuggestionItem 
} from '../utils/roleSkillsBenchmarks';
import { 
  normalizeCategory, 
  autoClassifySkillName, 
  getCategoryTheme 
} from '../utils/skillCategories';

interface RoleSkillsTagCloudProps {
  data: ResumeData;
  onChange: (updated: ResumeData) => void;
  accentColor?: string;
}

const COMMON_ROLES = [
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Engineer',
  'Data Scientist',
  'DevOps / SRE',
  'Product Manager',
  'UI/UX Designer',
  'Marketing Specialist',
  'Cybersecurity Analyst',
];

export const RoleSkillsTagCloud: React.FC<RoleSkillsTagCloudProps> = ({
  data,
  onChange,
  accentColor = '#2563eb',
}) => {
  // Current target job title (defaults to personal.title or Senior Software Engineer)
  const initialJobTitle = data.personal.title?.trim() || 'Software Engineer';
  const [jobTitle, setJobTitle] = useState(initialJobTitle);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(initialJobTitle);

  // Search filter query
  const [searchQuery, setSearchQuery] = useState('');

  // View mode: 'categorized' (sections per category) or 'unified' (single tag cloud)
  const [cloudLayout, setCloudLayout] = useState<'categorized' | 'unified'>('categorized');

  // Active category filter for unified mode
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all');

  // Feedback message
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Check if a skill exists in the user's resume
  const hasSkill = (name: string): boolean => {
    const target = name.toLowerCase().trim();
    return data.skills.some((s) => s.name.toLowerCase().trim() === target);
  };

  // Get the skill item if already added
  const getExistingSkill = (name: string): SkillItem | undefined => {
    const target = name.toLowerCase().trim();
    return data.skills.find((s) => s.name.toLowerCase().trim() === target);
  };

  // Add keyword to resume
  const handleAddKeyword = (keywordName: string, category: string, relevance: string = 'standard') => {
    if (hasSkill(keywordName)) return;

    const defaultLevel = relevance === 'top' ? 5 : relevance === 'essential' ? 4 : 3;
    const newSkill: SkillItem = {
      id: `sk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: keywordName,
      level: defaultLevel,
      category: normalizeCategory(category),
    };

    onChange({
      ...data,
      skills: [...data.skills, newSkill],
    });
  };

  // Remove keyword from resume
  const handleRemoveKeyword = (keywordName: string) => {
    const target = keywordName.toLowerCase().trim();
    const updated = data.skills.filter((s) => s.name.toLowerCase().trim() !== target);
    onChange({
      ...data,
      skills: updated,
    });
  };

  // Toggle keyword (Add if not present, Remove if present)
  const handleToggleKeyword = (keywordName: string, category: string, relevance: string = 'standard') => {
    if (hasSkill(keywordName)) {
      handleRemoveKeyword(keywordName);
    } else {
      handleAddKeyword(keywordName, category, relevance);
    }
  };

  // Derive benchmarks and categorized keywords for current job title
  const benchmark = useMemo(() => {
    return getFallbackSkillsForRole(jobTitle);
  }, [jobTitle]);

  // Structured categorized tag cloud groups
  const categorizedClouds = useMemo(() => {
    const groups: {
      categoryKey: string;
      label: string;
      icon: React.ReactNode;
      theme: { bg: string; text: string; border: string; activeBg: string };
      keywords: {
        name: string;
        relevance: 'top' | 'essential' | 'trending' | 'standard';
        badge?: string;
      }[];
    }[] = [
      {
        categoryKey: 'Technical',
        label: 'Technical & Hard Skills',
        icon: <Code2 className="w-4 h-4 text-blue-600" />,
        theme: {
          bg: 'bg-blue-50/70',
          text: 'text-blue-900',
          border: 'border-blue-200',
          activeBg: 'bg-blue-600',
        },
        keywords: benchmark.hardSkills.map((name, i) => ({
          name,
          relevance: (i < 3 ? 'top' : i < 6 ? 'essential' : 'standard') as 'top' | 'essential' | 'standard',
          badge: i < 3 ? '🔥 Top ATS' : undefined,
        })),
      },
      {
        categoryKey: 'Tools',
        label: 'Tools & Platforms',
        icon: <Wrench className="w-4 h-4 text-amber-600" />,
        theme: {
          bg: 'bg-amber-50/70',
          text: 'text-amber-900',
          border: 'border-amber-200',
          activeBg: 'bg-amber-600',
        },
        keywords: benchmark.tools.map((name, i) => ({
          name,
          relevance: (i < 2 ? 'top' : 'essential') as 'top' | 'essential',
          badge: i < 2 ? 'Core Tool' : undefined,
        })),
      },
      {
        categoryKey: 'Soft Skills',
        label: 'Soft Skills & Leadership',
        icon: <HeartHandshake className="w-4 h-4 text-emerald-600" />,
        theme: {
          bg: 'bg-emerald-50/70',
          text: 'text-emerald-900',
          border: 'border-emerald-200',
          activeBg: 'bg-emerald-600',
        },
        keywords: benchmark.softSkills.map((name, i) => ({
          name,
          relevance: (i < 2 ? 'essential' : 'standard') as 'essential' | 'standard',
          badge: i < 2 ? 'Recruiter Priority' : undefined,
        })),
      },
      {
        categoryKey: 'Methodologies',
        label: 'Industry Keywords & Methodologies',
        icon: <Briefcase className="w-4 h-4 text-indigo-600" />,
        theme: {
          bg: 'bg-indigo-50/70',
          text: 'text-indigo-900',
          border: 'border-indigo-200',
          activeBg: 'bg-indigo-600',
        },
        keywords: benchmark.industryKeywords.map((name) => ({
          name,
          relevance: 'trending' as const,
          badge: 'Industry Benchmark',
        })),
      },
    ];

    if (benchmark.languages && benchmark.languages.length > 0) {
      groups.push({
        categoryKey: 'Languages',
        label: 'Languages & Communication',
        icon: <Globe className="w-4 h-4 text-purple-600" />,
        theme: {
          bg: 'bg-purple-50/70',
          text: 'text-purple-900',
          border: 'border-purple-200',
          activeBg: 'bg-purple-600',
        },
        keywords: benchmark.languages.map((name) => ({
          name,
          relevance: 'standard' as const,
          badge: 'Language',
        })),
      });
    }

    return groups;
  }, [benchmark]);

  // Flat list of all keywords for unified search and unified cloud
  const allKeywords = useMemo(() => {
    const list: {
      name: string;
      category: string;
      relevance: 'top' | 'essential' | 'trending' | 'standard';
      badge?: string;
    }[] = [];

    categorizedClouds.forEach((group) => {
      group.keywords.forEach((kw) => {
        list.push({
          name: kw.name,
          category: group.categoryKey,
          relevance: kw.relevance,
          badge: kw.badge,
        });
      });
    });

    return list;
  }, [categorizedClouds]);

  // Filtered keywords based on search query
  const filteredAllKeywords = useMemo(() => {
    let result = allKeywords;
    if (activeCategoryFilter !== 'all') {
      result = result.filter((k) => k.category === activeCategoryFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((k) => k.name.toLowerCase().includes(q));
    }
    return result;
  }, [allKeywords, activeCategoryFilter, searchQuery]);

  // Statistics
  const totalKeywordsCount = allKeywords.length;
  const addedKeywordsCount = allKeywords.filter((k) => hasSkill(k.name)).length;
  const matchPercentage = totalKeywordsCount > 0 ? Math.round((addedKeywordsCount / totalKeywordsCount) * 100) : 0;

  // 1-Click: Add all missing top keywords
  const handleAddAllTopKeywords = () => {
    const missingTop = allKeywords.filter((k) => (k.relevance === 'top' || k.relevance === 'essential') && !hasSkill(k.name));
    if (missingTop.length === 0) {
      setFeedbackMessage('All top keywords for this role are already in your resume!');
      setTimeout(() => setFeedbackMessage(null), 3000);
      return;
    }

    const newSkills: SkillItem[] = missingTop.map((k) => ({
      id: `sk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: k.name,
      level: k.relevance === 'top' ? 5 : 4,
      category: normalizeCategory(k.category),
    }));

    onChange({
      ...data,
      skills: [...data.skills, ...newSkills],
    });

    setFeedbackMessage(`Added ${newSkills.length} top keywords for ${jobTitle}!`);
    setTimeout(() => setFeedbackMessage(null), 3500);
  };

  // 1-Click: Auto-categorize all skills currently on the resume
  const handleAutoCategorizeResumeSkills = () => {
    if (data.skills.length === 0) return;

    let modifiedCount = 0;
    const updatedSkills = data.skills.map((skill) => {
      // Find matching benchmark keyword if any
      const matchingKeyword = allKeywords.find(
        (k) => k.name.toLowerCase().trim() === skill.name.toLowerCase().trim()
      );

      let targetCategory: string;
      if (matchingKeyword) {
        targetCategory = matchingKeyword.category;
      } else {
        targetCategory = autoClassifySkillName(skill.name);
      }

      if (normalizeCategory(skill.category) !== normalizeCategory(targetCategory)) {
        modifiedCount++;
        return {
          ...skill,
          category: normalizeCategory(targetCategory),
        };
      }
      return skill;
    });

    onChange({
      ...data,
      skills: updatedSkills,
    });

    setFeedbackMessage(
      modifiedCount > 0
        ? `Auto-categorized ${modifiedCount} skills according to "${jobTitle}" benchmarks!`
        : `All skills on your resume are already cleanly categorized for ${jobTitle}!`
    );
    setTimeout(() => setFeedbackMessage(null), 4000);
  };

  // Switch role preset
  const handleSelectRolePreset = (role: string) => {
    setJobTitle(role);
    setTitleInput(role);
    setIsEditingTitle(false);
  };

  const handleSaveCustomTitle = (e: React.FormEvent) => {
    e.preventDefault();
    if (titleInput.trim()) {
      setJobTitle(titleInput.trim());
      setIsEditingTitle(false);
    }
  };

  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-xs space-y-4">
      {/* Title & Role Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
        <div className="flex items-center gap-2.5">
          <div 
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-2xs shrink-0"
            style={{ backgroundColor: accentColor }}
          >
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-stone-900">
                Job Title Skills Tag Cloud
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                {matchPercentage}% Role Match
              </span>
            </div>
            <p className="text-[11px] text-stone-500 mt-0.5">
              Auto-categorized keywords based on industry recruitment benchmarks
            </p>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-1.5 self-start sm:self-center flex-wrap">
          <button
            type="button"
            onClick={handleAddAllTopKeywords}
            className="px-2.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80 text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
            title={`Add all missing top-tier keywords for ${jobTitle}`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Top Keywords</span>
          </button>

          <button
            type="button"
            onClick={handleAutoCategorizeResumeSkills}
            className="px-2.5 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200/80 text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
            title="Automatically sort all current resume skills into appropriate categories"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Auto-Group Skills</span>
          </button>
        </div>
      </div>

      {/* Target Job Title Switcher Bar */}
      <div className="bg-stone-50/80 border border-stone-200/70 rounded-xl p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-stone-700">
            <Briefcase className="w-3.5 h-3.5 text-blue-600" />
            <span>Target Role:</span>
            {!isEditingTitle ? (
              <span className="text-blue-700 font-extrabold px-2 py-0.5 bg-blue-100/60 rounded-lg">
                {jobTitle}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setIsEditingTitle(!isEditingTitle)}
            className="text-[11px] font-bold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
          >
            {isEditingTitle ? 'Cancel' : 'Change Role'}
          </button>
        </div>

        {/* Custom Job Title Input */}
        {isEditingTitle && (
          <form onSubmit={handleSaveCustomTitle} className="flex gap-2">
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder="e.g. Senior Machine Learning Engineer, VP of Sales..."
              className="flex-1 p-2 text-xs rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-blue-500 font-semibold"
              autoFocus
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 cursor-pointer shadow-2xs"
            >
              Update Cloud
            </button>
          </form>
        )}

        {/* Quick Role Preset Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
          <span className="text-[10px] uppercase font-bold text-stone-400 shrink-0">Presets:</span>
          {COMMON_ROLES.map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => handleSelectRolePreset(role)}
              className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                jobTitle.toLowerCase() === role.toLowerCase()
                  ? 'bg-blue-600 text-white border-blue-600 shadow-2xs font-bold'
                  : 'bg-white hover:bg-stone-100 text-stone-600 border-stone-200'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackMessage && (
        <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold flex items-center gap-2 animate-fadeIn">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* Filter and View Layout Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        {/* Search bar */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search keywords in cloud..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-stone-200 bg-stone-50/50 focus:bg-white focus:outline-none focus:border-blue-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* View Switcher: Categorized vs Unified Word Cloud */}
        <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl self-start sm:self-auto text-xs font-bold">
          <button
            type="button"
            onClick={() => setCloudLayout('categorized')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
              cloudLayout === 'categorized'
                ? 'bg-white text-stone-900 shadow-2xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 text-blue-600" />
            <span>Categorized Clouds</span>
          </button>
          <button
            type="button"
            onClick={() => setCloudLayout('unified')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
              cloudLayout === 'unified'
                ? 'bg-white text-stone-900 shadow-2xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-indigo-600" />
            <span>Unified Cloud</span>
          </button>
        </div>
      </div>

      {/* ==================== LAYOUT 1: CATEGORIZED TAG CLOUDS ==================== */}
      {cloudLayout === 'categorized' && (
        <div className="space-y-3.5">
          {categorizedClouds.map((group) => {
            const filteredKeywords = group.keywords.filter((kw) =>
              searchQuery.trim()
                ? kw.name.toLowerCase().includes(searchQuery.toLowerCase().trim())
                : true
            );

            if (filteredKeywords.length === 0) return null;

            const groupAddedCount = group.keywords.filter((k) => hasSkill(k.name)).length;
            const groupTotal = group.keywords.length;

            return (
              <div 
                key={group.categoryKey}
                className="border border-stone-200/90 rounded-2xl overflow-hidden bg-white shadow-2xs"
              >
                {/* Category Group Header */}
                <div className="flex items-center justify-between px-3.5 py-2.5 bg-stone-50/70 border-b border-stone-100">
                  <div className="flex items-center gap-2">
                    {group.icon}
                    <span className="font-bold text-xs text-stone-800">
                      {group.label}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-stone-100 text-stone-600">
                      {groupAddedCount} / {groupTotal} Added
                    </span>
                  </div>

                  {/* Add All for this Category */}
                  {groupAddedCount < groupTotal && (
                    <button
                      type="button"
                      onClick={() => {
                        const missing = group.keywords.filter((k) => !hasSkill(k.name));
                        const newSkills: SkillItem[] = missing.map((k) => ({
                          id: `sk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                          name: k.name,
                          level: 4,
                          category: normalizeCategory(group.categoryKey),
                        }));
                        onChange({
                          ...data,
                          skills: [...data.skills, ...newSkills],
                        });
                      }}
                      className="text-[10px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add All ({groupTotal - groupAddedCount})</span>
                    </button>
                  )}
                </div>

                {/* Sub-Tag Cloud of Keywords */}
                <div className="p-3 flex flex-wrap gap-2">
                  {filteredKeywords.map((kw) => {
                    const isAdded = hasSkill(kw.name);
                    const isTop = kw.relevance === 'top';
                    const isEssential = kw.relevance === 'essential';

                    return (
                      <button
                        key={kw.name}
                        type="button"
                        onClick={() => handleToggleKeyword(kw.name, group.categoryKey, kw.relevance)}
                        className={`group relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs transition-all cursor-pointer select-none ${
                          isAdded
                            ? 'bg-blue-50 text-blue-900 border border-blue-300 font-bold shadow-2xs hover:bg-red-50 hover:text-red-700 hover:border-red-300'
                            : isTop
                            ? 'bg-amber-50/60 hover:bg-amber-100 text-stone-800 hover:text-stone-950 border border-amber-300/80 font-bold shadow-2xs'
                            : isEssential
                            ? 'bg-stone-50 hover:bg-stone-100 text-stone-700 hover:text-stone-900 border border-stone-200/90 font-medium'
                            : 'bg-stone-50/50 hover:bg-stone-100 text-stone-600 hover:text-stone-900 border border-stone-200/60 font-normal'
                        }`}
                        title={isAdded ? `Click to remove "${kw.name}" from resume` : `Click to add "${kw.name}" to resume`}
                      >
                        {/* State indicator icon */}
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-blue-600 group-hover:hidden" />
                            <X className="w-3.5 h-3.5 text-red-600 hidden group-hover:block" />
                          </>
                        ) : (
                          <Plus className="w-3.5 h-3.5 text-stone-400 group-hover:text-blue-600" />
                        )}

                        {/* Keyword Name */}
                        <span className={isTop ? 'font-extrabold' : ''}>
                          {kw.name}
                        </span>

                        {/* Top ATS pill */}
                        {kw.badge && !isAdded && (
                          <span className={`text-[9px] font-extrabold px-1 py-0.2 rounded uppercase tracking-wider ${
                            isTop
                              ? 'bg-amber-200/70 text-amber-900'
                              : 'bg-stone-200/70 text-stone-700'
                          }`}>
                            {kw.badge}
                          </span>
                        )}

                        {/* Added status pill */}
                        {isAdded && (
                          <span className="text-[9px] font-bold text-blue-700 group-hover:text-red-700 group-hover:hidden">
                            Added
                          </span>
                        )}
                        {isAdded && (
                          <span className="text-[9px] font-bold text-red-600 hidden group-hover:inline">
                            Remove
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ==================== LAYOUT 2: UNIFIED WEIGHTED TAG CLOUD ==================== */}
      {cloudLayout === 'unified' && (
        <div className="space-y-3">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setActiveCategoryFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                activeCategoryFilter === 'all'
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              All Categories ({allKeywords.length})
            </button>
            {categorizedClouds.map((group) => {
              const isSelected = activeCategoryFilter === group.categoryKey;
              return (
                <button
                  key={group.categoryKey}
                  type="button"
                  onClick={() => setActiveCategoryFilter(group.categoryKey)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {group.label.split('&')[0].trim()} ({group.keywords.length})
                </button>
              );
            })}
          </div>

          {/* Unified Fluid Cloud */}
          <div className="border border-stone-200 rounded-2xl p-4 bg-stone-50/30 flex flex-wrap items-center gap-2.5 justify-center sm:justify-start min-h-[180px]">
            {filteredAllKeywords.length === 0 ? (
              <div className="w-full text-center py-6 text-stone-400 text-xs italic">
                No keywords matching &quot;{searchQuery}&quot; found in cloud.
              </div>
            ) : (
              filteredAllKeywords.map((kw) => {
                const isAdded = hasSkill(kw.name);
                const isTop = kw.relevance === 'top';
                const isEssential = kw.relevance === 'essential';

                // Size weighting for true tag cloud feel
                const sizeClass = isTop
                  ? 'text-sm font-extrabold px-3.5 py-2'
                  : isEssential
                  ? 'text-xs font-bold px-3 py-1.5'
                  : 'text-xs font-medium px-2.5 py-1';

                return (
                  <button
                    key={kw.name}
                    type="button"
                    onClick={() => handleToggleKeyword(kw.name, kw.category, kw.relevance)}
                    className={`group inline-flex items-center gap-1.5 rounded-xl transition-all cursor-pointer select-none border ${sizeClass} ${
                      isAdded
                        ? 'bg-emerald-50 text-emerald-950 border-emerald-300 shadow-2xs hover:bg-red-50 hover:text-red-700 hover:border-red-300'
                        : isTop
                        ? 'bg-white hover:bg-blue-50 text-stone-900 hover:text-blue-900 border-blue-300/80 shadow-xs ring-2 ring-blue-500/10'
                        : isEssential
                        ? 'bg-white hover:bg-stone-100 text-stone-800 border-stone-200 shadow-2xs'
                        : 'bg-white hover:bg-stone-100 text-stone-600 border-stone-200/80'
                    }`}
                    title={isAdded ? `Click to remove "${kw.name}"` : `Click to add "${kw.name}" to resume`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 group-hover:hidden" />
                        <X className="w-3.5 h-3.5 text-red-600 hidden group-hover:block" />
                      </>
                    ) : (
                      <Plus className="w-3 h-3 text-stone-400 group-hover:text-blue-600" />
                    )}

                    <span>{kw.name}</span>

                    {/* Subtle Category indicator */}
                    <span className="text-[9px] uppercase font-bold text-stone-400 group-hover:text-stone-600">
                      {kw.category === 'Technical' ? 'Tech' : kw.category === 'Soft Skills' ? 'Soft' : kw.category}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Cloud Summary Footer */}
      <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>{addedKeywordsCount} of {totalKeywordsCount} role keywords added to resume</span>
        </span>
        <span className="font-semibold text-stone-600">
          Click any keyword to add or remove
        </span>
      </div>
    </div>
  );
};
