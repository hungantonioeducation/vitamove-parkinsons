import { Link } from "@tanstack/react-router";
import { useT } from "@/lib/i18n";

export function SiteFooter() {
  const t = useT();
  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 py-10 md:grid-cols-3 text-sm text-muted-foreground">
        <p className="leading-relaxed">{t("header.disclaimer")}</p>
        <p className="leading-relaxed">{t("footer.privacy")}</p>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 content-start font-semibold text-navy" aria-label="Footer">
          <Link to="/dashboard" className="hover:underline">{t("nav.dashboard")}</Link>
          <Link to="/screening" className="hover:underline">{t("nav.screening")}</Link>
          <Link to="/rewards" className="hover:underline">{t("nav.rewards")}</Link>
          <Link to="/therapy" className="hover:underline">{t("nav.hub")}</Link>
          <Link to="/community" className="hover:underline">{t("nav.community")}</Link>
        </nav>
      </div>
    </footer>
  );
}
