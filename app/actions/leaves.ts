"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireHR } from "@/lib/auth";
import { LEAVE_TYPES } from "@/lib/constants";
import {
  daysInclusive,
  isISODate,
  isoToUTCDate,
  todayISO,
} from "@/lib/dates";
import { prisma } from "@/lib/prisma";

export type LeaveActionState = {
  error?: string;
  success?: string;
};

function safeReturnPath(value: FormDataEntryValue | null): string {
  const raw = typeof value === "string" && value.startsWith("/") && !value.startsWith("//")
    ? value
    : "/leaves";
  return raw;
}

function withNotice(path: string, message: string): string {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}notice=${encodeURIComponent(message)}`;
}

export async function applyLeaveAction(
  _previousState: LeaveActionState,
  formData: FormData,
): Promise<LeaveActionState> {
  const employeeId = String(formData.get("employeeId") ?? "");
  const leaveType = String(formData.get("leaveType") ?? "");
  const startDate = String(formData.get("startDate") ?? "");
  const endDate = String(formData.get("endDate") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();

  if (!employeeId) return { error: "Select the employee applying for leave." };

  if (!LEAVE_TYPES.includes(leaveType as (typeof LEAVE_TYPES)[number])) {
    return { error: "Select a valid leave type." };
  }

  if (!isISODate(startDate) || !isISODate(endDate)) {
    return { error: "Choose valid start and end dates." };
  }

  if (endDate < startDate) {
    return { error: "The end date cannot be before the start date." };
  }

  if (reason.length < 5) {
    return { error: "Add a short reason for the leave request." };
  }

  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
    select: { fullName: true, leaveBalance: true },
  });

  if (!employee) return { error: "Employee not found." };

  const days = daysInclusive(startDate, endDate);

  try {
    await prisma.leaveRequest.create({
      data: {
        employeeId,
        leaveType,
        startDate: isoToUTCDate(startDate),
        endDate: isoToUTCDate(endDate),
        days,
        reason,
        status: "Pending",
      },
    });
  } catch (error) {
    console.error("Failed to create leave request:", error);
    return { error: "Could not submit the leave request. Please try again." };
  }

  revalidatePath("/", "layout");
  revalidatePath("/leaves");
  revalidatePath("/");
  revalidatePath("/employees");

  return {
    success: `${days}-day ${leaveType.toLowerCase()} request submitted for ${employee.fullName}. HR will review it shortly.`,
  };
}

export async function decideLeaveAction(formData: FormData): Promise<void> {
  const returnTo = safeReturnPath(formData.get("returnTo"));
  await requireHR(returnTo);

  const leaveId = String(formData.get("leaveId") ?? "");
  const intent = String(formData.get("intent") ?? "");

  if (!leaveId || !["approve", "reject"].includes(intent)) {
    redirect(withNotice(returnTo, "Invalid leave action."));
  }

  const leave = await prisma.leaveRequest.findUnique({
    where: { id: leaveId },
    include: { employee: true },
  });

  if (!leave) redirect(withNotice(returnTo, "Leave request not found."));

  if (leave.status !== "Pending") {
    redirect(withNotice(returnTo, `This request was already ${leave.status.toLowerCase()}.`));
  }

  const employeeName = leave.employee.fullName;

  if (intent === "approve") {
    const remaining = Math.max(0, leave.employee.leaveBalance - leave.days);
    const today = todayISO();
    const todayDate = isoToUTCDate(today);
    const coversToday =
      today >= leave.startDate.toISOString().slice(0, 10) &&
      today <= leave.endDate.toISOString().slice(0, 10);

    await prisma.$transaction(async (tx) => {
      await tx.leaveRequest.update({
        where: { id: leaveId },
        data: { status: "Approved", decidedAt: new Date() },
      });

      await tx.employee.update({
        where: { id: leave.employeeId },
        data: {
          leaveBalance: remaining,
          ...(coversToday ? { status: "On Leave" } : {}),
        },
      });

      if (coversToday) {
        await tx.attendance.upsert({
          where: {
            employeeId_date: { employeeId: leave.employeeId, date: todayDate },
          },
          create: {
            employeeId: leave.employeeId,
            date: todayDate,
            status: "On Leave",
            note: `Approved ${leave.leaveType.toLowerCase()}`,
          },
          update: {
            status: "On Leave",
            checkIn: null,
            checkOut: null,
            site: null,
            note: `Approved ${leave.leaveType.toLowerCase()}`,
          },
        });
      }
    });

    revalidatePath("/", "layout");
    revalidatePath("/leaves");
    revalidatePath("/attendance");
    revalidatePath("/");
    revalidatePath("/employees");

    redirect(
      withNotice(
        returnTo,
        `Approved ${leave.days}-day ${leave.leaveType.toLowerCase()} for ${employeeName}. ${remaining} leave days remain.`,
      ),
    );
  }

  await prisma.leaveRequest.update({
    where: { id: leaveId },
    data: { status: "Rejected", decidedAt: new Date() },
  });

  revalidatePath("/", "layout");
  revalidatePath("/leaves");
  revalidatePath("/");
  revalidatePath("/employees");

  redirect(
    withNotice(returnTo, `Rejected the ${leave.leaveType.toLowerCase()} request from ${employeeName}.`),
  );
}
