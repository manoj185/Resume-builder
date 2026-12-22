import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Loader2,
  Check,
  AlertCircle,
  Briefcase,
  GraduationCap,
  Wrench,
  User,
  ArrowRight,
  ExternalLink,
  Copy,
  FileUp,
  RefreshCw
} from 'lucide-react';
import { ResumeData, ExperienceItem, EducationItem, SkillItem } from '../types';
import { SAMPLE_RESUMES } from '../data/sampleResumes';

interface LinkedInImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentResume: ResumeData;
  onApplyResume: (updatedResume: ResumeData) => void;
  defaultUrl?: string;
  onSwitchToManualImport?: () => void;
}

export const LinkedInImportModal: React.FC<LinkedInImportModalProps> = ({
  isOpen,
  onClose,
  currentResume,
  onApplyResume,
  defaultUrl = '',
  onSwitchToManualImport,
}) => {
  const [url, setUrl] = useState(defaultUrl || currentResume.personal?.linkedin || '');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [fallbackSuggestion, setFallbackSuggestion] = useState<string | null>(null);
  const [parsedProfile, setParsedProfile] = useState<any | null>(null);
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('replace');

  if (!isOpen) return null;

  const handleFetchProfile = async (targetUrl?: string) => {
    const urlToFetch = (targetUrl || url).trim();
    if (!urlToFetch) {
      setError('Please enter a LinkedIn profile URL (e.g. https://www.linkedin.com/in/username)');
      return;
    }

    setLoading(true);
    setError(null);
    setFallbackSuggestion(null);
    setParsedProfile(null);
    setLoadingStep('Connecting to public LinkedIn profile...');

    try {
      // Step feedback
      const stepTimer = setTimeout(() => {
        setLoadingStep('Extracting public experience, education, skills, and headline...');
      }, 1500);

      const res = await fetch('/api/ai/parse-linkedin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlToFetch }),
      });

      clearTimeout(stepTimer);

      const result = await res.json();

      if (!res.ok || !result.success) {
        setError(result.error || 'Could not fetch public profile from LinkedIn.');
        if (result.suggestion) {
          setFallbackSuggestion(result.suggestion);
        }
        if (result.data) {
          // Partial data was extracted
          setParsedProfile(result.data);
        }
        setLoading(false);
        return;
      }

      setParsedProfile(result.data);
      setLoading(false);
    } catch (err: any) {
      console.error('LinkedIn parse error:', err);
      setError(err.message || 'Network error while attempting to fetch LinkedIn profile.');
      setLoading(false);
    }
  };

  const handleApplyToResume = () => {
    if (!parsedProfile) return;

    const base = importMode === 'replace' ? SAMPLE_RESUMES.softwareEngineer : currentResume;

    // Build new experience items
    const parsedExperiences: ExperienceItem[] = Array.isArray(parsedProfile.experiences) && parsedProfile.experiences.length > 0
      ? parsedProfile.experiences.map((exp: any, i: number) => ({
          id: exp.id || `exp-li-${Date.now()}-${i}`,
          company: exp.company || 'Company Name',
          position: exp.position || 'Professional Title',
          location: exp.location || '',
          startDate: exp.startDate || '2020',
          endDate: exp.endDate || 'Present',
          current: exp.current || exp.endDate?.toLowerCase()?.includes('present') || false,
          bullets: Array.isArray(exp.bullets) && exp.bullets.length > 0 
            ? exp.bullets 
            : ['Led key initiatives and delivered measurable business impact.'],
        }))
      : [];

    // Build new education items
    const parsedEducations: EducationItem[] = Array.isArray(parsedProfile.educations) && parsedProfile.educations.length > 0
      ? parsedProfile.educations.map((edu: any, i: number) => ({
          id: edu.id || `edu-li-${Date.now()}-${i}`,
          school: edu.school || 'University',
          degree: edu.degree || 'Degree / Major',
          location: edu.location || '',
          startDate: edu.startDate || '2016',
          endDate: edu.endDate || '2020',
          grade: edu.grade || '',
        }))
      : [];

    // Build new skills items
    const parsedSkills: SkillItem[] = Array.isArray(parsedProfile.skills) && parsedProfile.skills.length > 0
      ? parsedProfile.skills.map((s: any, i: number) => ({
          id: s.id || `sk-li-${Date.now()}-${i}`,
          name: typeof s === 'string' ? s : s.name || 'Professional Skill',
          level: s.level || 4,
          category: s.category || 'Core Competency',
        }))
      : [];

    let updatedResume: ResumeData;

    if (importMode === 'replace') {
      updatedResume = {
        ...base,
        id: `resume-li-${Date.now()}`,
        name: `${parsedProfile.personal?.name || 'LinkedIn Candidate'} - Resume`,
        updatedAt: new Date().toISOString(),
        personal: {
          ...base.personal,
          name: parsedProfile.personal?.name || currentResume.personal.name || 'Candidate',
          title: parsedProfile.personal?.title || currentResume.personal.title || 'Professional',
          email: parsedProfile.personal?.email || currentResume.personal.email || '',
          phone: parsedProfile.personal?.phone || currentResume.personal.phone || '',
          location: parsedProfile.personal?.location || currentResume.personal.location || '',
          linkedin: parsedProfile.personal?.linkedin || url || currentResume.personal.linkedin || '',
        },
        summary: parsedProfile.summary || currentResume.summary || base.summary,
        experiences: parsedExperiences.length > 0 ? parsedExperiences : base.experiences,
        educations: parsedEducations.length > 0 ? parsedEducations : base.educations,
        skills: parsedSkills.length > 0 ? parsedSkills : base.skills,
        languages: Array.isArray(parsedProfile.languages) && parsedProfile.languages.length > 0
          ? parsedProfile.languages.map((l: any, i: number) => ({
              id: `lang-li-${i}`,
              language: l.language || 'English',
              fluency: l.fluency || 'Professional',
              level: 4,
            }))
          : base.languages,
        certifications: Array.isArray(parsedProfile.certifications) && parsedProfile.certifications.length > 0
          ? parsedProfile.certifications.map((c: any, i: number) => ({
              id: `cert-li-${i}`,
              name: c.name || 'Certification',
              issuer: c.issuer || 'Authority',
              date: c.date || '2023',
            }))
          : base.certifications,
      };
    } else {
      // Merge mode
      updatedResume = {
        ...currentResume,
        updatedAt: new Date().toISOString(),
        personal: {
          ...currentResume.personal,
          name: parsedProfile.personal?.name || currentResume.personal.name,
          title: parsedProfile.personal?.title || currentResume.personal.title,
          location: parsedProfile.personal?.location || currentResume.personal.location,
          linkedin: parsedProfile.personal?.linkedin || url || currentResume.personal.linkedin,
        },
        summary: parsedProfile.summary || currentResume.summary,
        experiences: [...parsedExperiences, ...currentResume.experiences],
        educations: [...parsedEducations, ...currentResume.educations],
        skills: [...parsedSkills, ...currentResume.skills],
      };
    }

    onApplyResume(updatedResume);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0077B5]/10 text-[#0077B5] flex items-center justify-center font-bold text-lg shadow-xs">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.64a1.66 1.66 0 0 0-1.66 1.66 1.66 1.66 0 0 0 1.66 1.66 1.66 1.66 0 0 0 1.66-1.66c0-.92-.74-1.66-1.66-1.66Z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <span>Fetch from LinkedIn URL</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-semibold uppercase tracking-wider">
                  AI Grounded
                </span>
              </h2>
              <p className="text-xs text-stone-500">
                Auto-populate experience, education, headline, and skills from any public LinkedIn profile
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Input field card */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-stone-700 block">
              Enter Public LinkedIn Profile URL or Username
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !loading && handleFetchProfile()}
                  placeholder="https://www.linkedin.com/in/username"
                  className="w-full pl-3 pr-3 py-2.5 text-xs font-medium border border-stone-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#0077B5] bg-white shadow-2xs"
                />
              </div>
              <button
                onClick={() => handleFetchProfile()}
                disabled={loading}
                className="px-5 py-2.5 bg-[#0077B5] hover:bg-[#006097] text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>{loading ? 'Fetching...' : 'Fetch Profile'}</span>
              </button>
            </div>

            {/* Quick example handles */}
            <div className="flex items-center gap-2 pt-1 text-[11px] text-stone-500">
              <span className="text-stone-400">Try public profiles:</span>
              <button
                type="button"
                onClick={() => {
                  setUrl('https://www.linkedin.com/in/satyanadella');
                  handleFetchProfile('https://www.linkedin.com/in/satyanadella');
                }}
                className="px-2 py-0.5 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-700 font-mono text-[10px] transition-colors cursor-pointer"
              >
                satyanadella
              </button>
              <button
                type="button"
                onClick={() => {
                  setUrl('https://www.linkedin.com/in/williamhgates');
                  handleFetchProfile('https://www.linkedin.com/in/williamhgates');
                }}
                className="px-2 py-0.5 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-700 font-mono text-[10px] transition-colors cursor-pointer"
              >
                williamhgates
              </button>
            </div>
          </div>

          {/* Loading Animation */}
          {loading && (
            <div className="py-8 px-6 bg-blue-50/50 border border-blue-100 rounded-2xl flex flex-col items-center justify-center text-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#0077B5]" />
              <div className="space-y-1">
                <p className="text-xs font-bold text-stone-800">{loadingStep || 'Querying LinkedIn Profile...'}</p>
                <p className="text-[11px] text-stone-500">
                  Synthesizing work history, degrees, and competencies with Gemini
                </p>
              </div>
            </div>
          )}

          {/* Error / Fallback Guidance */}
          {error && !loading && (
            <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl space-y-2 text-xs">
              <div className="flex items-center gap-2 text-amber-900 font-bold">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{error}</span>
              </div>
              {fallbackSuggestion && (
                <p className="text-[11px] text-amber-800 leading-relaxed pl-6">
                  {fallbackSuggestion}
                </p>
              )}
              {onSwitchToManualImport && (
                <div className="pl-6 pt-1">
                  <button
                    onClick={() => {
                      onClose();
                      onSwitchToManualImport();
                    }}
                    className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileUp className="w-3.5 h-3.5" />
                    <span>Open PDF / Document Upload Tab</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Parsed Profile Preview */}
          {parsedProfile && !loading && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
              <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-stone-900">
                        {parsedProfile.personal?.name || 'Profile Extracted'}
                      </h3>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold">
                        Ready to Apply
                      </span>
                    </div>
                    <p className="text-xs font-medium text-stone-600">
                      {parsedProfile.personal?.title || 'Professional Title'}
                    </p>
                    {parsedProfile.personal?.location && (
                      <p className="text-[11px] text-stone-400">
                        📍 {parsedProfile.personal.location}
                      </p>
                    )}
                  </div>
                  {parsedProfile.personal?.linkedin && (
                    <a
                      href={parsedProfile.personal.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-stone-400 hover:text-[#0077B5] p-1.5 rounded-lg hover:bg-white transition-colors"
                      title="Open profile in new tab"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>

                {parsedProfile.summary && (
                  <div className="p-2.5 bg-white rounded-xl border border-stone-200 text-[11px] text-stone-600 leading-relaxed italic">
                    &quot;{parsedProfile.summary}&quot;
                  </div>
                )}

                {/* Section breakdown metrics */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="p-2.5 bg-white rounded-xl border border-stone-200 text-center">
                    <div className="flex items-center justify-center gap-1 text-[#0077B5] mb-1">
                      <Briefcase className="w-3.5 h-3.5" />
                      <span className="text-xs font-bold">
                        {Array.isArray(parsedProfile.experiences) ? parsedProfile.experiences.length : 0}
                      </span>
                    </div>
                    <span className="text-[10px] text-stone-500">Experiences</span>
                  </div>

                  <div className="p-2.5 bg-white rounded-xl border border-stone-200 text-center">
                    <div className="flex items-center justify-center gap-1 text-emerald-600 mb-1">
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span className="text-xs font-bold">
                        {Array.isArray(parsedProfile.educations) ? parsedProfile.educations.length : 0}
                      </span>
                    </div>
                    <span className="text-[10px] text-stone-500">Educations</span>
                  </div>

                  <div className="p-2.5 bg-white rounded-xl border border-stone-200 text-center">
                    <div className="flex items-center justify-center gap-1 text-amber-600 mb-1">
                      <Wrench className="w-3.5 h-3.5" />
                      <span className="text-xs font-bold">
                        {Array.isArray(parsedProfile.skills) ? parsedProfile.skills.length : 0}
                      </span>
                    </div>
                    <span className="text-[10px] text-stone-500">Skills</span>
                  </div>
                </div>

                {/* Experience preview list */}
                {Array.isArray(parsedProfile.experiences) && parsedProfile.experiences.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[11px] font-bold text-stone-600 block">Extracted Roles:</span>
                    <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                      {parsedProfile.experiences.map((exp: any, i: number) => (
                        <div key={i} className="p-2 bg-white rounded-lg border border-stone-100 text-xs flex items-center justify-between">
                          <div>
                            <span className="font-bold text-stone-800">{exp.position}</span>
                            <span className="text-stone-400 mx-1.5">•</span>
                            <span className="text-stone-600">{exp.company}</span>
                          </div>
                          <span className="text-[10px] text-stone-400 font-mono">
                            {exp.startDate} - {exp.endDate}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Import mode options */}
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-center justify-between">
                <span className="text-xs font-bold text-stone-700">Application Mode:</span>
                <div className="flex gap-2">
                  <label className="flex items-center gap-1.5 text-xs text-stone-700 cursor-pointer">
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'replace'}
                      onChange={() => setImportMode('replace')}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span>Replace Entire Resume</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-stone-700 cursor-pointer">
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'merge'}
                      onChange={() => setImportMode('merge')}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span>Merge into Current</span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-stone-100 bg-stone-50/60 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-stone-600 hover:text-stone-900 rounded-xl hover:bg-stone-200/50 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          {parsedProfile ? (
            <button
              onClick={handleApplyToResume}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Auto-Populate Resume Sections</span>
            </button>
          ) : (
            <button
              onClick={() => handleFetchProfile()}
              disabled={loading || !url.trim()}
              className="px-5 py-2.5 bg-[#0077B5] hover:bg-[#006097] text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>Fetch & Preview</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
