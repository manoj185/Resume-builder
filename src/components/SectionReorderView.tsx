import React, { useState } from 'react';
import { 
  SectionMeta, 
  SectionType, 
  ResumeData 
} from '../types';
import {
  DndContext,
  DragOverlay,
  DragStartEvent,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  GripVertical,
  ArrowUpDown,
  Columns,
  Eye,
  EyeOff,
  MoveUp,
  MoveDown,
  RotateCcw,
  Sparkles,
  Briefcase,
  GraduationCap,
  Tag,
  FolderGit2,
  Clock,
  Globe,
  Award,
  FileText,
  CheckCircle2,
  Layers,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { getPresetSections, SectionPresetKey, ensureSections } from '../utils/sectionUtils';

interface SectionReorderViewProps {
  data: ResumeData;
  onChange: (updated: ResumeData) => void;
  onOpenContentTab?: () => void;
}

interface ReorderRowProps {
  section: SectionMeta;
  index: number;
  total: number;
  isTwoColumn: boolean;
  onToggleVisible: () => void;
  onToggleColumn: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

const ReorderRow: React.FC<ReorderRowProps> = ({
  section,
  index,
  total,
  isTwoColumn,
  onToggleVisible,
  onToggleColumn,
  onMoveUp,
  onMoveDown,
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
    opacity: isDragging ? 0.6 : 1,
  };

  const getSectionIcon = () => {
    switch (section.id) {
      case 'summary':
        return <FileText className="w-4 h-4 text-purple-600" />;
      case 'experience':
        return <Briefcase className="w-4 h-4 text-emerald-600" />;
      case 'education':
        return <GraduationCap className="w-4 h-4 text-indigo-600" />;
      case 'skills':
        return <Tag className="w-4 h-4 text-amber-500" />;
      case 'projects':
        return <FolderGit2 className="w-4 h-4 text-blue-600" />;
      case 'strengths':
        return <Sparkles className="w-4 h-4 text-pink-600" />;
      case 'dayInLife':
        return <Clock className="w-4 h-4 text-orange-500" />;
      case 'languages':
        return <Globe className="w-4 h-4 text-sky-600" />;
      case 'certifications':
        return <Award className="w-4 h-4 text-amber-600" />;
      default:
        return <FileText className="w-4 h-4 text-stone-600" />;
    }
  };

  const isCore = section.id === 'experience' || section.id === 'education' || section.id === 'skills';

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between p-2.5 rounded-xl border transition-all ${
        isDragging
          ? 'bg-blue-50/90 border-blue-400 shadow-md ring-2 ring-blue-400/40 z-50'
          : !section.visible
          ? 'bg-stone-50/60 border-stone-200/80 opacity-60'
          : isCore
          ? 'bg-white border-stone-200 hover:border-blue-300 shadow-2xs'
          : 'bg-white border-stone-200 hover:border-stone-300 shadow-2xs'
      }`}
    >
      {/* Left: Drag Handle, Number, Icon & Label */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-md cursor-grab active:cursor-grabbing touch-none shrink-0"
          title={`Drag to reorder ${section.label}`}
          aria-label={`Drag to reorder ${section.label}`}
        >
          <GripVertical className="w-4 h-4" />
        </button>

        <span className="text-[11px] font-mono font-bold text-stone-400 w-4 text-center shrink-0">
          #{index + 1}
        </span>

        <div className="p-1 rounded-md bg-stone-50 border border-stone-200/60 shrink-0">
          {getSectionIcon()}
        </div>

        <div className="flex items-center gap-1.5 min-w-0">
          <span className={`text-xs font-bold truncate ${section.visible ? 'text-stone-800' : 'text-stone-400 line-through'}`}>
            {section.label}
          </span>
          {isCore && (
            <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 uppercase tracking-wider shrink-0 hidden sm:inline">
              Core
            </span>
          )}
        </div>
      </div>

      {/* Right Controls: Column Badge, Move Up/Down, Visibility */}
      <div className="flex items-center gap-1 shrink-0 ml-2">
        {isTwoColumn && (
          <button
            type="button"
            onClick={onToggleColumn}
            title={
              section.column === 'main'
                ? 'Main Column (Wide). Click to move to Sidebar Column.'
                : 'Sidebar Column. Click to move to Main Column.'
            }
            className={`px-2 py-0.5 text-[10px] font-bold rounded-md border transition-all cursor-pointer ${
              section.column === 'main'
                ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                : 'bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200'
            }`}
          >
            {section.column === 'main' ? 'Main' : 'Sidebar'}
          </button>
        )}

        {/* Up / Down arrows */}
        <button
          type="button"
          disabled={index === 0}
          onClick={onMoveUp}
          title="Move up"
          className="p-1 text-stone-400 hover:text-stone-700 disabled:opacity-20 rounded hover:bg-stone-100 cursor-pointer disabled:cursor-not-allowed"
        >
          <MoveUp className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={index === total - 1}
          onClick={onMoveDown}
          title="Move down"
          className="p-1 text-stone-400 hover:text-stone-700 disabled:opacity-20 rounded hover:bg-stone-100 cursor-pointer disabled:cursor-not-allowed"
        >
          <MoveDown className="w-3.5 h-3.5" />
        </button>

        {/* Visibility toggle */}
        <button
          type="button"
          onClick={onToggleVisible}
          title={section.visible ? 'Hide section from resume' : 'Show section on resume'}
          className={`p-1 rounded cursor-pointer transition-colors ${
            section.visible
              ? 'text-stone-400 hover:text-stone-800 hover:bg-stone-100'
              : 'text-stone-400 bg-stone-200/70 hover:bg-stone-200'
          }`}
        >
          {section.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-stone-500" />}
        </button>
      </div>
    </div>
  );
};

export const SectionReorderView: React.FC<SectionReorderViewProps> = ({
  data,
  onChange,
  onOpenContentTab,
}) => {
  const sections = ensureSections(data.sections);
  const isTwoColumn = data.design.layout !== 'single-column';
  const [viewMode, setViewMode] = useState<'unified' | 'columns'>('unified');

  // dnd-kit sensors with 4px distance threshold
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 4,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const [activeDragId, setActiveDragId] = useState<string | null>(null);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragId(null);
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sections.findIndex((s) => s.id === active.id);
      const newIndex = sections.findIndex((s) => s.id === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        const reordered = arrayMove(sections, oldIndex, newIndex);
        onChange({ ...data, sections: reordered });
      }
    }
  };

  // Instant 1-click swap for Experience and Education
  const handleSwapExpEdu = () => {
    const expIdx = sections.findIndex((s) => s.id === 'experience');
    const eduIdx = sections.findIndex((s) => s.id === 'education');
    if (expIdx !== -1 && eduIdx !== -1) {
      const updated = [...sections];
      const temp = updated[expIdx];
      updated[expIdx] = updated[eduIdx];
      updated[eduIdx] = temp;
      onChange({ ...data, sections: updated });
    }
  };

  const moveStep = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sections.length) return;
    const reordered = arrayMove(sections, index, targetIndex);
    onChange({ ...data, sections: reordered });
  };

  const toggleVisible = (id: SectionType) => {
    const updated = sections.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s));
    onChange({ ...data, sections: updated });
  };

  const toggleColumn = (id: SectionType) => {
    const updated: SectionMeta[] = sections.map((s) => {
      if (s.id === id) {
        const nextCol: 'main' | 'left' = s.column === 'main' ? 'left' : 'main';
        return {
          ...s,
          column: nextCol,
        };
      }
      return s;
    });
    onChange({ ...data, sections: updated });
  };

  const setSectionColumn = (id: SectionType, column: 'main' | 'left') => {
    const updated = sections.map((s) => (s.id === id ? { ...s, column } : s));
    onChange({ ...data, sections: updated });
  };

  const applyPreset = (presetKey: SectionPresetKey) => {
    const newSections = getPresetSections(presetKey, sections);
    onChange({ ...data, sections: newSections });
  };

  const mainSections = sections.filter((s) => s.column === 'main');
  const sidebarSections = sections.filter((s) => s.column !== 'main');

  return (
    <div className="space-y-4">
      {/* Information Header */}
      <div className="bg-gradient-to-r from-blue-50/80 to-indigo-50/60 border border-blue-200/80 rounded-xl p-3.5 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-bold text-stone-800">
              Customize Document Structure
            </span>
          </div>
          {onOpenContentTab && (
            <button
              type="button"
              onClick={onOpenContentTab}
              className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer hover:underline"
            >
              <span>Back to Content</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
        <p className="text-[11px] text-stone-600 leading-snug">
          Drag handles to reorder sections. Changes directly update your document hierarchy in real time.
        </p>

        {/* Career Stage Presets */}
        <div className="pt-1 border-t border-blue-200/50">
          <div className="text-[10px] font-bold text-blue-900 uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-blue-600" />
            <span>Recommended Structure Presets:</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset('experienceFirst')}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 hover:border-blue-400 hover:text-blue-600 text-left transition-all cursor-pointer shadow-2xs group"
              title="Experience → Education → Skills"
            >
              <div className="text-[11px] font-bold text-stone-800 group-hover:text-blue-600 flex items-center gap-1">
                <Briefcase className="w-3 h-3 text-emerald-600" />
                <span>Experience First</span>
              </div>
              <p className="text-[9px] text-stone-400">Standard for professionals</p>
            </button>

            <button
              type="button"
              onClick={handleSwapExpEdu}
              className="px-2.5 py-1.5 rounded-lg bg-blue-50/80 border border-blue-200 hover:border-blue-400 hover:bg-blue-100 text-left transition-all cursor-pointer shadow-2xs group"
              title="Instantly swap Work Experience and Education positions"
            >
              <div className="text-[11px] font-bold text-blue-800 flex items-center gap-1">
                <ArrowUpDown className="w-3 h-3 text-blue-600" />
                <span>Swap Exp ⇄ Edu</span>
              </div>
              <p className="text-[9px] text-blue-600/70">1-click order swap</p>
            </button>

            <button
              type="button"
              onClick={() => applyPreset('educationFirst')}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 hover:border-blue-400 hover:text-blue-600 text-left transition-all cursor-pointer shadow-2xs group"
              title="Education → Experience → Skills"
            >
              <div className="text-[11px] font-bold text-stone-800 group-hover:text-blue-600 flex items-center gap-1">
                <GraduationCap className="w-3 h-3 text-indigo-600" />
                <span>Education First</span>
              </div>
              <p className="text-[9px] text-stone-400">For students & recent grads</p>
            </button>

            <button
              type="button"
              onClick={() => applyPreset('skillsFirst')}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 hover:border-blue-400 hover:text-blue-600 text-left transition-all cursor-pointer shadow-2xs group"
              title="Skills → Experience → Education"
            >
              <div className="text-[11px] font-bold text-stone-800 group-hover:text-blue-600 flex items-center gap-1">
                <Tag className="w-3 h-3 text-amber-500" />
                <span>Skills First</span>
              </div>
              <p className="text-[9px] text-stone-400">For specialists & tech roles</p>
            </button>

            <button
              type="button"
              onClick={() => applyPreset('defaultOrder')}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 hover:border-stone-400 hover:text-stone-800 text-left transition-all cursor-pointer shadow-2xs group"
              title="Reset to default order"
            >
              <div className="text-[11px] font-bold text-stone-700 flex items-center gap-1">
                <RotateCcw className="w-3 h-3 text-stone-400" />
                <span>Reset Standard</span>
              </div>
              <p className="text-[9px] text-stone-400">Default sequence</p>
            </button>
          </div>
        </div>
      </div>

      {/* Two Column Layout Switcher (Unified vs Column Split) */}
      {isTwoColumn && (
        <div className="flex items-center justify-between p-1 bg-stone-100 rounded-lg">
          <button
            type="button"
            onClick={() => setViewMode('unified')}
            className={`flex-1 py-1.5 px-3 rounded-md text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              viewMode === 'unified'
                ? 'bg-white text-stone-800 shadow-2xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Unified Document Flow</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('columns')}
            className={`flex-1 py-1.5 px-3 rounded-md text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              viewMode === 'columns'
                ? 'bg-white text-stone-800 shadow-2xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            <span>Column Split (Main / Sidebar)</span>
          </button>
        </div>
      )}

      {/* View Mode: Unified Sequence */}
      {(!isTwoColumn || viewMode === 'unified') && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sections.map((s) => s.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2">
              {sections.map((sec, idx) => (
                <ReorderRow
                  key={sec.id}
                  section={sec}
                  index={idx}
                  total={sections.length}
                  isTwoColumn={isTwoColumn}
                  onToggleVisible={() => toggleVisible(sec.id)}
                  onToggleColumn={() => toggleColumn(sec.id)}
                  onMoveUp={() => moveStep(idx, 'up')}
                  onMoveDown={() => moveStep(idx, 'down')}
                />
              ))}
            </div>
          </SortableContext>

          {/* Floating drag preview overlay */}
          <DragOverlay>
            {activeDragId ? (() => {
              const draggedSec = sections.find((s) => s.id === activeDragId);
              if (!draggedSec) return null;
              const rank = sections.findIndex((s) => s.id === activeDragId) + 1;
              return (
                <div className="flex items-center gap-2.5 p-3 bg-white border-2 border-blue-500 rounded-xl shadow-2xl ring-4 ring-blue-500/20 cursor-grabbing opacity-95 text-stone-900 select-none">
                  <GripVertical className="w-4 h-4 text-blue-600" />
                  <span className="text-[11px] font-mono font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                    #{rank}
                  </span>
                  <span className="font-bold text-xs text-stone-900">
                    {draggedSec.label}
                  </span>
                  <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 ml-auto">
                    Swapping
                  </span>
                </div>
              );
            })() : null}
          </DragOverlay>
        </DndContext>
      )}

      {/* View Mode: Two-Column Split Workspace */}
      {isTwoColumn && viewMode === 'columns' && (
        <div className="space-y-4">
          {/* Main Column */}
          <div className="border border-blue-200 rounded-xl p-3 bg-blue-50/20 space-y-2">
            <div className="flex items-center justify-between pb-1 border-b border-blue-100">
              <span className="text-xs font-extrabold text-blue-900 uppercase tracking-wide flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                Main Content Column ({mainSections.length})
              </span>
              <span className="text-[10px] text-blue-600 font-medium">Primary 70% width</span>
            </div>

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={(event) => {
                const { active, over } = event;
                if (over && active.id !== over.id) {
                  const oldIdx = sections.findIndex((s) => s.id === active.id);
                  const newIdx = sections.findIndex((s) => s.id === over.id);
                  if (oldIdx !== -1 && newIdx !== -1) {
                    const reordered = arrayMove(sections, oldIdx, newIdx);
                    onChange({ ...data, sections: reordered });
                  }
                }
              }}
            >
              <SortableContext
                items={mainSections.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-2">
                  {mainSections.length === 0 ? (
                    <div className="p-4 text-center text-xs text-stone-400 italic bg-white rounded-lg border border-dashed border-stone-200">
                      No sections in main column. Click "Move to Main" on sidebar items.
                    </div>
                  ) : (
                    mainSections.map((sec, idx) => (
                      <div
                        key={sec.id}
                        className="bg-white rounded-lg border border-stone-200 p-2 flex items-center justify-between shadow-2xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-stone-400">
                            #{idx + 1}
                          </span>
                          <span className="text-xs font-bold text-stone-800">
                            {sec.label}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSectionColumn(sec.id, 'left')}
                          className="text-[10px] font-bold text-stone-500 hover:text-stone-800 px-2 py-0.5 rounded bg-stone-100 hover:bg-stone-200 flex items-center gap-1 cursor-pointer transition-colors"
                          title="Move to Sidebar Column"
                        >
                          <span>Move to Sidebar</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </SortableContext>
            </DndContext>
          </div>

          {/* Sidebar Column */}
          <div className="border border-stone-200 rounded-xl p-3 bg-stone-50/40 space-y-2">
            <div className="flex items-center justify-between pb-1 border-b border-stone-200">
              <span className="text-xs font-extrabold text-stone-700 uppercase tracking-wide flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-stone-500"></span>
                Sidebar Column ({sidebarSections.length})
              </span>
              <span className="text-[10px] text-stone-500 font-medium">Side 30% width</span>
            </div>

            <div className="space-y-2">
              {sidebarSections.length === 0 ? (
                <div className="p-4 text-center text-xs text-stone-400 italic bg-white rounded-lg border border-dashed border-stone-200">
                  No sections in sidebar.
                </div>
              ) : (
                sidebarSections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className="bg-white rounded-lg border border-stone-200 p-2 flex items-center justify-between shadow-2xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold text-stone-400">
                        #{idx + 1}
                      </span>
                      <span className="text-xs font-bold text-stone-800">
                        {sec.label}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSectionColumn(sec.id, 'main')}
                      className="text-[10px] font-bold text-blue-600 hover:text-blue-800 px-2 py-0.5 rounded bg-blue-50 hover:bg-blue-100 flex items-center gap-1 cursor-pointer transition-colors"
                      title="Move to Main Column"
                    >
                      <ArrowLeft className="w-3 h-3" />
                      <span>Move to Main</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
