import React from 'react';
import { 
  SkillsHeatmapConfig, 
  HeatmapStyle, 
  HeatmapColorScheme, 
  SkillItem 
} from '../types';
import { 
  Flame, 
  LayoutGrid, 
  BarChart3, 
  Layers, 
  Sparkles, 
  Eye, 
  EyeOff, 
  Sliders 
} from 'lucide-react';
import { SkillsHeatmap } from './SkillsHeatmap';

interface SkillsHeatmapControlProps {
  config?: SkillsHeatmapConfig;
  onChange: (updated: SkillsHeatmapConfig) => void;
  skills: SkillItem[];
  primaryColor: string;
}

export const SkillsHeatmapControl: React.FC<SkillsHeatmapControlProps> = ({
  config,
  onChange,
  skills,
  primaryColor,
}) => {
  const current: SkillsHeatmapConfig = {
    enabled: config?.enabled ?? false,
    style: config?.style ?? 'matrix',
    colorScheme: config?.colorScheme ?? 'primary',
    showLegend: config?.showLegend ?? true,
    showSkillCount: config?.showSkillCount ?? true,
    replaceBadges: config?.replaceBadges ?? false,
    showSeniorityLabels: config?.showSeniorityLabels ?? true,
  };

  const update = (patch: Partial<SkillsHeatmapConfig>) => {
    onChange({ ...current, ...patch });
  };

  const STYLES: { id: HeatmapStyle; label: string; desc: string; icon: React.ReactNode }[] = [
    {
      id: 'matrix',
      label: 'Seniority Matrix',
      desc: '2D grid of Domain vs Seniority (L1–L5)',
      icon: <LayoutGrid className="w-3.5 h-3.5" />,
    },
    {
      id: 'treemap',
      label: 'D3 Treemap',
      desc: 'Weighted hierarchical clusters sized by skill',
      icon: <Layers className="w-3.5 h-3.5" />,
    },
    {
      id: 'compact',
      label: 'Density Bars',
      desc: 'Segmented category heat-strips & badges',
      icon: <BarChart3 className="w-3.5 h-3.5" />,
    },
  ];

  const COLOR_SCHEMES: { id: HeatmapColorScheme; label: string; preview: string[] }[] = [
    {
      id: 'primary',
      label: 'Theme Accent',
      preview: [primaryColor, `${primaryColor}cc`, `${primaryColor}66`, `${primaryColor}25`],
    },
    {
      id: 'thermal',
      label: 'Thermal',
      preview: ['#ef4444', '#f97316', '#fbbf24', '#2dd4bf', '#38bdf8'],
    },
    {
      id: 'emerald',
      label: 'Emerald',
      preview: ['#064e3b', '#059669', '#10b981', '#6ee7b7'],
    },
    {
      id: 'violet',
      label: 'Violet',
      preview: ['#4c1d95', '#6d28d9', '#8b5cf6', '#c4b5fd'],
    },
  ];

  return (
    <div className="p-4 rounded-xl border border-stone-200 bg-white space-y-4 shadow-2xs">
      {/* Header and Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white shadow-2xs"
            style={{ backgroundColor: primaryColor }}
          >
            <Flame className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="font-bold text-xs text-stone-900">Skills Heatmap Visualization</h4>
              <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                D3 Powered
              </span>
            </div>
            <p className="text-[11px] text-stone-500">
              Graphically visualize skill distribution and seniority levels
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
          {/* Style Selector */}
          <div>
            <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-2">
              Visualization Layout
            </label>
            <div className="grid grid-cols-3 gap-2">
              {STYLES.map((st) => {
                const isSelected = current.style === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => update({ style: st.id })}
                    className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-500/30'
                        : 'border-stone-200 hover:border-stone-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className={isSelected ? 'text-blue-600' : 'text-stone-500'}>
                        {st.icon}
                      </span>
                      <span className="font-bold text-xs text-stone-800 truncate">{st.label}</span>
                    </div>
                    <p className="text-[10px] text-stone-500 line-clamp-2 leading-tight">
                      {st.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color Scheme */}
          <div>
            <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-2">
              Heat Color Spectrum
            </label>
            <div className="grid grid-cols-2 gap-2">
              {COLOR_SCHEMES.map((cs) => {
                const isSelected = current.colorScheme === cs.id;
                return (
                  <button
                    key={cs.id}
                    type="button"
                    onClick={() => update({ colorScheme: cs.id })}
                    className={`p-2 rounded-lg border text-left flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-500/20'
                        : 'border-stone-200 hover:border-stone-300 bg-white'
                    }`}
                  >
                    <span className="text-xs font-semibold text-stone-800">{cs.label}</span>
                    <div className="flex items-center gap-0.5">
                      {cs.preview.map((color, i) => (
                        <span
                          key={i}
                          className="w-2.5 h-3.5 rounded-xs"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Additional Heatmap Toggles */}
          <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
            <label className="flex items-center gap-2 p-2 rounded-lg border border-stone-200 bg-stone-50/50 cursor-pointer hover:bg-stone-50">
              <input
                type="checkbox"
                checked={current.showLegend}
                onChange={(e) => update({ showLegend: e.target.checked })}
                className="rounded border-stone-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-stone-700 font-medium text-[11px]">Seniority Legend</span>
            </label>

            <label className="flex items-center gap-2 p-2 rounded-lg border border-stone-200 bg-stone-50/50 cursor-pointer hover:bg-stone-50">
              <input
                type="checkbox"
                checked={current.replaceBadges}
                onChange={(e) => update({ replaceBadges: e.target.checked })}
                className="rounded border-stone-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-stone-700 font-medium text-[11px]" title="Replace standard skill tags on resume with heatmap">
                Replace Badges
              </span>
            </label>

            <label className="flex items-center gap-2 p-2 rounded-lg border border-stone-200 bg-stone-50/50 cursor-pointer hover:bg-stone-50">
              <input
                type="checkbox"
                checked={current.showSkillCount}
                onChange={(e) => update({ showSkillCount: e.target.checked })}
                className="rounded border-stone-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-stone-700 font-medium text-[11px]">Domain Count Badge</span>
            </label>

            <label className="flex items-center gap-2 p-2 rounded-lg border border-stone-200 bg-stone-50/50 cursor-pointer hover:bg-stone-50">
              <input
                type="checkbox"
                checked={current.showSeniorityLabels}
                onChange={(e) => update({ showSeniorityLabels: e.target.checked })}
                className="rounded border-stone-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-stone-700 font-medium text-[11px]">L1–L5 Header Labels</span>
            </label>
          </div>

          {/* Interactive Live Mini-Preview */}
          <div className="pt-2 border-t border-stone-100">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                Live Heatmap Preview
              </span>
              <span className="text-[9px] text-stone-400">Renders on Resume preview</span>
            </div>
            <div className="p-3 bg-stone-50/80 rounded-xl border border-stone-200 overflow-hidden">
              <SkillsHeatmap
                skills={skills}
                config={current}
                primaryColor={primaryColor}
                interactive={true}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
