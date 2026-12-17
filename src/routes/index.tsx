import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { OnboardingWizard } from "@/components/OnboardingWizard";
import { Activity, ClipboardCheck, Trophy, ArrowRight } from "lucide-react";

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
    </div>
  );
}
