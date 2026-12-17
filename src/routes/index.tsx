import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { OnboardingWizard } from "@/components/OnboardingWizard";
import { ONBOARD_FLAG } from "@/components/ParkerChat";
import { Activity, ClipboardCheck, Trophy, ArrowRight } from "lucide-react";
import heroLogo from "@/assets/vitamove-logo.png";
import { useTr } from "@/lib/i18n";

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

function Index() {
  const tr = useTr();
  const [open, setOpen] = useState(false);

  // Parker's "Begin Onboarding" shortcut sets a flag and navigates here.
  useEffect(() => {
    const start = () => {
      if (sessionStorage.getItem(ONBOARD_FLAG)) {
        sessionStorage.removeItem(ONBOARD_FLAG);
        setOpen(true);
      }
    };
    start();
    window.addEventListener("vitamove:onboard", start);
    return () => window.removeEventListener("vitamove:onboard", start);
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <section className="grid gap-10 md:grid-cols-[1.25fr_1fr] md:items-center py-12 sm:py-20 border-b border-border">
        <div>
          <h1 className="text-4xl sm:text-5xl font-bold text-navy leading-[1.15]">
            {tr("Daily movement support for life with Parkinson's.")}
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            {tr("Guided exercises, a simple daily plan, and progress you can share with your clinician. Designed with movement specialists and built with larger text and slower pacing.")}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              size="lg"
              onClick={() => setOpen(true)}
              className="bg-amber text-amber-foreground hover:bg-amber/90 text-lg font-semibold px-7 py-6 rounded-full"
            >
              {tr("Start onboarding")}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="text-lg font-semibold px-7 py-6 rounded-full border-2 border-navy text-navy hover:bg-navy hover:text-navy-foreground"
            >
              <Link to="/dashboard">{tr("Go to dashboard")}</Link>
            </Button>
          </div>
        </div>
        <div className="flex justify-center md:justify-end">
          <img
            src={heroLogo}
            alt="VitaMove Parkinson's"
            className="w-full max-w-xl"
          />
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <ul className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
          {[
            { icon: Activity, to: "/dashboard", title: "Daily dashboard", desc: "Today's exercises, your streak, and reminders in one place." },
            { icon: ClipboardCheck, to: "/screening", title: "Screening", desc: "Short check-ins and a finger-tap test to track changes over time." },
            { icon: Trophy, to: "/rewards", title: "Rewards", desc: "Earn stars for completed sessions and unlock companion skins." },
          ].map(({ icon: Icon, to, title, desc }) => (
            <li key={to} className="bg-card">
              <Link to={to} className="group flex h-full flex-col p-6 hover:bg-secondary/60 transition-colors">
                <Icon className="h-6 w-6 text-teal" />
                <h2 className="mt-4 text-xl font-bold text-navy">{tr(title)}</h2>
                <p className="mt-2 text-base text-muted-foreground">{tr(desc)}</p>
                <span className="mt-auto pt-5 inline-flex items-center text-base font-semibold text-navy">
                  {tr("Open")}
                  <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <OnboardingWizard open={open} onOpenChange={setOpen} />
    </div>
  );
}
