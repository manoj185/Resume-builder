import React, { useState } from 'react';
import { 
  Building2, 
  User, 
  Calendar, 
  Sparkles, 
  Loader2, 
  Check, 
  FileText, 
  Send, 
  RotateCcw,
  Palette,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Wand2,
  Copy,
  Info
} from 'lucide-react';
import { ResumeData, CoverLetterData } from '../types';
import { DEFAULT_COVER_LETTER } from '../data/sampleResumes';
import { SpellcheckField } from './SpellcheckField';

interface CoverLetterEditorProps {
  data: ResumeData;
  onChange: (updated: ResumeData) => void;
  onSwitchToResume?: () => void;
  onOpenDesignTab?: () => void;
}

export const CoverLetterEditor: React.FC<CoverLetterEditorProps> = ({
  data,
  onChange,
  onSwitchToResume,
  onOpenDesignTab,
}) => {
  const coverLetter: CoverLetterData = data.coverLetter || DEFAULT_COVER_LETTER;

  // Accordion state
  const [activeSection, setActiveSection] = useState<'ai' | 'recipient' | 'content' | 'signoff'>('ai');

  // AI Generator Form State
  const [targetCompany, setTargetCompany] = useState(coverLetter.companyName || 'Stripe');
  const [targetRole, setTargetRole] = useState(data.personal.title || 'Staff Software Engineer');
  const [jobDescription, setJobDescription] = useState('');
  const [tone, setTone] = useState<'impactful' | 'executive' | 'creative' | 'concise'>('impactful');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiStatus, setAiStatus] = useState<string | null>(null);

  // Update a single field in the Cover Letter
  const updateField = (field: keyof CoverLetterData, value: string) => {
    onChange({
      ...data,
      coverLetter: {
        ...coverLetter,
        [field]: value,
      },
    });
  };

  // Set today's date formatted nicely
  const handleSetToday = () => {
    const today = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    updateField('date', today);
  };

  // Preset templates for quick inspiration
  const applyPreset = (presetType: 'tech' | 'executive' | 'startup' | 'concise') => {
    const candidate = data.personal.name || 'Candidate';
    const comp = targetCompany || coverLetter.companyName || 'the organization';
    const role = targetRole || data.personal.title || 'the target role';

    let newBody = '';
    let newSubject = `Application for ${role} - ${candidate}`;

    switch (presetType) {
      case 'tech':
        newBody = `I am writing to express my strong interest in the ${role} position at ${comp}. With hands-on experience designing distributed architectures, accelerating development cycles, and driving scalable code quality, I have built systems serving millions of concurrent users with sub-second response times.\n\nIn my recent positions, I have focused on modernizing legacy platforms into decoupled, high-performance services, reducing cloud infrastructure overhead while mentoring engineering peers. I thrive in engineering cultures that value rigorous testing, clean abstractions, and high team autonomy.\n\n${comp}'s engineering leadership and technical vision deeply align with my career focus. I would welcome the opportunity to discuss how my technical leadership can contribute to your roadmap.\n\nThank you for your time and consideration.`;
        break;

      case 'executive':
        newBody = `Please accept this letter and the attached resume as an expression of my enthusiasm for the ${role} opportunity at ${comp}. Throughout my career, I have specialized in aligning technical strategy with enterprise business milestones, orchestrating high-velocity teams, and driving revenue growth through technological innovation.\n\nMy leadership philosophy centers on cross-functional alignment, ruthless prioritization of customer value, and fostering high psychological safety within engineering organizations. By transforming complex roadmaps into clear, executable deliverables, I have repeatedly turned ambiguous strategic mandates into scalable market successes.\n\nI admire ${comp}’s market footprint and strategic ambitions, and I am eager to leverage my strategic experience to support your upcoming growth milestones.\n\nThank you for your review. I look forward to an opportunity to speak directly.`;
        break;

      case 'startup':
        newBody = `I was thrilled to see the opening for ${role} at ${comp}! As a passionate builder with a product-driven mindset, I specialize in moving rapidly from ambiguous problems to reliable, production-ready solutions that delight users.\n\nHaving worn many hats across product iteration, frontend craftsmanship, and backend infrastructure, I am accustomed to wearing whatever hat the team requires to ship impactful features on tight deadlines. I don't just write code; I obsess over metrics, user feedback, and measurable business impact.\n\nI’ve been following ${comp}’s trajectory closely and would love to bring my energy, velocity, and technical versatility to the squad.\n\nLet’s build something incredible together!`;
        break;

      case 'concise':
        newBody = `I am submitting my application for the ${role} position at ${comp}. With a robust track record in executing technical initiatives, optimizing system throughput, and delivering business value on schedule, I am well-prepared to immediately contribute to your objectives.\n\nMy background combines deep domain proficiency with a pragmatic, metric-driven approach to execution. I have consistently demonstrated an ability to partner with cross-functional stakeholders and translate technical capabilities into user-facing results.\n\nI look forward to discussing how my experience matches ${comp}'s current needs. Thank you for your consideration.`;
        break;
    }

    onChange({
      ...data,
      coverLetter: {
        ...coverLetter,
        companyName: comp,
        subject: newSubject,
        body: newBody,
      },
    });
    setAiStatus(`Loaded ${presetType.toUpperCase()} cover letter structure!`);
    setTimeout(() => setAiStatus(null), 3000);
  };

  // AI Cover Letter Generator
  const handleGenerateLetter = async () => {
    setIsGenerating(true);
    setAiStatus('Synthesizing your experience and generating tailored letter...');

    try {
      const res = await fetch('/api/ai/generate-cover-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateName: data.personal.name,
          candidateTitle: data.personal.title,
          experiences: data.experiences,
          skills: data.skills,
          summary: data.summary,
          recipientName: coverLetter.recipientName,
          companyName: targetCompany,
          jobTitle: targetRole,
          jobDescription,
          tone,
        }),
      });

      const json = await res.json();
      if (json.body) {
        onChange({
          ...data,
          coverLetter: {
            ...coverLetter,
            companyName: targetCompany || coverLetter.companyName,
            subject: json.subject || coverLetter.subject,
            salutation: json.salutation || coverLetter.salutation,
            body: json.body,
            signoff: json.signoff || coverLetter.signoff,
          },
        });
        setAiStatus('Cover letter generated and updated!');
      } else {
        throw new Error('No body returned');
      }
    } catch (e) {
      console.error('AI Cover Letter error:', e);
      // High-quality fallback
      const fallbackBody = `I am writing to express my keen interest in the ${targetRole} position at ${targetCompany}. With a dedicated track record architecting resilient solutions and delivering measurable business impact, I am confident in my ability to contribute substantially to your engineering milestones.\n\nThroughout my career, I have combined deep technical execution with cross-functional leadership, translating organizational requirements into elegant, high-uptime systems. My experience leading complex initiatives has taught me that sustainable velocity stems from clean design, open communication, and rigorous quality standards.\n\n${targetCompany}'s commitment to product excellence and technological leadership strongly aligns with my values. I would welcome the opportunity to discuss how my technical acumen and problem-solving background can assist your team in achieving its vision.\n\nThank you for your time and consideration.`;

      onChange({
        ...data,
        coverLetter: {
          ...coverLetter,
          companyName: targetCompany,
          subject: `Application for ${targetRole} - ${data.personal.name}`,
          body: fallbackBody,
        },
      });
      setAiStatus('Cover letter populated using intelligent template fallback.');
    } finally {
      setIsGenerating(false);
      setTimeout(() => setAiStatus(null), 3500);
    }
  };

  // Helper chips to insert paragraphs into body
  const appendSnippet = (snippet: string) => {
    const current = coverLetter.body ? coverLetter.body.trim() : '';
    const updated = current ? `${current}\n\n${snippet}` : snippet;
    updateField('body', updated);
  };

  // Word count helper
  const wordCount = (coverLetter.body || '').trim().split(/\s+/).filter(Boolean).length;
  const charCount = (coverLetter.body || '').length;

  return (
    <div className="space-y-4">
      {/* Visual Identity & Sync Notification */}
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200/80 rounded-xl p-3 text-xs text-purple-900 shadow-2xs">
        <div className="flex items-center justify-between font-bold mb-1">
          <span className="flex items-center gap-1.5 text-purple-800">
            <FileText className="w-3.5 h-3.5 text-purple-600" />
            Cover Letter Document
          </span>
          <span className="text-[10px] font-semibold bg-white/80 px-2 py-0.5 rounded-full border border-purple-200 text-purple-700">
            Active
          </span>
        </div>
        <p className="text-[11px] text-purple-800/80 leading-snug">
          Shares the same template, typography, and accent colors as your resume for a unified application.
        </p>
      </div>

      {/* ================= SECTION: AI WRITER & PRESETS ================= */}
      <div className="border border-stone-200 rounded-xl overflow-hidden bg-white shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveSection(activeSection === 'ai' ? ('' as any) : 'ai')}
          className="w-full px-4 py-3 bg-stone-50/70 hover:bg-stone-100/70 flex items-center justify-between text-left transition-colors cursor-pointer"
        >
          <span className="font-bold text-xs text-stone-800 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>AI Cover Letter Tailorer</span>
          </span>
          {activeSection === 'ai' ? (
            <ChevronUp className="w-4 h-4 text-stone-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-stone-400" />
          )}
        </button>

        {activeSection === 'ai' && (
          <div className="p-4 space-y-3.5 border-t border-stone-200">
            <p className="text-xs text-stone-600">
              Generate a personalized cover letter using Gemini that highlights your resume experience for this role.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-bold text-stone-700 block mb-1">
                  Target Company
                </label>
                <input
                  type="text"
                  value={targetCompany}
                  onChange={(e) => setTargetCompany(e.target.value)}
                  placeholder="e.g. Stripe, Google, Airbnb"
                  className="w-full text-xs p-2 bg-stone-50 border border-stone-200 rounded-lg focus:bg-white focus:ring-1 focus:ring-blue-500 outline-hidden font-medium"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-stone-700 block mb-1">
                  Target Role / Job Title
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Senior Software Engineer"
                  className="w-full text-xs p-2 bg-stone-50 border border-stone-200 rounded-lg focus:bg-white focus:ring-1 focus:ring-blue-500 outline-hidden font-medium"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-stone-700 block mb-1">
                Job Description or Keywords (Optional)
              </label>
              <textarea
                rows={2}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste job posting snippet or specific requirements to emphasize..."
                className="w-full text-xs p-2 bg-stone-50 border border-stone-200 rounded-lg focus:bg-white focus:ring-1 focus:ring-blue-500 outline-hidden"
              />
            </div>

            {/* Tone Selector */}
            <div>
              <label className="text-[11px] font-bold text-stone-700 block mb-1">
                Writing Tone
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'impactful', label: 'Impactful (Metrics & STAR)' },
                  { id: 'executive', label: 'Executive Leadership' },
                  { id: 'creative', label: 'Startup & Passionate' },
                  { id: 'concise', label: 'Concise & Direct' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTone(t.id as any)}
                    className={`text-[11px] py-1.5 px-2 rounded-lg border font-medium text-left transition-all cursor-pointer ${
                      tone === t.id
                        ? 'border-blue-600 bg-blue-50/60 text-blue-700 font-bold'
                        : 'border-stone-200 bg-stone-50/40 text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-1 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleGenerateLetter}
                disabled={isGenerating}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs shadow-xs hover:shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Writing with Gemini...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate Tailored Cover Letter</span>
                  </>
                )}
              </button>

              {aiStatus && (
                <div className="text-[11px] p-2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-1.5">
                  <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                  <span>{aiStatus}</span>
                </div>
              )}
            </div>

            {/* Quick Structure Presets */}
            <div className="pt-2 border-t border-stone-100">
              <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1.5">
                Quick Template Presets
              </label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => applyPreset('tech')}
                  className="px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-semibold rounded-md transition-colors cursor-pointer"
                >
                  Tech Specialist
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('executive')}
                  className="px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-semibold rounded-md transition-colors cursor-pointer"
                >
                  Executive / Lead
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('startup')}
                  className="px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-semibold rounded-md transition-colors cursor-pointer"
                >
                  Startup Builder
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('concise')}
                  className="px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-semibold rounded-md transition-colors cursor-pointer"
                >
                  Clean & Concise
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================= SECTION: RECIPIENT & COMPANY ================= */}
      <div className="border border-stone-200 rounded-xl overflow-hidden bg-white shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveSection(activeSection === 'recipient' ? ('' as any) : 'recipient')}
          className="w-full px-4 py-3 bg-stone-50/70 hover:bg-stone-100/70 flex items-center justify-between text-left transition-colors cursor-pointer"
        >
          <span className="font-bold text-xs text-stone-800 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-blue-600" />
            <span>Recipient & Company Details</span>
          </span>
          {activeSection === 'recipient' ? (
            <ChevronUp className="w-4 h-4 text-stone-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-stone-400" />
          )}
        </button>

        {activeSection === 'recipient' && (
          <div className="p-4 space-y-3 border-t border-stone-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-bold text-stone-700 block mb-1">
                  Recipient Name
                </label>
                <input
                  type="text"
                  value={coverLetter.recipientName}
                  onChange={(e) => updateField('recipientName', e.target.value)}
                  placeholder="e.g. Hiring Team or Sarah Jenkins"
                  className="w-full text-xs p-2 bg-stone-50 border border-stone-200 rounded-lg focus:bg-white focus:ring-1 focus:ring-blue-500 outline-hidden font-medium"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-stone-700 block mb-1">
                  Recipient Title
                </label>
                <input
                  type="text"
                  value={coverLetter.recipientTitle}
                  onChange={(e) => updateField('recipientTitle', e.target.value)}
                  placeholder="e.g. VP of Engineering"
                  className="w-full text-xs p-2 bg-stone-50 border border-stone-200 rounded-lg focus:bg-white focus:ring-1 focus:ring-blue-500 outline-hidden font-medium"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-stone-700 block mb-1">
                Company Name
              </label>
              <input
                type="text"
                value={coverLetter.companyName}
                onChange={(e) => {
                  updateField('companyName', e.target.value);
                  setTargetCompany(e.target.value);
                }}
                placeholder="e.g. Stripe"
                className="w-full text-xs p-2 bg-stone-50 border border-stone-200 rounded-lg focus:bg-white focus:ring-1 focus:ring-blue-500 outline-hidden font-medium"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-stone-700 block mb-1">
                Company Address / Location
              </label>
              <input
                type="text"
                value={coverLetter.companyAddress}
                onChange={(e) => updateField('companyAddress', e.target.value)}
                placeholder="e.g. 510 Townsend St, San Francisco, CA 94103"
                className="w-full text-xs p-2 bg-stone-50 border border-stone-200 rounded-lg focus:bg-white focus:ring-1 focus:ring-blue-500 outline-hidden"
              />
            </div>
          </div>
        )}
      </div>

      {/* ================= SECTION: LETTER CONTENT & BODY ================= */}
      <div className="border border-stone-200 rounded-xl overflow-hidden bg-white shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveSection(activeSection === 'content' ? ('' as any) : 'content')}
          className="w-full px-4 py-3 bg-stone-50/70 hover:bg-stone-100/70 flex items-center justify-between text-left transition-colors cursor-pointer"
        >
          <span className="font-bold text-xs text-stone-800 flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-600" />
            <span>Letter Header & Body Text</span>
          </span>
          {activeSection === 'content' ? (
            <ChevronUp className="w-4 h-4 text-stone-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-stone-400" />
          )}
        </button>

        {activeSection === 'content' && (
          <div className="p-4 space-y-3.5 border-t border-stone-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-stone-700">
                    Letter Date
                  </label>
                  <button
                    type="button"
                    onClick={handleSetToday}
                    className="text-[10px] text-blue-600 hover:underline font-semibold cursor-pointer"
                  >
                    Set to Today
                  </button>
                </div>
                <input
                  type="text"
                  value={coverLetter.date}
                  onChange={(e) => updateField('date', e.target.value)}
                  placeholder="e.g. September 21, 2026"
                  className="w-full text-xs p-2 bg-stone-50 border border-stone-200 rounded-lg focus:bg-white focus:ring-1 focus:ring-blue-500 outline-hidden"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-stone-700 block mb-1">
                  Salutation
                </label>
                <input
                  type="text"
                  value={coverLetter.salutation}
                  onChange={(e) => updateField('salutation', e.target.value)}
                  placeholder="e.g. Dear Hiring Team,"
                  className="w-full text-xs p-2 bg-stone-50 border border-stone-200 rounded-lg focus:bg-white focus:ring-1 focus:ring-blue-500 outline-hidden font-medium"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-stone-700 block mb-1">
                Subject Line
              </label>
              <input
                type="text"
                value={coverLetter.subject}
                onChange={(e) => updateField('subject', e.target.value)}
                placeholder="e.g. Application for Staff Software Engineer / Systems Architect"
                className="w-full text-xs p-2 bg-stone-50 border border-stone-200 rounded-lg focus:bg-white focus:ring-1 focus:ring-blue-500 outline-hidden font-medium"
              />
            </div>

            {/* Body Textarea */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-bold text-stone-700">
                  Letter Body (Separate paragraphs with an empty line)
                </label>
                <span className="text-[10px] text-stone-400 font-mono">
                  {wordCount} words • {charCount} chars
                </span>
              </div>
              <SpellcheckField
                rows={10}
                isTextarea={true}
                value={coverLetter.body}
                onChange={(val) => updateField('body', val)}
                placeholder="Write your cover letter here..."
              />
            </div>

            {/* Helpful paragraph snippet buttons */}
            <div>
              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1.5">
                Insert Paragraph Building Blocks
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    appendSnippet(
                      `In my previous roles, I have consistently driven measurable improvements across engineering productivity, system reliability, and product innovation. I pride myself on turning ambiguous requirements into high-performing, maintainable solutions.`
                    )
                  }
                  className="px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-medium rounded-md transition-colors cursor-pointer"
                >
                  + Measurable Impact
                </button>
                <button
                  type="button"
                  onClick={() =>
                    appendSnippet(
                      `What excites me most about ${coverLetter.companyName || 'your organization'} is your relentless dedication to solving hard problems and empowering users worldwide. My professional goals closely mirror your mission.`
                    )
                  }
                  className="px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-medium rounded-md transition-colors cursor-pointer"
                >
                  + Company Mission
                </button>
                <button
                  type="button"
                  onClick={() =>
                    appendSnippet(
                      `I welcome the opportunity to discuss how my skill set, enthusiasm, and leadership can support your team’s upcoming goals. Thank you for your time and review.`
                    )
                  }
                  className="px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-medium rounded-md transition-colors cursor-pointer"
                >
                  + Call to Action
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================= SECTION: SIGNOFF & CLOSING ================= */}
      <div className="border border-stone-200 rounded-xl overflow-hidden bg-white shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveSection(activeSection === 'signoff' ? ('' as any) : 'signoff')}
          className="w-full px-4 py-3 bg-stone-50/70 hover:bg-stone-100/70 flex items-center justify-between text-left transition-colors cursor-pointer"
        >
          <span className="font-bold text-xs text-stone-800 flex items-center gap-2">
            <Send className="w-4 h-4 text-purple-600" />
            <span>Closing & Signature</span>
          </span>
          {activeSection === 'signoff' ? (
            <ChevronUp className="w-4 h-4 text-stone-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-stone-400" />
          )}
        </button>

        {activeSection === 'signoff' && (
          <div className="p-4 space-y-3 border-t border-stone-200">
            <div>
              <label className="text-[11px] font-bold text-stone-700 block mb-1">
                Closing Sign-off
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={coverLetter.signoff}
                  onChange={(e) => updateField('signoff', e.target.value)}
                  placeholder="e.g. Sincerely,"
                  className="flex-1 text-xs p-2 bg-stone-50 border border-stone-200 rounded-lg focus:bg-white focus:ring-1 focus:ring-blue-500 outline-hidden font-medium"
                />
              </div>
              <div className="flex gap-1.5 mt-1.5">
                {['Sincerely,', 'Best regards,', 'Warm regards,', 'Respectfully,'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => updateField('signoff', s)}
                    className={`text-[10px] px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                      coverLetter.signoff === s
                        ? 'bg-blue-50 text-blue-700 border-blue-200 font-bold'
                        : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Candidate Signature Details Info */}
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-xs text-stone-600">
              <div className="font-bold text-stone-800 text-[11px] mb-1">
                Candidate Signature
              </div>
              <div className="flex items-center justify-between text-xs">
                <span>{data.personal.name || 'Candidate Name'}</span>
                <span className="text-[10px] text-stone-400">Synced from Personal Info</span>
              </div>
              <div className="text-[11px] text-stone-500">{data.personal.title}</div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Design Switcher Link */}
      {onOpenDesignTab && (
        <div className="text-center pt-2">
          <button
            type="button"
            onClick={onOpenDesignTab}
            className="text-xs text-stone-500 hover:text-stone-800 font-medium inline-flex items-center gap-1 cursor-pointer hover:underline"
          >
            <Palette className="w-3.5 h-3.5 text-purple-600" />
            <span>Change Resume & Cover Letter Styling</span>
          </button>
        </div>
      )}
    </div>
  );
};
