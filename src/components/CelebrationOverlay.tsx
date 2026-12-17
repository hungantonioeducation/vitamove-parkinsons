import { useEffect, useState } from "react";
import { on } from "@/lib/wellness-store";
import { Sparkles } from "lucide-react";

export function CelebrationOverlay() {
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const off = on("celebrate", (payload) => {
      setMsg(String(payload ?? "🎉 Milestone Reached!"));
      setTimeout(() => setMsg(null), 4500);
    });
    return off;
  }, []);

  if (!msg) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] flex items-start justify-center pt-24 px-4">
      <div className="relative pointer-events-auto max-w-2xl w-full rounded-2xl bg-gradient-to-r from-amber via-flame to-leaf p-1 shadow-2xl animate-scale-in">
        <div className="rounded-[14px] bg-navy text-navy-foreground px-6 py-5 flex items-center gap-4">
          <Sparkles className="h-10 w-10 text-amber animate-pulse shrink-0" />
          <p className="text-xl sm:text-2xl font-bold leading-snug">{msg}</p>
        </div>
        {/* Confetti dots */}
        <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
          {Array.from({ length: 20 }).map((_, i) => (
            <span
              key={i}
              className="absolute h-2 w-2 rounded-full animate-fade-in"
              style={{
                left: `${(i * 53) % 100}%`,
                top: `${(i * 31) % 100}%`,
                background: ["#F5B400", "#2563EB", "#3FB28F", "#E94E1B"][i % 4],
                animationDelay: `${i * 60}ms`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
