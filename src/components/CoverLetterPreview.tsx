import React, { useRef } from 'react';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Linkedin, 
  Github, 
  Building2, 
  User, 
  Calendar,
  FileText
} from 'lucide-react';
import { ResumeData } from '../types';
import { DEFAULT_COVER_LETTER } from '../data/sampleResumes';
import { ResumeWatermark } from './ResumeWatermark';
import { resolveTypography } from '../utils/googleFonts';
import { 
  PDFPreviewControlBar, 
  PDFPageBreakMarkers, 
  usePDFPagination, 
  PaperFormat 
} from './PDFPageBreakOverlay';

interface CoverLetterPreviewProps {
  data: ResumeData;
  scale?: number;
  pdfPreviewMode?: boolean;
  onTogglePdfPreview?: () => void;
  paperFormat?: PaperFormat;
  onPaperFormatChange?: (format: PaperFormat) => void;
}

export const CoverLetterPreview: React.FC<CoverLetterPreviewProps> = ({ 
  data, 
  scale = 1,
  pdfPreviewMode = false,
  onTogglePdfPreview,
  paperFormat = 'a4',
  onPaperFormatChange,
}) => {
  const paperRef = useRef<HTMLDivElement>(null);
  const pagination = usePDFPagination(paperRef, paperFormat, pdfPreviewMode);
  const { personal, design } = data;
  const coverLetter = data.coverLetter || DEFAULT_COVER_LETTER;
  const primaryColor = design.primaryColor || '#2563eb';

  // Resolve active Google Fonts typography and pairing
  const typography = resolveTypography(design);
  const headingStyle = typography.headingFontFamily
    ? { fontFamily: typography.headingFontFamily }
    : {};

  // Spacing & padding mapping
  const getSpacingClass = () => {
    switch (design.density) {
      case 'compact':
        return {
          padding: 'p-6 sm:p-8',
          textBase: 'text-[13.5px] leading-relaxed',
          gap: 'space-y-3.5',
          headerMb: 'mb-5 pb-4',
        };
      case 'spacious':
        return {
          padding: 'p-10 sm:p-14',
          textBase: 'text-[15px] leading-loose',
          gap: 'space-y-5',
          headerMb: 'mb-8 pb-6',
        };
      default: // normal
        return {
          padding: 'p-8 sm:p-12',
          textBase: 'text-[14px] leading-relaxed',
          gap: 'space-y-4',
          headerMb: 'mb-6 pb-5',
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

  const isExecutive = design.template === 'executive';
  const isCreative = design.template === 'creative';

  // Split letter body into clean paragraphs
  const paragraphs = (coverLetter.body || '')
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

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
        className={`resume-paper relative overflow-hidden bg-white mx-auto shadow-xl transition-all ${sp.padding} flex flex-col justify-between ${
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

        {/* In-Canvas PDF Preview Mode Switcher */}
        {onTogglePdfPreview && (
          <div className="absolute right-4 top-4 z-20 no-print">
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
          </div>
        )}

        {/* Watermark & Background Layer */}
        <ResumeWatermark config={design.watermark} />

        <div className="relative z-10 flex-1 flex flex-col justify-between">
          <div>
          {/* Creative template dynamic colored top accent */}
        {isCreative && (
          <div
            className="h-2 w-full rounded-t-sm -mt-8 -mx-8 sm:-mt-12 sm:-mx-12 mb-6"
            style={{ backgroundColor: primaryColor }}
          />
        )}

        {/* Candidate Header matching Resume */}
        <header className={`${sp.headerMb} border-b border-stone-200`}>
          {design.template === 'modern' && (
            <div
              className="h-1.5 w-24 rounded-full mb-3"
              style={{ backgroundColor: primaryColor }}
            />
          )}

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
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
                    <span>{personal.website.replace(/^https?:\/\//, '')}</span>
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

            {personal.showPhoto && personal.photoUrl && (
              <div className="shrink-0 self-center sm:self-start">
                <img
                  src={personal.photoUrl}
                  alt={personal.name}
                  className={`w-18 h-18 sm:w-20 sm:h-20 object-cover border-2 shadow-xs ${getAvatarRadius()}`}
                  style={{ borderColor: primaryColor }}
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
          </div>
        </header>

        {/* Date & Recipient Details Block */}
        <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-stone-700">
          {/* Recipient Details */}
          <div className="space-y-1">
            <div className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
              To
            </div>
            {coverLetter.recipientName && (
              <div className="font-bold text-stone-900 text-sm">
                {coverLetter.recipientName}
              </div>
            )}
            {coverLetter.recipientTitle && (
              <div className="text-stone-600 font-medium">
                {coverLetter.recipientTitle}
              </div>
            )}
            {coverLetter.companyName && (
              <div className="font-semibold text-stone-800 flex items-center gap-1.5 pt-0.5">
                <Building2 className="w-3.5 h-3.5" style={{ color: primaryColor }} />
                <span>{coverLetter.companyName}</span>
              </div>
            )}
            {coverLetter.companyAddress && (
              <div className="text-stone-500 text-[11px] leading-snug">
                {coverLetter.companyAddress}
              </div>
            )}
          </div>

          {/* Date & Formal Subject */}
          <div className="sm:text-right space-y-1">
            <div className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
              Date
            </div>
            <div className="font-semibold text-stone-800 text-xs">
              {coverLetter.date || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </div>

        {/* Formal Subject Line */}
        {coverLetter.subject && (
          <div className="mb-5 pb-3 border-b border-stone-100 flex items-center justify-between">
            <div className="text-xs font-bold text-stone-800 tracking-wide flex items-center gap-2">
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded font-bold" style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}>
                Subject
              </span>
              <span>{coverLetter.subject}</span>
            </div>
          </div>
        )}

        {/* Salutation */}
        <div className="mb-4">
          <p className="font-bold text-stone-900 text-sm">
            {coverLetter.salutation || 'Dear Hiring Manager,'}
          </p>
        </div>

        {/* Letter Body Paragraphs */}
        <div className={`${sp.gap} ${sp.textBase} text-stone-700 leading-relaxed`}>
          {paragraphs.length > 0 ? (
            paragraphs.map((p, idx) => (
              <p key={idx} className="whitespace-pre-line text-justify hyphens-auto">
                {p}
              </p>
            ))
          ) : (
            <p className="text-stone-400 italic">
              Write or generate your cover letter content in the editor panel...
            </p>
          )}
        </div>

        {/* Sign-off & Signature */}
        <div className="mt-8 pt-4 space-y-2 page-break-inside-avoid">
          <p className="text-sm font-semibold text-stone-800">
            {coverLetter.signoff || 'Sincerely,'}
          </p>

          {/* Styled cursive-style signature touch */}
          <div 
            className="py-1 text-2xl text-stone-800 tracking-wide select-none"
            style={{ 
              fontFamily: "'Playfair Display', Georgia, serif", 
              fontStyle: 'italic',
              color: primaryColor,
            }}
          >
            {personal.name || 'Alex Rivera'}
          </div>

          <div className="pt-1">
            <div className="font-bold text-stone-900 text-sm">{personal.name}</div>
            <div className="text-xs text-stone-500 font-medium">{personal.title}</div>
            {personal.email && (
              <div className="text-[11px] text-stone-400">{personal.email}</div>
            )}
          </div>
        </div>
      </div>

      {/* Subtle Footer Watermark or Page Indicator */}
      <footer className="mt-12 pt-4 border-t border-stone-100 flex items-center justify-between text-[10px] text-stone-400 select-none">
        <span>Application for {coverLetter.companyName || 'Target Organization'}</span>
        <span>Cover Letter • {personal.name}</span>
      </footer>

      {/* Subtle Branding Watermark at bottom */}
      {(design.brandingWatermark ?? design.watermark?.brandingWatermark ?? true) && (
        <div 
          id="cover-letter-branding-watermark"
          className="resume-branding-watermark mt-4 pt-2 flex items-center justify-center text-[10px] text-stone-400 select-none font-medium tracking-wide"
        >
          <span>Created with Resume Builder</span>
        </div>
      )}
      </div>
    </div>
    </div>
  );
};
