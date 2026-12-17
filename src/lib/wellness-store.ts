import { useSyncExternalStore } from "react";

export type SkinId = "default" | "santa" | "chinese" | "swaggy";
export type TaskId = "log" | "movement" | "meds" | "arcade";

const ALL_SKINS: SkinId[] = ["default", "santa", "chinese", "swaggy"];

// The Parker cap is the default companion. Older saves that used "parker" map to it.
function normaliseSkin(id: unknown): unknown {
  return id === "parker" ? "default" : id;
}

type State = {
  stars: number;
  unlockedSkins: SkinId[];
  equippedSkin: SkinId;
  focus: string | null; // dashboard triage focus (not saved)
  daily: Record<string, number>; // stars earned per source per day, keyed "YYYY-MM-DD|source"
  tasksDone: Record<string, TaskId[]>; // day -> finished tasks
  activeDays: string[]; // days with at least one finished task (counts toward the streak)
  restDays: string[]; // days covered by a rest day (keeps the streak, does not count as activity)
  restWeeks: string[]; // weeks in which the rest day has been used (one per week)
};

/** Local calendar date as YYYY-MM-DD, offset by n days (negative = past). */
export function dayKey(offset = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
export const todayKey = () => dayKey(0);

/** Monday of the week containing the given day, used to limit the rest day to one per week. */
function weekKey(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const diffToMonday = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - diffToMonday);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Saved in this browser so stars, skins and streaks survive page reloads and new sessions.
const STORAGE_KEY = "vitamove.wellness.v1";

const DEFAULT_STATE: State = {
  stars: 120,
  unlockedSkins: ["default"],
  equippedSkin: "default",
  focus: null,
  daily: {},
  tasksDone: {},
  activeDays: [],
  restDays: [],
  restWeeks: [],
};

const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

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

    const daily: Record<string, number> = {};
    if (saved.daily && typeof saved.daily === "object") {
      for (const [k, v] of Object.entries(saved.daily)) {
        if (typeof v === "number" && Number.isFinite(v) && v >= 0) daily[k] = v;
      }
    }
    const tasksDone: Record<string, TaskId[]> = {};
    if (saved.tasksDone && typeof saved.tasksDone === "object") {
      for (const [k, v] of Object.entries(saved.tasksDone)) tasksDone[k] = strArr(v) as TaskId[];
    }
    return {
      stars,
      unlockedSkins: unlocked,
      equippedSkin: equipped,
      focus: null,
      daily,
      tasksDone,
      activeDays: strArr(saved.activeDays),
      restDays: strArr(saved.restDays),
      restWeeks: strArr(saved.restWeeks),
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function saveState(s: State) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        stars: s.stars,
        unlockedSkins: s.unlockedSkins,
        equippedSkin: s.equippedSkin,
        daily: s.daily,
        tasksDone: s.tasksDone,
        activeDays: s.activeDays,
        restDays: s.restDays,
        restWeeks: s.restWeeks,
      }),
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

/** Streak: consecutive days, ending today (or yesterday, while today is still open), that are active or covered by a rest day. */
function computeStreak(s: State): number {
  const covered = (day: string) => s.activeDays.includes(day) || s.restDays.includes(day);
  let offset = covered(dayKey(0)) ? 0 : -1;
  let count = 0;
  while (covered(dayKey(offset))) {
    count++;
    offset--;
  }
  return count;
}

export const wellnessStore = {
  get: () => state,
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  addStars: (n: number) => set((s) => ({ ...s, stars: s.stars + n })),
  /**
   * Award stars for a source at most `cap` per calendar day in total.
   * Returns the stars actually awarded (0 when the daily cap is already reached).
   */
  awardDaily: (source: string, amount: number, cap: number): number => {
    const today = todayKey();
    const key = `${today}|${source}`;
    const already = state.daily[key] ?? 0;
    const award = Math.max(0, Math.min(amount, cap - already));
    if (award === 0) return 0;
    set((s) => {
      // Drop entries from earlier days so storage doesn't grow forever.
      const daily: Record<string, number> = {};
      for (const [k, v] of Object.entries(s.daily)) if (k.startsWith(today + "|")) daily[k] = v;
      daily[key] = already + award;
      return { ...s, stars: s.stars + award, daily };
    });
    return award;
  },
  /** Stars already earned today from a source. */
  earnedToday: (source: string): number => state.daily[`${todayKey()}|${source}`] ?? 0,
  /** Mark a dashboard task done or undone for a day. Any finished task makes the day active. */
  setTaskDone: (day: string, id: TaskId, done: boolean) =>
    set((s) => {
      const current = s.tasksDone[day] ?? [];
      const next = done ? Array.from(new Set([...current, id])) : current.filter((t) => t !== id);
      const isActive = next.length > 0;
      const activeDays = isActive
        ? Array.from(new Set([...s.activeDays, day]))
        : s.activeDays.filter((d) => d !== day);
      return { ...s, tasksDone: { ...s.tasksDone, [day]: next }, activeDays };
    }),
  /** Use the week's rest day for today or yesterday. Returns false if it's already used this week or the day is already covered. */
  useRestDay: (day: string): boolean => {
    const s = state;
    const week = weekKey(day);
    if (day !== todayKey() && day !== dayKey(-1)) return false; // only today or yesterday
    if (s.restWeeks.includes(week) || s.activeDays.includes(day) || s.restDays.includes(day)) return false;
    set((cur) => ({ ...cur, restDays: [...cur.restDays, day], restWeeks: [...cur.restWeeks, week] }));
    return true;
  },
  streak: (): number => computeStreak(state),
  restAvailable: (): boolean => !state.restWeeks.includes(weekKey(todayKey())),
  /** Unlock a skin with stars. Returns false if it's already owned or too expensive. */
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
