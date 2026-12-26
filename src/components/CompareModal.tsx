import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { ORIGINAL_PHOTOS, THEME_SPECS } from '../data/tvData';
import { Lang, OriginalPhotoRef, ScreenId, ThemeId } from '../types';

interface CompareModalProps {
  open: boolean;
  lang: Lang;
  theme: ThemeId;
  onClose: () => void;
  onJumpToScreen: (screen: ScreenId) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  open,
  lang,
  theme,
  onClose,
  onJumpToScreen,
}) => {
  const [selectedPhotoId, setSelectedPhotoId] = useState<OriginalPhotoRef['id']>('wireless-debug');
  const isAr = lang === 'ar';

  if (!open) return null;

  const photo = ORIGINAL_PHOTOS.find((p) => p.id === selectedPhotoId) || ORIGINAL_PHOTOS[0];
  const spec = THEME_SPECS[theme];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'مقارنة الواجهة الحالية مع التصميم الجديد' : 'Compare original TV vs redesign'}
    >
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#111317] ring-1 ring-white/12 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-6 py-4">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold text-white truncate">
              {isAr ? 'مقارنة شاشات DREAM_TV الحالية مع التحسينات' : 'Original DREAM_TV vs. Modern Redesign'}
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              {isAr
                ? `الصور الأصلية المرفقة من جهازك مقابل التحسينات في تصميم «${spec.name.ar}»`
                : `Your attached photos alongside improvements in "${spec.name.en}"`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white/[0.08] p-2 text-neutral-300 hover:bg-white/[0.15] hover:text-white transition-colors cursor-pointer"
            aria-label={isAr ? 'إغلاق' : 'Close'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Photo selector tabs */}
        <div className="flex items-center gap-2 border-b border-white/[0.07] px-6 py-3 overflow-x-auto">
          {ORIGINAL_PHOTOS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedPhotoId(item.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                item.id === photo.id
                  ? spec.accentBgClass + ' font-semibold'
                  : 'bg-white/[0.06] text-neutral-300 hover:bg-white/[0.12] hover:text-white'
              }`}
            >
              {item.label[lang]}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="studio-scroll overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Actual attached TV photo */}
            <div className="md:col-span-6 space-y-2">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span className="font-medium text-white">
                  {isAr ? 'الواجهة الحالية (من صورك)' : 'Current stock UI (your photo)'}
                </span>
                <span className="font-mono text-[11px]">Android TV 14</span>
              </div>
              <div className="overflow-hidden rounded-xl bg-black ring-1 ring-white/10">
                <img
                  src={photo.src}
                  alt={photo.label[lang]}
                  className="max-h-[420px] w-full object-contain bg-[#090A0C]"
                />
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">{photo.caption[lang]}</p>
            </div>

            {/* Key improvements & action */}
            <div className="md:col-span-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="space-y-1">
                  <span className={`text-xs font-medium ${spec.accentTextClass}`}>
                    {spec.name[lang]}
                  </span>
                  <h4 className="text-xl font-semibold text-white">
                    {isAr ? 'أهم المشاكل التي تم حلها في هذه الشاشة' : 'What we improved on this screen'}
                  </h4>
                </div>

                <ul className="space-y-3 border-y border-white/[0.08] py-4">
                  {photo.issuesFixed.map((fix, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-neutral-200">
                      <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${spec.accentTextClass}`} />
                      <span>{fix[lang]}</span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-1.5 text-xs text-neutral-400 leading-relaxed">
                  <div className="font-medium text-neutral-200">
                    {isAr ? 'التطبيق العملي الأقرب لهذا التصميم:' : 'Closest real Android TV launcher:'}
                  </div>
                  <p>
                    <span className="font-semibold text-white">
                      {spec.recommendedLauncher[lang]}
                    </span>{' '}
                    — {spec.launcherHint[lang]}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onJumpToScreen(photo.targetScreen);
                    onClose();
                  }}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs sm:text-sm font-semibold transition-transform hover:scale-[1.02] cursor-pointer ${spec.accentBgClass}`}
                >
                  <span>
                    {isAr ? 'معاينة الشاشة المحسّنة الآن' : 'Inspect redesigned screen'}
                  </span>
                  <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg bg-white/[0.08] px-4 py-2.5 text-xs sm:text-sm font-medium text-neutral-200 hover:bg-white/[0.15] cursor-pointer"
                >
                  {isAr ? 'إغلاق' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
