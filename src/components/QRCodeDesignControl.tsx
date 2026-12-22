import React from 'react';
import { QRCodeConfig, QRCodePosition, QRCodeTarget, PersonalInfo } from '../types';
import { QrCode as QrIcon, ExternalLink, Link2, Sliders } from 'lucide-react';
import { ResumeQRCode } from './ResumeQRCode';

interface QRCodeDesignControlProps {
  config?: QRCodeConfig;
  onChange: (updated: QRCodeConfig) => void;
  personal: PersonalInfo;
  primaryColor: string;
}

export const QRCodeDesignControl: React.FC<QRCodeDesignControlProps> = ({
  config,
  onChange,
  personal,
  primaryColor,
}) => {
  const current: QRCodeConfig = {
    enabled: config?.enabled ?? false,
    target: config?.target ?? 'linkedin',
    customUrl: config?.customUrl ?? '',
    position: config?.position ?? 'header-right',
    size: config?.size ?? 72,
    label: config?.label ?? (config?.target === 'website' ? 'Portfolio' : 'LinkedIn'),
    showLabel: config?.showLabel ?? true,
  };

  const update = (patch: Partial<QRCodeConfig>) => {
    onChange({ ...current, ...patch });
  };

  const TARGETS: { id: QRCodeTarget; label: string; desc: string }[] = [
    { id: 'linkedin', label: 'LinkedIn', desc: personal.linkedin || 'Connect on LinkedIn' },
    { id: 'website', label: 'Portfolio', desc: personal.website || 'Personal website/projects' },
    { id: 'github', label: 'GitHub', desc: personal.github || 'Code repositories' },
    { id: 'custom', label: 'Custom URL', desc: 'Any custom target link' },
  ];

  const POSITIONS: { id: QRCodePosition; label: string }[] = [
    { id: 'header-right', label: 'Header Right' },
    { id: 'header-left', label: 'Header Left' },
    { id: 'sidebar-bottom', label: 'Sidebar Bottom' },
    { id: 'footer', label: 'Page Footer' },
  ];

  return (
    <div className="p-4 rounded-xl border border-stone-200 bg-white space-y-4 shadow-2xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white shadow-2xs"
            style={{ backgroundColor: primaryColor }}
          >
            <QrIcon className="w-4 h-4 text-white" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-stone-900">QR Code Link</h4>
            <p className="text-[11px] text-stone-500">
              Generate scannable QR code for your LinkedIn or portfolio
            </p>
          </div>
        </div>

        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={current.enabled}
            onChange={(e) => update({ enabled: e.target.checked })}
            className="sr-only peer"
          />
          <div className="w-9 h-5 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      </div>

      {current.enabled && (
        <div className="space-y-4 pt-1 border-t border-stone-100 animate-in fade-in duration-200">
          {/* Target link choice */}
          <div>
            <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-2">
              Link Destination
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TARGETS.map((tgt) => {
                const isSelected = current.target === tgt.id;
                return (
                  <button
                    key={tgt.id}
                    type="button"
                    onClick={() => update({ target: tgt.id })}
                    className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-500/20'
                        : 'border-stone-200 hover:border-stone-300 bg-white'
                    }`}
                  >
                    <div className="font-bold text-xs text-stone-800">{tgt.label}</div>
                    <div className="text-[10px] text-stone-500 truncate">{tgt.desc}</div>
                  </button>
                );
              })}
            </div>

            {current.target === 'custom' && (
              <div className="mt-2">
                <input
                  type="text"
                  value={current.customUrl || ''}
                  onChange={(e) => update({ customUrl: e.target.value })}
                  placeholder="https://example.com/my-profile"
                  className="w-full p-2 text-xs border border-stone-200 rounded-lg bg-stone-50/50"
                />
              </div>
            )}
          </div>

          {/* Position on Resume */}
          <div>
            <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-2">
              Position on Resume
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {POSITIONS.map((pos) => {
                const isSelected = current.position === pos.id;
                return (
                  <button
                    key={pos.id}
                    type="button"
                    onClick={() => update({ position: pos.id })}
                    className={`p-1.5 rounded-lg border text-center text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/50 text-blue-700'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    {pos.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size slider & label config */}
          <div className="grid grid-cols-2 gap-3 items-center pt-1">
            <div>
              <div className="flex justify-between text-[11px] font-semibold text-stone-700 mb-1">
                <span>QR Size</span>
                <span className="font-mono text-stone-500">{current.size}px</span>
              </div>
              <input
                type="range"
                min="56"
                max="96"
                step="4"
                value={current.size}
                onChange={(e) => update({ size: Number(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                Caption Label
              </label>
              <input
                type="text"
                value={current.label || ''}
                onChange={(e) => update({ label: e.target.value })}
                placeholder="e.g. Scan for LinkedIn"
                className="w-full p-1.5 text-xs border border-stone-200 rounded-lg bg-white"
              />
            </div>
          </div>

          {/* Live Preview */}
          <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
            <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider">
              Preview
            </span>
            <div className="p-2 bg-stone-50 rounded-lg border border-stone-200">
              <ResumeQRCode config={current} personal={personal} primaryColor={primaryColor} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
