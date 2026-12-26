import React, { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Lang, TvApp } from '../types';

interface AddAppModalProps {
  open: boolean;
  lang: Lang;
  onAdd: (app: TvApp) => void;
  onClose: () => void;
}

const FINISH_COLORS = [
  { hex: '#2563EB', label: { ar: 'أزرق محيطي', en: 'Ocean Blue' } },
  { hex: '#0D9488', label: { ar: 'زمردي', en: 'Teal' } },
  { hex: '#7C3AED', label: { ar: 'بنفسجي', en: 'Violet' } },
  { hex: '#DC2626', label: { ar: 'أحمر سينمائي', en: 'Crimson' } },
  { hex: '#EA580C', label: { ar: 'نحاسي دافئ', en: 'Copper' } },
  { hex: '#D97706', label: { ar: 'عنبر ذهبي', en: 'Amber' } },
  { hex: '#15803D', label: { ar: 'أخضر هادئ', en: 'Forest' } },
  { hex: '#475569', label: { ar: 'تيتانيوم', en: 'Titanium' } },
];

const CATEGORIES = [
  { ar: 'بث وقنوات', en: 'Live TV' },
  { ar: 'أفلام ومسلسلات', en: 'Movies & Series' },
  { ar: 'رياضة ومباشر', en: 'Sports' },
  { ar: 'أدوات وتنزيل', en: 'Utilities' },
  { ar: 'موسيقى وصوتيات', en: 'Music' },
  { ar: 'ألعاب', en: 'Games' },
];

export const AddAppModal: React.FC<AddAppModalProps> = ({ open, lang, onAdd, onClose }) => {
  const isAr = lang === 'ar';
  const [name, setName] = useState('');
  const [categoryIdx, setCategoryIdx] = useState(0);
  const [colorHex, setColorHex] = useState(FINISH_COLORS[0].hex);

  useEffect(() => {
    if (open) {
      setName('');
      setCategoryIdx(0);
      setColorHex(FINISH_COLORS[Math.floor(Math.random() * FINISH_COLORS.length)].hex);
    }
  }, [open]);

  if (!open) return null;

  const trimmed = name.trim();
  const previewMonogram = trimmed
    ? trimmed
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
    : 'TV';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    const cat = CATEGORIES[categoryIdx] || CATEGORIES[0];
    const newApp: TvApp = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      category: cat,
      iconKey: 'custom',
      colorHex,
      monogram: previewMonogram,
      installedNote: { ar: 'تطبيق مضاف يدوياً', en: 'Added custom app' },
    };
    onAdd(newApp);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 backdrop-blur-xl p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isAr ? 'إضافة تطبيق جديد' : 'Add new app'}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] rounded-[28px] bg-[#141519]/95 p-6 ring-1 ring-white/[0.14] shadow-[0_32px_90px_rgba(0,0,0,0.75)]"
      >
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div>
            <h2 className="text-base font-semibold text-white">
              {isAr ? 'إضافة تطبيق للشاشة' : 'Add App to Home'}
            </h2>
            <p className="text-[11px] text-white/50 mt-0.5">
              {isAr
                ? 'أضف عدداً غير محدود من التطبيقات على اللوح الزجاجي.'
                : 'Add unlimited apps to your frosted glass grid.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-white/70 hover:bg-white/[0.16] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Live 16:9 Tile Preview */}
          <div className="flex items-center gap-4">
            <div
              className="relative flex aspect-[16/9] w-[144px] shrink-0 items-center justify-center overflow-hidden rounded-[14px] ring-1 ring-white/25 shadow-lg"
              style={{
                background: `radial-gradient(115% 95% at 22% 14%, ${colorHex} 0%, #14161C 72%, #090A0D 100%)`,
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[48%] bg-gradient-to-b from-white/[0.18] via-white/[0.04] to-transparent"
              />
              <span className="relative font-display text-2xl font-bold tracking-[-0.03em] text-white drop-shadow-md">
                {previewMonogram}
              </span>
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="truncate text-sm font-semibold text-white">
                {trimmed || (isAr ? 'اسم التطبيق' : 'App Name')}
              </div>
              <div className="text-[11px] text-white/50">
                {CATEGORIES[categoryIdx][lang]}
              </div>
            </div>
          </div>

          {/* App Name */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-medium text-white/70">
              {isAr ? 'اسم التطبيق' : 'App name'}
            </label>
            <input
              type="text"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isAr ? 'مثال: SmartTube أو BeIN Sports' : 'e.g. SmartTube or BeIN Sports'}
              className="w-full rounded-2xl bg-white/[0.07] px-4 py-2.5 text-sm text-white placeholder:text-white/35 ring-1 ring-white/[0.1] focus:outline-none focus:ring-white/45 transition-all"
            />
          </div>

          {/* Category Selector */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-medium text-white/70">
              {isAr ? 'التصنيف' : 'Category'}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat, idx) => (
                <button
                  key={cat.en}
                  type="button"
                  onClick={() => setCategoryIdx(idx)}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                    categoryIdx === idx
                      ? 'bg-white text-black font-semibold'
                      : 'bg-white/[0.07] text-white/70 hover:bg-white/[0.14] hover:text-white'
                  }`}
                >
                  {cat[lang]}
                </button>
              ))}
            </div>
          </div>

          {/* Finish Color */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-medium text-white/70">
              {isAr ? 'لون الأيقونة' : 'Tile finish'}
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              {FINISH_COLORS.map((c) => {
                const selected = c.hex === colorHex;
                return (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setColorHex(c.hex)}
                    title={c.label[lang]}
                    aria-label={c.label[lang]}
                    style={{ backgroundColor: c.hex }}
                    className={`h-7 w-7 rounded-full transition-transform cursor-pointer ${
                      selected
                        ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#141519]'
                        : 'opacity-80 hover:opacity-100 hover:scale-105'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-white/[0.08] px-4 py-2 text-xs font-medium text-white/80 hover:bg-white/[0.15] hover:text-white transition-colors cursor-pointer"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={!trimmed}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black hover:bg-white/90 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'إضافة التطبيق' : 'Add App'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
