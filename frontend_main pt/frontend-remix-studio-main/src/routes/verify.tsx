import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AuthShell, SageButton } from "@/components/AuthCard";
import { ChevronLeft } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/verify")({
  head: () => ({ meta: [{ title: "Verify Email — Shifa AI" }] }),
  component: VerifyPage,
});

function VerifyPage() {
  const { t, dir } = useI18n();
  const navigate = useNavigate();
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const email = typeof window !== "undefined" ? localStorage.getItem("verify_email") : null;

  useEffect(() => {
    if (!email) {
      toast.error("No email found to verify. Please sign up or log in.");
      navigate({ to: "/login" });
    }
  }, [email, navigate]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timerId = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timerId);
  }, [timeLeft]);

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
      await api.verifyEmail(email, otp);
      toast.success("Email verified successfully!");
      localStorage.removeItem("verify_email");
      navigate({ to: "/login" }); // Need to login again to get fresh token, or redirect to dashboard if token exists
    } catch (error: any) {
      toast.error(error.message || "Invalid verification code.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) return;
    if (timeLeft > 540) { // Limit resend, e.g. not before 1 minute passed
        toast.error("Please wait before requesting a new code.");
        return;
    }
    
    setLoading(true);
    try {
      await api.resendOTP(email);
      toast.success("A new verification code has been sent.");
      setTimeLeft(600); // Reset timer
      setCode(["", "", "", "", "", ""]);
    } catch (error: any) {
      toast.error(error.message || "Failed to resend code.");
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const isComplete = code.join("").length === 6;

  return (
    <AuthShell>
      <Link to="/login" className="flex items-center gap-2 text-2xl text-navy font-bold mb-10">
        <ChevronLeft className={`w-6 h-6 ${dir === "rtl" ? "rotate-180" : ""}`} /> {t("auth.verify.back")}
      </Link>
      <h2 className="text-3xl text-orange text-center font-bold">{t("auth.verify.title")}</h2>
      <p className="text-center text-navy/70 mt-3">{t("auth.verify.sub")}</p>
      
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
      
      <div className="text-center mt-6">
        <p className="text-sm text-navy/70">
          Time remaining: <span className="font-mono text-orange">{formatTime(timeLeft)}</span>
        </p>
        <p className="text-sm text-navy/70 mt-2">
          {t("auth.verify.resend.q")} 
          <button 
            type="button" 
            onClick={handleResend}
            disabled={loading}
            className="text-orange font-semibold hover:underline ml-1 disabled:opacity-50"
          >
            {t("auth.verify.resend")}
          </button>
        </p>
      </div>

      <form onSubmit={handleVerify} className="mt-8">
        <SageButton type="submit" disabled={!isComplete || loading || timeLeft <= 0} className={(!isComplete || loading || timeLeft <= 0) ? "opacity-50 cursor-not-allowed" : ""}>
          {loading ? "..." : t("auth.verify.cta")}
        </SageButton>
      </form>
    </AuthShell>
  );
}