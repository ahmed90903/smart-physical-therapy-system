import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AuthShell, AuthInput, SageButton } from "@/components/AuthCard";
import { ChevronLeft } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Forgot Password — Shifa AI" }] }),
  component: ForgotPage,
});

function ForgotPage() {
  const { t, dir } = useI18n();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  return (
    <AuthShell>
      <Link to="/login" className="flex items-center gap-2 text-2xl text-navy font-bold">
        <ChevronLeft className={`w-6 h-6 ${dir === "rtl" ? "rotate-180" : ""}`} /> {t("auth.forgot.back")}
      </Link>
      <h2 className="text-3xl text-orange text-center font-bold mt-8">{t("auth.forgot.title")}</h2>
      <p className="text-center text-navy/70 mt-3">{t("auth.forgot.sub")}</p>
      <form
        onSubmit={async (e) => { 
          e.preventDefault(); 
          if (!email.trim()) return;
          try {
            await api.forgotPassword(email);
            localStorage.setItem("reset_email", email);
            navigate({ to: "/forgot-verify" });
          } catch (error: any) {
            // Display same success message to prevent enumeration or standard error if needed
            // But API returns 200 "If this email exists..."
            localStorage.setItem("reset_email", email);
            navigate({ to: "/forgot-verify" });
          }
        }}
        className="mt-8 space-y-4"
      >
        <AuthInput
          type="email"
          placeholder={t("auth.forgot.placeholder")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <div className="pt-4">
          <SageButton type="submit">{t("auth.continue")}</SageButton>
        </div>
      </form>
    </AuthShell>
  );
}