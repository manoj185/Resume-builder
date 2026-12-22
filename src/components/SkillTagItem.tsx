import React, { useState, useRef, useEffect } from 'react';
import { 
  Code2, 
  Sparkles, 
  Globe, 
  Wrench, 
  Tag, 
  X, 
  Edit2, 
  ChevronDown, 
  Check 
} from 'lucide-react';
import { SkillItem } from '../types';
import { 
  getCategoryTheme, 
  STANDARD_CATEGORY_KEYS, 
  normalizeCategory 
} from '../utils/skillCategories';

interface SkillTagItemProps {
  skill: SkillItem;
  isEditing?: boolean;
  onStartEdit: (skill: SkillItem) => void;
  onRemove: (skillId: string) => void;
  onSetLevel: (skillId: string, newLevel: number) => void;
  onChangeCategory: (skillId: string, newCategory: string) => void;
  showCategoryBadge?: boolean;
}

export const SkillTagItem: React.FC<SkillTagItemProps> = ({
  skill,
  isEditing = false,
  onStartEdit,
  onRemove,
  onSetLevel,
  onChangeCategory,
  showCategoryBadge = true,
}) => {
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const currentCategory = normalizeCategory(skill.category);
  const theme = getCategoryTheme(currentCategory);

  // Close menu on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowCategoryMenu(false);
      }
    };
    if (showCategoryMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showCategoryMenu]);

  // Render category icon
  const renderCategoryIcon = (iconName: string, className = "w-3 h-3") => {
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

  return (
    <div
      className={`group relative inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1.5 rounded-xl border text-xs font-semibold shadow-2xs transition-all select-none ${
        isEditing
          ? 'ring-2 ring-blue-500 bg-blue-50/80 border-blue-400'
          : `${theme.tagBg} ${theme.tagBorder} ${theme.tagText} ${theme.tagHover}`
      }`}
    >
      {/* Category Indicator & Quick Category Switcher */}
      {showCategoryBadge && (
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowCategoryMenu(!showCategoryMenu);
            }}
            title={`Category: ${currentCategory}. Click to change group.`}
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold border transition-colors cursor-pointer ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder} hover:brightness-95`}
          >
            {renderCategoryIcon(theme.iconName, "w-2.5 h-2.5 shrink-0")}
            <span className="hidden sm:inline">{theme.label}</span>
            <ChevronDown className="w-2.5 h-2.5 opacity-60" />
          </button>

          {/* Micro Category Switcher Popover */}
          {showCategoryMenu && (
            <div className="absolute left-0 top-full mt-1.5 w-44 bg-white border border-stone-200 rounded-xl shadow-lg z-50 p-1 space-y-0.5">
              <div className="px-2 py-1 text-[9px] font-extrabold uppercase tracking-wider text-stone-400 border-b border-stone-100">
                Move to Category
              </div>
              {STANDARD_CATEGORY_KEYS.map((catKey) => {
                const catTheme = getCategoryTheme(catKey);
                const isCurrent = currentCategory === catKey;
                return (
                  <button
                    key={catKey}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onChangeCategory(skill.id, catKey);
                      setShowCategoryMenu(false);
                    }}
                    className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-medium cursor-pointer text-left transition-colors ${
                      isCurrent
                        ? `${catTheme.badgeBg} ${catTheme.badgeText} font-bold`
                        : 'text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {renderCategoryIcon(catTheme.iconName, "w-3 h-3")}
                      <span>{catTheme.label}</span>
                    </div>
                    {isCurrent && <Check className="w-3 h-3" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Skill Name */}
      <button
        type="button"
        onClick={() => onStartEdit(skill)}
        className="cursor-pointer hover:underline text-left font-bold truncate max-w-[170px]"
        title="Click to edit name or properties"
      >
        <span>{skill.name}</span>
      </button>

      {/* Proficiency Level Indicator (clickable cycle 1-5) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSetLevel(skill.id, (skill.level % 5) + 1);
        }}
        title={`Proficiency: Level ${skill.level}/5 (Click to change)`}
        className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/90 border border-stone-200/90 text-[10px] text-stone-700 hover:bg-white hover:border-stone-400 cursor-pointer font-bold shrink-0 transition-colors shadow-2xs"
      >
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((lvl) => (
            <span
              key={lvl}
              className={`w-1.5 h-1.5 rounded-full transition-all ${
                lvl <= skill.level ? theme.dotColor : 'bg-stone-200'
              }`}
            />
          ))}
        </div>
        <span className="text-[9px] font-mono ml-0.5">{skill.level}</span>
      </button>

      {/* Edit Trigger */}
      <button
        type="button"
        onClick={() => onStartEdit(skill)}
        className="p-1 text-stone-400 hover:text-stone-700 rounded hover:bg-white/80 transition-colors cursor-pointer shrink-0 opacity-70 group-hover:opacity-100"
        title="Edit skill details"
      >
        <Edit2 className="w-2.5 h-2.5" />
      </button>

      {/* Remove Trigger */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onRemove(skill.id);
        }}
        className="p-1 text-stone-400 hover:text-red-600 rounded hover:bg-white/80 transition-colors cursor-pointer shrink-0 opacity-70 group-hover:opacity-100"
        title="Remove skill tag"
      >
        <X className="w-2.5 h-2.5" />
      </button>
    </div>
  );
};
