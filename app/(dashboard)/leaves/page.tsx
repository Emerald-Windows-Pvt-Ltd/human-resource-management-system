import Link from "next/link";
import {
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  UserRound,
  XCircle,
} from "lucide-react";
import { decideLeaveAction } from "@/app/actions/leaves";
import { ApplyLeaveForm } from "@/components/ApplyLeaveForm";
import { Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { isHRAuthenticated } from "@/lib/auth";
import { LEAVE_STATUSES } from "@/lib/constants";
import { formatDate, formatDateTime, todayISO } from "@/lib/dates";
import { avatarStyle, initials } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Leave management",
};

export default async function LeavesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; notice?: string }>;
}) {
  const params = await searchParams;
  const filter = LEAVE_STATUSES.includes(
    params.status as (typeof LEAVE_STATUSES)[number],
  )
    ? (params.status as string)
    : "All";
  const today = todayISO();

  const [employees, allLeaves, isAuthenticated] = await Promise.all([
    prisma.employee.findMany({
      where: { status: { not: "Inactive" } },
      orderBy: { employeeId: "asc" },
      select: {
        id: true,
        employeeId: true,
        fullName: true,
        role: true,
        department: true,
        leaveBalance: true,
      },
    }),
    prisma.leaveRequest.findMany({
      include: { employee: true },
      orderBy: { createdAt: "desc" },
    }),
    isHRAuthenticated(),
  ]);

  const leaves = filter === "All" ? allLeaves : allLeaves.filter((leave) => leave.status === filter);

  const counts = {
    All: allLeaves.length,
    Pending: allLeaves.filter((leave) => leave.status === "Pending").length,
    Approved: allLeaves.filter((leave) => leave.status === "Approved").length,
    Rejected: allLeaves.filter((leave) => leave.status === "Rejected").length,
  };

  const approvedDays = allLeaves
    .filter((leave) => leave.status === "Approved")
    .reduce((total, leave) => total + leave.days, 0);
  const pendingDays = allLeaves
    .filter((leave) => leave.status === "Pending")
    .reduce((total, leave) => total + leave.days, 0);

  const returnTo =
    filter === "All" ? "/leaves" : `/leaves?status=${encodeURIComponent(filter)}`;

  return (
    <div>
      <PageHeader
        eyebrow="Time off"
        title="Leave management"
        description="Submit and review leave requests across the factory, field and office teams. Approved days are deducted from the employee's balance automatically."
      />

      {params.notice ? <Notice tone="success">{params.notice}</Notice> : null}

      {!isAuthenticated ? (
        <Notice tone="info">
          You can submit a leave request without signing in. Approving or rejecting requests needs
          an HR sign-in.{" "}
          <Link href="/login?next=/leaves" className="font-bold underline underline-offset-4">
            Sign in as HR
          </Link>
          .
        </Notice>
      ) : null}

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <Clock className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-lg font-bold leading-none text-slate-900">{counts.Pending}</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Pending requests
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-lg font-bold leading-none text-slate-900">{counts.Approved}</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Approved requests
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
            <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-lg font-bold leading-none text-slate-900">{approvedDays}</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Approved days
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-lg font-bold leading-none text-slate-900">{pendingDays}</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Days awaiting review
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[390px_minmax(0,1fr)]">
        <div className="xl:sticky xl:top-6 xl:self-start">
          <ApplyLeaveForm employees={employees} today={today} />
        </div>

        <section className="card self-start overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Leave requests</h2>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {leaves.length} {leaves.length === 1 ? "request" : "requests"} shown
              </p>
            </div>
            <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
              {(["All", ...LEAVE_STATUSES] as const).map((status) => {
                const active = filter === status;
                return (
                  <Link
                    key={status}
                    href={status === "All" ? "/leaves" : `/leaves?status=${status}`}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                      active
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {status}
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                        active ? "bg-emerald-50 text-emerald-700" : "bg-slate-200/70 text-slate-500"
                      }`}
                    >
                      {counts[status]}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          {leaves.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <FileText className="h-9 w-9 text-slate-300" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                No {filter === "All" ? "" : filter.toLowerCase()} leave requests
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                {filter === "Pending"
                  ? "The approval queue is clear. New requests will appear here."
                  : "Use the form to submit a leave request for any active employee."}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {leaves.map((leave) => (
                <li key={leave.id} className="px-5 py-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarStyle(
                          leave.employee.fullName,
                        )}`}
                      >
                        {initials(leave.employee.fullName)}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/employees/${leave.employee.id}`}
                            className="text-sm font-bold text-slate-900 hover:text-emerald-700"
                          >
                            {leave.employee.fullName}
                          </Link>
                          <StatusBadge status={leave.status} />
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {leave.employee.employeeId} · {leave.employee.role} ·{" "}
                          {leave.employee.department}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                            {leave.leaveType}
                          </span>
                          <span className="text-slate-500">
                            {formatDate(leave.startDate)} – {formatDate(leave.endDate)}
                          </span>
                          <span className="font-semibold text-slate-700">
                            {leave.days} {leave.days === 1 ? "day" : "days"}
                          </span>
                        </div>
                        <p className="mt-2 max-w-2xl rounded-lg bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600">
                          {leave.reason}
                        </p>
                        {leave.decidedAt ? (
                          <p className="mt-1.5 text-[10px] text-slate-400">
                            {leave.status} on {formatDateTime(leave.decidedAt)}
                          </p>
                        ) : (
                          <p className="mt-1.5 flex items-center gap-1 text-[10px] text-amber-600">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            Awaiting HR review
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 pl-[52px] sm:pl-0">
                      {leave.status === "Pending" ? (
                        isAuthenticated ? (
                          <div className="grid grid-cols-2 gap-2 sm:w-40">
                            <form action={decideLeaveAction}>
                              <input type="hidden" name="leaveId" value={leave.id} />
                              <input type="hidden" name="intent" value="approve" />
                              <input type="hidden" name="returnTo" value={returnTo} />
                              <button type="submit" className="btn-approve w-full">
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Approve
                              </button>
                            </form>
                            <form action={decideLeaveAction}>
                              <input type="hidden" name="leaveId" value={leave.id} />
                              <input type="hidden" name="intent" value="reject" />
                              <input type="hidden" name="returnTo" value={returnTo} />
                              <button type="submit" className="btn-reject w-full">
                                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                Reject
                              </button>
                            </form>
                          </div>
                        ) : (
                          <Link
                            href="/login?next=/leaves"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-[10px] font-semibold text-slate-500 hover:border-emerald-300 hover:text-emerald-700"
                          >
                            <UserRound className="h-3 w-3" aria-hidden="true" />
                            Sign in to decide
                          </Link>
                        )
                      ) : (
                        <span className="text-[10px] font-semibold text-slate-400">
                          Decision recorded
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
