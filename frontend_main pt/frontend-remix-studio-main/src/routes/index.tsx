import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import heroRobot from "@/assets/hero-robot.jpg";
import elbowImg from "@/assets/elbow-pain.jpg";
import kneeImg from "@/assets/knee-pain.jpg";
import { HandHeart, ClipboardList, Stethoscope } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div className="relative">
            <div className="absolute -left-6 -top-6 grid grid-cols-6 gap-2 opacity-60 rtl:left-auto rtl:-right-6">
              {Array.from({ length: 36 }).map((_, i) => (
                <span key={i} className="w-1.5 h-1.5 rounded-full bg-orange/40" />
              ))}
            </div>
            <p className="text-sm font-semibold text-navy/70 mb-4">{t("index.tag")}</p>
            <h1 className="text-5xl md:text-6xl leading-tight text-navy">
              {t("index.title.a")}<br />{t("index.title.b")} <span className="text-orange">{t("index.ai")}</span>
            </h1>
            <Link
              to="/signup"
              className="mt-8 inline-flex items-center rounded-full bg-orange text-white px-7 py-3 text-sm font-semibold shadow-md hover:opacity-90 transition"
            >
              {t("cta.start")}
            </Link>
          </div>
          <div className="rounded-3xl overflow-hidden shadow-xl">
            <img src={heroRobot} alt="AI assistant" width={1280} height={800} className="w-full h-auto object-cover" />
          </div>
        </div>
      </section>

      {/* Why remote */}
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="text-3xl md:text-4xl text-center text-navy mb-16">{t("index.why")}</h2>
          <div className="grid md:grid-cols-3 gap-12">
            {[
              { Icon: HandHeart, title: t("index.f1.t"), body: t("index.f1.b") },
              { Icon: ClipboardList, title: t("index.f2.t"), body: t("index.f2.b") },
              { Icon: Stethoscope, title: t("index.f3.t"), body: t("index.f3.b") },
            ].map(({ Icon, title, body }) => (
              <div key={title} className="flex flex-col items-start">
                <div className="mb-6">
                  <Icon className="w-14 h-14 text-navy" strokeWidth={1.4} />
                </div>
                <h3 className="text-lg font-semibold text-navy mb-3">{title}</h3>
                <p className="text-sm text-navy/70 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cases */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="text-2xl md:text-3xl text-center text-navy mb-14">
            {t("index.cases")}
          </h2>
          <div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto">
            {[
              { img: elbowImg, body: t("index.case.elbow") },
              { img: kneeImg, body: t("index.case.knee") },
            ].map((c, i) => (
              <div key={i} className="bg-card rounded-3xl shadow-sm border border-border/60 p-6 flex flex-col">
                <div className="w-40 h-40 rounded-full overflow-hidden mx-auto -mt-16 ring-8 ring-background">
                  <img src={c.img} alt="" loading="lazy" className="w-full h-full object-cover" />
                </div>
                <p className="text-sm text-navy/80 leading-relaxed mt-6 flex-1">{c.body}</p>
                <Link to="/conditions" className="self-center mt-6 inline-flex rounded-full bg-orange text-white px-6 py-2 text-xs font-semibold">
                  {t("index.case.cta")}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-10 border-t border-border/60 bg-card/40">
        <div className="mx-auto max-w-7xl px-6 text-center text-sm text-navy/60">
          {t("footer", { year: new Date().getFullYear() })}
        </div>
      </footer>
    </div>
  );
}
