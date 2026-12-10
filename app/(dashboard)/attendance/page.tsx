import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  HardHat,
  MapPin,
  Save,
  UserRound,
  XCircle,
} from "lucide-react";
import { saveAttendanceAction } from "@/app/actions/attendance";
import { AttendanceTabs } from "@/components/AttendanceTabs";
import { FieldCheckIn, type CrewRecord } from "@/components/FieldCheckIn";
import { Notice } from "@/components/Notice";
import { PageHeader, SectionHeading } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { isHRAuthenticated } from "@/lib/auth";
import { ATTENDANCE_STATUSES, SITE_LOCATIONS } from "@/lib/constants";
import {
  addDaysISO,
  dayLabel,
  formatDateLong,
  isISODate,
  isoToUTCDate,
  todayISO,
} from "@/lib/dates";
import { avatarStyle, initials } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Attendance & field check-in",
};

type AttendanceRecordMap = Map<
  string,
  {
    id: string;
    status: string;
    checkIn: string | null;
    checkOut: string | null;
    site: string | null;
    note: string | null;
  }
>;

export default async function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; saved?: string; error?: string; tab?: string }>;
}) {
  const params = await searchParams;
  const today = todayISO();
  const date = isISODate(params.date) ? params.date : today;
  const initialTab = params.tab === "field" ? "field" : "register";

  const [employees, dateRecords, todayFieldRecords, isAuthenticated] = await Promise.all([
    prisma.employee.findMany({
      where: { status: { not: "Inactive" } },
      orderBy: { employeeId: "asc" },
    }),
    prisma.attendance.findMany({
      where: { date: isoToUTCDate(date) },
      include: { employee: true },
    }),
    prisma.attendance.findMany({
      where: { date: isoToUTCDate(today), status: "Field Site" },
      include: { employee: true },
      orderBy: { checkIn: "asc" },
    }),
    isHRAuthenticated(),
  ]);

  const activeIds = new Set(employees.map((employee) => employee.id));
  const activeRecords = dateRecords.filter((record) => activeIds.has(record.employeeId));

  const recordMap: AttendanceRecordMap = new Map();
  for (const record of activeRecords) {
    recordMap.set(record.employeeId, {
      id: record.id,
      status: record.status,
      checkIn: record.checkIn,
      checkOut: record.checkOut,
      site: record.site,
      note: record.note,
    });
  }

  const presentCount = activeRecords.filter((record) => record.status === "Present").length;
  const fieldCount = activeRecords.filter((record) => record.status === "Field Site").length;
  const halfAbsentCount = activeRecords.filter((record) =>
    ["Half Day", "Absent"].includes(record.status),
  ).length;
  const leaveCount = activeRecords.filter((record) => record.status === "On Leave").length;
  const recordedCount = activeRecords.length;
  const unrecordedCount = Math.max(0, employees.length - recordedCount);

  const todayCrew: CrewRecord[] = todayFieldRecords.map((record) => ({
    id: record.id,
    employeeCode: record.employee.employeeId,
    fullName: record.employee.fullName,
    role: record.employee.role,
    site: record.site,
    checkIn: record.checkIn,
    checkOut: record.checkOut,
    status: record.status,
  }));

  const crewOptions = employees
    .filter((employee) => employee.status !== "On Leave")
    .map((employee) => ({
      employeeCode: employee.employeeId,
      fullName: employee.fullName,
      role: employee.role,
      department: employee.department,
    }));

  const register = (
    <section className="card overflow-hidden">
      <SectionHeading
        title={`Daily register · ${dayLabel(date)}`}
        icon={<CalendarDays className="h-4 w-4 text-emerald-600" aria-hidden="true" />}
        action={
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span>
              <span className="font-bold text-slate-700">{recordedCount}</span> recorded
            </span>
            <span>
              <span className="font-bold text-amber-600">{unrecordedCount}</span> not marked
            </span>
          </div>
        }
      />

      <div className="hidden border-b border-slate-100 bg-slate-50/60 px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500 lg:grid lg:grid-cols-[minmax(200px,1.5fr)_140px_105px_105px_minmax(170px,1fr)_84px] lg:gap-3">
        <span>Employee</span>
        <span>Status</span>
        <span>Check in</span>
        <span>Check out</span>
        <span>Assigned site / location</span>
        <span className="text-right">Save</span>
      </div>

      {employees.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <UserRound className="mx-auto h-9 w-9 text-slate-300" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-slate-700">No active employees</p>
          <p className="mt-1 text-xs text-slate-500">
            Add an employee to start marking daily attendance.
          </p>
          <Link href="/employees" className="btn-primary mt-4 text-xs">
            Go to employee directory
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {employees.map((employee) => {
            const record = recordMap.get(employee.id);
            return (
              <form
                key={employee.id}
                action={saveAttendanceAction}
                className="grid gap-3 px-4 py-4 transition hover:bg-slate-50/50 sm:px-5 lg:grid-cols-[minmax(200px,1.5fr)_140px_105px_105px_minmax(170px,1fr)_84px] lg:items-center"
              >
                <input type="hidden" name="date" value={date} />
                <input type="hidden" name="employeeId" value={employee.id} />

                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarStyle(
                      employee.fullName,
                    )}`}
                  >
                    {initials(employee.fullName)}
                  </span>
                  <div className="min-w-0">
                    <Link
                      href={`/employees/${employee.id}`}
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-emerald-700"
                    >
                      {employee.fullName}
                    </Link>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-slate-500">
                      <span className="font-mono">{employee.employeeId}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{employee.role}</span>
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[10px] text-slate-400 lg:hidden">
                      {employee.department}
                    </p>
                  </div>
                  {record ? (
                    <span className="ml-auto lg:hidden">
                      <StatusBadge status={record.status} />
                    </span>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor={`status-${employee.id}`}
                    className="label lg:hidden"
                  >
                    Status
                  </label>
                  <select
                    id={`status-${employee.id}`}
                    name="status"
                    required
                    defaultValue={record?.status ?? ""}
                    disabled={!isAuthenticated}
                    className="select py-2 text-xs"
                  >
                    <option value="" disabled>
                      Not marked
                    </option>
                    {ATTENDANCE_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={`checkIn-${employee.id}`} className="label lg:hidden">
                    Check in
                  </label>
                  <input
                    id={`checkIn-${employee.id}`}
                    name="checkIn"
                    type="time"
                    defaultValue={record?.checkIn ?? ""}
                    disabled={!isAuthenticated}
                    className="input py-2 text-xs"
                  />
                </div>

                <div>
                  <label htmlFor={`checkOut-${employee.id}`} className="label lg:hidden">
                    Check out
                  </label>
                  <input
                    id={`checkOut-${employee.id}`}
                    name="checkOut"
                    type="time"
                    defaultValue={record?.checkOut ?? ""}
                    disabled={!isAuthenticated}
                    className="input py-2 text-xs"
                  />
                </div>

                <div>
                  <label htmlFor={`site-${employee.id}`} className="label lg:hidden">
                    Assigned site / location
                  </label>
                  <div className="relative">
                    <MapPin
                      className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id={`site-${employee.id}`}
                      name="site"
                      list="attendance-sites"
                      defaultValue={record?.site ?? ""}
                      disabled={!isAuthenticated}
                      placeholder="Site or office"
                      maxLength={120}
                      className="input py-2 pl-8 text-xs"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end lg:block">
                  {isAuthenticated ? (
                    <button type="submit" className="btn-primary w-full px-2 py-2 text-xs">
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                      Save
                    </button>
                  ) : (
                    <Link
                      href={`/login?next=${encodeURIComponent(`/attendance?date=${date}`)}`}
                      className="inline-flex items-center justify-center rounded-lg border border-dashed border-slate-300 px-2 py-2 text-[10px] font-semibold text-slate-500 hover:border-emerald-300 hover:text-emerald-700"
                    >
                      Sign in
                    </Link>
                  )}
                </div>

                {record?.note ? (
                  <p className="text-[10px] text-slate-400 lg:col-span-6 lg:-mt-1">
                    Note: {record.note}
                  </p>
                ) : null}
              </form>
            );
          })}
        </div>
      )}
      <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-[10px] text-slate-400">
        Field Site status requires an assigned client site. Times are recorded in IST. Clicking Save
        updates that employee&apos;s record for {formatDateLong(date)}.
      </div>
      <datalist id="attendance-sites">
        {SITE_LOCATIONS.map((site) => (
          <option key={site} value={site} />
        ))}
      </datalist>
    </section>
  );

  const fieldCrew = (
    <FieldCheckIn employees={crewOptions} todayCrew={todayCrew} today={today} />
  );

  return (
    <div>
      <PageHeader
        eyebrow="Daily operations"
        title="Attendance & field check-in"
        description="Mark the daily register for the whole team, or let installers and surveyors check themselves in from their phones."
        actions={
          <Link href="/attendance?tab=field" className="btn-secondary">
            <HardHat className="h-4 w-4" aria-hidden="true" />
            Field crew check-in
          </Link>
        }
      />

      {params.saved ? <Notice tone="success">{params.saved}</Notice> : null}
      {params.error ? <Notice tone="error">{params.error}</Notice> : null}

      {!isAuthenticated ? (
        <Notice tone="info">
          The register is read-only in demo mode. Sign in as HR to mark attendance. Field crew
          self check-in stays available without a login.{" "}
          <Link href={`/login?next=${encodeURIComponent(`/attendance?date=${date}`)}`} className="font-bold underline underline-offset-4">
            HR sign in
          </Link>
        </Notice>
      ) : null}

      <div className="mb-5 card p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2">
            <Link
              href={`/attendance?date=${addDaysISO(date, -1)}${initialTab === "field" ? "&tab=field" : ""}`}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
              aria-label="Previous day"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-slate-900">{dayLabel(date)}</p>
                {date === today ? (
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    Today
                  </span>
                ) : null}
              </div>
              <p className="text-[11px] text-slate-500">{formatDateLong(date)}</p>
            </div>
            <Link
              href={`/attendance?date=${addDaysISO(date, 1)}${initialTab === "field" ? "&tab=field" : ""}`}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
              aria-label="Next day"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <form method="get" action="/attendance" className="flex items-center gap-2">
              {initialTab === "field" ? <input type="hidden" name="tab" value="field" /> : null}
              <label htmlFor="date-picker" className="sr-only">
                Select date
              </label>
              <input
                id="date-picker"
                type="date"
                name="date"
                defaultValue={date}
                className="input w-auto py-2 text-xs"
              />
              <button type="submit" className="btn-secondary px-3 py-2 text-xs">
                Go
              </button>
            </form>
            {date !== today ? (
              <Link
                href={`/attendance${initialTab === "field" ? "?tab=field" : ""}`}
                className="btn-ghost text-xs"
              >
                Jump to today
              </Link>
            ) : null}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
              <CheckCircle2 className="h-3 w-3 text-emerald-500" aria-hidden="true" />
              Present
            </div>
            <p className="mt-1 text-lg font-bold text-slate-900">{presentCount}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
              <MapPin className="h-3 w-3 text-sky-500" aria-hidden="true" />
              Field site
            </div>
            <p className="mt-1 text-lg font-bold text-slate-900">{fieldCount}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
              <Clock className="h-3 w-3 text-amber-500" aria-hidden="true" />
              Half day / absent
            </div>
            <p className="mt-1 text-lg font-bold text-slate-900">{halfAbsentCount}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
              <XCircle className="h-3 w-3 text-violet-500" aria-hidden="true" />
              On leave
            </div>
            <p className="mt-1 text-lg font-bold text-slate-900">{leaveCount}</p>
          </div>
        </div>
      </div>

      <AttendanceTabs
        key={initialTab}
        register={register}
        fieldCrew={fieldCrew}
        fieldCount={todayCrew.length}
        initialTab={initialTab}
      />
    </div>
  );
}
