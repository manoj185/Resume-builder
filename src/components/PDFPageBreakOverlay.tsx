import React, { useState, useEffect } from 'react';
import { 
  Scissors, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Printer, 
  X, 
  Eye, 
  EyeOff, 
  Info,
  Layers,
  Sparkles
} from 'lucide-react';

export type PaperFormat = 'a4' | 'letter';

export interface UsePDFPaginationResult {
  contentHeight: number;
  pageHeight: number;
  marginPx: number;
  totalPages: number;
  isOnePage: boolean;
  spillAmount: number;
  pageUtilization: number;
  breakPositions: number[];
}

export function usePDFPagination(
  containerRef: React.RefObject<HTMLDivElement | null>,
  format: PaperFormat = 'a4',
  active = true
): UsePDFPaginationResult {
  const [contentHeight, setContentHeight] = useState<number>(1100);

  // Standard paper dimensions at 820px canvas width:
  // A4: 210mm x 297mm -> 820 * (297 / 210) ≈ 1160px
  // Letter: 8.5" x 11" (215.9mm x 279.4mm) -> 820 * (279.4 / 215.9) ≈ 1061px
  const pageHeight = format === 'a4' ? 1160 : 1061;
  const marginPx = format === 'a4' ? 46 : 48; // ~12mm print margins

  useEffect(() => {
    if (!active) return;

    const measure = () => {
      if (containerRef.current) {
        const measured = Math.max(
          containerRef.current.scrollHeight,
          containerRef.current.offsetHeight,
          pageHeight
        );
        setContentHeight(measured);
      }
    };

    measure();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      observer = new ResizeObserver(() => {
        measure();
      });
      observer.observe(containerRef.current);
    }

    const interval = setInterval(measure, 600);

    return () => {
      observer?.disconnect();
      clearInterval(interval);
    };
  }, [active, containerRef, format, pageHeight]);

  const totalPages = Math.max(1, Math.ceil(contentHeight / pageHeight));
  const isOnePage = totalPages === 1 && contentHeight <= pageHeight + 5;
  const spillAmount = isOnePage ? 0 : contentHeight - pageHeight;
  const pageUtilization = Math.min(100, Math.round((contentHeight / (totalPages * pageHeight)) * 100));

  const breakPositions: number[] = [];
  for (let i = 1; i <= totalPages; i++) {
    breakPositions.push(i * pageHeight);
  }

  return {
    contentHeight,
    pageHeight,
    marginPx,
    totalPages,
    isOnePage,
    spillAmount,
    pageUtilization,
    breakPositions,
  };
}

// -------------------------------------------------------------
// Top Control Bar Component
// -------------------------------------------------------------
interface PDFPreviewControlBarProps {
  active: boolean;
  format: PaperFormat;
  onFormatChange: (format: PaperFormat) => void;
  showMargins: boolean;
  onToggleMargins: () => void;
  onClose?: () => void;
  pagination: UsePDFPaginationResult;
}

export const PDFPreviewControlBar: React.FC<PDFPreviewControlBarProps> = ({
  active,
  format,
  onFormatChange,
  showMargins,
  onToggleMargins,
  onClose,
  pagination,
}) => {
  if (!active) return null;

  const { totalPages, isOnePage, spillAmount, pageHeight } = pagination;

  return (
    <div 
      className="sticky top-2 z-30 mb-3 mx-auto w-full max-w-[820px] bg-stone-900/95 backdrop-blur-md text-white px-3 sm:px-4 py-2 rounded-2xl shadow-xl border border-stone-700/80 flex flex-wrap items-center justify-between gap-2.5 no-print animate-in fade-in slide-in-from-top-2 select-none"
    >
      <div className="flex items-center gap-2">
        <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
          <FileText className="w-4 h-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-white tracking-wide">
              PDF Pagination Preview
            </span>
            <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full flex items-center gap-1 ${
              isOnePage
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
            }`}>
              {isOnePage ? (
                <>
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  <span>Exact 1-Page Fit ({pageHeight}px)</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3 h-3 text-amber-400" />
                  <span>{totalPages} Pages (+{Math.round(spillAmount)}px overflow)</span>
                </>
              )}
            </span>
          </div>
          <p className="text-[10px] text-stone-400 hidden sm:block">
            Simulates exact paper boundaries &amp; printer break lines before export
          </p>
        </div>
      </div>

      {/* Format & Controls */}
      <div className="flex items-center gap-2">
        {/* Format Switcher: A4 vs Letter */}
        <div className="flex items-center bg-stone-800 rounded-xl p-0.5 border border-stone-700 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => onFormatChange('a4')}
            className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
              format === 'a4'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-stone-400 hover:text-white'
            }`}
            title="A4 Standard (210 x 297 mm) — Standard internationally"
          >
            A4
          </button>
          <button
            type="button"
            onClick={() => onFormatChange('letter')}
            className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
              format === 'letter'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-stone-400 hover:text-white'
            }`}
            title="US Letter (8.5 x 11 in) — Standard in USA & Canada"
          >
            Letter
          </button>
        </div>

        {/* Margins Toggle */}
        <button
          type="button"
          onClick={onToggleMargins}
          className={`px-2 py-1 rounded-xl text-[11px] font-semibold border flex items-center gap-1 transition-all cursor-pointer ${
            showMargins
              ? 'bg-stone-800 text-blue-300 border-blue-500/40 shadow-2xs'
              : 'bg-stone-800/60 text-stone-400 border-stone-700 hover:text-white'
          }`}
          title="Toggle simulated standard 12mm print margins"
        >
          {showMargins ? <Eye className="w-3 h-3 text-blue-400" /> : <EyeOff className="w-3 h-3" />}
          <span className="hidden sm:inline">Margins</span>
        </button>

        {/* Close / Exit Button */}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-stone-800 text-stone-400 hover:text-white rounded-lg transition-colors cursor-pointer"
            title="Exit PDF Preview Mode"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// In-Canvas Page Break Markers Overlay Component
// -------------------------------------------------------------
interface PDFPageBreakMarkersProps {
  active: boolean;
  format: PaperFormat;
  showMargins: boolean;
  pagination: UsePDFPaginationResult;
}

export const PDFPageBreakMarkers: React.FC<PDFPageBreakMarkersProps> = ({
  active,
  format,
  showMargins,
  pagination,
}) => {
  if (!active) return null;

  const { pageHeight, marginPx, totalPages, breakPositions } = pagination;

  return (
    <div 
      className="absolute inset-0 pointer-events-none z-20 overflow-hidden no-print"
      aria-hidden="true"
    >
      {/* Simulated 12mm Printable Margin Guides on each page */}
      {showMargins && (
        <>
          {Array.from({ length: totalPages }).map((_, pageIdx) => {
            const topY = pageIdx * pageHeight + marginPx;
            const height = pageHeight - marginPx * 2;
            return (
              <div
                key={`margin-guide-${pageIdx}`}
                className="absolute pointer-events-none border border-dashed border-blue-400/40 rounded-sm"
                style={{
                  top: `${topY}px`,
                  left: `${marginPx}px`,
                  right: `${marginPx}px`,
                  height: `${height}px`,
                }}
              >
                <span className="absolute top-1 right-1.5 text-[9px] font-mono text-blue-500/70 uppercase tracking-widest font-bold">
                  12mm safety margin
                </span>
              </div>
            );
          })}
        </>
      )}

      {/* Page Break Markers and Cut Lines */}
      {breakPositions.map((y, index) => {
        const pageNum = index + 1;

        return (
          <React.Fragment key={`page-break-${y}`}>
            {/* Corner Registration Crop Marks at page break */}
            <div 
              className="absolute left-0 w-4 h-4 border-b-2 border-l-2 border-stone-400/90 pointer-events-none"
              style={{ top: `${y - 16}px` }}
            />
            <div 
              className="absolute right-0 w-4 h-4 border-b-2 border-r-2 border-stone-400/90 pointer-events-none"
              style={{ top: `${y - 16}px` }}
            />

            {/* Page Break Dashed Line across the document */}
            <div
              className="absolute left-0 right-0 pointer-events-none flex items-center justify-between"
              style={{ top: `${y}px` }}
            >
              {/* Horizontal Dashed Cut Line */}
              <div className="absolute inset-x-0 h-0.5 border-b-2 border-dashed border-red-500/80 shadow-xs" />

              {/* Left Badge */}
              <div className="relative z-10 ml-2 px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-extrabold flex items-center gap-1 shadow-md uppercase tracking-wider">
                <Scissors className="w-3 h-3 text-red-200" />
                <span>Page {pageNum} Break</span>
              </div>

              {/* Center Badge */}
              <div className="relative z-10 px-3 py-1 rounded-full bg-stone-900/90 text-stone-100 text-[10px] font-mono font-bold border border-red-500/50 shadow-lg flex items-center gap-2">
                <span className="text-red-400 font-extrabold">✂ CUT LINE</span>
                <span className="text-stone-300">
                  {format.toUpperCase()} · {y}px ({Math.round((y * 25.4) / 96)}mm)
                </span>
                <span className="text-emerald-400 font-sans font-bold">
                  → Page {pageNum + 1}
                </span>
              </div>

              {/* Right Badge */}
              <div className="relative z-10 mr-2 px-2 py-0.5 rounded-full bg-stone-900 text-stone-200 text-[10px] font-mono font-bold border border-stone-700 shadow-md">
                Page {pageNum + 1} Starts
              </div>
            </div>

            {/* Shaded Page Break Seam / Separation Strip */}
            <div
              className="absolute left-0 right-0 h-3 bg-gradient-to-b from-stone-900/10 via-red-500/10 to-transparent pointer-events-none"
              style={{ top: `${y}px` }}
            />
          </React.Fragment>
        );
      })}

      {/* Page Number & Format Watermark Badges in corners of each page sheet */}
      {Array.from({ length: totalPages }).map((_, pageIdx) => {
        const pageTop = pageIdx * pageHeight;
        return (
          <div
            key={`page-number-tag-${pageIdx}`}
            className="absolute right-3 pointer-events-none flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-stone-100/90 border border-stone-300/80 text-[10px] font-mono text-stone-600 shadow-2xs"
            style={{ top: `${pageTop + 8}px` }}
          >
            <span className="font-bold text-stone-900">SHEET {pageIdx + 1}</span>
            <span className="text-stone-400">/</span>
            <span className="text-stone-500">{totalPages}</span>
            <span className="text-stone-300">·</span>
            <span className="text-[9px] uppercase font-bold text-blue-700">{format}</span>
          </div>
        );
      })}
    </div>
  );
};

// -------------------------------------------------------------
// Combined All-in-One Component
// -------------------------------------------------------------
export interface PDFPageBreakOverlayProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  active: boolean;
  paperFormat?: PaperFormat;
  onPaperFormatChange?: (format: PaperFormat) => void;
  showMarginGuides?: boolean;
  onToggleMarginGuides?: () => void;
  onClose?: () => void;
  scale?: number;
}

export const PDFPageBreakOverlay: React.FC<PDFPageBreakOverlayProps> = ({
  containerRef,
  active,
  paperFormat: controlledFormat,
  onPaperFormatChange,
  showMarginGuides: controlledMargins,
  onToggleMarginGuides,
  onClose,
}) => {
  const [internalFormat, setInternalFormat] = useState<PaperFormat>('a4');
  const [internalMargins, setInternalMargins] = useState<boolean>(true);

  const format = controlledFormat ?? internalFormat;
  const showMargins = controlledMargins ?? internalMargins;

  const handleFormatChange = (newFormat: PaperFormat) => {
    if (onPaperFormatChange) {
      onPaperFormatChange(newFormat);
    } else {
      setInternalFormat(newFormat);
    }
  };

  const handleToggleMargins = () => {
    if (onToggleMarginGuides) {
      onToggleMarginGuides();
    } else {
      setInternalMargins(!internalMargins);
    }
  };

  const pagination = usePDFPagination(containerRef, format, active);

  if (!active) return null;

  return (
    <>
      <PDFPreviewControlBar
        active={active}
        format={format}
        onFormatChange={handleFormatChange}
        showMargins={showMargins}
        onToggleMargins={handleToggleMargins}
        onClose={onClose}
        pagination={pagination}
      />
      <PDFPageBreakMarkers
        active={active}
        format={format}
        showMargins={showMargins}
        pagination={pagination}
      />
    </>
  );
};
