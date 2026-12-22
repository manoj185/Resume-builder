import React, { useState, useEffect, useMemo } from 'react';
import { 
  Tag, 
  Plus, 
  X, 
  Sparkles, 
  Loader2, 
  Check, 
  Wrench, 
  ExternalLink, 
  Trash2, 
  Globe, 
  HelpCircle, 
  FolderPlus, 
  Edit2, 
  Code2, 
  Layers, 
  Wand2, 
  LayoutGrid, 
  ListFilter,
  Flame,
  Search
} from 'lucide-react';
import { ResumeData, SkillItem } from '../types';
import { SkillTagItem } from './SkillTagItem';
import { CategoryGroupCard } from './CategoryGroupCard';
import { SkillsHeatmap } from './SkillsHeatmap';
import { SkillsHeatmapControl } from './SkillsHeatmapControl';
import { SkillAutocompleteInput } from './SkillAutocompleteInput';
import { RoleSkillsTagCloud } from './RoleSkillsTagCloud';
import { getAutocompleteSuggestions } from '../utils/skillsAutocompleteService';
import { 
  STANDARD_CATEGORY_KEYS, 
  getCategoryTheme, 
  groupSkills, 
  normalizeCategory, 
  autoClassifySkillName 
} from '../utils/skillCategories';

interface SkillsEditorSectionProps {
  data: ResumeData;
  onChange: (updated: ResumeData) => void;
  accentColor?: string;
}

interface SuggestedSkillsData {
  role: string;
  roleOverview?: string;
  hardSkills: string[];
  tools: string[];
  softSkills: string[];
  languages?: string[];
  industryKeywords?: string[];
  sources?: { title: string; url: string }[];
  grounded?: boolean;
  note?: string;
}

export const SkillsEditorSection: React.FC<SkillsEditorSectionProps> = ({
  data,
  onChange,
  accentColor = '#2563eb',
}) => {
  // New skill input state
  const [skillInput, setSkillInput] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<number>(4);
  const [selectedCategory, setSelectedCategory] = useState<string>('Technical');
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [showCustomCategory, setShowCustomCategory] = useState(false);

  // View Mode: 'roleCloud' (Job Title Auto-Categorized Tag Cloud), 'grouped' (Grouped by Category cards), 'cloud' (Unified Tag Cloud), or 'heatmap' (D3 Heatmap)
  const [viewMode, setViewMode] = useState<'roleCloud' | 'grouped' | 'cloud' | 'heatmap'>('roleCloud');

  // Tag filter in cloud view
  const [activeFilter, setActiveFilter] = useState<string>('all');

  // Editing state for a specific tag
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editLevel, setEditLevel] = useState(4);
  const [editCategory, setEditCategory] = useState('Technical');

  // Feedback banner state for Auto-Categorization
  const [autoCatMessage, setAutoCatMessage] = useState<string | null>(null);

  // AI Skill Suggestion states
  const [targetJobTitle, setTargetJobTitle] = useState(data.personal.title || 'Senior Software Engineer');
  const [isCustomizingRole, setIsCustomizingRole] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [suggestedData, setSuggestedData] = useState<SuggestedSkillsData | null>(null);
  const [recentlyAddedNames, setRecentlyAddedNames] = useState<Set<string>>(new Set());

  // Quick helper to check if a skill is already added
  const hasSkill = (name: string) => {
    return data.skills.some((s) => s.name.toLowerCase().trim() === name.toLowerCase().trim());
  };

  // Sync target job title with personal.title if not explicitly customized
  useEffect(() => {
    if (!isCustomizingRole && data.personal.title) {
      setTargetJobTitle(data.personal.title);
    }
  }, [data.personal.title, isCustomizingRole]);

  // Quick industry keywords recommendations for the current role
  const quickRoleRecommendations = useMemo(() => {
    const roleToUse = targetJobTitle || data.personal.title || 'Software Engineer';
    return getAutocompleteSuggestions({
      query: '',
      jobTitle: roleToUse,
      currentSkills: data.skills.map((s) => s.name),
      categoryFilter: selectedCategory !== 'Other' ? selectedCategory : 'all',
      limit: 6,
    });
  }, [targetJobTitle, data.personal.title, data.skills, selectedCategory]);

  // Add a single or multiple skills (supports comma or newline separation)
  const handleAddSkills = (
    rawInput: string,
    level = selectedLevel,
    category = selectedCategory
  ) => {
    if (!rawInput.trim()) return;

    const tokens = rawInput
      .split(/[,|\n]+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const newSkills: SkillItem[] = [];
    tokens.forEach((token) => {
      if (!hasSkill(token)) {
        newSkills.push({
          id: `sk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: token,
          level,
          category: normalizeCategory(category),
        });
      }
    });

    if (newSkills.length > 0) {
      onChange({
        ...data,
        skills: [...data.skills, ...newSkills],
      });
    }

    setSkillInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkills(skillInput);
    } else if (e.key === ',' && skillInput.trim()) {
      e.preventDefault();
      handleAddSkills(skillInput);
    }
  };

  // Remove skill
  const handleRemoveSkill = (skillId: string) => {
    const updated = data.skills.filter((s) => s.id !== skillId);
    onChange({ ...data, skills: updated });
    if (editingSkillId === skillId) {
      setEditingSkillId(null);
    }
  };

  // Quick proficiency change
  const handleSetSkillLevel = (skillId: string, newLevel: number) => {
    const updated = data.skills.map((s) => (s.id === skillId ? { ...s, level: newLevel } : s));
    onChange({ ...data, skills: updated });
  };

  // Change skill category
  const handleChangeSkillCategory = (skillId: string, newCategory: string) => {
    const updated = data.skills.map((s) =>
      s.id === skillId ? { ...s, category: normalizeCategory(newCategory) } : s
    );
    onChange({ ...data, skills: updated });
  };

  // Start editing a tag
  const startEditingTag = (skill: SkillItem) => {
    setEditingSkillId(skill.id);
    setEditName(skill.name);
    setEditLevel(skill.level);
    setEditCategory(skill.category || 'Technical');
  };

  // Save tag edits
  const saveTagEdit = () => {
    if (!editingSkillId || !editName.trim()) return;
    const updated = data.skills.map((s) =>
      s.id === editingSkillId
        ? { ...s, name: editName.trim(), level: editLevel, category: normalizeCategory(editCategory) }
        : s
    );
    onChange({ ...data, skills: updated });
    setEditingSkillId(null);
  };

  // Intelligent Auto-Categorize feature
  const handleAutoCategorizeAll = () => {
    if (data.skills.length === 0) return;

    let modifiedCount = 0;
    const updated = data.skills.map((skill) => {
      const detected = autoClassifySkillName(skill.name);
      if (normalizeCategory(skill.category) !== detected) {
        modifiedCount++;
        return { ...skill, category: detected };
      }
      return skill;
    });

    onChange({ ...data, skills: updated });
    setAutoCatMessage(
      modifiedCount > 0
        ? `Successfully grouped ${modifiedCount} skill${modifiedCount === 1 ? '' : 's'} into Technical, Soft Skills, Languages & Tools!`
        : `All skills are already cleanly categorized!`
    );

    setTimeout(() => {
      setAutoCatMessage(null);
    }, 4000);
  };

  // AI Skill Suggestion Call
  const handleFetchAiSuggestions = async (roleToUse?: string) => {
    const roleQuery = (roleToUse || targetJobTitle || data.personal.title || 'Software Engineer').trim();
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/suggest-skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle: roleQuery,
          currentSkills: data.skills.map((s) => s.name),
        }),
      });

      const json = await res.json();
      setSuggestedData(json);
    } catch (err) {
      console.error('Failed to fetch AI skills:', err);
    } finally {
      setAiLoading(false);
    }
  };

  // Add suggested skill
  const addSuggestedSkill = (name: string, category: string) => {
    if (hasSkill(name)) return;
    const newSkill: SkillItem = {
      id: `sk-sug-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      level: 4,
      category: normalizeCategory(category),
    };
    onChange({
      ...data,
      skills: [...data.skills, newSkill],
    });

    setRecentlyAddedNames((prev) => new Set(prev).add(name));
    setTimeout(() => {
      setRecentlyAddedNames((prev) => {
        const next = new Set(prev);
        next.delete(name);
        return next;
      });
    }, 2500);
  };

  // Add all skills from a suggested list
  const addCategorySkills = (skillsList: string[], category: string) => {
    const toAdd: SkillItem[] = [];
    skillsList.forEach((name) => {
      if (!hasSkill(name)) {
        toAdd.push({
          id: `sk-cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name,
          level: 4,
          category: normalizeCategory(category),
        });
      }
    });

    if (toAdd.length > 0) {
      onChange({
        ...data,
        skills: [...data.skills, ...toAdd],
      });
    }
  };

  // Grouped skills dictionary
  const groupedSkills = groupSkills(data.skills);

  // Dynamic category keys present in current skills + standard categories
  const allCategoryKeys = Array.from(
    new Set([...STANDARD_CATEGORY_KEYS, ...Object.keys(groupedSkills)])
  );

  // Filtered skills for cloud view
  const filteredSkills = data.skills.filter((s) => {
    if (activeFilter === 'all') return true;
    return normalizeCategory(s.category) === activeFilter;
  });

  return (
    <div className="space-y-4">
      {/* Header & Overview Banner */}
      <div className="bg-gradient-to-br from-stone-50 via-blue-50/20 to-indigo-50/30 border border-stone-200 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2.5">
            <div 
              className="w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-2xs shrink-0"
              style={{ backgroundColor: accentColor }}
            >
              <Tag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-stone-900 flex items-center gap-1.5">
                Skills & Competencies
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                  {data.skills.length} Total
                </span>
              </h3>
              <p className="text-[11px] text-stone-500">
                Organized into Technical, Soft Skills, Languages & Tools
              </p>
            </div>
          </div>

          {/* Quick Auto-Categorize Button */}
          {data.skills.length > 0 && (
            <button
              type="button"
              onClick={handleAutoCategorizeAll}
              title="Automatically categorize all skills using smart keyword heuristics"
              className="px-2.5 py-1.5 bg-white hover:bg-stone-100 text-stone-800 border border-stone-200 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer hover:border-blue-400 hover:text-blue-700"
            >
              <Wand2 className="w-3.5 h-3.5 text-blue-600" />
              <span className="hidden sm:inline">Auto-Group</span>
            </button>
          )}
        </div>

        {/* Auto-categorize notification feedback */}
        {autoCatMessage && (
          <div className="mb-2 p-2 bg-emerald-50 border border-emerald-200 rounded-xl text-[11px] text-emerald-800 font-semibold flex items-center gap-1.5 animate-fadeIn">
            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>{autoCatMessage}</span>
          </div>
        )}

        {/* Category distribution metric pills */}
        <div className="pt-2 border-t border-stone-200/60 flex items-center justify-between flex-wrap gap-2 text-[11px]">
          <div className="flex items-center gap-1.5 flex-wrap">
            {STANDARD_CATEGORY_KEYS.map((catKey) => {
              const theme = getCategoryTheme(catKey);
              const count = groupedSkills[catKey]?.length || 0;
              return (
                <span
                  key={catKey}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}
                >
                  <span>{theme.label}:</span>
                  <span className="font-mono">{count}</span>
                </span>
              );
            })}
          </div>

          <span className="text-stone-500 font-medium">
            ATS Target: <strong className="text-stone-800">8–15 skills</strong>
          </span>
        </div>
      </div>

      {/* Tag Insertion Field with Category Pill Selector */}
      <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block">
            Add Skill Tag
          </label>

          <span className="text-[10px] text-stone-400">
            Tip: comma separated for bulk add
          </span>
        </div>

        {/* Category Selector Pills */}
        <div className="space-y-1.5">
          <div className="text-[10px] font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1">
            <span>Target Group:</span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {STANDARD_CATEGORY_KEYS.map((catKey) => {
              const theme = getCategoryTheme(catKey);
              const isSelected = selectedCategory === catKey && !showCustomCategory;
              return (
                <button
                  key={catKey}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(catKey);
                    setShowCustomCategory(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    isSelected
                      ? `${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder} ring-2 ring-blue-400/30 shadow-2xs`
                      : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {catKey === 'Technical' && <Code2 className="w-3 h-3 text-blue-600" />}
                  {catKey === 'Soft Skills' && <Sparkles className="w-3 h-3 text-emerald-600" />}
                  {catKey === 'Languages' && <Globe className="w-3 h-3 text-amber-600" />}
                  {catKey === 'Tools' && <Wrench className="w-3 h-3 text-purple-600" />}
                  <span>{theme.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowCustomCategory(!showCustomCategory)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                showCustomCategory
                  ? 'bg-stone-900 text-white border-stone-900 ring-2 ring-stone-400/30'
                  : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
              }`}
            >
              <Plus className="w-3 h-3" />
              <span>Custom Group</span>
            </button>
          </div>

          {/* Custom Category Input if active */}
          {showCustomCategory && (
            <div className="flex items-center gap-1.5 pt-1">
              <input
                type="text"
                value={customCategoryInput}
                onChange={(e) => {
                  setCustomCategoryInput(e.target.value);
                  setSelectedCategory(e.target.value || 'Other');
                }}
                placeholder="Enter custom category name (e.g. Design, Certifications)..."
                className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:border-stone-500 font-medium"
              />
            </div>
          )}
        </div>

        {/* Input Field with Auto-Complete */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5">
            <div className="flex-1">
              <SkillAutocompleteInput
                value={skillInput}
                onChange={setSkillInput}
                onAddSkill={(name, cat) => handleAddSkills(name, selectedLevel, cat)}
                jobTitle={targetJobTitle || data.personal.title || 'Software Engineer'}
                currentSkills={data.skills.map((s) => s.name)}
                selectedCategory={selectedCategory}
                accentColor={accentColor}
                placeholder={
                  selectedCategory === 'Languages'
                    ? 'Search spoken languages (or type custom)...'
                    : selectedCategory === 'Soft Skills'
                    ? 'Search soft skills & leadership keywords (or type custom)...'
                    : selectedCategory === 'Tools'
                    ? 'Search tools, platforms & software (or type custom)...'
                    : `Search industry-standard skills for ${targetJobTitle || 'your role'}...`
                }
                onTargetJobTitleChange={(newTitle) => {
                  setTargetJobTitle(newTitle);
                  setIsCustomizingRole(true);
                }}
                onCategoryChange={setSelectedCategory}
              />
            </div>
            <button
              type="button"
              onClick={() => handleAddSkills(skillInput)}
              disabled={!skillInput.trim()}
              className="px-3.5 py-2 bg-stone-900 hover:bg-stone-800 disabled:opacity-30 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors shadow-2xs shrink-0 h-[38px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>

          {/* Quick Clickable Role Recommendations Bar */}
          {quickRoleRecommendations.length > 0 && (
            <div className="pt-2 border-t border-stone-100 space-y-1.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span>Top Keywords for {targetJobTitle || 'Your Role'}:</span>
                </span>
                <span className="text-stone-400">Click to add</span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {quickRoleRecommendations.map((rec) => (
                  <button
                    key={rec.name}
                    type="button"
                    onClick={() => handleAddSkills(rec.name, selectedLevel, rec.category)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold bg-stone-50 hover:bg-blue-50 text-stone-700 hover:text-blue-700 border border-stone-200 hover:border-blue-300 shadow-2xs transition-all cursor-pointer group"
                    title={`Add ${rec.name} to ${rec.category} (${rec.badgeLabel || 'Industry Standard'})`}
                  >
                    <Plus className="w-3 h-3 text-stone-400 group-hover:text-blue-600 transition-colors" />
                    <span>{rec.name}</span>
                    {rec.relevance === 'top' && (
                      <span className="text-[9px] font-extrabold text-amber-700 bg-amber-100/80 px-1 py-0.2 rounded border border-amber-200">
                        Top
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Proficiency level picker */}
        <div className="flex items-center justify-between text-[11px] text-stone-500 pt-0.5">
          <span className="font-semibold text-stone-600">Default Proficiency:</span>
          <div className="flex items-center gap-0.5 bg-stone-100 p-0.5 rounded-lg border border-stone-200">
            {[1, 2, 3, 4, 5].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedLevel(lvl)}
                title={`Proficiency Level ${lvl} / 5`}
                className={`w-5 h-5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                  selectedLevel === lvl
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'text-stone-500 hover:text-stone-900'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* View Mode Switcher: Role Tag Cloud vs Grouped Cards vs Tag Cloud vs Heatmap */}
      <div className="flex items-center justify-between bg-stone-100/80 p-1 rounded-xl border border-stone-200">
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setViewMode('roleCloud')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              viewMode === 'roleCloud'
                ? 'bg-white text-blue-700 shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Role Tag Cloud</span>
            <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-blue-100 text-blue-800">
              Auto
            </span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('grouped')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              viewMode === 'grouped'
                ? 'bg-white text-stone-900 shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 text-stone-600" />
            <span>Grouped Cards</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('cloud')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              viewMode === 'cloud'
                ? 'bg-white text-stone-900 shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <ListFilter className="w-3.5 h-3.5 text-indigo-600" />
            <span>All Skills Cloud</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('heatmap')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              viewMode === 'heatmap'
                ? 'bg-white text-stone-900 shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span>Heatmap</span>
            <span className="text-[9px] font-extrabold uppercase px-1 py-0.2 rounded bg-amber-100 text-amber-800">
              D3
            </span>
          </button>
        </div>

        {data.skills.length > 0 && (
          <button
            type="button"
            onClick={() => onChange({ ...data, skills: [] })}
            className="text-[10px] text-stone-400 hover:text-red-600 font-semibold px-2 cursor-pointer transition-colors shrink-0"
          >
            Clear All
          </button>
        )}
      </div>

      {/* VIEW MODE 0: JOB TITLE AUTO-CATEGORIZED TAG CLOUD */}
      {viewMode === 'roleCloud' && (
        <RoleSkillsTagCloud
          data={data}
          onChange={onChange}
          accentColor={accentColor}
        />
      )}

      {/* VIEW MODE 1: GROUPED BY CATEGORY */}
      {viewMode === 'grouped' && (
        <div className="space-y-3">
          {allCategoryKeys.map((catKey) => {
            const skillsInCat = groupedSkills[catKey] || [];
            return (
              <CategoryGroupCard
                key={catKey}
                categoryKey={catKey}
                skills={skillsInCat}
                editingSkillId={editingSkillId}
                onStartEdit={startEditingTag}
                onRemoveSkill={handleRemoveSkill}
                onSetSkillLevel={handleSetSkillLevel}
                onChangeSkillCategory={handleChangeSkillCategory}
                onAddSkill={(name, lvl, cat) => handleAddSkills(name, lvl, cat)}
                hasSkill={hasSkill}
                jobTitle={targetJobTitle || data.personal.title || 'Software Engineer'}
                allCurrentSkills={data.skills.map((s) => s.name)}
              />
            );
          })}
        </div>
      )}

      {/* VIEW MODE 2: UNIFIED FILTERABLE TAG CLOUD */}
      {viewMode === 'cloud' && (
        <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-2xs space-y-3">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              All ({data.skills.length})
            </button>

            {STANDARD_CATEGORY_KEYS.map((catKey) => {
              const theme = getCategoryTheme(catKey);
              const count = groupedSkills[catKey]?.length || 0;
              const isSelected = activeFilter === catKey;
              return (
                <button
                  key={catKey}
                  type="button"
                  onClick={() => setActiveFilter(catKey)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    isSelected
                      ? `${theme.badgeBg} ${theme.badgeText} border ${theme.badgeBorder}`
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {theme.label} ({count})
                </button>
              );
            })}
          </div>

          {/* Visual Tag Cloud */}
          {filteredSkills.length === 0 ? (
            <div className="p-6 text-center border-2 border-dashed border-stone-200 rounded-xl bg-stone-50/50">
              <Tag className="w-8 h-8 text-stone-300 mx-auto mb-1.5" />
              <p className="text-xs font-semibold text-stone-600">No skills in this filter yet</p>
              <p className="text-[11px] text-stone-400 mt-0.5">
                Switch to &quot;Grouped by Category&quot; or type above to add skills.
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 pt-1">
              {filteredSkills.map((skill) => (
                <SkillTagItem
                  key={skill.id}
                  skill={skill}
                  isEditing={editingSkillId === skill.id}
                  onStartEdit={startEditingTag}
                  onRemove={handleRemoveSkill}
                  onSetLevel={handleSetSkillLevel}
                  onChangeCategory={handleChangeSkillCategory}
                  showCategoryBadge={true}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW MODE 3: INTERACTIVE D3 SKILLS HEATMAP & SENIORITY DISTRIBUTION */}
      {viewMode === 'heatmap' && (
        <div className="space-y-4">
          <SkillsHeatmapControl
            config={data.design.skillsHeatmap}
            onChange={(cfg) =>
              onChange({
                ...data,
                design: {
                  ...data.design,
                  skillsHeatmap: cfg,
                },
              })
            }
            skills={data.skills}
            primaryColor={accentColor}
          />
        </div>
      )}

      {/* Tag Detail Editing Drawer if a tag is active */}
      {editingSkillId && (
        <div className="p-3.5 bg-stone-50 border border-blue-200 rounded-2xl space-y-2.5 animate-fadeIn">
          <div className="flex items-center justify-between text-xs font-bold text-stone-800">
            <span className="flex items-center gap-1.5">
              <Edit2 className="w-3.5 h-3.5 text-blue-600" />
              Edit Skill Tag Details
            </span>
            <button
              type="button"
              onClick={() => setEditingSkillId(null)}
              className="text-stone-400 hover:text-stone-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="text-[10px] font-bold text-stone-500 uppercase">Skill Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full mt-0.5 p-2 text-xs rounded-xl border border-stone-200 bg-white font-semibold"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-stone-500 uppercase">Category Group</label>
              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                className="w-full mt-0.5 p-2 text-xs rounded-xl border border-stone-200 bg-white font-semibold cursor-pointer"
              >
                <option value="Technical">Technical</option>
                <option value="Soft Skills">Soft Skills</option>
                <option value="Languages">Languages</option>
                <option value="Tools">Tools & Software</option>
                <option value="Other">Other / General</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1">
              <span className="text-[11px] font-semibold text-stone-600 mr-1">Level:</span>
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setEditLevel(lvl)}
                  className={`w-6 h-6 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${
                    editLevel === lvl
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-stone-200 text-stone-600 hover:bg-stone-300'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleRemoveSkill(editingSkillId)}
                className="px-2.5 py-1 text-red-600 hover:bg-red-50 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={saveTagEdit}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl cursor-pointer shadow-2xs transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Gemini AI Skills Suggester Section */}
      <div className="bg-gradient-to-br from-amber-500/10 via-purple-500/5 to-blue-500/10 border border-amber-200 rounded-2xl p-4 shadow-2xs space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-2xs shrink-0">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <div>
              <h4 className="font-bold text-xs text-stone-900 flex items-center gap-1.5">
                Gemini AI Skill Suggester
                <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-200">
                  Google Search Grounded
                </span>
              </h4>
              <p className="text-[11px] text-stone-600">
                Discovers real-time 2026 trending skills and ATS keywords for your job title
              </p>
            </div>
          </div>
        </div>

        {/* Target Role Selector */}
        <div className="p-2.5 bg-white/80 border border-amber-200/80 rounded-xl space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-stone-600">Target Job Title:</span>
            <button
              type="button"
              onClick={() => setIsCustomizingRole(!isCustomizingRole)}
              className="text-blue-600 hover:underline font-bold cursor-pointer"
            >
              {isCustomizingRole ? 'Use Default Title' : 'Customize Title'}
            </button>
          </div>

          {isCustomizingRole ? (
            <div className="flex gap-1">
              <input
                type="text"
                value={targetJobTitle}
                onChange={(e) => setTargetJobTitle(e.target.value)}
                placeholder="e.g. Senior Frontend Architect, Data Engineer..."
                className="flex-1 p-1.5 text-xs rounded-lg border border-stone-200 bg-white font-semibold focus:outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => handleFetchAiSuggestions(targetJobTitle)}
                disabled={aiLoading || !targetJobTitle.trim()}
                className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
              >
                {aiLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                <span>Fetch</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-stone-900 truncate">
                {data.personal.title || 'Senior Software Engineer'}
              </span>
              <button
                type="button"
                onClick={() => handleFetchAiSuggestions(data.personal.title || 'Senior Software Engineer')}
                disabled={aiLoading}
                className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors shrink-0"
              >
                {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Suggest Skills</span>
              </button>
            </div>
          )}
        </div>

        {/* AI Results Display */}
        {suggestedData && (
          <div className="space-y-3 pt-2">
            {suggestedData.roleOverview && (
              <div className="p-2.5 bg-white/90 border border-stone-200 rounded-xl text-[11px] text-stone-700 leading-relaxed">
                <span className="font-bold text-stone-900 block mb-0.5">2026 Role Demands:</span>
                {suggestedData.roleOverview}
              </div>
            )}

            {/* In-Demand Technical Skills */}
            {suggestedData.hardSkills && suggestedData.hardSkills.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-blue-800 uppercase tracking-wide flex items-center gap-1">
                    <Code2 className="w-3 h-3 text-blue-600" />
                    In-Demand Technical Skills
                  </span>
                  <button
                    type="button"
                    onClick={() => addCategorySkills(suggestedData.hardSkills, 'Technical')}
                    className="text-[10px] font-bold text-blue-600 hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <FolderPlus className="w-3 h-3" /> Add All
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {suggestedData.hardSkills.map((sName) => {
                    const isAdded = hasSkill(sName);
                    const isRecent = recentlyAddedNames.has(sName);
                    return (
                      <button
                        key={sName}
                        type="button"
                        onClick={() => addSuggestedSkill(sName, 'Technical')}
                        disabled={isAdded}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          isAdded
                            ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-default'
                            : isRecent
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300 ring-2 ring-emerald-400/40'
                            : 'bg-white hover:bg-blue-50 text-stone-800 hover:text-blue-700 border-stone-200 hover:border-blue-300 shadow-2xs'
                        }`}
                      >
                        {isAdded ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Plus className="w-3 h-3 text-blue-500" />
                        )}
                        <span>{sName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Soft Skills & Leadership */}
            {suggestedData.softSkills && suggestedData.softSkills.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wide flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-600" />
                    Soft Skills & Leadership
                  </span>
                  <button
                    type="button"
                    onClick={() => addCategorySkills(suggestedData.softSkills, 'Soft Skills')}
                    className="text-[10px] font-bold text-emerald-600 hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <FolderPlus className="w-3 h-3" /> Add All
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {suggestedData.softSkills.map((sName) => {
                    const isAdded = hasSkill(sName);
                    const isRecent = recentlyAddedNames.has(sName);
                    return (
                      <button
                        key={sName}
                        type="button"
                        onClick={() => addSuggestedSkill(sName, 'Soft Skills')}
                        disabled={isAdded}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          isAdded
                            ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-default'
                            : isRecent
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300 ring-2 ring-emerald-400/40'
                            : 'bg-white hover:bg-emerald-50 text-stone-800 hover:text-emerald-700 border-stone-200 hover:border-emerald-300 shadow-2xs'
                        }`}
                      >
                        {isAdded ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Plus className="w-3 h-3 text-emerald-500" />
                        )}
                        <span>{sName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Workplace Languages */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wide flex items-center gap-1">
                  <Globe className="w-3 h-3 text-amber-600" />
                  Workplace Languages
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'English (Native/Fluent)',
                  'Spanish (Professional)',
                  'French (Conversational)',
                  'German (Professional)',
                  'Mandarin (Professional)',
                  'Japanese (Conversational)'
                ].map((lName) => {
                  const isAdded = hasSkill(lName);
                  return (
                    <button
                      key={lName}
                      type="button"
                      onClick={() => addSuggestedSkill(lName, 'Languages')}
                      disabled={isAdded}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        isAdded
                          ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-default'
                          : 'bg-white hover:bg-amber-50 text-stone-800 hover:text-amber-800 border-stone-200 hover:border-amber-300 shadow-2xs'
                      }`}
                    >
                      {isAdded ? <Check className="w-3 h-3 text-emerald-600" /> : <Plus className="w-3 h-3 text-amber-600" />}
                      <span>{lName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tools, Frameworks & Platforms */}
            {suggestedData.tools && suggestedData.tools.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-purple-800 uppercase tracking-wide flex items-center gap-1">
                    <Wrench className="w-3 h-3 text-purple-600" />
                    Tools & Platforms
                  </span>
                  <button
                    type="button"
                    onClick={() => addCategorySkills(suggestedData.tools, 'Tools')}
                    className="text-[10px] font-bold text-purple-600 hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <FolderPlus className="w-3 h-3" /> Add All
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {suggestedData.tools.map((sName) => {
                    const isAdded = hasSkill(sName);
                    const isRecent = recentlyAddedNames.has(sName);
                    return (
                      <button
                        key={sName}
                        type="button"
                        onClick={() => addSuggestedSkill(sName, 'Tools')}
                        disabled={isAdded}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          isAdded
                            ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-default'
                            : isRecent
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300 ring-2 ring-emerald-400/40'
                            : 'bg-white hover:bg-purple-50 text-stone-800 hover:text-purple-700 border-stone-200 hover:border-purple-300 shadow-2xs'
                        }`}
                      >
                        {isAdded ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Plus className="w-3 h-3 text-purple-500" />
                        )}
                        <span>{sName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Citations */}
            {suggestedData.sources && suggestedData.sources.length > 0 && (
              <div className="pt-2 border-t border-amber-200/60 text-[10px] text-stone-500">
                <div className="flex items-center gap-1 mb-1 font-semibold text-stone-600">
                  <Globe className="w-3 h-3 text-blue-500" />
                  Google Search Grounding Sources:
                </div>
                <div className="space-y-0.5">
                  {suggestedData.sources.map((src, i) => (
                    <a
                      key={i}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline flex items-center gap-1 truncate"
                    >
                      <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                      <span className="truncate">{src.title || src.url}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
