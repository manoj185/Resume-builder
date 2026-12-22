import React, { useState } from 'react';
import { 
  HeartPulse, 
  CheckCircle2, 
  AlertCircle, 
  ChevronDown, 
  ChevronUp, 
  ArrowRight, 
  Sparkles,
  ShieldCheck,
  Linkedin,
  FileText,
  Briefcase,
  GraduationCap,
  Tag
} from 'lucide-react';
import { ResumeData } from '../types';

interface ResumeHealthWidgetProps {
  data: ResumeData;
  onNavigateSection?: (sectionId: string) => void;
}

interface HealthCheckItem {
  id: string;
  label: string;
  sectionId: string;
  status: 'complete' | 'warning' | 'missing';
  tip: string;
  weight: number;
}

export const ResumeHealthWidget: React.FC<ResumeHealthWidgetProps> = ({
  data,
  onNavigateSection,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Evaluate resume completeness rules
  const checks: HealthCheckItem[] = [
    {
      id: 'name-title',
      label: 'Full Name & Target Role',
      sectionId: 'personal',
      status: data.personal.name && data.personal.title ? 'complete' : 'missing',
      tip: 'Provide both your full name and job title to catch recruiter attention.',
      weight: 15,
    },
    {
      id: 'contact-info',
      label: 'Contact Coordinates',
      sectionId: 'personal',
      status: data.personal.email && (data.personal.phone || data.personal.location) ? 'complete' : 'warning',
      tip: 'Include verified email, phone, and current city/location.',
      weight: 10,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn Profile URL',
      sectionId: 'personal',
      status: data.personal.linkedin && data.personal.linkedin.trim().length > 3 ? 'complete' : 'missing',
      tip: 'Recruiters check LinkedIn for social proof and network references.',
      weight: 10,
    },
    {
      id: 'summary',
      label: 'Professional Summary',
      sectionId: 'summary',
      status: !data.summary || data.summary.trim().length === 0
        ? 'missing'
        : data.summary.trim().length < 80
        ? 'warning'
        : 'complete',
      tip: data.summary && data.summary.trim().length < 80 
        ? 'Summary is brief. Add 2–3 sentences highlighting your value proposition.'
        : 'Craft a compelling narrative linking past wins to future impact.',
      weight: 15,
    },
    {
      id: 'experience',
      label: 'Work Experience & Bullets',
      sectionId: 'experience',
      status: data.experiences.length === 0
        ? 'missing'
        : data.experiences.some((e) => e.bullets.length < 2)
        ? 'warning'
        : 'complete',
      tip: data.experiences.length === 0
        ? 'Add your most recent employment and quantifiable achievements.'
        : 'Ensure each position has at least 2 metric-driven accomplishments.',
      weight: 25,
    },
    {
      id: 'skills',
      label: 'Core Skills (5+ Target)',
      sectionId: 'skills',
      status: data.skills.length >= 5 
        ? 'complete' 
        : data.skills.length > 0 
        ? 'warning' 
        : 'missing',
      tip: `Currently ${data.skills.length} skills. ATS bots look for 8–15 targeted keywords.`,
      weight: 15,
    },
    {
      id: 'education',
      label: 'Education & Credentials',
      sectionId: 'education',
      status: data.educations.length > 0 ? 'complete' : 'missing',
      tip: 'Add your university degree, bootcamp, or academic credentials.',
      weight: 10,
    },
  ];

  // Calculate percentage
  const totalScore = checks.reduce((acc, c) => {
    if (c.status === 'complete') return acc + c.weight;
    if (c.status === 'warning') return acc + Math.round(c.weight * 0.5);
    return acc;
  }, 0);

  const missingCount = checks.filter((c) => c.status === 'missing').length;
  const warningCount = checks.filter((c) => c.status === 'warning').length;

  const getScoreTheme = (score: number) => {
    if (score >= 85) {
      return {
        bg: 'bg-emerald-500',
        text: 'text-emerald-700',
        lightBg: 'bg-emerald-50',
        border: 'border-emerald-200',
        label: 'Strong & Recruiter-Ready',
      };
    }
    if (score >= 65) {
      return {
        bg: 'bg-blue-500',
        text: 'text-blue-700',
        lightBg: 'bg-blue-50',
        border: 'border-blue-200',
        label: 'Good Baseline',
      };
    }
    if (score >= 45) {
      return {
        bg: 'bg-amber-500',
        text: 'text-amber-700',
        lightBg: 'bg-amber-50',
        border: 'border-amber-200',
        label: 'Needs Key Details',
      };
    }
    return {
      bg: 'bg-rose-500',
      text: 'text-rose-700',
      lightBg: 'bg-rose-50',
      border: 'border-rose-200',
      label: 'Incomplete Draft',
    };
  };

  const theme = getScoreTheme(totalScore);

  return (
    <div className={`rounded-xl border transition-all ${theme.border} ${theme.lightBg} p-3 select-none mb-3`}>
      {/* Top Header Bar */}
      <div 
        className="flex items-center justify-between cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg bg-white shadow-2xs ${theme.text}`}>
            <HeartPulse className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-stone-900">Resume Health</span>
              <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded-full font-mono ${theme.text} bg-white border ${theme.border}`}>
                {totalScore}%
              </span>
            </div>
            <p className="text-[10px] text-stone-500 font-medium">
              {theme.label} · {missingCount > 0 ? `${missingCount} missing` : 'All core sections present'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Circular Progress Bar Mini */}
          <div className="w-16 h-1.5 bg-stone-200 rounded-full overflow-hidden shrink-0">
            <div 
              className={`h-full transition-all duration-500 ${theme.bg}`}
              style={{ width: `${totalScore}%` }}
            />
          </div>

          <button
            type="button"
            className="p-1 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-white/60 transition-colors"
            title={isExpanded ? 'Collapse health checklist' : 'Expand health checklist'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expandable Checklist Details */}
      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-stone-200/60 space-y-2 animate-fadeIn">
          <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center justify-between">
            <span>Completeness Checklist</span>
            <span>Click item to jump</span>
          </div>

          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
            {checks.map((item) => (
              <div
                key={item.id}
                onClick={() => onNavigateSection?.(item.sectionId)}
                className={`p-2 rounded-lg bg-white border text-xs flex items-center justify-between gap-2 transition-all cursor-pointer group ${
                  item.status === 'complete'
                    ? 'border-stone-200/80 hover:border-emerald-300'
                    : item.status === 'warning'
                    ? 'border-amber-200 bg-amber-50/30 hover:border-amber-400'
                    : 'border-rose-200 bg-rose-50/30 hover:border-rose-400'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {item.status === 'complete' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ) : item.status === 'warning' ? (
                    <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <span className="font-semibold text-stone-800 block truncate group-hover:text-blue-600">
                      {item.label}
                    </span>
                    <span className="text-[10px] text-stone-400 block truncate font-normal">
                      {item.tip}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-1">
                  <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                    item.status === 'complete'
                      ? 'bg-emerald-100 text-emerald-800'
                      : item.status === 'warning'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}>
                    {item.status}
                  </span>
                  <ArrowRight className="w-3 h-3 text-stone-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
