import { HardHat, IndianRupee, Users, Wrench } from "lucide-react";
import { AddEmployeeModal } from "@/components/AddEmployeeModal";
import { EmployeeDirectory, type DirectoryEmployee } from "@/components/EmployeeDirectory";
import { Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { isHRAuthenticated } from "@/lib/auth";
import { dateToISO } from "@/lib/dates";
import { getNextEmployeeId } from "@/lib/employees";
import { money } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Employees",
};

export default async function EmployeesPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;

  const [employees, nextEmployeeId, isAuthenticated] = await Promise.all([
    prisma.employee.findMany({ orderBy: { employeeId: "asc" } }),
    getNextEmployeeId(),
    isHRAuthenticated(),
  ]);

  const directory: DirectoryEmployee[] = employees.map((employee) => ({
    id: employee.id,
    employeeId: employee.employeeId,
    fullName: employee.fullName,
    role: employee.role,
    department: employee.department,
    employmentType: employee.employmentType,
    phone: employee.phone,
    email: employee.email,
    joinDate: dateToISO(employee.joinDate),
    baseSalary: employee.baseSalary,
    leaveBalance: employee.leaveBalance,
    status: employee.status,
  }));

  const fieldInstallers = employees.filter(
    (employee) => employee.department === "Field Installation",
  ).length;
  const contractCrew = employees.filter(
    (employee) => employee.employmentType === "Contract / Installer",
  ).length;
  const monthlyBase = employees.reduce((total, employee) => total + employee.baseSalary, 0);

  return (
    <div>
      <PageHeader
        eyebrow="People"
        title="Employee directory"
        description="Search the Emerald Windows team by name, employee ID, department or employment type. Open a profile for attendance, leave and payroll history."
        actions={<AddEmployeeModal nextEmployeeId={nextEmployeeId} canEdit={isAuthenticated} />}
      />

      {notice ? <Notice tone="success">{notice}</Notice> : null}

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <Users className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-lg font-bold leading-none text-slate-900">{employees.length}</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Total people
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
            <HardHat className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-lg font-bold leading-none text-slate-900">{fieldInstallers}</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Field installation
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <Wrench className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-lg font-bold leading-none text-slate-900">{contractCrew}</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Contract / installers
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
            <IndianRupee className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-lg font-bold leading-none text-slate-900">{money(monthlyBase)}</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Monthly base payroll
            </p>
          </div>
        </div>
      </div>

      <EmployeeDirectory employees={directory} />
    </div>
  );
}
