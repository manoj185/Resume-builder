import React, { useState, useEffect } from 'react';
import { 
  Printer, 
  Download, 
  Copy, 
  Check, 
  TrendingUp, 
  FileText, 
  Share2, 
  Sparkles, 
  ExternalLink, 
  Edit3, 
  ArrowLeft,
  Loader2,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { ResumeData } from '../types';
import { ResumePreview } from './ResumePreview';
import { CareerTimelineView } from './CareerTimelineView';
import { downloadResumeViaPrintDialog, exportResumeToPDF } from '../utils/pdfExport';

interface PublicResumeViewProps {
  shareId: string;
  onExitToEditor?: (data?: ResumeData) => void;
}

export const PublicResumeView: React.FC<PublicResumeViewProps> = ({
  shareId,
  onExitToEditor,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [timelineView, setTimelineView] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [scale, setScale] = useState(1);

  // Dynamic responsive scale calculation for 820px canvas across all devices
  const calculateFitScale = (w: number) => {
    if (w < 480) {
      return Number(Math.max(0.35, Math.min(0.55, (w - 16) / 820)).toFixed(2));
    } else if (w < 768) {
      return Number(Math.max(0.5, Math.min(0.85, (w - 32) / 820)).toFixed(2));
    } else if (w < 1024) {
      return Number(Math.max(0.65, Math.min(0.95, (w - 48) / 820)).toFixed(2));
    } else {
      return 1;
    }
  };

  // Dynamically calculate scale on mobile/tablet viewports
  useEffect(() => {
    const handleResize = () => {
      setScale(calculateFitScale(window.innerWidth));
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Fetch published resume data
  useEffect(() => {
    let isMounted = true;
    async function fetchPublicResume() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/public-resumes/${encodeURIComponent(shareId)}`);
        if (!res.ok) {
          throw new Error('This public resume link could not be found or has expired.');
        }
        const json = await res.json();
        if (json.data && json.data.resumeData) {
          if (isMounted) {
            setResumeData(json.data.resumeData);
          }
        } else {
          throw new Error('Invalid resume document format.');
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err.message || 'Failed to load public resume.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    if (shareId) {
      fetchPublicResume();
    }
    return () => {
      isMounted = false;
    };
  }, [shareId]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      console.warn('Copy failed', e);
    }
  };

  const handleDownloadPDF = async () => {
    if (!resumeData) return;
    setIsExporting(true);
    try {
      const filename = `${(resumeData.personal?.name || 'Resume').toLowerCase().replace(/\s+/g, '-')}.pdf`;
      await exportResumeToPDF('resume-canvas-element', { filename });
    } catch (e) {
      console.warn('Direct PDF export fallback to print dialog:', e);
      downloadResumeViaPrintDialog();
    } finally {
      setIsExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-100 flex flex-col items-center justify-center p-6 text-stone-600 gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
        <h2 className="text-base font-bold text-stone-800">Loading Verified Candidate Resume...</h2>
        <p className="text-xs text-stone-400">Fetching public read-only document</p>
      </div>
    );
  }

  if (error || !resumeData) {
    return (
      <div className="min-h-screen bg-stone-100 flex flex-col items-center justify-center p-6 text-stone-600">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-stone-200 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-stone-900">Resume Link Unavailable</h2>
          <p className="text-xs text-stone-500 leading-relaxed">
            {error || 'The requested resume document could not be retrieved.'}
          </p>
          <div className="pt-2">
            <button
              onClick={() => {
                if (onExitToEditor) {
                  onExitToEditor();
                } else {
                  window.location.href = '/';
                }
              }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer inline-flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Go to Resume Builder</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const candidateName = resumeData.personal?.name || 'Candidate';
  const candidateTitle = resumeData.personal?.title || 'Professional Resume';

  return (
    <div className="min-h-screen bg-stone-200/80 flex flex-col selection:bg-blue-100 selection:text-blue-900">
      {/* Top Read-Only Navigation Bar */}
      <header className="sticky top-0 z-40 bg-stone-900 text-white px-4 sm:px-8 py-3 shadow-md flex flex-wrap items-center justify-between gap-3 no-print">
        {/* Candidate Info */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-xs text-white shadow-2xs">
            {candidateName.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase() || 'CV'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-white truncate max-w-[200px] sm:max-w-none">
                {candidateName}
              </h1>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                Verified Read-Only
              </span>
            </div>
            <p className="text-[11px] text-stone-400 truncate max-w-[200px] sm:max-w-none">
              {candidateTitle}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Timeline View Toggle */}
          <button
            onClick={() => setTimelineView(!timelineView)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
              timelineView
                ? 'bg-blue-600 text-white border-blue-500 shadow-2xs'
                : 'bg-stone-800 text-stone-300 hover:text-white border-stone-700 hover:bg-stone-700'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{timelineView ? 'Document View' : 'Timeline View'}</span>
          </button>

          {/* Copy Link */}
          <button
            onClick={handleCopyLink}
            className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white border border-stone-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            title="Copy share link"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copied ? 'Link Copied!' : 'Copy Link'}</span>
          </button>

          {/* Download PDF */}
          <button
            onClick={handleDownloadPDF}
            disabled={isExporting}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            title="Download PDF"
          >
            {isExporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            <span>PDF</span>
          </button>

          {/* Print */}
          <button
            onClick={() => downloadResumeViaPrintDialog()}
            className="p-1.5 bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white border border-stone-700 rounded-xl transition-colors hidden md:flex"
            title="Print Resume"
          >
            <Printer className="w-4 h-4" />
          </button>

          {/* Open in Builder / Customize */}
          <button
            onClick={() => {
              if (onExitToEditor) {
                onExitToEditor(resumeData);
              } else {
                window.location.href = '/';
              }
            }}
            className="px-3 py-1.5 bg-white hover:bg-stone-100 text-stone-900 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer ml-1"
            title="Open in AI Studio Resume Builder"
          >
            <Edit3 className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden md:inline">Open in Builder</span>
          </button>
        </div>
      </header>

      {/* Main Resume Canvas Container */}
      <main className="flex-1 overflow-y-auto overflow-x-auto p-2 sm:p-6 lg:p-10 flex justify-center items-start">
        <div 
          className="flex justify-center py-2 transition-all origin-top shrink-0"
          style={{
            width: scale < 1 ? `${Math.round(820 * scale)}px` : '820px',
            minHeight: scale < 1 ? `${Math.round(1100 * scale)}px` : '1100px',
          }}
        >
          {timelineView ? (
            <CareerTimelineView
              data={resumeData}
              scale={scale}
              onClose={() => setTimelineView(false)}
            />
          ) : (
            <ResumePreview
              data={resumeData}
              scale={scale}
              timelineView={timelineView}
              onToggleTimelineView={() => setTimelineView(!timelineView)}
            />
          )}
        </div>
      </main>

      {/* Subtle Read-Only Footer Banner */}
      <footer className="p-3 bg-stone-900/90 text-stone-400 text-[11px] text-center no-print flex items-center justify-center gap-2 border-t border-stone-800">
        <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
        <span>Public verified resume presentation. Built with AI Studio Resume Builder.</span>
      </footer>
    </div>
  );
};
