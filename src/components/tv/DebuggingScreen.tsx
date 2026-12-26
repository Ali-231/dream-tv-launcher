import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  KeyRound,
  RefreshCw,
  Terminal,
  Trash2,
  Wifi,
} from 'lucide-react';
import { DREAM_TV_DEFAULTS, TV_APPS } from '../../data/tvData';
import { Lang, PairedDevice, ScreenId, ThemeId } from '../../types';
import { TvAppTile } from './TvAppTile';

interface DebuggingScreenProps {
  theme: ThemeId;
  lang: Lang;
  focusIndex: number;
  wirelessEnabled: boolean;
  ip: string;
  port: string;
  pairingCode: string;
  pairingPort: string;
  pairedDevices: PairedDevice[];
  onSetFocus: (index: number) => void;
  onToggleWireless: (enabled: boolean) => void;
  onRegeneratePairing: () => void;
  onAddPairedDevice: (name: string) => void;
  onRemovePairedDevice: (id: string) => void;
  onOpenAdbGuide: () => void;
  onNavigateScreen: (screen: ScreenId) => void;
  onShowToast: (msg: string) => void;
}

export const DebuggingScreen: React.FC<DebuggingScreenProps> = ({
  theme,
  lang,
  focusIndex,
  wirelessEnabled,
  ip,
  port,
  pairingCode,
  pairingPort,
  pairedDevices,
  onSetFocus,
  onToggleWireless,
  onRegeneratePairing,
  onAddPairedDevice,
  onRemovePairedDevice,
  onOpenAdbGuide,
  onNavigateScreen,
  onShowToast,
}) => {
  const [showPairingModal, setShowPairingModal] = useState(false);
  const [copiedIp, setCopiedIp] = useState(false);
  const isAr = lang === 'ar';

  const canvasClass =
    theme === 'glass'
      ? 'bg-black/15'
      : theme === 'cinematic'
      ? 'bg-black/35'
      : 'bg-[#111214]/45';

  const handleCopyEndpoint = async () => {
    const endpoint = `${ip}:${port}`;
    try {
      await navigator.clipboard.writeText(endpoint);
    } catch {
      // ignore
    }
    setCopiedIp(true);
    onShowToast(isAr ? `تم نسخ ${endpoint}` : `Copied ${endpoint}`);
    window.setTimeout(() => setCopiedIp(false), 1600);
  };

  const railApps = TV_APPS.slice(0, 3); // Downloader, YouTube, Wave TV — crisp & unclipped!

  return (
    <div className={`relative flex h-full w-full flex-col px-7 sm:px-12 pb-5 pt-11 sm:pt-12 ${canvasClass}`}>
      {/* Minimalist Top Bar */}
      <div className="flex items-center justify-between gap-4 pb-4">
        <button
          type="button"
          onClick={() => onNavigateScreen('settings')}
          className="inline-flex items-center gap-2 text-xs font-medium text-white/60 hover:text-white transition-colors cursor-pointer"
        >
          {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          <span>{isAr ? 'الإعدادات' : 'Settings'}</span>
        </button>

        <h2 className="text-sm sm:text-base font-semibold tracking-tight text-white">
          {isAr ? 'تصحيح الأخطاء اللاسلكي' : 'Wireless Debugging'}
        </h2>

        <button
          type="button"
          onClick={onOpenAdbGuide}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-white/65 hover:text-white transition-colors cursor-pointer"
        >
          <Terminal className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{isAr ? 'أوامر ADB' : 'ADB'}</span>
        </button>
      </div>

      {/* Authentic Apple tvOS 50/50 Split Debugging Stage */}
      <div className="grid min-h-0 flex-1 grid-cols-12 gap-6 sm:gap-10 items-center">
        {/* Start Half: Clean IP & Connection Centerpiece + Unclipped App Row */}
        <div className="hidden sm:flex col-span-5 flex-col items-center justify-center text-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-[24px] bg-white/[0.07] backdrop-blur-xl tvos-glass">
            <Wifi
              className={`h-9 w-9 stroke-[1.5] ${
                wirelessEnabled ? 'text-white' : 'text-white/35'
              }`}
            />
          </div>

          <div className="space-y-1">
            <div className="text-[11px] font-medium text-white/45">
              {DREAM_TV_DEFAULTS.model} · {wirelessEnabled ? (isAr ? 'متاح عبر Wi-Fi' : 'Ready on Wi-Fi') : isAr ? 'متوقف' : 'Off'}
            </div>
            <div
              dir="ltr"
              className={`font-mono text-lg font-semibold tracking-tight tabular-nums ${
                wirelessEnabled ? 'text-white' : 'text-white/35 line-through'
              }`}
            >
              {ip}:{port}
            </div>
          </div>

          {/* Unclipped miniature app thumbnails proving fix vs user's photo */}
          <div className="mt-2 grid w-full max-w-[260px] grid-cols-3 gap-2.5">
            {railApps.map((app) => (
              <div key={app.id} className="flex flex-col items-center gap-1">
                <TvAppTile app={app} theme={theme} focused={false} />
                <span className="truncate max-w-full text-[9px] text-white/55">{app.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* End Half: Iconic tvOS White-Lift Action Rows */}
        <div className="col-span-12 sm:col-span-7 space-y-2">
          {/* Enable / Disable Rows */}
          <button
            type="button"
            onClick={() => {
              onSetFocus(0);
              onToggleWireless(false);
            }}
            onMouseEnter={() => onSetFocus(0)}
            className={`flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-start transition-all duration-150 cursor-pointer ${
              focusIndex === 0
                ? 'bg-white text-neutral-950 scale-[1.025] shadow-xl font-semibold'
                : 'text-white/88 hover:bg-white/[0.06]'
            }`}
          >
            <span className="text-xs sm:text-[13px]">{isAr ? 'متوقف' : 'Off'}</span>
            {!wirelessEnabled && (
              <Check className={`w-4 h-4 ${focusIndex === 0 ? 'text-neutral-950' : 'text-white'}`} />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onSetFocus(1);
              onToggleWireless(true);
            }}
            onMouseEnter={() => onSetFocus(1)}
            className={`flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-start transition-all duration-150 cursor-pointer ${
              focusIndex === 1
                ? 'bg-white text-neutral-950 scale-[1.025] shadow-xl font-semibold'
                : 'text-white/88 hover:bg-white/[0.06]'
            }`}
          >
            <span className="text-xs sm:text-[13px]">{isAr ? 'مفعّل' : 'On'}</span>
            {wirelessEnabled && (
              <Check className={`w-4 h-4 ${focusIndex === 1 ? 'text-neutral-950' : 'text-white'}`} />
            )}
          </button>

          <div className="my-2 border-t border-white/[0.08]" />

          {/* Copy IP & Port Row */}
          <button
            type="button"
            disabled={!wirelessEnabled}
            onClick={handleCopyEndpoint}
            onMouseEnter={() => onSetFocus(2)}
            className={`flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-start transition-all duration-150 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
              focusIndex === 2
                ? 'bg-white text-neutral-950 scale-[1.025] shadow-xl font-semibold'
                : 'text-white/88 hover:bg-white/[0.06]'
            }`}
          >
            <span className="text-xs sm:text-[13px]">
              {isAr ? 'نسخ عنوان IP والمنفذ' : 'Copy IP & Port'}
            </span>
            <span
              dir="ltr"
              className={`inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums ${
                focusIndex === 2 ? 'text-neutral-600' : 'text-white/50'
              }`}
            >
              {copiedIp ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{ip}:{port}</span>
            </span>
          </button>

          {/* Pair with pairing code */}
          <button
            type="button"
            disabled={!wirelessEnabled}
            onClick={() => {
              onSetFocus(3);
              setShowPairingModal(true);
            }}
            onMouseEnter={() => onSetFocus(3)}
            className={`flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-start transition-all duration-150 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
              focusIndex === 3
                ? 'bg-white text-neutral-950 scale-[1.025] shadow-xl font-semibold'
                : 'text-white/88 hover:bg-white/[0.06]'
            }`}
          >
            <span className="text-xs sm:text-[13px]">
              {isAr ? 'إقران جهاز برمز اقتران' : 'Pair with pairing code'}
            </span>
            <KeyRound
              className={`w-3.5 h-3.5 ${focusIndex === 3 ? 'text-neutral-600' : 'text-white/45'}`}
            />
          </button>

          {/* Paired devices clean list */}
          <div className="pt-3">
            <div className="px-4 pb-1.5 text-[10px] font-medium text-white/40">
              {isAr ? 'الأجهزة المقترنة' : 'Paired Devices'} ({pairedDevices.length})
            </div>
            <div className="space-y-1">
              {pairedDevices.map((dev) => (
                <div
                  key={dev.id}
                  className="flex items-center justify-between gap-2 rounded-xl px-4 py-2 text-white/75 bg-white/[0.03]"
                >
                  <div className="min-w-0">
                    <div className="truncate font-mono text-[11px] text-white/90">{dev.name}</div>
                    <div className="truncate text-[10px] text-white/40">{dev.lastConnected[lang]}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemovePairedDevice(dev.id)}
                    aria-label={isAr ? 'إلغاء الاقتران' : 'Unpair'}
                    className="rounded-full p-1.5 text-white/40 hover:bg-rose-500/20 hover:text-rose-300 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Apple TV Liquid Glass Pairing Code Sheet */}
      {showPairingModal && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/72 backdrop-blur-xl p-4">
          <div className="w-full max-w-sm rounded-[28px] bg-[#1C1C1E]/95 p-6 text-center tvos-glass space-y-4">
            <div className="space-y-1">
              <h4 className="text-base font-semibold text-white">
                {isAr ? 'رمز الاقتران' : 'Pairing Code'}
              </h4>
              <p className="text-xs text-white/50">
                {isAr ? 'أدخل الرمز في أمر adb pair' : 'Enter this code with adb pair'}
              </p>
            </div>

            <div className="py-3 space-y-1.5">
              <div
                dir="ltr"
                className="font-mono text-4xl font-semibold tracking-[0.2em] text-white tabular-nums"
              >
                {pairingCode}
              </div>
              <div dir="ltr" className="font-mono text-xs text-white/50 tabular-nums">
                {ip}:{pairingPort}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  onAddPairedDevice(`macbook-${pairingCode.slice(0, 3)}`);
                  setShowPairingModal(false);
                }}
                className="w-full rounded-xl bg-white py-2 text-xs font-semibold text-black hover:bg-neutral-200 cursor-pointer"
              >
                {isAr ? 'محاكاة نجاح الإقران' : 'Simulate Pairing'}
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onRegeneratePairing}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.09] py-2 text-xs font-medium text-white hover:bg-white/[0.16] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{isAr ? 'رمز جديد' : 'New code'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPairingModal(false)}
                  className="rounded-xl bg-white/[0.09] py-2 text-xs font-medium text-white/80 hover:bg-white/[0.16] cursor-pointer"
                >
                  {isAr ? 'إغلاق' : 'Done'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
