import React, { useEffect, useRef, useState } from 'react';
import { MicOff, Send, X } from 'lucide-react';
import { Lang, ThemeId } from '../../types';

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface VoiceOverlayProps {
  open: boolean;
  lang: Lang;
  theme: ThemeId;
  onClose: () => void;
  onExecuteCommand: (commandText: string) => void;
}

const SAMPLE_COMMANDS = [
  { ar: 'افتح يوتيوب', en: 'Open YouTube' },
  { ar: 'ارفع الصوت', en: 'Volume up' },
  { ar: 'اكتم الصوت', en: 'Mute' },
  { ar: 'القناة التالية', en: 'Next channel' },
  { ar: 'افتح الإعدادات', en: 'Open settings' },
  { ar: 'تغيير الخلفية', en: 'Wallpapers' },
  { ar: 'تصحيح الأخطاء', en: 'Debugging' },
];

export const VoiceOverlay: React.FC<VoiceOverlayProps> = ({
  open,
  lang,
  onClose,
  onExecuteCommand,
}) => {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const isAr = lang === 'ar';

  useEffect(() => {
    if (!open) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setListening(false);
      setStatusNote(null);
      return;
    }
    setTranscript('');
    setStatusNote(null);
  }, [open]);

  if (!open) return null;

  const startListening = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechCtor) {
      setStatusNote(
        isAr
          ? 'اختر أمراً أو اكتب أدناه.'
          : 'Pick or type a command below.'
      );
      return;
    }

    try {
      const rec = new SpeechCtor();
      rec.lang = isAr ? 'ar-SA' : 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (ev) => {
        const text = ev.results?.[0]?.[0]?.transcript || '';
        setTranscript(text);
        setListening(false);
        if (text.trim()) onExecuteCommand(text.trim());
      };
      rec.onerror = () => {
        setListening(false);
        setStatusNote(
          isAr
            ? 'تعذر الوصول للميكروفون.'
            : 'Microphone unavailable.'
        );
      };
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      setListening(true);
      setStatusNote(isAr ? 'جارٍ الاستماع...' : 'Listening...');
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const stopListening = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setListening(false);
    setStatusNote(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transcript.trim()) return;
    onExecuteCommand(transcript.trim());
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'الأوامر الصوتية' : 'Voice commands'}
      className="tv-screen-enter absolute inset-x-0 bottom-0 z-40 p-5 sm:p-6"
    >
      <div className="mx-auto max-w-xl rounded-[26px] bg-black/72 px-5 py-4 backdrop-blur-2xl tvos-glass space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            {/* Luminous Siri-inspired breathing orb */}
            <button
              type="button"
              onClick={listening ? stopListening : startListening}
              aria-label={listening ? (isAr ? 'إيقاف' : 'Stop') : isAr ? 'استماع' : 'Listen'}
              className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full cursor-pointer transition-transform hover:scale-105"
            >
              <span
                aria-hidden="true"
                className="siri-orb-spin absolute inset-0 rounded-full"
                style={{
                  background:
                    'conic-gradient(from 90deg, #38BDF8, #818CF8, #E879F9, #34D399, #38BDF8)',
                }}
              />
              <span className="absolute inset-[2px] rounded-full bg-black/55 backdrop-blur-md" />
              {listening && <MicOff className="relative z-10 w-3.5 h-3.5 text-white" />}
            </button>

            <div className="min-w-0">
              <div className="text-[13px] font-medium text-white truncate">
                {statusNote || (isAr ? 'كيف يمكنني مساعدتك؟' : 'How can I help?')}
              </div>
              <div className="text-[10px] text-white/50 truncate">
                {isAr ? 'اضغط الدائرة للتحدث أو اختر أمراً' : 'Tap orb to speak or select below'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="rounded-full bg-white/10 p-1.5 text-white/70 hover:bg-white/20 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder={isAr ? 'اكتب أمراً مثل: افتح يوتيوب' : 'Type a command...'}
            className="flex-1 rounded-full bg-white/[0.08] px-4 py-1.5 text-xs text-white placeholder:text-white/40 ring-1 ring-white/12 focus:outline-none focus:ring-white/35"
          />
          <button
            type="submit"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-black hover:bg-neutral-200 transition-colors cursor-pointer"
            aria-label={isAr ? 'تنفيذ' : 'Run'}
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5">
          {SAMPLE_COMMANDS.map((cmd) => (
            <button
              key={cmd.en}
              type="button"
              onClick={() => onExecuteCommand(cmd[lang])}
              className="rounded-full bg-white/[0.07] px-3 py-1 text-[10px] font-medium text-white/80 hover:bg-white/[0.16] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              {cmd[lang]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
