import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Columns2, Globe, Minus, Plus, Star, Terminal } from 'lucide-react';
import { AdbGuideDrawer } from './components/AdbGuideDrawer';
import { AddAppModal } from './components/AddAppModal';
import { CompareModal } from './components/CompareModal';
import { RemoteAction, RemoteControl } from './components/RemoteControl';
import { StudioHeader } from './components/StudioHeader';
import { ActiveAppOverlay } from './components/tv/ActiveAppOverlay';
import { AppSwitcherOverlay } from './components/tv/AppSwitcherOverlay';
import { DebuggingScreen } from './components/tv/DebuggingScreen';
import { HomeScreen } from './components/tv/HomeScreen';
import { SettingsScreen } from './components/tv/SettingsScreen';
import { TvFrame } from './components/tv/TvFrame';
import {
  ALL_TV_APPS,
  DEVICE_SETTINGS,
  DREAM_TV_DEFAULTS,
  INITIAL_PAIRED_DEVICES,
  MEDIA_ITEMS,
  THEME_SPECS,
  TV_APPS,
  TV_CHANNELS,
  TV_WALLPAPERS,
  UI_COPY,
} from './data/tvData';
import { Lang, MediaItem, PairedDevice, ScreenId, ThemeId, TvApp, TvWallpaper } from './types';

const STORAGE_KEY = 'dream_tv_studio_prefs_v1';

interface StoredPrefs {
  theme?: ThemeId;
  lang?: Lang;
  favoriteTheme?: ThemeId | null;
  wallpaperId?: string;
  ip?: string;
  port?: string;
  apps?: TvApp[];
}

function loadPrefs(): StoredPrefs {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as StoredPrefs;
  } catch {
    // Ignore storage errors
  }
  return {};
}

function generatePairingCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

const GENERATED_PALETTE = [
  '#2563EB',
  '#0D9488',
  '#7C3AED',
  '#DC2626',
  '#EA580C',
  '#D97706',
  '#15803D',
  '#0284C7',
  '#4F46E5',
  '#475569',
];

const GENERATED_PREFIXES = [
  { name: 'Cinema', cat: { ar: 'أفلام', en: 'Movies' } },
  { name: 'Live TV', cat: { ar: 'بث مباشر', en: 'Live TV' } },
  { name: 'Stream', cat: { ar: 'مسلسلات', en: 'Streaming' } },
  { name: 'Music', cat: { ar: 'موسيقى', en: 'Music' } },
  { name: 'Sports', cat: { ar: 'رياضة', en: 'Sports' } },
];

function createGeneratedApp(seqNumber: number): TvApp {
  const preset = GENERATED_PREFIXES[seqNumber % GENERATED_PREFIXES.length];
  const colorHex = GENERATED_PALETTE[seqNumber % GENERATED_PALETTE.length];
  return {
    id: `auto-${Date.now()}-${seqNumber}-${Math.random().toString(36).slice(2, 5)}`,
    name: `${preset.name} ${seqNumber}`,
    category: preset.cat,
    iconKey: 'custom',
    colorHex,
    monogram: `${preset.name[0]}${seqNumber}`,
    installedNote: { ar: 'تطبيق إضافي', en: 'Extra app' },
  };
}

export default function App() {
  const initial = loadPrefs();
  const [theme, setTheme] = useState<ThemeId>(initial.theme || 'glass');
  const [screen, setScreen] = useState<ScreenId>('home');
  const [lang, setLang] = useState<Lang>(initial.lang || 'ar');
  const [favoriteTheme, setFavoriteTheme] = useState<ThemeId | null>(initial.favoriteTheme || null);

  // TV State
  const [wirelessEnabled, setWirelessEnabled] = useState(true);
  const [ip, setIp] = useState(initial.ip || DREAM_TV_DEFAULTS.ip);
  const [port, setPort] = useState(initial.port || DREAM_TV_DEFAULTS.port);
  const [pairingPort, setPairingPort] = useState('37219');
  const [pairingCode, setPairingCode] = useState('482916');
  const [pairedDevices, setPairedDevices] = useState<PairedDevice[]>(INITIAL_PAIRED_DEVICES);
  const [installedApps, setInstalledApps] = useState<TvApp[]>(() =>
    Array.isArray(initial.apps) ? initial.apps : TV_APPS
  );
  const [wallpaperId, setWallpaperId] = useState<string>(initial.wallpaperId || TV_WALLPAPERS[0].id);
  const [wallpaperPickerOpen, setWallpaperPickerOpen] = useState(false);
  const activeWallpaper: TvWallpaper =
    TV_WALLPAPERS.find((w) => w.id === wallpaperId) || TV_WALLPAPERS[0];

  // Focus State for D-Pad navigation (defaults to Continue Watching row above apps)
  const [homeFocusZone, setHomeFocusZone] = useState<'nav' | 'media' | 'apps'>('media');
  const [homeFocusIndex, setHomeFocusIndex] = useState(0);
  const [settingsFocusIndex, setSettingsFocusIndex] = useState(0);
  const [debugFocusIndex, setDebugFocusIndex] = useState(1);

  // App Long-Press Context Menu State
  const [contextMenuAppId, setContextMenuAppId] = useState<string | null>(null);
  const [contextMenuIndex, setContextMenuIndex] = useState(0);
  const contextMenuApp = contextMenuAppId
    ? installedApps.find((a) => a.id === contextMenuAppId) || null
    : null;

  // Instant App Switcher & Active Running App State (switch apps without going Home!)
  const [recentAppIds, setRecentAppIds] = useState<string[]>(() =>
    TV_APPS.slice(0, 4).map((a) => a.id)
  );
  const [activeAppId, setActiveAppId] = useState<string | null>(null);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [switcherIndex, setSwitcherIndex] = useState(0);
  const keyHoldHomeTimerRef = useRef<number | null>(null);
  const keyHoldHomeFiredRef = useRef(false);

  const recentApps = recentAppIds
    .map((id) => installedApps.find((a) => a.id === id))
    .filter((a): a is TvApp => Boolean(a));
  const activeApp = activeAppId
    ? installedApps.find((a) => a.id === activeAppId) || null
    : null;

  // Drawers / Modals / Toast
  const [compareOpen, setCompareOpen] = useState(false);
  const [adbOpen, setAdbOpen] = useState(false);
  const [addAppOpen, setAddAppOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [lastKey, setLastKey] = useState<string | null>(null);

  // Volume & Live Channel State
  const [volume, setVolume] = useState(65);
  const [muted, setMuted] = useState(false);
  const [channelIndex, setChannelIndex] = useState(0);
  const [volumeHudTick, setVolumeHudTick] = useState(0);
  const [channelHudTick, setChannelHudTick] = useState(0);
  const [showVolumeHud, setShowVolumeHud] = useState(false);
  const [showChannelHud, setShowChannelHud] = useState(false);

  const activeChannel = TV_CHANNELS[channelIndex] || TV_CHANNELS[0];

  const isAr = lang === 'ar';
  const activeSpec = THEME_SPECS[theme];

  // Persist user preferences & unlimited installed apps in localStorage
  useEffect(() => {
    try {
      const payload: StoredPrefs = {
        theme,
        lang,
        favoriteTheme,
        wallpaperId,
        ip,
        port,
        apps: installedApps,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }, [theme, lang, favoriteTheme, wallpaperId, ip, port, installedApps]);

  // Keep document lang & dir synced for proper studio RTL/LTR typography
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (volumeHudTick === 0) return;
    setShowVolumeHud(true);
    const t = window.setTimeout(() => setShowVolumeHud(false), 2200);
    return () => window.clearTimeout(t);
  }, [volumeHudTick]);

  useEffect(() => {
    if (channelHudTick === 0) return;
    setShowChannelHud(true);
    const t = window.setTimeout(() => setShowChannelHud(false), 2800);
    return () => window.clearTimeout(t);
  }, [channelHudTick]);

  const handleOpenApp = useCallback(
    (app: TvApp) => {
      setActiveAppId(app.id);
      setSwitcherOpen(false);
      setRecentAppIds((prev) => [app.id, ...prev.filter((id) => id !== app.id)].slice(0, 12));
      showToast(isAr ? `تشغيل ${app.name}` : `Running ${app.name}`);
    },
    [isAr, showToast]
  );

  const handleOpenSwitcher = useCallback(() => {
    setVoiceOpen(false);
    setContextMenuAppId(null);
    setSwitcherIndex(0);
    setSwitcherOpen((v) => !v);
  }, []);

  const handleCloseRecentApp = useCallback(
    (app: TvApp) => {
      setRecentAppIds((prev) => {
        const next = prev.filter((id) => id !== app.id);
        setSwitcherIndex((i) => Math.max(0, Math.min(i, next.length - 1)));
        return next;
      });
      if (activeAppId === app.id) {
        setActiveAppId(null);
      }
      showToast(
        isAr ? `تم إغلاق ${app.name} وتوفير الذاكرة` : `Closed ${app.name} · RAM freed`
      );
    },
    [activeAppId, isAr, showToast]
  );

  const handleCloseAllRecentApps = useCallback(() => {
    setRecentAppIds([]);
    setActiveAppId(null);
    setSwitcherIndex(0);
    showToast(
      isAr ? 'تم إغلاق جميع التطبيقات وتحرير الذاكرة' : 'All background apps closed'
    );
  }, [isAr, showToast]);

  const handleOpenAppMenu = useCallback((app: TvApp, idx: number) => {
    setHomeFocusZone('apps');
    setHomeFocusIndex(idx);
    setContextMenuAppId(app.id);
    setContextMenuIndex(0);
  }, []);

  const handleCloseAppMenu = useCallback(() => {
    setContextMenuAppId(null);
  }, []);

  const handleTogglePinApp = useCallback(
    (target: TvApp) => {
      const willPin = !target.pinned;
      setInstalledApps((prev) => {
        const updated = { ...target, pinned: willPin };
        const rest = prev.filter((a) => a.id !== target.id);
        if (willPin) {
          // Move pinned app to the very top of the list
          return [updated, ...rest];
        }
        // Move unpinned app just after any remaining pinned apps
        const pinnedCount = rest.filter((a) => a.pinned).length;
        return [...rest.slice(0, pinnedCount), updated, ...rest.slice(pinnedCount)];
      });
      setContextMenuAppId(null);
      if (willPin) {
        setHomeFocusZone('apps');
        setHomeFocusIndex(0);
      }
      showToast(
        willPin
          ? isAr
            ? `تم تثبيت ${target.name} في أعلى القائمة`
            : `Pinned ${target.name} to top`
          : isAr
          ? `تم إلغاء تثبيت ${target.name}`
          : `Unpinned ${target.name}`
      );
    },
    [isAr, showToast]
  );

  const handleDeleteApp = useCallback(
    (target: TvApp) => {
      setInstalledApps((prev) => {
        const next = prev.filter((a) => a.id !== target.id);
        setHomeFocusIndex((i) => Math.max(0, Math.min(i, next.length - 1)));
        return next;
      });
      setRecentAppIds((prev) => prev.filter((id) => id !== target.id));
      if (activeAppId === target.id) setActiveAppId(null);
      setContextMenuAppId(null);
      showToast(isAr ? `تم حذف ${target.name}` : `Deleted ${target.name}`);
    },
    [activeAppId, isAr, showToast]
  );

  const handleAddCustomApp = useCallback(
    (app: TvApp) => {
      setInstalledApps((prev) => [...prev, app]);
      setScreen('home');
      showToast(isAr ? `تمت إضافة ${app.name}` : `Added ${app.name}`);
    },
    [isAr, showToast]
  );

  const handleAddBatchApps = useCallback(() => {
    setInstalledApps((prev) => {
      const existingIds = new Set(prev.map((a) => a.id));
      const availableCatalog = ALL_TV_APPS.filter((a) => !existingIds.has(a.id));
      const toAdd: TvApp[] = availableCatalog.slice(0, 5);
      let seq = prev.length + toAdd.length + 1;
      while (toAdd.length < 5) {
        toAdd.push(createGeneratedApp(seq));
        seq += 1;
      }
      const next = [...prev, ...toAdd];
      showToast(
        isAr
          ? `توسّع اللوح الزجاجي إلى ${next.length} تطبيق`
          : `Glass sheet expanded to ${next.length} apps`
      );
      return next;
    });
    setScreen('home');
  }, [isAr, showToast]);

  const handleTrimBatchApps = useCallback(() => {
    setInstalledApps((prev) => {
      if (prev.length <= 5) return prev;
      const next = prev.slice(0, Math.max(5, prev.length - 5));
      setHomeFocusIndex((i) => Math.max(0, Math.min(i, next.length - 1)));
      showToast(
        isAr
          ? `${next.length} تطبيقات داخل اللوح الزجاجي`
          : `${next.length} apps in glass sheet`
      );
      return next;
    });
    setScreen('home');
  }, [isAr, showToast]);

  // Unified D-Pad remote action handler (respects RTL arrow flipping!)
  const handleRemoteAction = useCallback(
    (action: RemoteAction) => {
      setLastKey(action.toUpperCase());

      if (action === 'home') {
        setSwitcherOpen(false);
        setActiveAppId(null);
        setScreen('home');
        setHomeFocusZone('media');
        setHomeFocusIndex(0);
        return;
      }
      if (action === 'settings') {
        setSwitcherOpen(false);
        setActiveAppId(null);
        setScreen('settings');
        return;
      }
      if (action === 'volUp') {
        setMuted(false);
        setVolume((v) => Math.min(100, v + 5));
        setVolumeHudTick((n) => n + 1);
        return;
      }
      if (action === 'volDown') {
        setVolume((v) => Math.max(0, v - 5));
        setMuted(false);
        setVolumeHudTick((n) => n + 1);
        return;
      }
      if (action === 'mute') {
        setMuted((m) => !m);
        setVolumeHudTick((n) => n + 1);
        return;
      }
      if (action === 'chUp') {
        setChannelIndex((idx) => (idx + 1) % TV_CHANNELS.length);
        setChannelHudTick((n) => n + 1);
        return;
      }
      if (action === 'chDown') {
        setChannelIndex((idx) => (idx - 1 + TV_CHANNELS.length) % TV_CHANNELS.length);
        setChannelHudTick((n) => n + 1);
        return;
      }
      if (action === 'voice') {
        setVoiceOpen((v) => !v);
        return;
      }
      if (action === 'switcher') {
        setVoiceOpen(false);
        setContextMenuAppId(null);
        setSwitcherIndex(0);
        setSwitcherOpen((v) => !v);
        return;
      }
      if (action === 'back') {
        if (switcherOpen) return setSwitcherOpen(false);
        if (activeAppId) return setActiveAppId(null);
        if (contextMenuApp) return setContextMenuAppId(null);
        if (addAppOpen) return setAddAppOpen(false);
        if (voiceOpen) return setVoiceOpen(false);
        if (compareOpen) return setCompareOpen(false);
        if (adbOpen) return setAdbOpen(false);
        if (screen === 'settings' && wallpaperPickerOpen) return setWallpaperPickerOpen(false);
        if (screen === 'debugging') setScreen('settings');
        else if (screen === 'settings') setScreen('home');
        return;
      }

      // Normalize left/right to logical prev/next based on reading direction
      const prev = isAr ? action === 'right' : action === 'left';
      const next = isAr ? action === 'left' : action === 'right';

      // Intercept D-Pad when Apple TV App Switcher is open
      if (switcherOpen) {
        if (recentApps.length === 0) return;
        if (prev) setSwitcherIndex((i) => Math.max(0, i - 1));
        if (next) setSwitcherIndex((i) => Math.min(recentApps.length - 1, i + 1));
        if (action === 'up') {
          const target = recentApps[switcherIndex];
          if (target) handleCloseRecentApp(target);
        }
        if (action === 'ok') {
          const target = recentApps[switcherIndex];
          if (target) handleOpenApp(target);
        }
        return;
      }

      if (screen === 'home') {
        // Intercept D-Pad when long-press app context menu is open
        if (contextMenuApp) {
          if (action === 'up') setContextMenuIndex((i) => Math.max(0, i - 1));
          if (action === 'down') setContextMenuIndex((i) => Math.min(2, i + 1));
          if (action === 'ok') {
            if (contextMenuIndex === 0) handleTogglePinApp(contextMenuApp);
            else if (contextMenuIndex === 1) handleDeleteApp(contextMenuApp);
            else handleCloseAppMenu();
          }
          return;
        }

        const cols = 5;
        const total = installedApps.length;

        if (homeFocusZone === 'media') {
          if (prev) setHomeFocusIndex((i) => Math.max(0, i - 1));
          if (next) setHomeFocusIndex((i) => Math.min(MEDIA_ITEMS.length - 1, i + 1));
          if (action === 'up') {
            setHomeFocusZone('nav');
            setHomeFocusIndex(0);
          }
          if (action === 'down') {
            // Moves into Apps — Continue Watching frame auto-hides fluidly!
            setHomeFocusZone('apps');
            setHomeFocusIndex(0);
          }
          if (action === 'ok') {
            const item = MEDIA_ITEMS[homeFocusIndex] || MEDIA_ITEMS[0];
            showToast(
              isAr
                ? `متابعة «${item.title.ar}» · ${item.format}`
                : `Resuming "${item.title.en}" · ${item.format}`
            );
          }
        } else if (homeFocusZone === 'apps') {
          if (total === 0) {
            if (action === 'up') {
              setHomeFocusZone('media');
              setHomeFocusIndex(0);
            }
            return;
          }
          if (prev) setHomeFocusIndex((i) => Math.max(0, i - 1));
          if (next) setHomeFocusIndex((i) => Math.min(total - 1, i + 1));
          if (action === 'up') {
            if (homeFocusIndex >= cols) {
              setHomeFocusIndex((i) => i - cols);
            } else {
              // Returning above Row 1 reveals the Continue Watching frame again!
              setHomeFocusZone('media');
              setHomeFocusIndex(0);
            }
          }
          if (action === 'down') {
            if (homeFocusIndex + cols < total) {
              setHomeFocusIndex((i) => i + cols);
            }
          }
          if (action === 'ok') {
            const targetApp = installedApps[homeFocusIndex];
            if (targetApp) handleOpenApp(targetApp);
          }
        } else if (homeFocusZone === 'nav') {
          if (prev) setHomeFocusIndex((i) => Math.max(0, i - 1));
          if (next) setHomeFocusIndex((i) => Math.min(2, i + 1));
          if (action === 'down') {
            setHomeFocusZone('media');
            setHomeFocusIndex(0);
          }
          if (action === 'ok') {
            if (homeFocusIndex === 0) {
              setScreen('home');
              setHomeFocusZone('media');
              setHomeFocusIndex(0);
            }
            if (homeFocusIndex === 1) setScreen('settings');
            if (homeFocusIndex === 2) setScreen('debugging');
          }
        }
        return;
      }

      if (screen === 'settings') {
        if (wallpaperPickerOpen) {
          const idx = Math.max(0, TV_WALLPAPERS.findIndex((w) => w.id === wallpaperId));
          const cols = 5;
          if (prev) setWallpaperId(TV_WALLPAPERS[Math.max(0, idx - 1)].id);
          if (next) setWallpaperId(TV_WALLPAPERS[Math.min(TV_WALLPAPERS.length - 1, idx + 1)].id);
          if (action === 'up' && idx >= cols) setWallpaperId(TV_WALLPAPERS[idx - cols].id);
          if (action === 'down' && idx + cols < TV_WALLPAPERS.length) setWallpaperId(TV_WALLPAPERS[idx + cols].id);
          if (action === 'ok') {
            setWallpaperPickerOpen(false);
            showToast(isAr ? `تم تطبيق «${activeWallpaper.name.ar}»` : `Applied "${activeWallpaper.name.en}"`);
          }
          return;
        }
        if (action === 'up') setSettingsFocusIndex((i) => Math.max(0, i - 1));
        if (action === 'down') setSettingsFocusIndex((i) => Math.min(DEVICE_SETTINGS.length - 1, i + 1));
        if (action === 'ok') {
          const item = DEVICE_SETTINGS[settingsFocusIndex];
          if (item?.actionType === 'wallpaper') setWallpaperPickerOpen(true);
          else if (item?.actionType === 'debugging') setScreen('debugging');
          else if (item) showToast(item.label[lang]);
        }
        return;
      }

      if (screen === 'debugging') {
        if (prev) setDebugFocusIndex((i) => Math.max(0, i - 1));
        if (next) setDebugFocusIndex((i) => Math.min(3, i + 1));
        if (action === 'up') setDebugFocusIndex(wirelessEnabled ? 1 : 0);
        if (action === 'down') setDebugFocusIndex(2);
        if (action === 'ok') {
          if (debugFocusIndex === 0) setWirelessEnabled(false);
          if (debugFocusIndex === 1) setWirelessEnabled(true);
          if (debugFocusIndex === 2 && wirelessEnabled) {
            showToast(isAr ? `تم نسخ ${ip}:${port}` : `Copied ${ip}:${port}`);
          }
          if (debugFocusIndex === 3 && wirelessEnabled) {
            setAdbOpen(true);
          }
        }
      }
    },
    [
      activeAppId,
      adbOpen,
      addAppOpen,
      compareOpen,
      contextMenuApp,
      contextMenuIndex,
      debugFocusIndex,
      handleCloseAppMenu,
      handleCloseRecentApp,
      handleDeleteApp,
      handleOpenApp,
      handleTogglePinApp,
      homeFocusIndex,
      homeFocusZone,
      installedApps,
      ip,
      isAr,
      lang,
      port,
      recentApps,
      screen,
      settingsFocusIndex,
      switcherIndex,
      switcherOpen,
      activeWallpaper.name.ar,
      activeWallpaper.name.en,
      showToast,
      voiceOpen,
      wallpaperId,
      wallpaperPickerOpen,
      wirelessEnabled,
    ]
  );

  // Natural Arabic/English voice command parser
  const handleVoiceCommand = useCallback(
    (rawText: string) => {
      const q = rawText.trim().toLowerCase();
      setVoiceOpen(false);
      setLastKey('VOICE');

      if (q.includes('youtube') || q.includes('يوتيوب')) {
        showToast(isAr ? 'تم تنفيذ الأمر الصوتي: فتح YouTube' : 'Voice: Opening YouTube');
        return;
      }
      if (q.includes('downloader') || q.includes('داونلودر') || q.includes('تنزيل')) {
        showToast(isAr ? 'تم تنفيذ الأمر الصوتي: فتح Downloader' : 'Voice: Opening Downloader');
        return;
      }
      if (q.includes('wave') || q.includes('موجة') || q.includes('ويف')) {
        showToast(isAr ? 'تم تنفيذ الأمر الصوتي: فتح Wave TV' : 'Voice: Opening Wave TV');
        return;
      }
      if (q.includes('mute') || q.includes('اكتم') || q.includes('كتم') || q.includes('صامت')) {
        setMuted(true);
        setVolumeHudTick((n) => n + 1);
        return;
      }
      if (q.includes('unmute') || q.includes('شغل الصوت') || q.includes('إلغاء الكتم')) {
        setMuted(false);
        setVolumeHudTick((n) => n + 1);
        return;
      }
      if (q.includes('volume up') || q.includes('louder') || q.includes('ارفع') || q.includes('زود') || q.includes('اعلى')) {
        setMuted(false);
        setVolume((v) => Math.min(100, v + 10));
        setVolumeHudTick((n) => n + 1);
        return;
      }
      if (q.includes('volume down') || q.includes('quieter') || q.includes('اخفض') || q.includes('وطي') || q.includes('نقص')) {
        setVolume((v) => Math.max(0, v - 10));
        setMuted(false);
        setVolumeHudTick((n) => n + 1);
        return;
      }
      if (q.includes('next channel') || q.includes('التالية') || q.includes('بعدها')) {
        setChannelIndex((idx) => (idx + 1) % TV_CHANNELS.length);
        setChannelHudTick((n) => n + 1);
        return;
      }
      if (q.includes('previous') || q.includes('السابقة') || q.includes('قبلها')) {
        setChannelIndex((idx) => (idx - 1 + TV_CHANNELS.length) % TV_CHANNELS.length);
        setChannelHudTick((n) => n + 1);
        return;
      }
      if (q.includes('wallpaper') || q.includes('background') || q.includes('خلفية') || q.includes('خلفيات')) {
        setScreen('settings');
        setWallpaperPickerOpen(true);
        showToast(isAr ? 'فتح معرض الخلفيات السينمائية' : 'Opening wallpapers');
        return;
      }
      if (q.includes('settings') || q.includes('إعدادات') || q.includes('اعدادات') || q.includes('ضبط')) {
        setScreen('settings');
        showToast(isAr ? 'فتح الإعدادات' : 'Opening Settings');
        return;
      }
      if (q.includes('debug') || q.includes('adb') || q.includes('تصحيح') || q.includes('اقتران')) {
        setScreen('debugging');
        showToast(isAr ? 'فتح تصحيح الأخطاء اللاسلكي' : 'Opening Wireless debugging');
        return;
      }
      if (q.includes('switch') || q.includes('recent') || q.includes('مبدل') || q.includes('تبديل') || q.includes('المفتوحة')) {
        setSwitcherIndex(0);
        setSwitcherOpen(true);
        showToast(isAr ? 'فتح مبدّل التطبيقات' : 'Opening App Switcher');
        return;
      }
      if (q.includes('home') || q.includes('منزل') || q.includes('رئيسية') || q.includes('ارجع')) {
        setActiveAppId(null);
        setSwitcherOpen(false);
        setScreen('home');
        showToast(isAr ? 'العودة للشاشة الرئيسية' : 'Returned Home');
        return;
      }
      showToast(isAr ? `أمر صوتي: «${rawText}»` : `Voice command: "${rawText}"`);
    },
    [isAr, showToast]
  );

  // Global keyboard shortcuts for TV remote navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        e.preventDefault();
        handleRemoteAction('back');
        return;
      }
      if (compareOpen || adbOpen || addAppOpen) return;

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleRemoteAction('up');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleRemoteAction('down');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleRemoteAction('left');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleRemoteAction('right');
      } else if (e.key === 'Enter' && tag !== 'BUTTON' && tag !== 'A') {
        e.preventDefault();
        handleRemoteAction('ok');
      } else if (e.key === '+' || e.key === '=' || e.key === 'AudioVolumeUp') {
        e.preventDefault();
        handleRemoteAction('volUp');
      } else if (e.key === '-' || e.key === '_' || e.key === 'AudioVolumeDown') {
        e.preventDefault();
        handleRemoteAction('volDown');
      } else if (e.key.toLowerCase() === 'm' || e.key === 'AudioVolumeMute') {
        e.preventDefault();
        handleRemoteAction('mute');
      } else if (e.key === 'PageUp') {
        e.preventDefault();
        handleRemoteAction('chUp');
      } else if (e.key === 'PageDown') {
        e.preventDefault();
        handleRemoteAction('chDown');
      } else if (e.key.toLowerCase() === 'h') {
        e.preventDefault();
        if (e.repeat) return;
        keyHoldHomeFiredRef.current = false;
        if (keyHoldHomeTimerRef.current !== null) {
          window.clearTimeout(keyHoldHomeTimerRef.current);
        }
        keyHoldHomeTimerRef.current = window.setTimeout(() => {
          keyHoldHomeFiredRef.current = true;
          handleRemoteAction('switcher');
        }, 1000);
      } else if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleRemoteAction('settings');
      } else if (e.key === 'Tab') {
        e.preventDefault();
        handleOpenSwitcher();
      } else if (e.key.toLowerCase() === 'v') {
        e.preventDefault();
        handleRemoteAction('voice');
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'h') {
        if (keyHoldHomeTimerRef.current !== null) {
          window.clearTimeout(keyHoldHomeTimerRef.current);
          keyHoldHomeTimerRef.current = null;
        }
        if (!keyHoldHomeFiredRef.current) {
          handleRemoteAction('home');
        }
        keyHoldHomeFiredRef.current = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      if (keyHoldHomeTimerRef.current !== null) {
        window.clearTimeout(keyHoldHomeTimerRef.current);
      }
    };
  }, [adbOpen, addAppOpen, compareOpen, handleOpenSwitcher, handleRemoteAction]);

  const handleRemoteOkLongPress = useCallback(() => {
    if (screen === 'home' && homeFocusZone === 'apps' && installedApps.length > 0 && !contextMenuApp) {
      const targetApp = installedApps[homeFocusIndex] || installedApps[0];
      if (targetApp) {
        handleOpenAppMenu(targetApp, Math.min(homeFocusIndex, installedApps.length - 1));
      }
    }
  }, [contextMenuApp, handleOpenAppMenu, homeFocusIndex, homeFocusZone, installedApps, screen]);

  const handleToggleWireless = (enabled: boolean) => {
    setWirelessEnabled(enabled);
    showToast(
      enabled
        ? isAr
          ? 'تم تفعيل تصحيح الأخطاء اللاسلكي'
          : 'Wireless debugging enabled'
        : isAr
        ? 'تم إيقاف تصحيح الأخطاء اللاسلكي'
        : 'Wireless debugging disabled'
    );
  };

  const handleRegeneratePairing = () => {
    setPairingCode(generatePairingCode());
    setPairingPort(String(Math.floor(35000 + Math.random() * 12000)));
  };

  const handleAddPairedDevice = (name: string) => {
    setPairedDevices((prev) => [
      {
        id: `dev-${Date.now()}`,
        name,
        lastConnected: { ar: 'اقترن الآن · Wi-Fi', en: 'Just paired · Wi-Fi' },
        type: 'laptop',
      },
      ...prev,
    ]);
    showToast(isAr ? `تم إقران ${name}` : `Paired ${name}`);
  };

  const handleRemovePairedDevice = (id: string) => {
    setPairedDevices((prev) => prev.filter((d) => d.id !== id));
    showToast(isAr ? 'تم إلغاء اقتران الجهاز' : 'Device unpaired');
  };

  const handleSaveFavorite = (id: ThemeId) => {
    setFavoriteTheme(id);
    showToast(
      isAr
        ? `تم اعتماد «${THEME_SPECS[id].name.ar}» كتصميم مفضل`
        : `Saved "${THEME_SPECS[id].name.en}" as preferred`
    );
  };

  return (
    <div className="min-h-screen bg-black text-[#F5F5F7] flex flex-col">
      <StudioHeader
        lang={lang}
        activeScreen={screen}
        onSelectScreen={setScreen}
        onOpenCompare={() => setCompareOpen(true)}
        onOpenAdbGuide={() => setAdbOpen(true)}
      />

      <main className="mx-auto w-full max-w-[1380px] flex-1 px-6 sm:px-10 py-7 sm:py-10 space-y-12">
        {/* Clean Apple-like Hero Intro + Edition Switcher */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-neutral-400">
              {DREAM_TV_DEFAULTS.model} · Android TV {DREAM_TV_DEFAULTS.androidVersion}
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-white text-balance">
              {isAr
                ? 'تصميم هادئ. تجربة Apple TV.'
                : 'Calm, refined. Pure Apple TV poise.'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Unlimited auto-expanding unified glass grid (-5 / count / +5 infinitely) */}
            <div className="flex items-center gap-1 rounded-full bg-white/[0.08] p-1 ring-1 ring-white/[0.09]">
              <button
                type="button"
                disabled={installedApps.length <= 5}
                onClick={handleTrimBatchApps}
                aria-label={isAr ? 'تقليص صف تطبيقات' : 'Remove app row'}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/75 hover:bg-white/15 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-[11px] font-medium text-white/85 whitespace-nowrap tabular-nums">
                {isAr ? `${installedApps.length} تطبيق` : `${installedApps.length} apps`}
              </span>
              <button
                type="button"
                onClick={handleAddBatchApps}
                aria-label={isAr ? 'إضافة صف تطبيقات' : 'Add 5 more apps'}
                title={isAr ? 'إضافة 5 تطبيقات (غير محدود)' : 'Add 5 apps (unlimited)'}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/75 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Add custom app by name */}
            <button
              type="button"
              onClick={() => setAddAppOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3.5 py-2 text-xs font-medium text-white/85 hover:text-white hover:bg-white/[0.15] ring-1 ring-white/[0.09] whitespace-nowrap transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-white/70" />
              <span>{isAr ? 'تطبيق جديد' : 'Add app'}</span>
            </button>

            {/* Refined Segmented Control */}
            <div className="flex items-center gap-0.5 rounded-full bg-white/[0.08] p-1 ring-1 ring-white/[0.09]">
              {(['glass', 'cinematic', 'minimal'] as ThemeId[]).map((id) => {
                const active = theme === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTheme(id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-black font-semibold shadow-sm'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    {THEME_SPECS[id].shortLabel[lang]}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-4 py-2 text-xs font-medium text-white/85 hover:text-white hover:bg-white/[0.14] ring-1 ring-white/[0.09] whitespace-nowrap transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-white/60" />
              <span>{UI_COPY.langToggle[lang]}</span>
            </button>

            <div className="flex md:hidden items-center gap-0.5 rounded-full bg-white/[0.08] p-1 ring-1 ring-white/[0.09]">
              {(['home', 'settings', 'debugging'] as ScreenId[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setScreen(s)}
                  className={`rounded-full px-3 py-1 text-[11px] font-medium whitespace-nowrap cursor-pointer ${
                    screen === s ? 'bg-white text-black' : 'text-white/60'
                  }`}
                >
                  {UI_COPY.nav[s][lang]}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Hero Stage: Commanding 16:9 Display + Slender Aluminum Siri Remote */}
        <section className="flex flex-col lg:flex-row items-center lg:items-center gap-8 lg:gap-10">
          <div className="w-full lg:flex-1 min-w-0">
            <TvFrame
              theme={theme}
              screen={screen}
              lang={lang}
              wallpaper={activeWallpaper}
              toastMessage={toast}
              wirelessEnabled={wirelessEnabled}
              volume={volume}
              muted={muted}
              showVolumeHud={showVolumeHud}
              activeChannel={activeChannel}
              showChannelHud={showChannelHud}
              voiceOpen={voiceOpen}
              switcherOpen={switcherOpen}
              openAppsCount={recentApps.length}
              onToggleSwitcher={handleOpenSwitcher}
              onCloseVoice={() => setVoiceOpen(false)}
              onToggleVoice={() => setVoiceOpen((v) => !v)}
              onExecuteVoiceCommand={handleVoiceCommand}
            >
              {screen === 'home' && (
                <HomeScreen
                  theme={theme}
                  lang={lang}
                  apps={installedApps}
                  focusZone={homeFocusZone}
                  focusIndex={homeFocusIndex}
                  contextMenuApp={contextMenuApp}
                  contextMenuIndex={contextMenuIndex}
                  onOpenApp={handleOpenApp}
                  onOpenAppMenu={handleOpenAppMenu}
                  onCloseAppMenu={handleCloseAppMenu}
                  onSetContextMenuIndex={setContextMenuIndex}
                  onTogglePinApp={handleTogglePinApp}
                  onDeleteApp={handleDeleteApp}
                  onOpenAddApp={() => setAddAppOpen(true)}
                  onResumeMedia={(item: MediaItem) =>
                    showToast(
                      isAr
                        ? `متابعة «${item.title.ar}» · ${item.format}`
                        : `Resuming "${item.title.en}" · ${item.format}`
                    )
                  }
                  onNavigateScreen={setScreen}
                  onOpenVoice={() => setVoiceOpen(true)}
                  onSetFocus={(zone, idx) => {
                    setHomeFocusZone(zone);
                    setHomeFocusIndex(idx);
                  }}
                />
              )}

              {screen === 'settings' && (
                <SettingsScreen
                  theme={theme}
                  lang={lang}
                  focusIndex={settingsFocusIndex}
                  wirelessEnabled={wirelessEnabled}
                  ip={ip}
                  port={port}
                  wallpapers={TV_WALLPAPERS}
                  selectedWallpaperId={wallpaperId}
                  wallpaperPickerOpen={wallpaperPickerOpen}
                  onToggleWallpaperPicker={setWallpaperPickerOpen}
                  onSelectWallpaper={(wp) => {
                    setWallpaperId(wp.id);
                    showToast(
                      isAr ? `تم تغيير الخلفية إلى «${wp.name.ar}»` : `Wallpaper: ${wp.name.en}`
                    );
                  }}
                  onSetFocus={setSettingsFocusIndex}
                  onOpenDebugging={() => setScreen('debugging')}
                  onNavigateScreen={setScreen}
                  onShowToast={showToast}
                />
              )}

              {screen === 'debugging' && (
                <DebuggingScreen
                  theme={theme}
                  lang={lang}
                  focusIndex={debugFocusIndex}
                  wirelessEnabled={wirelessEnabled}
                  ip={ip}
                  port={port}
                  pairingCode={pairingCode}
                  pairingPort={pairingPort}
                  pairedDevices={pairedDevices}
                  onSetFocus={setDebugFocusIndex}
                  onToggleWireless={handleToggleWireless}
                  onRegeneratePairing={handleRegeneratePairing}
                  onAddPairedDevice={handleAddPairedDevice}
                  onRemovePairedDevice={handleRemovePairedDevice}
                  onOpenAdbGuide={() => setAdbOpen(true)}
                  onNavigateScreen={setScreen}
                  onShowToast={showToast}
                />
              )}

              {/* Active Running App View — lets user switch directly via App Switcher without returning Home */}
              <ActiveAppOverlay
                app={activeApp}
                lang={lang}
                theme={theme}
                openAppsCount={recentApps.length}
                onOpenSwitcher={() => {
                  setSwitcherIndex(0);
                  setSwitcherOpen(true);
                }}
                onGoHome={() => {
                  setActiveAppId(null);
                  setScreen('home');
                }}
              />

              {/* Apple tvOS Horizontal App Switcher Overlay */}
              <AppSwitcherOverlay
                open={switcherOpen}
                lang={lang}
                theme={theme}
                apps={recentApps}
                activeAppId={activeAppId}
                focusIndex={switcherIndex}
                onSetFocus={setSwitcherIndex}
                onSelectApp={handleOpenApp}
                onCloseApp={handleCloseRecentApp}
                onCloseAll={handleCloseAllRecentApps}
                onGoHome={() => {
                  setSwitcherOpen(false);
                  setActiveAppId(null);
                  setScreen('home');
                }}
                onDismiss={() => setSwitcherOpen(false)}
              />
            </TvFrame>
          </div>

          <div className="shrink-0 lg:w-[210px] flex justify-center">
            <RemoteControl
              lang={lang}
              theme={theme}
              lastKey={lastKey}
              volume={volume}
              muted={muted}
              voiceOpen={voiceOpen}
              switcherOpen={switcherOpen}
              openAppsCount={recentApps.length}
              channelNumber={activeChannel.number}
              onAction={handleRemoteAction}
              onOkLongPress={handleRemoteOkLongPress}
            />
          </div>
        </section>

        {/* Quiet Edition Cards */}
        <section className="space-y-6 border-t border-white/[0.08] pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold tracking-tight text-white">
                {isAr ? 'اختر الطابع الأنسب لشاشتك' : 'Choose your finish'}
              </h2>
              <p className="text-xs text-neutral-400">
                {isAr
                  ? 'ثلاث نسخ مبنية على هدوء وتوازن نظام Apple TV.'
                  : 'Three finishes crafted with restrained Apple TV balance.'}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-4 py-2 text-xs font-medium text-white/85 hover:bg-white/[0.15] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span>{isAr ? 'قبل / بعد' : 'Before / After'}</span>
              </button>
              <button
                type="button"
                onClick={() => setAdbOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-4 py-2 text-xs font-medium text-white/85 hover:bg-white/[0.15] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>{UI_COPY.adbButton[lang]}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(['glass', 'cinematic', 'minimal'] as ThemeId[]).map((id, idx) => {
              const item = THEME_SPECS[id];
              const isSelected = theme === id;
              const isFavorite = favoriteTheme === id;
              return (
                <div
                  key={id}
                  onClick={() => setTheme(id)}
                  className={`flex flex-col justify-between rounded-[24px] p-6 transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'bg-[#141417] ring-1 ring-white/35'
                      : 'bg-[#0C0C0E] ring-1 ring-white/[0.08] hover:bg-[#121215]'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-neutral-500 tabular-nums">
                        0{idx + 1}
                      </span>
                      <span
                        className={`text-[11px] font-medium ${
                          isSelected ? 'text-white' : 'text-neutral-500'
                        }`}
                      >
                        {isSelected ? (isAr ? 'معروض الآن' : 'Active') : ''}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-lg font-semibold tracking-tight text-white">
                        {item.name[lang]}
                      </h3>
                      <p className="text-xs text-neutral-400 leading-relaxed">
                        {item.summary[lang]}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                    <div className="min-w-0">
                      <div className="text-[10px] text-neutral-500">
                        {isAr ? 'التطبيق العملي المقابل' : 'Android TV Launcher'}
                      </div>
                      <div className="truncate text-xs font-medium text-neutral-200">
                        {item.recommendedLauncher[lang]}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSaveFavorite(id);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        isFavorite
                          ? 'bg-white text-black font-semibold'
                          : 'bg-white/[0.08] text-white/80 hover:bg-white/[0.16]'
                      }`}
                    >
                      <Star className={`w-3 h-3 ${isFavorite ? 'fill-current' : ''}`} />
                      <span>
                        {isFavorite
                          ? isAr
                            ? 'مفضّل'
                            : 'Saved'
                          : isAr
                          ? 'تفضيل'
                          : 'Save'}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5 pb-2 text-xs text-neutral-500">
          <span>
            {DREAM_TV_DEFAULTS.model} · {DREAM_TV_DEFAULTS.buildNumber}
          </span>
          <span className="text-neutral-400">{activeSpec.name[lang]}</span>
        </footer>
      </main>

      <CompareModal
        open={compareOpen}
        lang={lang}
        theme={theme}
        onClose={() => setCompareOpen(false)}
        onJumpToScreen={(target) => setScreen(target)}
      />

      <AdbGuideDrawer
        open={adbOpen}
        lang={lang}
        theme={theme}
        favoriteTheme={favoriteTheme}
        ip={ip}
        port={port}
        pairingPort={pairingPort}
        pairingCode={pairingCode}
        onUpdateIp={setIp}
        onUpdatePort={setPort}
        onUpdatePairingPort={setPairingPort}
        onUpdatePairingCode={setPairingCode}
        onSelectFavorite={handleSaveFavorite}
        onClose={() => setAdbOpen(false)}
      />
      <AddAppModal
        open={addAppOpen}
        lang={lang}
        onAdd={handleAddCustomApp}
        onClose={() => setAddAppOpen(false)}
      />
    </div>
  );
}
