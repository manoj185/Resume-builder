import React, { useState, useRef, useEffect } from 'react';
import { 
  Download, 
  Sparkles, 
  FileUp, 
  FileDown, 
  Copy, 
  Check, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Layout, 
  FileText, 
  FolderOpen, 
  Loader2, 
  ChevronDown, 
  Printer, 
  Globe,
  Info,
  Cloud,
  LogIn,
  LogOut,
  User as UserIcon,
  Type,
  TrendingUp,
  QrCode,
  Menu,
  X,
  SlidersHorizontal,
  ArrowRight,
  Mail,
  Scissors
} from 'lucide-react';
import { ResumeData, TemplateId, DocumentMode, FontCategory } from '../types';
import { SAMPLE_RESUMES } from '../data/sampleResumes';
import { exportResumeToPDF, downloadResumeViaPrintDialog } from '../utils/pdfExport';
import { useFirebase } from '../context/FirebaseContext';
import { ShareQRCodeModal } from './ShareQRCodeModal';
import { 
  GOOGLE_FONTS_CATALOG, 
  GoogleFontMeta, 
  resolveTypography, 
  loadGoogleFont 
} from '../utils/googleFonts';

interface HeaderNavProps {
  data: ResumeData;
  scale: number;
  documentMode?: DocumentMode;
  onDocumentModeChange?: (mode: DocumentMode) => void;
  onScaleChange: (scale: number) => void;
  onSelectTemplate: (tmpl: TemplateId) => void;
  onSelectFont?: (font: GoogleFontMeta) => void;
  onLoadResume: (resume: ResumeData) => void;
  onOpenATSScore: () => void;
  onOpenImport: () => void;
  onOpenLiveTrends?: () => void;
  onOpenTemplatePreviews?: () => void;
  onBeforePrint?: () => void;
  onOpenCloudResumes?: () => void;
  timelineView?: boolean;
  onToggleTimelineView?: () => void;
  onToggleBrandingWatermark?: (enabled: boolean) => void;
  pdfPreviewMode?: boolean;
  onTogglePdfPreview?: () => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  data,
  scale,
  documentMode = 'resume',
  onDocumentModeChange,
  onScaleChange,
  onSelectTemplate,
  onSelectFont,
  onLoadResume,
  onOpenATSScore,
  onOpenImport,
  onOpenLiveTrends,
  onOpenTemplatePreviews,
  onBeforePrint,
  onOpenCloudResumes,
  timelineView = false,
  onToggleTimelineView,
  onToggleBrandingWatermark,
  pdfPreviewMode = false,
  onTogglePdfPreview,
}) => {
  const {
    user,
    authLoading,
    signInWithGoogle,
    signOut,
    cloudResumes,
    saveResumeToCloud,
    isSaving,
    saveStatus,
  } = useFirebase();

  const [copied, setCopied] = useState(false);
  const [showSamplesMenu, setShowSamplesMenu] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [exportStatus, setExportStatus] = useState<string>('');
  const [printNotice, setPrintNotice] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  // Subtle branding watermark state ('Created with Resume Builder' on exported PDF)
  const [brandingWatermark, setBrandingWatermark] = useState<boolean>(
    () => data.design.brandingWatermark ?? data.design.watermark?.brandingWatermark ?? true
  );

  useEffect(() => {
    if (data.design.brandingWatermark !== undefined) {
      setBrandingWatermark(data.design.brandingWatermark);
    }
  }, [data.design.brandingWatermark]);

  const handleToggleWatermark = (val: boolean) => {
    setBrandingWatermark(val);
    onToggleBrandingWatermark?.(val);
  };

  // Font Selection Dropdown State & Handlers
  const [showFontMenu, setShowFontMenu] = useState(false);
  const [fontFilter, setFontFilter] = useState<FontCategory | 'all'>('all');
  const fontDropdownRef = useRef<HTMLDivElement>(null);

  // Close font dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (fontDropdownRef.current && !fontDropdownRef.current.contains(event.target as Node)) {
        setShowFontMenu(false);
      }
    };
    if (showFontMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showFontMenu]);

  // Resolved current active font & category
  const { activeFontMeta, category: currentCategory } = resolveTypography(data.design);

  const handleSelectFontItem = (font: GoogleFontMeta) => {
    loadGoogleFont(font.googleFontFamily, font.weights);
    if (onSelectFont) {
      onSelectFont(font);
    }
    setShowFontMenu(false);
  };

  const handleToggleSerifSans = () => {
    if (currentCategory === 'serif') {
      const targetSans = GOOGLE_FONTS_CATALOG.find((f) => f.id === 'plus-jakarta-sans') || GOOGLE_FONTS_CATALOG[0];
      handleSelectFontItem(targetSans);
    } else {
      const targetSerif = GOOGLE_FONTS_CATALOG.find((f) => f.id === 'merriweather') || GOOGLE_FONTS_CATALOG.find((f) => f.category === 'serif')!;
      handleSelectFontItem(targetSerif);
    }
  };

  const filteredFonts = GOOGLE_FONTS_CATALOG.filter((f) => {
    if (fontFilter === 'all') return true;
    return f.category === fontFilter;
  });

  // Primary: Download as PDF via native browser print dialog with standard resume print stylesheet
  const handleDownloadAsPDF = () => {
    setShowExportMenu(false);
    setPrintNotice(true);
    setTimeout(() => setPrintNotice(false), 4000);

    downloadResumeViaPrintDialog({
      candidateName: data.personal.name || 'Resume',
      documentMode,
      brandingWatermark,
      onBeforePrint: () => {
        onBeforePrint?.();
      },
    });
  };

  // Export PDF directly using html2canvas & jsPDF
  const handleExportPDF = async (format: 'a4' | 'letter' = 'a4') => {
    if (isExportingPDF) return;
    setIsExportingPDF(true);
    setShowExportMenu(false);
    
    const candidateName = data.personal.name ? data.personal.name.replace(/\s+/g, '_') : 'Candidate';
    const docSuffix = documentMode === 'coverLetter' ? 'Cover_Letter' : 'Resume';
    const filename = `${candidateName}_${docSuffix}.pdf`;

    try {
      await exportResumeToPDF('resume-canvas-element', {
        filename,
        format,
        brandingWatermark,
        onProgress: (status) => setExportStatus(status),
      });
    } catch (err) {
      console.error('PDF export failed:', err);
    } finally {
      setIsExportingPDF(false);
      setExportStatus('');
    }
  };

  // Browser Print option
  const handleBrowserPrint = () => {
    setShowExportMenu(false);
    handleDownloadAsPDF();
  };

  // Export JSON backup
  const handleExportJSON = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(data, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute(
      'download',
      `${(data.personal.name || 'resume').toLowerCase().replace(/\s+/g, '-')}-enhancv.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Copy plain text for ATS job boards
  const handleCopyPlainText = () => {
    let text = `${data.personal.name || 'Candidate'}\n${data.personal.title || ''}\n`;
    text += `${data.personal.email} | ${data.personal.phone} | ${data.personal.location}\n\n`;
    if (data.summary) {
      text += `SUMMARY\n${data.summary}\n\n`;
    }
    if (data.experiences.length > 0) {
      text += `EXPERIENCE\n`;
      data.experiences.forEach((exp) => {
        text += `${exp.position} - ${exp.company} (${exp.startDate} - ${exp.endDate})\n`;
        exp.bullets.forEach((b) => {
          text += `• ${b}\n`;
        });
        text += `\n`;
      });
    }
    if (data.skills.length > 0) {
      text += `SKILLS\n${data.skills.map((s) => s.name).join(', ')}\n\n`;
    }
    if (data.educations.length > 0) {
      text += `EDUCATION\n`;
      data.educations.forEach((edu) => {
        text += `${edu.degree}, ${edu.school} (${edu.endDate})\n`;
      });
    }

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="h-14 border-b border-stone-200 bg-white px-4 flex items-center justify-between no-print z-30 shrink-0 select-none">
      {/* Brand & Resume Name */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-sm shadow-xs tracking-tight">
            E
          </div>
          <div>
            <span className="font-extrabold text-stone-900 text-sm tracking-tight">
              Enhancv
            </span>
            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded ml-1.5">
              PRO
            </span>
          </div>
        </div>

        {onDocumentModeChange && (
          <div className="hidden sm:flex items-center bg-stone-100 p-0.5 rounded-lg border border-stone-200">
            <button
              type="button"
              onClick={() => onDocumentModeChange('resume')}
              className={`text-[11px] font-bold px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                documentMode === 'resume'
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              Resume
            </button>
            <button
              type="button"
              onClick={() => onDocumentModeChange('coverLetter')}
              className={`text-[11px] font-bold px-2.5 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer ${
                documentMode === 'coverLetter'
                  ? 'bg-white text-purple-700 shadow-2xs'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <span>Cover Letter</span>
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
            </button>
          </div>
        )}

        <div className="hidden md:block h-4 w-px bg-stone-200 mx-1" />

        {/* Template Quick Switcher */}
        <div className="hidden lg:flex items-center gap-1">
          {(['modern', 'compact', 'executive', 'creative', 'technical'] as TemplateId[]).map(
            (t) => (
              <button
                key={t}
                onClick={() => onSelectTemplate(t)}
                className={`text-xs px-2.5 py-1 rounded-md capitalize font-semibold transition-all cursor-pointer ${
                  data.design.template === t
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                {t}
              </button>
            )
          )}
          {onOpenTemplatePreviews && (
            <button
              onClick={onOpenTemplatePreviews}
              className="text-xs px-2.5 py-1 rounded-md font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 flex items-center gap-1 cursor-pointer transition-colors"
              title="Open Full Visual Template Gallery & Previews"
            >
              <Layout className="w-3.5 h-3.5" />
              <span>Preview All</span>
            </button>
          )}

          <div className="h-4 w-px bg-stone-200 mx-1" />

          {/* Font Selection Dropdown (Google Fonts: Serif vs Sans-Serif) */}
          <div className="relative" ref={fontDropdownRef}>
            <button
              type="button"
              onClick={() => setShowFontMenu(!showFontMenu)}
              className={`text-xs px-2.5 py-1.5 rounded-lg border font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                showFontMenu
                  ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                  : 'bg-white hover:bg-stone-50 text-stone-700 border-stone-200 shadow-2xs'
              }`}
              title="Toggle Google fonts (Serif vs Sans-Serif) for resume layout"
            >
              <Type className={`w-3.5 h-3.5 ${showFontMenu ? 'text-white' : 'text-blue-600'}`} />
              <span className="font-semibold max-w-[110px] sm:max-w-[130px] truncate" style={{ fontFamily: activeFontMeta.googleFontFamily }}>
                {activeFontMeta.name}
              </span>
              <span className={`text-[10px] uppercase font-bold px-1.5 py-0.2 rounded ${
                showFontMenu ? 'bg-stone-800 text-stone-300' : 'bg-stone-100 text-stone-500'
              }`}>
                {currentCategory === 'serif' ? 'Serif' : currentCategory === 'mono' ? 'Mono' : 'Sans'}
              </span>
              <ChevronDown className={`w-3 h-3 text-stone-400 transition-transform ${showFontMenu ? 'rotate-180 text-white' : ''}`} />
            </button>

            {showFontMenu && (
              <div className="absolute left-0 mt-1.5 w-76 sm:w-84 bg-white border border-stone-200 rounded-2xl shadow-2xl py-2.5 z-50 animate-fadeIn text-stone-900">
                {/* Header with Title and Quick Serif vs Sans Toggle */}
                <div className="px-3.5 pb-2 border-b border-stone-100 flex items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                      <Type className="w-3.5 h-3.5 text-blue-600" />
                      <span>Resume Font</span>
                    </h4>
                    <p className="text-[10px] text-stone-400">Google Fonts with live preview</p>
                  </div>

                  {/* 1-Click Serif vs Sans Quick Toggle */}
                  <button
                    type="button"
                    onClick={handleToggleSerifSans}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors cursor-pointer border border-blue-200/60 flex items-center gap-1"
                    title="Instantly toggle between Serif and Sans-Serif styles"
                  >
                    <span>{currentCategory === 'serif' ? '⚡ Sans-Serif' : '🏛️ Serif'}</span>
                  </button>
                </div>

                {/* Category Segmented Tabs */}
                <div className="px-3 py-1.5 flex items-center gap-1 bg-stone-50/80 mx-2.5 mt-2 rounded-xl text-[11px] font-semibold">
                  {(['all', 'sans', 'serif', 'mono'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFontFilter(cat)}
                      className={`flex-1 py-1 rounded-lg capitalize transition-all cursor-pointer text-center ${
                        fontFilter === cat
                          ? 'bg-white text-stone-900 shadow-2xs font-bold'
                          : 'text-stone-500 hover:text-stone-900'
                      }`}
                    >
                      {cat === 'all' ? 'All' : cat === 'sans' ? 'Sans' : cat === 'serif' ? 'Serif' : 'Mono'}
                    </button>
                  ))}
                </div>

                {/* Font List */}
                <div className="max-h-64 overflow-y-auto px-2 py-1 space-y-0.5 mt-1">
                  {filteredFonts.map((font) => {
                    const isSelected = activeFontMeta.id === font.id || activeFontMeta.googleFontFamily.toLowerCase() === font.googleFontFamily.toLowerCase();

                    return (
                      <button
                        key={font.id}
                        type="button"
                        onClick={() => handleSelectFontItem(font)}
                        className={`w-full text-left px-3 py-2 rounded-xl transition-all flex items-center justify-between group cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50/80 text-blue-900 font-bold border border-blue-200/60'
                            : 'hover:bg-stone-50 text-stone-800'
                        }`}
                      >
                        <div className="flex flex-col min-w-0 pr-2">
                          <span 
                            className="text-xs sm:text-[13px] truncate"
                            style={{ fontFamily: font.googleFontFamily }}
                          >
                            {font.name}
                          </span>
                          <span className="text-[10px] text-stone-400 group-hover:text-stone-600 truncate font-sans font-normal">
                            {font.bestFor} · {font.tagline}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded font-sans ${
                            font.category === 'serif'
                              ? 'bg-amber-100/70 text-amber-800'
                              : font.category === 'mono'
                              ? 'bg-purple-100/70 text-purple-800'
                              : 'bg-stone-100 text-stone-600'
                          }`}>
                            {font.category}
                          </span>
                          {isSelected && (
                            <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Dropdown Footer */}
                <div className="px-3.5 pt-2 mt-1 border-t border-stone-100 text-[10px] text-stone-400 flex items-center justify-between">
                  <span>Applied live to headers, body & PDF</span>
                  <span className="font-semibold text-stone-500">{filteredFonts.length} fonts</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Center Zoom Controls */}
      <div className="hidden sm:flex items-center gap-1.5 bg-stone-100 px-2 py-1 rounded-lg text-xs font-semibold text-stone-700">
        <button
          onClick={() => onScaleChange(Math.max(0.6, Number((scale - 0.1).toFixed(1))))}
          className="p-1 hover:bg-white rounded text-stone-600 cursor-pointer"
          title="Zoom out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <span className="w-11 text-center font-mono">{Math.round(scale * 100)}%</span>
        <button
          onClick={() => onScaleChange(Math.min(1.4, Number((scale + 0.1).toFixed(1))))}
          className="p-1 hover:bg-white rounded text-stone-600 cursor-pointer"
          title="Zoom in"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onScaleChange(1)}
          className="p-1 hover:bg-white rounded text-stone-400 hover:text-stone-700 cursor-pointer"
          title="Reset zoom to 100%"
        >
          <RotateCcw className="w-3 h-3" />
        </button>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        {/* Timeline View Toggle Button */}
        {documentMode === 'resume' && onToggleTimelineView && (
          <button
            id="header-timeline-toggle-btn"
            type="button"
            onClick={onToggleTimelineView}
            className={`hidden xl:flex px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold items-center gap-1.5 transition-all cursor-pointer border ${
              timelineView
                ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                : 'bg-white text-stone-700 hover:text-stone-900 border-stone-200 hover:bg-stone-50'
            }`}
            title={timelineView ? 'Return to standard document resume view' : 'Show graphical career progression timeline view'}
          >
            <TrendingUp className={`w-3.5 h-3.5 ${timelineView ? 'text-white' : 'text-blue-600'}`} />
            <span className="hidden md:inline">Timeline View</span>
            {timelineView && (
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
            )}
          </button>
        )}

        {/* PDF Preview Mode (Pagination & Sheet Borders) Toggle Button */}
        {onTogglePdfPreview && (
          <button
            id="header-pdf-preview-toggle-btn"
            type="button"
            onClick={onTogglePdfPreview}
            className={`hidden md:flex px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold items-center gap-1.5 transition-all cursor-pointer border ${
              pdfPreviewMode
                ? 'bg-amber-500 text-white border-amber-600 shadow-2xs'
                : 'bg-white text-stone-700 hover:text-stone-900 border-stone-200 hover:bg-stone-50'
            }`}
            title={pdfPreviewMode ? 'Exit PDF pagination preview' : 'Preview exact PDF page breaks & printable boundaries'}
          >
            <FileText className={`w-3.5 h-3.5 ${pdfPreviewMode ? 'text-white' : 'text-amber-600'}`} />
            <span className="hidden xl:inline">PDF Preview</span>
            <span className="xl:hidden">PDF Mode</span>
            {pdfPreviewMode && (
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
            )}
          </button>
        )}

        {/* Share via QR Code Button */}
        <button
          id="header-share-qr-btn"
          type="button"
          onClick={() => setShowQRModal(true)}
          className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/90 text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer group shrink-0"
          title="Generate scannable QR Code pointing to public read-only resume"
        >
          <QrCode className="w-3.5 h-3.5 text-emerald-600 group-hover:scale-110 transition-transform" />
          <span className="hidden sm:inline">Share via QR Code</span>
          <span className="sm:hidden">QR</span>
        </button>

        {/* Sample Resumes Dropdown */}
        <div className="relative hidden xl:block">
          <button
            onClick={() => setShowSamplesMenu(!showSamplesMenu)}
            className="px-2.5 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-stone-700 flex items-center gap-1.5 cursor-pointer"
          >
            <FolderOpen className="w-3.5 h-3.5 text-stone-500" />
            <span className="hidden sm:inline">Samples</span>
          </button>

          {showSamplesMenu && (
            <div className="absolute right-0 mt-1 w-56 bg-white border border-stone-200 rounded-xl shadow-xl py-1.5 z-50">
              <div className="px-3 py-1 text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                Load Example
              </div>
              <button
                onClick={() => {
                  onLoadResume(SAMPLE_RESUMES.softwareEngineer);
                  setShowSamplesMenu(false);
                }}
                className="w-full px-3 py-1.5 text-left text-xs font-medium text-stone-700 hover:bg-blue-50 hover:text-blue-700"
              >
                Software Engineer (Tech)
              </button>
              <button
                onClick={() => {
                  onLoadResume(SAMPLE_RESUMES.productManager);
                  setShowSamplesMenu(false);
                }}
                className="w-full px-3 py-1.5 text-left text-xs font-medium text-stone-700 hover:bg-purple-50 hover:text-purple-700"
              >
                Product Manager (Executive)
              </button>
              <button
                onClick={() => {
                  onLoadResume(SAMPLE_RESUMES.growthMarketer);
                  setShowSamplesMenu(false);
                }}
                className="w-full px-3 py-1.5 text-left text-xs font-medium text-stone-700 hover:bg-amber-50 hover:text-amber-700"
              >
                Growth Marketer (Creative)
              </button>
            </div>
          )}
        </div>

        {/* Live Search Trends Button (Google Grounding) */}
        {onOpenLiveTrends && (
          <button
            onClick={onOpenLiveTrends}
            className="hidden xl:flex px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold items-center gap-1.5 cursor-pointer border border-blue-200"
            title="Google Search Grounded hiring trends & company research"
          >
            <Globe className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden md:inline">Market Trends</span>
          </button>
        )}

        {/* Import */}
        <button
          onClick={onOpenImport}
          className="hidden xl:flex px-2.5 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-stone-700 items-center gap-1.5 cursor-pointer"
          title="Import resume from text or JSON"
        >
          <FileUp className="w-3.5 h-3.5 text-stone-500" />
          <span className="hidden sm:inline">Import</span>
        </button>

        {/* ATS Score Audit Button */}
        <button
          onClick={onOpenATSScore}
          className="hidden lg:flex px-2.5 py-1.5 rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-100 text-xs font-bold items-center gap-1.5 cursor-pointer border border-purple-200"
        >
          <Sparkles className="w-3.5 h-3.5 text-purple-600" />
          <span>ATS Score</span>
        </button>

        {/* Copy Plain Text */}
        <button
          onClick={handleCopyPlainText}
          className="p-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-stone-600 cursor-pointer hidden md:flex"
          title="Copy formatted plain text for ATS portals"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
        </button>

        {/* Export JSON */}
        <button
          onClick={handleExportJSON}
          className="p-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-stone-600 cursor-pointer hidden md:flex"
          title="Save / Backup JSON file"
        >
          <FileDown className="w-4 h-4" />
        </button>

        {/* Cloud Resumes Drawer / Modal Trigger */}
        {onOpenCloudResumes && (
          <button
            onClick={onOpenCloudResumes}
            className="hidden lg:flex px-2.5 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-stone-700 items-center gap-1.5 cursor-pointer"
            title="Manage saved resumes stored in Firebase Firestore"
          >
            <Cloud className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden lg:inline">Cloud Resumes</span>
            {cloudResumes.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700">
                {cloudResumes.length}
              </span>
            )}
          </button>
        )}

        {/* Cloud Save Button for Authenticated Users */}
        {user && (
          <button
            onClick={() => saveResumeToCloud(data, undefined, documentMode)}
            disabled={isSaving}
            className={`hidden lg:flex px-2.5 py-1.5 rounded-lg text-xs font-bold items-center gap-1.5 transition-colors cursor-pointer border ${
              saveStatus === 'saved'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : saveStatus === 'saving'
                ? 'bg-blue-50 text-blue-700 border-blue-200'
                : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
            }`}
            title={saveStatus === 'saved' ? 'Saved to Cloud' : 'Save current resume changes to Firestore'}
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
            ) : saveStatus === 'saved' ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Cloud className="w-3.5 h-3.5 text-blue-600" />
            )}
            <span className="hidden md:inline">
              {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'saved' ? 'Saved' : 'Save'}
            </span>
          </button>
        )}

        {/* Google Authentication / User Profile */}
        {user ? (
          <div className="relative hidden lg:block">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-xl hover:bg-stone-100 border border-stone-200 transition-colors cursor-pointer text-xs font-semibold text-stone-700"
              title={`Logged in as ${user.email}`}
            >
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  className="w-5 h-5 rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
                  {user.displayName?.charAt(0) || user.email?.charAt(0) || 'U'}
                </div>
              )}
              <span className="hidden xl:inline max-w-[80px] truncate">{user.displayName || 'Account'}</span>
              <ChevronDown className="w-3 h-3 text-stone-400" />
            </button>

            {showUserMenu && (
              <div 
                className="absolute right-0 top-full mt-2 w-56 bg-white border border-stone-200 rounded-2xl shadow-xl py-2 z-50 text-stone-800 animate-in fade-in"
                onClick={() => setShowUserMenu(false)}
              >
                <div className="px-3.5 py-2 border-b border-stone-100">
                  <div className="text-xs font-bold text-stone-900 truncate">
                    {user.displayName || 'Candidate'}
                  </div>
                  <div className="text-[11px] text-stone-500 truncate mt-0.5">
                    {user.email}
                  </div>
                </div>

                {onOpenCloudResumes && (
                  <button
                    onClick={onOpenCloudResumes}
                    className="w-full px-3.5 py-2 text-left text-xs font-medium hover:bg-stone-50 flex items-center gap-2 text-stone-700 cursor-pointer"
                  >
                    <Cloud className="w-4 h-4 text-blue-600" />
                    <span>Manage Cloud Resumes ({cloudResumes.length})</span>
                  </button>
                )}

                <button
                  onClick={signOut}
                  className="w-full px-3.5 py-2 text-left text-xs font-medium hover:bg-red-50 text-red-600 flex items-center gap-2 cursor-pointer border-t border-stone-100 mt-1"
                >
                  <LogOut className="w-4 h-4 text-red-500" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={signInWithGoogle}
            disabled={authLoading}
            className="hidden lg:flex px-2.5 sm:px-3 py-1.5 rounded-xl bg-white hover:bg-stone-50 border border-stone-200 hover:border-stone-300 text-stone-800 text-xs font-bold items-center gap-2 shadow-2xs transition-all cursor-pointer"
            title="Sign in with Google to sync resumes with Firebase"
          >
            {authLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-stone-400" />
            ) : (
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            )}
            <span className="hidden sm:inline">Sign in</span>
          </button>
        )}

        {/* Download as PDF Button (window.print() Browser Print Functionality) */}
        <div className="relative flex items-center shrink-0">
          <button
            id="download-pdf-primary-btn"
            onClick={handleDownloadAsPDF}
            className="px-2.5 sm:px-3.5 py-2 rounded-l-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 sm:gap-2 shadow-xs transition-all cursor-pointer"
            title="Download formatted resume as PDF using browser print functionality (Save as PDF)"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download as PDF</span>
            <span className="sm:hidden">PDF</span>
          </button>
          <button
            id="download-pdf-options-btn"
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="p-2 border-l border-blue-500 rounded-r-xl bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
            title="More PDF export and print options (Save as PDF, Direct jsPDF, Print to Paper)"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

        {/* Mobile Tools Menu Toggle Button (< lg screens) */}
        <button
          id="header-mobile-menu-btn"
          type="button"
          onClick={() => setShowMobileMenu(!showMobileMenu)}
          className={`p-2 rounded-xl border transition-all cursor-pointer lg:hidden flex items-center justify-center shrink-0 ml-1.5 ${
            showMobileMenu
              ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
              : 'bg-white hover:bg-stone-50 text-stone-700 border-stone-200 shadow-2xs'
          }`}
          title="Open Templates, Typography, and Tools"
          aria-label="Toggle mobile menu"
        >
          {showMobileMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>

          {/* Export Options & Print Guide Dropdown */}
          {showExportMenu && (
            <div 
              id="export-options-menu"
              className="absolute right-0 top-full mt-2 w-80 bg-white border border-stone-200 rounded-2xl shadow-2xl py-2 z-50 text-stone-800 animate-fadeIn"
            >
              <div className="px-3 py-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                PDF Export & Print
              </div>

              {/* Primary: Download as PDF via browser print (window.print) */}
              <button
                onClick={handleDownloadAsPDF}
                className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-blue-50 flex items-start gap-2.5 transition-colors group cursor-pointer"
              >
                <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700 group-hover:bg-blue-600 group-hover:text-white transition-colors mt-0.5">
                  <Download className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-stone-900 group-hover:text-blue-700">Download as PDF</span>
                    <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-blue-100 text-blue-800">
                      Recommended
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-500 mt-0.5">
                    Uses window.print() with exact CSS print styles &amp; vector typography.
                  </div>
                </div>
              </button>

              {/* Direct jsPDF Engine Download (A4) */}
              <button
                onClick={() => handleExportPDF('a4')}
                disabled={isExportingPDF}
                className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-stone-50 flex items-start gap-2.5 transition-colors group cursor-pointer disabled:opacity-50"
              >
                <div className="p-1.5 rounded-lg bg-stone-100 text-stone-600 group-hover:bg-stone-200 transition-colors mt-0.5">
                  {isExportingPDF ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-stone-900">Direct Download (jsPDF)</span>
                    <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-stone-100 text-stone-700">
                      A4
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-500 mt-0.5">
                    Client-side file export via html2canvas &amp; jsPDF.
                  </div>
                </div>
              </button>

              {/* US Letter format via jsPDF */}
              <button
                onClick={() => handleExportPDF('letter')}
                disabled={isExportingPDF}
                className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-stone-50 flex items-start gap-2.5 transition-colors group cursor-pointer disabled:opacity-50"
              >
                <div className="p-1.5 rounded-lg bg-stone-100 text-stone-600 group-hover:bg-stone-200 transition-colors mt-0.5">
                  <FileDown className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-stone-900">
                    Direct Download (US Letter)
                  </div>
                  <div className="text-[11px] text-stone-500 mt-0.5">
                    US Letter size (8.5 × 11 in) via jsPDF.
                  </div>
                </div>
              </button>

              {/* Physical Paper Print */}
              <button
                onClick={handleBrowserPrint}
                className="w-full px-3.5 py-2.5 text-left text-xs font-medium hover:bg-stone-50 flex items-start gap-2.5 transition-colors group cursor-pointer"
              >
                <div className="p-1.5 rounded-lg bg-stone-100 text-stone-600 group-hover:bg-stone-200 transition-colors mt-0.5">
                  <Printer className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-stone-900">Print to Paper (Ctrl+P)</div>
                  <div className="text-[11px] text-stone-500 mt-0.5">
                    Send directly to your local or network printer.
                  </div>
                </div>
              </button>

              {/* PDF Preview Mode / Page Breaks Trigger */}
              {onTogglePdfPreview && (
                <button
                  type="button"
                  onClick={() => {
                    setShowExportMenu(false);
                    if (!pdfPreviewMode) {
                      onTogglePdfPreview();
                    }
                  }}
                  className={`w-full px-3.5 py-2.5 text-left text-xs font-medium flex items-center gap-2.5 transition-colors group cursor-pointer border-t border-stone-100 ${
                    pdfPreviewMode ? 'bg-amber-50 text-amber-900' : 'hover:bg-amber-50/60'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg transition-colors ${
                    pdfPreviewMode 
                      ? 'bg-amber-500 text-white' 
                      : 'bg-amber-100 text-amber-700 group-hover:bg-amber-500 group-hover:text-white'
                  }`}>
                    <Scissors className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-stone-900 group-hover:text-amber-800">
                        Check Page Breaks (PDF Mode)
                      </span>
                      {pdfPreviewMode && (
                        <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-amber-200 text-amber-900">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-stone-500 mt-0.5">
                      Preview cut lines &amp; test 1-page fit before printing
                    </div>
                  </div>
                </button>
              )}

              {/* Branding Watermark Toggle */}
              <div className="mx-3 my-2 p-2.5 rounded-xl bg-stone-50 border border-stone-200/80 flex items-center justify-between">
                <div className="flex flex-col pr-2">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-stone-900">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    <span>Branding Watermark</span>
                  </div>
                  <span className="text-[10px] text-stone-500 mt-0.5">
                    "Created with Resume Builder" footer on exported PDF
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={brandingWatermark}
                  onClick={() => handleToggleWatermark(!brandingWatermark)}
                  className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer shrink-0 ${
                    brandingWatermark ? 'bg-blue-600' : 'bg-stone-300'
                  }`}
                  title={brandingWatermark ? 'Disable branding watermark' : 'Enable branding watermark'}
                >
                  <div
                    className={`w-3.5 h-3.5 rounded-full bg-white transition-transform absolute top-[3px] ${
                      brandingWatermark ? 'left-[19px]' : 'left-[3px]'
                    }`}
                  />
                </button>
              </div>

              {/* Print Dialog Instructions / Hints */}
              <div className="mx-3 mt-1 mb-1 p-2.5 bg-blue-50/70 border border-blue-200/80 rounded-xl text-[11px] text-blue-900 space-y-1">
                <div className="flex items-center gap-1 font-bold text-blue-900 text-[11px]">
                  <Info className="w-3.5 h-3.5 text-blue-600" />
                  <span>To save as PDF in print dialog:</span>
                </div>
                <ul className="list-disc ml-4 space-y-0.5 text-blue-800 text-[10px]">
                  <li>Destination: Select <b>Save as PDF</b></li>
                  <li>Margins: <b>Default</b> (Standard 12mm margins provided)</li>
                  <li>Options: Check <b>Background graphics</b> for exact colors</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Temporary Feedback Notification for Print Trigger */}
        {printNotice && (
          <div className="fixed bottom-6 right-6 bg-stone-900 text-white px-4 py-3 rounded-2xl shadow-2xl z-50 text-xs flex items-center gap-3 border border-stone-700 animate-in fade-in slide-in-from-bottom-2 no-print">
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center shrink-0 shadow-xs">
              <Download className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-bold flex items-center gap-1.5">
                <span>Opening Print Dialog...</span>
                <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-blue-500/30 text-blue-200">
                  Save as PDF
                </span>
              </div>
              <div className="text-stone-300 text-[11px] mt-0.5">
                In the print window, choose <b>Save as PDF</b> as Destination to download your resume file.
              </div>
            </div>
          </div>
        )}

        {/* Share via QR Code Modal */}
        <ShareQRCodeModal
          isOpen={showQRModal}
          onClose={() => setShowQRModal(false)}
          data={data}
        />

        {/* Mobile Tools & Navigation Menu Drawer (< lg screens) */}
        {showMobileMenu && (
          <div 
            className="fixed inset-x-0 top-14 bottom-0 bg-stone-900/60 backdrop-blur-xs z-50 lg:hidden flex flex-col justify-start animate-fadeIn no-print"
            onClick={() => setShowMobileMenu(false)}
          >
            <div 
              className="bg-white border-b border-stone-200 shadow-2xl max-h-[85vh] overflow-y-auto p-4 sm:p-6 space-y-5 rounded-b-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header / Mode Indicator */}
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                    Mobile Tools &amp; Navigation
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowMobileMenu(false)}
                  className="p-1 rounded-lg hover:bg-stone-100 text-stone-500 hover:text-stone-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Document Mode Toggle: Resume vs Cover Letter */}
              {onDocumentModeChange && (
                <div className="bg-stone-100 p-1 rounded-xl flex items-center gap-1 border border-stone-200">
                  <button
                    type="button"
                    onClick={() => {
                      onDocumentModeChange('resume');
                      setShowMobileMenu(false);
                    }}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      documentMode === 'resume'
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 text-blue-600" />
                    <span>Resume</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDocumentModeChange('coverLetter');
                      setShowMobileMenu(false);
                    }}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      documentMode === 'coverLetter'
                        ? 'bg-white text-purple-700 shadow-xs'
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
              )}

              {/* Zoom & Canvas Fit Controller */}
              <div className="bg-stone-50 border border-stone-200/80 rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <ZoomIn className="w-4 h-4 text-stone-500" />
                  <span className="text-xs font-bold text-stone-800">Canvas Zoom:</span>
                  <span className="font-mono text-xs font-bold text-stone-700 bg-white border border-stone-200 px-2 py-0.5 rounded shadow-2xs">
                    {Math.round(scale * 100)}%
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onScaleChange(Math.max(0.35, Number((scale - 0.1).toFixed(2))))}
                    className="p-1.5 bg-white border border-stone-200 rounded-lg text-stone-600 hover:bg-stone-100 cursor-pointer"
                    title="Zoom out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onScaleChange(0.5)}
                    className="px-2 py-1 bg-white border border-stone-200 rounded-lg text-[10px] font-bold text-stone-600 hover:bg-stone-100 cursor-pointer"
                    title="Fit 50%"
                  >
                    50%
                  </button>
                  <button
                    type="button"
                    onClick={() => onScaleChange(1)}
                    className="px-2 py-1 bg-white border border-stone-200 rounded-lg text-[10px] font-bold text-stone-600 hover:bg-stone-100 cursor-pointer"
                    title="100% true size"
                  >
                    100%
                  </button>
                  <button
                    type="button"
                    onClick={() => onScaleChange(Math.min(1.4, Number((scale + 0.1).toFixed(2))))}
                    className="p-1.5 bg-white border border-stone-200 rounded-lg text-stone-600 hover:bg-stone-100 cursor-pointer"
                    title="Zoom in"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 1. Templates Gallery */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                    <Layout className="w-3.5 h-3.5 text-blue-600" />
                    Template Theme
                  </span>
                  {onOpenTemplatePreviews && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowMobileMenu(false);
                        onOpenTemplatePreviews();
                      }}
                      className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                    >
                      <span>Visual Gallery</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(['modern', 'compact', 'executive', 'creative', 'technical'] as TemplateId[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        onSelectTemplate(t);
                        setShowMobileMenu(false);
                      }}
                      className={`py-2 px-3 rounded-xl capitalize text-xs font-bold border transition-all text-center cursor-pointer ${
                        data.design.template === t
                          ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                          : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-200'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Resume Google Fonts */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                    <Type className="w-3.5 h-3.5 text-blue-600" />
                    Typography ({activeFontMeta.name})
                  </span>
                  <span className="text-[10px] text-stone-400 font-semibold">Google Fonts</span>
                </div>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-1.5 bg-stone-50 border border-stone-200 rounded-xl">
                  {GOOGLE_FONTS_CATALOG.slice(0, 8).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        handleSelectFontItem(f);
                        setShowMobileMenu(false);
                      }}
                      className={`p-2 rounded-lg text-left text-xs transition-all border cursor-pointer ${
                        activeFontMeta.id === f.id
                          ? 'bg-blue-600 text-white font-bold border-blue-600 shadow-2xs'
                          : 'bg-white hover:bg-stone-100 text-stone-700 border-stone-200'
                      }`}
                    >
                      <span className="block truncate" style={{ fontFamily: f.googleFontFamily }}>
                        {f.name}
                      </span>
                      <span className={`text-[9px] uppercase font-semibold ${
                        activeFontMeta.id === f.id ? 'text-blue-100' : 'text-stone-400'
                      }`}>
                        {f.category}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. AI & Career Analysis Tools */}
              <div>
                <span className="text-xs font-bold text-stone-800 block mb-2">
                  AI &amp; Career Tools
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMobileMenu(false);
                      onOpenATSScore();
                    }}
                    className="p-3 bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors text-left cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
                    <div>
                      <div>ATS Score Audit</div>
                      <div className="text-[10px] text-purple-600 font-normal">Check keyword match</div>
                    </div>
                  </button>

                  {onOpenLiveTrends && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowMobileMenu(false);
                        onOpenLiveTrends();
                      }}
                      className="p-3 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors text-left cursor-pointer"
                    >
                      <Globe className="w-4 h-4 text-blue-600 shrink-0" />
                      <div>
                        <div>Market Trends</div>
                        <div className="text-[10px] text-blue-600 font-normal">Live hiring data</div>
                      </div>
                    </button>
                  )}

                  {documentMode === 'resume' && onToggleTimelineView && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowMobileMenu(false);
                        onToggleTimelineView();
                      }}
                      className={`p-3 border rounded-xl text-xs font-bold flex items-center gap-2 transition-colors text-left cursor-pointer ${
                        timelineView
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-200'
                      }`}
                    >
                      <TrendingUp className={`w-4 h-4 shrink-0 ${timelineView ? 'text-white' : 'text-blue-600'}`} />
                      <div>
                        <div>{timelineView ? 'Document View' : 'Timeline View'}</div>
                        <div className={`text-[10px] font-normal ${timelineView ? 'text-blue-100' : 'text-stone-400'}`}>
                          Career progression
                        </div>
                      </div>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setShowMobileMenu(false);
                      onOpenImport();
                    }}
                    className="p-3 bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors text-left cursor-pointer"
                  >
                    <FileUp className="w-4 h-4 text-stone-600 shrink-0" />
                    <div>
                      <div>Import Resume</div>
                      <div className="text-[10px] text-stone-400 font-normal">PDF, text, JSON</div>
                    </div>
                  </button>

                  {onTogglePdfPreview && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowMobileMenu(false);
                        onTogglePdfPreview();
                      }}
                      className={`p-3 border rounded-xl text-xs font-bold flex items-center gap-2 transition-colors text-left cursor-pointer col-span-2 ${
                        pdfPreviewMode
                          ? 'bg-amber-500 text-white border-amber-600 shadow-2xs'
                          : 'bg-stone-50 hover:bg-stone-100 text-stone-800 border-stone-200'
                      }`}
                    >
                      <Scissors className={`w-4 h-4 shrink-0 ${pdfPreviewMode ? 'text-white' : 'text-amber-600'}`} />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span>{pdfPreviewMode ? 'Exit PDF Preview' : 'PDF Preview & Page Breaks'}</span>
                          {pdfPreviewMode && (
                            <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-amber-600 text-white font-extrabold">
                              Active
                            </span>
                          )}
                        </div>
                        <div className={`text-[10px] font-normal ${pdfPreviewMode ? 'text-amber-100' : 'text-stone-500'}`}>
                          Simulate exact page break cut lines before printing
                        </div>
                      </div>
                    </button>
                  )}
                </div>
              </div>

              {/* 4. Examples & Samples */}
              <div>
                <span className="text-xs font-bold text-stone-800 block mb-2">
                  Sample Resumes
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onLoadResume(SAMPLE_RESUMES.softwareEngineer);
                      setShowMobileMenu(false);
                    }}
                    className="p-2 bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200 rounded-xl text-[11px] font-bold text-center cursor-pointer"
                  >
                    Software Eng
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onLoadResume(SAMPLE_RESUMES.productManager);
                      setShowMobileMenu(false);
                    }}
                    className="p-2 bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200 rounded-xl text-[11px] font-bold text-center cursor-pointer"
                  >
                    Product Mgr
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onLoadResume(SAMPLE_RESUMES.growthMarketer);
                      setShowMobileMenu(false);
                    }}
                    className="p-2 bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200 rounded-xl text-[11px] font-bold text-center cursor-pointer"
                  >
                    Marketer
                  </button>
                </div>
              </div>

              {/* 5. Download & Sharing Tools */}
              <div>
                <span className="text-xs font-bold text-stone-800 block mb-2">
                  Download &amp; Export
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMobileMenu(false);
                      handleDownloadAsPDF();
                    }}
                    className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xs text-left"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <div>
                      <div>Download PDF</div>
                      <div className="text-[10px] text-blue-200 font-normal">window.print() exact</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowMobileMenu(false);
                      setShowQRModal(true);
                    }}
                    className="p-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer text-left"
                  >
                    <QrCode className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <div>Share QR Code</div>
                      <div className="text-[10px] text-emerald-600 font-normal">Public web link</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowMobileMenu(false);
                      handleCopyPlainText();
                    }}
                    className="p-3 bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200 rounded-xl text-xs font-bold flex items-center gap-2 text-left cursor-pointer"
                  >
                    <Copy className="w-4 h-4 text-stone-500 shrink-0" />
                    <div>
                      <div>{copied ? 'Copied!' : 'Copy Plain Text'}</div>
                      <div className="text-[10px] text-stone-400 font-normal">For ATS job portals</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowMobileMenu(false);
                      handleExportJSON();
                    }}
                    className="p-3 bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200 rounded-xl text-xs font-bold flex items-center gap-2 text-left cursor-pointer"
                  >
                    <FileDown className="w-4 h-4 text-stone-500 shrink-0" />
                    <div>
                      <div>Backup JSON</div>
                      <div className="text-[10px] text-stone-400 font-normal">Save raw data file</div>
                    </div>
                  </button>
                </div>

                {/* Branding Watermark Mobile Toggle */}
                <div className="mt-2.5 p-2.5 bg-stone-50 border border-stone-200 rounded-xl flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      <span>Footer Watermark</span>
                    </div>
                    <div className="text-[10px] text-stone-500 mt-0.5">
                      "Created with Resume Builder" on PDF export
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={brandingWatermark}
                    onClick={() => handleToggleWatermark(!brandingWatermark)}
                    className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer shrink-0 ${
                      brandingWatermark ? 'bg-blue-600' : 'bg-stone-300'
                    }`}
                  >
                    <div
                      className={`w-3.5 h-3.5 rounded-full bg-white transition-transform absolute top-[3px] ${
                        brandingWatermark ? 'left-[19px]' : 'left-[3px]'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* 6. Cloud Storage & Account */}
              <div className="pt-2 border-t border-stone-100">
                {user ? (
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2">
                      <img
                        src={user.photoURL || ''}
                        alt={user.displayName || 'User'}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div className="text-xs">
                        <div className="font-bold text-stone-900 truncate max-w-[130px]">{user.displayName}</div>
                        <div className="text-[10px] text-stone-400 truncate max-w-[130px]">{user.email}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {onOpenCloudResumes && (
                        <button
                          onClick={() => {
                            setShowMobileMenu(false);
                            onOpenCloudResumes();
                          }}
                          className="px-2.5 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold cursor-pointer"
                        >
                          Cloud ({cloudResumes.length})
                        </button>
                      )}
                      <button
                        onClick={signOut}
                        className="p-2 text-stone-400 hover:text-red-600 rounded-lg cursor-pointer"
                        title="Sign Out"
                      >
                        <LogOut className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setShowMobileMenu(false);
                      signInWithGoogle();
                    }}
                    className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Sign in with Google to Sync Resumes</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

