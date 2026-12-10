"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  FileText,
  MapPin,
  Printer,
  Wallet,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { COMPANY_NAME, COMPANY_TAGLINE, FIELD_ALLOWANCE_PER_DAY } from "@/lib/constants";
import { formatDate } from "@/lib/dates";
import { avatarStyle, initials, money, number } from "@/lib/format";

export type PayrollRow = {
  id: string;
  employeeId: string;
  fullName: string;
  role: string;
  department: string;
  employmentType: string;
  joinDate: string;
  baseSalary: number;
  leaveBalance: number;
  presentDays: number;
  fieldDays: number;
  halfDays: number;
  absentDays: number;
  leaveDays: number;
  paidDays: number;
  dailyRate: number;
  leaveDeductions: number;
  fieldAllowance: number;
  netPayable: number;
  recordedDays: number;
};

export function PayrollTable({
  rows,
  month,
  monthLabel,
}: {
  rows: PayrollRow[];
  month: string;
  monthLabel: string;
}) {
  const [selected, setSelected] = useState<PayrollRow | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    document.addEventListener("keydown", onKeyDown);
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = original;
    };
  }, [selected]);

  return (
    <>
      <div className="card overflow-hidden">
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[1000px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                <th className="px-5 py-3">Employee</th>
                <th className="px-4 py-3 text-right">Base salary</th>
                <th className="px-4 py-3">Present / paid days</th>
                <th className="px-4 py-3 text-right">Leave deductions</th>
                <th className="px-4 py-3 text-right">Field allowance</th>
                <th className="px-4 py-3 text-right">Net payable</th>
                <th className="px-4 py-3 text-right">Payslip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => (
                <tr key={row.id} className="transition hover:bg-emerald-50/25">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${avatarStyle(
                          row.fullName,
                        )}`}
                      >
                        {initials(row.fullName)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">{row.fullName}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                          <span className="font-mono">{row.employeeId}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{row.role}</span>
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right text-xs font-semibold text-slate-700">
                    {money(row.baseSalary)}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-xs font-bold text-slate-800">{number(row.paidDays)} days</p>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      {row.presentDays} present · {row.fieldDays} field · {row.halfDays} half
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <span
                      className={`text-xs font-semibold ${
                        row.leaveDeductions > 0 ? "text-rose-600" : "text-slate-400"
                      }`}
                    >
                      {row.leaveDeductions > 0 ? `− ${money(row.leaveDeductions)}` : "—"}
                    </span>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      {row.absentDays} absent · {row.halfDays} half
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <span className="text-xs font-semibold text-emerald-700">
                      + {money(row.fieldAllowance)}
                    </span>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      {row.fieldDays} × {money(FIELD_ALLOWANCE_PER_DAY)}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <span className="text-sm font-bold text-slate-900">{money(row.netPayable)}</span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(row)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-slate-100 lg:hidden">
          {rows.map((row) => (
            <div key={row.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarStyle(
                      row.fullName,
                    )}`}
                  >
                    {initials(row.fullName)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{row.fullName}</p>
                    <p className="truncate text-[11px] text-slate-500">
                      {row.employeeId} · {row.role}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(row)}
                  className="btn-secondary shrink-0 px-3 py-1.5 text-[11px]"
                >
                  Payslip
                </button>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <p className="text-slate-400">Base salary</p>
                  <p className="mt-0.5 font-bold text-slate-800">{money(row.baseSalary)}</p>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <p className="text-slate-400">Paid days</p>
                  <p className="mt-0.5 font-bold text-slate-800">{number(row.paidDays)} days</p>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <p className="text-slate-400">Leave deduction</p>
                  <p className="mt-0.5 font-bold text-rose-600">− {money(row.leaveDeductions)}</p>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <p className="text-slate-400">Field allowance</p>
                  <p className="mt-0.5 font-bold text-emerald-700">+ {money(row.fieldAllowance)}</p>
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2">
                <span className="text-[11px] font-semibold text-emerald-800">Net payable</span>
                <span className="text-sm font-bold text-emerald-900">{money(row.netPayable)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selected ? (
        <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto p-3 sm:p-8">
          <button
            type="button"
            className="no-print fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setSelected(null)}
            aria-label="Close payslip"
          />
          <div className="relative z-10 my-auto w-full max-w-3xl">
            <div className="no-print mb-3 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-white/90">Payslip preview · {monthLabel}</p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => window.print()} className="btn-primary px-3 py-2 text-xs">
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  Print payslip
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm hover:text-slate-800"
                  aria-label="Close payslip"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div
              id="payslip-print"
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
              <div className="border-b-4 border-emerald-600 px-6 py-5 sm:px-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="flex items-center gap-3">
                    <BrandMark className="h-12 w-12" />
                    <div>
                      <p className="text-lg font-bold tracking-tight text-slate-900">{COMPANY_NAME}</p>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-600">
                        {COMPANY_TAGLINE}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-[10px] text-slate-500">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        12/4 Anna Nagar Main Road, Chennai 600040
                      </p>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                      Payslip
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-slate-900">{monthLabel}</p>
                    <p className="mt-1 font-mono text-[10px] text-slate-400">
                      EW-{month.replace("-", "")}-{selected.employeeId.replace("EMP-", "")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-6 py-5 sm:px-8">
                <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
                      Employee
                    </p>
                    <p className="mt-1 text-xs font-bold text-slate-900">{selected.fullName}</p>
                    <p className="text-[10px] text-slate-500">{selected.employeeId}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
                      Designation
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-800">{selected.role}</p>
                    <p className="text-[10px] text-slate-500">{selected.department}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
                      Employment
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-800">
                      {selected.employmentType}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Joined {formatDate(selected.joinDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
                      Leave balance
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-800">
                      {selected.leaveBalance} days
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {number(selected.paidDays)} paid days this month
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200">
                    <div className="flex items-center gap-1.5 border-b border-slate-100 px-4 py-2.5">
                      <Wallet className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                        Earnings
                      </p>
                    </div>
                    <dl className="space-y-2.5 px-4 py-3 text-xs">
                      <div className="flex justify-between gap-3">
                        <dt className="text-slate-500">Base salary</dt>
                        <dd className="font-semibold text-slate-800">{money(selected.baseSalary)}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-slate-500">
                          Field allowance
                          <span className="ml-1 text-[10px] text-slate-400">
                            ({selected.fieldDays} × {money(FIELD_ALLOWANCE_PER_DAY)})
                          </span>
                        </dt>
                        <dd className="font-semibold text-emerald-700">
                          + {money(selected.fieldAllowance)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3 border-t border-slate-100 pt-2.5">
                        <dt className="font-bold text-slate-700">Gross earnings</dt>
                        <dd className="font-bold text-slate-900">
                          {money(selected.baseSalary + selected.fieldAllowance)}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="rounded-xl border border-slate-200">
                    <div className="flex items-center gap-1.5 border-b border-slate-100 px-4 py-2.5">
                      <CalendarDays className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                        Deductions
                      </p>
                    </div>
                    <dl className="space-y-2.5 px-4 py-3 text-xs">
                      <div className="flex justify-between gap-3">
                        <dt className="text-slate-500">
                          Leave / absence deduction
                          <span className="ml-1 text-[10px] text-slate-400">
                            ({selected.absentDays} absent · {selected.halfDays} half)
                          </span>
                        </dt>
                        <dd className="font-semibold text-rose-600">
                          − {money(selected.leaveDeductions)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-slate-500">Daily rate</dt>
                        <dd className="font-semibold text-slate-700">{money(selected.dailyRate)}</dd>
                      </div>
                      <div className="flex justify-between gap-3 border-t border-slate-100 pt-2.5">
                        <dt className="font-bold text-slate-700">Total deductions</dt>
                        <dd className="font-bold text-slate-900">{money(selected.leaveDeductions)}</dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-3 rounded-xl bg-emerald-600 px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-100">
                      Net payable salary
                    </p>
                    <p className="mt-0.5 text-[10px] text-emerald-100/80">
                      Gross earnings less deductions
                    </p>
                  </div>
                  <p className="text-2xl font-bold tracking-tight">{money(selected.netPayable)}</p>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-slate-200 px-4 py-3 text-[10px] sm:grid-cols-4">
                  <div>
                    <p className="text-slate-400">Present days</p>
                    <p className="mt-0.5 font-bold text-slate-800">{selected.presentDays}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Field-site days</p>
                    <p className="mt-0.5 font-bold text-slate-800">{selected.fieldDays}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Approved leave</p>
                    <p className="mt-0.5 font-bold text-slate-800">{selected.leaveDays}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Days recorded</p>
                    <p className="mt-0.5 font-bold text-slate-800">{selected.recordedDays}</p>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-4 border-t border-slate-200 pt-5 text-[10px] text-slate-500 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="font-semibold text-slate-600">Calculation note</p>
                    <p className="mt-0.5 max-w-md leading-relaxed">
                      Payroll is based on attendance recorded up to the selected month. Daily rate
                      assumes {number(26)} working days. Approved paid leave is included in paid days.
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="mb-6 font-semibold text-slate-600">For Emerald Windows</p>
                    <p className="border-t border-slate-300 pt-1">Authorised signatory</p>
                  </div>
                </div>
                <p className="mt-4 text-center text-[9px] text-slate-400">
                  Computer-generated payslip · For internal use only
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
