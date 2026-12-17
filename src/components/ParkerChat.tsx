import { useEffect, useRef, useState } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { ArrowRight, MessageCircle, Send, X } from "lucide-react";
import { AvatarFigure } from "@/components/AvatarFigure";
import { on, useWellness } from "@/lib/wellness-store";

/* Parker's guide: free-text questions, step-by-step answers and one-tap shortcuts.
   Rule-based and fully on-device: no API key or network call needed. */

export const ONBOARD_FLAG = "vitamove.openOnboarding";

type AppRoute = "/" | "/dashboard" | "/screening" | "/rewards" | "/therapy";
type Action = { label: string; to?: AppRoute; onboard?: boolean };
type Msg = { from: "parker" | "user"; text: string; actions?: Action[] };

const PRESETS: { q: string; a: string }[] = [
  {
    q: "What are tremors?",
    a: "Tremors are involuntary, rhythmic shaking, often in the hands at rest. Gentle seated movement and slow breathing can help you feel more in control day to day over time.",
  },
  {
    q: "How do I earn more stars?",
    a: "Complete daily tasks on your Dashboard, especially Targeted Movement Therapy. Each session earns stars you can spend in the Rewards store.",
  },
];

const SUGGESTIONS = ["Where do I start?", "What should I do today?", "How do I check in?", "Where are my stars?"];

const MENU_ACTIONS: Action[] = [
  { label: "Daily Dashboard", to: "/dashboard" },
  { label: "Movement Screening", to: "/screening" },
  { label: "Wellness Rewards", to: "/rewards" },
];

function getAdvice(raw: string): Omit<Msg, "from"> {
  const q = raw.toLowerCase();
  const has = (...words: string[]) => words.some((w) => q.includes(w));
  if (has("start", "begin", "onboard", "new here", "set up", "setup", "sign up", "first")) {
    return {
      text: "Welcome! The best first step is onboarding. It takes about two minutes and personalizes your plan. You can skip it any time.",
      actions: [{ label: "Begin Onboarding", onboard: true }, { label: "Skip to Dashboard", to: "/dashboard" }],
    };
  }
  if (has("reward", "star", "skin", "point", "badge", "celebrat", "prize")) {
    return {
      text: "To see your stars and unlock companion skins, open Wellness Rewards. Stars are earned by completing routines and check-ins.",
      actions: [{ label: "Open Wellness Rewards", to: "/rewards" }],
    };
  }
  if (has("screen", "check-in", "check in", "checkin", "how i feel", "feel today", "assess", "test", "symptom")) {
    return {
      text: "Movement Screening is a quick check-in about how you feel today. Your plan adjusts based on your answers, so answer honestly.",
      actions: [{ label: "Open Movement Screening", to: "/screening" }],
    };
  }
  if (has("routine", "daily", "today", "streak", "reminder", "exercise", "schedule", "dashboard", "plan", "workout")) {
    return {
      text: "Your Daily Dashboard shows today's routine, your streak, and reminders. Start there each morning.",
      actions: [{ label: "Go to Daily Dashboard", to: "/dashboard" }],
    };
  }
  if (has("help", "where", "navigate", "menu", "what can", "how do", "guide", "lost")) {
    return { text: "I can point you to any part of VitaMove. Here's the quick map:", actions: MENU_ACTIONS };
  }
  return {
    text: "I'm not sure about that one. Try asking about your daily routine, a check-in, rewards, or getting started. Or tap a section below:",
    actions: MENU_ACTIONS,
  };
}

export function ParkerChat() {
  const { equippedSkin } = useWellness();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    {
      from: "parker",
      text: "hi I'm Parker 👋 Ask me where to go or what to do next, or tap a suggestion.",
      actions: [{ label: "Begin Onboarding", onboard: true }],
    },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return on("openParker", (payload) => {
      setOpen(true);
      if (typeof payload === "string") {
        setMessages((m) => [...m, { from: "parker", text: payload }]);
      }
    });
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 99999, behavior: "smooth" });
  }, [messages, open]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const reply = getAdvice(t);
    setMessages((m) => [...m, { from: "user", text: t }, { from: "parker", ...reply }]);
    setInput("");
  };

  const askPreset = (preset: { q: string; a: string }) => {
    setMessages((m) => [...m, { from: "user", text: preset.q }]);
    setTimeout(() => {
      setMessages((m) => [...m, { from: "parker", text: preset.a }]);
    }, 400);
  };

  const runAction = (a: Action) => {
    if (a.onboard) {
      setOpen(false);
      sessionStorage.setItem(ONBOARD_FLAG, "1");
      if (pathname === "/") {
        window.dispatchEvent(new Event("vitamove:onboard"));
      } else {
        navigate({ to: "/" });
      }
      return;
    }
    if (a.to) {
      setOpen(false);
      navigate({ to: a.to });
    }
  };

  return (
    <>
      {/* Launcher */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close Parker chat" : "Open Parker chat"}
        className="fixed bottom-5 right-5 z-[90] h-16 w-16 rounded-full bg-card border-2 border-navy flex items-center justify-center hover:scale-105 transition"
      >
        <AvatarFigure skin={equippedSkin} size={48} showHalo={false} />
        <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-leaf border-2 border-card" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Parker companion chat"
          className="fixed bottom-24 right-5 z-[91] w-[min(380px,calc(100vw-2rem))] max-h-[75vh] rounded-lg bg-card border-2 border-navy flex flex-col overflow-hidden animate-scale-in"
        >
          <div className="bg-navy text-navy-foreground px-4 py-3 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-card flex items-center justify-center">
              <AvatarFigure skin={equippedSkin} size={34} showHalo={false} />
            </div>
            <div className="flex-1">
              <div className="text-base font-bold">Parker</div>
              <div className="text-xs opacity-80">Your wellness companion</div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="p-1.5 rounded-md hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 min-h-[220px] overflow-y-auto p-4 space-y-3 bg-secondary/40">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.from === "parker" ? "justify-start" : "justify-end"}`}>
                <div className={`max-w-[88%] ${m.from === "parker" ? "w-full" : ""}`}>
                  <div
                    className={`px-3 py-2 rounded-full text-sm leading-snug ${
                      m.from === "parker"
                        ? "bg-card border border-border text-foreground rounded-bl-sm"
                        : "bg-navy text-navy-foreground rounded-br-sm"
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.actions && m.actions.length > 0 && (
                    <div className="mt-2 flex flex-col gap-2">
                      {m.actions.map((a) => (
                        <button
                          key={a.label}
                          type="button"
                          onClick={() => runAction(a)}
                          className={`flex items-center justify-between gap-2 rounded-full px-3 py-2 text-sm font-semibold transition ${
                            a.onboard
                              ? "bg-amber text-amber-foreground hover:bg-amber/90"
                              : "border-2 border-navy text-navy hover:bg-navy hover:text-navy-foreground"
                          }`}
                        >
                          {a.label}
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-border p-3 space-y-2">
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="text-xs px-2.5 py-1.5 rounded-full bg-background text-navy border border-border hover:border-navy"
                >
                  {s}
                </button>
              ))}
              {PRESETS.map((p) => (
                <button
                  key={p.q}
                  type="button"
                  onClick={() => askPreset(p)}
                  className="text-xs px-2.5 py-1.5 rounded-full bg-secondary text-navy hover:bg-navy hover:text-navy-foreground transition flex items-center gap-1 border border-border"
                >
                  <MessageCircle className="h-3 w-3" /> {p.q}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex gap-2"
            >
              <label htmlFor="parker-input" className="sr-only">
                Ask Parker
              </label>
              <input
                id="parker-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Parker anything…"
                className="flex-1 min-w-0 rounded-full border-2 border-border bg-background px-3 py-2 text-sm focus:border-navy outline-none"
              />
              <button
                type="submit"
                aria-label="Send"
                disabled={!input.trim()}
                className="rounded-md bg-navy text-navy-foreground px-3 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
