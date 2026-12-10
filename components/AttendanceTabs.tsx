"use client";

import { useState, type ReactNode } from "react";
import { ClipboardList, HardHat } from "lucide-react";

export function AttendanceTabs({
  register,
  fieldCrew,
  fieldCount,
  initialTab = "register",
}: {
  register: ReactNode;
  fieldCrew: ReactNode;
  fieldCount: number;
  initialTab?: "register" | "field";
}) {
  const [tab, setTab] = useState<"register" | "field">(initialTab);

  return (
    <div>
      <div className="mb-5 inline-flex w-full gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm sm:w-auto">
        <button
          type="button"
          onClick={() => setTab("register")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition sm:flex-none ${
            tab === "register"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
          }`}
          aria-pressed={tab === "register"}
        >
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
          Daily register
        </button>
        <button
          type="button"
          onClick={() => setTab("field")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition sm:flex-none ${
            tab === "field"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
          }`}
          aria-pressed={tab === "field"}
        >
          <HardHat className="h-4 w-4" aria-hidden="true" />
          Field crew self check-in
          <span
            className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
              tab === "field" ? "bg-white/20 text-white" : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {fieldCount}
          </span>
        </button>
      </div>

      <div className={tab === "register" ? "block" : "hidden"} aria-hidden={tab !== "register"}>
        {register}
      </div>
      <div className={tab === "field" ? "block" : "hidden"} aria-hidden={tab !== "field"}>
        {fieldCrew}
      </div>
    </div>
  );
}
