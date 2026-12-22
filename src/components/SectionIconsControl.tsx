import React from 'react';
import { 
  SectionIconsConfig, 
  SectionIconStyle, 
  SectionType 
} from '../types';
import { 
  SECTION_DEFAULT_ICONS, 
  AVAILABLE_SECTION_ICONS 
} from './SectionHeaderIcon';
import { Sparkles } from 'lucide-react';

interface SectionIconsControlProps {
  config?: SectionIconsConfig;
  onChange: (updated: SectionIconsConfig) => void;
  primaryColor: string;
}

const SECTION_LABELS: Record<SectionType, string> = {
  summary: 'Summary',
  experience: 'Experience',
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects',
  strengths: 'Strengths',
  dayInLife: 'Day in Life',
  languages: 'Languages',
  certifications: 'Certifications',
  custom: 'Custom Sections',
  coverLetter: 'Cover Letter',
};

const SUGGESTED_ICONS_PER_SECTION: Record<SectionType, string[]> = {
  summary: ['User', 'FileText', 'Sparkles', 'AlignLeft'],
  experience: ['Briefcase', 'Building', 'History', 'Award', 'Laptop'],
  education: ['GraduationCap', 'BookOpen', 'Award', 'Bookmark'],
  skills: ['Cpu', 'Wrench', 'Code2', 'Flame', 'Terminal', 'Sparkles'],
  projects: ['FolderGit2', 'Rocket', 'Laptop', 'Layers', 'Code2'],
  strengths: ['Sparkles', 'Zap', 'Target', 'Star', 'ShieldCheck'],
  dayInLife: ['Clock', 'PieChart', 'Activity', 'Compass'],
  languages: ['Globe', 'Languages', 'MessageSquare'],
  certifications: ['Award', 'CheckCircle2', 'BadgeCheck', 'ShieldCheck'],
  custom: ['Bookmark', 'Asterisk', 'Sparkles'],
  coverLetter: ['FileText', 'MessageSquare'],
};

export const SectionIconsControl: React.FC<SectionIconsControlProps> = ({
  config,
  onChange,
  primaryColor,
}) => {
  const current: SectionIconsConfig = {
    enabled: config?.enabled ?? true,
    style: config?.style ?? 'minimal',
    customIcons: config?.customIcons ?? {},
  };

  const update = (patch: Partial<SectionIconsConfig>) => {
    onChange({ ...current, ...patch });
  };

  const setSectionIcon = (section: SectionType, iconName: string) => {
    const updated = {
      ...(current.customIcons || {}),
      [section]: iconName,
    };
    update({ customIcons: updated });
  };

  const STYLES: { id: SectionIconStyle; label: string; desc: string }[] = [
    { id: 'minimal', label: 'Minimal', desc: 'Clean inline icon' },
    { id: 'badge', label: 'Circular Badge', desc: 'Soft circular background' },
    { id: 'accent', label: 'Accent Filled', desc: 'Bold saturated box' },
    { id: 'outlined', label: 'Outlined', desc: 'Bordered pill box' },
  ];

  return (
    <div className="p-4 rounded-xl border border-stone-200 bg-white space-y-4 shadow-2xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white shadow-2xs"
            style={{ backgroundColor: primaryColor }}
          >
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-stone-900">Section Header Icons</h4>
            <p className="text-[11px] text-stone-500">
              Customize visual hierarchy with tailored section icons
            </p>
          </div>
        </div>

        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={current.enabled}
            onChange={(e) => update({ enabled: e.target.checked })}
            className="sr-only peer"
          />
          <div className="w-9 h-5 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      </div>

      {current.enabled && (
        <div className="space-y-4 pt-1 border-t border-stone-100 animate-in fade-in duration-200">
          {/* Icon Presentation Style */}
          <div>
            <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-2">
              Icon Presentation Style
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {STYLES.map((st) => {
                const isSelected = current.style === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => update({ style: st.id })}
                    className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-500/20'
                        : 'border-stone-200 hover:border-stone-300 bg-white'
                    }`}
                  >
                    <div className="font-bold text-xs text-stone-800">{st.label}</div>
                    <div className="text-[10px] text-stone-500 truncate">{st.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Per Section Icon Chooser */}
          <div>
            <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-2">
              Customize Icons Per Section
            </label>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {(
                [
                  'experience',
                  'education',
                  'skills',
                  'projects',
                  'summary',
                  'strengths',
                  'certifications',
                  'languages',
                  'dayInLife',
                ] as SectionType[]
              ).map((sec) => {
                const activeIconName =
                  current.customIcons?.[sec] || SECTION_DEFAULT_ICONS[sec] || 'Sparkles';
                const suggestions = SUGGESTED_ICONS_PER_SECTION[sec] || ['Sparkles'];

                return (
                  <div
                    key={sec}
                    className="flex items-center justify-between p-2 rounded-lg border border-stone-100 bg-stone-50/60"
                  >
                    <span className="text-xs font-semibold text-stone-700">
                      {SECTION_LABELS[sec]}
                    </span>
                    <div className="flex items-center gap-1">
                      {suggestions.map((iconKey) => {
                        const IconComp = AVAILABLE_SECTION_ICONS[iconKey];
                        if (!IconComp) return null;
                        const isChosen = activeIconName === iconKey;

                        return (
                          <button
                            key={iconKey}
                            type="button"
                            onClick={() => setSectionIcon(sec, iconKey)}
                            title={iconKey}
                            className={`p-1.5 rounded-md transition-all cursor-pointer ${
                              isChosen
                                ? 'bg-blue-600 text-white shadow-2xs'
                                : 'bg-white text-stone-600 hover:bg-stone-200/80 border border-stone-200/60'
                            }`}
                          >
                            <IconComp className="w-3.5 h-3.5" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
