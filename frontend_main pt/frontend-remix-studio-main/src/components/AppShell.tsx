import { Link, useLocation } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { Home, CalendarDays, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n, LangToggle } from "@/lib/i18n";
import { api } from "@/lib/api";

export function AppShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  const loc = useLocation();
  const { t } = useI18n();
  const nav = [
    { to: "/dashboard", label: t("nav.home"), Icon: Home },
    { to: "/sessions", label: t("nav.session"), Icon: CalendarDays },
  ] as const;

  return (
    <div className="min-h-screen bg-background flex">
      <aside className="hidden md:flex w-64 bg-card border-r border-border/60 flex-col py-8 px-6 shrink-0 font-sans sticky top-0 h-screen overflow-y-auto">
        <Link to="/" className="mb-12"><Logo /></Link>
        <nav className="space-y-2 flex-1">
          {nav.map(({ to, label, Icon }) => {
            const active = loc.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                  active ? "bg-peach text-navy" : "text-navy/70 hover:bg-muted"
                }`}
              >
                <Icon className="w-5 h-5" />
                {label}
              </Link>
            );
          })}
        </nav>
        <button
          onClick={() => api.logout()}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-orange hover:bg-muted cursor-pointer text-start w-full"
        >
          <LogOut className="w-5 h-5" />
          {t("nav.logout")}
        </button>
      </aside>

      <main className="flex-1 min-w-0 pb-20 md:pb-0">
        <header className="flex items-center justify-between px-4 md:px-8 py-4 md:py-6 border-b border-border/60 bg-background/80 backdrop-blur-md sticky top-0 z-10">
          <div>
            <h1 className="text-xl md:text-3xl text-sage">{title}</h1>
            {subtitle && <p className="text-xs md:text-sm text-navy/60 mt-1">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-3">
            <LangToggle />
          </div>
        </header>
        <div className="p-4 md:p-8">{children}</div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 w-full bg-card border-t border-border/60 flex items-center justify-around p-3 z-50 pb-safe">
        {nav.map(({ to, label, Icon }) => {
          const active = loc.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl transition ${
                active ? "text-navy" : "text-navy/50"
              }`}
            >
              <Icon className="w-6 h-6" />
              <span className="text-[10px] font-semibold">{label}</span>
            </Link>
          );
        })}
        <button
          onClick={() => api.logout()}
          className="flex flex-col items-center gap-1 p-2 rounded-xl text-orange/80 transition"
        >
          <LogOut className="w-6 h-6" />
          <span className="text-[10px] font-semibold">{t("nav.logout")}</span>
        </button>
      </nav>
    </div>
  );
}