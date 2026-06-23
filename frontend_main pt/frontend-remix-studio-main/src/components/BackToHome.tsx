import { Link, useLocation } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function BackToHome() {
  const loc = useLocation();
  const { t, dir } = useI18n();
  if (loc.pathname === "/") return null;

  const isRtl = dir === "rtl";
  const Arrow = isRtl ? ArrowRight : ArrowLeft;
  const posCls = isRtl ? "right-6" : "left-6";

  return (
    <Link
      to="/"
      aria-label={t("back.home")}
      className={`group fixed bottom-6 ${posCls} z-50 flex items-center h-12 rounded-full bg-orange text-white shadow-lg shadow-orange/30 overflow-hidden transition-all duration-300 ease-out hover:shadow-xl hover:shadow-orange/40 hover:-translate-y-0.5`}
      style={{ width: "3rem" }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.width = "12.5rem"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.width = "3rem"; }}
    >
      <span className="flex items-center justify-center w-12 h-12 shrink-0">
        <Arrow className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
      </span>
      <span className="whitespace-nowrap pr-5 ltr:pr-5 rtl:pl-5 rtl:pr-0 text-sm font-semibold opacity-0 -translate-x-2 rtl:translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0">
        {t("back.home")}
      </span>
    </Link>
  );
}