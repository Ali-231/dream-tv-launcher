import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Cpu,
  Image as ImageIcon,
  Search,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import { DEVICE_SETTINGS } from '../../data/tvData';
import { DeviceSettingItem, Lang, ScreenId, ThemeId, TvWallpaper } from '../../types';

interface SettingsScreenProps {
  theme: ThemeId;
  lang: Lang;
  focusIndex: number;
  wirelessEnabled: boolean;
  ip: string;
  port: string;
  wallpapers: TvWallpaper[];
  selectedWallpaperId: string;
  wallpaperPickerOpen: boolean;
  onToggleWallpaperPicker: (open: boolean) => void;
  onSelectWallpaper: (wp: TvWallpaper) => void;
  onSetFocus: (index: number) => void;
  onOpenDebugging: () => void;
  onNavigateScreen: (screen: ScreenId) => void;
  onShowToast: (msg: string) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  theme,
  lang,
  focusIndex,
  wirelessEnabled,
  ip,
  port,
  wallpapers,
  selectedWallpaperId,
  wallpaperPickerOpen,
  onToggleWallpaperPicker,
  onSelectWallpaper,
  onSetFocus,
  onOpenDebugging,
  onNavigateScreen,
  onShowToast,
}) => {
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const isAr = lang === 'ar';
  const ChevronIcon = isAr ? ArrowLeft : ArrowRight;
  const activeWallpaper = wallpapers.find((w) => w.id === selectedWallpaperId) || wallpapers[0];

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DEVICE_SETTINGS;
    return DEVICE_SETTINGS.filter(
      (item) =>
        item.label.ar.toLowerCase().includes(q) ||
        item.label.en.toLowerCase().includes(q) ||
        item.value.ar.toLowerCase().includes(q) ||
        item.value.en.toLowerCase().includes(q)
    );
  }, [query]);

  const clampedIndex = Math.min(Math.max(0, focusIndex), Math.max(0, filteredItems.length - 1));
  const activeItem: DeviceSettingItem | undefined = filteredItems[clampedIndex] || DEVICE_SETTINGS[0];

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Fallback silently inside sandboxed frames
    }
    setCopiedId(id);
    onShowToast(isAr ? 'تم النسخ' : 'Copied');
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const renderValue = (item: DeviceSettingItem) => {
    if (item.id === 'wallpaper') {
      return activeWallpaper.name[lang];
    }
    if (item.id === 'wireless-debugging') {
      return wirelessEnabled ? (isAr ? 'مفعّل' : 'Enabled') : isAr ? 'متوقف' : 'Disabled';
    }
    if (item.id === 'status') {
      return `${ip}:${port}`;
    }
    return item.value[lang];
  };

  const canvasClass =
    theme === 'glass'
      ? 'bg-black/15'
      : theme === 'cinematic'
      ? 'bg-black/35'
      : 'bg-[#111214]/45';

  const renderHeroGlyph = () => {
    if (activeItem?.id === 'wallpaper') {
      return (
        <div className="relative h-24 w-40 overflow-hidden rounded-2xl ring-1 ring-white/25 shadow-2xl">
          <img
            src={activeWallpaper.url}
            alt={activeWallpaper.name[lang]}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      );
    }
    if (activeItem?.id === 'wireless-debugging' || activeItem?.id === 'status') {
      return (
        <div className="flex h-24 w-24 items-center justify-center rounded-[26px] bg-white/[0.08] backdrop-blur-xl tvos-glass">
          <Wifi className="h-12 w-12 text-white/90 stroke-[1.4]" />
        </div>
      );
    }
    if (activeItem?.id === 'factory-reset') {
      return (
        <div className="flex h-24 w-24 items-center justify-center rounded-[26px] bg-white/[0.08] backdrop-blur-xl tvos-glass">
          <AlertTriangle className="h-12 w-12 text-rose-400 stroke-[1.4]" />
        </div>
      );
    }
    if (activeItem?.group === 'build' || activeItem?.id === 'model') {
      return (
        <div className="flex h-24 w-24 items-center justify-center rounded-[26px] bg-white/[0.08] backdrop-blur-xl tvos-glass">
          <Cpu className="h-12 w-12 text-white/90 stroke-[1.4]" />
        </div>
      );
    }
    return (
      <div className="flex h-24 w-24 items-center justify-center rounded-[26px] bg-white/[0.08] backdrop-blur-xl tvos-glass">
        <ShieldCheck className="h-12 w-12 text-white/90 stroke-[1.4]" />
      </div>
    );
  };

  /* ----------------------------------------------------------------
     Full-Screen Apple TV Cinematic Wallpaper Picker (10 16:9 tiles)
  ----------------------------------------------------------------- */
  if (wallpaperPickerOpen) {
    return (
      <div className={`relative flex h-full w-full flex-col px-7 sm:px-10 pb-5 pt-11 sm:pt-12 ${canvasClass}`}>
        <div className="flex items-center justify-between gap-4 pb-4">
          <button
            type="button"
            onClick={() => onToggleWallpaperPicker(false)}
            className="inline-flex items-center gap-2 text-xs font-medium text-white/75 hover:text-white transition-colors cursor-pointer"
          >
            {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            <span>{isAr ? 'الإعدادات' : 'Settings'}</span>
          </button>

          <h2 className="text-sm sm:text-base font-semibold tracking-tight text-white">
            {isAr ? 'الخلفيات السينمائية (10)' : 'Cinematic Wallpapers (10)'}
          </h2>

          <button
            type="button"
            onClick={() => onNavigateScreen('home')}
            className="rounded-full bg-white/12 px-3.5 py-1 text-[11px] font-medium text-white hover:bg-white/22 transition-colors whitespace-nowrap cursor-pointer"
          >
            {isAr ? 'معاينة الرئيسية' : 'Preview Home'}
          </button>
        </div>

        {/* Frosted glass 5x2 gallery grid */}
        <div className="flex flex-1 items-center justify-center min-h-0">
          <div className="w-full rounded-[26px] bg-white/[0.08] p-3.5 sm:p-4 backdrop-blur-2xl tvos-glass ring-1 ring-white/[0.16]">
            <div className="grid grid-cols-5 gap-2.5 sm:gap-3.5">
              {wallpapers.map((wp) => {
                const active = wp.id === selectedWallpaperId;
                return (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => onSelectWallpaper(wp)}
                    className={`group flex flex-col items-center gap-1.5 text-center transition-transform duration-200 cursor-pointer focus:outline-none ${
                      active ? 'scale-[1.05] z-10' : 'hover:scale-[1.03]'
                    }`}
                  >
                    <div
                      className={`relative aspect-video w-full overflow-hidden rounded-xl transition-all ${
                        active
                          ? 'ring-2 ring-white shadow-[0_14px_28px_rgba(0,0,0,0.7)]'
                          : 'ring-1 ring-white/15 opacity-90 group-hover:opacity-100'
                      }`}
                    >
                      <img
                        src={wp.url}
                        alt={wp.name[lang]}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                      {active && (
                        <div className="absolute end-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-black shadow-md">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </div>
                    <span
                      className={`max-w-full truncate text-[9px] sm:text-[11px] font-medium ${
                        active ? 'text-white font-semibold' : 'text-white/65 group-hover:text-white'
                      }`}
                    >
                      {wp.name[lang]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p className="pt-2 text-center text-[10px] sm:text-[11px] text-white/60">
          {activeWallpaper.name[lang]} · {activeWallpaper.mood[lang]}
        </p>
      </div>
    );
  }

  /* ----------------------------------------------------------------
     Default 50/50 Apple TV Settings & About Layout
  ----------------------------------------------------------------- */
  return (
    <div className={`relative flex h-full w-full flex-col px-7 sm:px-12 pb-5 pt-11 sm:pt-12 ${canvasClass}`}>
      <div className="flex items-center justify-between gap-4 pb-4">
        <button
          type="button"
          onClick={() => onNavigateScreen('home')}
          className="inline-flex items-center gap-2 text-xs font-medium text-white/65 hover:text-white transition-colors cursor-pointer"
        >
          {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          <span>{isAr ? 'التطبيقات' : 'Apps'}</span>
        </button>

        <h2 className="text-sm sm:text-base font-semibold tracking-tight text-white">
          {isAr ? 'الإعدادات' : 'Settings'}
        </h2>

        <label className="relative flex items-center shrink-0">
          <Search className="pointer-events-none absolute start-2.5 w-3.5 h-3.5 text-white/40" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isAr ? 'بحث' : 'Search'}
            className="w-28 sm:w-40 rounded-full bg-white/[0.08] py-1 ps-8 pe-3 text-[11px] text-white placeholder:text-white/40 focus:outline-none focus:ring-1 focus:ring-white/30"
          />
        </label>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-12 gap-6 sm:gap-10 items-center">
        {/* Start Half: Monumental Focal Emblem or Live Wallpaper Preview */}
        <div className="hidden sm:flex col-span-5 flex-col items-center justify-center text-center space-y-4 px-4">
          {renderHeroGlyph()}

          {activeItem && (
            <div className="space-y-1.5 max-w-xs">
              <h3 className="text-lg font-semibold tracking-tight text-white">
                {activeItem.label[lang]}
              </h3>
              <p
                dir={activeItem.monoValue ? 'ltr' : undefined}
                className={`text-xs text-white/85 break-all ${
                  activeItem.monoValue ? 'font-mono tabular-nums' : ''
                }`}
              >
                {renderValue(activeItem)}
              </p>
              <p className="text-[11px] leading-relaxed text-white/55 pt-1">
                {activeItem.description[lang]}
              </p>

              <p className="inline-flex items-center justify-center gap-1.5 pt-2 text-[10px] text-emerald-300/80">
                <ShieldCheck className="w-3 h-3 shrink-0" />
                <span>
                  {isAr
                    ? 'جميع إعدادات النظام الأصلية تبقى في مكانها دون حذف'
                    : 'All original system settings stay in place'}
                </span>
              </p>

              <div className="pt-3 flex items-center justify-center gap-2">
                {activeItem.actionType === 'wallpaper' && (
                  <button
                    type="button"
                    onClick={() => onToggleWallpaperPicker(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black hover:bg-neutral-200 transition-colors cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>{isAr ? 'تصفح 10 خلفيات' : 'Browse 10 wallpapers'}</span>
                  </button>
                )}
                {activeItem.actionType === 'debugging' && (
                  <button
                    type="button"
                    onClick={onOpenDebugging}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black hover:bg-neutral-200 transition-colors cursor-pointer"
                  >
                    <span>{isAr ? 'فتح' : 'Open'}</span>
                    <ChevronIcon className="w-3.5 h-3.5" />
                  </button>
                )}
                {(activeItem.actionType === 'copy' || activeItem.actionType === 'status') && (
                  <button
                    type="button"
                    onClick={() => handleCopy(activeItem.id, renderValue(activeItem))}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-4 py-1.5 text-xs font-medium text-white hover:bg-white/22 transition-colors cursor-pointer"
                  >
                    {copiedId === activeItem.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{isAr ? 'تم النسخ' : 'Copied'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{isAr ? 'نسخ' : 'Copy'}</span>
                      </>
                    )}
                  </button>
                )}
                {activeItem.actionType === 'factory-reset' && (
                  <button
                    type="button"
                    onClick={() => setShowResetConfirm(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/18 px-4 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/28 transition-colors cursor-pointer"
                  >
                    <span>{isAr ? 'معاينة التأكيد' : 'Preview'}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* End Half: White-lift Focus Rows */}
        <div className="col-span-12 sm:col-span-7 h-full min-h-0 studio-scroll overflow-y-auto px-2 py-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-white/45">
              {isAr ? 'لا توجد نتائج' : 'No results'}
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const focused = idx === clampedIndex;
              const isReset = item.id === 'factory-reset';
              return (
                <React.Fragment key={item.id}>
                  {isReset && <div className="my-2.5 border-t border-white/[0.08]" />}
                  <button
                    type="button"
                    onClick={() => {
                      onSetFocus(idx);
                      if (item.actionType === 'wallpaper') onToggleWallpaperPicker(true);
                      if (item.actionType === 'debugging') onOpenDebugging();
                      if (item.actionType === 'factory-reset') setShowResetConfirm(true);
                    }}
                    onMouseEnter={() => onSetFocus(idx)}
                    className={`flex w-full items-center justify-between gap-4 rounded-xl px-4 py-2.5 text-start transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                      focused
                        ? 'bg-white text-neutral-950 scale-[1.025] shadow-[0_14px_32px_-8px_rgba(0,0,0,0.75)] z-10'
                        : 'text-white/88 hover:bg-white/[0.06]'
                    }`}
                  >
                    <span
                      className={`truncate text-xs sm:text-[13px] font-medium ${
                        focused
                          ? isReset
                            ? 'text-rose-600 font-semibold'
                            : 'text-neutral-950 font-semibold'
                          : isReset
                          ? 'text-rose-400'
                          : 'text-white/90'
                      }`}
                    >
                      {item.label[lang]}
                    </span>

                    <div className="flex items-center gap-2 shrink-0 max-w-[46%]">
                      <span
                        dir={item.monoValue ? 'ltr' : undefined}
                        className={`truncate text-[11px] ${
                          item.monoValue ? 'font-mono tabular-nums' : ''
                        } ${focused ? 'text-neutral-600' : 'text-white/50'}`}
                      >
                        {renderValue(item)}
                      </span>
                      {(item.actionType === 'wallpaper' ||
                        item.actionType === 'debugging' ||
                        item.actionType === 'factory-reset') && (
                        <ChevronIcon
                          className={`w-3.5 h-3.5 shrink-0 ${
                            focused ? 'text-neutral-500' : 'text-white/30'
                          }`}
                        />
                      )}
                    </div>
                  </button>
                </React.Fragment>
              );
            })
          )}
        </div>
      </div>

      {/* Safe Reset Confirmation */}
      {showResetConfirm && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/72 backdrop-blur-xl p-4">
          <div className="w-full max-w-sm rounded-[26px] bg-[#1C1C1E]/95 p-6 text-center tvos-glass space-y-4">
            <AlertTriangle className="mx-auto h-9 w-9 text-rose-400 stroke-[1.5]" />
            <div className="space-y-1">
              <h4 className="text-base font-semibold text-white">
                {isAr ? 'إعادة ضبط المصنع' : 'Reset DREAM_TV'}
              </h4>
              <p className="text-xs text-white/55 leading-relaxed">
                {isAr
                  ? 'معاينة آمنة لتوضيح عزل الإجراءات الحساسة داخل نافذة تأكيد واضحة.'
                  : 'Safe preview showing destructive resets separated cleanly behind confirmation.'}
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="w-full rounded-xl bg-white py-2 text-xs font-semibold text-black hover:bg-neutral-200 cursor-pointer"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowResetConfirm(false);
                  onShowToast(isAr ? 'معاينة فقط — لم يتم المسح' : 'Preview only — nothing erased');
                }}
                className="w-full rounded-xl bg-white/[0.08] py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/20 cursor-pointer"
              >
                {isAr ? 'متابعة المعاينة' : 'Continue preview'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
