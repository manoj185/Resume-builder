import React, { useState, useEffect } from 'react';
import { ResumeData, TemplateId, DocumentMode } from './types';
import { DEFAULT_RESUME } from './data/sampleResumes';
import { HeaderNav } from './components/HeaderNav';
import { EditorSidebar } from './components/EditorSidebar';
import { ResumePreview } from './components/ResumePreview';
import { CoverLetterPreview } from './components/CoverLetterPreview';
import { AIBulletModal } from './components/AIBulletModal';
import { AIScoreModal } from './components/AIScoreModal';
import { ImportModal } from './components/ImportModal';
import { MarketTrendsModal } from './components/MarketTrendsModal';
import { TemplatePreviewModal } from './components/TemplatePreviewModal';
import { CloudResumesModal } from './components/CloudResumesModal';
import { LinkedInImportModal } from './components/LinkedInImportModal';
import { PublicResumeView } from './components/PublicResumeView';
import { FirebaseProvider } from './context/FirebaseContext';
import { Edit3, Eye, ZoomIn, ZoomOut, Download, RotateCcw, QrCode, TrendingUp, FileText } from 'lucide-react';
import { loadGoogleFont } from './utils/googleFonts';
import { PaperFormat } from './components/PDFPageBreakOverlay';

const STORAGE_KEY = 'enhancv_builder_resume_v1';

function ResumeAppContent() {
  // Check if opening a public shared read-only link (?share=... or ?view=...)
  const [publicShareId, setPublicShareId] = useState<string | null>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('share') || params.get('view') || null;
    } catch {
      return null;
    }
  });

  // Initialize from localStorage or default
  const [resumeData, setResumeData] = useState<ResumeData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.personal && parsed?.design) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to load saved resume from localStorage', e);
    }
    return DEFAULT_RESUME;
  });

  const [documentMode, setDocumentMode] = useState<DocumentMode>('resume');
  const [scale, setScale] = useState<number>(1);
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [pdfPreviewMode, setPdfPreviewMode] = useState<boolean>(false);
  const [paperFormat, setPaperFormat] = useState<PaperFormat>('a4');

  // Modals state
  const [bulletModal, setBulletModal] = useState<{
    isOpen: boolean;
    text: string;
    role: string;
    onApply: (newText: string) => void;
  }>({
    isOpen: false,
    text: '',
    role: '',
    onApply: () => {},
  });

  const [showATSModal, setShowATSModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showLinkedInModal, setShowLinkedInModal] = useState(false);
  const [showTrendsModal, setShowTrendsModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showCloudModal, setShowCloudModal] = useState(false);
  const [timelineView, setTimelineView] = useState(false);

  // Auto-save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(resumeData));
    } catch (e) {
      console.warn('Could not save to localStorage', e);
    }
  }, [resumeData]);

  // Dynamic responsive scale calculation for 820px canvas across all devices
  const calculateFitScale = (w: number) => {
    if (w < 480) {
      // Mobile smartphones (360px–480px)
      return Number(Math.max(0.35, Math.min(0.55, (w - 16) / 820)).toFixed(2));
    } else if (w < 768) {
      // Large phones & small tablets
      return Number(Math.max(0.5, Math.min(0.85, (w - 32) / 820)).toFixed(2));
    } else if (w < 1024) {
      // Tablets (iPad portrait/landscape in preview tab)
      return Number(Math.max(0.65, Math.min(0.95, (w - 48) / 820)).toFixed(2));
    } else if (w < 1366) {
      // Laptops with split sidebar
      return Number(Math.max(0.65, Math.min(1.0, (w - 490 - 48) / 820)).toFixed(2));
    } else {
      // Standard 1440px+ desktop
      return 1;
    }
  };

  // Adjust default scale dynamically on mobile, tablet, and desktop screens
  useEffect(() => {
    const handleResize = () => {
      setScale(calculateFitScale(window.innerWidth));
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Ensure preview canvas is rendered when print dialog is invoked (including via Ctrl+P / Cmd+P)
  useEffect(() => {
    const handleBeforePrint = () => {
      setMobileTab('preview');
    };
    window.addEventListener('beforeprint', handleBeforePrint);
    return () => window.removeEventListener('beforeprint', handleBeforePrint);
  }, []);

  const handleOpenAIBullet = (
    text: string,
    role: string,
    onApply: (newText: string) => void
  ) => {
    setBulletModal({
      isOpen: true,
      text,
      role,
      onApply,
    });
  };

  // Public Read-Only Mode (Recruiter viewing shared QR code link)
  if (publicShareId) {
    return (
      <PublicResumeView
        shareId={publicShareId}
        onExitToEditor={(clonedData) => {
          if (clonedData) {
            setResumeData(clonedData);
          }
          const url = new URL(window.location.href);
          url.searchParams.delete('share');
          url.searchParams.delete('view');
          window.history.pushState({}, '', url.pathname);
          setPublicShareId(null);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-stone-100 text-stone-900 font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Top Navbar */}
      <HeaderNav
        data={resumeData}
        scale={scale}
        documentMode={documentMode}
        onDocumentModeChange={setDocumentMode}
        onScaleChange={setScale}
        onSelectTemplate={(tmpl: TemplateId) =>
          setResumeData({
            ...resumeData,
            design: { ...resumeData.design, template: tmpl },
          })
        }
        onSelectFont={(fontMeta) => {
          loadGoogleFont(fontMeta.googleFontFamily, fontMeta.weights);
          setResumeData((prev) => ({
            ...prev,
            design: {
              ...prev.design,
              font: fontMeta.id,
              typography: {
                category: fontMeta.category,
                fontFamily: fontMeta.googleFontFamily,
                headingFontFamily: prev.design.typography?.headingFontFamily,
                pairMode: prev.design.typography?.pairMode || 'unified',
              },
            },
          }));
        }}
        onLoadResume={setResumeData}
        onOpenATSScore={() => setShowATSModal(true)}
        onOpenImport={() => setShowImportModal(true)}
        onOpenLiveTrends={() => setShowTrendsModal(true)}
        onOpenTemplatePreviews={() => setShowTemplateModal(true)}
        onOpenCloudResumes={() => setShowCloudModal(true)}
        onBeforePrint={() => setMobileTab('preview')}
        timelineView={timelineView}
        onToggleTimelineView={() => setTimelineView((prev) => !prev)}
        pdfPreviewMode={pdfPreviewMode}
        onTogglePdfPreview={() => setPdfPreviewMode((prev) => !prev)}
        onToggleBrandingWatermark={(enabled) =>
          setResumeData((prev) => ({
            ...prev,
            design: {
              ...prev.design,
              brandingWatermark: enabled,
              watermark: prev.design.watermark
                ? { ...prev.design.watermark, brandingWatermark: enabled }
                : undefined,
            },
          }))
        }
      />

      {/* Mobile Mode Switcher (only visible on mobile screens) */}
      <div className="lg:hidden flex border-b border-stone-200 bg-white px-3 sm:px-4 py-2 gap-2 shrink-0 no-print">
        <button
          onClick={() => setMobileTab('edit')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            mobileTab === 'edit'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
          }`}
        >
          <Edit3 className="w-3.5 h-3.5 text-blue-400" /> Editor
        </button>
        <button
          onClick={() => setMobileTab('preview')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            mobileTab === 'preview'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
          }`}
        >
          <Eye className="w-3.5 h-3.5 text-emerald-400" /> Live Preview
        </button>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        {/* Left Panel: Editor Sidebar */}
        <div
          className={`h-full w-full lg:w-auto ${
            mobileTab === 'edit' ? 'block' : 'hidden'
          } lg:block shrink-0 no-print`}
        >
          <EditorSidebar
            data={resumeData}
            onChange={setResumeData}
            documentMode={documentMode}
            onDocumentModeChange={setDocumentMode}
            onOpenAIBullet={handleOpenAIBullet}
            onOpenATSScore={() => setShowATSModal(true)}
            onOpenImport={() => setShowImportModal(true)}
            onOpenLiveTrends={() => setShowTrendsModal(true)}
            onOpenTemplatePreview={() => setShowTemplateModal(true)}
            onOpenLinkedInImport={() => setShowLinkedInModal(true)}
          />
        </div>

        {/* Right Panel: Interactive Visual Resume / Cover Letter Canvas */}
        <main
          className={`flex-1 overflow-y-auto overflow-x-auto p-2 sm:p-6 lg:p-10 flex justify-center items-start bg-stone-200/60 resume-page-container ${
            mobileTab === 'preview' ? 'block' : 'hidden'
          } lg:block`}
        >
          <div 
            className="flex justify-center py-2 transition-all origin-top shrink-0"
            style={{
              width: scale < 1 ? `${Math.round(820 * scale)}px` : '820px',
              minHeight: scale < 1 ? `${Math.round(1100 * scale)}px` : '1100px',
            }}
          >
            {documentMode === 'coverLetter' ? (
              <CoverLetterPreview 
                data={resumeData} 
                scale={scale} 
                pdfPreviewMode={pdfPreviewMode}
                onTogglePdfPreview={() => setPdfPreviewMode((prev) => !prev)}
                paperFormat={paperFormat}
                onPaperFormatChange={setPaperFormat}
              />
            ) : (
              <ResumePreview 
                data={resumeData} 
                scale={scale} 
                timelineView={timelineView}
                onToggleTimelineView={() => setTimelineView((prev) => !prev)}
                pdfPreviewMode={pdfPreviewMode}
                onTogglePdfPreview={() => setPdfPreviewMode((prev) => !prev)}
                paperFormat={paperFormat}
                onPaperFormatChange={setPaperFormat}
              />
            )}
          </div>
        </main>
      </div>

      {/* Mobile Floating Preview Controls Bar */}
      {mobileTab === 'preview' && (
        <div className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-stone-900/95 backdrop-blur-md text-white px-3 py-2 rounded-2xl shadow-2xl border border-stone-700/80 flex items-center gap-2 no-print animate-in fade-in slide-in-from-bottom-3 max-w-[calc(100vw-1.5rem)]">
          <button
            onClick={() => setMobileTab('edit')}
            className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Edit3 className="w-3.5 h-3.5 text-blue-400" />
            <span>Edit</span>
          </button>
          
          <div className="h-4 w-px bg-stone-700 shrink-0" />

          {/* Zoom Controls */}
          <div className="flex items-center gap-0.5 text-xs shrink-0">
            <button
              onClick={() => setScale((s) => Math.max(0.35, Number((s - 0.1).toFixed(2))))}
              className="p-1 hover:bg-white/10 rounded-lg text-stone-300 cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                const fit = calculateFitScale(window.innerWidth);
                setScale(scale === fit ? 1.0 : fit);
              }}
              className="px-1.5 py-0.5 rounded hover:bg-white/10 font-mono text-[11px] text-stone-300 hover:text-white cursor-pointer"
              title="Toggle between Auto-Fit and 100% Zoom"
            >
              {Math.round(scale * 100)}%
            </button>
            <button
              onClick={() => setScale((s) => Math.min(1.4, Number((s + 0.1).toFixed(2))))}
              className="p-1 hover:bg-white/10 rounded-lg text-stone-300 cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-4 w-px bg-stone-700 shrink-0" />

          {/* Timeline View Toggle (when in resume mode) */}
          {documentMode === 'resume' && (
            <button
              onClick={() => setTimelineView(!timelineView)}
              className={`p-1.5 rounded-xl border transition-all cursor-pointer shrink-0 ${
                timelineView 
                  ? 'bg-blue-600 text-white border-blue-500 shadow-2xs' 
                  : 'bg-white/10 text-stone-300 border-transparent hover:bg-white/20'
              }`}
              title={timelineView ? 'Return to Document View' : 'Show Timeline View'}
            >
              <TrendingUp className="w-3.5 h-3.5" />
            </button>
          )}

          {/* PDF Preview Mode (Page Breaks & Simulated Border) Toggle */}
          <button
            onClick={() => setPdfPreviewMode(!pdfPreviewMode)}
            className={`p-1.5 rounded-xl border transition-all cursor-pointer shrink-0 ${
              pdfPreviewMode 
                ? 'bg-amber-500 text-white border-amber-400 shadow-2xs' 
                : 'bg-white/10 text-stone-300 border-transparent hover:bg-white/20'
            }`}
            title={pdfPreviewMode ? 'Exit PDF Preview' : 'Preview PDF Page Breaks'}
          >
            <FileText className="w-3.5 h-3.5" />
          </button>

          {/* Share QR */}
          <button
            onClick={() => {
              const el = document.getElementById('header-share-qr-btn');
              el?.click();
            }}
            className="p-1.5 rounded-xl bg-emerald-600/80 hover:bg-emerald-600 text-white transition-colors cursor-pointer shrink-0"
            title="Share via QR Code"
          >
            <QrCode className="w-3.5 h-3.5" />
          </button>

          {/* Download PDF */}
          <button
            onClick={() => {
              const el = document.getElementById('download-pdf-primary-btn');
              el?.click();
            }}
            className="px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1 shadow-xs cursor-pointer shrink-0"
            title="Download PDF"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>
        </div>
      )}

      {/* AI Bullet Polisher Modal */}
      <AIBulletModal
        isOpen={bulletModal.isOpen}
        onClose={() => setBulletModal({ ...bulletModal, isOpen: false })}
        originalText={bulletModal.text}
        role={bulletModal.role}
        onApply={bulletModal.onApply}
      />

      {/* ATS Score & Resume Audit Modal */}
      <AIScoreModal
        isOpen={showATSModal}
        onClose={() => setShowATSModal(false)}
        resumeData={resumeData}
      />

      {/* Import Resume Modal */}
      <ImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onLoadResume={setResumeData}
      />

      {/* Live Market & Company Research Modal (Google Search Grounded) */}
      <MarketTrendsModal
        isOpen={showTrendsModal}
        onClose={() => setShowTrendsModal(false)}
        defaultRole={resumeData.personal.title || 'Senior Software Engineer'}
      />

      {/* Visual Template Previews & Gallery Modal */}
      <TemplatePreviewModal
        isOpen={showTemplateModal}
        onClose={() => setShowTemplateModal(false)}
        data={resumeData}
        onSelectTemplate={(tmpl) =>
          setResumeData({
            ...resumeData,
            design: { ...resumeData.design, template: tmpl },
          })
        }
      />

      {/* Firebase Cloud Resumes & Sync Modal */}
      <CloudResumesModal
        isOpen={showCloudModal}
        onClose={() => setShowCloudModal(false)}
        currentResume={resumeData}
        documentMode={documentMode}
        onLoadResume={(loaded) => setResumeData(loaded)}
        onNewBlankResume={() => setResumeData(DEFAULT_RESUME)}
      />

      {/* LinkedIn Profile URL Fetch & Auto-Populate Modal */}
      <LinkedInImportModal
        isOpen={showLinkedInModal}
        onClose={() => setShowLinkedInModal(false)}
        currentResume={resumeData}
        onApplyResume={setResumeData}
        defaultUrl={resumeData.personal.linkedin}
        onSwitchToManualImport={() => {
          setShowLinkedInModal(false);
          setShowImportModal(true);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <FirebaseProvider>
      <ResumeAppContent />
    </FirebaseProvider>
  );
}
