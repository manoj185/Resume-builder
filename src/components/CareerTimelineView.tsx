import React, { useState, useMemo } from 'react';
import { 
  Briefcase, 
  GraduationCap, 
  Calendar, 
  MapPin, 
  Building2, 
  ChevronRight, 
  Sparkles, 
  Clock, 
  ArrowUpRight, 
  Award, 
  CheckCircle2, 
  TrendingUp, 
  Layers, 
  Filter, 
  FileText,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { ResumeData, ExperienceItem, EducationItem } from '../types';
import { resolveTypography } from '../utils/googleFonts';

interface CareerTimelineViewProps {
  data: ResumeData;
  scale?: number;
  onClose?: () => void;
}

interface TimelineEvent {
  id: string;
  type: 'experience' | 'education';
  title: string;
  organization: string;
  location?: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  durationText?: string;
  details: string[];
  tags?: string[];
  sortYear: number;
}

// Helper to parse dates like "Jan 2023", "2023", "01/2023", "Present"
function parseYearMonth(dateStr: string): { year: number; month: number } {
  if (!dateStr || dateStr.toLowerCase() === 'present') {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  }

  const clean = dateStr.trim();
  const yearMatch = clean.match(/\b(19\d{2}|20\d{2})\b/);
  const year = yearMatch ? parseInt(yearMatch[1], 10) : 2020;

  const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const lower = clean.toLowerCase();
  let month = 0;
  for (let i = 0; i < monthNames.length; i++) {
    if (lower.includes(monthNames[i])) {
      month = i;
      break;
    }
  }

  return { year, month };
}

// Compute human-readable duration e.g. "2 yrs 4 mos"
function calculateDuration(startStr: string, endStr: string, isCurrent: boolean): string {
  const start = parseYearMonth(startStr);
  const end = isCurrent || endStr.toLowerCase() === 'present' 
    ? { year: new Date().getFullYear(), month: new Date().getMonth() }
    : parseYearMonth(endStr);

  const totalMonths = (end.year - start.year) * 12 + (end.month - start.month) + 1;
  if (totalMonths <= 0) return '';

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  if (years > 0 && months > 0) {
    return `${years} yr${years > 1 ? 's' : ''} ${months} mo${months > 1 ? 's' : ''}`;
  } else if (years > 0) {
    return `${years} yr${years > 1 ? 's' : ''}`;
  } else {
    return `${months} mo${months > 1 ? 's' : ''}`;
  }
}

export const CareerTimelineView: React.FC<CareerTimelineViewProps> = ({
  data,
  scale = 1,
  onClose,
}) => {
  const { personal, experiences = [], educations = [], design } = data;
  const primaryColor = design.primaryColor || '#2563eb';

  // Typography resolution
  const typography = resolveTypography(design);
  const headingStyle = typography.headingFontFamily
    ? { fontFamily: typography.headingFontFamily }
    : {};

  // State: Filter by type
  const [filterType, setFilterType] = useState<'all' | 'experience' | 'education'>('all');
  // State: Sort direction
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  // State: Expanded items
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(experiences.map((e) => e.id)));

  // Combine and sort events
  const timelineEvents = useMemo<TimelineEvent[]>(() => {
    const list: TimelineEvent[] = [];

    // Experience
    experiences.forEach((exp) => {
      const parsedEnd = parseYearMonth(exp.endDate);
      const isCurrent = exp.current || exp.endDate.toLowerCase() === 'present';
      list.push({
        id: exp.id,
        type: 'experience',
        title: exp.position,
        organization: exp.company,
        location: exp.location,
        startDate: exp.startDate,
        endDate: isCurrent ? 'Present' : exp.endDate,
        isCurrent,
        durationText: calculateDuration(exp.startDate, exp.endDate, isCurrent),
        details: exp.bullets || [],
        sortYear: isCurrent ? 2999 : parsedEnd.year * 100 + parsedEnd.month,
      });
    });

    // Education
    educations.forEach((edu) => {
      const parsedEnd = parseYearMonth(edu.endDate);
      list.push({
        id: edu.id,
        type: 'education',
        title: edu.degree,
        organization: edu.school,
        startDate: edu.startDate || '',
        endDate: edu.endDate,
        isCurrent: false,
        durationText: edu.grade ? `Honors: ${edu.grade}` : undefined,
        details: edu.startDate ? [`${edu.startDate} – ${edu.endDate}`] : [],
        sortYear: parsedEnd.year * 100 + parsedEnd.month,
      });
    });

    return list.sort((a, b) => {
      return sortOrder === 'desc' ? b.sortYear - a.sortYear : a.sortYear - b.sortYear;
    });
  }, [experiences, educations, sortOrder]);

  // Filtered events
  const filteredEvents = useMemo(() => {
    if (filterType === 'all') return timelineEvents;
    return timelineEvents.filter((ev) => ev.type === filterType);
  }, [timelineEvents, filterType]);

  // Overall career stats
  const careerStats = useMemo(() => {
    // Unique companies
    const companies = new Set(experiences.map((e) => e.company.toLowerCase().trim()));
    // Total experience estimation
    let totalYears = 0;
    if (experiences.length > 0) {
      const sortedByStart = [...experiences].sort((a, b) => {
        const pa = parseYearMonth(a.startDate);
        const pb = parseYearMonth(b.startDate);
        return pa.year * 100 + pa.month - (pb.year * 100 + pb.month);
      });
      const earliest = parseYearMonth(sortedByStart[0].startDate);
      const now = new Date();
      totalYears = Math.max(1, now.getFullYear() - earliest.year);
    }

    const currentRole = experiences.find((e) => e.current || e.endDate.toLowerCase() === 'present');

    return {
      totalCompanies: companies.size,
      totalYears,
      currentRole: currentRole ? currentRole.position : experiences[0]?.position || 'Professional',
      highestDegree: educations[0]?.degree || 'Degree',
    };
  }, [experiences, educations]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const expandAll = () => {
    setExpandedIds(new Set(timelineEvents.map((e) => e.id)));
  };

  const collapseAll = () => {
    setExpandedIds(new Set());
  };

  return (
    <div
      id="resume-canvas-element"
      className="resume-paper w-[820px] min-w-[820px] bg-white rounded-2xl shadow-xl border border-stone-200 overflow-hidden text-stone-800 transition-all duration-200"
      style={{
        width: '820px',
        minWidth: '820px',
        fontFamily: typography.fontFamily,
        transform: scale !== 1 ? `scale(${scale})` : undefined,
        transformOrigin: 'top center',
      }}
    >
      {/* Visual Timeline Header Ribbon */}
      <div 
        className="p-6 sm:p-8 text-white relative overflow-hidden"
        style={{ backgroundColor: primaryColor }}
      >
        <div className="absolute right-0 top-0 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-xs flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                Career Trajectory & Progression
              </span>
              <span className="text-[11px] text-white/80">
                Graphical Milestones
              </span>
            </div>
            <h1 
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white"
              style={headingStyle}
            >
              {personal.name || 'Candidate Name'}
            </h1>
            <p className="text-white/90 text-sm sm:text-base font-medium mt-0.5">
              {personal.title || 'Senior Professional'}
            </p>
          </div>

          {/* Quick Exit / Back Button */}
          {onClose && (
            <button
              onClick={onClose}
              className="self-start md:self-center px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-all border border-white/20 flex items-center gap-1.5 cursor-pointer backdrop-blur-xs"
              title="Return to standard document resume layout"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Standard Resume View</span>
            </button>
          )}
        </div>

        {/* Quick Progression Analytics Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-6 pt-5 border-t border-white/20">
          <div className="bg-white/10 rounded-xl p-2.5 backdrop-blur-xs">
            <span className="text-[10px] font-semibold uppercase text-white/70 block">Experience Span</span>
            <span className="text-base sm:text-lg font-extrabold text-white">{careerStats.totalYears}+ Years</span>
          </div>
          <div className="bg-white/10 rounded-xl p-2.5 backdrop-blur-xs">
            <span className="text-[10px] font-semibold uppercase text-white/70 block">Companies</span>
            <span className="text-base sm:text-lg font-extrabold text-white">{careerStats.totalCompanies} Tech Co.</span>
          </div>
          <div className="bg-white/10 rounded-xl p-2.5 backdrop-blur-xs">
            <span className="text-[10px] font-semibold uppercase text-white/70 block">Active Status</span>
            <span className="text-base sm:text-lg font-extrabold text-white truncate block">
              {careerStats.currentRole.split(' ')[0]} Active
            </span>
          </div>
          <div className="bg-white/10 rounded-xl p-2.5 backdrop-blur-xs">
            <span className="text-[10px] font-semibold uppercase text-white/70 block">Education</span>
            <span className="text-base sm:text-lg font-extrabold text-white truncate block">
              {careerStats.highestDegree.split(' ')[0]} Degree
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Timeline Controls Bar */}
      <div className="px-6 sm:px-8 py-3 bg-stone-50 border-b border-stone-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Filter Buttons */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mr-1">Show:</span>
          {(['all', 'experience', 'education'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-2.5 py-1 rounded-lg font-bold capitalize transition-all cursor-pointer ${
                filterType === t
                  ? 'bg-white text-stone-900 shadow-2xs border border-stone-200'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              {t === 'all' ? `All (${timelineEvents.length})` : t === 'experience' ? `Work (${experiences.length})` : `Education (${educations.length})`}
            </button>
          ))}
        </div>

        {/* Sorting & Expand/Collapse */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
            className="text-[11px] font-bold text-stone-600 hover:text-stone-900 px-2 py-1 rounded-lg hover:bg-stone-200/60 cursor-pointer flex items-center gap-1"
            title="Toggle chronological vs reverse-chronological order"
          >
            <span>Sort:</span>
            <span className="text-blue-600 underline">
              {sortOrder === 'desc' ? 'Most Recent First' : 'Earliest First'}
            </span>
          </button>

          <span className="text-stone-300">|</span>

          <button
            onClick={expandedIds.size === timelineEvents.length ? collapseAll : expandAll}
            className="text-[11px] font-bold text-stone-600 hover:text-stone-900 px-2 py-1 rounded-lg hover:bg-stone-200/60 cursor-pointer flex items-center gap-1"
          >
            {expandedIds.size === timelineEvents.length ? (
              <>
                <Minimize2 className="w-3 h-3 text-stone-500" />
                <span>Compact</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3 h-3 text-stone-500" />
                <span>Expand All</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Graphical Timeline Pipeline */}
      <div className="p-6 sm:p-10 relative">
        {/* Continuous central connecting stem */}
        <div 
          className="absolute left-10 sm:left-14 top-10 bottom-10 w-0.5"
          style={{ backgroundColor: `${primaryColor}30` }}
        />

        <div className="space-y-8 sm:space-y-10 relative">
          {filteredEvents.map((event, idx) => {
            const isExpanded = expandedIds.has(event.id);
            const isExp = event.type === 'experience';

            return (
              <div 
                key={event.id}
                className="relative flex items-start gap-4 sm:gap-6 group"
              >
                {/* Node Marker on vertical line */}
                <div 
                  className={`w-9 h-9 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center shrink-0 z-10 transition-transform group-hover:scale-110 shadow-sm border-2 ${
                    event.isCurrent
                      ? 'bg-blue-600 text-white border-blue-200 ring-4 ring-blue-500/20'
                      : isExp
                      ? 'bg-white text-blue-700 border-blue-400'
                      : 'bg-white text-indigo-700 border-indigo-300'
                  }`}
                  style={{
                    borderColor: event.isCurrent ? primaryColor : undefined,
                    backgroundColor: event.isCurrent ? primaryColor : undefined,
                  }}
                >
                  {isExp ? (
                    <Briefcase className="w-4 h-4 sm:w-5 sm:h-5" />
                  ) : (
                    <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" />
                  )}
                </div>

                {/* Milestone Content Card */}
                <div 
                  className={`flex-1 rounded-2xl border transition-all duration-150 p-4 sm:p-5 ${
                    event.isCurrent
                      ? 'bg-blue-50/20 border-blue-300 shadow-md ring-1 ring-blue-400/20'
                      : 'bg-white border-stone-200/90 hover:border-stone-300 shadow-2xs hover:shadow-sm'
                  }`}
                >
                  {/* Card Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pb-2 border-b border-stone-100">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 
                          className="font-extrabold text-sm sm:text-base text-stone-900"
                          style={headingStyle}
                        >
                          {event.title}
                        </h3>

                        {event.isCurrent && (
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 tracking-wider flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                            Current Role
                          </span>
                        )}

                        <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
                          isExp ? 'bg-blue-50 text-blue-800' : 'bg-indigo-50 text-indigo-800'
                        }`}>
                          {isExp ? 'Career' : 'Academic'}
                        </span>
                      </div>

                      {/* Company / School & Location */}
                      <div className="flex items-center gap-3 text-xs text-stone-600 font-semibold mt-1">
                        <span className="flex items-center gap-1 text-stone-800">
                          <Building2 className="w-3.5 h-3.5 text-stone-400" />
                          {event.organization}
                        </span>
                        {event.location && (
                          <span className="flex items-center gap-1 text-stone-500 font-normal">
                            <MapPin className="w-3 h-3 text-stone-400" />
                            {event.location}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Dates & Tenure */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-1 shrink-0 pt-1 sm:pt-0">
                      <div className="flex items-center gap-1 text-xs font-bold text-stone-700">
                        <Calendar className="w-3.5 h-3.5 text-stone-400" />
                        <span>{event.startDate} – {event.endDate}</span>
                      </div>
                      {event.durationText && (
                        <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                          {event.durationText}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Bullet Highlights / Outcomes */}
                  {event.details.length > 0 && (
                    <div className="mt-3">
                      {isExpanded ? (
                        <ul className="space-y-1.5 text-xs text-stone-600">
                          {event.details.map((b, bIdx) => (
                            <li key={bIdx} className="flex items-start gap-2">
                              <span 
                                className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                                style={{ backgroundColor: primaryColor }}
                              />
                              <span className="leading-relaxed">{b}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-xs text-stone-500 line-clamp-1 italic">
                          {event.details[0]}
                        </p>
                      )}

                      {/* Toggle Bullets View */}
                      {event.details.length > 1 && (
                        <button
                          type="button"
                          onClick={() => toggleExpand(event.id)}
                          className="mt-2 text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                        >
                          <span>{isExpanded ? 'Hide Details' : `Show All ${event.details.length} Highlights`}</span>
                          <ChevronRight className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Career Milestone Summary Bottom Banner */}
        <div className="mt-12 p-4 rounded-xl bg-stone-50 border border-stone-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span className="font-semibold text-stone-700">
              Career Trajectory Overview: {experiences.length} Positions &amp; {educations.length} Academic Milestones
            </span>
          </div>
          <span className="text-[11px] text-stone-400">
            Exportable with PDF download &amp; print views
          </span>
        </div>
      </div>
    </div>
  );
};
