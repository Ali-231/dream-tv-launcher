import React, { useEffect, useRef, useState } from 'react';
import { Pin, PinOff, Play, Plus, Trash2, X } from 'lucide-react';
import { MEDIA_ITEMS } from '../../data/tvData';
import { Lang, MediaItem, ScreenId, ThemeId, TvApp } from '../../types';
import { TvAppTile } from './TvAppTile';

interface HomeScreenProps {
  theme: ThemeId;
  lang: Lang;
  apps: TvApp[];
  focusZone: 'nav' | 'media' | 'apps';
  focusIndex: number;
  contextMenuApp: TvApp | null;
  contextMenuIndex: number;
  onOpenApp: (app: TvApp) => void;
  onOpenAppMenu: (app: TvApp, idx: number) => void;
  onCloseAppMenu: () => void;
  onSetContextMenuIndex: (idx: number) => void;
  onTogglePinApp: (app: TvApp) => void;
  onDeleteApp: (app: TvApp) => void;
  onOpenAddApp: () => void;
  onResumeMedia: (item: MediaItem) => void;
  onNavigateScreen: (screen: ScreenId) => void;
  onOpenVoice: () => void;
  onSetFocus: (zone: 'nav' | 'media' | 'apps', index: number) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  theme,
  lang,
  apps,
  focusZone,
  focusIndex,
  contextMenuApp,
  contextMenuIndex,
  onOpenApp,
  onOpenAppMenu,
  onCloseAppMenu,
  onSetContextMenuIndex,
  onTogglePinApp,
  onDeleteApp,
  onOpenAddApp,
  onResumeMedia,
  onNavigateScreen,
  onSetFocus,
}) => {
  const isAr = lang === 'ar';
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const mediaMeasureRef = useRef<HTMLDivElement | null>(null);
  const appsMeasureRef = useRef<HTMLDivElement | null>(null);
  const focusedBtnRef = useRef<HTMLButtonElement | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const longPressedIdRef = useRef<string | null>(null);
  const [holdingAppId, setHoldingAppId] = useState<string | null>(null);
  const [layout, setLayout] = useState({
    mediaH: 0,
    appsH: 0,
    viewportH: 0,
    ready: false,
  });

  const focusedApp =
    focusZone === 'apps' && apps.length > 0 ? apps[focusIndex] || apps[0] : null;
  const focusedMedia =
    focusZone === 'media' ? MEDIA_ITEMS[focusIndex] || MEDIA_ITEMS[0] : null;

  const rowCount = Math.ceil(apps.length / 5);
  // Automatically hide the Continue Watching frame when navigating into Apps
  const showContinueWatching = focusZone !== 'apps';

  // Measure element heights once and on resize so we only ever animate GPU translate3d
  useEffect(() => {
    const measure = () => {
      const mediaH = mediaMeasureRef.current?.offsetHeight || 0;
      const appsH = appsMeasureRef.current?.offsetHeight || 0;
      const viewportH = scrollContainerRef.current?.clientHeight || 0;
      if (mediaH > 0) {
        setLayout({ mediaH, appsH, viewportH, ready: true });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (mediaMeasureRef.current) ro.observe(mediaMeasureRef.current);
    if (appsMeasureRef.current) ro.observe(appsMeasureRef.current);
    if (scrollContainerRef.current) ro.observe(scrollContainerRef.current);
    return () => ro.disconnect();
  }, [apps.length]);

  // Smooth scroll without fighting the GPU top-shelf glide transition
  useEffect(() => {
    if (contextMenuApp) return;
    if (focusZone === 'apps' && focusIndex >= 5 && focusedBtnRef.current) {
      focusedBtnRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } else if (scrollContainerRef.current && scrollContainerRef.current.scrollTop > 0) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [focusZone, focusIndex, contextMenuApp]);

  // Clean up any active hold timer on unmount
  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
      }
    };
  }, []);

  const clearHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldingAppId(null);
  };

  const handleTilePointerDown = (app: TvApp, idx: number, e: React.PointerEvent) => {
    // Only trigger hold on primary pointer (mouse left button / touch / pen)
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    longPressedIdRef.current = null;
    clearHold();
    onSetFocus('apps', idx);
    setHoldingAppId(app.id);
    holdTimerRef.current = window.setTimeout(() => {
      longPressedIdRef.current = app.id;
      setHoldingAppId(null);
      onOpenAppMenu(app, idx);
    }, 480);
  };

  const handleTileClick = (app: TvApp) => {
    if (longPressedIdRef.current === app.id) {
      longPressedIdRef.current = null;
      return;
    }
    onOpenApp(app);
  };

  /* Consistent Apple tvOS Liquid Glass surface language for both frames */
  const glassSheetClass =
    theme === 'glass'
      ? 'bg-white/[0.11] backdrop-blur-2xl tvos-glass ring-1 ring-white/[0.22]'
      : theme === 'cinematic'
      ? 'bg-black/48 backdrop-blur-2xl tvos-glass ring-1 ring-white/[0.14]'
      : 'bg-[#121316]/68 backdrop-blur-xl ring-1 ring-white/[0.12]';

  const contextActions = contextMenuApp
    ? [
        {
          id: 'pin' as const,
          label: contextMenuApp.pinned
            ? isAr
              ? 'إلغاء التثبيت من الأعلى'
              : 'Unpin from Top'
            : isAr
            ? 'تثبيت في أعلى القائمة'
            : 'Pin to Top',
          icon: contextMenuApp.pinned ? PinOff : Pin,
          destructive: false,
          onSelect: () => onTogglePinApp(contextMenuApp),
        },
        {
          id: 'delete' as const,
          label: isAr ? 'حذف التطبيق' : 'Delete App',
          icon: Trash2,
          destructive: true,
          onSelect: () => onDeleteApp(contextMenuApp),
        },
        {
          id: 'cancel' as const,
          label: isAr ? 'إلغاء' : 'Cancel',
          icon: X,
          destructive: false,
          onSelect: onCloseAppMenu,
        },
      ]
    : [];

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden px-6 sm:px-10 pb-4 sm:pb-5 pt-11 sm:pt-12">
      {/* Centered minimalist navigation floating above wallpaper */}
      <div className="relative z-20 flex items-center justify-center pb-3 shrink-0">
        <nav
          aria-label={isAr ? 'شريط تنقل التلفاز' : 'TV navigation'}
          className="inline-flex items-center gap-6 sm:gap-8 text-[11px] sm:text-xs font-medium"
        >
          {(
            [
              { id: 'home', label: isAr ? 'الرئيسية' : 'Home', active: true },
              { id: 'settings', label: isAr ? 'الإعدادات' : 'Settings', active: false },
              { id: 'debugging', label: isAr ? 'التصحيح' : 'Debugging', active: false },
            ] as { id: ScreenId; label: string; active: boolean }[]
          ).map((item, idx) => {
            const focused = focusZone === 'nav' && focusIndex === idx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateScreen(item.id)}
                onMouseEnter={() => onSetFocus('nav', idx)}
                className={`relative py-1 transition-all duration-150 whitespace-nowrap cursor-pointer drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)] ${
                  focused
                    ? 'text-white scale-105'
                    : item.active
                    ? 'text-white'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                {item.label}
                {(item.active || focused) && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full transition-colors ${
                      focused ? 'bg-white' : 'bg-white/65'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Scrollable Main Stage — zero layout reflow, pure GPU translate3d choreography */}
      <div
        ref={scrollContainerRef}
        className="studio-scroll relative z-10 flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-1.5 pt-2.5 pb-4"
      >
        {(() => {
          const gap = 14;
          const fallbackMediaH = 142;
          const mediaH = layout.mediaH || fallbackMediaH;
          const combinedH = mediaH + gap + layout.appsH;
          const usableH = Math.max(0, layout.viewportH - 16);
          const baseTop =
            layout.appsH > 0 && combinedH < usableH
              ? Math.round((usableH - combinedH) / 2)
              : 0;
          const appsTopWhenHidden =
            layout.appsH > 0 && layout.appsH < usableH
              ? Math.round((usableH - layout.appsH) / 2)
              : 0;
          const appsOffsetY = showContinueWatching
            ? baseTop + mediaH + gap
            : appsTopWhenHidden;
          const shelfOffsetY = showContinueWatching ? baseTop : baseTop - 28;
          const motionReady = layout.ready;

          return (
            <div className="relative w-full">
              {/* Continue Watching Frame — constant dimensions, slides & fades on GPU compositor */}
              <div
                ref={mediaMeasureRef}
                aria-hidden={!showContinueWatching}
                style={{
                  transform: `translate3d(0, ${shelfOffsetY}px, 0) scale(${
                    showContinueWatching ? 1 : 0.965
                  })`,
                  opacity: showContinueWatching ? 1 : 0,
                  pointerEvents: showContinueWatching ? 'auto' : 'none',
                }}
                className={`absolute inset-x-0 top-0 z-10 ${
                  motionReady ? 'tvos-shelf-glide' : ''
                }`}
              >
                <div
                  className={`w-full rounded-[24px] sm:rounded-[26px] px-4 pt-3 pb-3 sm:px-5 sm:pt-3.5 sm:pb-3.5 ${glassSheetClass}`}
                >
                  <div className="flex items-center justify-between pb-2">
                    <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.01em] text-white/85">
                      {isAr ? 'أكمل المشاهدة' : 'Continue Watching'}
                    </span>
                    <span className="text-[9px] sm:text-[10px] text-white/45">
                      {isAr ? 'اضغط ↓ للانتقال للتطبيقات' : 'Press ↓ for apps'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
                    {MEDIA_ITEMS.map((item, idx) => {
                      const focused = focusZone === 'media' && focusIndex === idx;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onResumeMedia(item)}
                          onMouseEnter={() => onSetFocus('media', idx)}
                          className={`group flex flex-col text-start focus:outline-none cursor-pointer transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            focused ? 'scale-[1.045] z-10' : 'scale-100 hover:scale-[1.02]'
                          }`}
                        >
                          <div
                            className={`relative aspect-video w-full overflow-hidden rounded-[12px] sm:rounded-[14px] bg-neutral-900 transition-all duration-200 ${
                              focused
                                ? 'tvos-tile-focus'
                                : 'ring-1 ring-white/[0.14] opacity-90 group-hover:opacity-100'
                            }`}
                          >
                            <img
                              src={item.imageUrl}
                              alt={item.title[lang]}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/15 to-transparent" />

                            {/* Subtle play cue on focused card */}
                            {focused && (
                              <div className="absolute end-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-white/92 text-black shadow-md">
                                <Play className="w-2.5 h-2.5 fill-current" />
                              </div>
                            )}

                            <div className="absolute inset-x-2.5 bottom-2 flex items-end justify-between gap-2">
                              <span className="truncate text-[10px] sm:text-[11px] font-semibold text-white">
                                {item.title[lang]}
                              </span>
                              <span className="shrink-0 font-mono text-[9px] text-white/75 tabular-nums">
                                {item.duration}
                              </span>
                            </div>

                            {/* Minimal Apple TV progress bar */}
                            <div className="absolute inset-x-0 bottom-0 h-[2.5px] bg-white/22">
                              <div
                                className="h-full bg-white"
                                style={{ width: `${item.progress}%` }}
                              />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Unified frosted Liquid Glass backdrop behind ALL apps — glides seamlessly on GPU */}
              <div
                ref={appsMeasureRef}
                style={{
                  transform: `translate3d(0, ${appsOffsetY}px, 0)`,
                }}
                className={`relative z-20 w-full rounded-[26px] sm:rounded-[30px] p-3.5 sm:p-5 ${glassSheetClass} ${
                  motionReady ? 'tvos-apps-glide' : ''
                }`}
              >
                {apps.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
                    <p className="text-xs sm:text-sm font-medium text-white/75">
                      {isAr ? 'لا توجد تطبيقات على الشاشة حالياً' : 'No apps on your screen'}
                    </p>
                    <button
                      type="button"
                      onClick={onOpenAddApp}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black shadow-md hover:bg-white/90 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isAr ? 'إضافة تطبيق' : 'Add App'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-5 gap-x-3.5 gap-y-2.5 sm:gap-x-4 sm:gap-y-3.5">
                    {apps.map((app, idx) => {
                      const focused =
                        focusZone === 'apps' && focusIndex === idx && !contextMenuApp;
                      const holding = holdingAppId === app.id;
                      return (
                        <button
                          key={app.id}
                          ref={focused ? focusedBtnRef : null}
                          type="button"
                          onPointerDown={(e) => handleTilePointerDown(app, idx, e)}
                          onPointerUp={clearHold}
                          onPointerLeave={clearHold}
                          onPointerCancel={clearHold}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            clearHold();
                            onOpenAppMenu(app, idx);
                          }}
                          onClick={() => handleTileClick(app)}
                          onMouseEnter={() => {
                            if (!contextMenuApp) onSetFocus('apps', idx);
                          }}
                          className={`group flex flex-col items-center focus:outline-none cursor-pointer select-none transition-transform ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            holding
                              ? 'scale-[0.93] duration-300 z-20'
                              : focused
                              ? 'scale-[1.08] -translate-y-0.5 duration-200 z-20'
                              : 'scale-100 hover:scale-[1.03] duration-200'
                          }`}
                        >
                          <TvAppTile app={app} theme={theme} focused={focused} />
                          <span
                            className={`mt-1.5 max-w-full truncate text-[9px] sm:text-[11px] font-medium tracking-[0.01em] transition-colors duration-150 ${
                              focused
                                ? 'text-white font-semibold'
                                : 'text-white/70 group-hover:text-white/95'
                            }`}
                          >
                            {app.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </div>

      {/* Quiet contextual bottom hint */}
      <div className="relative z-10 flex items-center justify-center gap-2 pt-2 text-[10px] sm:text-[11px] text-white/60 drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)] shrink-0">
        {focusedMedia ? (
          <>
            <span className="font-medium text-white/90">{focusedMedia.title[lang]}</span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span>{focusedMedia.subtitle[lang]}</span>
            <span aria-hidden="true" className="hidden sm:inline text-white/35">·</span>
            <span className="hidden sm:inline tabular-nums">{focusedMedia.progress}%</span>
          </>
        ) : focusedApp ? (
          <>
            <span className="font-medium text-white/90">{focusedApp.name}</span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span>{focusedApp.category[lang]}</span>
            <span aria-hidden="true" className="hidden sm:inline text-white/35">·</span>
            <span className="hidden sm:inline">
              {isAr ? 'اضغط مطوّلاً للتثبيت أو الحذف' : 'Hold to pin or delete'}
            </span>
          </>
        ) : (
          <span className="tabular-nums">
            {isAr
              ? `${apps.length} تطبيق · ${rowCount} صفوف`
              : `${apps.length} apps · ${rowCount} rows`}
          </span>
        )}
      </div>

      {/* Apple tvOS Long-Press App Context Menu Overlay */}
      {contextMenuApp && (
        <div
          className="absolute inset-0 z-40 flex items-center justify-center bg-black/58 backdrop-blur-md p-4 tv-screen-enter"
          onClick={onCloseAppMenu}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isAr ? `خيارات ${contextMenuApp.name}` : `${contextMenuApp.name} options`}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[300px] sm:max-w-[320px] rounded-[26px] bg-[#18191D]/92 backdrop-blur-2xl p-4 sm:p-5 ring-1 ring-white/[0.18] shadow-[0_28px_70px_rgba(0,0,0,0.65)]"
          >
            {/* App identity header */}
            <div className="flex items-center gap-3.5 pb-4 mb-3 border-b border-white/[0.1]">
              <div className="w-[74px] shrink-0">
                <TvAppTile app={contextMenuApp} theme={theme} focused={false} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm sm:text-[15px] font-semibold text-white">
                  {contextMenuApp.name}
                </h3>
                <p className="truncate text-[10px] sm:text-[11px] text-white/55">
                  {contextMenuApp.category[lang]}
                  {contextMenuApp.pinned
                    ? isAr
                      ? ' · مثبّت'
                      : ' · Pinned'
                    : ''}
                </p>
              </div>
            </div>

            {/* Action rows with pure-white tvOS floating focus */}
            <div className="flex flex-col gap-1.5">
              {contextActions.map((act, idx) => {
                const Icon = act.icon;
                const active = contextMenuIndex === idx;
                return (
                  <button
                    key={act.id}
                    type="button"
                    onMouseEnter={() => onSetContextMenuIndex(idx)}
                    onClick={act.onSelect}
                    className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-start text-xs sm:text-[13px] font-medium transition-all duration-150 cursor-pointer ${
                      active
                        ? act.destructive
                          ? 'bg-rose-500 text-white scale-[1.02] shadow-lg'
                          : 'bg-white text-neutral-950 scale-[1.02] shadow-lg font-semibold'
                        : act.destructive
                        ? 'text-rose-400 hover:bg-rose-500/15'
                        : 'text-white/85 hover:bg-white/[0.08]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{act.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
