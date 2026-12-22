import React, { useMemo, useState } from 'react';
import * as d3 from 'd3';
import { SkillItem, SkillsHeatmapConfig, HeatmapStyle, HeatmapColorScheme } from '../types';

export interface SkillsHeatmapProps {
  skills: SkillItem[];
  config?: Partial<SkillsHeatmapConfig>;
  primaryColor?: string;
  isSidebarColumn?: boolean; // When in 2-column sidebar
  interactive?: boolean; // Hover tooltips, click to inspect
  className?: string;
}

const SENIORITY_LEVELS = [
  { level: 1, label: 'L1: Foundational', short: 'L1', desc: 'Working basics & introductory' },
  { level: 2, label: 'L2: Developing', short: 'L2', desc: 'Competent with guidance' },
  { level: 3, label: 'L3: Proficient', short: 'L3', desc: 'Strong autonomous execution' },
  { level: 4, label: 'L4: Senior', short: 'L4', desc: 'Advanced, leads architecture' },
  { level: 5, label: 'L5: Expert', short: 'L5', desc: 'Subject-matter expert & visionary' },
];

export const SkillsHeatmap: React.FC<SkillsHeatmapProps> = ({
  skills,
  config = {},
  primaryColor = '#2563eb',
  isSidebarColumn = false,
  interactive = true,
  className = '',
}) => {
  const [hoveredSkill, setHoveredSkill] = useState<{
    name: string;
    level: number;
    category: string;
    count?: number;
  } | null>(null);

  const style: HeatmapStyle = config.style || 'matrix';
  const colorScheme: HeatmapColorScheme = config.colorScheme || 'primary';
  const showLegend = config.showLegend !== false;
  const showSkillCount = config.showSkillCount !== false;
  const showSeniorityLabels = config.showSeniorityLabels !== false;

  // D3 Color Scale Generator
  const getColorScale = useMemo(() => {
    switch (colorScheme) {
      case 'thermal':
        return d3
          .scaleLinear<string>()
          .domain([1, 2, 3, 4, 5])
          .range(['#38bdf8', '#2dd4bf', '#fbbf24', '#f97316', '#ef4444'])
          .clamp(true);

      case 'emerald':
        return d3
          .scaleLinear<string>()
          .domain([1, 2, 3, 4, 5])
          .range(['#d1fae5', '#6ee7b7', '#10b981', '#059669', '#064e3b'])
          .clamp(true);

      case 'violet':
        return d3
          .scaleLinear<string>()
          .domain([1, 2, 3, 4, 5])
          .range(['#ede9fe', '#c4b5fd', '#8b5cf6', '#6d28d9', '#4c1d95'])
          .clamp(true);

      case 'primary':
      default: {
        // Compute subtle to deep saturated primary color
        const baseColor = d3.color(primaryColor) || d3.color('#2563eb')!;
        const lighter = d3.interpolateRgb('#f8fafc', primaryColor)(0.18);
        const midLight = d3.interpolateRgb('#f8fafc', primaryColor)(0.4);
        const mid = d3.interpolateRgb('#f8fafc', primaryColor)(0.65);
        const dark = primaryColor;
        const deepest = d3.color(primaryColor) ? (baseColor as d3.RGBColor).darker(0.5).formatHex() : primaryColor;

        return d3
          .scaleLinear<string>()
          .domain([1, 2, 3, 4, 5])
          .range([lighter, midLight, mid, dark, deepest])
          .clamp(true);
      }
    }
  }, [colorScheme, primaryColor]);

  // Group skills by category and compute seniority statistics
  const { categorized, categories, totalSkills, avgSeniority, seniorityDistribution } = useMemo(() => {
    const map: Record<string, SkillItem[]> = {};
    const countsByLevel: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let sumLevel = 0;

    skills.forEach((s) => {
      const cat = s.category?.trim() || 'Technical';
      if (!map[cat]) map[cat] = [];
      map[cat].push(s);

      const lvl = Math.min(5, Math.max(1, Math.round(s.level || 3)));
      countsByLevel[lvl] = (countsByLevel[lvl] || 0) + 1;
      sumLevel += lvl;
    });

    const cats = Object.keys(map).sort((a, b) => map[b].length - map[a].length);
    const avg = skills.length > 0 ? (sumLevel / skills.length).toFixed(1) : '0';

    return {
      categorized: map,
      categories: cats,
      totalSkills: skills.length,
      avgSeniority: avg,
      seniorityDistribution: countsByLevel,
    };
  }, [skills]);

  // D3 Treemap Computation for 'treemap' mode
  const treemapNodes = useMemo(() => {
    if (style !== 'treemap' || skills.length === 0) return [];

    interface HierarchySkill {
      name: string;
      level?: number;
      category?: string;
      value?: number;
      children?: HierarchySkill[];
    }

    const hierarchyData: HierarchySkill = {
      name: 'root',
      children: categories.map((cat) => ({
        name: cat,
        children: categorized[cat].map((s) => ({
          name: s.name,
          level: Math.min(5, Math.max(1, Math.round(s.level || 3))),
          category: cat,
          value: Math.max(1, s.level || 3), // higher seniority gets slightly more visual weight
        })),
      })),
    };

    const width = 640;
    const height = isSidebarColumn ? 320 : 240;

    const root = d3
      .hierarchy<HierarchySkill>(hierarchyData)
      .sum((d) => d.value || 0)
      .sort((a, b) => (b.value || 0) - (a.value || 0));

    const treemapLayout = d3
      .treemap<HierarchySkill>()
      .size([width, height])
      .paddingTop(18)
      .paddingInner(3)
      .round(true);

    const rectangularRoot = treemapLayout(root);

    return rectangularRoot.leaves().map((leaf) => ({
      x0: leaf.x0,
      y0: leaf.y0,
      x1: leaf.x1,
      y1: leaf.y1,
      width: leaf.x1 - leaf.x0,
      height: leaf.y1 - leaf.y0,
      data: leaf.data,
      category: (leaf.parent?.data.name as string) || 'Technical',
    }));
  }, [style, skills, categories, categorized, isSidebarColumn]);

  if (!skills || skills.length === 0) {
    return (
      <div className="p-3 text-center text-xs text-stone-400 italic border border-dashed border-stone-200 rounded-lg">
        No skills added yet to generate heatmap.
      </div>
    );
  }

  // Helper to determine text contrast (light vs dark) based on background color
  const getContrastTextColor = (hexColor: string) => {
    const c = d3.color(hexColor);
    if (!c) return '#1e293b';
    const rgb = c.rgb();
    // Luminance formula
    const lum = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
    return lum < 140 ? '#ffffff' : '#0f172a';
  };

  return (
    <div className={`skills-heatmap-container space-y-2.5 font-sans ${className}`}>
      {/* Overview Stat Badges (Clean Graphic Header) */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-medium text-stone-600 pb-1">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 font-bold text-stone-800">
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ backgroundColor: primaryColor }}
            />
            {totalSkills} Skills Analyzed
          </span>
          <span className="text-stone-300">•</span>
          <span className="text-stone-500">
            Avg Seniority: <strong className="text-stone-800 font-bold">{avgSeniority} / 5.0</strong>
          </span>
        </div>
        {showSkillCount && (
          <span className="text-[10px] text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full font-semibold border border-stone-200/60">
            {categories.length} {categories.length === 1 ? 'Domain' : 'Domains'}
          </span>
        )}
      </div>

      {/* ================= MODE 1: MATRIX HEATMAP ================= */}
      {style === 'matrix' && (
        <div className="border border-stone-200/80 rounded-xl overflow-hidden bg-white/90 shadow-2xs">
          {/* Header Row: Seniority Levels */}
          <div className="grid grid-cols-6 border-b border-stone-200 bg-stone-50/80 text-[10px] font-bold text-stone-600">
            <div className="p-2 border-r border-stone-200/80 flex items-center text-stone-400 uppercase tracking-wider text-[9px]">
              Domain
            </div>
            {SENIORITY_LEVELS.map((sl) => (
              <div
                key={sl.level}
                className="p-1.5 sm:p-2 text-center border-r last:border-r-0 border-stone-200/80 flex flex-col justify-center"
                title={sl.desc}
              >
                <span className="text-stone-800 font-bold">
                  {showSeniorityLabels ? (isSidebarColumn ? sl.short : `L${sl.level}`) : `L${sl.level}`}
                </span>
                <span className="text-[8px] text-stone-400 font-normal truncate">
                  {isSidebarColumn ? '' : sl.label.split(':')[1]?.trim() || ''}
                </span>
              </div>
            ))}
          </div>

          {/* Matrix Rows: Categories */}
          <div className="divide-y divide-stone-100">
            {categories.map((cat) => {
              const catSkills = categorized[cat];
              const sharePct = Math.round((catSkills.length / totalSkills) * 100);

              return (
                <div key={cat} className="grid grid-cols-6 text-xs transition-colors hover:bg-stone-50/50">
                  {/* Category Name Column */}
                  <div className="p-2 border-r border-stone-200/80 bg-stone-50/30 flex flex-col justify-center">
                    <span className="font-bold text-stone-800 text-[11px] truncate" title={cat}>
                      {cat}
                    </span>
                    <span className="text-[9px] text-stone-400 font-medium">
                      {catSkills.length} ({sharePct}%)
                    </span>
                  </div>

                  {/* Level Columns 1 to 5 */}
                  {SENIORITY_LEVELS.map((sl) => {
                    const matching = catSkills.filter(
                      (s) => Math.min(5, Math.max(1, Math.round(s.level || 3))) === sl.level
                    );
                    const count = matching.length;
                    const hasSkills = count > 0;
                    const cellColor = hasSkills ? getColorScale(sl.level) : 'transparent';
                    const textColor = hasSkills ? getContrastTextColor(cellColor) : '#94a3b8';

                    return (
                      <div
                        key={sl.level}
                        onMouseEnter={() =>
                          interactive &&
                          hasSkills &&
                          setHoveredSkill({
                            name: matching.map((m) => m.name).join(', '),
                            level: sl.level,
                            category: cat,
                            count,
                          })
                        }
                        onMouseLeave={() => interactive && setHoveredSkill(null)}
                        className={`p-1 sm:p-1.5 border-r last:border-r-0 border-stone-100 flex flex-col items-center justify-center relative min-h-[44px] transition-all ${
                          interactive && hasSkills ? 'cursor-pointer hover:brightness-95' : ''
                        }`}
                        style={{
                          backgroundColor: hasSkills ? `${cellColor}` : 'rgba(248, 250, 252, 0.4)',
                        }}
                      >
                        {hasSkills ? (
                          <div className="w-full flex flex-col items-center justify-center gap-0.5 text-center">
                            {/* Skill Count badge */}
                            <span
                              className="w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shadow-2xs"
                              style={{
                                backgroundColor: textColor === '#ffffff' ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.08)',
                                color: textColor,
                              }}
                            >
                              {count}
                            </span>

                            {/* Up to 2 concise skill names preview if space permits */}
                            {!isSidebarColumn && count <= 2 && (
                              <div className="w-full truncate px-0.5">
                                {matching.map((m) => (
                                  <div
                                    key={m.id}
                                    className="text-[9px] font-semibold truncate leading-tight opacity-95"
                                    style={{ color: textColor }}
                                    title={m.name}
                                  >
                                    {m.name}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-stone-200 text-[10px] select-none">·</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= MODE 2: D3 TREEMAP HEATMAP ================= */}
      {style === 'treemap' && (
        <div className="border border-stone-200/80 rounded-xl overflow-hidden bg-white p-2.5 shadow-2xs">
          <svg
            viewBox={`0 0 640 ${isSidebarColumn ? 320 : 240}`}
            className="w-full h-auto rounded-lg select-none"
            style={{ maxHeight: isSidebarColumn ? '320px' : '260px' }}
          >
            {treemapNodes.map((leaf, idx) => {
              const lvl = leaf.data.level || 3;
              const fill = getColorScale(lvl);
              const textFill = getContrastTextColor(fill);

              return (
                <g
                  key={idx}
                  transform={`translate(${leaf.x0}, ${leaf.y0})`}
                  className={interactive ? 'cursor-pointer group' : ''}
                  onMouseEnter={() =>
                    interactive &&
                    setHoveredSkill({
                      name: leaf.data.name,
                      level: lvl,
                      category: leaf.category,
                    })
                  }
                  onMouseLeave={() => interactive && setHoveredSkill(null)}
                >
                  <rect
                    width={Math.max(1, leaf.width)}
                    height={Math.max(1, leaf.height)}
                    rx={4}
                    fill={fill}
                    stroke="#ffffff"
                    strokeWidth={2}
                    className="transition-opacity group-hover:opacity-90"
                  />
                  {leaf.width > 42 && leaf.height > 20 && (
                    <text
                      x={6}
                      y={leaf.height > 34 ? 14 : 12}
                      fontSize={leaf.width > 70 ? 10 : 8}
                      fontWeight="bold"
                      fill={textFill}
                      className="pointer-events-none"
                    >
                      {leaf.data.name.length > 14 && leaf.width < 90
                        ? `${leaf.data.name.slice(0, 12)}…`
                        : leaf.data.name}
                    </text>
                  )}
                  {leaf.width > 50 && leaf.height > 34 && (
                    <text
                      x={6}
                      y={26}
                      fontSize={8}
                      fontWeight="600"
                      fill={textFill}
                      opacity={0.85}
                      className="pointer-events-none"
                    >
                      L{lvl} • {leaf.category}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      )}

      {/* ================= MODE 3: COMPACT DENSITY HEAT BARS ================= */}
      {style === 'compact' && (
        <div className="space-y-2 border border-stone-200/80 rounded-xl p-3 bg-white shadow-2xs">
          {categories.map((cat) => {
            const catSkills = categorized[cat];
            const avgCatLevel = (
              catSkills.reduce((acc, s) => acc + (s.level || 3), 0) / catSkills.length
            ).toFixed(1);

            return (
              <div key={cat} className="space-y-1 pb-1.5 border-b border-stone-100 last:border-b-0 last:pb-0">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-stone-800 text-[11px]">{cat}</span>
                  <div className="flex items-center gap-1.5 text-[10px] text-stone-500 font-medium">
                    <span>{catSkills.length} skills</span>
                    <span className="text-stone-300">•</span>
                    <span className="font-bold text-stone-700">Avg L{avgCatLevel}</span>
                  </div>
                </div>

                {/* 5-segment heatmap bar */}
                <div className="grid grid-cols-5 gap-1 h-3 rounded-md overflow-hidden bg-stone-100 p-0.5">
                  {[1, 2, 3, 4, 5].map((lvl) => {
                    const countAtLevel = catSkills.filter(
                      (s) => Math.min(5, Math.max(1, Math.round(s.level || 3))) === lvl
                    ).length;
                    const hasAtLevel = countAtLevel > 0;
                    const color = hasAtLevel ? getColorScale(lvl) : 'transparent';

                    return (
                      <div
                        key={lvl}
                        className="rounded-xs transition-all flex items-center justify-center text-[8px] font-bold"
                        style={{
                          backgroundColor: color,
                          color: hasAtLevel ? getContrastTextColor(color) : 'transparent',
                        }}
                        title={`L${lvl}: ${countAtLevel} skills`}
                      >
                        {countAtLevel > 0 && countAtLevel}
                      </div>
                    );
                  })}
                </div>

                {/* Skill badges */}
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {catSkills.map((s) => {
                    const lvl = Math.min(5, Math.max(1, Math.round(s.level || 3)));
                    const badgeBg = getColorScale(lvl);
                    const textColor = getContrastTextColor(badgeBg);

                    return (
                      <span
                        key={s.id}
                        onMouseEnter={() =>
                          interactive &&
                          setHoveredSkill({
                            name: s.name,
                            level: lvl,
                            category: cat,
                          })
                        }
                        onMouseLeave={() => interactive && setHoveredSkill(null)}
                        className="text-[10px] px-1.5 py-0.5 rounded font-medium transition-all"
                        style={{
                          backgroundColor: `${badgeBg}20`,
                          color: '#1e293b',
                          border: `1px solid ${badgeBg}60`,
                        }}
                      >
                        {s.name} <strong style={{ color: badgeBg }}>L{lvl}</strong>
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Interactive Tooltip Card */}
      {interactive && hoveredSkill && (
        <div
          className="p-2 rounded-lg text-xs border border-stone-200 bg-stone-900 text-white shadow-md animate-in fade-in flex items-center justify-between gap-3"
        >
          <div>
            <div className="font-bold text-stone-100 text-[11px]">{hoveredSkill.name}</div>
            <div className="text-[10px] text-stone-400">
              Domain: <strong className="text-stone-200">{hoveredSkill.category}</strong>
              {hoveredSkill.count !== undefined && ` • ${hoveredSkill.count} skills`}
            </div>
          </div>
          <div className="shrink-0 flex items-center gap-1.5">
            <span
              className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase"
              style={{
                backgroundColor: getColorScale(hoveredSkill.level),
                color: getContrastTextColor(getColorScale(hoveredSkill.level)),
              }}
            >
              Level {hoveredSkill.level} • {SENIORITY_LEVELS[hoveredSkill.level - 1]?.label.split(':')[1]?.trim()}
            </span>
          </div>
        </div>
      )}

      {/* Seniority Spectrum Legend */}
      {showLegend && (
        <div className="pt-1.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2 text-[10px] text-stone-500">
          <span className="font-bold text-stone-600 uppercase tracking-wider text-[9px]">
            Seniority Spectrum:
          </span>
          <div className="flex items-center gap-1.5">
            {SENIORITY_LEVELS.map((sl) => {
              const bg = getColorScale(sl.level);
              return (
                <div key={sl.level} className="flex items-center gap-1" title={sl.desc}>
                  <span
                    className="w-2.5 h-2.5 rounded-xs shadow-2xs"
                    style={{ backgroundColor: bg }}
                  />
                  <span className="text-[9px] font-medium text-stone-700">{sl.short}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
