import {
  DeviceSettingItem,
  MediaItem,
  OriginalPhotoRef,
  PairedDevice,
  ThemeSpec,
  TvApp,
  TvWallpaper,
} from '../types';

export const LUXURY_WALLPAPER = '/src/assets/images/tv_luxury_wallpaper_1798285256040.jpg';
export const HERO_IMAGE = '/src/assets/images/tv_hero_dune_cinema_1798284140554.jpg';

export const TV_WALLPAPERS: TvWallpaper[] = [
  {
    id: 'fjord-twilight',
    name: { ar: 'شفق المضايق', en: 'Twilight Fjord' },
    mood: { ar: 'كحلي وذهبي هادئ', en: 'Sapphire & gold' },
    url: '/src/assets/images/tv_luxury_wallpaper_1798285256040.jpg',
    glowColor: 'rgba(212, 175, 125, 0.16)',
  },
  {
    id: 'desert-pavilion',
    name: { ar: 'جناح الصحراء', en: 'Desert Pavilion' },
    mood: { ar: 'معماري ودافئ', en: 'Architectural dusk' },
    url: '/src/assets/images/tv_hero_dune_cinema_1798284140554.jpg',
    glowColor: 'rgba(217, 138, 72, 0.18)',
  },
  {
    id: 'aurora-lake',
    name: { ar: 'الشفق القطبي', en: 'Aurora Lake' },
    mood: { ar: 'زمردي ليلي', en: 'Emerald night' },
    url: '/src/assets/images/wp_aurora_night_1798285399169.jpg',
    glowColor: 'rgba(52, 211, 153, 0.16)',
  },
  {
    id: 'red-canyon',
    name: { ar: 'الأخدود النحاسي', en: 'Copper Canyon' },
    mood: { ar: 'رملي وأرجواني', en: 'Warm sandstone' },
    url: '/src/assets/images/wp_red_canyon_1798285400071.jpg',
    glowColor: 'rgba(205, 120, 86, 0.17)',
  },
  {
    id: 'misty-skyline',
    name: { ar: 'أفق الضباب', en: 'Misty Harbor' },
    mood: { ar: 'أزرق منتصف الليل', en: 'Midnight blue' },
    url: '/src/assets/images/wp_tokyo_fog_1798285398568.jpg',
    glowColor: 'rgba(72, 118, 185, 0.18)',
  },
  {
    id: 'autumn-valley',
    name: { ar: 'غابة الفجر', en: 'Dawn Forest' },
    mood: { ar: 'صنوبر وضباب', en: 'Nordic morning' },
    url: '/src/assets/images/wp_autumn_forest_1798285401617.jpg',
    glowColor: 'rgba(180, 152, 102, 0.15)',
  },
  {
    id: 'milky-way',
    name: { ar: 'مجرة السكون', en: 'Obsidian Galaxy' },
    mood: { ar: 'فلكي OLED نقي', en: 'Deep space OLED' },
    url: '/src/assets/images/wp_deep_nebula_1798285402187.jpg',
    glowColor: 'rgba(130, 145, 200, 0.16)',
  },
  {
    id: 'kyoto-rain',
    name: { ar: 'مساء كيوتو', en: 'Kyoto Rain' },
    mood: { ar: 'خشب وفوانيس دافئة', en: 'Lantern courtyard' },
    url: '/src/assets/images/tv_card_kyoto_night_1798284143388.jpg',
    glowColor: 'rgba(200, 140, 80, 0.15)',
  },
  {
    id: 'basalt-coast',
    name: { ar: 'ساحل البازلت', en: 'Basalt Coast' },
    mood: { ar: 'محيط وضباب فضي', en: 'Ocean slate' },
    url: '/src/assets/images/tv_card_ocean_doc_1798284141842.jpg',
    glowColor: 'rgba(56, 152, 168, 0.17)',
  },
  {
    id: 'blue-alps',
    name: { ar: 'قمم الألب', en: 'Blue Hour Alps' },
    mood: { ar: 'ساعة زرقاء هادئة', en: 'Alpine twilight' },
    url: '/src/assets/images/tv_card_alpine_peak_1798284142853.jpg',
    glowColor: 'rgba(120, 142, 190, 0.16)',
  },
];

export const DREAM_TV_DEFAULTS = {
  model: 'DREAM_TV',
  androidVersion: '14',
  securityPatch: 'January 1, 2025',
  baseband: 'Unknown',
  kernelVersion: '6.1.118',
  kernelFull: '#161 Wed Aug 27 18:42:29 CST 2025',
  buildNumber: 'RDZ.V01.20250827.1846',
  ip: '10.100.88.230',
  port: '44503',
};

export const THEME_SPECS: Record<'cinematic' | 'glass' | 'minimal', ThemeSpec> = {
  cinematic: {
    id: 'cinematic',
    name: { ar: 'أوبسيديان الداكن', en: 'Obsidian' },
    shortLabel: { ar: 'أوبسيديان', en: 'Obsidian' },
    tagline: {
      ar: 'سواد عميق متباين مع إضاءة محيطية هادئة',
      en: 'Deep studio black with restrained ambient poise',
    },
    summary: {
      ar: 'خلفية سوداء نقية تبرز أيقونات التطبيقات بأسلوب Apple TV مع شريط زجاجي رقيق وتركيز أبيض حاد ومريح للعين ليلاً.',
      en: 'Pure OLED obsidian backdrop elevating glossy 16:9 app tiles with a whisper-thin dock and crisp white focus lift.',
    },
    accentHex: '#F5F5F7',
    accentTextClass: 'text-white',
    accentBgClass: 'bg-white text-black',
    focusRingClass: 'ring-1 ring-white/80 shadow-[0_0_24px_rgba(255,255,255,0.08)]',
    recommendedLauncher: {
      ar: 'Projectivy Launcher',
      en: 'Projectivy Launcher',
    },
    launcherHint: {
      ar: 'يدعم Android TV 14، الخلفيات الداكنة، وترتيب التطبيقات النقي بدون إعلانات أو روت.',
      en: 'Supports Android TV 14, pure dark setups, and ad-free rows without root.',
    },
    highlights: [
      { ar: 'مثالي لشاشات OLED والغرف المظلمة', en: 'Built for OLED depth and low-glare rooms' },
      { ar: 'أيقونات 16:9 متكاملة بدون قص أو تشتيت', en: 'Art-directed 16:9 layered app artwork' },
      { ar: 'شريط تركيز أبيض صريح كما في tvOS', en: 'Signature pure-white tvOS row elevation' },
    ],
  },
  glass: {
    id: 'glass',
    name: { ar: 'الزجاج السائل', en: 'Liquid Glass' },
    shortLabel: { ar: 'زجاج سائل', en: 'Glass' },
    tagline: {
      ar: 'طبقات شفافة مضبّبة وانعكاسات ضوئية دقيقة',
      en: 'Refractive frosted surfaces with subtle depth',
    },
    summary: {
      ar: 'يستلهم أحدث لغة تصميم لنظام Apple TV مع شريط تطبيقات زجاجي مصقول وتدرجات زرقاء رمادية ناعمة تنعكس برقي خلف كل تطبيق.',
      en: 'Draws from modern tvOS Liquid Glass with specular inner rims, milky dock translucency, and calm twilight atmosphere.',
    },
    accentHex: '#93C5FD',
    accentTextClass: 'text-sky-300',
    accentBgClass: 'bg-white text-black',
    focusRingClass: 'ring-1 ring-sky-300/75 shadow-[0_0_24px_rgba(147,197,253,0.12)]',
    recommendedLauncher: {
      ar: 'Dispatch Launcher',
      en: 'Dispatch Launcher',
    },
    launcherHint: {
      ar: 'يوفر بطاقات شبه شفافة وأناقة بصرية قريبة من واجهة Apple TV على Android TV 14.',
      en: 'Refined translucent surfaces and clean app-first navigation on Android TV 14.',
    },
    highlights: [
      { ar: 'انعكاس ضوئي داخلي رفيع على الحواف', en: 'Specular inner highlight on glass dock' },
      { ar: 'إضاءة خلفية تتناغم مع التطبيق المحدد', en: 'Ambient backdrop subtly echoes focused app' },
      { ar: 'تباين مريح لقراءة العنوان والمنفذ', en: 'Calm contrast across IP and settings panes' },
    ],
  },
  minimal: {
    id: 'minimal',
    name: { ar: 'جرافيت هادئ', en: 'Graphite Matte' },
    shortLabel: { ar: 'جرافيت', en: 'Graphite' },
    tagline: {
      ar: 'سطوح مطفأة نقية وسرعة فائقة بلا زخارف',
      en: 'Quiet anodized matte built for pure speed',
    },
    summary: {
      ar: 'أقصى درجات البساطة الهندسية بلون رمادي جرافيتي دافئ ومريح، خالٍ من اللمعان ومُحسّن لأداء فائق السلاسة على DREAM_TV.',
      en: 'Uncluttered warm graphite matte with crisp typography, calm resting labels, and effortless hardware responsiveness.',
    },
    accentHex: '#A1A1AA',
    accentTextClass: 'text-neutral-200',
    accentBgClass: 'bg-white text-black',
    focusRingClass: 'ring-1 ring-white/55',
    recommendedLauncher: {
      ar: 'FLauncher',
      en: 'FLauncher',
    },
    launcherHint: {
      ar: 'مفتوح المصدر وخفيف جداً على الذاكرة ومصمم فقط لعرض تطبيقاتك بسرعة ونقاء.',
      en: 'Open-source, featherweight, and dedicated strictly to clean app access.',
    },
    highlights: [
      { ar: 'أخف استهلاك للذاكرة على Android TV 14', en: 'Lowest memory footprint on Android TV 14' },
      { ar: 'إزالة اللمعان للتركيز على وضوح الأيقونات', en: 'Zero glare matte surfaces and clean edges' },
      { ar: 'تنظيم مباشر يضع كل تطبيق في مكانه', en: 'Balanced 5×2 geometry for instant reach' },
    ],
  },
};

export const TV_APPS: TvApp[] = [
  {
    id: 'youtube',
    name: 'YouTube',
    category: { ar: 'فيديو ومباشر', en: 'Video' },
    iconKey: 'youtube',
    colorHex: '#DC2626',
    installedNote: { ar: 'مثبّت في صورك الحالية', en: 'Visible in your current TV' },
  },
  {
    id: 'downloader',
    name: 'Downloader',
    category: { ar: 'أدوات وتنزيل', en: 'Utilities' },
    iconKey: 'downloader',
    colorHex: '#EA580C',
    installedNote: { ar: 'مثبّت (كان يظهر مقطوعاً)', en: 'Visible (was clipped in stock UI)' },
  },
  {
    id: 'wave',
    name: 'Wave TV',
    category: { ar: 'بث وقنوات', en: 'Live TV' },
    iconKey: 'wave',
    colorHex: '#0D9488',
    installedNote: { ar: 'أيقونة الموجة الظاهرة بالصورة', en: 'Teal wave app from your photo' },
  },
  {
    id: 'netflix',
    name: 'Netflix',
    category: { ar: 'أفلام ومسلسلات', en: 'Movies' },
    iconKey: 'netflix',
    colorHex: '#18181B',
    installedNote: { ar: 'تطبيق ترفيه منزلي', en: 'Home entertainment app' },
  },
  {
    id: 'shahid',
    name: 'Shahid',
    category: { ar: 'محتوى عربي', en: 'Arabic TV' },
    iconKey: 'shahid',
    colorHex: '#0284C7',
    installedNote: { ar: 'محتوى ومسلسلات عربية', en: 'Arabic shows and live TV' },
  },
  {
    id: 'prime',
    name: 'Prime Video',
    category: { ar: 'أفلام', en: 'Streaming' },
    iconKey: 'prime',
    colorHex: '#1D4ED8',
    installedNote: { ar: 'بث سينمائي', en: 'Cinema streaming' },
  },
  {
    id: 'spotify',
    name: 'Spotify',
    category: { ar: 'موسيقى', en: 'Music' },
    iconKey: 'spotify',
    colorHex: '#15803D',
    installedNote: { ar: 'موسيقى وصوتيات', en: 'Music and podcasts' },
  },
  {
    id: 'plex',
    name: 'Plex',
    category: { ar: 'مكتبتك', en: 'Media' },
    iconKey: 'plex',
    colorHex: '#D97706',
    installedNote: { ar: 'مكتبة الوسائط المنزلية', en: 'Local media library' },
  },
  {
    id: 'files',
    name: 'Files',
    category: { ar: 'الملفات', en: 'Files' },
    iconKey: 'files',
    colorHex: '#0369A1',
    installedNote: { ar: 'لإدارة ملفات APK المحلية', en: 'Manage local APK files' },
  },
  {
    id: 'browser',
    name: 'Browser',
    category: { ar: 'تصفح', en: 'Web' },
    iconKey: 'browser',
    colorHex: '#475569',
    installedNote: { ar: 'متصفح التلفاز', en: 'TV web browser' },
  },
];

export const EXTRA_TV_APPS: TvApp[] = [
  {
    id: 'appletv',
    name: 'TV+',
    category: { ar: 'أعمال أصلية', en: 'Originals' },
    iconKey: 'appletv',
    colorHex: '#18181B',
    installedNote: { ar: 'مكتبة سينمائية', en: 'Original cinema library' },
  },
  {
    id: 'disney',
    name: 'Disney+',
    category: { ar: 'عائلي وأفلام', en: 'Family' },
    iconKey: 'disney',
    colorHex: '#1E3A8A',
    installedNote: { ar: 'محتوى عائلي', en: 'Family entertainment' },
  },
  {
    id: 'osn',
    name: 'OSN+',
    category: { ar: 'مسلسلات', en: 'Series' },
    iconKey: 'osn',
    colorHex: '#6D28D9',
    installedNote: { ar: 'بث عربي وعالمي', en: 'Regional & global series' },
  },
  {
    id: 'vlc',
    name: 'VLC',
    category: { ar: 'مشغّل وسائط', en: 'Player' },
    iconKey: 'vlc',
    colorHex: '#EA580C',
    installedNote: { ar: 'تشغيل جميع الصيغ', en: 'Play any local format' },
  },
  {
    id: 'kodi',
    name: 'Kodi',
    category: { ar: 'مركز وسائط', en: 'Media Center' },
    iconKey: 'kodi',
    colorHex: '#0284C7',
    installedNote: { ar: 'مركز الوسائط المفتوح', en: 'Open media hub' },
  },
  {
    id: 'twitch',
    name: 'Twitch',
    category: { ar: 'بث مباشر', en: 'Live' },
    iconKey: 'twitch',
    colorHex: '#7C3AED',
    installedNote: { ar: 'بث الألعاب والمباشر', en: 'Live streams & gaming' },
  },
  {
    id: 'tidal',
    name: 'TIDAL',
    category: { ar: 'صوت عالي الدقة', en: 'Hi-Fi Audio' },
    iconKey: 'tidal',
    colorHex: '#0F172A',
    installedNote: { ar: 'موسيقى بجودة استوديو', en: 'Lossless studio audio' },
  },
  {
    id: 'photos',
    name: 'Photos',
    category: { ar: 'معرض الصور', en: 'Gallery' },
    iconKey: 'photos',
    colorHex: '#4F46E5',
    installedNote: { ar: 'ذكرياتك وصورك بدقة 4K', en: '4K personal photo gallery' },
  },
  {
    id: 'store',
    name: 'App Store',
    category: { ar: 'تطبيقات', en: 'Store' },
    iconKey: 'store',
    colorHex: '#2563EB',
    installedNote: { ar: 'تثبيت تطبيقات جديدة', en: 'Discover TV apps' },
  },
  {
    id: 'airplay',
    name: 'AirPlay',
    category: { ar: 'بث الشاشة', en: 'Cast' },
    iconKey: 'airplay',
    colorHex: '#334155',
    installedNote: { ar: 'مشاركة شاشة الهاتف', en: 'Mirror phone & laptop' },
  },
];

export const ALL_TV_APPS: TvApp[] = [...TV_APPS, ...EXTRA_TV_APPS];

export const MEDIA_ITEMS: MediaItem[] = [
  {
    id: 'desert-pavilion',
    title: { ar: 'معمار الصمت', en: 'Architecture of Silence' },
    subtitle: { ar: 'وثائقي · 4K HDR · Dolby Atmos', en: 'Documentary · 4K HDR · Dolby Atmos' },
    year: '2025',
    duration: '52m',
    format: '4K HDR',
    progress: 38,
    imageUrl: HERO_IMAGE,
    fallbackGradient: 'from-amber-950 via-stone-900 to-neutral-950',
  },
  {
    id: 'north-atlantic',
    title: { ar: 'سواحل الضباب', en: 'Coasts of Mist' },
    subtitle: { ar: 'طبيعة · حلقة 3', en: 'Nature · Episode 3' },
    year: '2025',
    duration: '44m',
    format: '4K',
    progress: 64,
    imageUrl: '/src/assets/images/tv_card_ocean_doc_1798284141842.jpg',
    fallbackGradient: 'from-cyan-950 via-slate-900 to-neutral-950',
  },
  {
    id: 'kyoto-rain',
    title: { ar: 'مساء كيوتو', en: 'Kyoto After Rain' },
    subtitle: { ar: 'سينما مستقلة · ترجمة عربية', en: 'Independent Film · Subtitled' },
    year: '2024',
    duration: '1h 48m',
    format: 'Dolby Vision',
    progress: 18,
    imageUrl: '/src/assets/images/tv_card_kyoto_night_1798284143388.jpg',
    fallbackGradient: 'from-stone-900 via-zinc-900 to-neutral-950',
  },
  {
    id: 'alpine-horizon',
    title: { ar: 'الساعة الزرقاء', en: 'Blue Hour Ridges' },
    subtitle: { ar: 'رحلات · صوت محيطي', en: 'Travel · Spatial Audio' },
    year: '2025',
    duration: '36m',
    format: '4K',
    progress: 82,
    imageUrl: '/src/assets/images/tv_card_alpine_peak_1798284142853.jpg',
    fallbackGradient: 'from-indigo-950 via-slate-900 to-neutral-950',
  },
];

export interface TvChannel {
  number: string;
  name: { ar: string; en: string };
  program: { ar: string; en: string };
  quality: string;
}

export const TV_CHANNELS: TvChannel[] = [
  {
    number: '01',
    name: { ar: 'الوثائقية 4K', en: 'Documentary 4K' },
    program: { ar: 'معمار الصمت · مباشر', en: 'Architecture of Silence · Live' },
    quality: '4K HDR',
  },
  {
    number: '02',
    name: { ar: 'الأخبار المباشرة', en: 'World News' },
    program: { ar: 'النشرة المسائية · تحليل مباشر', en: 'Evening Briefing · Live' },
    quality: 'FHD',
  },
  {
    number: '03',
    name: { ar: 'الرياضة HD', en: 'Sports Live' },
    program: { ar: 'استوديو ما قبل المباراة', en: 'Pre-Match Coverage' },
    quality: '4K 60fps',
  },
  {
    number: '04',
    name: { ar: 'سينما المساء', en: 'Evening Cinema' },
    program: { ar: 'مساء كيوتو · ترجمة عربية', en: 'Kyoto After Rain · Subtitled' },
    quality: 'Dolby Vision',
  },
  {
    number: '05',
    name: { ar: 'الطبيعة والأرض', en: 'Earth & Ocean' },
    program: { ar: 'سواحل الضباب · الحلقة 3', en: 'Coasts of Mist · Episode 3' },
    quality: '4K',
  },
  {
    number: '06',
    name: { ar: 'الصوت المحيطي', en: 'Ambient Radio' },
    program: { ar: 'موسيقى هادئة للمنزل', en: 'Calm Living Room Mix' },
    quality: 'Dolby Atmos',
  },
];

export const DEVICE_SETTINGS: DeviceSettingItem[] = [
  {
    id: 'wallpaper',
    group: 'system',
    label: { ar: 'خلفية الشاشة السينمائية', en: 'Cinematic Wallpaper' },
    value: { ar: '10 خلفيات متاحة', en: '10 wallpapers' },
    description: {
      ar: 'اختر من بين 10 خلفيات سينمائية عالية الدقة تظهر خلف اللوح الزجاجي للتطبيقات وكل القوائم.',
      en: 'Pick from 10 curated 4K cinematic backdrops appearing behind the frosted glass app sheet and menus.',
    },
    actionType: 'wallpaper',
  },
  {
    id: 'wireless-debugging',
    group: 'network',
    label: { ar: 'تصحيح الأخطاء اللاسلكي', en: 'Wireless debugging' },
    value: { ar: 'مفعّل', en: 'Enabled' },
    description: {
      ar: 'اتصال ADB عبر الشبكة المحلية لتثبيت Launchers أو تخصيص النظام دون كابل.',
      en: 'ADB over local Wi-Fi for installing launchers and customizing Android TV 14 without cables.',
    },
    actionType: 'debugging',
  },
  {
    id: 'status',
    group: 'network',
    label: { ar: 'حالة الجهاز والشبكة', en: 'Status' },
    value: { ar: '10.100.88.230', en: '10.100.88.230' },
    description: {
      ar: 'الشبكة، الأرقام التسلسلية، وحالة الاتصال اللاسلكي لجهاز DREAM_TV.',
      en: 'Network address, serial information, and active wireless status for DREAM_TV.',
    },
    monoValue: true,
    actionType: 'status',
  },
  {
    id: 'model',
    group: 'device',
    label: { ar: 'الطراز (Model)', en: 'Model' },
    value: { ar: DREAM_TV_DEFAULTS.model, en: DREAM_TV_DEFAULTS.model },
    description: {
      ar: 'المعرّف الرسمي للجهاز كما يظهر داخل إعدادات Android TV.',
      en: 'Official hardware identifier reported by Android TV settings.',
    },
    monoValue: true,
    actionType: 'copy',
  },
  {
    id: 'os-version',
    group: 'system',
    label: { ar: 'إصدار نظام Android TV', en: 'Android TV OS version' },
    value: { ar: DREAM_TV_DEFAULTS.androidVersion, en: DREAM_TV_DEFAULTS.androidVersion },
    description: {
      ar: 'نظام حديث يدعم تطبيقات Launchers البديلة وإدارة الأذونات المتقدمة.',
      en: 'Modern release supporting custom launchers and enhanced permission controls.',
    },
    monoValue: true,
  },
  {
    id: 'security-patch',
    group: 'system',
    label: { ar: 'مستوى تحديث الأمان', en: 'Android TV OS security patch level' },
    value: { ar: DREAM_TV_DEFAULTS.securityPatch, en: DREAM_TV_DEFAULTS.securityPatch },
    description: {
      ar: 'تاريخ آخر حزمة أمان مثبّتة على الجهاز.',
      en: 'Date of the most recent Android security patch installed.',
    },
    monoValue: true,
  },
  {
    id: 'kernel',
    group: 'build',
    label: { ar: 'إصدار النواة (Kernel)', en: 'Kernel version' },
    value: {
      ar: `${DREAM_TV_DEFAULTS.kernelVersion} · ${DREAM_TV_DEFAULTS.kernelFull}`,
      en: `${DREAM_TV_DEFAULTS.kernelVersion} · ${DREAM_TV_DEFAULTS.kernelFull}`,
    },
    description: {
      ar: 'إصدار نواة Linux المشغّلة للجهاز وتاريخ البناء المعتمد.',
      en: 'Running Linux kernel release and compilation timestamp.',
    },
    monoValue: true,
    actionType: 'copy',
  },
  {
    id: 'build',
    group: 'build',
    label: { ar: 'رقم البناء (Build)', en: 'Android TV OS build' },
    value: { ar: DREAM_TV_DEFAULTS.buildNumber, en: DREAM_TV_DEFAULTS.buildNumber },
    description: {
      ar: 'النسخة المحددة من صورة النظام الحالية.',
      en: 'Exact system image identifier for your current firmware.',
    },
    monoValue: true,
    actionType: 'copy',
  },
  {
    id: 'baseband',
    group: 'device',
    label: { ar: 'إصدار النطاق الأساسي', en: 'Baseband version' },
    value: { ar: DREAM_TV_DEFAULTS.baseband, en: DREAM_TV_DEFAULTS.baseband },
    description: {
      ar: 'طبيعي أن يظهر Unknown على أجهزة التلفاز وTV Box التي لا تحتوي مودم خلوي.',
      en: 'Normal to read Unknown on smart TVs and boxes without cellular modems.',
    },
    monoValue: true,
  },
  {
    id: 'legal',
    group: 'system',
    label: { ar: 'المعلومات القانونية', en: 'Legal information' },
    value: { ar: 'تراخيص المصادر المفتوحة', en: 'Open source licenses' },
    description: {
      ar: 'التراخيص والشهادات الخاصة بنظام Android TV والمكونات المثبّتة.',
      en: 'System disclosures, open-source licenses, and regulatory notices.',
    },
    actionType: 'legal',
  },
  {
    id: 'factory-reset',
    group: 'system',
    label: { ar: 'إعادة ضبط المصنع', en: 'Factory reset' },
    value: { ar: 'محمي بتأكيد', en: 'Protected action' },
    description: {
      ar: 'فصل خيار إعادة الضبط بصرياً عن عناصر القراءة العادية لمنع الضغط بالخطأ.',
      en: 'Separated clearly from read-only specs to prevent accidental resets.',
    },
    actionType: 'factory-reset',
  },
];

export const INITIAL_PAIRED_DEVICES: PairedDevice[] = [
  {
    id: 'dev-mac',
    name: 'mohd-laptop-adb',
    lastConnected: { ar: 'متصل اليوم · عبر Wi-Fi', en: 'Connected today · Wi-Fi' },
    type: 'laptop',
  },
  {
    id: 'dev-phone',
    name: 'Pixel-TV-Remote',
    lastConnected: { ar: 'آخر استخدام قبل 3 أيام', en: 'Last used 3 days ago' },
    type: 'phone',
  },
];

export const ORIGINAL_PHOTOS: OriginalPhotoRef[] = [
  {
    id: 'wireless-debug',
    label: { ar: 'تصحيح الأخطاء اللاسلكي', en: 'Wireless Debugging' },
    caption: {
      ar: 'تظهر كلمة Downloader مقطوعة على اليسار مع خلفية رمادية باهتة وشريط أبيض حاد.',
      en: 'Shows clipped "ownloader" text on the left rail, flat gray backdrop, and harsh highlight bar.',
    },
    src: '/assets/aistudio/image_c2c50cda.png',
    targetScreen: 'debugging',
    issuesFixed: [
      { ar: 'إصلاح قص أسماء التطبيقات في الشريط الجانبي', en: 'Fixed clipped app names in the sidebar rail' },
      { ar: 'إبراز عنوان IP والمنفذ بخط رقمي متراص وزر نسخ', en: 'High-contrast tabular IP & port with copy action' },
      { ar: 'إضافة نافذة واضحة لرمز الاقتران وإدارة الأجهزة', en: 'Clear pairing code modal and paired device controls' },
    ],
  },
  {
    id: 'about-details',
    label: { ar: 'تفاصيل حول الجهاز', en: 'About Details' },
    caption: {
      ar: 'معلومات مهمة (النواة ورقم البناء) تظهر كقائمة طويلة بلا تقسيم أو تمييز بين القيم.',
      en: 'Kernel and build specs sit in a long ungrouped list with harsh pale focus highlights.',
    },
    src: '/assets/aistudio/image_2bef1c0b.png',
    targetScreen: 'settings',
    issuesFixed: [
      { ar: 'تنظيم المواصفات في مجموعات واضحة قابلة للبحث', en: 'Organized specs into searchable logical groups' },
      { ar: 'عرض عمود تفاصيل جانبي يوضح معنى كل بند', en: 'Dedicated side detail pane with copyable values' },
      { ar: 'استبدال الشريط الأبيض الحاد بإطار تركيز مريح للعين', en: 'Replaced harsh pale bar with refined focus framing' },
    ],
  },
  {
    id: 'settings-top',
    label: { ar: 'أعلى قائمة الإعدادات', en: 'Settings Overview' },
    caption: {
      ar: 'خيار Factory reset يقع مباشرة بجانب Status والمعلومات دون فصل تحذيري بصري.',
      en: 'Factory reset sits directly beside routine info rows with no visual safety separation.',
    },
    src: '/assets/aistudio/image_929d4dac.png',
    targetScreen: 'settings',
    issuesFixed: [
      { ar: 'فصل الإجراءات الحساسة مثل إعادة الضبط بأمان', en: 'Clear safety separation for Factory reset' },
      { ar: 'إضافة اختصار مباشر لتصحيح الأخطاء اللاسلكي', en: 'Direct shortcut to Wireless debugging' },
      { ar: 'تباين محسّن للقراءة من مسافة مشاهدة التلفاز', en: 'Improved 10-foot viewing legibility and spacing' },
    ],
  },
];

export const UI_COPY = {
  studioTitle: { ar: 'استوديو DREAM_TV', en: 'DREAM_TV Studio' },
  nav: {
    home: { ar: 'الرئيسية', en: 'Home' },
    settings: { ar: 'الإعدادات', en: 'Settings' },
    debugging: { ar: 'تصحيح الأخطاء', en: 'Debugging' },
    compare: { ar: 'قبل / بعد', en: 'Before / After' },
  },
  adbButton: { ar: 'دليل ADB', en: 'ADB Guide' },
  chooseStyle: { ar: 'التصميم', en: 'Design' },
  langToggle: { ar: 'English', en: 'العربية' },
  remoteTitle: { ar: 'جهاز التحكم', en: 'Remote D-Pad' },
  remoteHint: {
    ar: 'الأسهم للتنقل · Enter للاختيار · Esc للرجوع',
    en: 'Arrows to move · Enter to select · Esc for back',
  },
  favoriteSaved: { ar: 'تصميمك المفضل', en: 'Selected favorite' },
  setFavorite: { ar: 'اعتماد كتصميم مفضل', en: 'Mark as preferred' },
  copy: { ar: 'نسخ', en: 'Copy' },
  copied: { ar: 'تم النسخ', en: 'Copied' },
  close: { ar: 'إغلاق', en: 'Close' },
  back: { ar: 'رجوع', en: 'Back' },
  ok: { ar: 'موافق', en: 'OK' },
  home: { ar: 'الرئيسية', en: 'Home' },
};
