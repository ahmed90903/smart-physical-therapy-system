import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Repeat, MoveHorizontal, BarChart3 } from "lucide-react";
import elbow from "@/assets/elbow-pain.jpg";
import knee from "@/assets/knee-pain.jpg";
import { useI18n } from "@/lib/i18n";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useEffect } from "react";

export const Route = createFileRoute("/sessions")({
  head: () => ({ meta: [{ title: "Exercise Sessions — Shifa AI" }] }),
  component: SessionsPage,
});

function SessionsPage() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();

  // Check auth on load
  useEffect(() => {
    const token = localStorage.getItem("shifa_token");
    if (!token) {
      navigate({ to: "/login" });
    }
  }, [navigate]);

  const { data: exercises, isLoading, error } = useQuery({
    queryKey: ["exercises"],
    queryFn: api.getExercises,
    retry: false,
  });

  if (isLoading) {
    return (
      <AppShell title={t("ses.title")} subtitle={t("ses.sub")}>
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="text-lg text-navy font-semibold animate-pulse">Loading exercises...</div>
        </div>
      </AppShell>
    );
  }

  if (error) {
    return (
      <AppShell title={t("ses.title")} subtitle={t("ses.sub")}>
        <div className="bg-red-50 text-red-700 p-6 rounded-2xl border border-red-200">
          <p className="font-bold">Failed to load exercises</p>
          <p className="text-sm mt-1">{(error as any).message || "An unexpected error occurred"}</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title={t("ses.title")} subtitle={t("ses.sub")}>
      <div className="grid md:grid-cols-2 gap-8 max-w-4xl">
        {(exercises || []).map((e) => {
          // Select image based on target body part
          const isKnee = e.target_body_part?.toLowerCase().includes("knee");
          const img = isKnee ? knee : elbow;

          const displayName =
            lang === "ar"
              ? e.name?.toLowerCase().includes("knee")
                ? t("ses.knee")
                : e.name?.toLowerCase().includes("elbow")
                  ? t("ses.elbow")
                  : e.name?.toLowerCase().includes("bicep") || e.name?.toLowerCase().includes("curl")
                    ? t("ses.generic.title")
                    : e.name
              : e.name;

          const description =
            lang === "ar"
              ? (e as typeof e & { description_ar?: string }).description_ar ||
                (e.name?.toLowerCase().includes("knee")
                  ? t("ses.knee.desc")
                  : e.name?.toLowerCase().includes("elbow")
                    ? t("ses.elbow.desc")
                    : t("ses.generic.desc"))
              : e.description;

          return (
            <div key={e.id} className="bg-peach/60 rounded-3xl p-6 flex flex-col justify-between">
              <div>
                <div className="w-48 h-48 rounded-full overflow-hidden mx-auto bg-card">
                  <img src={img} alt={e.name} loading="lazy" className="w-full h-full object-cover" />
                </div>
                <h3 className="text-2xl text-navy mt-6 font-bold">{displayName}</h3>
                <p className="text-sm text-navy/70 mt-2 min-h-[40px]">{description}</p>
              </div>
              <div>
                <div className="h-px bg-navy/10 my-5" />
                <div className="grid grid-cols-3 gap-2 text-center font-sans">
                  <Metric Icon={Repeat} label={t("ses.reps")} value={String(e.target_reps)} />
                  <Metric Icon={MoveHorizontal} label={t("ses.sets")} value={lang === "ar" ? "3" : "3"} />
                  <Metric
                    Icon={BarChart3}
                    label={t("ses.level")}
                    value={e.target_reps > 10 ? (lang === "ar" ? "متوسط" : "Medium") : t("ses.easy")}
                  />
                </div>
                <div className="flex justify-center mt-6">
                  <Link
                    to="/exercise"
                    search={{ exerciseId: e.id }}
                    className="rounded-[2rem] bg-sage text-white text-lg font-semibold px-12 py-3 shadow-md hover:opacity-90 transition text-center"
                  >
                    {t("ses.start")}
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}

function Metric({ Icon, label, value }: { Icon: any; label: string; value: string }) {
  return (
    <div className="flex items-center justify-center gap-2">
      <Icon className="w-5 h-5 text-navy/70" />
      <div className="text-start">
        <p className="text-sm font-bold text-navy leading-none">{value}</p>
        <p className="text-xs text-navy/60">{label}</p>
      </div>
    </div>
  );
}