import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AuthShell, SageButton } from "@/components/AuthCard";
import { ChevronLeft } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/forgot-verify")({
  head: () => ({ meta: [{ title: "Verify Reset Code — Shifa AI" }] }),
  component: ForgotVerifyPage,
});

function ForgotVerifyPage() {
  const { t, dir } = useI18n();
  const navigate = useNavigate();
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const email = typeof window !== "undefined" ? localStorage.getItem("reset_email") : null;

  useEffect(() => {
    if (!email) {
      toast.error("No email found. Please start the password reset process again.");
      navigate({ to: "/forgot-password" });
    }
  }, [email, navigate]);

  const set = (i: number, v: string) => {
    const next = [...code];
    next[i] = v.slice(-1);
    setCode(next);
    if (v && i < 5) refs.current[i + 1]?.focus();
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const otp = code.join("");
    if (otp.length < 6) return;
    if (!email) return;

    setLoading(true);
    try {
      const res = await api.verifyResetCode(email, otp);
      toast.success("Code verified successfully!");
      localStorage.setItem("reset_token", res.reset_token);
      navigate({ to: "/reset-password" });
    } catch (error: any) {
      toast.error(error.message || "Invalid verification code.");
    } finally {
      setLoading(false);
    }
  };

  const isComplete = code.join("").length === 6;

  return (
    <AuthShell>
      <Link to="/forgot-password" className="flex items-center gap-2 text-2xl text-navy font-bold mb-10">
        <ChevronLeft className={`w-6 h-6 ${dir === "rtl" ? "rotate-180" : ""}`} /> {t("auth.verify.back")}
      </Link>
      <h2 className="text-3xl text-orange text-center font-bold">Verify Identity</h2>
      <p className="text-center text-navy/70 mt-3">Enter the 6-digit code sent to your email.</p>
      
      <p className="text-center text-navy font-semibold mt-4">
        {email}
      </p>

      <div className="flex justify-center gap-2 sm:gap-4 mt-8">
        {code.map((c, i) => (
          <input
            key={i}
            ref={(el) => { refs.current[i] = el; }}
            value={c}
            onChange={(e) => set(i, e.target.value)}
            maxLength={1}
            className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl bg-muted border border-border text-center text-2xl font-bold text-navy focus:outline-none focus:ring-2 focus:ring-orange/30 focus:border-orange"
          />
        ))}
      </div>

      <form onSubmit={handleVerify} className="mt-8">
        <SageButton type="submit" disabled={!isComplete || loading} className={(!isComplete || loading) ? "opacity-50 cursor-not-allowed" : ""}>
          {loading ? "..." : "Verify Code"}
        </SageButton>
      </form>
    </AuthShell>
  );
}
