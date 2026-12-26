import React, { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CornerUpLeft,
  Mic,
  Minus,
  Plus,
  Settings,
  Tv,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Lang, ThemeId } from '../types';

export type RemoteAction =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'ok'
  | 'back'
  | 'home'
  | 'settings'
  | 'voice'
  | 'volUp'
  | 'volDown'
  | 'mute'
  | 'chUp'
  | 'chDown'
  | 'switcher';

interface RemoteControlProps {
  lang: Lang;
  theme: ThemeId;
  lastKey: string | null;
  volume: number;
  muted: boolean;
  voiceOpen: boolean;
  switcherOpen?: boolean;
  openAppsCount?: number;
  channelNumber: string;
  onAction: (action: RemoteAction) => void;
  onOkLongPress?: () => void;
}

/**
 * Modeled faithfully on the anodized aluminum Apple TV Siri Remote (3rd Gen):
 * monolithic silver-titanium body, precision black clickpad ring,
 * tactile pill rockers for Volume & Channels, and crisp Home / Settings / Voice keys.
 */
export const RemoteControl: React.FC<RemoteControlProps> = ({
  lang,
  voiceOpen,
  switcherOpen = false,
  openAppsCount = 0,
  muted,
  volume,
  channelNumber,
  onAction,
  onOkLongPress,
}) => {
  const isAr = lang === 'ar';
  const okHoldTimerRef = useRef<number | null>(null);
  const okLongPressedRef = useRef(false);
  const homeHoldTimerRef = useRef<number | null>(null);
  const homeLongPressedRef = useRef(false);
  const [holdingHome, setHoldingHome] = useState(false);

  const clearOkTimer = () => {
    if (okHoldTimerRef.current !== null) {
      window.clearTimeout(okHoldTimerRef.current);
      okHoldTimerRef.current = null;
    }
  };

  const clearHomeTimer = () => {
    if (homeHoldTimerRef.current !== null) {
      window.clearTimeout(homeHoldTimerRef.current);
      homeHoldTimerRef.current = null;
    }
    setHoldingHome(false);
  };

  const handleOkPointerDown = () => {
    okLongPressedRef.current = false;
    clearOkTimer();
    if (!onOkLongPress) return;
    okHoldTimerRef.current = window.setTimeout(() => {
      okLongPressedRef.current = true;
      onOkLongPress();
    }, 480);
  };

  const handleOkPointerUp = () => {
    clearOkTimer();
  };

  const handleOkClick = () => {
    if (okLongPressedRef.current) {
      okLongPressedRef.current = false;
      return;
    }
    onAction('ok');
  };

  const handleHomePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    homeLongPressedRef.current = false;
    clearHomeTimer();
    setHoldingHome(true);
    homeHoldTimerRef.current = window.setTimeout(() => {
      homeLongPressedRef.current = true;
      setHoldingHome(false);
      onAction('switcher');
    }, 1000);
  };

  const handleHomePointerEnd = () => {
    clearHomeTimer();
  };

  const handleHomeClick = () => {
    if (homeLongPressedRef.current) {
      homeLongPressedRef.current = false;
      return;
    }
    onAction('home');
  };

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3">
      {/* Physical Monolithic Aluminum Remote */}
      <div
        dir="ltr"
        className="siri-remote-body relative flex w-[174px] flex-col items-center gap-4 rounded-[34px] px-4 py-5 select-none"
      >
        {/* Top Row: Voice Mic button & Settings */}
        <div className="flex w-full items-center justify-between px-1">
          <button
            type="button"
            onClick={() => onAction('voice')}
            aria-label={isAr ? 'الأوامر الصوتية' : 'Voice'}
            title={isAr ? 'الأوامر الصوتية (V)' : 'Voice (V)'}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-all active:scale-95 cursor-pointer shadow-md ${
              voiceOpen
                ? 'bg-sky-500 text-white ring-2 ring-white/80'
                : 'bg-[#1C1D20] text-white/90 hover:bg-[#2A2B30]'
            }`}
          >
            <Mic className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onAction('settings')}
            aria-label={isAr ? 'الإعدادات' : 'Settings'}
            title={isAr ? 'الإعدادات (S)' : 'Settings (S)'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1C1D20] text-white/90 hover:bg-[#2A2B30] transition-all active:scale-95 cursor-pointer shadow-md"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

        {/* Iconic Matte Black Precision Clickpad */}
        <div className="relative grid h-[126px] w-[126px] grid-cols-3 grid-rows-3 items-center justify-items-center rounded-full bg-[#18191C] p-1.5 shadow-[inset_0_2px_6px_rgba(0,0,0,0.75),0_2px_6px_rgba(255,255,255,0.45)] ring-1 ring-black/40">
          <div />
          <button
            type="button"
            onClick={() => onAction('up')}
            aria-label={isAr ? 'أعلى' : 'Up'}
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/45 hover:text-white active:scale-90 transition-all cursor-pointer"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          <div />

          <button
            type="button"
            onClick={() => onAction('left')}
            aria-label={isAr ? 'يسار' : 'Left'}
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/45 hover:text-white active:scale-90 transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onPointerDown={handleOkPointerDown}
            onPointerUp={handleOkPointerUp}
            onPointerLeave={handleOkPointerUp}
            onPointerCancel={handleOkPointerUp}
            onClick={handleOkClick}
            onContextMenu={(e) => {
              if (onOkLongPress) {
                e.preventDefault();
                onOkLongPress();
              }
            }}
            aria-label="OK"
            title={isAr ? 'موافق (ضغط مطوّل لخيارات التطبيق)' : 'OK (Hold for app options)'}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#222428] text-[10px] font-semibold tracking-wider text-white/85 ring-1 ring-white/10 hover:bg-[#2C2F35] active:scale-95 transition-all shadow-inner cursor-pointer"
          >
            OK
          </button>

          <button
            type="button"
            onClick={() => onAction('right')}
            aria-label={isAr ? 'يمين' : 'Right'}
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/45 hover:text-white active:scale-90 transition-all cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div />
          <button
            type="button"
            onClick={() => onAction('down')}
            aria-label={isAr ? 'أسفل' : 'Down'}
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/45 hover:text-white active:scale-90 transition-all cursor-pointer"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
          <div />
        </div>

        {/* Authentic Apple TV Navigation Pair: Back & Home (Tap = Home, Hold 1s = Switch Apps) */}
        <div className="flex w-full items-center justify-between px-3">
          <button
            type="button"
            onClick={() => onAction('back')}
            aria-label={isAr ? 'رجوع' : 'Back'}
            title={isAr ? 'رجوع (Esc)' : 'Back (Esc)'}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1C1D20] text-white/90 hover:bg-[#2A2B30] transition-all active:scale-95 cursor-pointer shadow-md"
          >
            <CornerUpLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onPointerDown={handleHomePointerDown}
            onPointerUp={handleHomePointerEnd}
            onPointerLeave={handleHomePointerEnd}
            onPointerCancel={handleHomePointerEnd}
            onClick={handleHomeClick}
            aria-label={isAr ? 'المنزل ومبدّل التطبيقات' : 'Home & App Switcher'}
            title={
              isAr
                ? 'ضغطة واحدة: المنزل · ضغطة لمدة ثانية: تبديل التطبيقات'
                : 'Tap: Home · Hold 1s: Switch Apps'
            }
            className={`relative flex h-10 w-10 items-center justify-center rounded-full transition-all cursor-pointer shadow-md ${
              switcherOpen
                ? 'bg-sky-500 text-white ring-2 ring-white/80'
                : holdingHome
                ? 'bg-[#1C1D20] text-white scale-95 ring-1 ring-sky-400/50'
                : 'bg-[#1C1D20] text-white/90 hover:bg-[#2A2B30] active:scale-95'
            }`}
          >
            {/* 1-second hold circular progress ring */}
            <svg
              viewBox="0 0 40 40"
              aria-hidden="true"
              className="pointer-events-none absolute -inset-[2px] h-[44px] w-[44px] -rotate-90"
            >
              <circle
                cx="20"
                cy="20"
                r="18.5"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray="116.24"
                strokeDashoffset={holdingHome ? '0' : '116.24'}
                style={{
                  transition: holdingHome ? 'stroke-dashoffset 1000ms linear' : 'none',
                }}
              />
            </svg>
            {openAppsCount > 0 && !switcherOpen && !holdingHome && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-0.5 -end-0.5 h-2 w-2 rounded-full bg-sky-400 ring-2 ring-[#B4B8C0]"
              />
            )}
            <Tv className="relative w-4 h-4" />
          </button>
        </div>

        {/* Lower Button Deck: Channel Rocker, Mute, Volume Rocker */}
        <div className="grid w-full grid-cols-3 items-center gap-2 px-1">
          {/* Channel Rocker */}
          <div className="flex h-[82px] flex-col items-center justify-between rounded-full bg-[#1C1D20] p-1 shadow-md">
            <button
              type="button"
              onClick={() => onAction('chUp')}
              aria-label={isAr ? 'القناة التالية' : 'Channel up'}
              className="flex h-7 w-7 items-center justify-center rounded-full text-white/85 hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[8px] font-semibold tracking-wider text-white/45 tabular-nums">
              {channelNumber}
            </span>
            <button
              type="button"
              onClick={() => onAction('chDown')}
              aria-label={isAr ? 'القناة السابقة' : 'Channel down'}
              className="flex h-7 w-7 items-center justify-center rounded-full text-white/85 hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mute */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => onAction('mute')}
              aria-label={muted ? (isAr ? 'إلغاء الكتم' : 'Unmute') : isAr ? 'كتم الصوت' : 'Mute'}
              title={isAr ? 'كتم الصوت (M)' : 'Mute (M)'}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition-all active:scale-95 cursor-pointer shadow-md ${
                muted
                  ? 'bg-rose-600 text-white'
                  : 'bg-[#1C1D20] text-white/90 hover:bg-[#2A2B30]'
              }`}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          {/* Volume Rocker */}
          <div className="flex h-[82px] flex-col items-center justify-between rounded-full bg-[#1C1D20] p-1 shadow-md">
            <button
              type="button"
              onClick={() => onAction('volUp')}
              aria-label={isAr ? 'رفع الصوت' : 'Volume up'}
              className="flex h-7 w-7 items-center justify-center rounded-full text-white/85 hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[8px] font-semibold text-white/45 tabular-nums">
              {muted ? '—' : volume}
            </span>
            <button
              type="button"
              onClick={() => onAction('volDown')}
              aria-label={isAr ? 'خفض الصوت' : 'Volume down'}
              className="flex h-7 w-7 items-center justify-center rounded-full text-white/85 hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Whisper-quiet key guide below remote */}
      <p className="text-center text-[10px] text-neutral-500 max-w-[215px] leading-relaxed">
        {isAr
          ? 'ضغطة على المنزل: الرئيسية · مطوّل (ثانية): تبديل التطبيقات'
          : 'Tap Home: Home · Hold Home (1s): Switch Apps'}
      </p>
    </div>
  );
};
