export function BrandMark({
  className = "h-10 w-10",
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-xl ${
        inverted ? "bg-white/10 ring-1 ring-white/20" : "bg-emerald-600 shadow-sm"
      } ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" fill="none" className="h-[62%] w-[62%]">
        <rect x="4" y="4" width="9" height="24" rx="1.4" fill="white" />
        <rect x="16" y="4" width="12" height="11" rx="1.4" fill="#a7f3d0" />
        <rect x="16" y="18" width="12" height="10" rx="1.4" fill="#6ee7b7" opacity="0.85" />
        <path
          d="M8.5 4v24M16 9.5h12M16 23h12"
          stroke={inverted ? "#059669" : "#059669"}
          strokeWidth="1.2"
          opacity="0.7"
        />
      </svg>
    </span>
  );
}
