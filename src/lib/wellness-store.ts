import { useSyncExternalStore } from "react";

export type SkinId =
  | "default"
  | "leopard"
  | "seasonal"
  | "parker"
  | "santa"
  | "chinese"
  | "swaggy";

type State = {
  stars: number;
  unlockedSkins: SkinId[];
  equippedSkin: SkinId;
  focus: string | null; // dashboard triage focus
};

const listeners = new Set<() => void>();
let state: State = {
  stars: 120,
  unlockedSkins: ["default"],
  equippedSkin: "default",
  focus: null,
};

function set(updater: (s: State) => State) {
  state = updater(state);
  listeners.forEach((l) => l());
}

export const wellnessStore = {
  get: () => state,
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  addStars: (n: number) => set((s) => ({ ...s, stars: s.stars + n })),
  unlock: (skins: SkinId[]) =>
    set((s) => ({
      ...s,
      unlockedSkins: Array.from(new Set([...s.unlockedSkins, ...skins])),
    })),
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
