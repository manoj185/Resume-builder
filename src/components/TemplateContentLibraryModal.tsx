import React, { useState, useMemo } from 'react';
import { 
  X, 
  Check, 
  Search, 
  Copy, 
  Plus, 
  Sparkles, 
  Briefcase, 
  FileText, 
  Code, 
  Brain, 
  Compass, 
  Palette, 
  Shield, 
  TrendingUp, 
  Target, 
  DollarSign, 
  Activity, 
  Building2,
  ArrowRight,
  BookOpen
} from 'lucide-react';
import { 
  INDUSTRY_ARCHETYPES, 
  IndustryArchetype, 
  SummaryTemplate, 
  ExperiencePositionTemplate,
  getRecommendedArchetype 
} from '../data/contentTemplates';
import { ExperienceItem } from '../types';

interface TemplateContentLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'summary' | 'experience';
  currentRole?: string;
  onApplySummary: (summaryText: string, mode: 'replace' | 'append') => void;
  onApplyExperience: (position: ExperienceItem) => void;
  accentColor?: string;
}

export const TemplateContentLibraryModal: React.FC<TemplateContentLibraryModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'summary',
  currentRole = '',
  onApplySummary,
  onApplyExperience,
  accentColor = '#2563eb',
}) => {
  const [activeTab, setActiveTab] = useState<'summary' | 'experience'>(initialTab);
  const [selectedArchetypeId, setSelectedArchetypeId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [appliedFeedback, setAppliedFeedback] = useState<string | null>(null);

  // Sync tab with initialTab when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      // Pre-select recommended archetype if matches current role
      if (currentRole) {
        const recommended = getRecommendedArchetype(currentRole);
        if (recommended) {
          setSelectedArchetypeId(recommended.id);
        }
      }
    }
  }, [isOpen, initialTab, currentRole]);

  const recommendedArchetype = useMemo(() => {
    return getRecommendedArchetype(currentRole);
  }, [currentRole]);

  // Filter summaries based on selected archetype and search query
  const filteredSummaries = useMemo<SummaryTemplate[]>(() => {
    let list: SummaryTemplate[] = [];
    if (selectedArchetypeId === 'all') {
      INDUSTRY_ARCHETYPES.forEach((arch) => {
        list.push(...arch.summaries);
      });
    } else {
      const arch = INDUSTRY_ARCHETYPES.find((a) => a.id === selectedArchetypeId);
      if (arch) list = [...arch.summaries];
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (s) =>
          s.text.toLowerCase().includes(q) ||
          s.archetypeName.toLowerCase().includes(q) ||
          s.style.toLowerCase().includes(q) ||
          s.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    return list;
  }, [selectedArchetypeId, searchQuery]);

  // Filter experiences based on selected archetype and search query
  const filteredExperiences = useMemo<ExperiencePositionTemplate[]>(() => {
    let list: ExperiencePositionTemplate[] = [];
    if (selectedArchetypeId === 'all') {
      INDUSTRY_ARCHETYPES.forEach((arch) => {
        list.push(...arch.experiences);
      });
    } else {
      const arch = INDUSTRY_ARCHETYPES.find((a) => a.id === selectedArchetypeId);
      if (arch) list = [...arch.experiences];
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (exp) =>
          exp.position.toLowerCase().includes(q) ||
          exp.company.toLowerCase().includes(q) ||
          exp.archetypeName.toLowerCase().includes(q) ||
          exp.bullets.some((b) => b.toLowerCase().includes(q)) ||
          exp.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    return list;
  }, [selectedArchetypeId, searchQuery]);

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleApplySummaryText = (text: string, mode: 'replace' | 'append') => {
    onApplySummary(text, mode);
    setAppliedFeedback(mode === 'replace' ? 'Summary replaced successfully!' : 'Summary appended successfully!');
    setTimeout(() => setAppliedFeedback(null), 3000);
  };

  const handleApplyExperiencePosition = (template: ExperiencePositionTemplate) => {
    const newPosition: ExperienceItem = {
      id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      position: template.position,
      company: template.company,
      location: template.location,
      startDate: template.startDate,
      endDate: template.endDate,
      current: template.current,
      bullets: [...template.bullets],
    };
    onApplyExperience(newPosition);
    setAppliedFeedback(`Added "${template.position}" to Work Experience!`);
    setTimeout(() => setAppliedFeedback(null), 3000);
  };

  const renderArchetypeIcon = (iconName: string, className = "w-3.5 h-3.5") => {
    switch (iconName) {
      case 'code':
        return <Code className={className} />;
      case 'brain':
        return <Brain className={className} />;
      case 'compass':
        return <Compass className={className} />;
      case 'palette':
        return <Palette className={className} />;
      case 'shield':
        return <Shield className={className} />;
      case 'trending-up':
        return <TrendingUp className={className} />;
      case 'target':
        return <Target className={className} />;
      case 'dollar-sign':
        return <DollarSign className={className} />;
      case 'activity':
        return <Activity className={className} />;
      default:
        return <Building2 className={className} />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-stone-900/60 backdrop-blur-xs animate-fadeIn">
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-stone-200 flex flex-col w-full max-w-5xl h-[90vh] max-h-[850px] overflow-hidden text-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between gap-4 bg-stone-50/50 shrink-0">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-2xs shrink-0"
              style={{ backgroundColor: accentColor }}
            >
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-stone-900 tracking-tight">
                  Industry Template Library
                </h3>
                <span className="text-[11px] font-semibold text-stone-500">
                  Pre-Written & ATS-Vetted
                </span>
              </div>
              <p className="text-xs text-stone-500 line-clamp-1">
                Select high-impact professional summaries and work experience roles curated for modern hiring benchmarks.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 rounded-xl transition-colors cursor-pointer"
            title="Close Library"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback Alert Banner */}
        {appliedFeedback && (
          <div className="px-5 py-2.5 bg-emerald-50 border-b border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2 animate-fadeIn shrink-0">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{appliedFeedback}</span>
          </div>
        )}

        {/* Section Navigation & Search Toolbar */}
        <div className="p-3 sm:px-5 border-b border-stone-200 bg-white flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
          {/* Main Mode Tabs */}
          <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl self-start">
            <button
              type="button"
              onClick={() => setActiveTab('summary')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'summary'
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-blue-600" />
              <span>Professional Summaries</span>
              <span className="text-[10px] text-stone-400 font-normal">
                ({filteredSummaries.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('experience')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'experience'
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
              <span>Experience Roles</span>
              <span className="text-[10px] text-stone-400 font-normal">
                ({filteredExperiences.length})
              </span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by keyword, tool, or metric..."
              className="w-full pl-8 pr-8 py-1.5 text-xs rounded-xl border border-stone-200 bg-stone-50/70 focus:bg-white focus:outline-none focus:border-stone-400 font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Content Body: Sidebar Archetype Filter + Main Cards Grid */}
        <div className="flex-1 flex overflow-hidden">
          {/* Industry Archetype Left Navigation */}
          <div className="w-56 border-r border-stone-200 bg-stone-50/40 p-3 overflow-y-auto space-y-1 shrink-0 hidden md:block">
            <div className="text-[10px] font-bold text-stone-400 uppercase tracking-wider px-2 py-1 mb-1">
              Industry Archetypes
            </div>

            <button
              type="button"
              onClick={() => setSelectedArchetypeId('all')}
              className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                selectedArchetypeId === 'all'
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <span>All Industries</span>
              <span className="text-[10px] opacity-70">30+</span>
            </button>

            {INDUSTRY_ARCHETYPES.map((arch) => {
              const isSelected = selectedArchetypeId === arch.id;
              const isRecommended = recommendedArchetype.id === arch.id && currentRole;

              return (
                <button
                  key={arch.id}
                  type="button"
                  onClick={() => setSelectedArchetypeId(arch.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer flex flex-col gap-0.5 ${
                    isSelected
                      ? 'bg-stone-900 text-white font-semibold'
                      : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="flex items-center gap-1.5 truncate">
                      {renderArchetypeIcon(
                        arch.iconName,
                        isSelected ? 'w-3.5 h-3.5 text-white' : 'w-3.5 h-3.5 text-stone-500'
                      )}
                      <span className="truncate">{arch.name}</span>
                    </span>
                  </div>

                  {isRecommended && (
                    <span className="text-[9px] font-bold text-amber-500 mt-0.5 flex items-center gap-0.5">
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>Matches Job Title</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Cards Grid Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-stone-100/40">
            {/* Mobile Archetype horizontal selector */}
            <div className="md:hidden mb-4 flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              <button
                type="button"
                onClick={() => setSelectedArchetypeId('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  selectedArchetypeId === 'all'
                    ? 'bg-stone-900 text-white'
                    : 'bg-white border border-stone-200 text-stone-700'
                }`}
              >
                All Industries
              </button>
              {INDUSTRY_ARCHETYPES.map((arch) => (
                <button
                  key={arch.id}
                  type="button"
                  onClick={() => setSelectedArchetypeId(arch.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                    selectedArchetypeId === arch.id
                      ? 'bg-stone-900 text-white font-semibold'
                      : 'bg-white border border-stone-200 text-stone-700'
                  }`}
                >
                  {arch.name}
                </button>
              ))}
            </div>

            {/* TAB 1: PROFESSIONAL SUMMARIES */}
            {activeTab === 'summary' && (
              <div className="space-y-4">
                {filteredSummaries.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-2xl border border-stone-200 p-6">
                    <FileText className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-stone-700">No summaries match your search</p>
                    <p className="text-xs text-stone-400 mt-1">Try clearing your search query or selecting &quot;All Industries&quot;.</p>
                  </div>
                ) : (
                  filteredSummaries.map((sum) => {
                    const isCopied = copiedId === sum.id;
                    const wordCount = sum.text.trim().split(/\s+/).length;

                    return (
                      <div
                        key={sum.id}
                        className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 shadow-2xs hover:border-stone-300 transition-all space-y-3"
                      >
                        {/* Header: Archetype name & Style */}
                        <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-stone-900">{sum.archetypeName}</span>
                            <span className="text-stone-300" aria-hidden="true">·</span>
                            <span className="text-stone-500 font-medium">{sum.style}</span>
                          </div>

                          <div className="flex items-center gap-2 text-[11px] text-stone-400">
                            <span>{wordCount} words</span>
                            <span aria-hidden="true">·</span>
                            <span>{sum.text.length} chars</span>
                          </div>
                        </div>

                        {/* Summary text */}
                        <p className="text-xs sm:text-[13px] text-stone-800 leading-relaxed font-normal bg-stone-50/50 p-3 rounded-xl border border-stone-100">
                          {sum.text}
                        </p>

                        {/* Tags & Action Buttons */}
                        <div className="flex items-center justify-between gap-3 pt-1 flex-wrap">
                          {/* Unboxed Metadata Tags */}
                          <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-stone-500 font-medium">
                            <span className="text-stone-400">Keywords:</span>
                            {sum.tags.map((t, idx) => (
                              <React.Fragment key={t}>
                                <span>{t}</span>
                                {idx < sum.tags.length - 1 && <span className="text-stone-300">/</span>}
                              </React.Fragment>
                            ))}
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopyText(sum.text, sum.id)}
                              className="px-2.5 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                              title="Copy to clipboard"
                            >
                              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{isCopied ? 'Copied' : 'Copy'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleApplySummaryText(sum.text, 'append')}
                              className="px-2.5 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                              title="Append to existing summary"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Append</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleApplySummaryText(sum.text, 'replace')}
                              className="px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                              title="Use this template as your summary"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                              <span>Use Template</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* TAB 2: WORK EXPERIENCE ROLES */}
            {activeTab === 'experience' && (
              <div className="space-y-4">
                {filteredExperiences.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-2xl border border-stone-200 p-6">
                    <Briefcase className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-stone-700">No experience roles match your search</p>
                    <p className="text-xs text-stone-400 mt-1">Try clearing your search query or selecting &quot;All Industries&quot;.</p>
                  </div>
                ) : (
                  filteredExperiences.map((exp) => {
                    const isCopied = copiedId === exp.id;
                    const combinedBulletsText = exp.bullets.map((b) => `• ${b}`).join('\n');

                    return (
                      <div
                        key={exp.id}
                        className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 shadow-2xs hover:border-stone-300 transition-all space-y-3.5"
                      >
                        {/* Role Title & Organization */}
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-xs text-stone-500 font-semibold mb-0.5">
                              {exp.archetypeName}
                            </div>
                            <h4 className="text-sm sm:text-base font-bold text-stone-900 tracking-tight">
                              {exp.position}
                            </h4>
                            <div className="text-xs text-stone-600 font-medium mt-0.5 flex items-center gap-1.5">
                              <span>{exp.company}</span>
                              <span className="text-stone-300" aria-hidden="true">·</span>
                              <span>{exp.location}</span>
                              <span className="text-stone-300" aria-hidden="true">·</span>
                              <span>{exp.startDate} – {exp.endDate}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleCopyText(combinedBulletsText, exp.id)}
                              className="px-2.5 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                              title="Copy bullets to clipboard"
                            >
                              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{isCopied ? 'Copied' : 'Copy Bullets'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleApplyExperiencePosition(exp)}
                              className="px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                              title="Add this position to your resume"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>+ Add Position to Resume</span>
                            </button>
                          </div>
                        </div>

                        {/* STAR Impact Bullets */}
                        <div className="bg-stone-50/60 rounded-xl p-3 sm:p-4 border border-stone-100 space-y-2">
                          <div className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                            STAR-Format Impact Bullets ({exp.bullets.length})
                          </div>
                          <ul className="space-y-1.5">
                            {exp.bullets.map((bullet, bIdx) => (
                              <li key={bIdx} className="text-xs text-stone-800 flex items-start gap-2 leading-relaxed">
                                <span className="text-blue-600 font-bold shrink-0 mt-0.5">•</span>
                                <span className="flex-1">{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Tags */}
                        <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-stone-500 font-medium pt-0.5">
                          <span className="text-stone-400">Core Focus:</span>
                          {exp.tags.map((t, idx) => (
                            <React.Fragment key={t}>
                              <span>{t}</span>
                              {idx < exp.tags.length - 1 && <span className="text-stone-300">/</span>}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 sm:px-5 border-t border-stone-200 bg-stone-50/50 flex items-center justify-between text-xs text-stone-500 shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Templates are pre-populated with quantified STAR metrics and ATS keywords.</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-stone-200 hover:bg-stone-300 text-stone-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
