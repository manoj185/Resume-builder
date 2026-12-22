export interface WatermarkPresetText {
  label: string;
  text: string;
  defaultColor: string;
}

export interface WatermarkPresetPattern {
  id: string;
  name: string;
  description: string;
  dataUrl: string;
  recommendedPlacement: 'tile' | 'center' | 'cover';
  recommendedScale: number;
}

export const TEXT_WATERMARK_PRESETS: WatermarkPresetText[] = [
  { label: 'Confidential', text: 'CONFIDENTIAL', defaultColor: '#dc2626' },
  { label: 'Draft', text: 'DRAFT', defaultColor: '#475569' },
  { label: 'Sample', text: 'SAMPLE', defaultColor: '#2563eb' },
  { label: 'Do Not Copy', text: 'DO NOT COPY', defaultColor: '#b91c1c' },
  { label: 'Preview Only', text: 'PREVIEW ONLY', defaultColor: '#4b5563' },
  { label: 'For Review', text: 'FOR REVIEW', defaultColor: '#059669' },
];

// High-resolution, lightweight SVG patterns for clean document printing
const DOT_GRID_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="1" fill="#475569" opacity="0.45"/>
</svg>
`.trim())}`;

const GRAPH_GRID_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#64748b" stroke-width="0.75" opacity="0.35"/>
</svg>
`.trim())}`;

const DIAGONAL_SECURITY_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20">
  <line x1="0" y1="20" x2="20" y2="0" stroke="#64748b" stroke-width="0.8" opacity="0.3"/>
</svg>
`.trim())}`;

const EMBLEM_CREST_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 100 100">
  <circle cx="50" cy="50" r="46" fill="none" stroke="#1e293b" stroke-width="2" stroke-dasharray="2,2"/>
  <circle cx="50" cy="50" r="42" fill="none" stroke="#1e293b" stroke-width="1"/>
  <circle cx="50" cy="50" r="32" fill="none" stroke="#1e293b" stroke-width="0.75"/>
  <polygon points="50,22 58,38 76,41 63,53 66,71 50,62 34,71 37,53 24,41 42,38" fill="none" stroke="#1e293b" stroke-width="1.2"/>
  <text x="50" y="80" text-anchor="middle" font-family="sans-serif" font-size="5" font-weight="bold" fill="#1e293b" letter-spacing="1.5">VERIFIED</text>
</svg>
`.trim())}`;

const MODERN_HEX_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="40" height="69.282" viewBox="0 0 40 69.282">
  <path d="M 40 0 L 20 11.547 L 0 0 L 0 23.094 L 20 34.641 L 40 23.094 Z M 0 34.641 L 20 46.188 L 40 34.641 L 40 57.735 L 20 69.282 L 0 57.735 Z" fill="none" stroke="#64748b" stroke-width="0.65" opacity="0.3"/>
</svg>
`.trim())}`;

export const BACKGROUND_PATTERNS: WatermarkPresetPattern[] = [
  {
    id: 'dot-grid',
    name: 'Dot Matrix',
    description: 'Minimal modern technical dots',
    dataUrl: DOT_GRID_SVG,
    recommendedPlacement: 'tile',
    recommendedScale: 8,
  },
  {
    id: 'graph-grid',
    name: 'Fine Grid',
    description: 'Clean engineering graph grid',
    dataUrl: GRAPH_GRID_SVG,
    recommendedPlacement: 'tile',
    recommendedScale: 10,
  },
  {
    id: 'security-hatch',
    name: 'Security Lines',
    description: 'Delicate diagonal document pinstripes',
    dataUrl: DIAGONAL_SECURITY_SVG,
    recommendedPlacement: 'tile',
    recommendedScale: 8,
  },
  {
    id: 'emblem-seal',
    name: 'Center Seal',
    description: 'Formal institutional crest emblem',
    dataUrl: EMBLEM_CREST_SVG,
    recommendedPlacement: 'center',
    recommendedScale: 50,
  },
  {
    id: 'modern-hex',
    name: 'Geometric Hex',
    description: 'Sleek architectural hexagon weave',
    dataUrl: MODERN_HEX_SVG,
    recommendedPlacement: 'tile',
    recommendedScale: 12,
  },
];
