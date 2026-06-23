import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AuthShell, AuthInput, SageButton } from "@/components/AuthCard";
import { useState } from "react";
import { useI18n, LangToggle } from "@/lib/i18n";
import { api } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Sign up — Shifa AI" }] }),
  component: SignupPage,
});

function SignupPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [agree, setAgree] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const canSubmit = name.trim() && email.trim() && password.trim() && agree;

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    try {
      // Pass email as username for registration, name as full_name
      const res = await api.register(email, email, name, password);
      localStorage.setItem("verify_email", res.email);
      toast.success("Account created! Please verify your email.");
      navigate({ to: "/verify" });
    } catch (error: any) {
      toast.error(error.message || "Failed to sign up. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl text-navy">{t("auth.signup.title")}</h1>
        <LangToggle />
      </div>
      <form onSubmit={handleSignup} className="space-y-4">
        <AuthInput
          placeholder={t("auth.fullname")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={loading}
        />
        <AuthInput
          type="email"
          placeholder={t("auth.email")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
        />
        <AuthInput
          type="password"
          placeholder={t("auth.password")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
        />
        <label className="flex items-center gap-3 text-sm text-navy pt-2">
          <button
            type="button"
            onClick={() => setAgree(!agree)}
            disabled={loading}
            className={`w-5 h-5 rounded-full border-2 ${agree ? "bg-sage border-sage" : "border-navy/30"}`}
            aria-pressed={agree}
          />
          {t("auth.agree")} <span className="text-sage font-semibold">{t("auth.personal")}</span>
        </label>
        <div className="pt-6">
          <SageButton type="submit" disabled={!canSubmit || loading} className={(!canSubmit || loading) ? "opacity-50 cursor-not-allowed" : ""}>
            {loading ? "..." : t("auth.signup")}
          </SageButton>
        </div>
        <p className="text-center text-sm text-navy pt-2">
          {t("auth.have.account")} <Link to="/login" className="text-orange font-semibold">{t("auth.login")}</Link>
        </p>
      </form>
    </AuthShell>
  );
}