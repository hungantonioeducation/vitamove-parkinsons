import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { OnboardingWizard } from "@/components/OnboardingWizard";
import { Activity, ClipboardCheck, Trophy, ArrowRight, MessageCircle, X, Send, Bot } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VitaMove Parkinson's — Daily movement & wellness support" },
      { name: "description", content: "Personalized movement, daily support, and progress tracking for life with Parkinson's." },
      { property: "og:title", content: "VitaMove Parkinson's" },
      { property: "og:description", content: "Personalized movement, daily support, and progress tracking for life with Parkinson's." },
    ],
  }),
  component: Index,
});

/* ------------------------------------------------------------------
   AI Navigation Assistant
   Gives step-by-step navigation advice and one-tap shortcuts.
   Rule-based and fully on-device: no API key or network call needed.
   ------------------------------------------------------------------ */

type AppRoute = "/dashboard" | "/screening" | "/rewards";
type Action = { label: string; to?: AppRoute; onboard?: boolean };
type Msg = { role: "bot" | "user"; text: string; actions?: Action[] };

function getAdvice(raw: string): Omit<Msg, "role"> {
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
    return {
      text: "I can point you to any part of VitaMove. Here's the quick map:",
      actions: [
        { label: "Daily Dashboard", to: "/dashboard" },
        { label: "Movement Screening", to: "/screening" },
        { label: "Wellness Rewards", to: "/rewards" },
      ],
    };
  }
  return {
    text: "I'm not sure about that one. Try asking about your daily routine, a check-in, rewards, or getting started. Or tap a section below:",
    actions: [
      { label: "Daily Dashboard", to: "/dashboard" },
      { label: "Movement Screening", to: "/screening" },
      { label: "Wellness Rewards", to: "/rewards" },
    ],
  };
}

const SUGGESTIONS = ["Where do I start?", "What should I do today?", "How do I check in?", "Where are my stars?"];

function NavAssistant({ onOpenOnboarding }: { onOpenOnboarding: () => void }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "bot",
      text: "Hi, I'm your VitaMove guide. Ask me where to go or what to do next, or tap a suggestion.",
      actions: [{ label: "Begin Onboarding", onboard: true }],
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, open]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const reply = getAdvice(t);
    setMessages((m) => [...m, { role: "user", text: t }, { role: "bot", ...reply }]);
    setInput("");
  };

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label="VitaMove navigation assistant"
          className="fixed bottom-24 left-4 sm:left-6 z-[80] flex w-[min(380px,calc(100vw-2rem))] max-h-[70vh] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
        >
          <div className="flex items-center justify-between bg-navy px-5 py-4 text-navy-foreground">
            <div className="flex items-center gap-3">
              <Bot className="h-7 w-7" />
              <div>
                <p className="text-lg font-bold leading-tight">VitaMove Guide</p>
                <p className="text-sm opacity-80">Navigation advice</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close guide"
              className="rounded-lg p-2 hover:bg-white/10"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4" style={{ minHeight: 220 }}>
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div className={`max-w-[88%] ${m.role === "user" ? "" : "w-full"}`}>
                  <div
                    className={`rounded-2xl px-4 py-3 text-base leading-relaxed ${
                      m.role === "user" ? "bg-navy text-navy-foreground" : "bg-muted text-foreground"
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.actions && m.actions.length > 0 && (
                    <div className="mt-2 flex flex-col gap-2">
                      {m.actions.map((a) =>
                        a.onboard ? (
                          <Button
                            key={a.label}
                            onClick={() => {
                              setOpen(false);
                              onOpenOnboarding();
                            }}
                            className="justify-start bg-amber text-amber-foreground hover:bg-amber/90 text-base font-bold rounded-xl py-5"
                          >
                            {a.label} <ArrowRight className="ml-auto h-5 w-5" />
                          </Button>
                        ) : (
                          <Button
                            key={a.label}
                            asChild
                            variant="outline"
                            className="justify-start border-2 border-navy text-navy hover:bg-navy hover:text-navy-foreground text-base font-semibold rounded-xl py-5"
                          >
                            <Link to={a.to!} onClick={() => setOpen(false)}>
                              {a.label} <ArrowRight className="ml-auto h-5 w-5" />
                            </Link>
                          </Button>
                        ),
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <div className="border-t border-border p-3">
            <div className="mb-3 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="rounded-full border border-border bg-background px-3 py-1.5 text-sm font-medium text-navy hover:border-navy"
                >
                  {s}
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
              <label htmlFor="nav-assistant-input" className="sr-only">
                Ask the guide
              </label>
              <input
                id="nav-assistant-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask where to go…"
                className="min-w-0 flex-1 rounded-xl border border-border bg-background px-4 py-3 text-base outline-none focus:border-navy"
              />
              <Button type="submit" aria-label="Send" className="bg-navy text-navy-foreground hover:bg-navy/90 rounded-xl px-4">
                <Send className="h-5 w-5" />
              </Button>
            </form>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close guide" : "Open VitaMove guide"}
        className="fixed bottom-5 left-5 z-[80] flex items-center gap-2 rounded-full bg-leaf px-5 py-4 text-lg font-bold text-white shadow-lg hover:shadow-xl transition"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        {!open && <span>Need help?</span>}
      </button>
    </>
  );
}

function Index() {
  const [open, setOpen] = useState(false);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-16">
      <section className="text-center">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-navy leading-tight">
          Personalized movement, daily support,
          <br className="hidden sm:block" />
          <span className="text-leaf"> and progress tracking</span> for life with Parkinson's.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg sm:text-xl text-muted-foreground">
          Built with seniors in mind. Large text, calm pacing, and gentle daily routines
          designed alongside movement specialists.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Button
            size="lg"
            onClick={() => setOpen(true)}
            className="bg-amber text-amber-foreground hover:bg-amber/90 text-xl font-bold px-8 py-7 rounded-xl shadow-lg"
          >
            Begin Onboarding
            <ArrowRight className="ml-2 h-6 w-6" />
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="text-lg font-semibold px-8 py-7 rounded-xl border-2 border-navy text-navy hover:bg-navy hover:text-navy-foreground"
          >
            <Link to="/dashboard">Skip to Dashboard</Link>
          </Button>
        </div>
      </section>

      <section className="mt-20 grid gap-6 sm:grid-cols-3">
        {[
          { icon: Activity, to: "/dashboard", title: "Daily Dashboard", desc: "Your routine, streak, and gentle reminders in one place." },
          { icon: ClipboardCheck, to: "/screening", title: "Movement Screening", desc: "Quick check-ins to keep your plan tuned to how you feel today." },
          { icon: Trophy, to: "/rewards", title: "Wellness Rewards", desc: "Earn stars, unlock companion skins, and celebrate progress." },
        ].map(({ icon: Icon, to, title, desc }) => (
          <Link
            key={to}
            to={to}
            className="group rounded-2xl bg-card border border-border p-6 shadow-sm hover:shadow-md hover:border-navy transition"
          >
            <div className="h-14 w-14 rounded-xl bg-navy flex items-center justify-center">
              <Icon className="h-7 w-7 text-navy-foreground" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-navy">{title}</h2>
            <p className="mt-2 text-base text-muted-foreground">{desc}</p>
            <div className="mt-4 inline-flex items-center text-base font-semibold text-navy group-hover:translate-x-1 transition-transform">
              Open <ArrowRight className="ml-1 h-5 w-5" />
            </div>
          </Link>
        ))}
      </section>

      <OnboardingWizard open={open} onOpenChange={setOpen} />
      <NavAssistant onOpenOnboarding={() => setOpen(true)} />
    </div>
  );
}
