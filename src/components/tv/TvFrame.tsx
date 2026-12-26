import React, { useEffect, useState } from 'react';
import { Layers, Mic, Tv, Volume2, VolumeX, Wifi } from 'lucide-react';
import { TvChannel } from '../../data/tvData';
import { Lang, ScreenId, ThemeId, TvWallpaper } from '../../types';
import { VoiceOverlay } from './VoiceOverlay';

interface TvFrameProps {
  theme: ThemeId;
  screen: ScreenId;
  lang: Lang;
  wallpaper: TvWallpaper;
  toastMessage: string | null;
  wirelessEnabled: boolean;
  volume: number;
  muted: boolean;
  showVolumeHud: boolean;
  activeChannel: TvChannel;
  showChannelHud: boolean;
  voiceOpen: boolean;
  switcherOpen: boolean;
  openAppsCount: number;
  onToggleSwitcher: () => void;
  onCloseVoice: () => void;
  onToggleVoice: () => void;
  onExecuteVoiceCommand: (text: string) => void;
  children: React.ReactNode;
}

export const TvFrame: React.FC<TvFrameProps> = ({
  theme,
  screen,
  lang,
  wallpaper,
  toastMessage,
  volume,
  muted,
  showVolumeHud,
  activeChannel,
  showChannelHud,
  voiceOpen,
  switcherOpen,
  openAppsCount,
  onToggleSwitcher,
  onCloseVoice,
  onToggleVoice,
  onExecuteVoiceCommand,
  children,
}) => {
  const [now, setNow] = useState(() => new Date());
  const isAr = lang === 'ar';

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const formattedTime = now.toLocaleTimeString(isAr ? 'ar-SA' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const wallpaperScrim =
    theme === 'cinematic'
      ? 'bg-gradient-to-b from-black/52 via-black/42 to-black/72'
      : theme === 'glass'
      ? 'bg-gradient-to-b from-black/26 via-black/18 to-black/45'
      : 'bg-gradient-to-b from-[#0E1014]/65 via-[#0E1014]/55 to-[#0E1014]/78';

  const secondaryScreenBlur = screen === 'home' ? '' : 'backdrop-blur-2xl bg-black/36';

  return (
    <div className="relative w-full">
      {/* Subtle OLED ambient bias glow matching the active cinematic wallpaper */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-[40px] blur-3xl opacity-75 transition-all duration-700"
        style={{
          background: `radial-gradient(60% 50% at 50% 44%, ${wallpaper.glowColor}, transparent 68%)`,
        }}
      />

      {/* Precision frameless OLED screen enclosure */}
      <div className="relative rounded-[22px] bg-[#080809] p-[5px] sm:p-[7px] ring-1 ring-white/[0.16] shadow-[0_40px_100px_-28px_rgba(0,0,0,0.98)]">
        <div
          dir={isAr ? 'rtl' : 'ltr'}
          className="relative aspect-video w-full overflow-hidden rounded-[15px] bg-[#06090F] text-white"
        >
          {/* Active cinematic wallpaper behind ALL screens */}
          <img
            key={wallpaper.id}
            src={wallpaper.url}
            alt={wallpaper.name[lang]}
            referrerPolicy="no-referrer"
            className="tv-screen-enter pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 transition-all duration-500 ${wallpaperScrim} ${secondaryScreenBlur}`}
          />

          {/* Minimal Apple TV top corner status cluster */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-6 sm:px-9 pt-3.5 text-[11px] font-medium text-white/80 drop-shadow-[0_1px_8px_rgba(0,0,0,0.75)]">
            <span className="font-mono tracking-[0.06em] text-white/75 text-[10px]">
              DREAM_TV
            </span>
            <div className="pointer-events-auto flex items-center gap-2.5 tabular-nums">
              <button
                type="button"
                onClick={onToggleSwitcher}
                aria-label={isAr ? 'مبدّل التطبيقات السريع' : 'App Switcher'}
                title={isAr ? 'تبديل التطبيقات (Tab أو ضغط ثانية على المنزل)' : 'Switch apps (Tab or hold Home 1s)'}
                className={`relative rounded-full p-1 transition-colors cursor-pointer ${
                  switcherOpen ? 'bg-white text-black' : 'text-white/80 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                {openAppsCount > 0 && !switcherOpen && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-0.5 -end-0.5 h-2 w-2 rounded-full bg-sky-400 ring-1 ring-black"
                  />
                )}
              </button>
              <button
                type="button"
                onClick={onToggleVoice}
                aria-label={isAr ? 'الأوامر الصوتية' : 'Voice commands'}
                className={`rounded-full p-1 transition-colors cursor-pointer ${
                  voiceOpen ? 'bg-white text-black' : 'text-white/80 hover:text-white'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
              </button>
              <Wifi className="w-3.5 h-3.5 text-white/85" aria-hidden="true" />
              <span className="font-mono text-white/95 text-[11px]">{formattedTime}</span>
            </div>
          </div>

          {/* Main screen content */}
          <div key={`${theme}-${lang}`} className="tv-screen-enter relative z-10 h-full w-full">
            {children}
          </div>

          {/* Apple TV Volume HUD Pill */}
          {showVolumeHud && (
            <div
              role="status"
              aria-live="polite"
              className="tv-screen-enter absolute end-6 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-2.5 rounded-full bg-black/68 px-2.5 py-4 backdrop-blur-2xl tvos-glass"
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5 text-rose-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-white" />
              )}
              <div className="relative h-24 w-1.5 overflow-hidden rounded-full bg-white/20">
                <div
                  className={`absolute inset-x-0 bottom-0 rounded-full transition-all duration-150 ${
                    muted ? 'bg-rose-400' : 'bg-white'
                  }`}
                  style={{ height: `${muted ? 0 : volume}%` }}
                />
              </div>
              <span className="font-mono text-[10px] font-semibold text-white tabular-nums">
                {muted ? '0' : volume}
              </span>
            </div>
          )}

          {/* Apple TV Channel Overlay */}
          {showChannelHud && (
            <div
              role="status"
              aria-live="polite"
              className="tv-screen-enter absolute top-11 start-6 z-40 flex items-center gap-3 rounded-2xl bg-black/72 px-4 py-2.5 backdrop-blur-2xl tvos-glass max-w-[82%]"
            >
              <div className="flex h-9 w-10 shrink-0 items-center justify-center rounded-xl bg-white font-mono text-sm font-bold text-black tabular-nums">
                {activeChannel.number}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Tv className="w-3 h-3 text-white/70 shrink-0" />
                  <span className="truncate text-xs sm:text-sm font-semibold text-white">
                    {activeChannel.name[lang]}
                  </span>
                </div>
                <p className="truncate text-[10px] text-white/60">
                  {activeChannel.program[lang]}
                </p>
              </div>
            </div>
          )}

          {/* Siri Voice Overlay */}
          <VoiceOverlay
            open={voiceOpen}
            lang={lang}
            theme={theme}
            onClose={onCloseVoice}
            onExecuteCommand={onExecuteVoiceCommand}
          />

          {/* Quiet floating confirmation toast */}
          {toastMessage && !voiceOpen && (
            <div
              role="status"
              aria-live="polite"
              className="absolute bottom-5 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 z-40 rounded-full bg-white/95 px-4 py-1.5 text-xs font-semibold text-neutral-950 shadow-2xl whitespace-nowrap"
            >
              {toastMessage}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
