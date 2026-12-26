import React from 'react';
import { Home, Layers } from 'lucide-react';
import { Lang, ThemeId, TvApp } from '../../types';
import { TvAppTile } from './TvAppTile';

interface ActiveAppOverlayProps {
  app: TvApp | null;
  lang: Lang;
  theme: ThemeId;
  openAppsCount: number;
  onOpenSwitcher: () => void;
  onGoHome: () => void;
}

/**
 * Calm Apple-style running app viewport letting users experience switching
 * directly between open apps (e.g. YouTube -> Wave TV -> Downloader)
 * without ever going back to the Home screen.
 */
export const ActiveAppOverlay: React.FC<ActiveAppOverlayProps> = ({
  app,
  lang,
  theme,
  openAppsCount,
  onOpenSwitcher,
  onGoHome,
}) => {
  if (!app) return null;
  const isAr = lang === 'ar';

  return (
    <div
      className="tv-screen-enter absolute inset-0 z-20 flex flex-col items-center justify-center overflow-hidden px-6 text-center"
      style={{
        background: `radial-gradient(90% 80% at 50% 42%, ${app.colorHex}55 0%, #0C0E13 62%, #050608 100%)`,
      }}
    >
      <div className="flex flex-col items-center gap-4 max-w-sm">
        <div className="w-[180px] sm:w-[220px] shadow-[0_30px_70px_rgba(0,0,0,0.75)] rounded-[15px]">
          <TvAppTile app={app} theme={theme} focused />
        </div>

        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-medium text-emerald-300/90">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>{isAr ? 'يعمل الآن' : 'Running'}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
            {app.name}
          </h2>
          <p className="text-[11px] sm:text-xs text-white/60">
            {isAr
              ? 'اضغط مطوّلاً على زر المنزل لمدة ثانية (أو Tab) للانتقال فوراً لتطبيق آخر'
              : 'Hold Home for 1 second (or press Tab) to jump straight to another app'}
          </p>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSwitcher}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-neutral-950 shadow-lg hover:bg-neutral-200 transition-colors cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>
              {isAr
                ? `تبديل التطبيق (${openAppsCount})`
                : `Switch App (${openAppsCount})`}
            </span>
          </button>

          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.12] px-4 py-2 text-xs font-medium text-white/90 hover:bg-white/[0.2] backdrop-blur-md transition-colors cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>{isAr ? 'الرئيسية' : 'Home'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
