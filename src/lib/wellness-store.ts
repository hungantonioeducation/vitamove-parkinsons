import { useSyncExternalStore } from "react";

export type SkinId = "default" | "santa" | "chinese" | "swaggy";

const ALL_SKINS: SkinId[] = ["default", "santa", "chinese", "swaggy"];

// The Parker cap is now the default companion. Older saves that used "parker" map to it.
function normaliseSkin(id: unknown): unknown {
  return id === "parker" ? "default" : id;
}

type State = {
  stars: number;
  unlockedSkins: SkinId[];
  equippedSkin: SkinId;
  focus: string | null; // dashboard triage focus (not saved)
};

// Saved in this browser so stars and skins survive page reloads and new sessions.
const STORAGE_KEY = "vitamove.wellness.v1";

const DEFAULT_STATE: State = {
  stars: 120,
  unlockedSkins: ["default"],
  equippedSkin: "default",
  focus: null,
};

function loadState(): State {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const saved = JSON.parse(raw) as Partial<State>;
    const stars = typeof saved.stars === "number" && Number.isFinite(saved.stars) ? Math.max(0, saved.stars) : DEFAULT_STATE.stars;
    const unlockedSkins = Array.isArray(saved.unlockedSkins)
      ? (saved.unlockedSkins.map(normaliseSkin).filter((k) => ALL_SKINS.includes(k as SkinId)) as SkinId[])
      : [];
    const unlocked = Array.from(new Set<SkinId>(["default", ...unlockedSkins]));
    const savedEquipped = normaliseSkin(saved.equippedSkin) as SkinId;
    const equipped = unlocked.includes(savedEquipped) ? savedEquipped : "default";
    return { stars, unlockedSkins: unlocked, equippedSkin: equipped, focus: null };
  } catch {
    return DEFAULT_STATE;
  }
}

function saveState(s: State) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ stars: s.stars, unlockedSkins: s.unlockedSkins, equippedSkin: s.equippedSkin }),
    );
  } catch {
    // Storage full or blocked (e.g. private mode): keep working in memory.
  }
}

const listeners = new Set<() => void>();
let state: State = loadState();

function set(updater: (s: State) => State) {
  state = updater(state);
  saveState(state);
  listeners.forEach((l) => l());
}

export const wellnessStore = {
  get: () => state,
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  addStars: (n: number) => set((s) => ({ ...s, stars: s.stars + n })),
  /** Free unlock (used for milestones). */
  unlock: (skins: SkinId[]) =>
    set((s) => ({
      ...s,
      unlockedSkins: Array.from(new Set([...s.unlockedSkins, ...skins])),
    })),
  /** Spend stars to unlock a skin. Returns false if it is already owned or too expensive. */
  buy: (skin: SkinId, cost: number): boolean => {
    const s = state;
    if (s.unlockedSkins.includes(skin) || s.stars < cost) return false;
    set((cur) => ({
      ...cur,
      stars: cur.stars - cost,
      unlockedSkins: Array.from(new Set([...cur.unlockedSkins, skin])),
    }));
    return true;
  },
  equip: (skin: SkinId) => set((s) => ({ ...s, equippedSkin: skin })),
  setFocus: (focus: string | null) => set((s) => ({ ...s, focus })),
};

export function useWellness() {
  return useSyncExternalStore(wellnessStore.subscribe, wellnessStore.get, wellnessStore.get);
}

// Simple cross-component event bus for chatbot / celebration triggers
type EventName = "celebrate" | "openParker";
const evtListeners = new Map<EventName, Set<(payload?: unknown) => void>>();

export function emit(evt: EventName, payload?: unknown) {
  evtListeners.get(evt)?.forEach((fn) => fn(payload));
}
export function on(evt: EventName, fn: (payload?: unknown) => void): () => void {
  if (!evtListeners.has(evt)) evtListeners.set(evt, new Set());
  evtListeners.get(evt)!.add(fn);
  return () => {
    evtListeners.get(evt)?.delete(fn);
  };
}
