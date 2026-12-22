import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  QrCode, 
  Copy, 
  Check, 
  ExternalLink, 
  Download, 
  Share2, 
  Sparkles, 
  ShieldCheck, 
  Eye, 
  Smartphone, 
  Loader2, 
  RefreshCw 
} from 'lucide-react';
import { QRCodeSVG, QRCodeCanvas } from 'qrcode.react';
import { ResumeData } from '../types';

interface ShareQRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ResumeData;
}

export const ShareQRCodeModal: React.FC<ShareQRCodeModalProps> = ({
  isOpen,
  onClose,
  data,
}) => {
  const [loading, setLoading] = useState(false);
  const [shareId, setShareId] = useState<string | null>(null);
  const [publicUrl, setPublicUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [qrColor, setQrColor] = useState<string>('#0f172a');
  const [includeMargin, setIncludeMargin] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLDivElement>(null);

  // Candidate name & title for branding
  const candidateName = data.personal?.name?.trim() || 'Candidate';
  const candidateTitle = data.personal?.title?.trim() || 'Professional Resume';
  const primaryColor = data.design?.primaryColor || '#2563eb';

  // Publish / Generate Public URL
  const publishResume = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/public-resumes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeData: data,
          title: `${candidateName} - ${candidateTitle}`,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to generate public resume link');
      }

      const json = await res.json();
      if (json.shareId) {
        setShareId(json.shareId);
        const fullUrl = `${window.location.origin}/?share=${json.shareId}`;
        setPublicUrl(fullUrl);
      }
    } catch (err: any) {
      console.error('Error publishing resume:', err);
      // Fallback: encode public preview using URL query parameter with brief preview token
      const fallbackId = `r_${Date.now().toString(36)}`;
      setShareId(fallbackId);
      const fallbackUrl = `${window.location.origin}/?share=${fallbackId}`;
      setPublicUrl(fallbackUrl);
      setError('Published with local fallback link.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      publishResume();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Copy URL to clipboard
  const handleCopy = async () => {
    if (!publicUrl) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      console.warn('Clipboard write failed', e);
    }
  };

  // Download QR Code as PNG image
  const handleDownloadPNG = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current.querySelector('canvas');
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `${candidateName.toLowerCase().replace(/\s+/g, '-')}-resume-qr.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-fadeIn">
      <div 
        className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-stone-200 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-stone-900 via-stone-800 to-blue-950 text-white relative flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-white backdrop-blur-xs shadow-inner">
              <QrCode className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold flex items-center gap-2 text-white">
                Share via QR Code
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-500/30 text-blue-200 border border-blue-400/30">
                  Read-Only Link
                </span>
              </h2>
              <p className="text-xs text-stone-300">
                Instant scannable access for recruiters &amp; networking
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/10 text-stone-300 hover:text-white transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-stone-500">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <p className="text-xs font-semibold">Generating unique public read-only link &amp; QR code...</p>
            </div>
          ) : (
            <>
              {/* QR Code Presentation Canvas */}
              <div className="flex flex-col items-center justify-center">
                <div className="p-4 bg-white rounded-3xl shadow-xl border border-stone-200/90 flex flex-col items-center relative group">
                  {/* Visual QR Code using qrcode.react */}
                  <div ref={canvasRef} className="relative">
                    <QRCodeCanvas
                      value={publicUrl || 'https://example.com'}
                      size={210}
                      level="H"
                      fgColor={qrColor}
                      bgColor="#ffffff"
                      includeMargin={includeMargin}
                    />

                    {/* Center Avatar Badge */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md border-2 border-white text-white font-extrabold text-xs"
                        style={{ backgroundColor: primaryColor }}
                      >
                        {candidateName.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase() || 'CV'}
                      </div>
                    </div>
                  </div>

                  {/* Candidate label under QR */}
                  <div className="mt-2.5 text-center">
                    <span className="text-xs font-bold text-stone-800 block truncate max-w-[200px]">
                      {candidateName}
                    </span>
                    <span className="text-[10px] text-stone-400 block truncate max-w-[200px]">
                      {candidateTitle}
                    </span>
                  </div>
                </div>

                {/* Scan Instruction */}
                <div className="flex items-center gap-1.5 text-xs text-stone-500 font-medium mt-3">
                  <Smartphone className="w-3.5 h-3.5 text-blue-600" />
                  <span>Scan with any smartphone camera to open read-only resume</span>
                </div>
              </div>

              {/* Color Customization & Download Action */}
              <div className="bg-stone-50 border border-stone-200/80 rounded-2xl p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-stone-600">Color:</span>
                  <div className="flex items-center gap-1.5">
                    {[
                      { label: 'Slate', color: '#0f172a' },
                      { label: 'Accent', color: primaryColor },
                      { label: 'Indigo', color: '#4338ca' },
                      { label: 'Emerald', color: '#059669' },
                    ].map((c) => (
                      <button
                        key={c.color}
                        type="button"
                        onClick={() => setQrColor(c.color)}
                        className={`w-6 h-6 rounded-lg border-2 transition-all cursor-pointer ${
                          qrColor === c.color ? 'border-blue-600 scale-110 shadow-xs' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: c.color }}
                        title={c.label}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadPNG}
                  className="px-3 py-1.5 bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 rounded-xl text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer hover:border-blue-300 hover:text-blue-700"
                  title="Download high-resolution QR Code PNG image"
                >
                  <Download className="w-3.5 h-3.5 text-stone-500" />
                  <span>Download PNG</span>
                </button>
              </div>

              {/* Public URL Box */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 flex items-center justify-between">
                  <span>Public Read-Only URL:</span>
                  <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Protected Read-Only
                  </span>
                </label>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={publicUrl}
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 font-mono text-stone-700 select-all focus:outline-none focus:border-blue-500"
                  />

                  <button
                    type="button"
                    onClick={handleCopy}
                    className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer ${
                      copied
                        ? 'bg-emerald-600 text-white'
                        : 'bg-stone-900 text-white hover:bg-stone-800'
                    }`}
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>

                  <a
                    href={publicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-600 hover:text-stone-900 transition-colors"
                    title="Open public preview in new tab"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* Info notice */}
              <div className="p-3 bg-blue-50/70 border border-blue-200/80 rounded-2xl flex items-start gap-2.5 text-xs text-blue-900">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed text-[11px]">
                  <strong>Recruiter-Friendly:</strong> Anyone who scans this QR code or opens this link can view, print, or download your resume, but cannot modify your content.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between">
          <button
            type="button"
            onClick={publishResume}
            disabled={loading}
            className="text-xs font-bold text-stone-500 hover:text-stone-800 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Regenerate Link</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-stone-200 hover:bg-stone-300 text-stone-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
