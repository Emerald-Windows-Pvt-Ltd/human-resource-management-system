"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  UserPlus,
  X,
} from "lucide-react";
import { createEmployeeAction, type EmployeeActionState } from "@/app/actions/employees";
import {
  DEPARTMENTS,
  EMPLOYEE_STATUSES,
  EMPLOYMENT_TYPES,
} from "@/lib/constants";
import { todayISO } from "@/lib/dates";

export function AddEmployeeModal({
  nextEmployeeId,
  canEdit,
}: {
  nextEmployeeId: string;
  canEdit: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [state, formAction, pending] = useActionState<EmployeeActionState, FormData>(
    createEmployeeAction,
    {},
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state.success) return;
    setOpen(false);
    if (state.employeeName) setToast(`${state.employeeName} was added to the directory.`);
    formRef.current?.reset();
    router.refresh();
  }, [state.success, state.employeeName, router]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = original;
    };
  }, [open]);

  if (!canEdit) {
    return (
      <Link href="/login?next=/employees" className="btn-secondary">
        <UserPlus className="h-4 w-4" aria-hidden="true" />
        Sign in to add employees
      </Link>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-primary">
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add employee
      </button>

      {toast ? (
        <div className="fixed bottom-5 left-1/2 z-[70] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-2.5 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm text-emerald-800 shadow-xl animate-slide-up">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <p className="flex-1">{toast}</p>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-emerald-500 hover:text-emerald-700"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {open ? (
        <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto p-4 sm:p-8">
          <button
            type="button"
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-label="Close add employee form"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-employee-title"
            className="relative z-10 my-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl animate-slide-up"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-600">
                  Employee directory
                </p>
                <h2 id="add-employee-title" className="mt-1 text-xl font-bold text-slate-900">
                  Add a new employee
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Create the profile, then manage attendance and leave from the employee page.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="Close"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form ref={formRef} action={formAction} className="px-6 py-5">
              {state.error ? (
                <p
                  role="alert"
                  className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {state.error}
                </p>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="employeeId" className="label">
                    Employee ID
                  </label>
                  <input
                    id="employeeId"
                    name="employeeId"
                    defaultValue={nextEmployeeId}
                    required
                    pattern="^EMP-[0-9]{3,6}$"
                    className="input font-mono uppercase"
                  />
                </div>

                <div>
                  <label htmlFor="fullName" className="label">
                    Full name
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    required
                    maxLength={80}
                    placeholder="e.g. Aravind Kumar"
                    className="input"
                  />
                </div>

                <div>
                  <label htmlFor="role" className="label">
                    Role / designation
                  </label>
                  <input
                    id="role"
                    name="role"
                    required
                    maxLength={80}
                    placeholder="e.g. Senior Site Installer"
                    className="input"
                  />
                </div>

                <div>
                  <label htmlFor="department" className="label">
                    Department
                  </label>
                  <select id="department" name="department" required className="select" defaultValue="">
                    <option value="" disabled>
                      Select department
                    </option>
                    {DEPARTMENTS.map((department) => (
                      <option key={department} value={department}>
                        {department}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="employmentType" className="label">
                    Employment type
                  </label>
                  <select
                    id="employmentType"
                    name="employmentType"
                    required
                    className="select"
                    defaultValue="Full-Time"
                  >
                    {EMPLOYMENT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="status" className="label">
                    Status
                  </label>
                  <select id="status" name="status" className="select" defaultValue="Active">
                    {EMPLOYEE_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="phone" className="label">
                    Phone
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    placeholder="+91 98400 00000"
                    className="input"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="label">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    placeholder="name@emeraldwindows.com"
                    className="input"
                  />
                </div>

                <div>
                  <label htmlFor="joinDate" className="label">
                    Join date
                  </label>
                  <input
                    id="joinDate"
                    name="joinDate"
                    type="date"
                    required
                    defaultValue={todayISO()}
                    className="input"
                  />
                </div>

                <div>
                  <label htmlFor="baseSalary" className="label">
                    Base monthly salary (₹)
                  </label>
                  <input
                    id="baseSalary"
                    name="baseSalary"
                    type="number"
                    min={0}
                    max={10000000}
                    step={1}
                    required
                    placeholder="35000"
                    className="input"
                  />
                </div>

                <div>
                  <label htmlFor="leaveBalance" className="label">
                    Leave balance (days)
                  </label>
                  <input
                    id="leaveBalance"
                    name="leaveBalance"
                    type="number"
                    min={0}
                    max={365}
                    step={1}
                    defaultValue={18}
                    required
                    className="input"
                  />
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                    Starting profile
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    New employees start with an empty attendance history. Use the attendance
                    register to mark today&apos;s status.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-2 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn-secondary"
                  disabled={pending}
                >
                  Cancel
                </button>
                <button type="submit" disabled={pending} className="btn-primary">
                  {pending ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  )}
                  {pending ? "Saving employee…" : "Add employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
