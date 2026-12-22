import React, { useRef } from 'react';
import { 
  Stamp, 
  Image as ImageIcon, 
  Upload, 
  RotateCw, 
  Sliders, 
  Check, 
  Trash2, 
  Layers, 
  Printer, 
  Sparkles,
  Grid,
  FileText
} from 'lucide-react';
import { WatermarkConfig, WatermarkType, WatermarkImagePlacement, WatermarkLayer } from '../types';
import { TEXT_WATERMARK_PRESETS, BACKGROUND_PATTERNS } from '../data/watermarkPresets';

interface WatermarkDesignControlProps {
  watermark?: WatermarkConfig;
  primaryColor: string;
  onChange: (updated: WatermarkConfig) => void;
}

export const WatermarkDesignControl: React.FC<WatermarkDesignControlProps> = ({
  watermark,
  primaryColor,
  onChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Default state when enabling for the first time
  const currentConfig: WatermarkConfig = watermark || {
    enabled: false,
    type: 'text',
    text: 'CONFIDENTIAL',
    fontSize: 54,
    color: '#dc2626',
    opacity: 0.12,
    angle: -30,
    repeat: false,
    layer: 'behind',
  };

  const handleToggle = (enabled: boolean) => {
    onChange({
      ...currentConfig,
      enabled,
      // If turning on for first time and no text or image, set sensible defaults
      text: currentConfig.text || 'CONFIDENTIAL',
      color: currentConfig.color || primaryColor || '#dc2626',
      opacity: currentConfig.opacity ?? 0.12,
      fontSize: currentConfig.fontSize ?? 54,
      angle: currentConfig.angle ?? -30,
    });
  };

  const updateConfig = (patch: Partial<WatermarkConfig>) => {
    onChange({
      ...currentConfig,
      ...patch,
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Convert to Data URL so it is fully local, works offline, and prints with 0 CORS issues
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        updateConfig({
          type: 'image',
          imageUrl: dataUrl,
          imageOpacity: currentConfig.imageOpacity ?? 0.1,
          imagePlacement: currentConfig.imagePlacement ?? 'center',
          imageScale: currentConfig.imageScale ?? 45,
        });
      }
    };
    reader.readAsDataURL(file);
    // Reset file input value so same file can be re-uploaded if desired
    e.target.value = '';
  };

  return (
    <div className="border border-stone-200 rounded-2xl bg-white p-4 space-y-4 shadow-2xs">
      {/* Header with Switch */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Stamp className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-bold text-stone-900 block">
              Document Watermark / Background
            </span>
            <span className="text-[11px] text-stone-500 block">
              Custom text stamps or watermark images for PDF export
            </span>
          </div>
        </div>

        {/* Toggle switch */}
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={currentConfig.enabled}
            onChange={(e) => handleToggle(e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-9 h-5 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      </div>

      {/* Expanded Controls if Enabled */}
      {currentConfig.enabled && (
        <div className="pt-2 border-t border-stone-100 space-y-4">
          {/* Mode Selector: Text Watermark vs Background Image */}
          <div className="grid grid-cols-2 gap-2 bg-stone-100/80 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => updateConfig({ type: 'text' })}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                currentConfig.type === 'text'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Stamp className="w-3.5 h-3.5" />
              <span>Text Watermark</span>
            </button>

            <button
              type="button"
              onClick={() => updateConfig({ type: 'image' })}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                currentConfig.type === 'image'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Background Image</span>
            </button>
          </div>

          {/* ================= TEXT WATERMARK CONFIG ================= */}
          {currentConfig.type === 'text' && (
            <div className="space-y-3.5">
              {/* Preset Chips */}
              <div>
                <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1.5">
                  Quick Preset Stamps
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {TEXT_WATERMARK_PRESETS.map((preset) => {
                    const isSelected = currentConfig.text?.toUpperCase() === preset.text;
                    return (
                      <button
                        key={preset.text}
                        type="button"
                        onClick={() =>
                          updateConfig({
                            text: preset.text,
                            color: preset.defaultColor,
                          })
                        }
                        className={`text-[10px] font-bold px-2 py-1 rounded-lg border transition-all cursor-pointer flex items-center gap-1 ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-2xs'
                            : 'border-stone-200 hover:border-stone-300 bg-stone-50/50 text-stone-700'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full inline-block"
                          style={{ backgroundColor: preset.defaultColor }}
                        />
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Text Field */}
              <div>
                <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                  Watermark Text
                </label>
                <input
                  type="text"
                  value={currentConfig.text || ''}
                  onChange={(e) => updateConfig({ text: e.target.value })}
                  placeholder="e.g. CONFIDENTIAL, DRAFT, SAMPLE"
                  className="w-full text-xs font-bold uppercase tracking-wider px-3 py-2 rounded-xl border border-stone-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>

              {/* Layout Mode: Centered vs Repeating Grid */}
              <div>
                <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1.5">
                  Stamp Distribution
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => updateConfig({ repeat: false })}
                    className={`p-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      !currentConfig.repeat
                        ? 'border-blue-600 bg-blue-50/50 text-blue-800'
                        : 'border-stone-200 hover:border-stone-300 text-stone-600'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Single Center Stamp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => updateConfig({ repeat: true })}
                    className={`p-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      currentConfig.repeat
                        ? 'border-blue-600 bg-blue-50/50 text-blue-800'
                        : 'border-stone-200 hover:border-stone-300 text-stone-600'
                    }`}
                  >
                    <Grid className="w-3.5 h-3.5" />
                    <span>Repeating Grid Pattern</span>
                  </button>
                </div>
              </div>

              {/* Angle & Size Controls */}
              <div className="grid grid-cols-2 gap-3">
                {/* Angle */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                      Rotation
                    </label>
                    <span className="text-[11px] font-mono text-stone-500">
                      {currentConfig.angle ?? -30}°
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {[-45, -30, 0, 45].map((ang) => (
                      <button
                        key={ang}
                        type="button"
                        onClick={() => updateConfig({ angle: ang })}
                        className={`flex-1 py-1 text-[10px] font-mono rounded-lg border transition-all cursor-pointer ${
                          currentConfig.angle === ang
                            ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold'
                            : 'border-stone-200 text-stone-600 hover:border-stone-300'
                        }`}
                      >
                        {ang}°
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Size */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                      Text Size
                    </label>
                    <span className="text-[11px] font-mono text-stone-500">
                      {currentConfig.fontSize ?? 54}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min="24"
                    max="96"
                    step="2"
                    value={currentConfig.fontSize ?? 54}
                    onChange={(e) => updateConfig({ fontSize: Number(e.target.value) })}
                    className="w-full accent-blue-600 cursor-pointer h-1.5 bg-stone-200 rounded-lg"
                  />
                </div>
              </div>

              {/* Opacity & Color */}
              <div className="grid grid-cols-2 gap-3 items-center">
                {/* Opacity */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                      Opacity
                    </label>
                    <span className="text-[11px] font-mono font-bold text-stone-700">
                      {Math.round((currentConfig.opacity ?? 0.12) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.03"
                    max="0.35"
                    step="0.01"
                    value={currentConfig.opacity ?? 0.12}
                    onChange={(e) => updateConfig({ opacity: parseFloat(e.target.value) })}
                    className="w-full accent-blue-600 cursor-pointer h-1.5 bg-stone-200 rounded-lg"
                  />
                </div>

                {/* Color */}
                <div>
                  <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                    Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={currentConfig.color || '#dc2626'}
                      onChange={(e) => updateConfig({ color: e.target.value })}
                      className="w-7 h-7 rounded-lg cursor-pointer border border-stone-200 shrink-0"
                    />
                    <div className="flex gap-1">
                      {['#dc2626', '#2563eb', '#475569', '#059669', primaryColor].map(
                        (hex, i) => (
                          <button
                            key={`${hex}-${i}`}
                            type="button"
                            onClick={() => updateConfig({ color: hex })}
                            className="w-5 h-5 rounded-full border border-stone-200 cursor-pointer transition-transform hover:scale-110"
                            style={{ backgroundColor: hex }}
                          />
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= BACKGROUND IMAGE / PATTERN CONFIG ================= */}
          {currentConfig.type === 'image' && (
            <div className="space-y-3.5">
              {/* Preset Pattern Textures */}
              <div>
                <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1.5">
                  Preset Document Patterns
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {BACKGROUND_PATTERNS.map((pat) => {
                    const isSelected = currentConfig.imageUrl === pat.dataUrl;
                    return (
                      <button
                        key={pat.id}
                        type="button"
                        onClick={() =>
                          updateConfig({
                            imageUrl: pat.dataUrl,
                            imagePlacement: pat.recommendedPlacement,
                            imageScale: pat.recommendedScale,
                            imageOpacity: currentConfig.imageOpacity ?? 0.08,
                          })
                        }
                        className={`p-2 rounded-xl border text-left cursor-pointer transition-all ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-500'
                            : 'border-stone-200 hover:border-stone-300 bg-stone-50/40'
                        }`}
                      >
                        <div className="text-[11px] font-bold text-stone-900 leading-tight">
                          {pat.name}
                        </div>
                        <div className="text-[9px] text-stone-500 leading-tight truncate">
                          {pat.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Upload Custom Image or Logo */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                    Custom Image or Logo
                  </label>
                  {currentConfig.imageUrl && (
                    <button
                      type="button"
                      onClick={() => updateConfig({ imageUrl: '' })}
                      className="text-[10px] text-red-600 hover:text-red-700 flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-stone-200 hover:border-blue-400 rounded-xl p-3 text-center cursor-pointer transition-colors bg-stone-50/50 hover:bg-blue-50/20 flex flex-col items-center justify-center gap-1"
                >
                  <Upload className="w-4 h-4 text-stone-400" />
                  <span className="text-xs font-semibold text-stone-700">
                    Click to upload watermark image or logo
                  </span>
                  <span className="text-[10px] text-stone-400">
                    PNG, SVG, JPG • Embeds directly into PDF export
                  </span>
                </div>

                {/* Or paste image URL */}
                <div className="mt-2">
                  <input
                    type="url"
                    value={currentConfig.imageUrl || ''}
                    onChange={(e) => updateConfig({ imageUrl: e.target.value })}
                    placeholder="Or paste an image URL..."
                    className="w-full text-xs px-3 py-1.5 rounded-lg border border-stone-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              {/* Placement & Scale */}
              {currentConfig.imageUrl && (
                <div className="space-y-3 pt-1 border-t border-stone-100">
                  <div>
                    <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1.5">
                      Placement Style
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { id: 'center', label: 'Center Seal' },
                        { id: 'cover', label: 'Full Cover' },
                        { id: 'tile', label: 'Tiled Pattern' },
                        { id: 'top', label: 'Top Banner' },
                      ].map((pos) => (
                        <button
                          key={pos.id}
                          type="button"
                          onClick={() =>
                            updateConfig({ imagePlacement: pos.id as WatermarkImagePlacement })
                          }
                          className={`py-1 px-1.5 text-[10px] font-semibold rounded-lg border text-center transition-all cursor-pointer ${
                            (currentConfig.imagePlacement || 'center') === pos.id
                              ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold'
                              : 'border-stone-200 text-stone-600 hover:border-stone-300'
                          }`}
                        >
                          {pos.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Image Scale & Opacity */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                          Scale / Size
                        </label>
                        <span className="text-[11px] font-mono text-stone-500">
                          {currentConfig.imageScale ?? 50}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="100"
                        step="5"
                        value={currentConfig.imageScale ?? 50}
                        onChange={(e) =>
                          updateConfig({ imageScale: Number(e.target.value) })
                        }
                        className="w-full accent-blue-600 cursor-pointer h-1.5 bg-stone-200 rounded-lg"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                          Opacity
                        </label>
                        <span className="text-[11px] font-mono font-bold text-stone-700">
                          {Math.round((currentConfig.imageOpacity ?? 0.08) * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0.02"
                        max="0.30"
                        step="0.01"
                        value={currentConfig.imageOpacity ?? 0.08}
                        onChange={(e) =>
                          updateConfig({ imageOpacity: parseFloat(e.target.value) })
                        }
                        className="w-full accent-blue-600 cursor-pointer h-1.5 bg-stone-200 rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= LAYER & PRINT STYLES NOTE ================= */}
          <div className="pt-2 border-t border-stone-100 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                Document Layering
              </label>
              <div className="flex gap-1">
                {[
                  { id: 'behind', label: 'Behind Text (Recommended)' },
                  { id: 'over', label: 'Subtle Overlay' },
                ].map((lyr) => (
                  <button
                    key={lyr.id}
                    type="button"
                    onClick={() => updateConfig({ layer: lyr.id as WatermarkLayer })}
                    className={`py-0.5 px-2 text-[10px] rounded-md border transition-all cursor-pointer ${
                      (currentConfig.layer || 'behind') === lyr.id
                        ? 'border-stone-800 bg-stone-800 text-white font-bold'
                        : 'border-stone-200 text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    {lyr.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Print & PDF Export Guarantee Callout */}
            <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-2.5 flex items-start gap-2">
              <Printer className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
              <p className="text-[11px] text-blue-900 leading-tight">
                <strong>Print & PDF Ready:</strong> Watermarks automatically respect print color adjustments, vector sharpness, and multi-page layouts in PDF export.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Export Branding Watermark Toggle */}
      <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-stone-100 text-stone-600">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <div>
            <span className="text-xs font-bold text-stone-800 block">
              Branding Footer Watermark
            </span>
            <span className="text-[10px] text-stone-500 block">
              Subtle 'Created with Resume Builder' at bottom of exported PDF
            </span>
          </div>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={currentConfig.brandingWatermark !== false}
            onChange={(e) => updateConfig({ brandingWatermark: e.target.checked })}
            className="sr-only peer"
          />
          <div className="w-8 h-4 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      </div>
    </div>
  );
};
