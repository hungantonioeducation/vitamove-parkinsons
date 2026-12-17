import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { AvatarFigure } from "@/components/AvatarFigure";
import { on, useWellness } from "@/lib/wellness-store";

type Msg = { from: "parker" | "user"; text: string };

const PRESETS: { q: string; a: string }[] = [
  {
    q: "How do I navigate VitaMove?",
    a: "Use the top menu: Home for the welcome page, Dashboard for today's plan, Screening for your check-ins, and Rewards to spend your stars.",
  },
  {
    q: "What are tremors?",
    a: "Tremors are involuntary, rhythmic shaking — often in the hands at rest. Gentle seated movement, breathing, can help you feel more in control day to day over time.",
  },
  {
    q: "How do I earn more stars?",
    a: "Complete daily tasks on your Dashboard — especially Targeted Movement Therapy. Each session earns stars you can spend in the Rewards store.",
  },
];

export function ParkerChat() {
  const { equippedSkin } = useWellness();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { from: "parker", text: "hi I'm Parker 👋 Ask me anything about VitaMove." },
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

  const ask = (preset: { q: string; a: string }) => {
    setMessages((m) => [...m, { from: "user", text: preset.q }]);
    setTimeout(() => {
      setMessages((m) => [...m, { from: "parker", text: preset.a }]);
    }, 400);
  };

  return (
    <>
      {/* Launcher */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close Parker chat" : "Open Parker chat"}
        className="fixed bottom-5 right-5 z-[90] h-16 w-16 rounded-full bg-card border-2 border-navy shadow-xl flex items-center justify-center hover:scale-105 transition"
      >
        <AvatarFigure skin={equippedSkin} size={48} showHalo={false} />
        <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-leaf border-2 border-card" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Parker companion chat"
          className="fixed bottom-24 right-5 z-[91] w-[min(380px,calc(100vw-2rem))] rounded-2xl bg-card border-2 border-navy shadow-2xl flex flex-col overflow-hidden animate-scale-in"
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

          <div ref={scrollRef} className="flex-1 max-h-80 overflow-y-auto p-4 space-y-3 bg-secondary/40">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.from === "parker" ? "justify-start" : "justify-end"}`}
              >
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm leading-snug ${
                    m.from === "parker"
                      ? "bg-card border border-border text-foreground rounded-bl-sm"
                      : "bg-navy text-navy-foreground rounded-br-sm"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-border p-3 space-y-2">
            <div className="text-xs font-semibold text-muted-foreground">Quick questions</div>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.q}
                  onClick={() => ask(p)}
                  className="text-xs px-2.5 py-1.5 rounded-full bg-secondary text-navy hover:bg-navy hover:text-navy-foreground transition flex items-center gap-1 border border-border"
                >
                  <MessageCircle className="h-3 w-3" /> {p.q}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
              <Send className="h-3 w-3" /> Pick a quick question above.
            </div>
          </div>
        </div>
      )}
    </>
  );
}
