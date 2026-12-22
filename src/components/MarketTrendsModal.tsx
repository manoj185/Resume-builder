import React, { useState } from 'react';
import { Search, Globe, ExternalLink, Sparkles, X, Loader2, Building, TrendingUp } from 'lucide-react';

interface MarketTrendsModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultRole: string;
}

export const MarketTrendsModal: React.FC<MarketTrendsModalProps> = ({
  isOpen,
  onClose,
  defaultRole,
}) => {
  const [role, setRole] = useState(defaultRole || 'Senior Software Engineer');
  const [company, setCompany] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<{
    content: string;
    sources: { title: string; url: string }[];
    role: string;
    company: string | null;
  } | null>(null);

  React.useEffect(() => {
    if (isOpen && !data) {
      handleSearch();
    }
  }, [isOpen]);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/live-market-trends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, company: company.trim() || undefined }),
      });
      const result = await res.json();
      setData(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 border border-stone-200 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between pb-4 border-b border-stone-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-base font-bold text-stone-900">Live Hiring & Market Intelligence</h3>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 flex items-center gap-1">
                  <Search className="w-2.5 h-2.5" /> Google Grounded
                </span>
              </div>
              <p className="text-xs text-stone-500">Real-time hiring trends & target company insights</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-600 rounded-lg hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Inputs */}
        <div className="pt-4 pb-3 flex flex-col sm:flex-row gap-2 shrink-0">
          <div className="flex-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
              Target Role
            </label>
            <div className="relative">
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Senior Full-Stack Engineer"
                className="w-full text-xs p-2 pl-7 rounded-xl border border-stone-200 focus:outline-none focus:border-blue-500 font-medium"
              />
              <TrendingUp className="w-3.5 h-3.5 text-stone-400 absolute left-2 top-2.5" />
            </div>
          </div>

          <div className="flex-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
              Target Company (Optional)
            </label>
            <div className="relative">
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Google, Stripe, Meta, Startup..."
                className="w-full text-xs p-2 pl-7 rounded-xl border border-stone-200 focus:outline-none focus:border-blue-500 font-medium"
              />
              <Building className="w-3.5 h-3.5 text-stone-400 absolute left-2 top-2.5" />
            </div>
          </div>

          <div className="self-end pt-1">
            <button
              onClick={handleSearch}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
              Search
            </button>
          </div>
        </div>

        {/* Scrollable Results */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-stone-500">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <p className="text-xs font-semibold text-stone-700">Searching Google for real-time hiring benchmarks...</p>
              <p className="text-[11px] text-stone-400">Querying live job requirements and recruiter keyword trends</p>
            </div>
          ) : data ? (
            <div className="space-y-4">
              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 text-xs text-stone-800 leading-relaxed whitespace-pre-line">
                {data.content}
              </div>

              {/* Grounding Web Sources */}
              {data.sources && data.sources.length > 0 && (
                <div className="pt-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-2 flex items-center gap-1.5">
                    <Globe className="w-3 h-3 text-blue-600" /> Live Grounding Sources from Google Search:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {data.sources.map((src, i) => (
                      <a
                        key={i}
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] font-medium text-blue-600 hover:text-blue-800 bg-blue-50/70 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg border border-blue-200 flex items-center gap-1.5 transition-colors"
                      >
                        <span className="truncate max-w-[200px]">{src.title}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>

        <div className="pt-4 mt-2 border-t border-stone-100 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-stone-900 text-white rounded-xl text-xs font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
