import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AuthShell, AuthInput, SageButton } from "@/components/AuthCard";
import { ChevronLeft } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Reset Password — Shifa AI" }] }),
  component: ResetPage,
});

function ResetPage() {
  const { t, dir } = useI18n();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const resetToken = typeof window !== "undefined" ? localStorage.getItem("reset_token") : null;

  useEffect(() => {
    if (!resetToken) {
      toast.error("No valid reset session found. Please verify your email first.");
      navigate({ to: "/forgot-password" });
    }
  }, [resetToken, navigate]);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetToken) return;

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      await api.resetPassword(resetToken, password);
      toast.success("Password reset successfully! You can now log in.");
      localStorage.removeItem("reset_token");
      localStorage.removeItem("reset_email");
      navigate({ to: "/login" });
    } catch (error: any) {
      toast.error(error.message || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <Link to="/login" className="flex items-center gap-2 text-2xl text-navy font-bold">
        <ChevronLeft className={`w-6 h-6 ${dir === "rtl" ? "rotate-180" : ""}`} /> {t("auth.reset.back")}
      </Link>
      <h2 className="text-3xl text-orange text-center font-bold mt-8">{t("auth.reset.title")}</h2>
      <p className="text-center text-navy/70 mt-3">{t("auth.reset.sub")}</p>
      <form onSubmit={handleReset} className="mt-8 space-y-4">
        <AuthInput 
          type="password" 
          placeholder={t("auth.reset.pw")} 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <AuthInput 
          type="password" 
          placeholder={t("auth.reset.confirm")} 
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />
        <div className="pt-4">
          <SageButton type="submit" disabled={loading}>{loading ? "..." : t("auth.continue")}</SageButton>
        </div>
      </form>
    </AuthShell>
  );
}