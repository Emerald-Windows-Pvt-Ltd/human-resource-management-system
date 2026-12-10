"use server";

import { revalidatePath } from "next/cache";
import {
  DEPARTMENTS,
  EMPLOYEE_STATUSES,
  EMPLOYMENT_TYPES,
} from "@/lib/constants";
import { requireHR } from "@/lib/auth";
import { isISODate, isoToUTCDate } from "@/lib/dates";
import { getNextEmployeeId } from "@/lib/employees";
import { prisma } from "@/lib/prisma";

export type EmployeeActionState = {
  error?: string;
  success?: boolean;
  employeeName?: string;
};

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

export async function createEmployeeAction(
  _previousState: EmployeeActionState,
  formData: FormData,
): Promise<EmployeeActionState> {
  await requireHR("/employees");

  const fullName = text(formData, "fullName");
  const role = text(formData, "role");
  const department = text(formData, "department");
  const employmentType = text(formData, "employmentType");
  const phone = text(formData, "phone");
  const email = text(formData, "email").toLowerCase();
  const joinDate = text(formData, "joinDate");
  const status = text(formData, "status") || "Active";
  const baseSalary = Number(text(formData, "baseSalary"));
  const leaveBalance = Number(text(formData, "leaveBalance"));
  let employeeId = text(formData, "employeeId").toUpperCase();

  if (!employeeId) employeeId = await getNextEmployeeId();

  if (!fullName || !role || !phone || !email) {
    return { error: "Full name, role, phone and email are required." };
  }

  if (!/^EMP-\d{3,6}$/.test(employeeId)) {
    return { error: "Employee ID must look like EMP-5001." };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Enter a valid email address." };
  }

  if (!DEPARTMENTS.includes(department as (typeof DEPARTMENTS)[number])) {
    return { error: "Select a valid department." };
  }

  if (!EMPLOYMENT_TYPES.includes(employmentType as (typeof EMPLOYMENT_TYPES)[number])) {
    return { error: "Select a valid employment type." };
  }

  if (!EMPLOYEE_STATUSES.includes(status as (typeof EMPLOYEE_STATUSES)[number])) {
    return { error: "Select a valid employee status." };
  }

  if (!isISODate(joinDate)) {
    return { error: "Enter a valid join date." };
  }

  if (!Number.isFinite(baseSalary) || baseSalary <= 0) {
    return { error: "Base monthly salary must be greater than zero." };
  }

  if (!Number.isFinite(leaveBalance) || leaveBalance < 0) {
    return { error: "Leave balance cannot be negative." };
  }

  try {
    await prisma.employee.create({
      data: {
        employeeId,
        fullName,
        role,
        department,
        employmentType,
        phone,
        email,
        joinDate: isoToUTCDate(joinDate),
        baseSalary: Math.round(baseSalary),
        leaveBalance: Math.round(leaveBalance),
        status,
      },
    });
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") {
      return { error: "That employee ID or email address already exists." };
    }
    console.error("Failed to create employee:", error);
    return { error: "Could not save the employee. Please try again." };
  }

  revalidatePath("/", "layout");
  revalidatePath("/employees");
  revalidatePath("/");

  return { success: true, employeeName: fullName };
}
