import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { BookOpen, Activity, CalendarClock, Trophy } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Shifa AI" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [userName, setUserName] = useState("");

  // Check auth on load
  useEffect(() => {
    const token = localStorage.getItem("shifa_token");
    if (!token) {
      navigate({ to: "/login" });
      return;
    }

    const storedName = localStorage.getItem("shifa_username") || localStorage.getItem("shifa_email") || "";
    setUserName(storedName);
  }, [navigate]);

  const { data: stats, isLoading, error } = useQuery({
    queryKey: ["dashboardStats"],
    queryFn: api.getDashboard,
    retry: false,
  });

  const subtitle = userName ? `${t("dash.welcome")}, ${userName}` : t("dash.welcome");

  if (isLoading) {
    return (
      <AppShell title={t("dash.title")} subtitle={subtitle}>
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="text-lg text-navy font-semibold animate-pulse">Loading dashboard...</div>
        </div>
      </AppShell>
    );
  }

  if (error) {
    return (
      <AppShell title={t("dash.title")} subtitle={subtitle}>
        <div className="bg-red-50 text-red-700 p-6 rounded-2xl border border-red-200">
          <p className="font-bold">Failed to load statistics</p>
          <p className="text-sm mt-1">{(error as any).message || "An unexpected error occurred"}</p>
        </div>
      </AppShell>
    );
  }

  const recentSessions = stats?.recent_sessions || [];

  return (
    <AppShell title={t("dash.title")} subtitle={subtitle}>
      <div className="grid md:grid-cols-3 gap-6">
        <Stat Icon={BookOpen} label={t("dash.sessions")} value={String(stats?.total_sessions ?? 0)} hint={t("dash.total")} />
        <Stat Icon={Activity} label={t("dash.recovery")} value={`${stats?.avg_accuracy ?? 0}%`} hint={t("dash.accuracy")} />
        <Stat
          Icon={Trophy}
          label={t("dash.streak")}
          value={lang === "ar" ? `${stats?.streak_days ?? 0} يوم` : `${stats?.streak_days ?? 0} Days`}
          hint={t("dash.streak.hint")}
        />
      </div>

      <div className="mt-10">
        <h2 className="text-xl text-sage mb-4">{t("dash.recent")}</h2>
        <div className="bg-peach/60 rounded-2xl p-6 space-y-4 max-h-[380px] overflow-y-auto font-sans">
          {recentSessions.length === 0 ? (
            <p className="text-center text-navy/60 text-sm py-8 font-semibold">No physical therapy sessions completed yet.</p>
          ) : (
            recentSessions.map((s) => {
              const dateStr = new Date(s.start_time).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });
              const durationMins = s.duration_seconds
                ? `${Math.floor(s.duration_seconds / 60)}m ${s.duration_seconds % 60}s`
                : "N/A";
              return (
                <div key={s.id} className="flex items-start justify-between border-b border-navy/10 pb-3 last:border-b-0 last:pb-0">
                  <div className="flex items-start gap-3">
                    <BookOpen className="w-5 h-5 text-navy mt-1" />
                    <div>
                      <p className="font-semibold text-navy">
                        {s.exercise_names.join(", ") || "Exercise Session"}
                      </p>
                      <p className="text-xs text-navy/60">{dateStr} • Duration: {durationMins}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-navy">{s.total_reps} reps</p>
                    <p className="text-xs text-orange font-semibold">{s.accuracy_score}% accuracy</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </AppShell>
  );
}

function Stat({ Icon, label, value, hint }: { Icon: any; label: string; value: string; hint: string }) {
  return (
    <div className="bg-peach/60 rounded-2xl p-6 flex items-center gap-5">
      <Icon className="w-14 h-14 text-navy" strokeWidth={1.4} />
      <div>
        <p className="text-sm font-semibold text-navy">{label}</p>
        <p className="text-3xl font-bold text-navy mt-1">{value}</p>
        {hint && <p className="text-xs text-orange font-semibold mt-1">{hint}</p>}
      </div>
    </div>
  );
}