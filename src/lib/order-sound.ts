import { Store } from "@/types/database";

export interface BuiltinOrderSound {
  id: string;
  label: string;
  description: string;
  url: string;
}

export const BUILTIN_ORDER_SOUNDS: BuiltinOrderSound[] = [
  {
    id: "bell-classic",
    label: "Bel Kafe Klasik",
    description: "Nada dua tingkat yang jelas & ramah",
    url: "/sounds/bell-classic.wav",
  },
  {
    id: "chime-modern",
    label: "Chime Modern",
    description: "Tiga nada harmonis untuk resto & food court",
    url: "/sounds/chime-modern.wav",
  },
  {
    id: "ding-soft",
    label: "Ding Kristal Halus",
    description: "Dentingan singkat & tidak bising",
    url: "/sounds/ding-soft.wav",
  },
];

export const DEFAULT_ORDER_SOUND_URL = BUILTIN_ORDER_SOUNDS[0].url;
export const MAX_CUSTOM_SOUND_BYTES = 2 * 1024 * 1024; // 2 MB

const ALLOWED_EXTENSIONS = [".mp3", ".wav", ".ogg"];
const ALLOWED_MIME_TYPES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/wave",
  "audio/ogg",
  "application/ogg",
]);

export function getOrderSoundLocalKey(storeId: string): string {
  return `mukaro_order_sound_${storeId}`;
}

export function isBuiltinOrderSound(url: string): boolean {
  return BUILTIN_ORDER_SOUNDS.some((item) => item.url === url);
}

export function validateCustomAudioFile(file: File): string | null {
  const lowerName = file.name.toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  const hasValidMime = file.type
    ? ALLOWED_MIME_TYPES.has(file.type.toLowerCase())
    : false;

  if (!hasValidExt && !hasValidMime) {
    return "Format file harus .mp3, .wav, atau .ogg.";
  }
  if (file.size > MAX_CUSTOM_SOUND_BYTES) {
    return "Ukuran file audio maksimal 2 MB.";
  }
  return null;
}

export function resolveStoreOrderSoundUrl(
  store: Pick<Store, "id" | "order_sound_url">
): string {
  const fromStore = store.order_sound_url?.trim();
  if (fromStore) return fromStore;

  if (typeof window !== "undefined") {
    try {
      const cached = window.localStorage.getItem(
        getOrderSoundLocalKey(store.id)
      );
      if (cached && cached.trim()) {
        return cached.trim();
      }
    } catch {
      // Ignore storage read errors
    }
  }

  return DEFAULT_ORDER_SOUND_URL;
}

function playSynthChimeFallback(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    const playTone = (freq: number, startOffset: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
      gain.gain.setValueAtTime(0.25, ctx.currentTime + startOffset);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + startOffset + duration
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + startOffset);
      osc.stop(ctx.currentTime + startOffset + duration);
    };

    playTone(880, 0, 0.35);
    playTone(1174.66, 0.14, 0.55);
  } catch {
    // Ignore autoplay restriction errors
  }
}

export function playOrderNotificationSound(
  soundUrl?: string | null,
  onAutoplayBlocked?: () => void
): void {
  if (typeof window === "undefined") return;
  const targetUrl = soundUrl?.trim() || DEFAULT_ORDER_SOUND_URL;

  try {
    const audio = new Audio(targetUrl);
    audio.play().catch((err: unknown) => {
      if (err instanceof DOMException && err.name === "NotAllowedError") {
        onAutoplayBlocked?.();
        return;
      }
      if (targetUrl !== DEFAULT_ORDER_SOUND_URL) {
        new Audio(DEFAULT_ORDER_SOUND_URL).play().catch(() => {
          playSynthChimeFallback();
        });
        return;
      }
      playSynthChimeFallback();
    });
  } catch {
    if (targetUrl !== DEFAULT_ORDER_SOUND_URL) {
      new Audio(DEFAULT_ORDER_SOUND_URL).play().catch(() => {
        playSynthChimeFallback();
      });
      return;
    }
    playSynthChimeFallback();
  }
}
