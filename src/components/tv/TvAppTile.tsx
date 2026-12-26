import React from 'react';
import { ThemeId, TvApp } from '../../types';

interface TvAppTileProps {
  app: TvApp;
  theme: ThemeId;
  focused: boolean;
}

/**
 * Art-directed 16:9 full-bleed Apple tvOS app artwork tiles.
 * Each tile uses authentic brand proportions, layered depth, and optical padding
 * rather than generic flat icons stamped on bright rectangles.
 */
export const TvAppTile: React.FC<TvAppTileProps> = ({ app, theme, focused }) => {
  const showSpecular = theme !== 'minimal';

  const renderArtwork = () => {
    switch (app.iconKey) {
      case 'youtube':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              background:
                'radial-gradient(120% 100% at 50% 0%, #262629 0%, #111113 65%, #09090B 100%)',
            }}
          >
            <svg viewBox="0 0 120 68" className="h-[58%] w-auto drop-shadow-[0_6px_16px_rgba(220,38,38,0.35)]" aria-hidden="true">
              <rect x="20" y="10" width="80" height="48" rx="14" fill="#FF0033" />
              <path d="M52 24L74 34L52 44V24Z" fill="#FFFFFF" />
            </svg>
          </div>
        );

      case 'downloader':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center overflow-hidden"
            style={{
              background:
                'linear-gradient(155deg, #FF7B29 0%, #E04F0F 58%, #A93008 100%)',
            }}
          >
            <div
              aria-hidden="true"
              className="absolute -bottom-8 -end-8 h-28 w-28 rounded-full bg-white/10 blur-md"
            />
            <svg viewBox="0 0 100 68" className="relative h-[62%] w-auto drop-shadow-[0_4px_12px_rgba(0,0,0,0.28)]" aria-hidden="true">
              <path
                d="M32 13H53C66 13 74 22 74 34C74 46 66 55 53 55H32V13Z"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="6.2"
                strokeLinejoin="round"
              />
              <path
                d="M49 23V43M49 43L40 34M49 43L58 34"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="5.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        );

      case 'wave':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center overflow-hidden"
            style={{
              background:
                'radial-gradient(110% 95% at 25% 15%, #1FC2B0 0%, #0D8078 55%, #074446 100%)',
            }}
          >
            <svg viewBox="0 0 160 90" className="h-full w-full" aria-hidden="true">
              <path
                d="M-8 52C18 20 44 20 68 48C92 76 118 76 168 38"
                fill="none"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <path
                d="M-8 60C22 26 48 26 74 54C100 82 126 82 168 44"
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <circle
                cx="80"
                cy="45"
                r="26"
                fill="rgba(255,255,255,0.12)"
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="2.4"
              />
              <path
                d="M61 47C66 30 74 30 80 45C86 60 94 60 99 43"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="5.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        );

      case 'netflix':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              background:
                'radial-gradient(95% 95% at 50% 45%, #1B1B1D 0%, #0A0A0B 60%, #040405 100%)',
            }}
          >
            <svg viewBox="0 0 100 72" className="h-[62%] w-auto drop-shadow-[0_6px_18px_rgba(229,9,20,0.38)]" aria-hidden="true">
              <defs>
                <linearGradient id="nfFold" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FF1F2D" />
                  <stop offset="100%" stopColor="#A80710" />
                </linearGradient>
              </defs>
              <rect x="31" y="10" width="11" height="52" fill="#B20710" />
              <rect x="58" y="10" width="11" height="52" fill="#B20710" />
              <polygon points="31,10 42,10 69,62 58,62" fill="url(#nfFold)" />
            </svg>
          </div>
        );

      case 'shahid':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center overflow-hidden"
            style={{
              background:
                'radial-gradient(120% 100% at 80% 0%, #00B894 0%, #0B6E7D 48%, #0E2334 100%)',
            }}
          >
            <div className="flex flex-col items-center gap-0.5 select-none">
              <span className="font-display text-[15px] sm:text-[18px] font-bold tracking-[-0.02em] text-white drop-shadow-sm">
                shahid
              </span>
              <span className="h-[2.5px] w-7 rounded-full bg-emerald-300/90" />
            </div>
          </div>
        );

      case 'prime':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              background:
                'radial-gradient(120% 100% at 50% 0%, #1C5FA8 0%, #0E2E5C 58%, #08182E 100%)',
            }}
          >
            <div className="flex flex-col items-center select-none">
              <span className="font-display text-[15px] sm:text-[18px] font-bold tracking-[-0.03em] text-white leading-none">
                prime
              </span>
              <svg viewBox="0 0 80 18" className="w-12 sm:w-14 h-auto -mt-0.5" aria-hidden="true">
                <path
                  d="M12 4C28 14 52 14 68 4"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                <path
                  d="M62 2L69 4L65 11"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        );

      case 'spotify':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              background:
                'radial-gradient(100% 100% at 50% 35%, #19261E 0%, #0D110F 65%, #070807 100%)',
            }}
          >
            <svg viewBox="0 0 72 72" className="h-[58%] w-auto drop-shadow-[0_6px_18px_rgba(29,185,84,0.38)]" aria-hidden="true">
              <circle cx="36" cy="36" r="28" fill="#1DB954" />
              <path d="M21 29.5C31.5 26.5 42.5 27.2 52 31.5" fill="none" stroke="#08110B" strokeWidth="4.8" strokeLinecap="round" />
              <path d="M23.5 38.5C32.5 36.2 41.5 36.8 49.5 40.5" fill="none" stroke="#08110B" strokeWidth="4" strokeLinecap="round" />
              <path d="M26 46.8C33 45 40 45.6 46.5 48.5" fill="none" stroke="#08110B" strokeWidth="3.4" strokeLinecap="round" />
            </svg>
          </div>
        );

      case 'plex':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              background:
                'linear-gradient(145deg, #2A2A2D 0%, #19191B 60%, #111113 100%)',
            }}
          >
            <svg viewBox="0 0 110 64" className="h-[50%] w-auto drop-shadow-[0_4px_14px_rgba(229,160,13,0.28)]" aria-hidden="true">
              <path d="M40 12H55L71 32L55 52H40L56 32L40 12Z" fill="#E5A00D" />
            </svg>
          </div>
        );

      case 'files':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              background:
                'linear-gradient(160deg, #F5F5F7 0%, #D9DEE7 60%, #C3CBD9 100%)',
            }}
          >
            <svg viewBox="0 0 92 68" className="h-[58%] w-auto drop-shadow-[0_6px_12px_rgba(14,116,184,0.28)]" aria-hidden="true">
              <defs>
                <linearGradient id="appleFolder" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#62C4FF" />
                  <stop offset="100%" stopColor="#0E88EA" />
                </linearGradient>
              </defs>
              <path d="M12 18C12 14.7 14.7 12 18 12H36L43 19H74C77.3 19 80 21.7 80 25V50C80 53.3 77.3 56 74 56H18C14.7 56 12 53.3 12 50V18Z" fill="url(#appleFolder)" />
              <rect x="12" y="23" width="68" height="33" rx="6" fill="rgba(255,255,255,0.16)" />
            </svg>
          </div>
        );

      case 'browser':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              background:
                'radial-gradient(115% 100% at 50% 15%, #3B82F6 0%, #1E40AF 52%, #0F1D47 100%)',
            }}
          >
            <svg viewBox="0 0 72 72" className="h-[58%] w-auto drop-shadow-[0_6px_16px_rgba(0,0,0,0.35)]" aria-hidden="true">
              <circle cx="36" cy="36" r="25" fill="rgba(255,255,255,0.12)" stroke="#FFFFFF" strokeWidth="2.4" />
              <polygon points="48,24 39,39 24,48 33,33" fill="#FFFFFF" />
              <polygon points="48,24 39,39 33,33" fill="#EF4444" />
              <circle cx="36" cy="36" r="2.2" fill="#0F172A" />
            </svg>
          </div>
        );

      case 'appletv':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              background:
                'linear-gradient(145deg, #27272A 0%, #121215 62%, #070708 100%)',
            }}
          >
            <span className="font-display text-lg sm:text-xl font-semibold tracking-[-0.04em] text-white select-none">
              tv+
            </span>
          </div>
        );

      case 'disney':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              background:
                'radial-gradient(120% 100% at 50% 0%, #2563EB 0%, #172554 62%, #0B122A 100%)',
            }}
          >
            <div className="flex flex-col items-center select-none">
              <span className="font-display text-[15px] sm:text-[17px] font-bold tracking-tight text-white">
                Disney+
              </span>
            </div>
          </div>
        );

      case 'osn':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              background:
                'radial-gradient(120% 100% at 25% 15%, #9333EA 0%, #4C1D95 58%, #1E1038 100%)',
            }}
          >
            <span className="font-display text-[16px] sm:text-[19px] font-bold tracking-[-0.02em] text-white select-none">
              OSN+
            </span>
          </div>
        );

      case 'vlc':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              background:
                'linear-gradient(155deg, #27272A 0%, #161618 70%, #0C0C0D 100%)',
            }}
          >
            <svg viewBox="0 0 64 64" className="h-[60%] w-auto" aria-hidden="true">
              <path d="M26 12H38L46 46H18L26 12Z" fill="#F97316" />
              <path d="M22.5 28H41.5L43 35H21L22.5 28Z" fill="#FFFFFF" />
              <rect x="13" y="45" width="38" height="7" rx="3" fill="#EA580C" />
            </svg>
          </div>
        );

      case 'kodi':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              background:
                'radial-gradient(120% 100% at 50% 0%, #38BDF8 0%, #0369A1 62%, #082F49 100%)',
            }}
          >
            <svg viewBox="0 0 64 64" className="h-[58%] w-auto" aria-hidden="true">
              <rect x="18" y="18" width="28" height="28" rx="6" transform="rotate(45 32 32)" fill="rgba(255,255,255,0.22)" stroke="#FFFFFF" strokeWidth="3" />
              <path d="M27 24V40M27 32L37 24M27 32L37 40" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        );

      case 'twitch':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              background:
                'linear-gradient(150deg, #9146FF 0%, #6D28D9 60%, #4C1D95 100%)',
            }}
          >
            <svg viewBox="0 0 64 64" className="h-[56%] w-auto" aria-hidden="true">
              <path d="M16 14H48V38L40 46H30L24 52V46H16V14Z" fill="#FFFFFF" />
              <rect x="30" y="23" width="4" height="10" rx="1" fill="#7C3AED" />
              <rect x="40" y="23" width="4" height="10" rx="1" fill="#7C3AED" />
            </svg>
          </div>
        );

      case 'tidal':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              background:
                'linear-gradient(150deg, #1E293B 0%, #0F172A 60%, #05080F 100%)',
            }}
          >
            <svg viewBox="0 0 80 48" className="h-[46%] w-auto" aria-hidden="true">
              <polygon points="18,16 26,8 34,16 26,24" fill="#FFFFFF" />
              <polygon points="32,16 40,8 48,16 40,24" fill="#FFFFFF" />
              <polygon points="46,16 54,8 62,16 54,24" fill="#FFFFFF" />
              <polygon points="32,32 40,24 48,32 40,40" fill="#FFFFFF" />
            </svg>
          </div>
        );

      case 'photos':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              background:
                'linear-gradient(160deg, #F8FAFC 0%, #E2E8F0 65%, #CBD5E1 100%)',
            }}
          >
            <svg viewBox="0 0 64 64" className="h-[60%] w-auto" aria-hidden="true">
              <ellipse cx="32" cy="20" rx="7" ry="11" fill="#F59E0B" opacity="0.88" />
              <ellipse cx="44" cy="32" rx="11" ry="7" fill="#EF4444" opacity="0.82" />
              <ellipse cx="32" cy="44" rx="7" ry="11" fill="#3B82F6" opacity="0.85" />
              <ellipse cx="20" cy="32" rx="11" ry="7" fill="#10B981" opacity="0.85" />
            </svg>
          </div>
        );

      case 'store':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              background:
                'radial-gradient(120% 100% at 50% 0%, #38BDF8 0%, #2563EB 60%, #1E3A8A 100%)',
            }}
          >
            <svg viewBox="0 0 64 64" className="h-[58%] w-auto" aria-hidden="true">
              <path d="M32 14L17 48M32 14L47 48M15 39H49" stroke="#FFFFFF" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        );

      case 'airplay':
        return (
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              background:
                'linear-gradient(155deg, #475569 0%, #1E293B 60%, #0F172A 100%)',
            }}
          >
            <svg viewBox="0 0 64 64" className="h-[56%] w-auto" aria-hidden="true">
              <path d="M16 40H13C11.3 40 10 38.7 10 37V17C10 15.3 11.3 14 13 14H51C52.7 14 54 15.3 54 17V37C54 38.7 52.7 40 51 40H48" fill="none" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" />
              <polygon points="32,33 44,50 20,50" fill="#FFFFFF" />
            </svg>
          </div>
        );

      case 'custom': {
        const label = (app.monogram || app.name.slice(0, 2)).toUpperCase();
        return (
          <div
            className="relative flex h-full w-full items-center justify-center overflow-hidden"
            style={{
              background: `radial-gradient(115% 95% at 22% 14%, ${app.colorHex} 0%, #14161C 72%, #090A0D 100%)`,
            }}
          >
            <div
              aria-hidden="true"
              className="absolute -bottom-6 -end-6 h-24 w-24 rounded-full bg-white/[0.08] blur-md"
            />
            <span className="relative font-display text-[17px] sm:text-[21px] font-bold tracking-[-0.03em] text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.45)] select-none">
              {label}
            </span>
          </div>
        );
      }
    }
  };

  return (
    <div
      className={`relative aspect-[16/9] w-full overflow-hidden rounded-[13px] sm:rounded-[15px] transition-all duration-200 ${
        focused ? 'tvos-tile-focus' : 'tvos-tile-shadow opacity-[0.94]'
      }`}
    >
      {renderArtwork()}

      {/* Ultra-subtle glass sheen over upper half — Apple tvOS optical signature */}
      {showSpecular && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[48%] bg-gradient-to-b from-white/[0.18] via-white/[0.04] to-transparent"
        />
      )}

      {/* Subtle bright parallax reflection sweeping across focused tile */}
      {focused && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.06] to-white/[0.2]"
        />
      )}

      {/* Whisper-quiet frosted pin mark for apps pinned to the top */}
      {app.pinned && (
        <div
          aria-label="Pinned"
          className="pointer-events-none absolute end-1.5 top-1.5 flex h-4 w-4 sm:h-[18px] sm:w-[18px] items-center justify-center rounded-full bg-black/55 backdrop-blur-md ring-1 ring-white/35 text-white shadow-sm"
        >
          <svg
            viewBox="0 0 16 16"
            className="h-2.5 w-2.5 fill-current"
            aria-hidden="true"
          >
            <path d="M9.8 1.9a.75.75 0 0 1 1.06 0l3.24 3.24a.75.75 0 0 1-.27 1.24l-2.36.79-2.2 2.2.38 2.2a.75.75 0 0 1-1.27.66L6.1 9.95l-3.03 3.03a.75.75 0 1 1-1.06-1.06l3.03-3.03-2.28-2.28a.75.75 0 0 1 .66-1.27l2.2.38 2.2-2.2.79-2.36a.75.75 0 0 1 .19-.26Z" />
          </svg>
        </div>
      )}
    </div>
  );
};
