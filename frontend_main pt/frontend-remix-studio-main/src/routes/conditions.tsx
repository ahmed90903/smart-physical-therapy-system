import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { ArrowLeft, ArrowDown, Check } from "lucide-react";
import hero from "@/assets/conditions-hero.jpg";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/conditions")({
  head: () => ({ meta: [{ title: "Conditions — Shifa AI" }] }),
  component: ConditionsPage,
});

function ConditionsPage() {
  const { t, dir } = useI18n();
  const items = ["cond.1","cond.2","cond.3","cond.4","cond.5","cond.6","cond.7","cond.8","cond.9"];
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="relative">
        <img src={hero} alt="Physical therapy" className="w-full h-[420px] object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 to-background/10" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <h1 className="text-3xl md:text-5xl text-navy max-w-3xl drop-shadow">
            <span className="text-sage">{t("cond.title.a")}</span> {t("cond.title.b")}{" "}
            <span className="text-sage">{t("cond.title.c")}</span>
          </h1>
          <div className="mt-10 w-14 h-14 rounded-full border-2 border-navy/70 flex items-center justify-center bg-background/70">
            <ArrowDown className="w-6 h-6 text-navy" />
          </div>
        </div>
      </section>

      <section className="bg-peach/60 py-16">
        <div className="mx-auto max-w-3xl px-6">
          <p className="text-center text-lg text-navy">
            {t("cond.sub.a")}{" "}
            <span className="text-sage">{t("cond.sub.b")}</span>
          </p>

          <ul className="mt-10 space-y-4">
            {items.map((k) => (
              <li key={k} className="flex items-start gap-4 text-navy text-lg">
                <Check className="w-6 h-6 text-sage mt-1 shrink-0" strokeWidth={3} />
                <span>{t(k)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-12 flex items-center justify-between">
            <Link to="/" className="w-12 h-12 rounded-full border-2 border-navy flex items-center justify-center">
              <ArrowLeft className={`w-5 h-5 text-navy ${dir === "rtl" ? "rotate-180" : ""}`} />
            </Link>
            <Link to="/signup" className="rounded-full bg-orange text-white px-8 py-3 text-sm font-semibold">
              {t("cta.start")}
            </Link>
            <span className="w-12" />
          </div>
        </div>
      </section>
    </div>
  );
}