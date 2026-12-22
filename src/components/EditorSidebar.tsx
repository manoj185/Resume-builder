import React, { useState, useMemo } from 'react';
import { 
  User, 
  Briefcase, 
  GraduationCap, 
  Wrench, 
  FolderGit2, 
  Clock, 
  Sparkles, 
  Palette, 
  Layout, 
  Type, 
  Plus, 
  Trash2, 
  ChevronDown, 
  ChevronUp, 
  Eye, 
  EyeOff, 
  Award, 
  Globe, 
  Wand2, 
  Check, 
  Loader2, 
  Columns, 
  Sliders,
  Maximize2,
  GripVertical,
  ArrowUpDown,
  FileText,
  Mail,
  MoveUp,
  MoveDown,
  Tag,
  ArrowRight,
  RotateCcw,
  BookOpen,
  SpellCheck,
  AlertCircle
} from 'lucide-react';
import { SkillsEditorSection } from './SkillsEditorSection';
import { SortableAccordionSection, getSectionIcon } from './SortableAccordionSection';
import { ResumeHealthWidget } from './ResumeHealthWidget';
import { SectionReorderView } from './SectionReorderView';
import { WatermarkDesignControl } from './WatermarkDesignControl';
import { SkillsHeatmapControl } from './SkillsHeatmapControl';
import { SectionIconsControl } from './SectionIconsControl';
import { QRCodeDesignControl } from './QRCodeDesignControl';
import { TypographyDesignControl } from './TypographyDesignControl';
import { TemplateContentLibraryModal } from './TemplateContentLibraryModal';
import { SpellcheckField } from './SpellcheckField';
import { ResumeSpellcheckModal } from './ResumeSpellcheckModal';
import { checkTextSpelling } from '../utils/spellcheckEngine';
import { getRecommendedArchetype } from '../data/contentTemplates';
import { ensureSections, getPresetSections, SectionPresetKey } from '../utils/sectionUtils';
import {
  DndContext,
  DragOverlay,
  DragStartEvent,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { 
  ResumeData, 
  SectionMeta,
  ExperienceItem, 
  EducationItem, 
  SkillItem, 
  ProjectItem, 
  DayActivityItem, 
  StrengthItem, 
  LanguageItem, 
  CertificationItem, 
  TemplateId, 
  FontChoice, 
  SpacingDensity, 
  LayoutMode, 
  AvatarShape,
  DocumentMode,
  CoverLetterData
} from '../types';
import { CoverLetterEditor } from './CoverLetterEditor';

interface EditorSidebarProps {
  data: ResumeData;
  onChange: (updated: ResumeData) => void;
  documentMode?: DocumentMode;
  onDocumentModeChange?: (mode: DocumentMode) => void;
  onOpenAIBullet: (text: string, role: string, onApply: (newText: string) => void) => void;
  onOpenATSScore: () => void;
  onOpenImport: () => void;
  onOpenLiveTrends?: () => void;
  onOpenTemplatePreview?: () => void;
  onOpenLinkedInImport?: () => void;
}

export const EditorSidebar: React.FC<EditorSidebarProps> = ({
  data,
  onChange,
  documentMode = 'resume',
  onDocumentModeChange,
  onOpenAIBullet,
  onOpenATSScore,
  onOpenImport,
  onOpenLiveTrends,
  onOpenTemplatePreview,
  onOpenLinkedInImport,
}) => {
  const [internalMode, setInternalMode] = useState<DocumentMode>(documentMode);
  const currentMode = onDocumentModeChange ? documentMode : internalMode;
  const setMode = (mode: DocumentMode) => {
    if (onDocumentModeChange) {
      onDocumentModeChange(mode);
    } else {
      setInternalMode(mode);
    }
  };

  const [activeTab, setActiveTab] = useState<'content' | 'skills' | 'design' | 'sections' | 'ai'>('content');
  const [activeAccordion, setActiveAccordion] = useState<string>('personal');
  
  // AI summary state
  const [aiSummaryLoading, setAiSummaryLoading] = useState(false);
  const [aiSummaryOptions, setAiSummaryOptions] = useState<{ style: string; text: string }[]>([]);

  // AI skills state
  const [aiSkillsLoading, setAiSkillsLoading] = useState(false);

  // Content Template Library state
  const [isContentLibraryOpen, setIsContentLibraryOpen] = useState(false);
  const [contentLibraryTab, setContentLibraryTab] = useState<'summary' | 'experience'>('summary');

  const handleOpenContentLibrary = (tab: 'summary' | 'experience') => {
    setContentLibraryTab(tab);
    setIsContentLibraryOpen(true);
  };

  const handleApplySummaryFromLibrary = (summaryText: string, mode: 'replace' | 'append') => {
    if (mode === 'replace') {
      onChange({ ...data, summary: summaryText });
    } else {
      const existing = data.summary.trim();
      onChange({
        ...data,
        summary: existing ? `${existing}\n\n${summaryText}` : summaryText,
      });
    }
  };

  const handleApplyExperienceFromLibrary = (position: ExperienceItem) => {
    onChange({
      ...data,
      experiences: [position, ...data.experiences],
    });
  };

  const recommendedArchetype = getRecommendedArchetype(data.personal.title || 'Software Engineer');

  // Global Spellcheck modal state & live error counter
  const [isSpellcheckModalOpen, setIsSpellcheckModalOpen] = useState(false);

  const totalResumeTypos = useMemo(() => {
    let count = 0;
    if (data.summary) count += checkTextSpelling(data.summary).length;
    data.experiences.forEach((exp) => {
      if (exp.position) count += checkTextSpelling(exp.position).length;
      exp.bullets.forEach((b) => {
        if (b) count += checkTextSpelling(b, { isPastRole: !exp.current }).length;
      });
    });
    data.projects.forEach((p) => {
      if (p.description) count += checkTextSpelling(p.description).length;
    });
    return count;
  }, [data]);

  // dnd-kit drag-and-drop sensors with 4px threshold for smooth scrolling vs dragging
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 4,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const [activeDragId, setActiveDragId] = useState<string | null>(null);

  const currentSections = ensureSections(data.sections);

  const handleSectionDragStart = (event: DragStartEvent) => {
    setActiveDragId(event.active.id as string);
  };

  const handleSectionDragEnd = (event: DragEndEvent) => {
    setActiveDragId(null);
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = currentSections.findIndex((s) => s.id === active.id);
      const newIndex = currentSections.findIndex((s) => s.id === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        const reordered = arrayMove(currentSections, oldIndex, newIndex);
        onChange({ ...data, sections: reordered });
      }
    }
  };

  // Instant 1-click swap for Experience and Education order
  const handleSwapExperienceAndEducation = () => {
    const expIdx = currentSections.findIndex((s) => s.id === 'experience');
    const eduIdx = currentSections.findIndex((s) => s.id === 'education');
    if (expIdx !== -1 && eduIdx !== -1) {
      const updated = [...currentSections];
      const temp = updated[expIdx];
      updated[expIdx] = updated[eduIdx];
      updated[eduIdx] = temp;
      onChange({ ...data, sections: updated });
    }
  };

  const moveSectionStep = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentSections.length) return;
    const reordered = arrayMove(currentSections, index, targetIndex);
    onChange({ ...data, sections: reordered });
  };

  const applyPresetOrder = (preset: SectionPresetKey) => {
    const reordered = getPresetSections(preset, currentSections);
    onChange({ ...data, sections: reordered });
  };

  const getSectionCountText = (id: string): string | undefined => {
    switch (id) {
      case 'experience':
        return `${data.experiences.length} positions`;
      case 'education':
        return `${data.educations.length} degrees`;
      case 'skills':
        return `${data.skills.length} skills`;
      case 'projects':
        return `${data.projects.length} projects`;
      case 'strengths':
        return `${(data.strengths || []).length} items`;
      case 'dayInLife':
        return `${(data.dayInLife || []).length} items`;
      case 'languages':
        return `${(data.languages || []).length} items`;
      case 'certifications':
        return `${(data.certifications || []).length} items`;
      default:
        return undefined;
    }
  };

  const toggleAccordion = (id: string) => {
    setActiveAccordion(activeAccordion === id ? '' : id);
  };

  // Updaters
  const updatePersonal = (field: string, value: any) => {
    onChange({
      ...data,
      personal: { ...data.personal, [field]: value },
    });
  };

  const updateDesign = (field: string, value: any) => {
    onChange({
      ...data,
      design: { ...data.design, [field]: value },
    });
  };

  // Experience handlers
  const addExperience = () => {
    const newExp: ExperienceItem = {
      id: `exp-${Date.now()}`,
      company: 'Company Name',
      position: 'Job Role',
      location: 'City, State',
      startDate: '2022',
      endDate: 'Present',
      current: true,
      bullets: ['Describe your core accomplishment and impact with metrics here'],
    };
    onChange({ ...data, experiences: [newExp, ...data.experiences] });
  };

  const updateExpField = (index: number, field: string, value: any) => {
    const updated = [...data.experiences];
    updated[index] = { ...updated[index], [field]: value };
    onChange({ ...data, experiences: updated });
  };

  const removeExp = (index: number) => {
    const updated = data.experiences.filter((_, i) => i !== index);
    onChange({ ...data, experiences: updated });
  };

  const addBullet = (expIndex: number) => {
    const updated = [...data.experiences];
    updated[expIndex].bullets.push('Spearheaded key initiative resulting in measurable growth');
    onChange({ ...data, experiences: updated });
  };

  const updateBullet = (expIndex: number, bulletIndex: number, text: string) => {
    const updated = [...data.experiences];
    updated[expIndex].bullets[bulletIndex] = text;
    onChange({ ...data, experiences: updated });
  };

  const removeBullet = (expIndex: number, bulletIndex: number) => {
    const updated = [...data.experiences];
    updated[expIndex].bullets = updated[expIndex].bullets.filter((_, i) => i !== bulletIndex);
    onChange({ ...data, experiences: updated });
  };

  // Education handlers
  const addEducation = () => {
    const newEdu: EducationItem = {
      id: `edu-${Date.now()}`,
      school: 'University or College',
      degree: 'B.S. in Computer Science',
      location: 'City, State',
      startDate: '2016',
      endDate: '2020',
      grade: '3.8 GPA',
    };
    onChange({ ...data, educations: [...data.educations, newEdu] });
  };

  const removeEducation = (index: number) => {
    const updated = data.educations.filter((_, i) => i !== index);
    onChange({ ...data, educations: updated });
  };

  // Skills handlers
  const addSkill = (name = 'New Skill', level = 4) => {
    const newSkill: SkillItem = {
      id: `sk-${Date.now()}`,
      name,
      level,
      category: 'General',
    };
    onChange({ ...data, skills: [...data.skills, newSkill] });
  };

  const removeSkill = (index: number) => {
    const updated = data.skills.filter((_, i) => i !== index);
    onChange({ ...data, skills: updated });
  };

  // Project handlers
  const addProject = () => {
    const newProj: ProjectItem = {
      id: `proj-${Date.now()}`,
      title: 'New Featured Project',
      subtitle: 'React & Cloud Architecture',
      link: 'https://example.com',
      description: 'Comprehensive web application providing high reliability.',
      bullets: ['Improved client experience and throughput by 40%'],
    };
    onChange({ ...data, projects: [...data.projects, newProj] });
  };

  const removeProject = (index: number) => {
    const updated = data.projects.filter((_, i) => i !== index);
    onChange({ ...data, projects: updated });
  };

  // Strengths handlers
  const addStrength = () => {
    const newStr: StrengthItem = {
      id: `str-${Date.now()}`,
      title: 'Key Competency',
      description: 'Demonstrated track record of delivering measurable outcomes and leadership.',
    };
    onChange({ ...data, strengths: [...(data.strengths || []), newStr] });
  };

  const removeStrength = (index: number) => {
    const updated = (data.strengths || []).filter((_, i) => i !== index);
    onChange({ ...data, strengths: updated });
  };

  // Language handlers
  const addLanguage = () => {
    const newLang: LanguageItem = {
      id: `lang-${Date.now()}`,
      language: 'Language',
      fluency: 'Professional Working',
      level: 4,
    };
    onChange({ ...data, languages: [...(data.languages || []), newLang] });
  };

  const removeLanguage = (index: number) => {
    const updated = (data.languages || []).filter((_, i) => i !== index);
    onChange({ ...data, languages: updated });
  };

  // Certification handlers
  const addCertification = () => {
    const newCert: CertificationItem = {
      id: `cert-${Date.now()}`,
      name: 'Certification Title',
      issuer: 'Issuing Organization',
      date: new Date().getFullYear().toString(),
    };
    onChange({ ...data, certifications: [...(data.certifications || []), newCert] });
  };

  const removeCertification = (index: number) => {
    const updated = (data.certifications || []).filter((_, i) => i !== index);
    onChange({ ...data, certifications: updated });
  };

  // Day in life handlers
  const addDayInLife = () => {
    const newItem: DayActivityItem = {
      id: `day-${Date.now()}`,
      label: 'Focus Area',
      percentage: 15,
      color: '#3b82f6',
    };
    onChange({ ...data, dayInLife: [...(data.dayInLife || []), newItem] });
  };

  const removeDayInLife = (index: number) => {
    const updated = (data.dayInLife || []).filter((_, i) => i !== index);
    onChange({ ...data, dayInLife: updated });
  };

  // AI Summary Generator call
  const handleGenerateSummary = async () => {
    setAiSummaryLoading(true);
    try {
      const res = await fetch('/api/ai/generate-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.personal.name,
          title: data.personal.title,
          keySkills: data.skills.map((s) => s.name),
          accomplishments: data.experiences.flatMap((e) => e.bullets).slice(0, 4),
        }),
      });
      const resData = await res.json();
      if (resData.options) {
        setAiSummaryOptions(resData.options);
      } else if (resData.summary) {
        setAiSummaryOptions([{ style: 'Recommended', text: resData.summary }]);
      }
    } catch (e) {
      console.error(e);
      setAiSummaryOptions([
        {
          style: 'High Impact',
          text: `Dynamic ${data.personal.title || 'Professional'} with a proven track record delivering strategic initiatives. Adept in high-velocity execution and cross-functional leadership.`,
        },
      ]);
    } finally {
      setAiSummaryLoading(false);
    }
  };

  // AI Skills Suggester call
  const handleSuggestSkills = async () => {
    setAiSkillsLoading(true);
    try {
      const res = await fetch('/api/ai/suggest-skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobTitle: data.personal.title || 'Software Engineer' }),
      });
      const resData = await res.json();
      const newSkills: SkillItem[] = [];
      const hardSkills: string[] = resData.hardSkills || ['Strategy', 'Execution', 'Analytics'];
      
      hardSkills.forEach((skillName: string) => {
        if (!data.skills.some((s) => s.name.toLowerCase() === skillName.toLowerCase())) {
          newSkills.push({
            id: `sk-ai-${Date.now()}-${Math.random()}`,
            name: skillName,
            level: 4,
            category: 'Technical',
          });
        }
      });

      if (newSkills.length > 0) {
        onChange({ ...data, skills: [...data.skills, ...newSkills] });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAiSkillsLoading(false);
    }
  };

  // Color presets inspired by Enhancv palette
  const COLOR_PRESETS = [
    { name: 'Royal Blue', hex: '#2563eb' },
    { name: 'Emerald', hex: '#059669' },
    { name: 'Sunset Coral', hex: '#ea580c' },
    { name: 'Violet Berry', hex: '#7c3aed' },
    { name: 'Slate Obsidian', hex: '#1e293b' },
    { name: 'Rose Quartz', hex: '#e11d48' },
    { name: 'Amber Gold', hex: '#d97706' },
    { name: 'Teal Cyan', hex: '#0891b2' },
  ];

  const TEMPLATES: { id: TemplateId; name: string; desc: string; badge: string }[] = [
    { id: 'modern', name: 'Modern', desc: 'Enhancv iconic clean 2-column with accent accents', badge: 'Most Popular' },
    { id: 'compact', name: 'Compact', desc: 'Dense 1-page format maximized for ATS parseability', badge: 'ATS Safe' },
    { id: 'executive', name: 'Executive', desc: 'Classic serif elegance for senior leaders & managers', badge: 'Formal' },
    { id: 'creative', name: 'Creative', desc: 'Bold visual sidebar & dynamic strength meters', badge: 'Vibrant' },
    { id: 'minimalist', name: 'Minimalist', desc: 'Refined typography with generous negative space', badge: 'Clean' },
    { id: 'technical', name: 'Technical', desc: 'Optimized for developers with tag badges & git links', badge: 'Tech' },
  ];

  const renderTemplateCardThumb = (id: TemplateId) => {
    const isCurSelected = data.design.template === id;
    const accent = isCurSelected ? (data.design.primaryColor || '#2563eb') : '#94a3b8';
    
    return (
      <div className="w-full h-14 bg-stone-50 border border-stone-200 rounded-md p-1.5 mb-2 flex flex-col justify-between overflow-hidden pointer-events-none">
        {/* Header line */}
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="h-1.5 w-10 rounded-xs" style={{ backgroundColor: accent }} />
            <div className="h-1 w-14 bg-stone-300 rounded-xs" />
          </div>
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: accent }} />
        </div>
        {/* Layout lines */}
        {id === 'compact' || id === 'minimalist' ? (
          <div className="space-y-0.5">
            <div className="h-1 w-full bg-stone-300 rounded-xs" />
            <div className="h-1 w-4/5 bg-stone-200 rounded-xs" />
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-1">
            <div className="col-span-7 space-y-0.5">
              <div className="h-1 w-full bg-stone-300 rounded-xs" />
              <div className="h-1 w-4/5 bg-stone-200 rounded-xs" />
            </div>
            <div className="col-span-5 space-y-0.5 border-l border-stone-200 pl-0.5">
              <div className="h-1 w-full bg-stone-200 rounded-xs" />
              <div className="h-1 w-3/4 rounded-xs" style={{ backgroundColor: `${accent}88` }} />
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderSectionContent = (secId: string) => {
    switch (secId) {
      case 'summary':
        return (
          <div className="space-y-3">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <label className="text-[11px] font-semibold text-stone-500 uppercase">
                Professional Narrative
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenContentLibrary('summary')}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                  title="Browse pre-written summaries by industry archetype"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Template Library</span>
                </button>
                <button
                  type="button"
                  onClick={handleGenerateSummary}
                  disabled={aiSummaryLoading}
                  className="text-xs font-bold text-purple-600 hover:text-purple-700 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  {aiSummaryLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  AI Generate
                </button>
              </div>
            </div>

            <SpellcheckField
              value={data.summary}
              onChange={(val) => onChange({ ...data, summary: val })}
              rows={4}
              placeholder="Results-oriented professional with extensive expertise in..."
            />

            {/* Quick Archetype Summary Suggestions */}
            <div className="p-3 bg-stone-50/80 rounded-xl border border-stone-200/80 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-stone-700 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span>Templates for <strong>{recommendedArchetype.name}</strong>:</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleOpenContentLibrary('summary')}
                  className="text-[11px] text-blue-600 font-bold hover:underline cursor-pointer"
                >
                  All (30+)
                </button>
              </div>

              <div className="space-y-1.5">
                {recommendedArchetype.summaries.slice(0, 2).map((sum) => (
                  <div
                    key={sum.id}
                    onClick={() => onChange({ ...data, summary: sum.text })}
                    className="p-2.5 bg-white hover:bg-blue-50/50 rounded-lg border border-stone-200 hover:border-blue-300 transition-all cursor-pointer text-xs text-stone-800 space-y-1 group shadow-2xs"
                    title="Click to populate this summary template"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[10px] text-blue-700 uppercase tracking-wider">{sum.style}</span>
                      <span className="text-[10px] text-stone-400 group-hover:text-blue-600 font-bold flex items-center gap-0.5">
                        <Check className="w-3 h-3 opacity-0 group-hover:opacity-100" />
                        <span>Click to Use</span>
                      </span>
                    </div>
                    <p className="line-clamp-2 text-stone-600 text-[11px] leading-snug">{sum.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {aiSummaryOptions.length > 0 && (
              <div className="p-3 bg-purple-50/60 rounded-xl border border-purple-100 space-y-2">
                <div className="text-[11px] font-bold text-purple-800 uppercase tracking-wider">
                  Select an AI Generated Option:
                </div>
                {aiSummaryOptions.map((opt, i) => (
                  <div
                    key={i}
                    onClick={() => {
                      onChange({ ...data, summary: opt.text });
                      setAiSummaryOptions([]);
                    }}
                    className="p-2.5 bg-white rounded-lg border border-purple-200 hover:border-purple-500 transition-all cursor-pointer text-xs text-stone-800 space-y-1"
                  >
                    <span className="font-bold text-[11px] text-purple-600 block">{opt.style}</span>
                    <p>{opt.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'experience':
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={addExperience}
                className="flex-1 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Blank
              </button>

              <button
                type="button"
                onClick={() => handleOpenContentLibrary('experience')}
                className="flex-1 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                title="Browse pre-written roles with STAR bullets by industry archetype"
              >
                <BookOpen className="w-3.5 h-3.5" /> Role Templates
              </button>
            </div>

            {/* Empty state with instant archetype position recommendations */}
            {data.experiences.length === 0 && (
              <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl space-y-2 text-center">
                <p className="text-xs font-semibold text-stone-700">No work experiences added yet.</p>
                <p className="text-[11px] text-stone-500">
                  Quickly populate an industry role for <strong>{recommendedArchetype.name}</strong>:
                </p>
                <div className="flex flex-col gap-1.5 pt-1 text-left">
                  {recommendedArchetype.experiences.map((exp) => (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => handleApplyExperienceFromLibrary({
                        id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                        position: exp.position,
                        company: exp.company,
                        location: exp.location,
                        startDate: exp.startDate,
                        endDate: exp.endDate,
                        current: exp.current,
                        bullets: [...exp.bullets],
                      })}
                      className="px-3 py-2 bg-white hover:bg-blue-50 text-stone-800 hover:text-blue-700 border border-stone-200 hover:border-blue-300 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer shadow-2xs"
                    >
                      <span className="font-bold truncate">{exp.position} · {exp.company}</span>
                      <span className="text-blue-600 text-[11px] font-bold shrink-0 ml-2">+ Insert</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4">
              {data.experiences.map((exp, expIdx) => (
                <div key={exp.id} className="p-3.5 border border-stone-200 rounded-xl space-y-3 bg-stone-50/30">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-stone-700">Position #{expIdx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeExp(expIdx)}
                      className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={exp.position}
                      onChange={(e) => updateExpField(expIdx, 'position', e.target.value)}
                      placeholder="Job Title"
                      className="p-1.5 text-xs rounded border border-stone-200 bg-white font-semibold"
                    />
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => updateExpField(expIdx, 'company', e.target.value)}
                      placeholder="Company Name"
                      className="p-1.5 text-xs rounded border border-stone-200 bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={exp.startDate}
                      onChange={(e) => updateExpField(expIdx, 'startDate', e.target.value)}
                      placeholder="Start Date (e.g. 2021)"
                      className="p-1.5 text-xs rounded border border-stone-200 bg-white"
                    />
                    <input
                      type="text"
                      value={exp.endDate}
                      onChange={(e) => updateExpField(expIdx, 'endDate', e.target.value)}
                      placeholder="End Date or Present"
                      className="p-1.5 text-xs rounded border border-stone-200 bg-white"
                    />
                  </div>

                  <div className="space-y-2 pt-1">
                    <div className="flex justify-between items-center">
                      <label className="text-[11px] font-semibold text-stone-500 uppercase">Impact Bullets</label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenContentLibrary('experience')}
                          className="text-[11px] text-stone-500 hover:text-blue-600 font-semibold flex items-center gap-1 cursor-pointer"
                          title="Browse STAR bullets from library"
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>Browse Bullets</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => addBullet(expIdx)}
                          className="text-[11px] text-blue-600 font-bold hover:underline cursor-pointer"
                        >
                          + Add Bullet
                        </button>
                      </div>
                    </div>

                    {exp.bullets.map((bullet, bIdx) => (
                      <div key={bIdx} className="flex items-start gap-1.5">
                        <textarea
                          value={bullet}
                          onChange={(e) => updateBullet(expIdx, bIdx, e.target.value)}
                          rows={2}
                          className="flex-1 p-1.5 text-xs rounded border border-stone-200 bg-white leading-relaxed"
                        />
                        <div className="flex flex-col gap-1 shrink-0">
                          <button
                            type="button"
                            title="Polish with AI"
                            onClick={() =>
                              onOpenAIBullet(bullet, exp.position, (newText) =>
                                updateBullet(expIdx, bIdx, newText)
                              )
                            }
                            className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded cursor-pointer"
                          >
                            <Sparkles className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeBullet(expIdx, bIdx)}
                            className="p-1.5 text-stone-400 hover:text-red-600 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'skills':
        return (
          <div className="space-y-2">
            <SkillsEditorSection
              data={data}
              onChange={onChange}
              accentColor={data.design.primaryColor}
            />
          </div>
        );

      case 'education':
        return (
          <div className="space-y-3">
            <button
              type="button"
              onClick={addEducation}
              className="w-full py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Add Degree
            </button>

            {data.educations.map((edu, idx) => (
              <div key={edu.id} className="p-3 border border-stone-200 rounded-xl space-y-2 bg-stone-50/30">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-stone-700">Education #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeEducation(idx)}
                    className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={edu.degree}
                  onChange={(e) => {
                    const updated = [...data.educations];
                    updated[idx].degree = e.target.value;
                    onChange({ ...data, educations: updated });
                  }}
                  placeholder="Degree / Major"
                  className="w-full p-1.5 text-xs rounded border border-stone-200 bg-white font-medium"
                />
                <input
                  type="text"
                  value={edu.school}
                  onChange={(e) => {
                    const updated = [...data.educations];
                    updated[idx].school = e.target.value;
                    onChange({ ...data, educations: updated });
                  }}
                  placeholder="University / School"
                  className="w-full p-1.5 text-xs rounded border border-stone-200 bg-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={edu.endDate}
                    onChange={(e) => {
                      const updated = [...data.educations];
                      updated[idx].endDate = e.target.value;
                      onChange({ ...data, educations: updated });
                    }}
                    placeholder="Graduation Year"
                    className="p-1.5 text-xs rounded border border-stone-200 bg-white"
                  />
                  <input
                    type="text"
                    value={edu.grade}
                    onChange={(e) => {
                      const updated = [...data.educations];
                      updated[idx].grade = e.target.value;
                      onChange({ ...data, educations: updated });
                    }}
                    placeholder="GPA / Honors"
                    className="p-1.5 text-xs rounded border border-stone-200 bg-white"
                  />
                </div>
              </div>
            ))}
          </div>
        );

      case 'projects':
        return (
          <div className="space-y-3">
            <button
              type="button"
              onClick={addProject}
              className="w-full py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Add Project
            </button>

            {data.projects.map((proj, idx) => (
              <div key={proj.id} className="p-3 border border-stone-200 rounded-xl space-y-2 bg-stone-50/30">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-stone-700">Project #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeProject(idx)}
                    className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={proj.title}
                  onChange={(e) => {
                    const updated = [...data.projects];
                    updated[idx].title = e.target.value;
                    onChange({ ...data, projects: updated });
                  }}
                  placeholder="Project Title"
                  className="w-full p-1.5 text-xs rounded border border-stone-200 bg-white font-bold"
                />
                <input
                  type="text"
                  value={proj.link}
                  onChange={(e) => {
                    const updated = [...data.projects];
                    updated[idx].link = e.target.value;
                    onChange({ ...data, projects: updated });
                  }}
                  placeholder="Live URL / GitHub link"
                  className="w-full p-1.5 text-xs rounded border border-stone-200 bg-white"
                />
                <textarea
                  value={proj.description}
                  onChange={(e) => {
                    const updated = [...data.projects];
                    updated[idx].description = e.target.value;
                    onChange({ ...data, projects: updated });
                  }}
                  rows={2}
                  placeholder="Brief overview and outcomes"
                  className="w-full p-1.5 text-xs rounded border border-stone-200 bg-white"
                />
              </div>
            ))}
          </div>
        );

      case 'dayInLife':
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[11px] text-stone-500">
                Iconic Enhancv feature: showcase how you distribute your working hours across key focus areas!
              </p>
              <button
                type="button"
                onClick={addDayInLife}
                className="text-[10px] font-bold text-blue-600 hover:text-blue-800 shrink-0 cursor-pointer"
              >
                + Add Area
              </button>
            </div>
            {data.dayInLife.map((item, idx) => (
              <div key={item.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => {
                    const updated = [...data.dayInLife];
                    updated[idx].label = e.target.value;
                    onChange({ ...data, dayInLife: updated });
                  }}
                  className="flex-1 p-1.5 text-xs border border-stone-200 rounded-lg bg-white"
                  placeholder="e.g. Architecture & Coding"
                />
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={item.percentage}
                  onChange={(e) => {
                    const updated = [...data.dayInLife];
                    updated[idx].percentage = Number(e.target.value);
                    onChange({ ...data, dayInLife: updated });
                  }}
                  className="w-16 p-1.5 text-xs border border-stone-200 rounded-lg bg-white text-center font-bold"
                />
                <span className="text-xs font-bold text-stone-400">%</span>
                <button
                  type="button"
                  onClick={() => removeDayInLife(idx)}
                  className="p-1 text-stone-400 hover:text-red-600 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        );

      case 'strengths':
        return (
          <div className="space-y-3">
            <button
              type="button"
              onClick={addStrength}
              className="w-full py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Strength
            </button>
            {(data.strengths || []).map((str, idx) => (
              <div key={str.id} className="p-3 border border-stone-200 rounded-xl space-y-2 bg-stone-50/30">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-stone-700">Competency #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeStrength(idx)}
                    className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={str.title}
                  onChange={(e) => {
                    const updated = [...(data.strengths || [])];
                    updated[idx].title = e.target.value;
                    onChange({ ...data, strengths: updated });
                  }}
                  placeholder="Strength Title (e.g. Distributed Systems)"
                  className="w-full p-1.5 text-xs rounded border border-stone-200 bg-white font-bold"
                />
                <textarea
                  value={str.description}
                  onChange={(e) => {
                    const updated = [...(data.strengths || [])];
                    updated[idx].description = e.target.value;
                    onChange({ ...data, strengths: updated });
                  }}
                  rows={2}
                  placeholder="Context and evidence of impact"
                  className="w-full p-1.5 text-xs rounded border border-stone-200 bg-white"
                />
              </div>
            ))}
          </div>
        );

      case 'languages':
        return (
          <div className="space-y-3">
            <button
              type="button"
              onClick={addLanguage}
              className="w-full py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Language
            </button>
            {(data.languages || []).map((lang, idx) => (
              <div key={lang.id} className="p-2.5 border border-stone-200 rounded-xl flex items-center gap-2 bg-stone-50/30">
                <input
                  type="text"
                  value={lang.language}
                  onChange={(e) => {
                    const updated = [...(data.languages || [])];
                    updated[idx].language = e.target.value;
                    onChange({ ...data, languages: updated });
                  }}
                  placeholder="Language (e.g. English, Spanish)"
                  className="flex-1 p-1.5 text-xs rounded border border-stone-200 bg-white font-medium"
                />
                <input
                  type="text"
                  value={lang.fluency}
                  onChange={(e) => {
                    const updated = [...(data.languages || [])];
                    updated[idx].fluency = e.target.value;
                    onChange({ ...data, languages: updated });
                  }}
                  placeholder="Fluency (e.g. Native, Fluent)"
                  className="w-32 p-1.5 text-xs rounded border border-stone-200 bg-white"
                />
                <button
                  type="button"
                  onClick={() => removeLanguage(idx)}
                  className="p-1 text-stone-400 hover:text-red-600 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        );

      case 'certifications':
        return (
          <div className="space-y-3">
            <button
              type="button"
              onClick={addCertification}
              className="w-full py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Certification
            </button>
            {(data.certifications || []).map((cert, idx) => (
              <div key={cert.id} className="p-3 border border-stone-200 rounded-xl space-y-2 bg-stone-50/30">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-stone-700">Certificate #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeCertification(idx)}
                    className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={cert.name}
                  onChange={(e) => {
                    const updated = [...(data.certifications || [])];
                    updated[idx].name = e.target.value;
                    onChange({ ...data, certifications: updated });
                  }}
                  placeholder="Certification Name"
                  className="w-full p-1.5 text-xs rounded border border-stone-200 bg-white font-bold"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={cert.issuer}
                    onChange={(e) => {
                      const updated = [...(data.certifications || [])];
                      updated[idx].issuer = e.target.value;
                      onChange({ ...data, certifications: updated });
                    }}
                    placeholder="Issuer (e.g. AWS, Google)"
                    className="p-1.5 text-xs rounded border border-stone-200 bg-white"
                  />
                  <input
                    type="text"
                    value={cert.date}
                    onChange={(e) => {
                      const updated = [...(data.certifications || [])];
                      updated[idx].date = e.target.value;
                      onChange({ ...data, certifications: updated });
                    }}
                    placeholder="Year / Date"
                    className="p-1.5 text-xs rounded border border-stone-200 bg-white"
                  />
                </div>
              </div>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <aside className="editor-panel w-full lg:w-[460px] xl:w-[490px] shrink-0 bg-white border-r border-stone-200 flex flex-col h-full overflow-hidden no-print shadow-xs">
      {/* Top Document Mode Toggle: Resume vs Cover Letter */}
      <div className="p-2.5 border-b border-stone-200 bg-stone-50/80 shrink-0">
        <div className="bg-stone-200/80 p-1 rounded-xl flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMode('resume')}
            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              currentMode === 'resume'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-blue-600" />
            <span>Resume</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('coverLetter')}
            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              currentMode === 'coverLetter'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Mail className="w-3.5 h-3.5 text-purple-600" />
            <span>Cover Letter</span>
            <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-purple-100 text-purple-700">
              New
            </span>
          </button>
        </div>
      </div>

      {currentMode === 'coverLetter' ? (
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <CoverLetterEditor
            data={data}
            onChange={onChange}
            onSwitchToResume={() => setMode('resume')}
            onOpenDesignTab={() => {
              setMode('resume');
              setActiveTab('design');
            }}
          />
        </div>
      ) : (
        <>
          {/* Navigation Tabs */}
          <div className="flex border-b border-stone-200 bg-stone-50/70 p-1 gap-1 shrink-0 overflow-x-auto">
            <button
              onClick={() => setActiveTab('content')}
              className={`flex-1 min-w-[70px] py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'content'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <User className="w-3.5 h-3.5 text-blue-600" />
              Content
            </button>
            <button
              onClick={() => setActiveTab('skills')}
              className={`flex-1 min-w-[70px] py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'skills'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <Tag className="w-3.5 h-3.5 text-amber-500" />
              Skills
              <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800">
                {data.skills.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('design')}
              className={`flex-1 min-w-[70px] py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'design'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <Palette className="w-3.5 h-3.5 text-purple-600" />
              Templates
            </button>
            <button
              onClick={() => setActiveTab('sections')}
              className={`flex-1 min-w-[70px] py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'sections'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-emerald-600" />
              Reorder
            </button>
            <button
              onClick={() => setActiveTab('ai')}
              className={`flex-1 min-w-[70px] py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'ai'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              AI Tools
            </button>
          </div>

          {/* Main Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
        {/* ===================== TAB: CONTENT ===================== */}
        {activeTab === 'content' && (
          <div className="space-y-3">
            {/* Color-coded Resume Health & Completeness Widget */}
            <ResumeHealthWidget
              data={data}
              onNavigateSection={(sectionId) => {
                if (sectionId === 'skills') {
                  setActiveTab('skills');
                } else {
                  setActiveAccordion(sectionId);
                }
              }}
            />

            {/* Personal Details with Visual Icon Badge */}
            <div className="border border-stone-200 rounded-xl overflow-hidden bg-white shadow-2xs">
              <button
                onClick={() => toggleAccordion('personal')}
                className="w-full px-4 py-3 bg-stone-50/70 hover:bg-stone-100/70 flex items-center justify-between text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 shadow-2xs transition-transform group-hover:scale-105">
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-bold text-xs text-stone-900 group-hover:text-blue-600 transition-colors">
                    Personal Coordinates
                  </span>
                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800 uppercase tracking-wider hidden sm:inline">
                    Profile
                  </span>
                </div>
                {activeAccordion === 'personal' ? (
                  <ChevronUp className="w-4 h-4 text-stone-400 group-hover:text-stone-700" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-stone-400 group-hover:text-stone-700" />
                )}
              </button>

              {activeAccordion === 'personal' && (
                <div className="p-4 space-y-3 bg-white">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 uppercase">Full Name</label>
                      <input
                        type="text"
                        value={data.personal.name}
                        onChange={(e) => updatePersonal('name', e.target.value)}
                        className="w-full mt-1 p-2 text-xs rounded-lg border border-stone-200 focus:outline-none focus:border-blue-500 font-medium"
                        placeholder="Alex Rivera"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 uppercase">Professional Title</label>
                      <input
                        type="text"
                        value={data.personal.title}
                        onChange={(e) => updatePersonal('title', e.target.value)}
                        className="w-full mt-1 p-2 text-xs rounded-lg border border-stone-200 focus:outline-none focus:border-blue-500 font-medium"
                        placeholder="Senior Software Engineer"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 uppercase">Email</label>
                      <input
                        type="email"
                        value={data.personal.email}
                        onChange={(e) => updatePersonal('email', e.target.value)}
                        className="w-full mt-1 p-2 text-xs rounded-lg border border-stone-200 focus:outline-none focus:border-blue-500"
                        placeholder="alex@example.com"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 uppercase">Phone</label>
                      <input
                        type="text"
                        value={data.personal.phone}
                        onChange={(e) => updatePersonal('phone', e.target.value)}
                        className="w-full mt-1 p-2 text-xs rounded-lg border border-stone-200 focus:outline-none focus:border-blue-500"
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 uppercase">Location</label>
                      <input
                        type="text"
                        value={data.personal.location}
                        onChange={(e) => updatePersonal('location', e.target.value)}
                        className="w-full mt-1 p-2 text-xs rounded-lg border border-stone-200 focus:outline-none focus:border-blue-500"
                        placeholder="San Francisco, CA"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 uppercase">Portfolio / Website</label>
                      <input
                        type="text"
                        value={data.personal.website}
                        onChange={(e) => updatePersonal('website', e.target.value)}
                        className="w-full mt-1 p-2 text-xs rounded-lg border border-stone-200 focus:outline-none focus:border-blue-500"
                        placeholder="alexrivera.dev"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-stone-500 uppercase">LinkedIn</label>
                        {onOpenLinkedInImport && (
                          <button
                            type="button"
                            onClick={onOpenLinkedInImport}
                            className="text-[10px] font-bold text-[#0077B5] hover:text-[#006097] flex items-center gap-1 cursor-pointer transition-colors"
                            title="Fetch public profile details from this LinkedIn URL to auto-populate resume sections"
                          >
                            <Sparkles className="w-2.5 h-2.5" />
                            <span>Auto-Populate</span>
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={data.personal.linkedin}
                        onChange={(e) => updatePersonal('linkedin', e.target.value)}
                        className="w-full mt-1 p-2 text-xs rounded-lg border border-stone-200 focus:outline-none focus:border-blue-500"
                        placeholder="linkedin.com/in/alex"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 uppercase">GitHub</label>
                      <input
                        type="text"
                        value={data.personal.github}
                        onChange={(e) => updatePersonal('github', e.target.value)}
                        className="w-full mt-1 p-2 text-xs rounded-lg border border-stone-200 focus:outline-none focus:border-blue-500"
                        placeholder="github.com/alex"
                      />
                    </div>
                  </div>

                  {/* Photo Controls */}
                  <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="showPhotoToggle"
                        checked={data.personal.showPhoto}
                        onChange={(e) => updatePersonal('showPhoto', e.target.checked)}
                        className="rounded border-stone-300 text-blue-600 focus:ring-blue-500"
                      />
                      <label htmlFor="showPhotoToggle" className="text-xs font-semibold text-stone-700">
                        Include Profile Photo
                      </label>
                    </div>

                    {data.personal.showPhoto && (
                      <input
                        type="text"
                        value={data.personal.photoUrl}
                        onChange={(e) => updatePersonal('photoUrl', e.target.value)}
                        placeholder="Photo Image URL"
                        className="text-xs p-1.5 border border-stone-200 rounded-lg w-48 focus:outline-none focus:border-blue-500"
                      />
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Section Structure Bar */}
            <div className="bg-stone-50 border border-stone-200/80 rounded-xl p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-stone-800 flex items-center gap-1.5">
                  <ArrowUpDown className="w-3.5 h-3.5 text-blue-600" />
                  Section Flow Order
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSwapExperienceAndEducation}
                    className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-[10px] font-bold transition-all shadow-2xs cursor-pointer flex items-center gap-1"
                    title="Instantly swap Work Experience and Education order on your resume"
                  >
                    <ArrowUpDown className="w-3 h-3 text-blue-600" />
                    <span>Swap Exp ⇄ Edu</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('sections')}
                    className="text-[10px] font-bold text-stone-500 hover:text-stone-800 flex items-center gap-1 cursor-pointer"
                  >
                    <span>Board</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Live Flow Sequence Pills */}
              <div className="flex items-center gap-1 overflow-x-auto py-1 px-1.5 bg-white border border-stone-200/80 rounded-lg text-[10px] scrollbar-none">
                <span className="text-stone-400 font-semibold uppercase text-[9px] shrink-0 mr-1">Flow:</span>
                {currentSections.slice(0, 5).map((sec, idx) => (
                  <React.Fragment key={sec.id}>
                    <span className={`px-2 py-0.5 rounded-md font-bold whitespace-nowrap border shrink-0 ${
                      sec.id === 'experience'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : sec.id === 'education'
                        ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                        : 'bg-stone-50 text-stone-600 border-stone-200'
                    }`}>
                      {idx + 1}. {sec.id === 'experience' ? 'Experience' : sec.id === 'education' ? 'Education' : sec.id === 'summary' ? 'Summary' : sec.label}
                    </span>
                    {idx < 4 && <span className="text-stone-300 font-bold shrink-0">→</span>}
                  </React.Fragment>
                ))}
                {currentSections.length > 5 && (
                  <span className="text-stone-400 font-semibold text-[9px] shrink-0">+{currentSections.length - 5}</span>
                )}
              </div>

              {/* Quick Preset Buttons */}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => applyPresetOrder('experienceFirst')}
                  className="px-2 py-1 bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 rounded-md text-[10px] font-bold transition-all shadow-2xs cursor-pointer"
                  title="Preset: Professional Experience First"
                >
                  💼 Experience 1st
                </button>
                <button
                  type="button"
                  onClick={() => applyPresetOrder('educationFirst')}
                  className="px-2 py-1 bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 rounded-md text-[10px] font-bold transition-all shadow-2xs cursor-pointer"
                  title="Preset: Academic Education First (New Grads)"
                >
                  🎓 Education 1st
                </button>
                <button
                  type="button"
                  onClick={() => applyPresetOrder('skillsFirst')}
                  className="px-2 py-1 bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 rounded-md text-[10px] font-bold transition-all shadow-2xs cursor-pointer"
                  title="Preset: Skills & Tech Stack First"
                >
                  ⚡ Skills 1st
                </button>
              </div>
            </div>

            {/* Draggable & Sortable Section Accordions via dnd-kit */}
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleSectionDragStart}
              onDragEnd={handleSectionDragEnd}
            >
              <SortableContext
                items={currentSections.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-3">
                  {currentSections.map((secMeta, idx) => (
                    <SortableAccordionSection
                      key={secMeta.id}
                      section={secMeta}
                      index={idx}
                      total={currentSections.length}
                      isTwoColumn={data.design.layout !== 'single-column'}
                      isOpen={activeAccordion === secMeta.id}
                      onToggleOpen={() => toggleAccordion(secMeta.id)}
                      onMoveUp={() => moveSectionStep(idx, 'up')}
                      onMoveDown={() => moveSectionStep(idx, 'down')}
                      onToggleVisible={() => {
                        const updated = [...currentSections];
                        updated[idx] = { ...updated[idx], visible: !updated[idx].visible };
                        onChange({ ...data, sections: updated });
                      }}
                      onToggleColumn={() => {
                        const updated = [...currentSections];
                        updated[idx] = {
                          ...updated[idx],
                          column: updated[idx].column === 'main' ? 'left' : 'main',
                        };
                        onChange({ ...data, sections: updated });
                      }}
                      itemCountText={getSectionCountText(secMeta.id)}
                    >
                      {renderSectionContent(secMeta.id)}
                    </SortableAccordionSection>
                  ))}
                </div>
              </SortableContext>

              {/* Floating elevated drag token preview for smooth tactile feel */}
              <DragOverlay>
                {activeDragId ? (() => {
                  const draggedSec = currentSections.find((s) => s.id === activeDragId);
                  if (!draggedSec) return null;
                  const rank = currentSections.findIndex((s) => s.id === activeDragId) + 1;
                  return (
                    <div className="flex items-center gap-2 px-3.5 py-2.5 bg-white border-2 border-blue-500 rounded-xl shadow-2xl ring-4 ring-blue-500/20 cursor-grabbing opacity-95 text-stone-900 select-none">
                      <GripVertical className="w-4 h-4 text-blue-600" />
                      <span className="text-[10px] font-mono font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                        #{rank}
                      </span>
                      <div className="p-1 rounded-md bg-stone-50 border border-stone-200/80">
                        {getSectionIcon(draggedSec.id)}
                      </div>
                      <span className="font-bold text-xs text-stone-900">
                        {draggedSec.label}
                      </span>
                      <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 ml-auto">
                        Dragging to swap
                      </span>
                    </div>
                  );
                })() : null}
              </DragOverlay>
            </DndContext>
          </div>
        )}

        {/* ===================== TAB: SKILLS ===================== */}
        {activeTab === 'skills' && (
          <SkillsEditorSection
            data={data}
            onChange={onChange}
            accentColor={data.design.primaryColor}
          />
        )}

        {/* ===================== TAB: TEMPLATES & DESIGN ===================== */}
        {activeTab === 'design' && (
          <div className="space-y-6">
            {/* Template Selector */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-bold text-stone-800 uppercase tracking-wider">
                  Resume Templates
                </label>
                {onOpenTemplatePreview && (
                  <button
                    type="button"
                    onClick={onOpenTemplatePreview}
                    className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer hover:underline"
                  >
                    <Maximize2 className="w-3 h-3" />
                    <span>Full Gallery Previews</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {TEMPLATES.map((tmpl) => {
                  const isSelected = data.design.template === tmpl.id;
                  return (
                    <div
                      key={tmpl.id}
                      onClick={() => updateDesign('template', tmpl.id)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer relative flex flex-col justify-between ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/30 ring-2 ring-blue-500/20 shadow-xs'
                          : 'border-stone-200 hover:border-stone-300 bg-white hover:shadow-2xs'
                      }`}
                    >
                      {/* Visual layout miniature diagram */}
                      {renderTemplateCardThumb(tmpl.id)}

                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-xs text-stone-900">{tmpl.name}</span>
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                            isSelected ? 'bg-blue-100 text-blue-800' : 'bg-stone-100 text-stone-600'
                          }`}>
                            {isSelected ? 'Active' : tmpl.badge}
                          </span>
                        </div>
                        <p className="text-[10px] text-stone-500 leading-snug">{tmpl.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Color Palette */}
            <div>
              <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block mb-2.5">
                Accent Theme Color
              </label>
              <div className="grid grid-cols-4 gap-2">
                {COLOR_PRESETS.map((col) => {
                  const isSelected = data.design.primaryColor.toLowerCase() === col.hex.toLowerCase();
                  return (
                    <button
                      key={col.hex}
                      onClick={() => updateDesign('primaryColor', col.hex)}
                      className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 cursor-pointer transition-all ${
                        isSelected ? 'border-stone-900 bg-stone-50 ring-1 ring-stone-900' : 'border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full shadow-xs"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span className="text-[10px] font-semibold text-stone-700">{col.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Custom Hex Color */}
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="color"
                  value={data.design.primaryColor}
                  onChange={(e) => updateDesign('primaryColor', e.target.value)}
                  className="w-8 h-8 rounded-lg cursor-pointer border border-stone-200"
                />
                <input
                  type="text"
                  value={data.design.primaryColor}
                  onChange={(e) => updateDesign('primaryColor', e.target.value)}
                  className="p-1.5 text-xs rounded-lg border border-stone-200 font-mono w-28 uppercase"
                />
                <span className="text-xs text-stone-400">Custom Hex</span>
              </div>
            </div>

            {/* Typography with Google Fonts API & Serif / Sans-Serif Toggle */}
            <TypographyDesignControl
              design={data.design}
              onChange={(updatedDesign) => onChange({ ...data, design: updatedDesign })}
            />

            {/* Layout Mode */}
            <div>
              <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block mb-2.5">
                Column Structure
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'two-column-left', label: '2-Col (Left Sidebar)' },
                  { id: 'two-column-right', label: '2-Col (Right Sidebar)' },
                  { id: 'single-column', label: '1-Column Full' },
                ].map((l) => (
                  <button
                    key={l.id}
                    onClick={() => updateDesign('layout', l.id as LayoutMode)}
                    className={`p-2 rounded-xl border text-center text-xs font-bold transition-all cursor-pointer ${
                      data.design.layout === l.id
                        ? 'border-blue-600 bg-blue-50/40 text-blue-900'
                        : 'border-stone-200 hover:border-stone-300 bg-white text-stone-700'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Spacing Density */}
            <div>
              <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block mb-2.5">
                Page Density (Fit to 1-Page)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'compact', label: 'Compact', sub: 'Tight fit (1 page)' },
                  { id: 'normal', label: 'Balanced', sub: 'Standard spacing' },
                  { id: 'spacious', label: 'Spacious', sub: 'Generous room' },
                ].map((d) => (
                  <button
                    key={d.id}
                    onClick={() => updateDesign('density', d.id as SpacingDensity)}
                    className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                      data.design.density === d.id
                        ? 'border-blue-600 bg-blue-50/40 text-blue-900'
                        : 'border-stone-200 hover:border-stone-300 bg-white text-stone-700'
                    }`}
                  >
                    <div className="text-xs font-bold">{d.label}</div>
                    <div className="text-[10px] text-stone-500">{d.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Avatar Shape */}
            <div>
              <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block mb-2.5">
                Photo Avatar Shape
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['circle', 'rounded', 'square'].map((shape) => (
                  <button
                    key={shape}
                    onClick={() => updateDesign('avatarShape', shape as AvatarShape)}
                    className={`p-2 rounded-xl border text-center text-xs font-bold capitalize transition-all cursor-pointer ${
                      data.design.avatarShape === shape
                        ? 'border-blue-600 bg-blue-50/40 text-blue-900'
                        : 'border-stone-200 hover:border-stone-300 bg-white text-stone-700'
                    }`}
                  >
                    {shape}
                  </button>
                ))}
              </div>
            </div>

            {/* Skills Heatmap Visualization Control */}
            <div>
              <SkillsHeatmapControl
                config={data.design.skillsHeatmap}
                onChange={(cfg) => updateDesign('skillsHeatmap', cfg)}
                skills={data.skills}
                primaryColor={data.design.primaryColor}
              />
            </div>

            {/* Section Header Icons Control */}
            <div>
              <SectionIconsControl
                config={data.design.sectionIcons}
                onChange={(cfg) => updateDesign('sectionIcons', cfg)}
                primaryColor={data.design.primaryColor}
              />
            </div>

            {/* LinkedIn / Portfolio QR Code Control */}
            <div>
              <QRCodeDesignControl
                config={data.design.qrCode}
                onChange={(cfg) => updateDesign('qrCode', cfg)}
                personal={data.personal}
                primaryColor={data.design.primaryColor}
              />
            </div>

            {/* Document Watermark / Background Image */}
            <div>
              <WatermarkDesignControl
                watermark={data.design.watermark}
                primaryColor={data.design.primaryColor}
                onChange={(wm) => updateDesign('watermark', wm)}
              />
            </div>
          </div>
        )}

        {/* ===================== TAB: SECTIONS (DND-KIT REORDER) ===================== */}
        {activeTab === 'sections' && (
          <SectionReorderView
            data={data}
            onChange={onChange}
            onOpenContentTab={() => setActiveTab('content')}
          />
        )}

        {/* ===================== TAB: AI TOOLS ===================== */}
        {activeTab === 'ai' && (
          <div className="space-y-4">
            {/* ATS Score Action Card */}
            <div
              onClick={onOpenATSScore}
              className="p-4 bg-gradient-to-br from-purple-50 to-indigo-50/30 border border-purple-200 rounded-2xl cursor-pointer hover:shadow-md transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-purple-600 text-white rounded-xl shadow-xs">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-stone-900 group-hover:text-purple-700 transition-colors">
                    ATS Score & Recruiter Audit
                  </h4>
                  <p className="text-[11px] text-stone-600 mt-0.5">
                    Scan your resume against real recruitment algorithms for instant feedback.
                  </p>
                </div>
              </div>
            </div>

            {/* Smart Import Card */}
            <div
              onClick={onOpenImport}
              className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50/30 border border-blue-200 rounded-2xl cursor-pointer hover:shadow-md transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-xs">
                  <Wand2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-stone-900 group-hover:text-blue-700 transition-colors">
                    Import Existing Resume
                  </h4>
                  <p className="text-[11px] text-stone-600 mt-0.5">
                    Paste raw text or LinkedIn profile to extract details with Gemini AI.
                  </p>
                </div>
              </div>
            </div>

            {/* AI Summary Writer Card */}
            <div
              onClick={() => {
                setActiveTab('content');
                setActiveAccordion('summary');
                handleGenerateSummary();
              }}
              className="p-4 bg-white border border-stone-200 rounded-2xl cursor-pointer hover:border-purple-300 transition-all"
            >
              <h4 className="font-bold text-xs text-stone-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                AI Executive Summary Generator
              </h4>
              <p className="text-[11px] text-stone-500 mt-1">
                Generates 3 punchy, metric-backed executive summaries for your role.
              </p>
            </div>

            {/* AI Skills Suggester */}
            <div
              onClick={() => {
                setActiveTab('content');
                setActiveAccordion('skills');
                handleSuggestSkills();
              }}
              className="p-4 bg-white border border-stone-200 rounded-2xl cursor-pointer hover:border-amber-300 transition-all"
            >
              <h4 className="font-bold text-xs text-stone-900 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-amber-500" />
                AI Role-Based Skill Recommendations
              </h4>
              <p className="text-[11px] text-stone-500 mt-1">
                Find the top in-demand technical keywords that recruiters search for.
              </p>
            </div>

            {/* Live Market & Company Research Card (Google Grounded) */}
            {onOpenLiveTrends && (
              <div
                onClick={onOpenLiveTrends}
                className="p-4 bg-blue-50/60 border border-blue-200 rounded-2xl cursor-pointer hover:border-blue-400 transition-all"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs text-blue-900 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-blue-600" />
                    Live Market Intelligence
                  </h4>
                  <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">
                    Google Search
                  </span>
                </div>
                <p className="text-[11px] text-blue-700 mt-1">
                  Query live hiring requirements and company culture citations from Google Search.
                </p>
              </div>
            )}

            {/* Industry Template Library Card in AI / Content */}
            <div
              onClick={() => handleOpenContentLibrary('summary')}
              className="p-4 bg-gradient-to-r from-blue-50/70 to-indigo-50/70 border border-blue-200 rounded-2xl cursor-pointer hover:border-blue-400 transition-all shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-xs text-blue-900 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                  Industry Content Template Library
                </h4>
                <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">
                  10 Archetypes
                </span>
              </div>
              <p className="text-[11px] text-blue-700 mt-1">
                Browse 50+ pre-written summaries and experience roles with STAR bullets for your domain.
              </p>
            </div>
          </div>
        )}
      </div>
        </>
      )}

      {/* Industry Content Template Library Modal */}
      <TemplateContentLibraryModal
        isOpen={isContentLibraryOpen}
        onClose={() => setIsContentLibraryOpen(false)}
        initialTab={contentLibraryTab}
        currentRole={data.personal.title || 'Software Engineer'}
        onApplySummary={handleApplySummaryFromLibrary}
        onApplyExperience={handleApplyExperienceFromLibrary}
        accentColor={data.design.primaryColor}
      />
    </aside>
  );
};
