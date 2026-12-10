import type { ReactNode } from "react";

type BadgeTone = "emerald" | "amber" | "rose" | "sky" | "slate" | "violet";

const TONES: Record<BadgeTone, string> = {
  emerald: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/15",
  amber: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/15",
  rose: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/15",
  sky: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/15",
  slate: "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/10",
  violet: "bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-600/15",
};

const STATUS_TONE: Record<string, BadgeTone> = {
  Active: "emerald",
  Present: "emerald",
  Approved: "emerald",
  "Field Site": "sky",
  "Half Day": "amber",
  "On Leave": "violet",
  Pending: "amber",
  Absent: "rose",
  Rejected: "rose",
  Inactive: "slate",
};

const STATUS_DOT: Record<string, string> = {
  Active: "bg-emerald-500",
  Present: "bg-emerald-500",
  Approved: "bg-emerald-500",
  "Field Site": "bg-sky-500",
  "Half Day": "bg-amber-500",
  "On Leave": "bg-violet-500",
  Pending: "bg-amber-500",
  Absent: "bg-rose-500",
  Rejected: "bg-rose-500",
  Inactive: "bg-slate-400",
};

export function StatusBadge({
  status,
  className = "",
}: {
  status: string;
  className?: string;
}) {
  const tone = STATUS_TONE[status] ?? "slate";
  const dot = STATUS_DOT[status] ?? "bg-slate-400";
  return (
    <span className={`badge ${TONES[tone]} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {status}
    </span>
  );
}

export function Pill({
  children,
  tone = "slate",
  className = "",
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return <span className={`badge ${TONES[tone]} ${className}`}>{children}</span>;
}
