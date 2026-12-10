import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Clock,
  HardHat,
  MapPin,
  UserRound,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { decideLeaveAction } from "@/app/actions/leaves";
import { Notice } from "@/components/Notice";
import { PageHeader, SectionHeading } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { isHRAuthenticated } from "@/lib/auth";
import { DEPARTMENTS, DEPARTMENT_SHORT } from "@/lib/constants";
import {
  formatDateLong,
  formatShortDate,
  isoToUTCDate,
  todayISO,
} from "@/lib/dates";
import { avatarStyle, initials, percent, pluralize } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const STATUS_ORDER: Record<string, number> = {
  "Field Site": 0,
  Present: 1,
  "Half Day": 2,
  "On Leave": 3,
  Absent: 4,
};

const DEPT_ICONS = [Building2, HardHat, MapPin, Users];

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  const today = todayISO();

  const [employees, attendance, pendingLeaves, isAuthenticated] = await Promise.all([
    prisma.employee.findMany({ orderBy: { employeeId: "asc" } }),
    prisma.attendance.findMany({
      where: { date: isoToUTCDate(today) },
      include: { employee: true },
    }),
    prisma.leaveRequest.findMany({
      where: { status: "Pending" },
      include: { employee: true },
      orderBy: { createdAt: "asc" },
    }),
    isHRAuthenticated(),
  ]);

  const activeEmployees = employees.filter((employee) => employee.status !== "Inactive");
  const presentToday = attendance.filter((record) =>
    ["Present", "Field Site", "Half Day"].includes(record.status),
  );
  const onLeaveToday = attendance.filter((record) => record.status === "On Leave");
  const fieldCrew = attendance.filter((record) => record.status === "Field Site");
  const feed = [...attendance].sort((a, b) => {
    const statusDiff = (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9);
    if (statusDiff !== 0) return statusDiff;
    return (a.checkIn ?? "99:99").localeCompare(b.checkIn ?? "99:99");
  });

  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      hour12: false,
    }).format(new Date()),
  );
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const attendanceRate = percent(presentToday.length, activeEmployees.length);
  const recorded = attendance.length;

  return (
    <div>
      <PageHeader
        eyebrow={formatDateLong(today)}
        title={`${greeting}, HR`}
        description="A live view of Emerald Windows people, field crews and leave decisions for today."
        actions={
          <>
            <Link href="/leaves" className="btn-secondary">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              Review leaves
              {pendingLeaves.length > 0 ? (
                <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                  {pendingLeaves.length}
                </span>
              ) : null}
            </Link>
            <Link href="/attendance?tab=field" className="btn-primary">
              <HardHat className="h-4 w-4" aria-hidden="true" />
              Field check-in
            </Link>
          </>
        }
      />

      {notice ? <Notice tone="success">{notice}</Notice> : null}

      {!isAuthenticated ? (
        <Notice tone="info">
          You&apos;re browsing in demo mode. Everything is viewable, but adding employees, marking
          attendance and deciding leave needs an HR sign-in.{" "}
          <Link href="/login" className="font-bold underline underline-offset-4">
            Sign in as HR
          </Link>
          .
        </Notice>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total employees"
          value={employees.length}
          hint={`${activeEmployees.length} active · ${employees.length - activeEmployees.length} inactive`}
          icon={Users}
          tone="emerald"
          footer={
            <span className="text-slate-500">
              {pluralize(fieldCrew.length, "crew member")} on field sites today
            </span>
          }
        />
        <StatCard
          label="Present today"
          value={presentToday.length}
          hint={`${attendanceRate}% of active workforce`}
          icon={CalendarCheck2}
          tone="sky"
          footer={
            <span className="text-slate-500">
              {attendance.filter((record) => record.status === "Present").length} in office/factory
              {" · "}
              {fieldCrew.length} on site
            </span>
          }
        />
        <StatCard
          label="On leave"
          value={onLeaveToday.length}
          hint={
            onLeaveToday.length
              ? onLeaveToday.map((record) => record.employee.fullName.split(" ")[0]).join(", ")
              : "Full attendance today"
          }
          icon={UserRound}
          tone="violet"
          footer={
            <span className="text-slate-500">
              {employees.filter((employee) => employee.status === "On Leave").length} employee
              profiles marked on leave
            </span>
          }
        />
        <StatCard
          label="Pending leave requests"
          value={pendingLeaves.length}
          hint={pendingLeaves.length ? "Needs an HR decision" : "All caught up"}
          icon={Clock}
          tone="amber"
          footer={
            <Link
              href="/leaves?status=Pending"
              className="inline-flex items-center gap-1 font-semibold text-amber-700 hover:text-amber-800"
            >
              Open leave queue
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          }
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="card overflow-hidden xl:col-span-2">
          <SectionHeading
            title="Today's attendance & field check-ins"
            icon={<CalendarDays className="h-4 w-4 text-emerald-600" aria-hidden="true" />}
            action={
              <Link
                href="/attendance"
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700"
              >
                Full register
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/50 px-5 py-2.5 text-[11px] text-slate-500">
            <span>
              {recorded} of {activeEmployees.length} active employees recorded
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-sky-700">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              {fieldCrew.length} on site
            </span>
          </div>

          {feed.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <CalendarDays className="h-9 w-9 text-slate-300" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-slate-700">No attendance recorded yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Use the daily register to mark the team or share the field check-in link.
              </p>
              <Link href="/attendance" className="btn-primary mt-4 text-xs">
                Open attendance
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {feed.map((record) => (
                <li
                  key={record.id}
                  className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:gap-3"
                >
                  <Link
                    href={`/employees/${record.employee.id}`}
                    className="flex min-w-0 flex-1 items-center gap-3"
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarStyle(
                        record.employee.fullName,
                      )}`}
                    >
                      {initials(record.employee.fullName)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {record.employee.fullName}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
                        {record.employee.role}
                      </p>
                    </div>
                  </Link>

                  <div className="flex flex-wrap items-center gap-2 pl-[52px] sm:justify-end sm:pl-0">
                    <StatusBadge status={record.status} />
                    <span className="inline-flex min-w-0 max-w-[190px] items-center gap-1 text-[11px] text-slate-500">
                      <MapPin className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                      <span className="truncate">{record.site ?? "Location not set"}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-600">
                      <Clock className="h-3 w-3 text-slate-400" aria-hidden="true" />
                      {record.checkIn ?? "—"}
                      {record.checkOut ? ` – ${record.checkOut}` : ""}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card overflow-hidden">
          <SectionHeading
            title="Pending leave requests"
            icon={<CalendarCheck2 className="h-4 w-4 text-amber-600" aria-hidden="true" />}
            action={
              <Link
                href="/leaves?status=Pending"
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />

          {pendingLeaves.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <CheckCircle2 className="h-9 w-9 text-emerald-300" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-slate-700">No pending requests</p>
              <p className="mt-1 text-xs text-slate-500">
                Every leave request has been reviewed. Nice work.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {pendingLeaves.map((leave) => (
                <li key={leave.id} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${avatarStyle(
                          leave.employee.fullName,
                        )}`}
                      >
                        {initials(leave.employee.fullName)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900">
                          {leave.employee.fullName}
                        </p>
                        <p className="truncate text-[10px] text-slate-500">
                          {leave.employee.department}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-lg bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">
                      {leave.days} {leave.days === 1 ? "day" : "days"}
                    </span>
                  </div>

                  <div className="mt-2.5 rounded-lg bg-slate-50 px-3 py-2">
                    <p className="text-[11px] font-semibold text-slate-700">{leave.leaveType}</p>
                    <p className="mt-0.5 text-[10px] text-slate-500">
                      {formatShortDate(leave.startDate)} – {formatShortDate(leave.endDate)}
                    </p>
                    <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-slate-500">
                      {leave.reason}
                    </p>
                  </div>

                  {isAuthenticated ? (
                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      <form action={decideLeaveAction}>
                        <input type="hidden" name="leaveId" value={leave.id} />
                        <input type="hidden" name="intent" value="approve" />
                        <input type="hidden" name="returnTo" value="/" />
                        <button type="submit" className="btn-approve w-full">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Approve
                        </button>
                      </form>
                      <form action={decideLeaveAction}>
                        <input type="hidden" name="leaveId" value={leave.id} />
                        <input type="hidden" name="intent" value="reject" />
                        <input type="hidden" name="returnTo" value="/" />
                        <button type="submit" className="btn-reject w-full">
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Reject
                        </button>
                      </form>
                    </div>
                  ) : (
                    <Link
                      href="/login?next=/"
                      className="mt-2.5 flex items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-[10px] font-semibold text-slate-500 hover:border-emerald-300 hover:text-emerald-700"
                    >
                      Sign in to approve or reject
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card mt-6 overflow-hidden">
        <SectionHeading
          title="Department headcount"
          icon={<Building2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />}
          action={
            <Link
              href="/employees"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700"
            >
              Employee directory
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          }
        />
        <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-4">
          {DEPARTMENTS.map((department, index) => {
            const people = employees.filter((employee) => employee.department === department);
            const Icon = DEPT_ICONS[index];
            const share = percent(people.length, employees.length);
            return (
              <div
                key={department}
                className="rounded-xl border border-slate-200 bg-slate-50/40 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                      {DEPARTMENT_SHORT[department] ?? department}
                    </p>
                    <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                      {people.length}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-slate-400">{department}</p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${share}%` }}
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500">
                  <span>{share}% of team</span>
                  <span>{people.filter((person) => person.status === "Active").length} active</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        <Link
          href="/attendance"
          className="card group flex items-center gap-3 p-4 transition hover:border-emerald-200 hover:shadow-md"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-slate-900">Daily attendance</p>
            <p className="text-[11px] text-slate-500">Mark present, field site or leave</p>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:text-emerald-500" aria-hidden="true" />
        </Link>
        <Link
          href="/leaves"
          className="card group flex items-center gap-3 p-4 transition hover:border-emerald-200 hover:shadow-md"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-slate-900">Leave management</p>
            <p className="text-[11px] text-slate-500">Apply, approve and track balances</p>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:text-emerald-500" aria-hidden="true" />
        </Link>
        <Link
          href="/payroll"
          className="card group flex items-center gap-3 p-4 transition hover:border-emerald-200 hover:shadow-md"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-slate-900">Payroll summary</p>
            <p className="text-[11px] text-slate-500">Monthly pay and printable payslips</p>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:text-emerald-500" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
