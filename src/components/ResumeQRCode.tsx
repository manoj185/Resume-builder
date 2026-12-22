import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { QRCodeConfig, PersonalInfo } from '../types';
import { ExternalLink, QrCode as QrIcon } from 'lucide-react';

interface ResumeQRCodeProps {
  config?: QRCodeConfig;
  personal: PersonalInfo;
  primaryColor?: string;
  className?: string;
}

export const ResumeQRCode: React.FC<ResumeQRCodeProps> = ({
  config,
  personal,
  primaryColor = '#2563eb',
  className = '',
}) => {
  const [svgUrl, setSvgUrl] = useState<string>('');

  const target = config?.target || 'linkedin';
  const customUrl = config?.customUrl;
  const size = config?.size || 72;
  const label = config?.label || (target === 'linkedin' ? 'LinkedIn' : target === 'website' ? 'Portfolio' : 'Connect');
  const showLabel = config?.showLabel !== false;

  // Resolve target URL
  const resolvedUrl = React.useMemo(() => {
    let raw = '';
    if (target === 'linkedin') raw = personal.linkedin || 'https://linkedin.com';
    else if (target === 'website') raw = personal.website || 'https://portfolio.dev';
    else if (target === 'github') raw = personal.github || 'https://github.com';
    else if (target === 'custom') raw = customUrl || personal.linkedin || 'https://linkedin.com';

    if (raw && !raw.startsWith('http://') && !raw.startsWith('https://')) {
      return `https://${raw}`;
    }
    return raw;
  }, [target, customUrl, personal.linkedin, personal.website, personal.github]);

  useEffect(() => {
    let active = true;

    if (!resolvedUrl) {
      setSvgUrl('');
      return;
    }

    QRCode.toString(resolvedUrl, {
      type: 'svg',
      margin: 1,
      color: {
        dark: '#1e293b',
        light: '#ffffff',
      },
      width: size * 2, // high fidelity
    })
      .then((svgString) => {
        if (!active) return;
        const encoded = `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
        setSvgUrl(encoded);
      })
      .catch((err) => {
        console.error('Failed to generate QR code SVG:', err);
      });

    return () => {
      active = false;
    };
  }, [resolvedUrl, size]);

  if (!config?.enabled || !svgUrl) return null;

  return (
    <div
      className={`resume-qr-code-box flex flex-col items-center justify-center p-1.5 rounded-lg bg-white border border-stone-200/90 shadow-2xs select-none page-break-inside-avoid ${className}`}
      style={{ width: `${size + 14}px` }}
    >
      <div
        className="relative overflow-hidden rounded-md bg-white flex items-center justify-center"
        style={{ width: `${size}px`, height: `${size}px` }}
      >
        <img
          src={svgUrl}
          alt={`QR Code for ${label}`}
          className="w-full h-full object-contain"
          style={{ width: `${size}px`, height: `${size}px` }}
        />
      </div>

      {showLabel && (
        <a
          href={resolvedUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-1 text-[9px] font-bold text-center leading-tight tracking-tight text-stone-700 hover:underline flex items-center gap-0.5"
          style={{ color: primaryColor }}
        >
          <span className="truncate max-w-[85px]">{label}</span>
          <ExternalLink className="w-2.5 h-2.5 shrink-0 opacity-70" />
        </a>
      )}
    </div>
  );
};
