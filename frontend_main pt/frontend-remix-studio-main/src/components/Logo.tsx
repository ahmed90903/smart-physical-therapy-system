export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 4 L22 10 L16 16 L10 10 Z" fill="var(--orange)" />
        <path d="M16 16 L22 22 L16 28 L10 22 Z" fill="var(--sage)" />
      </svg>
      <span className="text-xl font-bold">
        <span style={{ color: "var(--sage)" }}>Shifa</span>
        <span style={{ color: "var(--orange)" }}> AI</span>
      </span>
    </div>
  );
}