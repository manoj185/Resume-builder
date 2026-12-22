import React, { useState, useMemo } from 'react';
import { 
  X, 
  Check, 
  CheckCheck, 
  AlertCircle, 
  SpellCheck, 
  ArrowRight, 
  Sparkles, 
  ChevronRight,
  FileText,
  Briefcase,
  FolderGit2,
  GraduationCap
} from 'lucide-react';
import { ResumeData, ExperienceItem } from '../types';
import { 
  checkTextSpelling, 
  applyCorrection, 
  applyAllCorrections, 
  SpellcheckIssue 
} from '../utils/spellcheckEngine';

interface ResumeSpellcheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ResumeData;
  onChange: (updated: ResumeData) => void;
  accentColor?: string;
}

interface SectionIssueGroup {
  sectionId: string;
  sectionTitle: string;
  fieldLabel: string;
  originalText: string;
  issues: SpellcheckIssue[];
  updateFn: (newText: string) => void;
}

function renderAnnotatedSnippet(text: string, issues: SpellcheckIssue[]) {
  if (!text || issues.length === 0) return text;
  const elements: React.ReactNode[] = [];
  let cur = 0;
  const sorted = [...issues].sort((a, b) => a.startIndex - b.startIndex);

  sorted.forEach((iss, i) => {
    if (iss.startIndex > cur) {
      elements.push(<span key={`n-${i}`}>{text.slice(cur, iss.startIndex)}</span>);
    }
    elements.push(
      <span
        key={`err-${i}`}
        className="bg-red-100 text-red-900 font-bold px-1 rounded-xs underline decoration-red-500 decoration-wavy"
      >
        {text.slice(iss.startIndex, iss.endIndex)}
      </span>
    );
    cur = iss.endIndex;
  });

  if (cur < text.length) {
    elements.push(<span key="tail">{text.slice(cur)}</span>);
  }
  return elements;
}

export const ResumeSpellcheckModal: React.FC<ResumeSpellcheckModalProps> = ({
  isOpen,
  onClose,
  data,
  onChange,
  accentColor = '#2563eb',
}) => {
  const [fixedBanner, setFixedBanner] = useState<string | null>(null);

  // Scan all fields across the resume
  const issueGroups = useMemo<SectionIssueGroup[]>(() => {
    const groups: SectionIssueGroup[] = [];

    // 1. Professional Summary
    if (data.summary?.trim()) {
      const summaryIssues = checkTextSpelling(data.summary);
      if (summaryIssues.length > 0) {
        groups.push({
          sectionId: 'summary',
          sectionTitle: 'Professional Summary',
          fieldLabel: 'Summary Narrative',
          originalText: data.summary,
          issues: summaryIssues,
          updateFn: (newText) => onChange({ ...data, summary: newText }),
        });
      }
    }

    // 2. Experience Bullets & Positions
    data.experiences.forEach((exp, expIdx) => {
      // Check position title
      if (exp.position?.trim()) {
        const titleIssues = checkTextSpelling(exp.position);
        if (titleIssues.length > 0) {
          groups.push({
            sectionId: `exp-title-${expIdx}`,
            sectionTitle: `Experience: ${exp.position || 'Position'}`,
            fieldLabel: `Job Title (${exp.company || `Position #${expIdx + 1}`})`,
            originalText: exp.position,
            issues: titleIssues,
            updateFn: (newText) => {
              const updated = [...data.experiences];
              updated[expIdx] = { ...updated[expIdx], position: newText };
              onChange({ ...data, experiences: updated });
            },
          });
        }
      }

      // Check bullets
      exp.bullets.forEach((bullet, bIdx) => {
        if (bullet?.trim()) {
          const bulletIssues = checkTextSpelling(bullet, { isPastRole: !exp.current });
          if (bulletIssues.length > 0) {
            groups.push({
              sectionId: `exp-${expIdx}-bullet-${bIdx}`,
              sectionTitle: `Experience: ${exp.position || exp.company || `Position #${expIdx + 1}`}`,
              fieldLabel: `Bullet #${bIdx + 1}`,
              originalText: bullet,
              issues: bulletIssues,
              updateFn: (newText) => {
                const updated = [...data.experiences];
                const updatedBullets = [...updated[expIdx].bullets];
                updatedBullets[bIdx] = newText;
                updated[expIdx] = { ...updated[expIdx], bullets: updatedBullets };
                onChange({ ...data, experiences: updated });
              },
            });
          }
        }
      });
    });

    // 3. Projects
    data.projects.forEach((proj, pIdx) => {
      if (proj.description?.trim()) {
        const projIssues = checkTextSpelling(proj.description);
        if (projIssues.length > 0) {
          groups.push({
            sectionId: `proj-${pIdx}`,
            sectionTitle: `Project: ${proj.title || `Project #${pIdx + 1}`}`,
            fieldLabel: 'Project Description',
            originalText: proj.description,
            issues: projIssues,
            updateFn: (newText) => {
              const updated = [...data.projects];
              updated[pIdx] = { ...updated[pIdx], description: newText };
              onChange({ ...data, projects: updated });
            },
          });
        }
      }
    });

    return groups;
  }, [data, onChange]);

  const totalIssuesCount = useMemo(() => {
    return issueGroups.reduce((acc, g) => acc + g.issues.length, 0);
  }, [issueGroups]);

  // Fix all issues across the entire resume in one click
  const handleFixAllAcrossResume = () => {
    if (issueGroups.length === 0) return;

    let updatedSummary = data.summary;
    const updatedExperiences = data.experiences.map((exp) => ({
      ...exp,
      bullets: [...exp.bullets],
    }));
    const updatedProjects = data.projects.map((proj) => ({ ...proj }));

    // Apply summary fixes
    if (updatedSummary) {
      const sumIssues = checkTextSpelling(updatedSummary);
      updatedSummary = applyAllCorrections(updatedSummary, sumIssues);
    }

    // Apply experience fixes
    updatedExperiences.forEach((exp) => {
      if (exp.position) {
        exp.position = applyAllCorrections(exp.position, checkTextSpelling(exp.position));
      }
      exp.bullets = exp.bullets.map((b) =>
        applyAllCorrections(b, checkTextSpelling(b, { isPastRole: !exp.current }))
      );
    });

    // Apply project fixes
    updatedProjects.forEach((proj) => {
      if (proj.description) {
        proj.description = applyAllCorrections(proj.description, checkTextSpelling(proj.description));
      }
    });

    onChange({
      ...data,
      summary: updatedSummary,
      experiences: updatedExperiences,
      projects: updatedProjects,
    });

    setFixedBanner(`Fixed all ${totalIssuesCount} issues across your entire resume!`);
    setTimeout(() => setFixedBanner(null), 3500);
  };

  const handleFixSingle = (
    group: SectionIssueGroup,
    issue: SpellcheckIssue,
    replacement: string
  ) => {
    const fixedText = applyCorrection(group.originalText, issue, replacement);
    group.updateFn(fixedText);
  };

  const handleFixGroupAll = (group: SectionIssueGroup) => {
    const fixedText = applyAllCorrections(group.originalText, group.issues);
    group.updateFn(fixedText);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-stone-900/60 backdrop-blur-xs animate-fadeIn">
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-stone-200 flex flex-col w-full max-w-3xl max-h-[85vh] overflow-hidden text-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between gap-4 bg-stone-50/50 shrink-0">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-2xs shrink-0"
              style={{ backgroundColor: totalIssuesCount > 0 ? '#d97706' : '#059669' }}
            >
              <SpellCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-stone-900 tracking-tight">
                  Real-Time Resume Spellcheck
                </h3>
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                  totalIssuesCount > 0
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                }`}>
                  {totalIssuesCount === 0 ? 'All Clean' : `${totalIssuesCount} Issues`}
                </span>
              </div>
              <p className="text-xs text-stone-500">
                Detects misspellings, repeated words, punctuation spacing, and weak phrasing.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 rounded-xl transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback Alert Banner */}
        {fixedBanner && (
          <div className="px-5 py-2.5 bg-emerald-50 border-b border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2 animate-fadeIn shrink-0">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{fixedBanner}</span>
          </div>
        )}

        {/* Quick Toolbar */}
        <div className="px-5 py-3 border-b border-stone-200 bg-stone-50/30 flex items-center justify-between gap-3 shrink-0">
          <span className="text-xs text-stone-600 font-medium">
            {totalIssuesCount === 0
              ? 'No typos or grammatical errors found across your resume.'
              : `Found ${totalIssuesCount} item${totalIssuesCount === 1 ? '' : 's'} across ${issueGroups.length} resume section${issueGroups.length === 1 ? '' : 's'}.`}
          </span>

          {totalIssuesCount > 0 && (
            <button
              type="button"
              onClick={handleFixAllAcrossResume}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Fix All ({totalIssuesCount})</span>
            </button>
          )}
        </div>

        {/* Issues List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {totalIssuesCount === 0 ? (
            <div className="text-center py-12 bg-stone-50/50 rounded-2xl border border-dashed border-stone-200 p-8 space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-sm text-stone-900">Your resume is typo-free!</h4>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                All professional summary text, experience bullet points, and project descriptions passed real-time dictionary and grammar checks.
              </p>
            </div>
          ) : (
            issueGroups.map((group) => (
              <div
                key={group.sectionId}
                className="bg-white border border-stone-200 rounded-2xl p-4 shadow-2xs space-y-3"
              >
                {/* Section Header */}
                <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-2.5">
                  <div>
                    <h4 className="font-bold text-xs text-stone-900 flex items-center gap-1.5">
                      {group.sectionId === 'summary' ? (
                        <FileText className="w-3.5 h-3.5 text-blue-600" />
                      ) : (
                        <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
                      )}
                      <span>{group.sectionTitle}</span>
                    </h4>
                    <span className="text-[11px] text-stone-500 font-medium">
                      {group.fieldLabel}
                    </span>
                  </div>

                  {group.issues.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleFixGroupAll(group)}
                      className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-xs font-bold cursor-pointer transition-colors"
                    >
                      Fix {group.issues.length} Issues
                    </button>
                  )}
                </div>

                {/* Original snippet text with typos highlighted in red */}
                <p className="text-xs text-stone-800 bg-stone-50/80 p-2.5 rounded-xl border border-stone-200/80 leading-relaxed font-sans">
                  {renderAnnotatedSnippet(group.originalText, group.issues)}
                </p>

                {/* Suggestions List for this snippet */}
                <div className="space-y-1.5 pt-1">
                  {group.issues.map((issue) => {
                    const primary = issue.suggestions[0] || '';
                    return (
                      <div
                        key={issue.id}
                        className="flex items-center justify-between gap-2 p-2 bg-stone-50 rounded-xl text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span className={`text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded border ${
                            issue.type === 'spelling'
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : issue.type === 'grammar'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                          }`}>
                            {issue.type}
                          </span>

                          <span className="line-through text-stone-400 font-mono">
                            {issue.word}
                          </span>

                          <ArrowRight className="w-3 h-3 text-stone-400 shrink-0" />

                          <span className="font-bold text-emerald-700 font-mono">
                            {primary}
                          </span>

                          <span className="text-[11px] text-stone-500 truncate hidden sm:inline">
                            · {issue.message}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleFixSingle(group, issue, primary)}
                          className="px-2.5 py-1 bg-white hover:bg-emerald-50 text-emerald-700 border border-stone-200 hover:border-emerald-300 rounded-lg text-xs font-bold transition-all shadow-2xs shrink-0 cursor-pointer"
                        >
                          Replace with &ldquo;{primary}&rdquo;
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:px-5 border-t border-stone-200 bg-stone-50/50 flex items-center justify-between text-xs text-stone-500 shrink-0">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Tech acronyms, frameworks, and modern tools are whitelisted automatically.</span>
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
