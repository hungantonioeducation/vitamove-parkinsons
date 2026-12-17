import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, Lock, Sparkles, Star } from "lucide-react";
import { useWellness } from "@/lib/wellness-store";
import { useTr } from "@/lib/i18n";

const CHALLENGES = ["Tremors", "Stiffness", "Balance"] as const;
const PREFERENCES = [
  { id: "seated", label: "Seated", desc: "Low-impact movements from a chair" },
  { id: "dance", label: "Dance", desc: "Music-led rhythmic movement" },
] as const;
const AVATARS = [
  { id: "sky", label: "Sky", color: "bg-[oklch(0.75_0.12_240)]" },
  { id: "leaf", label: "Leaf", color: "bg-leaf" },
  { id: "sun", label: "Sun", color: "bg-amber" },
];
const SKINS = [
  { id: "santa", label: "Santa Parker", cost: 150, emoji: "🎅" },
  { id: "chinese", label: "Chinese Parker", cost: 300, emoji: "🧧" },
  { id: "swaggy", label: "Swaggy Parker", cost: 450, emoji: "😎" },
];

export function OnboardingWizard({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const tr = useTr();
  const { stars } = useWellness();
  const [step, setStep] = useState(0);
  const [challenges, setChallenges] = useState<string[]>([]);
  const [pref, setPref] = useState<string | null>(null);
  const [avatar, setAvatar] = useState<string>("sky");

  const toggle = (c: string) =>
    setChallenges((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const steps = ["Motor challenges", "Exercise style", "Avatar"];
  const canNext = step === 0 ? challenges.length > 0 : step === 1 ? !!pref : true;

  const reset = () => { setStep(0); setChallenges([]); setPref(null); setAvatar("sky"); };

  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) reset(); }}>
      <DialogContent className="max-w-2xl bg-card">
        <DialogHeader>
          <DialogTitle className="text-2xl text-navy">{tr("Welcome — let's set you up")}</DialogTitle>
          <DialogDescription className="text-base">
            {tr("Step {n} of {t}: {name}", { n: step + 1, t: steps.length, name: tr(steps[step]) })}
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-2 mb-4" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={steps.length}>
          {steps.map((_, i) => (
            <div key={i} className={`h-2 flex-1 rounded-full ${i <= step ? "bg-amber" : "bg-secondary"}`} />
          ))}
        </div>

        {step === 0 && (
          <div className="space-y-3">
            <p className="text-base text-muted-foreground">{tr("Select all that apply.")}</p>
            <div className="grid sm:grid-cols-3 gap-3">
              {CHALLENGES.map((c) => {
                const active = challenges.includes(c);
                return (
                  <button
                    key={c}
                    onClick={() => toggle(c)}
                    aria-pressed={active}
                    className={`rounded-xl border-2 p-5 text-left text-lg font-semibold transition ${
                      active ? "border-navy bg-navy text-navy-foreground" : "border-border bg-card text-navy hover:border-navy"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{tr(c)}</span>
                      {active && <Check className="h-5 w-5" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3">
            <p className="text-base text-muted-foreground">{tr("Pick your preferred exercise style.")}</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {PREFERENCES.map((p) => {
                const active = pref === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setPref(p.id)}
                    aria-pressed={active}
                    className={`rounded-xl border-2 p-5 text-left transition ${
                      active ? "border-navy bg-navy text-navy-foreground" : "border-border bg-card text-navy hover:border-navy"
                    }`}
                  >
                    <div className="text-lg font-bold">{tr(p.label)}</div>
                    <div className={`text-base mt-1 ${active ? "text-navy-foreground/85" : "text-muted-foreground"}`}>
                      {tr(p.desc)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <p className="text-base font-semibold text-navy mb-3">{tr("Choose your companion")}</p>
              <div className="grid grid-cols-3 gap-3">
                {AVATARS.map((a) => {
                  const active = avatar === a.id;
                  return (
                    <button
                      key={a.id}
                      onClick={() => setAvatar(a.id)}
                      aria-pressed={active}
                      className={`rounded-xl border-2 p-4 transition ${
                        active ? "border-navy" : "border-border hover:border-navy"
                      }`}
                    >
                      <div className={`mx-auto h-20 w-20 rounded-full ${a.color} flex items-center justify-center text-3xl`}>
                        <Sparkles className="h-8 w-8 text-white" />
                      </div>
                      <div className="mt-2 text-center text-base font-semibold text-navy">{tr(a.label)}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl bg-secondary p-4 border border-border">
              <div className="flex items-center justify-between mb-3">
                <p className="text-base font-bold text-navy">{tr("Premium skins")}</p>
                <div className="flex items-center gap-1 text-sm font-semibold text-navy">
                  <Star className="h-4 w-4 fill-star text-star" />
                  {stars}
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                {stars >= SKINS[0].cost
                  ? tr("You have enough stars to unlock the first tier in the Wellness Store!")
                  : tr("Earn {n} more stars to unlock the first tier.", { n: SKINS[0].cost - stars })}
              </p>
              <div className="grid grid-cols-2 gap-3">
                {SKINS.map((s) => (
                  <div key={s.id} className="relative rounded-lg bg-card border border-border p-4 opacity-80">
                    <div className="absolute top-2 right-2 rounded-full bg-navy/90 p-1.5">
                      <Lock className="h-3.5 w-3.5 text-navy-foreground" />
                    </div>
                    <div className="text-3xl">{s.emoji}</div>
                    <div className="mt-1 text-base font-semibold text-navy">{tr(s.label)}</div>
                    <div className="text-sm text-muted-foreground">{tr("{n} stars", { n: s.cost })}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-between gap-3 pt-2">
          <Button
            variant="outline"
            size="lg"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="text-base"
          >
            {tr("Back")}
          </Button>
          {step < steps.length - 1 ? (
            <Button
              size="lg"
              onClick={() => setStep((s) => s + 1)}
              disabled={!canNext}
              className="bg-amber text-amber-foreground hover:bg-amber/90 text-base font-bold"
            >
              {tr("Continue")}
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={() => onOpenChange(false)}
              className="bg-amber text-amber-foreground hover:bg-amber/90 text-base font-bold"
            >
              {tr("Finish Setup")}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
