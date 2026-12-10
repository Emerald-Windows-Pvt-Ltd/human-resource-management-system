import type { ReactNode } from "react";
import { CheckCircle2, AlertTriangle, Info } from "lucide-react";

export function Notice({
  tone = "success",
  children,
}: {
  tone?: "success" | "error" | "info";
  children: ReactNode;
}) {
  const styles = {
    success: {
      wrapper: "border-emerald-200 bg-emerald-50 text-emerald-800",
      icon: <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />,
    },
    error: {
      wrapper: "border-rose-200 bg-rose-50 text-rose-800",
      icon: <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />,
    },
    info: {
      wrapper: "border-sky-200 bg-sky-50 text-sky-800",
      icon: <Info className="h-4 w-4 shrink-0" aria-hidden="true" />,
    },
  }[tone];

  return (
    <div className={`mb-5 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${styles.wrapper}`}>
      {styles.icon}
      <div className="min-w-0">{children}</div>
    </div>
  );
}
