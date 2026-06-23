import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { useI18n, LangToggle } from "@/lib/i18n";

export function SiteHeader() {
  const { t } = useI18n();
  const navCls = "text-sm font-semibold text-navy/80 hover:text-orange transition-colors";
  return (
    <header className="w-full border-b border-border/60 bg-background/80 backdrop-blur sticky top-0 z-40">
      <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
        <Link to="/"><Logo /></Link>
        <nav className="hidden md:flex items-center gap-8">
          <Link to="/" className={navCls} activeProps={{ className: "text-sm font-semibold text-orange" }} activeOptions={{ exact: true }}>{t("nav.home")}</Link>
          <Link to="/about" className={navCls} activeProps={{ className: "text-sm font-semibold text-orange" }}>{t("nav.about")}</Link>
          <Link to="/signup" className={navCls} activeProps={{ className: "text-sm font-semibold text-orange" }}>{t("nav.register")}</Link>
        </nav>
        <div className="flex items-center gap-3">
          <LangToggle />
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-full bg-orange text-white px-5 py-2 text-sm font-semibold shadow-sm hover:opacity-90 transition"
          >
            {t("nav.login")}
          </Link>
        </div>
      </div>
    </header>
  );
}