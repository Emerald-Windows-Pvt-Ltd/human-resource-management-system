"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Loader2,
  Send,
  UserRound,
} from "lucide-react";
import { applyLeaveAction, type LeaveActionState } from "@/app/actions/leaves";
import { LEAVE_TYPES } from "@/lib/constants";
import { daysInclusive, formatShortDate } from "@/lib/dates";

type LeaveEmployee = {
  id: string;
  employeeId: string;
  fullName: string;
  role: string;
  department: string;
  leaveBalance: number;
};

export function ApplyLeaveForm({
  employees,
  today,
}: {
  employees: LeaveEmployee[];
  today: string;
}) {
  const [state, formAction, pending] = useActionState<LeaveActionState, FormData>(
    applyLeaveAction,
    {},
  );
  const [employeeId, setEmployeeId] = useState("");
  const [leaveType, setLeaveType] = useState("Casual Leave");
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [reason, setReason] = useState("");

  const selectedEmployee = employees.find((employee) => employee.id === employeeId);
  const days = useMemo(() => daysInclusive(startDate, endDate), [startDate, endDate]);

  useEffect(() => {
    if (!state.success) return;
    setReason("");
    setStartDate(today);
    setEndDate(today);
    setLeaveType("Casual Leave");
  }, [state.success, today]);

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-600">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          Apply for leave
        </div>
        <h2 className="mt-1 text-base font-bold text-slate-900">New leave request</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Submit a request for HR review. Approved days are deducted automatically.
        </p>
      </div>

      <form action={formAction} className="space-y-4 p-5">
        {state.error ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {state.error}
          </p>
        ) : null}

        {state.success ? (
          <p
            role="status"
            className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {state.success}
          </p>
        ) : null}

        <div>
          <label htmlFor="leaveEmployee" className="label">
            Employee
          </label>
          <div className="relative">
            <UserRound
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <select
              id="leaveEmployee"
              name="employeeId"
              required
              value={employeeId}
              onChange={(event) => setEmployeeId(event.target.value)}
              className="select pl-10"
            >
              <option value="" disabled>
                Select employee
              </option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.fullName} · {employee.employeeId}
                </option>
              ))}
            </select>
          </div>
          {selectedEmployee ? (
            <p className="mt-1.5 text-[11px] text-slate-500">
              {selectedEmployee.role} · {selectedEmployee.department}
              <span className="ml-1 font-semibold text-emerald-700">
                · {selectedEmployee.leaveBalance} days available
              </span>
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="leaveType" className="label">
            Leave type
          </label>
          <select
            id="leaveType"
            name="leaveType"
            required
            value={leaveType}
            onChange={(event) => setLeaveType(event.target.value)}
            className="select"
          >
            {LEAVE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="startDate" className="label">
              Start date
            </label>
            <input
              id="startDate"
              name="startDate"
              type="date"
              required
              value={startDate}
              onChange={(event) => {
                const value = event.target.value;
                setStartDate(value);
                if (endDate < value) setEndDate(value);
              }}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="endDate" className="label">
              End date
            </label>
            <input
              id="endDate"
              name="endDate"
              type="date"
              required
              min={startDate}
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className="input"
            />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
              Auto-calculated
            </p>
            <p className="text-xs font-semibold text-slate-700">
              {days > 0 ? `${formatShortDate(startDate)} – ${formatShortDate(endDate)}` : "Choose dates"}
            </p>
          </div>
          <span className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-bold text-white">
            {days} {days === 1 ? "day" : "days"}
          </span>
        </div>

        {selectedEmployee && days > selectedEmployee.leaveBalance ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-800">
            This request exceeds the remaining balance. HR can still review or adjust it.
          </p>
        ) : null}

        <div>
          <label htmlFor="reason" className="label">
            Reason
          </label>
          <textarea
            id="reason"
            name="reason"
            required
            minLength={5}
            maxLength={500}
            rows={3}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            className="input resize-none"
            placeholder="Short reason for the leave request…"
          />
        </div>

        <button type="submit" disabled={pending} className="btn-primary w-full">
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          {pending ? "Submitting request…" : "Submit leave request"}
        </button>
        <p className="text-center text-[10px] text-slate-400">
          Requests start as Pending. HR approval deducts days from the leave balance.
        </p>
      </form>
    </div>
  );
}
