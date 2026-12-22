import React from 'react';
import { WatermarkConfig } from '../types';

interface ResumeWatermarkProps {
  config?: WatermarkConfig;
}

export const ResumeWatermark: React.FC<ResumeWatermarkProps> = ({ config }) => {
  if (!config || !config.enabled) return null;

  const isOver = config.layer === 'over';
  const zIndexClass = isOver ? 'z-20 pointer-events-none' : 'z-0 pointer-events-none';

  // 1. Text Watermark Rendering
  if (config.type === 'text') {
    const text = config.text?.trim() || 'CONFIDENTIAL';
    const opacity = config.opacity ?? 0.1;
    const color = config.color || '#000000';
    const angle = config.angle ?? -30;
    const fontSize = config.fontSize ?? 48;
    const isRepeat = !!config.repeat;

    if (isRepeat) {
      // Create SVG pattern for repeating watermark across the entire document
      // SVG data URI ensures crisp vector rendering in both preview and print
      const patternWidth = Math.max(220, fontSize * 5);
      const patternHeight = Math.max(140, fontSize * 3);
      const svgString = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${patternWidth}" height="${patternHeight}">
          <style>
            .wm-text {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              font-weight: 800;
              font-size: ${fontSize * 0.55}px;
              fill: ${color};
              text-anchor: middle;
              dominant-baseline: central;
              letter-spacing: 0.15em;
              text-transform: uppercase;
            }
          </style>
          <g transform="rotate(${angle}, ${patternWidth / 2}, ${patternHeight / 2})">
            <text x="${patternWidth / 2}" y="${patternHeight / 2}" class="wm-text">${text}</text>
          </g>
        </svg>
      `.trim();
      const encodedSvg = encodeURIComponent(svgString);

      return (
        <div
          className={`resume-watermark-layer absolute inset-0 w-full h-full overflow-hidden select-none ${zIndexClass}`}
          aria-hidden="true"
          style={{
            backgroundImage: `url("data:image/svg+xml;charset=utf-8,${encodedSvg}")`,
            backgroundRepeat: 'repeat',
            opacity: opacity,
            mixBlendMode: isOver ? 'multiply' : 'normal',
          }}
        />
      );
    }

    // Single centered large watermark stamp
    return (
      <div
        className={`resume-watermark-layer absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden select-none ${zIndexClass}`}
        aria-hidden="true"
        style={{
          opacity: opacity,
          mixBlendMode: isOver ? 'multiply' : 'normal',
        }}
      >
        <div
          className="font-black uppercase tracking-[0.25em] text-center whitespace-nowrap"
          style={{
            color: color,
            fontSize: `${fontSize}px`,
            transform: `rotate(${angle}deg)`,
            transformOrigin: 'center center',
          }}
        >
          {text}
        </div>
      </div>
    );
  }

  // 2. Background Image Rendering
  if (config.type === 'image' && config.imageUrl) {
    const opacity = config.imageOpacity ?? 0.08;
    const placement = config.imagePlacement ?? 'center';
    const scalePercent = config.imageScale ?? 50;

    let backgroundSize = 'contain';
    let backgroundRepeat = 'no-repeat';
    let backgroundPosition = 'center center';

    if (placement === 'cover') {
      backgroundSize = 'cover';
      backgroundPosition = 'center center';
    } else if (placement === 'tile') {
      backgroundSize = `${scalePercent}%`;
      backgroundRepeat = 'repeat';
      backgroundPosition = 'top left';
    } else if (placement === 'top') {
      backgroundSize = `${scalePercent}% auto`;
      backgroundRepeat = 'no-repeat';
      backgroundPosition = 'top center';
    } else {
      // 'center'
      backgroundSize = `${scalePercent}%`;
      backgroundRepeat = 'no-repeat';
      backgroundPosition = 'center center';
    }

    return (
      <div
        className={`resume-watermark-layer absolute inset-0 w-full h-full overflow-hidden select-none ${zIndexClass}`}
        aria-hidden="true"
        style={{
          backgroundImage: `url("${config.imageUrl}")`,
          backgroundSize,
          backgroundRepeat,
          backgroundPosition,
          opacity: opacity,
          mixBlendMode: isOver ? 'multiply' : 'normal',
        }}
      />
    );
  }

  return null;
};
