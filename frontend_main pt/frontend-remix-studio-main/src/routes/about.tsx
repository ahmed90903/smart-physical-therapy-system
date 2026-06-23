import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import anatomy from "@/assets/about-anatomy.jpg";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Shifa AI" },
      { name: "description", content: "Shifa AI is a modern AI-powered physiotherapy platform." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="relative">
        <div className="absolute inset-0">
          <img src={anatomy} alt="" className="w-full h-full object-cover opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent rtl:bg-gradient-to-l" />
        </div>
        <div className="relative mx-auto max-w-5xl px-6 py-24 md:py-32">
          <p className="text-lg md:text-xl text-navy leading-relaxed max-w-2xl">
            <span className="text-orange font-bold">Shifa AI</span> {t("about.lead.a")}
          </p>

          <h2 className="mt-10 text-2xl text-navy">{t("about.mission")}</h2>
          <p className="mt-3 text-navy/80 max-w-2xl">{t("about.mission.b")}</p>

          <h2 className="mt-10 text-2xl text-navy">{t("about.apart")}</h2>
          <ul className="mt-3 list-disc ps-6 space-y-1 text-navy/80">
            <li>{t("about.apart.1")}</li>
            <li>{t("about.apart.2")}</li>
            <li>{t("about.apart.3")}</li>
            <li>{t("about.apart.4")}</li>
          </ul>

          <Link
            to="/signup"
            className="mt-10 inline-flex rounded-full bg-orange text-white px-8 py-3 text-sm font-semibold shadow-md hover:opacity-90"
          >
            {t("cta.start")}
          </Link>
        </div>
      </section>
    </div>
  );
}