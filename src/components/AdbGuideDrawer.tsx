import React, { useState } from 'react';
import { Check, Copy, ShieldAlert, ShieldCheck, Star, Terminal, X, Zap } from 'lucide-react';
import { THEME_SPECS } from '../data/tvData';
import { Lang, ThemeId } from '../types';

interface AdbGuideDrawerProps {
  open: boolean;
  lang: Lang;
  theme: ThemeId;
  favoriteTheme: ThemeId | null;
  ip: string;
  port: string;
  pairingPort: string;
  pairingCode: string;
  onUpdateIp: (ip: string) => void;
  onUpdatePort: (port: string) => void;
  onUpdatePairingPort: (port: string) => void;
  onUpdatePairingCode: (code: string) => void;
  onSelectFavorite: (theme: ThemeId) => void;
  onClose: () => void;
}

export const AdbGuideDrawer: React.FC<AdbGuideDrawerProps> = ({
  open,
  lang,
  theme,
  favoriteTheme,
  ip,
  port,
  pairingPort,
  pairingCode,
  onUpdateIp,
  onUpdatePort,
  onUpdatePairingPort,
  onUpdatePairingCode,
  onSelectFavorite,
  onClose,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const isAr = lang === 'ar';
  const spec = THEME_SPECS[theme];

  if (!open) return null;

  const commands = [
    {
      id: 'pair',
      step: isAr ? '1. إقران الجهاز لأول مرة' : '1. Pair your TV once',
      note: isAr
        ? 'من شاشة Wireless debugging اضغط Pair device with pairing code واستبدل المنفذ والرمز.'
        : 'In Wireless debugging, tap Pair device with pairing code and enter the displayed port & code.',
      cmd: `adb pair ${ip}:${pairingPort} ${pairingCode}`,
    },
    {
      id: 'connect',
      step: isAr ? '2. الاتصال عبر الشبكة المحلية' : '2. Connect over local Wi-Fi',
      note: isAr
        ? 'استخدم IP والمنفذ الظاهرين في صورتك الحالية أو حدّثهما أعلاه إذا تغيّرا.'
        : 'Uses the IP and port shown in your attached photo — edit above if they change.',
      cmd: `adb connect ${ip}:${port}`,
    },
    {
      id: 'verify',
      step: isAr ? '3. التأكد من اتصال DREAM_TV' : '3. Verify DREAM_TV connection',
      note: isAr
        ? 'يجب أن يظهر الجهاز بحالة device قبل أي تثبيت.'
        : 'Confirm your device shows as connected before installing a launcher.',
      cmd: `adb devices -l`,
    },
    {
      id: 'install',
      step: isAr ? `4. تثبيت ${spec.recommendedLauncher[lang]}` : `4. Install ${spec.recommendedLauncher[lang]}`,
      note: isAr
        ? 'بعد تحميل ملف APK الرسمي للـ Launcher على حاسوبك أو عبر Downloader على التلفاز.'
        : 'After downloading the official launcher APK onto your computer (or via Downloader on TV).',
      cmd: `adb install -r ${spec.recommendedLauncher.en.toLowerCase().replace(/\s+/g, '-')}.apk`,
    },
    {
      id: 'disconnect',
      step: isAr ? '5. فصل الاتصال بعد الانتهاء' : '5. Disconnect when finished',
      note: isAr
        ? 'ثم أعد إيقاف تصحيح الأخطاء اللاسلكي لحماية شبكتك المنزلية.'
        : 'Then switch Wireless debugging off on the TV for security.',
      cmd: `adb disconnect ${ip}:${port}`,
    },
  ];

  const speedCommands = [
    {
      id: 'spd-anim-win',
      label: isAr ? 'تسريع حركة النوافذ (0.5x)' : 'Faster window animations (0.5x)',
      cmd: 'adb shell settings put global window_animation_scale 0.5',
    },
    {
      id: 'spd-anim-tr',
      label: isAr ? 'تسريع الانتقالات (0.5x)' : 'Faster transitions (0.5x)',
      cmd: 'adb shell settings put global transition_animation_scale 0.5',
    },
    {
      id: 'spd-anim-dur',
      label: isAr ? 'تسريع مؤثرات القوائم (0.5x)' : 'Faster animator scale (0.5x)',
      cmd: 'adb shell settings put global animator_duration_scale 0.5',
    },
    {
      id: 'spd-cache',
      label: isAr ? 'مسح التخزين المؤقت بأمان' : 'Safely trim temporary caches',
      cmd: 'adb shell pm trim-caches 999999999999999',
    },
    {
      id: 'spd-dexopt',
      label: isAr ? 'تحسين سرعة فتح التطبيقات' : 'Optimize app launch speed',
      cmd: 'adb shell cmd package bg-dexopt-job',
    },
  ];

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback silently inside sandboxed frames
    }
    setCopiedKey(id);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'دليل التطبيق عبر ADB' : 'ADB setup guide'}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={isAr ? 'إغلاق الخلفية' : 'Close drawer'}
        className="flex-1 cursor-default"
      />

      <aside
        dir={isAr ? 'rtl' : 'ltr'}
        className="flex h-full w-full max-w-lg flex-col bg-[#111317] ring-1 ring-white/12 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] px-6 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <Terminal className={`w-4 h-4 shrink-0 ${spec.accentTextClass}`} />
            <h3 className="text-base font-semibold text-white truncate">
              {isAr ? 'دليل تطبيق الواجهة عبر ADB' : 'Apply Redesign via ADB'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white/[0.08] p-1.5 text-neutral-300 hover:bg-white/[0.15] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="studio-scroll flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Preferred design mapping */}
          <div className="rounded-xl bg-white/[0.04] p-4 ring-1 ring-white/[0.08] space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] text-neutral-400">
                  {isAr ? 'التصميم الحالي وتوصيته العملية' : 'Current style & matching launcher'}
                </div>
                <div className="mt-0.5 text-sm font-semibold text-white">
                  {spec.name[lang]} · {spec.recommendedLauncher[lang]}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectFavorite(theme)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap cursor-pointer ${
                  favoriteTheme === theme
                    ? spec.accentBgClass
                    : 'bg-white/[0.08] text-neutral-200 hover:bg-white/[0.15]'
                }`}
              >
                <Star className={`w-3 h-3 ${favoriteTheme === theme ? 'fill-current' : ''}`} />
                <span>
                  {favoriteTheme === theme
                    ? isAr
                      ? 'معتمد'
                      : 'Preferred'
                    : isAr
                    ? 'اعتماد'
                    : 'Save'}
                </span>
              </button>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed">{spec.launcherHint[lang]}</p>
          </div>

          {/* Editable DREAM_TV connection parameters */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-neutral-200">
              {isAr ? 'بيانات جهاز DREAM_TV (قابلة للتعديل لتحديث الأوامر)' : 'DREAM_TV connection values'}
            </h4>
            <div dir="ltr" className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-[11px] text-neutral-400">IP Address</span>
                <input
                  type="text"
                  value={ip}
                  onChange={(e) => onUpdateIp(e.target.value)}
                  className="w-full rounded-lg bg-[#090A0D] px-3 py-2 font-mono text-xs text-white ring-1 ring-white/12 focus:outline-none focus:ring-white/40 tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-neutral-400">Debug Port</span>
                <input
                  type="text"
                  value={port}
                  onChange={(e) => onUpdatePort(e.target.value)}
                  className="w-full rounded-lg bg-[#090A0D] px-3 py-2 font-mono text-xs text-white ring-1 ring-white/12 focus:outline-none focus:ring-white/40 tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-neutral-400">Pairing Port</span>
                <input
                  type="text"
                  value={pairingPort}
                  onChange={(e) => onUpdatePairingPort(e.target.value)}
                  className="w-full rounded-lg bg-[#090A0D] px-3 py-2 font-mono text-xs text-white ring-1 ring-white/12 focus:outline-none focus:ring-white/40 tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-neutral-400">Pairing Code</span>
                <input
                  type="text"
                  value={pairingCode}
                  onChange={(e) => onUpdatePairingCode(e.target.value)}
                  className="w-full rounded-lg bg-[#090A0D] px-3 py-2 font-mono text-xs text-white ring-1 ring-white/12 focus:outline-none focus:ring-white/40 tabular-nums"
                />
              </label>
            </div>
          </div>

          {/* Copyable command steps */}
          <div className="space-y-4">
            {commands.map((item) => (
              <div key={item.id} className="space-y-1.5 border-b border-white/[0.07] pb-4 last:border-b-0">
                <div className="text-xs font-semibold text-white">{item.step}</div>
                <p className="text-[11px] text-neutral-400 leading-relaxed">{item.note}</p>
                <div className="flex items-center justify-between gap-2 rounded-lg bg-[#08090C] px-3 py-2.5 ring-1 ring-white/10">
                  <code
                    dir="ltr"
                    className="font-mono text-[11px] text-neutral-100 overflow-x-auto whitespace-nowrap tabular-nums"
                  >
                    {item.cmd}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.id, item.cmd)}
                    className="shrink-0 inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[10px] font-medium text-white hover:bg-white/20 transition-colors cursor-pointer"
                  >
                    {copiedKey === item.id ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>{isAr ? 'تم' : 'Copied'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>{isAr ? 'نسخ' : 'Copy'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Safe Speed Optimization ADB Commands */}
          <div className="rounded-xl bg-white/[0.04] p-4 ring-1 ring-white/[0.09] space-y-3">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-sky-400 shrink-0" />
              <h4 className="text-xs font-semibold text-white">
                {isAr ? 'أوامر آمنة لزيادة سرعة DREAM_TV' : 'Safe Speed Boost Commands'}
              </h4>
            </div>
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              {isAr
                ? 'هذه الأوامر تضاعف سرعة الاستجابة وتفرغ الملفات المؤقتة دون حذف أي تطبيق أو حساب أو إعداد.'
                : 'These commands speed up transitions and clear temp caches without deleting any apps, logins, or settings.'}
            </p>
            <div className="space-y-2.5">
              {speedCommands.map((item) => (
                <div key={item.id} className="space-y-1">
                  <div className="text-[11px] text-neutral-300">{item.label}</div>
                  <div className="flex items-center justify-between gap-2 rounded-lg bg-[#08090C] px-3 py-2 ring-1 ring-white/10">
                    <code
                      dir="ltr"
                      className="font-mono text-[10px] text-neutral-100 overflow-x-auto whitespace-nowrap"
                    >
                      {item.cmd}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopy(item.id, item.cmd)}
                      className="shrink-0 inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[10px] font-medium text-white hover:bg-white/20 transition-colors cursor-pointer"
                    >
                      {copiedKey === item.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span>{isAr ? 'تم' : 'Copied'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>{isAr ? 'نسخ' : 'Copy'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* System settings preservation guarantee */}
          <div className="flex items-start gap-2.5 rounded-xl bg-emerald-500/10 p-3.5 ring-1 ring-emerald-400/25 text-xs text-emerald-100 leading-relaxed">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
            <span>
              {isAr
                ? 'ضمان النظام: تثبيت اللانشر يغيّر الشاشة الرئيسية ومظهر القوائم فقط. لا يتم حذف أو استبعاد أو نقل أي إعداد من إعدادات DREAM_TV الأصلية (الشبكة، الحسابات، خيارات المطوّر، حول الجهاز، وإعادة ضبط المصنع)، ويمكنك العودة للواجهة الأصلية في أي وقت.'
                : 'System guarantee: installing a launcher changes only the Home screen and visual menu layout. None of DREAM_TV’s original settings (Network, Accounts, Developer options, About, Factory reset) are removed or moved, and you can switch back anytime.'}
            </span>
          </div>

          {/* Security reminder */}
          <div className="flex items-start gap-2.5 rounded-xl bg-amber-500/10 p-3.5 ring-1 ring-amber-400/20 text-xs text-amber-200 leading-relaxed">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
            <span>
              {isAr
                ? 'تنبيه أمان: لا تنسَ تعطيل تصحيح الأخطاء اللاسلكي بعد الانتهاء من التثبيت، ولا تعطّل اللانشر الأصلي قبل التأكد من عمل اللانشر الجديد.'
                : 'Security note: turn Wireless debugging off when finished, and always verify your new launcher works before disabling the stock home screen.'}
            </span>
          </div>
        </div>
      </aside>
    </div>
  );
};
