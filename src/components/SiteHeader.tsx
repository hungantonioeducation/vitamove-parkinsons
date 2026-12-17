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

export function SiteHeader() {
  const { stars, equippedSkin } = useWellness();
  const streak = wellnessStore.streak();
  const t = useT();
  const [settingsOpen, setSettingsOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 flex flex-col">
      <ReminderWatcher />
      <div className="bg-secondary text-navy text-center px-4 py-2 text-[0.95rem] font-medium border-b border-border">
        {t("header.disclaimer")}
      </div>
      <div className="bg-card border-b border-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 sm:px-6 py-3">
          <Link to="/" className="flex items-center gap-3 group" aria-label="VitaMove Parkinson's home">
            <img src={logo} alt="VitaMove Parkinson's" className="h-12 sm:h-14 w-auto max-w-none shrink-0 object-contain" />
          </Link>

          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3" aria-label="Your wellness tracking">
            <Link
              to="/rewards"
              className="hidden sm:flex items-center rounded-full bg-card border-2 border-navy p-1 hover:scale-105 transition"
              aria-label="Your companion: change skins in Rewards"
            >
              <AvatarFigure skin={equippedSkin} size={48} showHalo={false} />
            </Link>
            <div
              className="flex items-center gap-2 rounded-full bg-secondary px-3 sm:px-4 py-2 border border-border"
              aria-label={`${streak} ${t("header.streak")}`}
            >
              <Flame className="h-5 w-5 text-flame" aria-hidden />
              <span className="text-base font-bold text-navy whitespace-nowrap tabular-nums">
                {streak}
                <span className="hidden sm:inline"> {t("header.streak")}</span>
                <span className="sm:hidden"> {t("header.streakShort")}</span>
              </span>
            </div>
            <div
              key={stars}
              className="flex items-center gap-2 rounded-full bg-card border border-border px-3 sm:px-4 py-2 animate-scale-in"
              aria-label={`${stars} ${t("header.stars")}`}
            >
              <Star className="h-5 w-5 fill-star text-star" aria-hidden />
              <span className="text-base font-bold text-navy whitespace-nowrap tabular-nums">
                <span className="hidden sm:inline">{t("header.stars")}: </span>
                {stars}
                <span className="sm:hidden"> ★</span>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label={t("header.settings")}
              title={t("header.settings")}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-navy hover:bg-secondary transition"
            >
              <Settings className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>
        {/* Main nav gets its own row so it never pushes the streak and stars off screen. */}
        <nav
          className="hidden md:flex flex-wrap justify-center items-center gap-1 text-base font-semibold border-t border-border px-4 py-2"
          aria-label="Primary"
        >
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className={
                item.highlight
                  ? "px-4 py-2 rounded-full bg-amber text-amber-foreground font-bold hover:bg-amber/90 transition"
                  : "px-4 py-2 rounded-full text-navy hover:bg-secondary transition"
              }
              activeProps={{
                className: item.highlight
                  ? "px-4 py-2 rounded-full bg-navy text-navy-foreground font-bold"
                  : "px-4 py-2 rounded-full bg-navy text-navy-foreground",
              }}
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>
        {/* Phones: the main nav is hidden, so show the Movement Hub link here. */}
        <div className="md:hidden border-t border-border px-4 py-2">
          <Link to="/therapy" className="block rounded-full bg-amber text-amber-foreground text-center font-bold py-2.5">
            {t("nav.hub")}
          </Link>
        </div>
      </div>
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </header>
  );
}
