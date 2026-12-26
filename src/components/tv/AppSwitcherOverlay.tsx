import React, { useEffect, useRef } from 'react';
import { Home, Trash2, X } from 'lucide-react';
import { Lang, ThemeId, TvApp } from '../../types';
import { TvAppTile } from './TvAppTile';

interface AppSwitcherOverlayProps {
  open: boolean;
  lang: Lang;
  theme: ThemeId;
  apps: TvApp[];
  activeAppId: string | null;
  focusIndex: number;
  onSetFocus: (idx: number) => void;
  onSelectApp: (app: TvApp) => void;
  onCloseApp: (app: TvApp) => void;
  onCloseAll: () => void;
  onGoHome: () => void;
  onDismiss: () => void;
}

export const AppSwitcherOverlay: React.FC<AppSwitcherOverlayProps> = ({
  open,
  lang,
  theme,
  apps,
  activeAppId,
  focusIndex,
  onSetFocus,
  onSelectApp,
  onCloseApp,
  onCloseAll,
  onGoHome,
  onDismiss,
}) => {
  const isAr = lang === 'ar';
  const focusedRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open && focusedRef.current) {
      focusedRef.current.scrollIntoView({
        inline: 'center',
        block: 'nearest',
        behavior: 'smooth',
      });
    }
  }, [open, focusIndex]);

  if (!open) return null;

  return (
    <div
      className="tv-screen-enter absolute inset-0 z-40 flex flex-col justify-between bg-black/68 backdrop-blur-2xl px-6 sm:px-10 pb-5 pt-11 sm:pt-12"
      onClick={onDismiss}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-0.5">
          <h3 className="text-sm sm:text-base font-semibold tracking-tight text-white">
            {isAr ? 'مبدّل التطبيقات السريع' : 'App Switcher'}
          </h3>
          <p className="text-[10px] sm:text-[11px] text-white/55">
            {isAr
              ? 'انتقل مباشرة بين التطبيقات دون الرجوع للرئيسية · ↑ لإغلاق تطبيق وتوفير الذاكرة'
              : 'Jump between apps without going Home · ↑ to close an app and free RAM'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {apps.length > 0 && (
            <button
              type="button"
              onClick={onCloseAll}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.1] px-3 py-1.5 text-[11px] font-medium text-white/85 hover:bg-rose-500/25 hover:text-rose-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3 h-3" />
              <span>{isAr ? 'إغلاق الكل' : 'Close all'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.12] text-white/80 hover:bg-white/[0.22] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Horizontal Card Deck */}
      <div
        className="flex flex-1 items-center justify-center min-h-0"
        onClick={(e) => e.stopPropagation()}
      >
        {apps.length === 0 ? (
          <div className="flex flex-col items-center gap-3 text-center">
            <p className="text-xs sm:text-sm font-medium text-white/75">
              {isAr
                ? 'لا توجد تطبيقات مفتوحة في الخلفية — الذاكرة صافية'
                : 'No apps running in background — RAM is free'}
            </p>
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>{isAr ? 'الذهاب للشاشة الرئيسية' : 'Go to Home'}</span>
            </button>
          </div>
        ) : (
          <div className="studio-scroll flex w-full items-center gap-4 sm:gap-5 overflow-x-auto px-4 py-6 snap-x snap-mandatory justify-start sm:justify-center">
            {apps.map((app, idx) => {
              const focused = idx === focusIndex;
              const isCurrent = app.id === activeAppId;
              return (
                <div
                  key={app.id}
                  ref={focused ? focusedRef : null}
                  onMouseEnter={() => onSetFocus(idx)}
                  className={`group relative flex w-[178px] sm:w-[218px] shrink-0 snap-center flex-col items-center transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    focused
                      ? 'scale-[1.09] -translate-y-1.5 z-20 opacity-100'
                      : 'scale-[0.94] opacity-75 hover:opacity-95'
                  }`}
                >
                  {/* Close individual background app */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCloseApp(app);
                    }}
                    aria-label={isAr ? `إغلاق ${app.name}` : `Close ${app.name}`}
                    title={isAr ? 'إغلاق التطبيق وتوفير الذاكرة' : 'Close app to free memory'}
                    className={`absolute -top-2.5 end-1 z-30 flex h-6 w-6 items-center justify-center rounded-full bg-[#1C1D22] text-white/80 ring-1 ring-white/25 hover:bg-rose-500 hover:text-white transition-all cursor-pointer shadow-lg ${
                      focused ? 'opacity-100 scale-100' : 'opacity-0 group-hover:opacity-100 scale-90'
                    }`}
                  >
                    <X className="w-3 h-3" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectApp(app)}
                    className="w-full text-start focus:outline-none cursor-pointer"
                  >
                    <div
                      className={`overflow-hidden rounded-[20px] bg-white/[0.08] p-2.5 backdrop-blur-xl transition-all duration-200 ${
                        focused
                          ? 'ring-2 ring-white shadow-[0_28px_60px_rgba(0,0,0,0.8)]'
                          : 'ring-1 ring-white/[0.18] shadow-xl'
                      }`}
                    >
                      <TvAppTile app={app} theme={theme} focused={focused} />
                      <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
                        <span className="truncate text-xs font-semibold text-white">
                          {app.name}
                        </span>
                        {isCurrent && (
                          <span className="shrink-0 rounded-full bg-white/18 px-2 py-0.5 text-[9px] font-medium text-white">
                            {isAr ? 'نشط' : 'Active'}
                          </span>
                        )}
                      </div>
                      <p className="truncate px-1 text-[10px] text-white/50">
                        {app.category[lang]}
                      </p>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Subtle bottom key legend */}
      <div className="flex items-center justify-center gap-3 text-[10px] sm:text-[11px] text-white/55">
        <span>{isAr ? '← / → للتنقل' : '← / → Navigate'}</span>
        <span aria-hidden="true" className="text-white/25">·</span>
        <span>{isAr ? 'Enter للفتح الفوري' : 'Enter to switch'}</span>
        <span aria-hidden="true" className="text-white/25">·</span>
        <span>{isAr ? '↑ لإغلاق التطبيق' : '↑ to close'}</span>
      </div>
    </div>
  );
};
