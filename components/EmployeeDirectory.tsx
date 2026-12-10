"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ChevronRight,
  Filter,
  Mail,
  Phone,
  Search,
  Users,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import {
  DEPARTMENTS,
  EMPLOYMENT_TYPES,
} from "@/lib/constants";
import { formatDate } from "@/lib/dates";
import { avatarStyle, initials, money } from "@/lib/format";

export type DirectoryEmployee = {
  id: string;
  employeeId: string;
  fullName: string;
  role: string;
  department: string;
  employmentType: string;
  phone: string;
  email: string;
  joinDate: string;
  baseSalary: number;
  leaveBalance: number;
  status: string;
};

export function EmployeeDirectory({ employees }: { employees: DirectoryEmployee[] }) {
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const [employmentType, setEmploymentType] = useState("all");

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return employees.filter((employee) => {
      const matchesQuery =
        !search ||
        employee.fullName.toLowerCase().includes(search) ||
        employee.employeeId.toLowerCase().includes(search) ||
        employee.role.toLowerCase().includes(search);
      const matchesDepartment = department === "all" || employee.department === department;
      const matchesType = employmentType === "all" || employee.employmentType === employmentType;
      return matchesQuery && matchesDepartment && matchesType;
    });
  }, [employees, query, department, employmentType]);

  const hasFilters = query.trim() !== "" || department !== "all" || employmentType !== "all";

  function clearFilters() {
    setQuery("");
    setDepartment("all");
    setEmploymentType("all");
  }

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-slate-100 p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="input pl-10"
              placeholder="Search by name, EMP ID or role…"
              aria-label="Search employees"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            <div className="relative">
              <Filter
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <select
                value={department}
                onChange={(event) => setDepartment(event.target.value)}
                className="select py-2.5 pl-9 text-xs sm:w-48"
                aria-label="Filter by department"
              >
                <option value="all">All departments</option>
                {DEPARTMENTS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <select
              value={employmentType}
              onChange={(event) => setEmploymentType(event.target.value)}
              className="select py-2.5 text-xs sm:w-44"
              aria-label="Filter by employment type"
            >
              <option value="all">All employment types</option>
              {EMPLOYMENT_TYPES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            {hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="col-span-2 inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-700 sm:col-auto"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            ) : null}
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Showing <span className="font-semibold text-slate-700">{filtered.length}</span> of{" "}
          {employees.length} employees
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <Users className="h-10 w-10 text-slate-300" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-slate-700">No employees match those filters</p>
          <p className="mt-1 text-xs text-slate-500">
            Try a different name, employee ID, department or employment type.
          </p>
          <button type="button" onClick={clearFilters} className="btn-secondary mt-4 text-xs">
            Reset filters
          </button>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[900px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  <th className="px-5 py-3">Employee</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Base salary</th>
                  <th className="px-4 py-3">Leave</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-3 py-3" aria-label="View" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((employee) => (
                  <tr key={employee.id} className="group transition hover:bg-emerald-50/30">
                    <td className="px-5 py-3.5">
                      <Link href={`/employees/${employee.id}`} className="flex items-center gap-3">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarStyle(
                            employee.fullName,
                          )}`}
                        >
                          {initials(employee.fullName)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-slate-900 group-hover:text-emerald-700">
                            {employee.fullName}
                          </span>
                          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-slate-500">
                            <span className="font-mono font-medium">{employee.employeeId}</span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{employee.role}</span>
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-xs font-medium text-slate-700">{employee.department}</span>
                      <span className="mt-0.5 block text-[11px] text-slate-400">
                        Joined {formatDate(employee.joinDate)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600">
                        {employee.employmentType}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="flex items-center gap-1.5 text-xs text-slate-600">
                        <Phone className="h-3 w-3 text-slate-400" aria-hidden="true" />
                        {employee.phone}
                      </span>
                      <span className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
                        <Mail className="h-3 w-3" aria-hidden="true" />
                        <span className="max-w-[180px] truncate">{employee.email}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-xs font-bold text-slate-800">
                        {money(employee.baseSalary)}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-slate-400">per month</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-xs font-bold text-slate-800">
                        {employee.leaveBalance} days
                      </span>
                      <span className="mt-0.5 block text-[11px] text-slate-400">remaining</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={employee.status} />
                    </td>
                    <td className="px-3 py-3.5">
                      <Link
                        href={`/employees/${employee.id}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white hover:text-emerald-600 hover:shadow-sm"
                        aria-label={`View ${employee.fullName}`}
                      >
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-slate-100 md:hidden">
            {filtered.map((employee) => (
              <Link
                key={employee.id}
                href={`/employees/${employee.id}`}
                className="block px-4 py-4 transition hover:bg-slate-50"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${avatarStyle(
                      employee.fullName,
                    )}`}
                  >
                    {initials(employee.fullName)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{employee.fullName}</p>
                        <p className="truncate text-xs text-slate-500">{employee.role}</p>
                      </div>
                      <StatusBadge status={employee.status} />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                      <span className="font-mono font-semibold">{employee.employeeId}</span>
                      <span>{employee.department}</span>
                      <span>{money(employee.baseSalary)}</span>
                      <span>{employee.leaveBalance} leave days</span>
                    </div>
                  </div>
                  <ChevronRight className="mt-3 h-4 w-4 shrink-0 text-slate-300" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
