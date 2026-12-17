import { Link } from "@tanstack/react-router";
import { Flame, Star } from "lucide-react";
import logo from "@/assets/vitamove-logo.png";
import { useWellness } from "@/lib/wellness-store";
import { AvatarFigure } from "@/components/AvatarFigure";

export function SiteHeader() {
  const { stars, equippedSkin } = useWellness();
  return (
    <header className="sticky top-0 z-50 flex flex-col">
      <div className="bg-secondary text-navy text-center px-4 py-2 text-[0.95rem] font-medium border-b border-border">
        Disclaimer: VitaMove is a supportive wellness tool. It does not replace
        professional medical care.
      </div>
      <div className="bg-card border-b border-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 sm:px-6 py-3">
          <Link to="/" className="flex items-center gap-3 group" aria-label="VitaMove Parkinson's home">
            <img
              src={logo}
              alt="VitaMove Parkinson's"
              className="h-16 sm:h-20 w-auto max-w-none shrink-0 object-contain"
            />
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
              aria-label="7 day streak"
            >
              <Flame className="h-5 w-5 text-flame" aria-hidden />
              <span className="text-base font-bold text-navy whitespace-nowrap">
                <span className="hidden sm:inline">7-Day Streak</span>
                <span className="sm:hidden">7-day</span>
              </span>
            </div>
            <div
              key={stars}
              className="flex items-center gap-2 rounded-full bg-card border border-border px-3 sm:px-4 py-2 animate-scale-in"
              aria-label={`${stars} wellness stars`}
            >
              <Star className="h-5 w-5 fill-star text-star" aria-hidden />
              <span className="text-base font-bold text-navy whitespace-nowrap tabular-nums">
                <span className="hidden sm:inline">Wellness Stars: </span>
                {stars}
                <span className="sm:hidden"> ★</span>
              </span>
            </div>
          </div>
        </div>
        {/* Main nav gets its own row so it never pushes the streak and stars off screen. */}
                <nav className="hidden md:flex flex-wrap justify-center items-center gap-1 text-base font-semibold border-t border-border px-4 py-2" aria-label="Primary">
          {[
            { to: "/", label: "Home" },
            { to: "/dashboard", label: "Dashboard" },
            { to: "/screening", label: "Screening" },
            { to: "/rewards", label: "Rewards" },
            { to: "/clinician", label: "Clinician View" },
            { to: "/community", label: "Community" },
            { to: "/therapy", label: "Movement Hub", highlight: true },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className={
                item.highlight
                  ? "px-4 py-2 rounded-full bg-amber text-amber-foreground font-bold  hover:bg-amber/90 transition"
                  : "px-4 py-2 rounded-full text-navy hover:bg-secondary transition"
              }
              activeProps={{
                className: item.highlight
                  ? "px-4 py-2 rounded-full bg-navy text-navy-foreground font-bold"
                  : "px-4 py-2 rounded-full bg-navy text-navy-foreground",
              }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        {/* Phones: the main nav is hidden, so show the Movement Hub link here. */}
        <div className="md:hidden border-t border-border px-4 py-2">
          <Link
            to="/therapy"
            className="block rounded-lg bg-amber text-amber-foreground text-center font-bold py-2.5"
          >
            Movement Hub
          </Link>
        </div>
      </div>
    </header>
  );
}
