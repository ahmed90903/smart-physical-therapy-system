import type { ReactNode } from "react";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-xl bg-card rounded-3xl shadow-[0_20px_60px_-20px_rgba(30,30,60,0.15)] p-10 md:p-12">
        {children}
      </div>
    </div>
  );
}

export function AuthInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full rounded-2xl border border-border bg-background px-5 py-3.5 text-sm text-navy placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-orange/30 focus:border-orange transition"
    />
  );
}

export function SageButton({ children, className = "", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`w-full rounded-[2rem] bg-sage text-white text-xl font-semibold py-4 shadow-[0_10px_30px_-10px_rgba(140,180,110,0.6)] hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}