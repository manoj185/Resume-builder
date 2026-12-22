import { SectionMeta, SectionType } from '../types';

export const DEFAULT_SECTION_METAS: SectionMeta[] = [
  { id: 'summary', label: 'Executive Summary', visible: true, column: 'main' },
  { id: 'experience', label: 'Work Experience', visible: true, column: 'main' },
  { id: 'education', label: 'Education', visible: true, column: 'left' },
  { id: 'skills', label: 'Skills & Tech Stack', visible: true, column: 'left' },
  { id: 'projects', label: 'Key Projects', visible: true, column: 'main' },
  { id: 'strengths', label: 'Key Strengths', visible: true, column: 'left' },
  { id: 'dayInLife', label: 'A Day in My Life', visible: true, column: 'left' },
  { id: 'certifications', label: 'Certifications', visible: true, column: 'left' },
  { id: 'languages', label: 'Languages', visible: true, column: 'left' },
];

/**
 * Ensures that the resume sections array is fully formed, contains valid entries,
 * and includes any newly introduced standard sections.
 */
export function ensureSections(sections?: SectionMeta[]): SectionMeta[] {
  if (!sections || !Array.isArray(sections) || sections.length === 0) {
    return DEFAULT_SECTION_METAS;
  }
  const existingIds = new Set(sections.map((s) => s.id));
  const missing = DEFAULT_SECTION_METAS.filter((d) => !existingIds.has(d.id));
  return [...sections, ...missing];
}

export type SectionPresetKey = 'experienceFirst' | 'educationFirst' | 'skillsFirst' | 'defaultOrder';

/**
 * Preset section orders tailored for specific career stages:
 * - Experience First: Standard for experienced professionals
 * - Education First: Optimized for students & recent college graduates
 * - Skills First: Optimized for technical specialists and career transitions
 */
export function getPresetSections(preset: SectionPresetKey, currentSections: SectionMeta[]): SectionMeta[] {
  const metaMap = new Map<SectionType, SectionMeta>();
  ensureSections(currentSections).forEach((s) => metaMap.set(s.id, s));

  const buildSequence = (orderIds: { id: SectionType; column?: 'main' | 'left' }[]): SectionMeta[] => {
    const result: SectionMeta[] = [];
    const used = new Set<SectionType>();

    for (const item of orderIds) {
      const existing = metaMap.get(item.id);
      if (existing) {
        result.push({
          ...existing,
          column: item.column || existing.column,
        });
        used.add(item.id);
      }
    }

    // Append any remaining sections
    for (const [id, meta] of metaMap.entries()) {
      if (!used.has(id)) {
        result.push(meta);
      }
    }

    return result;
  };

  switch (preset) {
    case 'experienceFirst':
      return buildSequence([
        { id: 'summary', column: 'main' },
        { id: 'experience', column: 'main' },
        { id: 'projects', column: 'main' },
        { id: 'education', column: 'left' },
        { id: 'skills', column: 'left' },
        { id: 'strengths', column: 'left' },
        { id: 'certifications', column: 'left' },
        { id: 'languages', column: 'left' },
        { id: 'dayInLife', column: 'left' },
      ]);

    case 'educationFirst':
      return buildSequence([
        { id: 'summary', column: 'main' },
        { id: 'education', column: 'main' }, // Highlighted in main column right after summary
        { id: 'experience', column: 'main' },
        { id: 'projects', column: 'main' },
        { id: 'skills', column: 'left' },
        { id: 'certifications', column: 'left' },
        { id: 'strengths', column: 'left' },
        { id: 'languages', column: 'left' },
        { id: 'dayInLife', column: 'left' },
      ]);

    case 'skillsFirst':
      return buildSequence([
        { id: 'summary', column: 'main' },
        { id: 'skills', column: 'main' }, // Highlighted in main column
        { id: 'experience', column: 'main' },
        { id: 'projects', column: 'main' },
        { id: 'education', column: 'left' },
        { id: 'certifications', column: 'left' },
        { id: 'strengths', column: 'left' },
        { id: 'languages', column: 'left' },
        { id: 'dayInLife', column: 'left' },
      ]);

    case 'defaultOrder':
    default:
      return DEFAULT_SECTION_METAS.map((d) => {
        const cur = metaMap.get(d.id);
        return cur ? { ...d, visible: cur.visible } : d;
      });
  }
}
