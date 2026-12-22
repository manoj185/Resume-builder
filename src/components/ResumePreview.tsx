import React, { useRef } from 'react';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Linkedin, 
  Github, 
  Award, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  ExternalLink,
  BookOpen,
  TrendingUp,
  FileText
} from 'lucide-react';
import { ResumeData, SectionType } from '../types';
import { ResumeWatermark } from './ResumeWatermark';
import { SkillsHeatmap } from './SkillsHeatmap';
import { ResumeQRCode } from './ResumeQRCode';
import { SectionHeaderIcon } from './SectionHeaderIcon';
import { resolveTypography } from '../utils/googleFonts';
import { CareerTimelineView } from './CareerTimelineView';
import { 
  PDFPreviewControlBar, 
  PDFPageBreakMarkers, 
  usePDFPagination, 
  PaperFormat 
} from './PDFPageBreakOverlay';

interface ResumePreviewProps {
  data: ResumeData;
  scale?: number;
  timelineView?: boolean;
  onToggleTimelineView?: () => void;
  pdfPreviewMode?: boolean;
  onTogglePdfPreview?: () => void;
  paperFormat?: PaperFormat;
  onPaperFormatChange?: (format: PaperFormat) => void;
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({ 
  data, 
  scale = 1,
  timelineView = false,
  onToggleTimelineView,
  pdfPreviewMode = false,
  onTogglePdfPreview,
  paperFormat = 'a4',
  onPaperFormatChange,
}) => {
  const paperRef = useRef<HTMLDivElement>(null);

  if (timelineView) {
    return (
      <CareerTimelineView
        data={data}
        scale={scale}
        onClose={onToggleTimelineView}
      />
    );
  }

  const { personal, design } = data;
  const primaryColor = design.primaryColor || '#2563eb';

  // Resolve active Google Fonts typography and pairing
  const typography = resolveTypography(design);
  const headingStyle = typography.headingFontFamily
    ? { fontFamily: typography.headingFontFamily }
    : {};

  // Density spacing mapping
  const getSpacingClass = () => {
    switch (design.density) {
      case 'compact':
        return {
          sectionGap: 'space-y-4 mb-4',
          itemGap: 'space-y-2 mb-3',
          padding: 'p-6 sm:p-8',
          textBase: 'text-[13px] leading-relaxed',
          heading2: 'text-sm font-bold uppercase tracking-wider mb-2.5 pb-1',
          headerMb: 'mb-4',
        };
      case 'spacious':
        return {
          sectionGap: 'space-y-7 mb-7',
          itemGap: 'space-y-4 mb-5',
          padding: 'p-10 sm:p-14',
          textBase: 'text-[15px] leading-relaxed',
          heading2: 'text-base font-bold uppercase tracking-wider mb-4 pb-1.5',
          headerMb: 'mb-8',
        };
      default: // normal
        return {
          sectionGap: 'space-y-5 mb-5',
          itemGap: 'space-y-3 mb-4',
          padding: 'p-8 sm:p-10',
          textBase: 'text-[14px] leading-relaxed',
          heading2: 'text-[14.5px] font-bold uppercase tracking-wider mb-3 pb-1',
          headerMb: 'mb-6',
        };
    }
  };

  const sp = getSpacingClass();

  // Avatar border-radius style
  const getAvatarRadius = () => {
    switch (design.avatarShape) {
      case 'rounded':
        return 'rounded-xl';
      case 'square':
        return 'rounded-none';
      default:
        return 'rounded-full';
    }
  };

  // Check if section is visible
  const isSectionVisible = (id: SectionType) => {
    const s = data.sections.find((sec) => sec.id === id);
    return s ? s.visible : true;
  };

  // Render individual sections
  const renderSummary = () => {
    if (!isSectionVisible('summary') || !data.summary) return null;
    return (
      <div className={`resume-section page-break-inside-avoid ${sp.sectionGap}`}>
        <h3
          className={`${sp.heading2} flex items-center gap-2 border-b`}
          style={{ borderColor: `${primaryColor}25`, color: primaryColor, ...headingStyle }}
        >
          <SectionHeaderIcon sectionId="summary" config={design.sectionIcons} primaryColor={primaryColor} />
          <span>Executive Summary</span>
        </h3>
        <p className={`${sp.textBase} text-stone-700 leading-relaxed`}>{data.summary}</p>
      </div>
    );
  };

  const renderExperience = () => {
    if (!isSectionVisible('experience') || data.experiences.length === 0) return null;
    return (
      <div className={`resume-section page-break-inside-avoid ${sp.sectionGap}`}>
        <h3
          className={`${sp.heading2} flex items-center gap-2 border-b`}
          style={{ borderColor: `${primaryColor}25`, color: primaryColor, ...headingStyle }}
        >
          <SectionHeaderIcon sectionId="experience" config={design.sectionIcons} primaryColor={primaryColor} />
          <span>Experience</span>
        </h3>
        <div className="space-y-4">
          {data.experiences.map((exp) => (
            <div key={exp.id} className="page-break-inside-avoid group">
              <div className="flex flex-wrap items-baseline justify-between gap-1">
                <h4 className="font-bold text-stone-900 text-[15px]">{exp.position}</h4>
                <span className="text-xs font-semibold text-stone-500 bg-stone-100 px-2 py-0.5 rounded">
                  {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-stone-600 mt-0.5 mb-2">
                <span className="font-semibold" style={{ color: primaryColor }}>{exp.company}</span>
                {exp.location && <span>• {exp.location}</span>}
              </div>
              {exp.bullets && exp.bullets.length > 0 && (
                <ul className="space-y-1.5 ml-4 list-disc text-stone-700 text-xs sm:text-[13.5px]">
                  {exp.bullets.map((b, idx) => (
                    <li key={idx} className="leading-relaxed pl-1 marker:text-stone-400">
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderProjects = () => {
    if (!isSectionVisible('projects') || data.projects.length === 0) return null;
    return (
      <div className={`resume-section page-break-inside-avoid ${sp.sectionGap}`}>
        <h3
          className={`${sp.heading2} flex items-center gap-2 border-b`}
          style={{ borderColor: `${primaryColor}25`, color: primaryColor, ...headingStyle }}
        >
          <SectionHeaderIcon sectionId="projects" config={design.sectionIcons} primaryColor={primaryColor} />
          <span>Key Projects</span>
        </h3>
        <div className="space-y-3.5">
          {data.projects.map((proj) => (
            <div key={proj.id} className="page-break-inside-avoid">
              <div className="flex items-baseline justify-between flex-wrap gap-1">
                <h4 className="font-bold text-stone-900 text-sm flex items-center gap-1.5">
                  {proj.title}
                  {proj.link && (
                    <a
                      href={proj.link}
                      target="_blank"
                      rel="noreferrer"
                      className="text-stone-400 hover:text-stone-700 inline-flex"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </h4>
                {proj.subtitle && (
                  <span className="text-xs text-stone-500 italic">{proj.subtitle}</span>
                )}
              </div>
              {proj.description && (
                <p className="text-xs sm:text-[13px] text-stone-600 mt-0.5 mb-1.5 leading-relaxed">
                  {proj.description}
                </p>
              )}
              {proj.bullets && proj.bullets.length > 0 && (
                <ul className="space-y-1 ml-4 list-disc text-stone-700 text-xs">
                  {proj.bullets.map((b, i) => (
                    <li key={i} className="pl-1 marker:text-stone-400">
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderEducation = () => {
    if (!isSectionVisible('education') || data.educations.length === 0) return null;
    return (
      <div className={`resume-section page-break-inside-avoid ${sp.sectionGap}`}>
        <h3
          className={`${sp.heading2} flex items-center gap-2 border-b`}
          style={{ borderColor: `${primaryColor}25`, color: primaryColor, ...headingStyle }}
        >
          <SectionHeaderIcon sectionId="education" config={design.sectionIcons} primaryColor={primaryColor} />
          <span>Education</span>
        </h3>
        <div className="space-y-3">
          {data.educations.map((edu) => (
            <div key={edu.id} className="page-break-inside-avoid">
              <div className="flex items-baseline justify-between">
                <h4 className="font-bold text-stone-900 text-sm">{edu.degree}</h4>
                <span className="text-xs text-stone-500 font-medium">
                  {edu.startDate && `${edu.startDate} – `}{edu.endDate}
                </span>
              </div>
              <div className="text-xs text-stone-600 font-medium mt-0.5">
                <span style={{ color: primaryColor }}>{edu.school}</span>
                {edu.location && <span>, {edu.location}</span>}
              </div>
              {edu.grade && (
                <p className="text-xs text-stone-500 mt-1 font-medium bg-stone-50 inline-block px-1.5 py-0.5 rounded border border-stone-200/60">
                  {edu.grade}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderSkills = () => {
    if (!isSectionVisible('skills') || data.skills.length === 0) return null;

    // Check if skills have multiple distinct categories
    const categoriesMap: Record<string, typeof data.skills> = {};
    data.skills.forEach((s) => {
      const cat = s.category?.trim() || 'Technical';
      if (!categoriesMap[cat]) categoriesMap[cat] = [];
      categoriesMap[cat].push(s);
    });
    const categoryKeys = Object.keys(categoriesMap);
    const hasMultipleCategories = categoryKeys.length > 1;

    const showHeatmap = Boolean(design.skillsHeatmap?.enabled);
    const replaceBadges = Boolean(design.skillsHeatmap?.replaceBadges);

    return (
      <div className={`resume-section page-break-inside-avoid ${sp.sectionGap}`}>
        <h3
          className={`${sp.heading2} flex items-center gap-2 border-b`}
          style={{ borderColor: `${primaryColor}25`, color: primaryColor, ...headingStyle }}
        >
          <SectionHeaderIcon sectionId="skills" config={design.sectionIcons} primaryColor={primaryColor} />
          <span>Skills & Strengths</span>
        </h3>

        {/* D3 Skills Heatmap Visualization */}
        {showHeatmap && (
          <div className={replaceBadges ? '' : 'mb-3.5'}>
            <SkillsHeatmap
              skills={data.skills}
              config={design.skillsHeatmap}
              primaryColor={primaryColor}
              isSidebarColumn={design.layout !== 'single-column'}
              interactive={false}
            />
          </div>
        )}

        {/* Standard Skill Badges (omitted if replaceBadges is true) */}
        {(!showHeatmap || !replaceBadges) && (
          <>
            {/* Template specific skill presentation */}
        {design.template === 'technical' || design.template === 'compact' ? (
          hasMultipleCategories ? (
            <div className="space-y-2.5">
              {categoryKeys.map((cat) => (
                <div key={cat} className="space-y-1">
                  <div className="text-[11px] font-bold tracking-tight text-stone-700 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: primaryColor }} />
                    <span>{cat}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {categoriesMap[cat].map((skill) => (
                      <span
                        key={skill.id}
                        className="text-xs px-2.5 py-0.5 rounded-md font-medium border text-stone-800"
                        style={{
                          backgroundColor: `${primaryColor}0d`,
                          borderColor: `${primaryColor}30`,
                        }}
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {data.skills.map((skill) => (
                <span
                  key={skill.id}
                  className="text-xs px-2.5 py-1 rounded-md font-medium border text-stone-800"
                  style={{
                    backgroundColor: `${primaryColor}0d`,
                    borderColor: `${primaryColor}30`,
                  }}
                >
                  {skill.name}
                </span>
              ))}
            </div>
          )
        ) : (
          hasMultipleCategories ? (
            <div className="space-y-3">
              {categoryKeys.map((cat) => (
                <div key={cat} className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: primaryColor }} />
                    <span>{cat}</span>
                  </div>
                  <div className="space-y-1.5">
                    {categoriesMap[cat].map((skill) => (
                      <div key={skill.id} className="flex items-center justify-between text-xs">
                        <span className="font-medium text-stone-800">{skill.name}</span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((lvl) => (
                            <span
                              key={lvl}
                              className="w-2 h-2 rounded-full transition-all"
                              style={{
                                backgroundColor: lvl <= skill.level ? primaryColor : '#e2e8f0',
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {data.skills.map((skill) => (
                <div key={skill.id} className="flex items-center justify-between text-xs">
                  <span className="font-medium text-stone-800">{skill.name}</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <span
                        key={lvl}
                        className="w-2 h-2 rounded-full transition-all"
                        style={{
                          backgroundColor: lvl <= skill.level ? primaryColor : '#e2e8f0',
                        }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )
        )}
          </>
        )}
      </div>
    );
  };

  // Enhancv Signature: "A Day of My Life"
  const renderDayInLife = () => {
    if (!isSectionVisible('dayInLife') || data.dayInLife.length === 0) return null;
    return (
      <div className={`resume-section page-break-inside-avoid ${sp.sectionGap}`}>
        <h3
          className={`${sp.heading2} flex items-center gap-2 border-b`}
          style={{ borderColor: `${primaryColor}25`, color: primaryColor, ...headingStyle }}
        >
          <SectionHeaderIcon sectionId="dayInLife" config={design.sectionIcons} primaryColor={primaryColor} />
          <span>A Day in My Life</span>
        </h3>
        <div className="space-y-2 pt-1">
          {data.dayInLife.map((item) => (
            <div key={item.id} className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-stone-700">
                <span>{item.label}</span>
                <span className="font-bold" style={{ color: primaryColor }}>{item.percentage}%</span>
              </div>
              <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${item.percentage}%`,
                    backgroundColor: item.color || primaryColor,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Enhancv Signature: "Key Strengths / Achievements"
  const renderStrengths = () => {
    if (!isSectionVisible('strengths') || data.strengths.length === 0) return null;
    return (
      <div className={`resume-section page-break-inside-avoid ${sp.sectionGap}`}>
        <h3
          className={`${sp.heading2} flex items-center gap-2 border-b`}
          style={{ borderColor: `${primaryColor}25`, color: primaryColor, ...headingStyle }}
        >
          <SectionHeaderIcon sectionId="strengths" config={design.sectionIcons} primaryColor={primaryColor} />
          <span>Key Strengths</span>
        </h3>
        <div className="space-y-2.5">
          {data.strengths.map((str) => (
            <div
              key={str.id}
              className="p-2.5 rounded-lg border border-stone-200/80 bg-stone-50/50 page-break-inside-avoid"
              style={{ borderLeft: `3px solid ${primaryColor}` }}
            >
              <h5 className="font-bold text-xs text-stone-900">{str.title}</h5>
              <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">{str.description}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderLanguages = () => {
    if (!isSectionVisible('languages') || data.languages.length === 0) return null;
    return (
      <div className={`resume-section page-break-inside-avoid ${sp.sectionGap}`}>
        <h3
          className={`${sp.heading2} flex items-center gap-2 border-b`}
          style={{ borderColor: `${primaryColor}25`, color: primaryColor, ...headingStyle }}
        >
          <SectionHeaderIcon sectionId="languages" config={design.sectionIcons} primaryColor={primaryColor} />
          <span>Languages</span>
        </h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          {data.languages.map((l) => (
            <div key={l.id} className="flex flex-col">
              <span className="font-semibold text-stone-800">{l.language}</span>
              <span className="text-[11px] text-stone-500">{l.fluency}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderCertifications = () => {
    if (!isSectionVisible('certifications') || data.certifications.length === 0) return null;
    return (
      <div className={`resume-section page-break-inside-avoid ${sp.sectionGap}`}>
        <h3
          className={`${sp.heading2} flex items-center gap-2 border-b`}
          style={{ borderColor: `${primaryColor}25`, color: primaryColor, ...headingStyle }}
        >
          <SectionHeaderIcon sectionId="certifications" config={design.sectionIcons} primaryColor={primaryColor} />
          <span>Certifications</span>
        </h3>
        <div className="space-y-2">
          {data.certifications.map((c) => (
            <div key={c.id} className="text-xs">
              <div className="font-bold text-stone-800">{c.name}</div>
              <div className="text-[11px] text-stone-500 flex justify-between">
                <span>{c.issuer}</span>
                <span>{c.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Header Styles depending on template
  const renderHeader = () => {
    const isCreative = design.template === 'creative';
    const isExecutive = design.template === 'executive';

    return (
      <header className={`${sp.headerMb} page-break-inside-avoid`}>
        {/* Subtle accent line for Modern/Compact */}
        {design.template === 'modern' && (
          <div
            className="h-1.5 w-24 rounded-full mb-3"
            style={{ backgroundColor: primaryColor }}
          />
        )}

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          {design.qrCode?.enabled && design.qrCode.position === 'header-left' && (
            <div className="shrink-0 self-center sm:self-start">
              <ResumeQRCode config={design.qrCode} personal={personal} primaryColor={primaryColor} />
            </div>
          )}

          <div className="flex-1">
            <h1
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900"
              style={{ ...headingStyle }}
            >
              {personal.name || 'Your Full Name'}
            </h1>
            <p
              className="text-base sm:text-lg font-medium mt-1"
              style={{ color: primaryColor }}
            >
              {personal.title || 'Professional Title'}
            </p>

            {/* Contact Pills */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-xs text-stone-600 font-medium">
              {personal.email && (
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-stone-400" />
                  <span>{personal.email}</span>
                </div>
              )}
              {personal.phone && (
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-stone-400" />
                  <span>{personal.phone}</span>
                </div>
              )}
              {personal.location && (
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-stone-400" />
                  <span>{personal.location}</span>
                </div>
              )}
              {personal.website && (
                <div className="flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-stone-400" />
                  <a
                    href={personal.website.startsWith('http') ? personal.website : `https://${personal.website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline"
                  >
                    {personal.website.replace(/^https?:\/\//, '')}
                  </a>
                </div>
              )}
              {personal.linkedin && (
                <div className="flex items-center gap-1.5">
                  <Linkedin className="w-3.5 h-3.5 text-stone-400" />
                  <span>{personal.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, '')}</span>
                </div>
              )}
              {personal.github && (
                <div className="flex items-center gap-1.5">
                  <Github className="w-3.5 h-3.5 text-stone-400" />
                  <span>{personal.github.replace(/^https?:\/\/(www\.)?github\.com\//, '')}</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-center sm:self-start">
            {design.qrCode?.enabled && design.qrCode.position === 'header-right' && (
              <ResumeQRCode config={design.qrCode} personal={personal} primaryColor={primaryColor} />
            )}

            {/* Photo Avatar */}
            {personal.showPhoto && personal.photoUrl && (
              <div>
                <img
                  src={personal.photoUrl}
                  alt={personal.name}
                  className={`w-20 h-20 sm:w-24 sm:h-24 object-cover border-2 shadow-sm ${getAvatarRadius()}`}
                  style={{ borderColor: primaryColor }}
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
          </div>
        </div>

        {/* Executive style decorative divider */}
        {isExecutive && (
          <div className="mt-4 pt-3 border-t-2 border-double border-stone-300" />
        )}
      </header>
    );
  };

  // Render dynamic section by id
  const renderSectionById = (id: SectionType) => {
    switch (id) {
      case 'summary':
        return renderSummary();
      case 'experience':
        return renderExperience();
      case 'education':
        return renderEducation();
      case 'skills':
        return renderSkills();
      case 'projects':
        return renderProjects();
      case 'strengths':
        return renderStrengths();
      case 'dayInLife':
        return renderDayInLife();
      case 'languages':
        return renderLanguages();
      case 'certifications':
        return renderCertifications();
      default:
        return null;
    }
  };

  // Layout distribution
  const isSingleColumn = design.layout === 'single-column';
  const isRightColumnSidebar = design.layout === 'two-column-right';

  const pagination = usePDFPagination(paperRef, paperFormat, pdfPreviewMode);

  return (
    <div className="flex flex-col items-center w-full">
      {/* Floating PDF Pagination Control Bar */}
      {pdfPreviewMode && (
        <PDFPreviewControlBar
          active={pdfPreviewMode}
          format={paperFormat}
          onFormatChange={(fmt: PaperFormat) => onPaperFormatChange?.(fmt)}
          showMargins={true}
          onToggleMargins={() => {}}
          onClose={onTogglePdfPreview}
          pagination={pagination}
        />
      )}

      <div
        ref={paperRef}
        className={`resume-paper relative overflow-hidden bg-white mx-auto shadow-xl transition-all ${sp.padding} ${
          pdfPreviewMode ? 'ring-4 ring-amber-400/35 border-2 border-stone-400/90 shadow-2xl' : ''
        }`}
        style={{
          width: '820px',
          minWidth: '820px',
          minHeight: `${paperFormat === 'letter' ? 1061 : 1160}px`,
          fontFamily: typography.fontFamily,
          transform: scale !== 1 ? `scale(${scale})` : undefined,
          transformOrigin: 'top center',
        }}
        id="resume-canvas-element"
      >
        {/* PDF Page Break Markers Overlay */}
        {pdfPreviewMode && (
          <PDFPageBreakMarkers
            active={pdfPreviewMode}
            format={paperFormat}
            showMargins={true}
            pagination={pagination}
          />
        )}

        {/* Watermark & Background Layer */}
        <ResumeWatermark config={design.watermark} />

        {/* Quick In-Canvas Action Buttons: Timeline View & PDF Preview Mode */}
        <div className="absolute right-4 top-4 z-20 flex items-center gap-1.5 no-print">
          {onTogglePdfPreview && (
            <button
              type="button"
              onClick={onTogglePdfPreview}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs group ${
                pdfPreviewMode
                  ? 'bg-amber-500 text-white border-amber-600 shadow-md ring-2 ring-amber-300'
                  : 'bg-stone-100/90 hover:bg-amber-50 text-stone-600 hover:text-amber-700 border-stone-200/80'
              }`}
              title="Toggle simulated PDF border and page break markers"
            >
              <FileText className={`w-3.5 h-3.5 ${pdfPreviewMode ? 'text-white' : 'text-amber-600'}`} />
              <span>{pdfPreviewMode ? 'PDF Mode ON' : 'PDF Preview'}</span>
            </button>
          )}

          {onToggleTimelineView && (
            <button
              type="button"
              onClick={onToggleTimelineView}
              className="px-2.5 py-1 rounded-lg bg-stone-100/90 hover:bg-blue-50 text-stone-600 hover:text-blue-700 text-[11px] font-bold border border-stone-200/80 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs group"
              title="Switch to graphical career progression timeline view"
            >
              <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
              <span>Timeline View</span>
            </button>
          )}
        </div>

      {/* Primary Content Layer */}
      <div className="relative z-10">
        {renderHeader()}

        {/* Content Columns rendered in exact user reordered sequence */}
        {isSingleColumn ? (
          <div className="space-y-6">
            {data.sections
              .filter((s) => isSectionVisible(s.id))
              .map((s) => (
                <React.Fragment key={s.id}>
                  {renderSectionById(s.id)}
                </React.Fragment>
              ))}
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-6 sm:gap-8">
            {/* Main Column */}
            <div
              className={`col-span-7 lg:col-span-8 space-y-6 ${
                isRightColumnSidebar ? 'order-1' : 'order-2'
              }`}
            >
              {data.sections
                .filter((s) => isSectionVisible(s.id) && s.column === 'main')
                .map((s) => (
                  <React.Fragment key={s.id}>
                    {renderSectionById(s.id)}
                  </React.Fragment>
                ))}
            </div>

            {/* Sidebar Column */}
            <div
              className={`col-span-5 lg:col-span-4 space-y-6 ${
                isRightColumnSidebar ? 'order-2' : 'order-1'
              }`}
            >
              {data.sections
                .filter((s) => isSectionVisible(s.id) && s.column !== 'main')
                .map((s) => (
                  <React.Fragment key={s.id}>
                    {renderSectionById(s.id)}
                  </React.Fragment>
                ))}

              {/* Sidebar Bottom QR Code */}
              {design.qrCode?.enabled && design.qrCode.position === 'sidebar-bottom' && (
                <div className="pt-2 flex justify-center">
                  <ResumeQRCode config={design.qrCode} personal={personal} primaryColor={primaryColor} />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Page Footer QR Code */}
        {design.qrCode?.enabled && design.qrCode.position === 'footer' && (
          <div className="mt-8 pt-4 border-t border-stone-200/80 flex items-center justify-between text-xs text-stone-500">
            <span className="text-[11px] text-stone-400 font-medium">Scan to connect or view interactive portfolio</span>
            <ResumeQRCode config={design.qrCode} personal={personal} primaryColor={primaryColor} />
          </div>
        )}

        {/* Subtle Branding Watermark at bottom for PDF export & preview */}
        {(design.brandingWatermark ?? design.watermark?.brandingWatermark ?? true) && (
          <div 
            id="resume-branding-watermark"
            className="resume-branding-watermark mt-8 pt-3 border-t border-stone-200/50 flex items-center justify-between text-[10px] text-stone-400 select-none tracking-wide"
          >
            <div className="flex items-center gap-1.5 font-medium text-stone-400">
              <span className="w-1.5 h-1.5 rounded-full bg-stone-300"></span>
              <span>Created with Resume Builder</span>
            </div>
            <span className="text-[9px] text-stone-300 font-mono">enhancv.pro</span>
          </div>
        )}
      </div>
    </div>
    </div>
  );
};
