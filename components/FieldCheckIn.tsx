"use client";

import { useActionState } from "react";
import {
  CheckCircle2,
  Clock,
  HardHat,
  LogIn,
  LogOut,
  MapPin,
  UserRound,
  Users,
} from "lucide-react";
import {
  fieldCheckInAction,
  type FieldCheckInState,
} from "@/app/actions/attendance";
import { SITE_LOCATIONS } from "@/lib/constants";
import { avatarStyle, initials } from "@/lib/format";

type CrewOption = {
  employeeCode: string;
  fullName: string;
  role: string;
  department: string;
};

export type CrewRecord = {
  id: string;
  employeeCode: string;
  fullName: string;
  role: string;
  site: string | null;
  checkIn: string | null;
  checkOut: string | null;
  status: string;
};

export function FieldCheckIn({
  employees,
  todayCrew,
  today,
}: {
  employees: CrewOption[];
  todayCrew: CrewRecord[];
  today: string;
}) {
  const [state, formAction, pending] = useActionState<FieldCheckInState, FormData>(
    fieldCheckInAction,
    {},
  );

  return (
    <div className="grid gap-5 xl:grid-cols-5">
      <div className="card overflow-hidden xl:col-span-2">
        <div className="bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-800 px-5 py-5 text-white">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-emerald-100">
            <HardHat className="h-4 w-4" aria-hidden="true" />
            Field crew self check-in
          </div>
          <h2 className="mt-2 text-xl font-bold">On site? Log your time.</h2>
          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-emerald-50/90">
            Select your Employee ID, enter the client site, and check in. No HR login needed.
          </p>
        </div>

        <form action={formAction} className="space-y-4 p-5">
          <div>
            <label htmlFor="employeeCode" className="label">
              Employee ID
            </label>
            <div className="relative">
              <UserRound
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <select
                id="employeeCode"
                name="employeeCode"
                required
                defaultValue=""
                className="select pl-10"
              >
                <option value="" disabled>
                  Select your ID and name
                </option>
                {employees.map((employee) => (
                  <option key={employee.employeeCode} value={employee.employeeCode}>
                    {employee.employeeCode} · {employee.fullName} — {employee.role}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="site" className="label">
              Client site / location
            </label>
            <div className="relative">
              <MapPin
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="site"
                name="site"
                list="site-locations"
                maxLength={120}
                className="input pl-10"
                placeholder="e.g. Anna Nagar Villa Site"
              />
            </div>
            <datalist id="site-locations">
              {SITE_LOCATIONS.map((site) => (
                <option key={site} value={site} />
              ))}
            </datalist>
            <p className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-400">
              <Clock className="h-3 w-3" aria-hidden="true" />
              Timestamped in IST · {today}
            </p>
          </div>

          {state.error ? (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {state.error}
            </p>
          ) : null}

          {state.success ? (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-800"
            >
              <p className="flex items-start gap-1.5 font-bold">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {state.employeeName ? `${state.employeeName}: ` : ""}
                {state.success}
              </p>
              {state.site ? (
                <p className="mt-1.5 flex items-center gap-1 pl-5 text-[11px] text-emerald-700">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  {state.site}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="submit"
              name="intent"
              value="check-in"
              disabled={pending}
              className="btn-primary"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {pending ? "Saving…" : "Check in"}
            </button>
            <button
              type="submit"
              name="intent"
              value="check-out"
              disabled={pending}
              className="btn-secondary"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Check out
            </button>
          </div>
          <p className="text-center text-[10px] leading-relaxed text-slate-400">
            Check-out records your finish time for the day. Contact HR if you checked in at the
            wrong site.
          </p>
        </form>
      </div>

      <div className="card overflow-hidden xl:col-span-3">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900">Today&apos;s field crew</h2>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
            {todayCrew.length} on site
          </span>
        </div>

        {todayCrew.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <HardHat className="h-9 w-9 text-slate-300" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-slate-700">No field check-ins yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Installers and surveyors will appear here as soon as they check in.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {todayCrew.map((record) => (
              <li key={record.id} className="flex items-center gap-3 px-5 py-3.5">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarStyle(
                    record.fullName,
                  )}`}
                >
                  {initials(record.fullName)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2">
                    <p className="truncate text-sm font-semibold text-slate-900">{record.fullName}</p>
                    <span className="font-mono text-[10px] text-slate-400">{record.employeeCode}</span>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-slate-500">
                    <MapPin className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                    {record.site ?? "Site not recorded"}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2 py-1 text-[11px] font-bold text-sky-700">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {record.checkIn ?? "—"}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-400">
                    {record.checkOut ? `Out ${record.checkOut}` : "On site"}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
