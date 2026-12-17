import { Link } from "@tanstack/react-router";
import { Flame, Settings, Star } from "lucide-react";
import { useState } from "react";
import logo from "@/assets/vitamove-logo.png";
import { useWellness, wellnessStore } from "@/lib/wellness-store";
import { AvatarFigure } from "@/components/AvatarFigure";
import { SettingsDialog } from "@/components/SettingsDialog";
import { ReminderWatcher } from "@/components/ReminderWatcher";
import { useT, type Key } from "@/lib/i18n";

const NAV: { to: "/" | "/dashboard" | "/screening" | "/rewards" | "/clinician" | "/community" | "/therapy"; key: Key; highlight?: boolean }[] = [
  { to: "/", key: "nav.home" },
  { to: "/dashboard", key: "nav.dashboard" },
  { to: "/screening", key: "nav.screening" },
  { to: "/rewards", key: "nav.rewards" },
  { to: "/clinician", key: "nav.clinician" },
  { to: "/community", key: "nav.community" },
  { to: "/therapy", key: "nav.hub", highlight: true },
];

/* One bar on desktop: logo, navigation, then streak, stars and settings. Phones get a second row for the Movement hub. */
export function SiteHeader() {
  const { stars, equippedSkin } = useWellness();
  const streak = wellnessStore.streak();
  const t = useT();
  const [settingsOpen, setSettingsOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b border-border">
      <ReminderWatcher />
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 sm:px-6 py-2">
        <Link to="/" className="shrink-0" aria-label="VitaMove Parkinson's home">
          <img src={logo} alt="VitaMove Parkinson's" className="h-11 sm:h-12 w-auto max-w-none object-contain" />
        </Link>

        <nav className="hidden md:flex flex-1 items-center justify-center gap-0.5 text-sm font-semibold whitespace-nowrap" aria-label="Primary">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className={
                item.highlight
                  ? "px-3 py-2 rounded-full bg-amber text-amber-foreground font-bold hover:bg-amber/90 transition"
                  : "px-2.5 py-2 rounded-md text-navy hover:bg-secondary transition"
              }
              activeProps={{
                className: item.highlight
                  ? "px-3 py-2 rounded-full bg-navy text-navy-foreground font-bold"
                  : "px-2.5 py-2 rounded-md bg-secondary text-navy",
              }}
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2" aria-label="Your wellness tracking">
          <Link
            to="/rewards"
            className="hidden 2xl:flex items-center rounded-full bg-card border border-border p-0.5 hover:scale-105 transition"
            aria-label="Your companion: change skins in Rewards"
          >
            <AvatarFigure skin={equippedSkin} size={40} showHalo={false} />
          </Link>
          <div
            className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5"
            aria-label={`${streak} ${t("header.streak")}`}
          >
            <Flame className="h-4 w-4 text-flame" aria-hidden />
            <span className="text-sm font-bold text-navy whitespace-nowrap tabular-nums">
              {streak}
              <span className="hidden 2xl:inline"> {t("header.streak")}</span>
              <span className="2xl:hidden"> {t("header.streakShort")}</span>
            </span>
          </div>
          <div
            key={stars}
            className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 animate-scale-in"
            aria-label={`${stars} ${t("header.stars")}`}
          >
            <Star className="h-4 w-4 fill-star text-star" aria-hidden />
            <span className="text-sm font-bold text-navy whitespace-nowrap tabular-nums">
              <span className="hidden 2xl:inline">{t("header.stars")}: </span>
              {stars}
              <span className="2xl:hidden"> ★</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label={t("header.settings")}
            title={t("header.settings")}
            className="flex h-9 w-9 items-center justify-center rounded-full text-navy hover:bg-secondary transition"
          >
            <Settings className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>

      {/* Phones: the main nav is hidden, so show the Movement hub link on its own row. */}
      <div className="md:hidden border-t border-border px-4 py-2">
        <Link to="/therapy" className="block rounded-full bg-amber text-amber-foreground text-center font-bold py-2.5">
          {t("nav.hub")}
        </Link>
      </div>
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </header>
  );
}
