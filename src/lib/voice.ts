import type { Lang } from "@/lib/settings-store";

/** Speak guidance with the browser's speech synthesis. Silently does nothing if unsupported. */
let lastText = "";
let lastAt = 0;

export function speak(text: string, lang: Lang, opts: { force?: boolean } = {}) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const now = Date.now();
  // Don't repeat the same line, and keep a short gap between prompts so they don't pile up.
  if (!opts.force && (text === lastText || now - lastAt < 4000)) return;
  lastText = text;
  lastAt = now;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === "zh" ? "zh-HK" : "en-US";
  u.rate = 0.95;
  synth.speak(u);
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}
