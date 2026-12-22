import React, { useState } from 'react';
import { 
  X, 
  Check, 
  Sparkles, 
  Layout, 
  Layers, 
  Palette, 
  Sliders,
  Eye
} from 'lucide-react';
import { TemplateId, ResumeData } from '../types';

interface TemplatePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ResumeData;
  onSelectTemplate: (template: TemplateId) => void;
  onUpdateDesign?: (key: keyof ResumeData['design'], value: any) => void;
}

interface TemplateMeta {
  id: TemplateId;
  name: string;
  badge: string;
  recommendedFor: string;
  description: string;
  features: string[];
}

const TEMPLATE_DETAILS: TemplateMeta[] = [
  {
    id: 'modern',
    name: 'Modern',
    badge: 'Signature',
    recommendedFor: 'Software Engineers, Tech Leads, Product & Startup roles',
    description: 'Clean two-column layout with bold header accent bar, avatar profile, and high-readability hierarchy.',
    features: ['Vibrant color accent line', 'Balanced 2-column balance', 'Compact ATS spacing'],
  },
  {
    id: 'compact',
    name: 'Compact',
    badge: '1-Page Hero',
    recommendedFor: 'Experienced candidates fitting 10+ years onto a crisp single page',
    description: 'Maximized information density with slim vertical padding and concise item spacing.',
    features: ['High content density', 'Slim margin geometry', 'Perfect for 1-page limits'],
  },
  {
    id: 'executive',
    name: 'Executive',
    badge: 'Leadership',
    recommendedFor: 'Directors, VP, Legal, Finance & Consulting executives',
    description: 'Sophisticated Playfair serif typography paired with double-line divider rules and formal dignity.',
    features: ['Refined serif typography', 'Formal double-rule dividers', 'Centered prestige styling'],
  },
  {
    id: 'creative',
    name: 'Creative',
    badge: 'Design & Growth',
    recommendedFor: 'Designers, Marketers, Content Strategists & Creators',
    description: 'Dynamic colored accent sidebar with visual meters for skills, daily life breakdown, and achievements.',
    features: ['Rich tinted sidebar', 'Visual skill strength meters', 'High creative personality'],
  },
  {
    id: 'technical',
    name: 'Technical',
    badge: 'Developer',
    recommendedFor: 'Full-stack developers, DevOps, Cloud Architects, and Data Scientists',
    description: 'Engineered for technical precision with monospace tags, GitHub pill badges, and project highlights.',
    features: ['Monospace tech stack pills', 'Direct repository links', 'Quantified system metrics'],
  },
  {
    id: 'minimalist',
    name: 'Minimalist',
    badge: 'Swiss Clean',
    recommendedFor: 'Architects, Minimalists, Academics, and Researchers',
    description: 'Understated Swiss design principles with generous whitespace, subtle hairlines, and pristine typography.',
    features: ['Pure high-contrast whitespace', 'Understated hairline dividers', 'Distraction-free clarity'],
  },
];

export const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({
  isOpen,
  onClose,
  data,
  onSelectTemplate,
}) => {
  const [selected, setSelected] = useState<TemplateId>(data.design.template);
  const primaryColor = data.design.primaryColor || '#2563eb';

  if (!isOpen) return null;

  const handleApply = (id: TemplateId) => {
    setSelected(id);
    onSelectTemplate(id);
    onClose();
  };

  // Render miniature visual layout diagram representation of each template
  const renderMiniLayoutPreview = (tmplId: TemplateId) => {
    const isModern = tmplId === 'modern';
    const isCompact = tmplId === 'compact';
    const isExecutive = tmplId === 'executive';
    const isCreative = tmplId === 'creative';
    const isTechnical = tmplId === 'technical';
    const isMinimalist = tmplId === 'minimalist';

    return (
      <div className="w-full h-44 bg-white rounded-lg border border-stone-200 p-3 flex flex-col justify-between overflow-hidden relative shadow-xs select-none">
        {/* Top Header Mockup */}
        <div>
          {isModern && (
            <div
              className="h-1.5 w-12 rounded-full mb-1.5"
              style={{ backgroundColor: primaryColor }}
            />
          )}

          <div className="flex items-center justify-between gap-2">
            <div className="space-y-1 flex-1">
              <div
                className={`h-2.5 rounded-sm ${
                  isExecutive ? 'w-24 bg-stone-900 font-serif' : 'w-20 bg-stone-800'
                }`}
              />
              <div
                className="h-1.5 w-14 rounded-xs"
                style={{ backgroundColor: primaryColor }}
              />
              <div className="flex gap-1 pt-0.5">
                <div className="h-1 w-6 bg-stone-200 rounded-xs" />
                <div className="h-1 w-8 bg-stone-200 rounded-xs" />
                <div className="h-1 w-5 bg-stone-200 rounded-xs" />
              </div>
            </div>

            {/* Avatar badge */}
            <div
              className={`w-7 h-7 shrink-0 border flex items-center justify-center text-[8px] font-bold text-white shadow-2xs ${
                isExecutive ? 'rounded-none' : 'rounded-full'
              }`}
              style={{ backgroundColor: primaryColor, borderColor: primaryColor }}
            >
              {data.personal.name ? data.personal.name.charAt(0) : 'A'}
            </div>
          </div>

          {isExecutive && (
            <div className="mt-1.5 pt-1 border-t border-double border-stone-400" />
          )}
          {isMinimalist && (
            <div className="mt-1.5 border-t border-stone-200" />
          )}
        </div>

        {/* Content Layout Mockup */}
        {isCompact || isMinimalist ? (
          // Single column layout representation
          <div className="space-y-2 mt-2 flex-1">
            <div className="space-y-1">
              <div className="h-1.5 w-10 bg-stone-700 rounded-xs" />
              <div className="h-1 w-full bg-stone-200 rounded-xs" />
              <div className="h-1 w-5/6 bg-stone-200 rounded-xs" />
            </div>
            <div className="space-y-1">
              <div className="h-1.5 w-12 bg-stone-700 rounded-xs" />
              <div className="h-1 w-full bg-stone-200 rounded-xs" />
              <div className="h-1 w-4/5 bg-stone-200 rounded-xs" />
            </div>
          </div>
        ) : isCreative ? (
          // Creative with colored left sidebar representation
          <div className="grid grid-cols-12 gap-2 mt-2 flex-1">
            <div
              className="col-span-5 rounded-md p-1.5 space-y-1.5"
              style={{ backgroundColor: `${primaryColor}15` }}
            >
              <div
                className="h-1.5 w-8 rounded-xs"
                style={{ backgroundColor: primaryColor }}
              />
              <div className="h-1 w-full bg-stone-300 rounded-xs" />
              <div className="h-1 w-3/4 bg-stone-300 rounded-xs" />
              <div
                className="h-1 rounded-full"
                style={{ backgroundColor: primaryColor, width: '70%' }}
              />
            </div>
            <div className="col-span-7 space-y-1.5 pl-1">
              <div className="h-1.5 w-12 bg-stone-700 rounded-xs" />
              <div className="h-1 w-full bg-stone-200 rounded-xs" />
              <div className="h-1 w-5/6 bg-stone-200 rounded-xs" />
            </div>
          </div>
        ) : (
          // Standard Two-column layout representation (Modern, Technical, Executive)
          <div className="grid grid-cols-12 gap-2 mt-2 flex-1">
            <div className="col-span-7 space-y-1.5">
              <div className="h-1.5 w-14 bg-stone-700 rounded-xs" />
              <div className="h-1 w-full bg-stone-200 rounded-xs" />
              <div className="h-1 w-4/5 bg-stone-200 rounded-xs" />
              {isTechnical && (
                <div className="flex gap-1 pt-0.5">
                  <span className="h-2 w-4 bg-stone-200 rounded-xs" />
                  <span className="h-2 w-5 bg-stone-200 rounded-xs" />
                  <span className="h-2 w-4 bg-stone-200 rounded-xs" />
                </div>
              )}
            </div>
            <div className="col-span-5 space-y-1.5 border-l border-stone-100 pl-1.5">
              <div
                className="h-1.5 w-8 rounded-xs"
                style={{ backgroundColor: primaryColor }}
              />
              <div className="h-1 w-full bg-stone-200 rounded-xs" />
              <div className="h-1 w-3/4 bg-stone-200 rounded-xs" />
            </div>
          </div>
        )}

        {/* Footer subtle bar */}
        <div className="pt-1 border-t border-stone-100 flex items-center justify-between text-[9px] text-stone-400">
          <span>{data.personal.title || 'Professional Title'}</span>
          <span className="font-mono text-[8px] uppercase tracking-wider text-stone-300">A4 • ATS PASS</span>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-stone-900/60 backdrop-blur-xs">
      <div className="bg-stone-50 rounded-2xl shadow-2xl max-w-4xl w-full flex flex-col max-h-[90vh] border border-stone-200 overflow-hidden">
        {/* Modal Header */}
        <div className="bg-white px-6 py-4 border-b border-stone-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Layout className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                Resume Template Previews
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                  6 Professional Designs
                </span>
              </h3>
              <p className="text-xs text-stone-500">
                Choose a proven ATS-optimized format tailored to your industry and career level.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Template Cards Grid */}
        <div className="p-6 overflow-y-auto flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {TEMPLATE_DETAILS.map((tmpl) => {
            const isCurrentActive = data.design.template === tmpl.id;
            const isTempSelected = selected === tmpl.id;

            return (
              <div
                key={tmpl.id}
                onClick={() => setSelected(tmpl.id)}
                className={`bg-white rounded-2xl border p-4 flex flex-col justify-between transition-all cursor-pointer relative ${
                  isTempSelected
                    ? 'border-blue-600 ring-2 ring-blue-500/20 shadow-md'
                    : 'border-stone-200 hover:border-stone-300 hover:shadow-xs'
                }`}
              >
                {/* Active or Selected Badge */}
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-bold text-sm text-stone-900">{tmpl.name}</h4>
                    <span className="text-[11px] font-semibold text-blue-600">{tmpl.badge}</span>
                  </div>
                  {isCurrentActive ? (
                    <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <Check className="w-3 h-3" /> Active
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium text-stone-400">
                      Click to apply
                    </span>
                  )}
                </div>

                {/* Graphical Layout Preview */}
                <div className="mb-3">
                  {renderMiniLayoutPreview(tmpl.id)}
                </div>

                {/* Descriptions & Features */}
                <div className="space-y-2 flex-1">
                  <p className="text-xs text-stone-600 leading-snug">
                    {tmpl.description}
                  </p>

                  <div className="p-2 bg-stone-50 rounded-xl text-[11px] text-stone-500">
                    <span className="font-semibold text-stone-700">Best for: </span>
                    {tmpl.recommendedFor}
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {tmpl.features.map((feat, i) => (
                      <span
                        key={i}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-stone-100 text-stone-600"
                      >
                        ✓ {feat}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Select / Apply button */}
                <div className="mt-4 pt-3 border-t border-stone-100">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleApply(tmpl.id);
                    }}
                    className={`w-full py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      isCurrentActive
                        ? 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                        : 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
                    }`}
                  >
                    {isCurrentActive ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Currently Applied</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Apply {tmpl.name} Template</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div className="bg-white px-6 py-3 border-t border-stone-200 flex items-center justify-between shrink-0 text-xs text-stone-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>All templates strictly respect ATS machine-readability standards.</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold rounded-xl cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
