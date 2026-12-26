export type ThemeId = 'cinematic' | 'glass' | 'minimal';
export type ScreenId = 'home' | 'settings' | 'debugging';
export type Lang = 'ar' | 'en';

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface ThemeSpec {
  id: ThemeId;
  name: LocalizedText;
  shortLabel: LocalizedText;
  tagline: LocalizedText;
  summary: LocalizedText;
  accentHex: string;
  accentTextClass: string;
  accentBgClass: string;
  focusRingClass: string;
  recommendedLauncher: LocalizedText;
  launcherHint: LocalizedText;
  highlights: LocalizedText[];
}

export interface TvApp {
  id: string;
  name: string;
  category: LocalizedText;
  iconKey:
    | 'youtube'
    | 'downloader'
    | 'wave'
    | 'netflix'
    | 'shahid'
    | 'prime'
    | 'spotify'
    | 'plex'
    | 'files'
    | 'browser'
    | 'appletv'
    | 'disney'
    | 'osn'
    | 'vlc'
    | 'kodi'
    | 'twitch'
    | 'tidal'
    | 'photos'
    | 'store'
    | 'airplay'
    | 'custom';
  colorHex: string;
  installedNote: LocalizedText;
  pinned?: boolean;
  monogram?: string;
}

export interface MediaItem {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  year: string;
  duration: string;
  format: string;
  progress: number;
  imageUrl: string;
  fallbackGradient: string;
}

export interface DeviceSettingItem {
  id: string;
  group: 'system' | 'device' | 'build' | 'network';
  label: LocalizedText;
  value: LocalizedText;
  description: LocalizedText;
  monoValue?: boolean;
  actionType?: 'debugging' | 'wallpaper' | 'copy' | 'factory-reset' | 'status' | 'legal';
}

export interface TvWallpaper {
  id: string;
  name: LocalizedText;
  mood: LocalizedText;
  url: string;
  glowColor: string;
}

export interface PairedDevice {
  id: string;
  name: string;
  lastConnected: LocalizedText;
  type: 'laptop' | 'phone';
}

export interface OriginalPhotoRef {
  id: 'settings-top' | 'about-details' | 'wireless-debug';
  label: LocalizedText;
  caption: LocalizedText;
  src: string;
  targetScreen: ScreenId;
  issuesFixed: LocalizedText[];
}
