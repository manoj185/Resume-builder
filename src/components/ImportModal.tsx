import React, { useState, useRef } from 'react';
import { 
  FileUp, 
  Sparkles, 
  X, 
  FileText, 
  Check, 
  AlertCircle, 
  Loader2, 
  Upload,
  FileCode,
  FileType,
  Globe,
  Share2
} from 'lucide-react';
import mammoth from 'mammoth';
import { ResumeData } from '../types';
import { SAMPLE_RESUMES } from '../data/sampleResumes';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadResume: (data: ResumeData) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  onClose,
  onLoadResume,
}) => {
  const [activeTab, setActiveTab] = useState<'uploadFile' | 'linkedin' | 'aiParse' | 'samples'>('uploadFile');
  const [rawText, setRawText] = useState('');
  const [linkedInUrl, setLinkedInUrl] = useState('');
  const [linkedInFallback, setLinkedInFallback] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const applyParsedData = (parsed: any) => {
    const base = SAMPLE_RESUMES.softwareEngineer;
    const newResume: ResumeData = {
      ...base,
      id: `imported-${Date.now()}`,
      name: `${parsed.personal?.name || 'Imported Candidate'} - Resume`,
      updatedAt: new Date().toISOString(),
      personal: {
        ...base.personal,
        ...parsed.personal,
      },
      summary: parsed.summary || base.summary,
      experiences: Array.isArray(parsed.experiences) && parsed.experiences.length > 0 
        ? parsed.experiences.map((exp: any, i: number) => ({
            ...exp,
            id: exp.id || `exp-imp-${i}`,
            bullets: Array.isArray(exp.bullets) ? exp.bullets : ['Key responsibility and achievements.'],
          }))
        : base.experiences,
      educations: Array.isArray(parsed.educations) && parsed.educations.length > 0 
        ? parsed.educations.map((edu: any, i: number) => ({
            ...edu,
            id: edu.id || `edu-imp-${i}`,
          }))
        : base.educations,
      skills: Array.isArray(parsed.skills) && parsed.skills.length > 0 
        ? parsed.skills.map((s: any, i: number) => ({
            ...s,
            id: s.id || `sk-imp-${i}`,
            level: s.level || 4,
          }))
        : base.skills,
      projects: Array.isArray(parsed.projects) && parsed.projects.length > 0 
        ? parsed.projects.map((p: any, i: number) => ({
            ...p,
            id: p.id || `proj-imp-${i}`,
          }))
        : base.projects,
      strengths: Array.isArray(parsed.strengths) && parsed.strengths.length > 0 
        ? parsed.strengths.map((st: any, i: number) => ({
            ...st,
            id: st.id || `str-imp-${i}`,
          }))
        : base.strengths,
      languages: Array.isArray(parsed.languages) && parsed.languages.length > 0 
        ? parsed.languages.map((l: any, i: number) => ({
            ...l,
            id: l.id || `lang-imp-${i}`,
            level: l.level || 4,
          }))
        : base.languages,
      certifications: Array.isArray(parsed.certifications) && parsed.certifications.length > 0 
        ? parsed.certifications.map((c: any, i: number) => ({
            ...c,
            id: c.id || `cert-imp-${i}`,
          }))
        : base.certifications,
    };

    onLoadResume(newResume);
    onClose();
  };

  // Process uploaded files: PDF, Word (.docx), JSON, or TXT
  const handleProcessFile = async (file: File) => {
    setError(null);
    setLoading(true);

    const ext = file.name.split('.').pop()?.toLowerCase();

    try {
      // 1. JSON file
      if (ext === 'json') {
        setLoadingMessage('Loading JSON resume data...');
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (parsed.personal && parsed.design) {
          onLoadResume(parsed);
          onClose();
          return;
        } else {
          throw new Error('JSON is not in a valid resume format.');
        }
      }

      // 2. Word document (.docx or .doc)
      if (ext === 'docx' || ext === 'doc') {
        setLoadingMessage('Extracting text from Word document...');
        const arrayBuffer = await file.arrayBuffer();
        const mammothResult = await mammoth.extractRawText({ arrayBuffer });
        const extractedText = mammothResult.value;

        if (!extractedText || extractedText.trim().length < 20) {
          throw new Error('The Word document seems empty or could not be read.');
        }

        setLoadingMessage('AI parsing candidate details from Word document...');
        const res = await fetch('/api/ai/parse-resume-text', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: extractedText }),
        });

        if (!res.ok) throw new Error('AI could not parse the extracted Word text.');
        const parsed = await res.json();
        applyParsedData(parsed);
        return;
      }

      // 3. PDF file (.pdf)
      if (ext === 'pdf' || file.type === 'application/pdf') {
        setLoadingMessage('Extracting and analyzing resume from PDF document...');
        const reader = new FileReader();

        reader.onerror = () => {
          setError('Could not read the PDF file from your device. Please try again.');
          setLoading(false);
        };

        reader.onload = async () => {
          try {
            const dataUrl = reader.result as string;
            const base64Data = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;

            setLoadingMessage('Parsing candidate details, experience & skills...');
            const res = await fetch('/api/ai/parse-resume-file', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                base64Data,
                mimeType: 'application/pdf',
                fileName: file.name,
              }),
            });

            if (!res.ok) {
              const errBody = await res.json().catch(() => ({}));
              throw new Error(errBody.error || `Server returned error (${res.status})`);
            }

            const parsed = await res.json();
            if (!parsed || (!parsed.personal && !parsed.experiences && !parsed.skills)) {
              throw new Error('Could not parse resume data from this PDF.');
            }

            applyParsedData(parsed);
          } catch (err: any) {
            console.error('PDF Parse Error:', err);
            setError(err.message || 'Error analyzing PDF document. You can also paste your resume text in the "Paste Resume Text" tab.');
            setLoading(false);
          }
        };

        reader.readAsDataURL(file);
        return;
      }

      // 4. Plain text (.txt)
      if (ext === 'txt') {
        setLoadingMessage('Analyzing text file with AI...');
        const text = await file.text();
        const res = await fetch('/api/ai/parse-resume-text', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        });
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          throw new Error(errBody.error || 'Could not parse resume text.');
        }
        const parsed = await res.json();
        applyParsedData(parsed);
        return;
      }

      throw new Error('Unsupported file type. Please upload a PDF, Word (.docx), JSON, or TXT file.');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to process file.');
      setLoading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleAIParse = async () => {
    if (!rawText || rawText.trim().length < 30) {
      setError('Please paste at least a few sentences of your resume or profile details.');
      return;
    }

    setLoading(true);
    setLoadingMessage('AI extracting profile and structured data...');
    setError(null);

    try {
      const res = await fetch('/api/ai/parse-resume-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: rawText }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || 'Failed to parse text with AI');
      }

      const parsed = await res.json();
      applyParsedData(parsed);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Could not parse resume text automatically. Try uploading a PDF/Word file or load a sample resume.');
      setLoading(false);
    }
  };

  const handleLinkedInParse = async (targetUrl?: string) => {
    const urlToFetch = (targetUrl || linkedInUrl).trim();
    if (!urlToFetch) {
      setError('Please enter a valid LinkedIn URL (e.g. https://www.linkedin.com/in/username)');
      return;
    }

    setLoading(true);
    setLoadingMessage('Fetching public profile from LinkedIn & parsing resume sections...');
    setError(null);
    setLinkedInFallback(null);

    try {
      const res = await fetch('/api/ai/parse-linkedin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlToFetch }),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        setError(result.error || 'Could not fetch public profile from LinkedIn.');
        if (result.suggestion) {
          setLinkedInFallback(result.suggestion);
        }
        setLoading(false);
        return;
      }

      if (result.data) {
        applyParsedData(result.data);
      } else {
        setError('No public profile information found.');
        setLoading(false);
      }
    } catch (err: any) {
      console.error('LinkedIn parse error:', err);
      setError(err.message || 'Failed to fetch LinkedIn profile.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-stone-200 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-100 shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <FileUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-900">Import & Edit Existing Resume</h3>
              <p className="text-xs text-stone-500">Upload PDF, Word (.docx), JSON file or paste text</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-600 rounded-lg hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex gap-1 p-1 bg-stone-100 rounded-xl mt-4 shrink-0">
          <button
            onClick={() => setActiveTab('uploadFile')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'uploadFile'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <Upload className="w-3.5 h-3.5 text-blue-600" />
            PDF & Word
          </button>
          <button
            onClick={() => setActiveTab('linkedin')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'linkedin'
                ? 'bg-white text-[#0077B5] shadow-xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <svg className="w-3.5 h-3.5 fill-current text-[#0077B5]" viewBox="0 0 24 24">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.64a1.66 1.66 0 0 0-1.66 1.66 1.66 1.66 0 0 0 1.66 1.66 1.66 1.66 0 0 0 1.66-1.66c0-.92-.74-1.66-1.66-1.66Z" />
            </svg>
            LinkedIn URL
          </button>
          <button
            onClick={() => setActiveTab('aiParse')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'aiParse'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-600" />
            Paste Text
          </button>
          <button
            onClick={() => setActiveTab('samples')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'samples'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <FileType className="w-3.5 h-3.5 text-emerald-600" />
            Samples
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2 shrink-0">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Body content */}
        <div className="mt-4 overflow-y-auto flex-1">
          {/* File Upload Tab (PDF, Word, JSON) */}
          {activeTab === 'uploadFile' && (
            <div className="space-y-4">
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`py-10 px-6 border-2 border-dashed rounded-2xl text-center cursor-pointer transition-all ${
                  dragActive
                    ? 'border-blue-500 bg-blue-50/50'
                    : 'border-stone-200 hover:border-blue-400 bg-stone-50/50 hover:bg-white'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.json,.txt"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleProcessFile(e.target.files[0]);
                    }
                  }}
                  className="hidden"
                />

                {loading ? (
                  <div className="flex flex-col items-center justify-center gap-3">
                    <Loader2 className="w-9 h-9 animate-spin text-blue-600" />
                    <div>
                      <p className="text-xs font-bold text-stone-800">{loadingMessage || 'Processing document...'}</p>
                      <p className="text-[11px] text-stone-400 mt-1">Extracting sections, experience, and skills</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto shadow-xs">
                      <FileUp className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-stone-900">
                        Drag and drop your resume file, or <span className="text-blue-600 underline">browse</span>
                      </p>
                      <p className="text-[11px] text-stone-500 mt-1">
                        Supports <span className="font-semibold text-stone-700">PDF (.pdf)</span>, <span className="font-semibold text-stone-700">Word (.docx, .doc)</span>, <span className="font-semibold text-stone-700">JSON</span>, and <span className="font-semibold text-stone-700">TXT</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-center gap-2 pt-2 text-[10px] text-stone-500">
                      <span className="px-2 py-1 bg-stone-200/60 rounded-md font-mono">.PDF</span>
                      <span className="px-2 py-1 bg-stone-200/60 rounded-md font-mono">.DOCX</span>
                      <span className="px-2 py-1 bg-stone-200/60 rounded-md font-mono">.JSON</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 text-xs text-blue-900 leading-relaxed">
                <span className="font-bold">✨ Instant Parsing:</span> Uploading a PDF or Word document automatically extracts candidate name, contacts, work chronology, and skills, mapping them right into your interactive Enhancv editor for live customization!
              </div>
            </div>
          )}

          {/* LinkedIn Profile Tab */}
          {activeTab === 'linkedin' && (
            <div className="space-y-4">
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
                <div className="flex items-center gap-2 text-[#0077B5]">
                  <svg className="w-5 h-5 fill-current shrink-0" viewBox="0 0 24 24">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.64a1.66 1.66 0 0 0-1.66 1.66 1.66 1.66 0 0 0 1.66 1.66 1.66 1.66 0 0 0 1.66-1.66c0-.92-.74-1.66-1.66-1.66Z" />
                  </svg>
                  <h4 className="text-xs font-bold text-stone-900">
                    Fetch & Auto-Populate from Public LinkedIn URL
                  </h4>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Enter any public LinkedIn profile URL or vanity username. AI parses work history, headline, education degrees, and skills to auto-populate your resume sections.
                </p>

                <div className="space-y-2 pt-1">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={linkedInUrl}
                      onChange={(e) => setLinkedInUrl(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && !loading && handleLinkedInParse()}
                      placeholder="https://www.linkedin.com/in/username"
                      className="flex-1 text-xs p-2.5 rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-[#0077B5] bg-white shadow-2xs font-mono"
                    />
                    <button
                      onClick={() => handleLinkedInParse()}
                      disabled={loading || !linkedInUrl.trim()}
                      className="px-4 py-2 bg-[#0077B5] hover:bg-[#006097] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs disabled:opacity-50 cursor-pointer shrink-0 transition-colors"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Fetching...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>Auto-Populate</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Sample handles */}
                  <div className="flex items-center gap-2 pt-1 text-[11px] text-stone-500">
                    <span className="text-stone-400">Sample public profiles:</span>
                    <button
                      type="button"
                      onClick={() => {
                        setLinkedInUrl('https://www.linkedin.com/in/satyanadella');
                        handleLinkedInParse('https://www.linkedin.com/in/satyanadella');
                      }}
                      className="px-2 py-0.5 rounded-md bg-stone-200/70 hover:bg-stone-300 text-stone-700 font-mono text-[10px] transition-colors cursor-pointer"
                    >
                      satyanadella
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLinkedInUrl('https://www.linkedin.com/in/williamhgates');
                        handleLinkedInParse('https://www.linkedin.com/in/williamhgates');
                      }}
                      className="px-2 py-0.5 rounded-md bg-stone-200/70 hover:bg-stone-300 text-stone-700 font-mono text-[10px] transition-colors cursor-pointer"
                    >
                      williamhgates
                    </button>
                  </div>
                </div>
              </div>

              {linkedInFallback && (
                <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-2">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span>LinkedIn Bot Protection Note</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-amber-800">
                    {linkedInFallback}
                  </p>
                  <div className="pt-1 flex gap-2">
                    <button
                      onClick={() => setActiveTab('uploadFile')}
                      className="px-3 py-1 bg-amber-100 hover:bg-amber-200 rounded-lg text-xs font-semibold text-amber-900 transition-colors cursor-pointer"
                    >
                      Go to PDF Upload
                    </button>
                    <button
                      onClick={() => setActiveTab('aiParse')}
                      className="px-3 py-1 bg-amber-100 hover:bg-amber-200 rounded-lg text-xs font-semibold text-amber-900 transition-colors cursor-pointer"
                    >
                      Go to Paste Text
                    </button>
                  </div>
                </div>
              )}

              <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 text-xs text-blue-900 leading-relaxed">
                <span className="font-bold">⚡ What Gets Auto-Populated:</span> Candidate Full Name, Headline / Title, Location, Profile Summary, Work Experience (job titles, companies, dates, bullet accomplishments), University Educations, and Core Technical & Leadership Skills.
              </div>
            </div>
          )}

          {/* AI Parse Tab */}
          {activeTab === 'aiParse' && (
            <div className="space-y-3">
              <p className="text-xs text-stone-600">
                Paste your current resume, LinkedIn summary, or bio below. Gemini will extract your contact info, work experiences, skills, and education:
              </p>
              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Paste raw text here... Example:
Alex Rivera
Senior Software Engineer
San Francisco, CA
alex@example.com

Experience:
Lead Engineer at Acme Corp (2021-Present)
- Scaled Kubernetes clusters for 2M users
- Improved latency by 40%..."
                rows={8}
                className="w-full text-xs p-3 rounded-xl border border-stone-200 focus:outline-none focus:border-blue-500 font-mono"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={handleAIParse}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{loadingMessage || 'Analyzing & Structuring...'}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Extract into Resume</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Samples Tab */}
          {activeTab === 'samples' && (
            <div className="space-y-2.5">
              <div
                onClick={() => {
                  onLoadResume(SAMPLE_RESUMES.softwareEngineer);
                  onClose();
                }}
                className="p-3 rounded-xl border border-stone-200 hover:border-blue-500 hover:bg-blue-50/30 transition-all cursor-pointer flex items-center justify-between"
              >
                <div>
                  <h5 className="text-xs font-bold text-stone-900">Software Engineer / Tech Lead</h5>
                  <p className="text-[11px] text-stone-500">Modern 2-column layout with metrics, tech stack, and projects</p>
                </div>
                <span className="text-xs font-semibold text-blue-600">Load</span>
              </div>

              <div
                onClick={() => {
                  onLoadResume(SAMPLE_RESUMES.productManager);
                  onClose();
                }}
                className="p-3 rounded-xl border border-stone-200 hover:border-purple-500 hover:bg-purple-50/30 transition-all cursor-pointer flex items-center justify-between"
              >
                <div>
                  <h5 className="text-xs font-bold text-stone-900">Senior Product Manager</h5>
                  <p className="text-[11px] text-stone-500">Executive serif styling with PLG growth, roadmaps, and OKRs</p>
                </div>
                <span className="text-xs font-semibold text-purple-600">Load</span>
              </div>

              <div
                onClick={() => {
                  onLoadResume(SAMPLE_RESUMES.growthMarketer);
                  onClose();
                }}
                className="p-3 rounded-xl border border-stone-200 hover:border-amber-500 hover:bg-amber-50/30 transition-all cursor-pointer flex items-center justify-between"
              >
                <div>
                  <h5 className="text-xs font-bold text-stone-900">Head of Growth Marketing</h5>
                  <p className="text-[11px] text-stone-500">Creative coral template with paid CAC, campaigns, and funnels</p>
                </div>
                <span className="text-xs font-semibold text-amber-600">Load</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
