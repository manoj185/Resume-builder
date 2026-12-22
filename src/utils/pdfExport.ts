import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export interface PDFExportOptions {
  filename?: string;
  format?: 'a4' | 'letter';
  orientation?: 'portrait' | 'landscape';
  scale?: number;
  quality?: number;
  brandingWatermark?: boolean; // Subtle 'Created with Resume Builder' watermark at the bottom of the exported PDF
  onProgress?: (status: string) => void;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export interface PrintPDFOptions {
  candidateName?: string;
  documentMode?: 'resume' | 'coverLetter';
  brandingWatermark?: boolean; // Subtle 'Created with Resume Builder' watermark for print/export
  onBeforePrint?: () => void;
  onAfterPrint?: () => void;
}

/**
 * Exports a resume or cover letter DOM element to a professional PDF document
 * using html2canvas for high-DPI rasterization and jsPDF for document assembly.
 */
export async function exportResumeToPDF(
  elementId = 'resume-canvas-element',
  options: PDFExportOptions = {}
): Promise<void> {
  const {
    filename = 'resume.pdf',
    format = 'a4',
    orientation = 'portrait',
    scale = 2,
    quality = 0.98,
    brandingWatermark = false,
    onProgress,
    onSuccess,
    onError,
  } = options;

  // 1. Locate the target DOM element
  let element = document.getElementById(elementId);
  if (!element) {
    // Fallback: search for resume-paper or cover-letter-paper
    element = document.querySelector('.resume-paper') as HTMLElement | null;
  }
  if (!element) {
    element = document.querySelector('.cover-letter-paper') as HTMLElement | null;
  }

  if (!element) {
    const err = new Error(`Target document element ("${elementId}") could not be found.`);
    onError?.(err);
    throw err;
  }

  onProgress?.('Preparing document & fonts...');

  // Ensure all web fonts (Google Fonts) have completed loading
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness timeout
    }
  }

  // 2. Temporarily reset any zoom scaling transforms so capture is 100% natural dimensions
  const originalTransform = element.style.transform;
  const originalTransformOrigin = element.style.transformOrigin;
  const originalBoxShadow = element.style.boxShadow;

  element.style.transform = 'none';
  element.style.transformOrigin = 'top left';
  element.style.boxShadow = 'none';

  // Allow DOM to settle layout
  await new Promise((resolve) => setTimeout(resolve, 100));

  try {
    onProgress?.('Capturing high-resolution document canvas (html2canvas)...');

    // 3. Render element to canvas with 2x DPI for crisp text, QR codes, icons, and charts
    const canvas = await html2canvas(element, {
      scale,
      useCORS: true,
      allowTaint: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: element.scrollWidth || 850,
      imageTimeout: 15000,
    });

    onProgress?.('Assembling PDF pages with jsPDF...');

    // Standard paper dimensions in mm
    // A4: 210mm x 297mm | Letter: 215.9mm x 279.4mm
    const isLetter = format === 'letter';
    const pdfPageWidth = isLetter ? 215.9 : 210;
    const pdfPageHeight = isLetter ? 279.4 : 297;

    // Initialize jsPDF
    const pdf = new jsPDF({
      orientation,
      unit: 'mm',
      format,
      compress: true,
    });

    // Calculate how tall the canvas would be when scaled to fit page width
    const totalHeightInMm = (canvas.height * pdfPageWidth) / canvas.width;

    // Helper to draw subtle 'Created with Resume Builder' watermark at the bottom of the page
    const drawBrandingWatermark = () => {
      if (!brandingWatermark) return;
      try {
        pdf.saveGraphicsState();
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(7.5);
        pdf.setTextColor(140, 140, 140);
        pdf.text('Created with Resume Builder', pdfPageWidth / 2, pdfPageHeight - 3.5, { align: 'center' });
        pdf.restoreGraphicsState();
      } catch {
        // Fallback if graphics state is not supported
        pdf.setFontSize(7.5);
        pdf.setTextColor(140, 140, 140);
        pdf.text('Created with Resume Builder', pdfPageWidth / 2, pdfPageHeight - 3.5, { align: 'center' });
      }
    };

    // Single-page document check (fits within page height with minor tolerance)
    if (totalHeightInMm <= pdfPageHeight + 2) {
      const imgData = canvas.toDataURL('image/jpeg', quality);
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfPageWidth, totalHeightInMm, undefined, 'FAST');
      if (brandingWatermark) {
        drawBrandingWatermark();
      }
    } else {
      // Multi-page document: slice into individual page-sized canvases
      // This prevents image tearing and visual seams between pages
      const pageCanvasHeight = Math.floor((canvas.width * pdfPageHeight) / pdfPageWidth);
      const totalPages = Math.ceil(canvas.height / pageCanvasHeight);

      for (let page = 0; page < totalPages; page++) {
        if (page > 0) {
          pdf.addPage();
        }

        onProgress?.(`Rendering PDF page ${page + 1} of ${totalPages}...`);

        const pageCanvas = document.createElement('canvas');
        pageCanvas.width = canvas.width;
        pageCanvas.height = pageCanvasHeight;

        const ctx = pageCanvas.getContext('2d');
        if (ctx) {
          // Fill pure white background
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, pageCanvas.width, pageCanvasHeight);

          // Draw the slice corresponding to current page
          const sourceY = page * pageCanvasHeight;
          const sliceHeight = Math.min(pageCanvasHeight, canvas.height - sourceY);

          ctx.drawImage(
            canvas,
            0, sourceY, canvas.width, sliceHeight,
            0, 0, canvas.width, sliceHeight
          );
        }

        const pageImgData = pageCanvas.toDataURL('image/jpeg', quality);
        pdf.addImage(pageImgData, 'JPEG', 0, 0, pdfPageWidth, pdfPageHeight, undefined, 'FAST');
        if (brandingWatermark) {
          drawBrandingWatermark();
        }
      }
    }

    onProgress?.('Saving PDF document...');

    // Clean filename
    const cleanFilename = filename.toLowerCase().endsWith('.pdf') ? filename : `${filename}.pdf`;

    // 4. Save and trigger browser download
    pdf.save(cleanFilename);

    onProgress?.('Download complete!');
    onSuccess?.();
  } catch (err: any) {
    console.error('html2canvas / jsPDF export failed:', err);
    onError?.(err);
    throw err;
  } finally {
    // 5. Restore original element styles
    element.style.transform = originalTransform;
    element.style.transformOrigin = originalTransformOrigin;
    element.style.boxShadow = originalBoxShadow;
  }
}

/**
 * Triggers the browser print dialog formatted using standard resume print styles.
 * Modern browsers' 'Save as PDF' option outputs crisp vector text, proper standard
 * document margins, ATS readability, and multi-page page break avoidance.
 */
export function downloadResumeViaPrintDialog(options: PrintPDFOptions = {}): void {
  const {
    candidateName = 'Resume',
    documentMode = 'resume',
    brandingWatermark = false,
    onBeforePrint,
    onAfterPrint,
  } = options;

  if (brandingWatermark) {
    document.body.classList.add('print-with-branding-watermark');
  } else {
    document.body.classList.remove('print-with-branding-watermark');
  }

  onBeforePrint?.();

  // Clean candidate name for a professional default filename
  const cleanName = candidateName
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '_') || 'Candidate';
  const docSuffix = documentMode === 'coverLetter' ? 'Cover_Letter' : 'Resume';
  const targetTitle = `${cleanName}_${docSuffix}`;

  // Store original document title to restore after the print dialog finishes
  const originalTitle = document.title;
  document.title = targetTitle;

  let cleanedUp = false;
  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    document.body.classList.remove('print-with-branding-watermark');
    document.title = originalTitle;
    window.removeEventListener('afterprint', cleanup);
    onAfterPrint?.();
  };

  window.addEventListener('afterprint', cleanup);

  const triggerPrint = () => {
    try {
      window.print();
    } catch (err) {
      console.error('Print dialog invocation failed:', err);
    } finally {
      setTimeout(cleanup, 3000);
    }
  };

  // Wait for web fonts (Google Fonts) to be ready so printed output captures typography cleanly
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready
      .then(() => setTimeout(triggerPrint, 80))
      .catch(() => setTimeout(triggerPrint, 80));
  } else {
    setTimeout(triggerPrint, 100);
  }
}
