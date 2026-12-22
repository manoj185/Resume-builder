import React, { useState, useMemo } from 'react';
import { 
  Code2, 
  Sparkles, 
  Globe, 
  Wrench, 
  Tag, 
  Plus, 
  ChevronDown, 
  ChevronUp 
} from 'lucide-react';
import { SkillItem } from '../types';
import { SkillTagItem } from './SkillTagItem';
import { SkillAutocompleteInput } from './SkillAutocompleteInput';
import { getCategoryTheme } from '../utils/skillCategories';
import { getAutocompleteSuggestions } from '../utils/skillsAutocompleteService';

interface CategoryGroupCardProps {
  categoryKey: string;
  skills: SkillItem[];
  editingSkillId: string | null;
  onStartEdit: (skill: SkillItem) => void;
  onRemoveSkill: (skillId: string) => void;
  onSetSkillLevel: (skillId: string, level: number) => void;
  onChangeSkillCategory: (skillId: string, category: string) => void;
  onAddSkill: (name: string, level: number, category: string) => void;
  hasSkill: (name: string) => boolean;
  jobTitle?: string;
  allCurrentSkills?: string[];
}

export const CategoryGroupCard: React.FC<CategoryGroupCardProps> = ({
  categoryKey,
  skills,
  editingSkillId,
  onStartEdit,
  onRemoveSkill,
  onSetSkillLevel,
  onChangeSkillCategory,
  onAddSkill,
  hasSkill,
  jobTitle = 'Software Engineer',
  allCurrentSkills = [],
}) => {
  const [inlineInput, setInlineInput] = useState('');
  const [isExpanded, setIsExpanded] = useState(true);
  const theme = getCategoryTheme(categoryKey);

  const renderIcon = (iconName: string, className = "w-4 h-4") => {
    switch (iconName) {
      case 'code':
        return <Code2 className={className} />;
      case 'sparkles':
        return <Sparkles className={className} />;
      case 'globe':
        return <Globe className={className} />;
      case 'wrench':
        return <Wrench className={className} />;
      default:
        return <Tag className={className} />;
    }
  };

  // Compute prioritized role-specific suggestions for this category
  const availableSuggestions = useMemo(() => {
    const roleMatches = getAutocompleteSuggestions({
      query: '',
      jobTitle,
      currentSkills: allCurrentSkills.length > 0 ? allCurrentSkills : skills.map((s) => s.name),
      categoryFilter: categoryKey,
      limit: 6,
    });

    const suggestions: string[] = [];
    roleMatches.forEach((m) => {
      if (!hasSkill(m.name) && !suggestions.includes(m.name)) {
        suggestions.push(m.name);
      }
    });

    // Supplement with category defaults if needed
    theme.quickSuggestions.forEach((s) => {
      if (!hasSkill(s) && !suggestions.includes(s) && suggestions.length < 5) {
        suggestions.push(s);
      }
    });

    return suggestions.slice(0, 5);
  }, [jobTitle, allCurrentSkills, skills, categoryKey, theme.quickSuggestions, hasSkill]);

  return (
    <div className={`border rounded-2xl p-4 shadow-2xs transition-all ${theme.containerBorder} ${theme.containerBg} bg-white`}>
      {/* Category Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-xl flex items-center justify-center text-white shadow-2xs shrink-0"
            style={{ backgroundColor: theme.accentColor }}
          >
            {renderIcon(theme.iconName, "w-3.5 h-3.5")}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-xs text-stone-900 tracking-tight">
                {theme.label}
              </h4>
              <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full border ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}>
                {skills.length} {skills.length === 1 ? 'skill' : 'skills'}
              </span>
            </div>
            <p className="text-[11px] text-stone-500 leading-snug">
              {theme.description}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
          title={isExpanded ? "Collapse group" : "Expand group"}
        >
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {isExpanded && (
        <div className="space-y-3 mt-3 pt-3 border-t border-stone-100">
          {/* Autocomplete Input for this specific Category */}
          <div className="flex items-center gap-1.5">
            <div className="flex-1">
              <SkillAutocompleteInput
                value={inlineInput}
                onChange={setInlineInput}
                onAddSkill={(name, cat) => {
                  onAddSkill(name, 4, cat || categoryKey);
                  setInlineInput('');
                }}
                jobTitle={jobTitle}
                currentSkills={allCurrentSkills.length > 0 ? allCurrentSkills : skills.map((s) => s.name)}
                selectedCategory={categoryKey}
                placeholder={`Add ${theme.label.toLowerCase()} skill for ${jobTitle}...`}
              />
            </div>
            <button
              type="button"
              onClick={() => {
                if (inlineInput.trim()) {
                  onAddSkill(inlineInput.trim(), 4, categoryKey);
                  setInlineInput('');
                }
              }}
              disabled={!inlineInput.trim()}
              className="px-2.5 py-2 bg-stone-900 hover:bg-stone-800 disabled:opacity-30 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors shadow-2xs shrink-0 h-[38px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>

          {/* Quick Clickable Suggestions for this Category */}
          {availableSuggestions.length > 0 && (
            <div className="flex items-center gap-1 flex-wrap">
              <span className="text-[10px] font-semibold text-stone-400 mr-1 flex items-center gap-0.5">
                <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                <span>Suggested for {jobTitle}:</span>
              </span>
              {availableSuggestions.map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => onAddSkill(sug, 4, categoryKey)}
                  className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-white hover:bg-stone-100 text-stone-700 hover:text-stone-900 border border-stone-200/80 shadow-2xs transition-colors cursor-pointer"
                  title={`Add ${sug} to ${theme.label}`}
                >
                  <Plus className="w-2.5 h-2.5 text-stone-400" />
                  <span>{sug}</span>
                </button>
              ))}
            </div>
          )}

          {/* Tag Cloud for this Category */}
          {skills.length === 0 ? (
            <div className="p-4 text-center border border-dashed border-stone-200/90 rounded-xl bg-stone-50/50">
              <p className="text-xs font-medium text-stone-500">
                No {theme.label.toLowerCase()} added yet.
              </p>
              <p className="text-[11px] text-stone-400 mt-0.5">
                Type above or click a suggestion to add.
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 pt-1">
              {skills.map((skill) => (
                <SkillTagItem
                  key={skill.id}
                  skill={skill}
                  isEditing={editingSkillId === skill.id}
                  onStartEdit={onStartEdit}
                  onRemove={onRemoveSkill}
                  onSetLevel={onSetSkillLevel}
                  onChangeCategory={onChangeSkillCategory}
                  showCategoryBadge={true}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
