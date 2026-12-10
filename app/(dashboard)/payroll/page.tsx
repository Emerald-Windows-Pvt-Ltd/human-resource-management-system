import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  IndianRupee,
  MinusCircle,
  Sparkles,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { PayrollTable, type PayrollRow } from "@/components/PayrollTable";
import { currentMonthISO, dateToISO, formatMonth, isMonthISO, isoToUTCDate, monthBounds, monthOptions } from "@/lib/dates";
import { money, number } from "@/lib/format";
import { computePayroll } from "@/lib/payroll";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Payroll summary",
};

export default async function PayrollPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const params = await searchParams;
  const month = isMonthISO(params.month) ? params.month : currentMonthISO();
  const { startISO, endISO } = monthBounds(month);
  const startDate = isoToUTCDate(startISO);
  const endDate = isoToUTCDate(endISO);

  const [employees, attendance, approvedLeaves] = await Promise.all([
    prisma.employee.findMany({ orderBy: { employeeId: "asc" } }),
    prisma.attendance.findMany({
      where: { date: { gte: startDate, lte: endDate } },
    }),
    prisma.leaveRequest.findMany({
      where: {
        status: "Approved",
        startDate: { lte: endDate },
        endDate: { gte: startDate },
      },
    }),
  ]);

  const attendanceByEmployee = new Map<string, typeof attendance>();
  for (const record of attendance) {
    const list = attendanceByEmployee.get(record.employeeId) ?? [];
    list.push(record);
    attendanceByEmployee.set(record.employeeId, list);
  }

  const leavesByEmployee = new Map<string, typeof approvedLeaves>();
  for (const leave of approvedLeaves) {
    const list = leavesByEmployee.get(leave.employeeId) ?? [];
    list.push(leave);
    leavesByEmployee.set(leave.employeeId, list);
  }

  const rows: PayrollRow[] = employees.map((employee) => {
    const summary = computePayroll(
      employee.baseSalary,
      attendanceByEmployee.get(employee.id) ?? [],
      leavesByEmployee.get(employee.id) ?? [],
      month,
    );

    return {
      id: employee.id,
      employeeId: employee.employeeId,
      fullName: employee.fullName,
      role: employee.role,
      department: employee.department,
      employmentType: employee.employmentType,
      joinDate: dateToISO(employee.joinDate),
      baseSalary: employee.baseSalary,
      leaveBalance: employee.leaveBalance,
      ...summary,
    };
  });

  const totals = rows.reduce(
    (accumulator, row) => ({
      base: accumulator.base + row.baseSalary,
      deductions: accumulator.deductions + row.leaveDeductions,
      allowance: accumulator.allowance + row.fieldAllowance,
      net: accumulator.net + row.netPayable,
      fieldDays: accumulator.fieldDays + row.fieldDays,
      paidDays: accumulator.paidDays + row.paidDays,
    }),
    { base: 0, deductions: 0, allowance: 0, net: 0, fieldDays: 0, paidDays: 0 },
  );

  const months = monthOptions(12);
  if (!months.some((option) => option.value === month)) {
    months.unshift({ value: month, label: formatMonth(month) });
  }

  return (
    <div>
      <PageHeader
        eyebrow="Compensation"
        title="Payroll summary"
        description="A monthly payroll view built from recorded attendance, approved leave and field-site days. Open any employee for a print-ready payslip."
        actions={
          <form method="get" action="/payroll" className="flex items-center gap-2">
            <label htmlFor="month" className="sr-only">
              Payroll month
            </label>
            <select
              id="month"
              name="month"
              defaultValue={month}
              className="select w-auto py-2 text-xs"
            >
              {months.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button type="submit" className="btn-secondary px-3 py-2 text-xs">
              Load
            </button>
          </form>
        }
      />

      <div className="mb-5 flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-xs text-emerald-900 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>
            Showing <span className="font-bold">{formatMonth(month)}</span> · {rows.length} employee
            {rows.length === 1 ? "" : "s"} · {number(totals.paidDays)} paid days and{" "}
            {totals.fieldDays} field days recorded.
          </span>
        </p>
        <Link href="/attendance" className="shrink-0 font-bold text-emerald-700 hover:text-emerald-800">
          Review attendance →
        </Link>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <IndianRupee className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-lg font-bold leading-none text-slate-900">{money(totals.base)}</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Base payroll
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
            <MinusCircle className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-lg font-bold leading-none text-rose-600">
              − {money(totals.deductions)}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Leave deductions
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-lg font-bold leading-none text-emerald-700">
              + {money(totals.allowance)}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Field allowances
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 border-emerald-200 bg-emerald-50/50 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <Wallet className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-lg font-bold leading-none text-emerald-900">{money(totals.net)}</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-700/60">
              Net payable
            </p>
          </div>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="card flex flex-col items-center justify-center px-6 py-16 text-center">
          <AlertCircle className="h-9 w-9 text-slate-300" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-slate-700">No employees to pay yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Add employees to the directory to build the monthly payroll.
          </p>
          <Link href="/employees" className="btn-primary mt-4 text-xs">
            Add employees
          </Link>
        </div>
      ) : (
        <PayrollTable rows={rows} month={month} monthLabel={formatMonth(month)} />
      )}

      <div className="mt-5 rounded-xl border border-slate-200 bg-white/60 px-4 py-3 text-[10px] leading-relaxed text-slate-500">
        <p>
          <span className="font-bold text-slate-600">How it is calculated:</span> daily rate =
          base salary ÷ 26 working days. Absent days and the unpaid half of a Half Day are deducted.
          Approved leave is treated as paid. Field Site days earn ₹300 per day as field allowance.
          Payroll uses the attendance records saved for this month, so review the register before
          finalising salaries.
        </p>
      </div>
    </div>
  );
}
