import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AuthShell, AuthInput } from "@/components/AuthCard";
import { useState } from "react";
import { useI18n, LangToggle } from "@/lib/i18n";
import { api } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Login — Shifa AI" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Please enter email and password");
      return;
    }

    setLoading(true);
    try {
      const res = await api.login(email, password);
      localStorage.setItem("shifa_token", res.access_token);
      localStorage.setItem("shifa_username", res.username);
      localStorage.setItem("shifa_email", res.email);
      toast.success("Welcome back!");
      navigate({ to: "/dashboard" });
    } catch (error: any) {
      if (error.message === "Please verify your email first") {
        localStorage.setItem("verify_email", email);
        navigate({ to: "/verify" });
        toast.error("Please verify your email first.");
      } else {
        toast.error(error.message || "Failed to log in. Please check your credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl text-navy">{t("auth.login.title")}</h1>
        <LangToggle />
      </div>
      <form
        onSubmit={handleLogin}
        className="space-y-4"
      >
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
        <Link to="/forgot-password" className="block text-sm text-orange font-medium">{t("auth.forgot")}</Link>
        <div className="pt-4">
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-[2rem] bg-sage text-white text-lg font-semibold py-3.5 shadow-md hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "..." : t("auth.login.user")}
          </button>
        </div>
        <p className="text-center text-sm text-navy pt-4">
          {t("auth.no.account")} <Link to="/signup" className="text-orange font-semibold">{t("auth.signup")}</Link>
        </p>
      </form>
    </AuthShell>
  );
}