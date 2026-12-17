import { useSyncExternalStore } from "react";

export type Lang = "en" | "zh";
export type TextSize = "normal" | "large" | "xlarge";

type Settings = {
  lang: Lang;
  textSize: TextSize;
  highContrast: boolean;
  voiceOn: boolean;
  reminderTime: string | null; // "HH:MM" local time
  lastReminderDay: string | null;
};

const KEY = "vitamove.settings.v1";
const DEFAULTS: Settings = {
  lang: "en",
  textSize: "normal",
  highContrast: false,
  voiceOn: false,
  reminderTime: null,
  lastReminderDay: null,
};
const SIZE_PX: Record<TextSize, string> = { normal: "18px", large: "20px", xlarge: "22px" };

function load(): Settings {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const s = { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) };
    if (s.lang !== "en" && s.lang !== "zh") s.lang = "en";
    if (!["normal", "large", "xlarge"].includes(s.textSize)) s.textSize = "normal";
    if (typeof s.reminderTime !== "string" || !/^\d{2}:\d{2}$/.test(s.reminderTime)) s.reminderTime = null;
    return s;
  } catch {
    return DEFAULTS;
  }
}

let state: Settings = load();
const listeners = new Set<() => void>();

/** Apply display and language settings to the page. */
function applyToDocument(s: Settings) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.lang = s.lang === "zh" ? "zh-HK" : "en";
  root.style.fontSize = SIZE_PX[s.textSize];
  root.classList.toggle("high-contrast", s.highContrast);
}

applyToDocument(state);

export const settingsStore = {
  get: () => state,
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  set(patch: Partial<Settings>) {
    state = { ...state, ...patch };
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Storage blocked: keep the setting for this page view only.
    }
    applyToDocument(state);
    listeners.forEach((l) => l());
  },
};

/** The server renders English. During hydration React uses the server snapshot (English) and then switches. */
export function useSettings() {
  return useSyncExternalStore(settingsStore.subscribe, settingsStore.get, () => DEFAULTS);
}
