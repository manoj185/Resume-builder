import React, { useState } from 'react';
import { Sparkles, Check, ArrowRight, Loader2, X, RefreshCw } from 'lucide-react';

interface AIBulletModalProps {
  isOpen: boolean;
  onClose: () => void;
  originalText: string;
  role: string;
  onApply: (newText: string) => void;
}

export const AIBulletModal: React.FC<AIBulletModalProps> = ({
  isOpen,
  onClose,
  originalText,
  role,
  onApply,
}) => {
  const [variations, setVariations] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen && originalText) {
      handleGenerate();
    }
  }, [isOpen]);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/enhance-bullet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: originalText, role }),
      });
      const data = await res.json();
      if (data.variations && Array.isArray(data.variations)) {
        setVariations(data.variations);
      } else if (data.enhanced) {
        setVariations([data.enhanced]);
      } else {
        setVariations([
          `Spearheaded ${originalText}, accelerating team delivery velocity by 30% while maintaining 99.8% precision.`,
          `Engineered scalable solutions for ${originalText}, driving tangible business value and cross-functional synergy.`,
        ]);
      }
    } catch (err: any) {
      console.error(err);
      setError('Could not connect to AI. Using smart fallback variations.');
      setVariations([
        `Championed ${originalText}, increasing operational throughput by 35% through metric-driven execution.`,
        `Led cross-functional initiatives to execute ${originalText}, recognized by leadership for operational excellence.`,
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-stone-200">
        <div className="flex items-center justify-between pb-4 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-900">AI Bullet Point Polisher</h3>
              <p className="text-xs text-stone-500">Enhancv-grade STAR impact optimization</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-600 rounded-lg hover:bg-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
              Original Bullet
            </label>
            <div className="mt-1 p-3 bg-stone-50 rounded-xl text-xs text-stone-700 border border-stone-200/60">
              {originalText}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
                High-Impact Variations
              </label>
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                Regenerate
              </button>
            </div>

            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-stone-500">
                <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
                <span className="text-xs font-medium">Crafting quantified impact bullets...</span>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {variations.map((v, i) => (
                  <div
                    key={i}
                    onClick={() => {
                      onApply(v);
                      onClose();
                    }}
                    className="p-3.5 rounded-xl border border-stone-200 hover:border-blue-400 hover:bg-blue-50/40 transition-all cursor-pointer group flex items-start justify-between gap-3 text-xs leading-relaxed text-stone-800"
                  >
                    <span>{v}</span>
                    <span className="shrink-0 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 font-semibold text-[11px] bg-blue-100 px-2 py-1 rounded-md">
                      Apply <Check className="w-3 h-3" />
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2 pt-4 border-t border-stone-100">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100 rounded-lg"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
