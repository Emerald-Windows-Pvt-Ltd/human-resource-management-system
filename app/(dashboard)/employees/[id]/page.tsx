import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CalendarRange,
  Clock,
  Mail,
  MapPin,
  Phone,
  UserRound,
  Wallet,
} from "lucide-react";
import { SectionHeading } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import {
  currentMonthISO,
  formatDate,
  formatDateTime,
  formatMonth,
  isoToUTCDate,
  monthBounds,
} from "@/lib/dates";
import { avatarStyle, initials, money, number } from "@/lib/format";
import { computePayroll } from "@/lib/payroll";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function EmployeeProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const employee = await prisma.employee.findUnique({
    where: { id },
    include: {
      attendance: { orderBy: { date: "desc" }, take: 30 },
      leaveRequests: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!employee) notFound();

  const month = currentMonthISO();
  const { startISO, endISO } = monthBounds(month);
  const startDate = isoToUTCDate(startISO);
  const endDate = isoToUTCDate(endISO);

  const [monthAttendance, monthLeaves] = await Promise.all([
    prisma.attendance.findMany({
      where: {
        employeeId: employee.id,
        date: { gte: startDate, lte: endDate },
      },
      orderBy: { date: "asc" },
    }),
    prisma.leaveRequest.findMany({
      where: {
        employeeId: employee.id,
        status: "Approved",
        startDate: { lte: endDate },
        endDate: { gte: startDate },
      },
    }),
  ]);

  const payroll = computePayroll(employee.baseSalary, monthAttendance, monthLeaves, month);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/employees"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-emerald-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to employee directory
        </Link>
        <div className="flex items-center gap-2">
          <Link href={`/attendance`} className="btn-secondary py-2 text-xs">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            Attendance register
          </Link>
          <Link href={`/payroll?month=${month}`} className="btn-primary py-2 text-xs">
            <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
            Payroll summary
          </Link>
        </div>
      </div>

      <section className="card overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-emerald-500 via-emerald-600 to-emerald-800" />
        <div className="p-5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <span
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-bold sm:h-20 sm:w-20 sm:text-2xl ${avatarStyle(
                  employee.fullName,
                )}`}
              >
                {initials(employee.fullName)}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {employee.fullName}
                  </h1>
                  <StatusBadge status={employee.status} />
                </div>
                <p className="mt-1 text-sm font-medium text-slate-600">{employee.role}</p>
                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                  <span className="font-mono text-[11px] font-semibold text-slate-600">
                    {employee.employeeId}
                  </span>
                  <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    {employee.department}
                  </span>
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                    {employee.employmentType}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                  <a
                    href={`tel:${employee.phone.replace(/\s/g, "")}`}
                    className="inline-flex items-center gap-1.5 text-slate-600 hover:text-emerald-700"
                  >
                    <Phone className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    {employee.phone}
                  </a>
                  <a
                    href={`mailto:${employee.email}`}
                    className="inline-flex items-center gap-1.5 text-slate-600 hover:text-emerald-700"
                  >
                    <Mail className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    {employee.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-3">
                <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
                  Base salary
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">{money(employee.baseSalary)}</p>
                <p className="text-[10px] text-slate-400">per month</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-3">
                <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
                  Leave balance
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">{employee.leaveBalance} days</p>
                <p className="text-[10px] text-slate-400">remaining</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-3">
                <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
                  Joined
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {formatDate(employee.joinDate)}
                </p>
                <p className="text-[10px] text-slate-400">{employee.employmentType}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-3">
                <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
                  Attendance
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {number(payroll.paidDays)} paid days
                </p>
                <p className="text-[10px] text-slate-400">{formatMonth(month)}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <section className="card overflow-hidden">
            <SectionHeading
              title="Attendance history"
              icon={<CalendarRange className="h-4 w-4 text-emerald-600" aria-hidden="true" />}
              action={<span className="text-[11px] text-slate-400">Last 30 records</span>}
            />
            {employee.attendance.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                <CalendarDays className="h-8 w-8 text-slate-300" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-slate-700">No attendance yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Attendance records will appear here once the daily register is marked.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500">
                      <th className="px-5 py-2.5">Date</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5">Site / location</th>
                      <th className="px-4 py-2.5">In – Out</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {employee.attendance.slice(0, 18).map((record) => (
                      <tr key={record.id} className="hover:bg-slate-50/60">
                        <td className="whitespace-nowrap px-5 py-3 text-xs font-semibold text-slate-700">
                          {formatDate(record.date)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={record.status} />
                        </td>
                        <td className="max-w-[220px] px-4 py-3">
                          <span className="flex items-center gap-1.5 text-[11px] text-slate-600">
                            <MapPin className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                            <span className="truncate">{record.site ?? "—"}</span>
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-[11px] text-slate-500">
                          {record.checkIn ?? "—"}
                          {record.checkOut ? ` – ${record.checkOut}` : record.checkIn ? " · on site" : ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="card overflow-hidden">
            <SectionHeading
              title="Leave history"
              icon={<CalendarDays className="h-4 w-4 text-amber-600" aria-hidden="true" />}
              action={
                <Link href="/leaves" className="text-xs font-bold text-emerald-600 hover:text-emerald-700">
                  Leave management
                </Link>
              }
            />
            {employee.leaveRequests.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                <CalendarDays className="h-8 w-8 text-slate-300" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-slate-700">No leave requests</p>
                <p className="mt-1 text-xs text-slate-500">
                  Submitted leave will be listed here with its approval status.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {employee.leaveRequests.map((leave) => (
                  <li key={leave.id} className="px-5 py-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-slate-800">{leave.leaveType}</p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {formatDate(leave.startDate)} – {formatDate(leave.endDate)}
                          {" · "}
                          {leave.days} {leave.days === 1 ? "day" : "days"}
                        </p>
                      </div>
                      <StatusBadge status={leave.status} />
                    </div>
                    <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600">
                      {leave.reason}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section className="card overflow-hidden">
            <SectionHeading
              title={`${formatMonth(month)} payroll`}
              icon={<Wallet className="h-4 w-4 text-emerald-600" aria-hidden="true" />}
              action={
                <Link
                  href={`/payroll?month=${month}`}
                  className="text-xs font-bold text-emerald-600 hover:text-emerald-700"
                >
                  Open
                </Link>
              }
            />
            <div className="p-5">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                  Net payable
                </p>
                <p className="text-2xl font-bold tracking-tight text-emerald-700">
                  {money(payroll.netPayable)}
                </p>
              </div>
              <dl className="mt-4 space-y-2.5 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Base salary</dt>
                  <dd className="font-semibold text-slate-800">{money(employee.baseSalary)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Paid days</dt>
                  <dd className="font-semibold text-slate-800">{number(payroll.paidDays)} days</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Leave deductions</dt>
                  <dd className="font-semibold text-rose-600">− {money(payroll.leaveDeductions)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Field allowance</dt>
                  <dd className="font-semibold text-emerald-700">+ {money(payroll.fieldAllowance)}</dd>
                </div>
                <div className="flex justify-between gap-2 border-t border-slate-100 pt-2.5">
                  <dt className="font-bold text-slate-700">Net payable</dt>
                  <dd className="font-bold text-slate-900">{money(payroll.netPayable)}</dd>
                </div>
              </dl>
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 px-3 py-2 text-center text-[10px]">
                <div>
                  <p className="text-slate-400">Present</p>
                  <p className="mt-0.5 font-bold text-slate-800">{payroll.presentDays}</p>
                </div>
                <div>
                  <p className="text-slate-400">Field</p>
                  <p className="mt-0.5 font-bold text-slate-800">{payroll.fieldDays}</p>
                </div>
                <div>
                  <p className="text-slate-400">Leave</p>
                  <p className="mt-0.5 font-bold text-slate-800">{payroll.leaveDays}</p>
                </div>
              </div>
              <Link href={`/payroll?month=${month}`} className="btn-secondary mt-4 w-full py-2 text-xs">
                View monthly payslip
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section className="card overflow-hidden">
            <SectionHeading
              title="Employment details"
              icon={<UserRound className="h-4 w-4 text-slate-500" aria-hidden="true" />}
            />
            <dl className="divide-y divide-slate-100 px-5 py-2 text-xs">
              <div className="flex justify-between gap-3 py-2.5">
                <dt className="text-slate-500">Employee ID</dt>
                <dd className="font-mono font-semibold text-slate-800">{employee.employeeId}</dd>
              </div>
              <div className="flex justify-between gap-3 py-2.5">
                <dt className="text-slate-500">Department</dt>
                <dd className="text-right font-semibold text-slate-800">{employee.department}</dd>
              </div>
              <div className="flex justify-between gap-3 py-2.5">
                <dt className="text-slate-500">Employment type</dt>
                <dd className="font-semibold text-slate-800">{employee.employmentType}</dd>
              </div>
              <div className="flex justify-between gap-3 py-2.5">
                <dt className="text-slate-500">Join date</dt>
                <dd className="font-semibold text-slate-800">{formatDate(employee.joinDate)}</dd>
              </div>
              <div className="flex justify-between gap-3 py-2.5">
                <dt className="text-slate-500">Status</dt>
                <dd>
                  <StatusBadge status={employee.status} />
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-2.5">
                <dt className="text-slate-500">Profile created</dt>
                <dd className="text-right font-semibold text-slate-800">
                  {formatDateTime(employee.createdAt)}
                </dd>
              </div>
            </dl>
          </section>

          <section className="card p-5">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <h2 className="text-sm font-bold text-slate-900">Remaining leave</h2>
            </div>
            <div className="mt-3 flex items-end justify-between gap-2">
              <p className="text-4xl font-bold tracking-tight text-slate-900">
                {employee.leaveBalance}
              </p>
              <p className="pb-1 text-xs text-slate-500">days available</p>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500"
                style={{ width: `${Math.min(100, (employee.leaveBalance / 18) * 100)}%` }}
              />
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-slate-400">
              Approved leave automatically reduces this balance. HR maintains the opening balance
              in the employee profile.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
