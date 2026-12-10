import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type Tone = "emerald" | "sky" | "amber" | "violet";

const TONE: Record<Tone, { icon: string; accent: string }> = {
  emerald: { icon: "bg-emerald-50 text-emerald-600", accent: "bg-emerald-500" },
  sky: { icon: "bg-sky-50 text-sky-600", accent: "bg-sky-500" },
  amber: { icon: "bg-amber-50 text-amber-600", accent: "bg-amber-500" },
  violet: { icon: "bg-violet-50 text-violet-600", accent: "bg-violet-500" },
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "emerald",
  footer,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon: LucideIcon;
  tone?: Tone;
  footer?: ReactNode;
}) {
  const style = TONE[tone];
  return (
    <div className="card relative overflow-hidden p-5">
      <div className={`absolute inset-x-0 top-0 h-1 ${style.accent}`} aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
          {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
        </div>
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.icon}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      {footer ? <div className="mt-4 border-t border-slate-100 pt-3 text-xs">{footer}</div> : null}
    </div>
  );
}
