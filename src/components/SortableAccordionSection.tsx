import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { 
  GripVertical, 
  ChevronDown, 
  ChevronUp, 
  MoveUp, 
  MoveDown, 
  Eye, 
  EyeOff, 
  Briefcase, 
  GraduationCap, 
  FileText, 
  FolderGit2, 
  Sparkles, 
  Clock, 
  Globe, 
  Award,
  Tag
} from 'lucide-react';
import { SectionMeta } from '../types';

interface SortableAccordionSectionProps {
  section: SectionMeta;
  index: number;
  total: number;
  isTwoColumn: boolean;
  isOpen: boolean;
  onToggleOpen: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onToggleVisible: () => void;
  onToggleColumn: () => void;
  itemCountText?: string;
  children: React.ReactNode;
}

export const getSectionIcon = (id: string) => {
  switch (id) {
    case 'summary':
      return <FileText className="w-3.5 h-3.5 text-purple-600" />;
    case 'experience':
      return <Briefcase className="w-3.5 h-3.5 text-emerald-600" />;
    case 'education':
      return <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />;
    case 'skills':
      return <Tag className="w-3.5 h-3.5 text-amber-500" />;
    case 'projects':
      return <FolderGit2 className="w-3.5 h-3.5 text-blue-600" />;
    case 'strengths':
      return <Sparkles className="w-3.5 h-3.5 text-pink-600" />;
    case 'dayInLife':
      return <Clock className="w-3.5 h-3.5 text-orange-500" />;
    case 'languages':
      return <Globe className="w-3.5 h-3.5 text-sky-600" />;
    case 'certifications':
      return <Award className="w-3.5 h-3.5 text-amber-600" />;
    default:
      return <FileText className="w-3.5 h-3.5 text-stone-600" />;
  }
};

export const getSectionBadgeStyle = (id: string) => {
  switch (id) {
    case 'summary':
      return { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700' };
    case 'experience':
      return { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700' };
    case 'education':
      return { bg: 'bg-indigo-50', border: 'border-indigo-200', text: 'text-indigo-700' };
    case 'skills':
      return { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700' };
    case 'projects':
      return { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700' };
    case 'strengths':
      return { bg: 'bg-pink-50', border: 'border-pink-200', text: 'text-pink-700' };
    case 'dayInLife':
      return { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700' };
    case 'languages':
      return { bg: 'bg-sky-50', border: 'border-sky-200', text: 'text-sky-700' };
    case 'certifications':
      return { bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700' };
    default:
      return { bg: 'bg-stone-50', border: 'border-stone-200', text: 'text-stone-700' };
  }
};

export const SortableAccordionSection: React.FC<SortableAccordionSectionProps> = ({
  section,
  index,
  total,
  isTwoColumn,
  isOpen,
  onToggleOpen,
  onMoveUp,
  onMoveDown,
  onToggleVisible,
  onToggleColumn,
  itemCountText,
  children,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.35 : 1,
  };

  const isCoreSection = section.id === 'experience' || section.id === 'education' || section.id === 'skills';
  const badgeStyle = getSectionBadgeStyle(section.id);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`border rounded-xl overflow-hidden transition-all duration-150 ${
        isDragging
          ? 'border-2 border-dashed border-blue-400 bg-blue-50/40 ring-4 ring-blue-500/10 shadow-sm z-50'
          : !section.visible
          ? 'border-stone-200 bg-stone-50/60 opacity-70'
          : 'border-stone-200 hover:border-stone-300 bg-white shadow-2xs'
      }`}
    >
      {/* Header bar */}
      <div className="flex items-center gap-1.5 px-3 py-2 bg-stone-50/80 hover:bg-stone-100/70 border-b border-stone-100 transition-colors">
        {/* Drag handle */}
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="p-1.5 text-stone-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg cursor-grab active:cursor-grabbing touch-none shrink-0 transition-colors"
          title={`Click & drag to reorder ${section.label} (e.g. swap with Education)`}
          aria-label={`Drag to reorder ${section.label}`}
        >
          <GripVertical className="w-4 h-4" />
        </button>

        {/* Position rank badge */}
        <span className="text-[10px] font-mono font-bold text-stone-400 w-4 text-center shrink-0">
          {index + 1}
        </span>

        {/* Clickable section title with enhanced visual icon badge */}
        <div
          onClick={onToggleOpen}
          className="flex-1 flex items-center gap-2 min-w-0 cursor-pointer select-none py-1 group"
        >
          <div className={`p-1.5 rounded-lg border shadow-2xs shrink-0 ${badgeStyle.bg} ${badgeStyle.border} transition-transform group-hover:scale-105`}>
            {getSectionIcon(section.id)}
          </div>
          <span className="font-bold text-xs text-stone-900 truncate group-hover:text-blue-600 transition-colors">
            {section.label}
          </span>
          {itemCountText && (
            <span className="text-[10px] text-stone-400 font-medium shrink-0 hidden sm:inline">
              ({itemCountText})
            </span>
          )}
          {isCoreSection && (
            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 uppercase tracking-wider shrink-0 hidden xs:inline">
              Core
            </span>
          )}
        </div>

        {/* Right action controls */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Column Toggle for 2-column templates */}
          {isTwoColumn && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleColumn();
              }}
              title={
                section.column === 'main'
                  ? 'Currently in Main Column. Click to switch to Sidebar.'
                  : 'Currently in Sidebar. Click to switch to Main Column.'
              }
              className={`px-1.5 py-0.5 text-[9px] font-bold rounded border transition-all cursor-pointer ${
                section.column === 'main'
                  ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                  : 'bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200'
              }`}
            >
              {section.column === 'main' ? 'Main' : 'Sidebar'}
            </button>
          )}

          {/* Quick step Move Up / Down */}
          <button
            type="button"
            disabled={index === 0}
            onClick={(e) => {
              e.stopPropagation();
              onMoveUp();
            }}
            title="Move Section Up"
            className="p-1 text-stone-400 hover:text-stone-800 disabled:opacity-20 rounded hover:bg-stone-200/60 cursor-pointer disabled:cursor-not-allowed transition-colors"
          >
            <MoveUp className="w-3 h-3" />
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={(e) => {
              e.stopPropagation();
              onMoveDown();
            }}
            title="Move Section Down"
            className="p-1 text-stone-400 hover:text-stone-800 disabled:opacity-20 rounded hover:bg-stone-200/60 cursor-pointer disabled:cursor-not-allowed transition-colors"
          >
            <MoveDown className="w-3 h-3" />
          </button>

          {/* Visibility toggle */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleVisible();
            }}
            title={section.visible ? 'Visible on resume. Click to hide.' : 'Hidden from resume. Click to show.'}
            className={`p-1 rounded cursor-pointer transition-colors ${
              section.visible
                ? 'text-stone-400 hover:text-stone-700 hover:bg-stone-200/60'
                : 'text-stone-400 bg-stone-200/70 hover:bg-stone-200'
            }`}
          >
            {section.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-stone-500" />}
          </button>

          {/* Accordion expand/collapse */}
          <button
            type="button"
            onClick={onToggleOpen}
            className="p-1 text-stone-400 hover:text-stone-800 rounded hover:bg-stone-200/60 cursor-pointer transition-colors"
            title={isOpen ? 'Collapse section' : 'Expand section'}
          >
            {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Accordion form contents (hidden during active dragging to avoid height glitches) */}
      {isOpen && !isDragging && (
        <div className="p-4 space-y-4 bg-white border-t border-stone-100">
          {children}
        </div>
      )}
    </div>
  );
};
