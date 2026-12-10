"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireHR } from "@/lib/auth";
import { ATTENDANCE_STATUSES } from "@/lib/constants";
import { currentTimeHM, isISODate, isoToUTCDate, todayISO } from "@/lib/dates";
import { prisma } from "@/lib/prisma";

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function optionalTime(value: FormDataEntryValue | null): string | null {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  return TIME_RE.test(raw) ? raw : null;
}

function goBack(date: string, key: "saved" | "error", message: string): never {
  redirect(`/attendance?date=${encodeURIComponent(date)}&${key}=${encodeURIComponent(message)}`);
}

export async function saveAttendanceAction(formData: FormData): Promise<void> {
  const rawDate = String(formData.get("date") ?? "");
  const date = isISODate(rawDate) ? rawDate : todayISO();
  await requireHR(`/attendance?date=${date}`);

  const employeeId = String(formData.get("employeeId") ?? "");
  const status = String(formData.get("status") ?? "");
  const checkIn = optionalTime(formData.get("checkIn"));
  const checkOut = optionalTime(formData.get("checkOut"));
  const site = String(formData.get("site") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();

  if (!employeeId) goBack(date, "error", "Missing employee.");

  if (!ATTENDANCE_STATUSES.includes(status as (typeof ATTENDANCE_STATUSES)[number])) {
    goBack(date, "error", "Select a valid attendance status.");
  }

  if (status === "Field Site" && !site) {
    goBack(date, "error", "Add the assigned client site for field attendance.");
  }

  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
    select: { fullName: true },
  });
  if (!employee) goBack(date, "error", "Employee not found.");

  const dateValue = isoToUTCDate(date);

  try {
    await prisma.attendance.upsert({
      where: { employeeId_date: { employeeId, date: dateValue } },
      create: {
        employeeId,
        date: dateValue,
        status,
        checkIn,
        checkOut,
        site: site || null,
        note: note || null,
      },
      update: {
        status,
        checkIn,
        checkOut,
        site: site || null,
        note: note || null,
      },
    });
  } catch (error) {
    console.error("Failed to save attendance:", error);
    goBack(date, "error", "Could not save attendance. Please try again.");
  }

  revalidatePath("/", "layout");
  revalidatePath("/attendance");
  revalidatePath("/");
  if (date === todayISO()) revalidatePath("/employees");

  redirect(
    `/attendance?date=${encodeURIComponent(date)}&saved=${encodeURIComponent(
      `${employee.fullName}'s attendance saved`,
    )}`,
  );
}

export type FieldCheckInState = {
  error?: string;
  success?: string;
  at?: string;
  mode?: "check-in" | "check-out";
  employeeName?: string;
  site?: string;
};

export async function fieldCheckInAction(
  _previousState: FieldCheckInState,
  formData: FormData,
): Promise<FieldCheckInState> {
  const employeeCode = String(formData.get("employeeCode") ?? "").trim();
  const siteInput = String(formData.get("site") ?? "").trim();
  const intent = String(formData.get("intent") ?? "check-in") === "check-out" ? "check-out" : "check-in";

  if (!employeeCode) {
    return { error: "Select your Employee ID to continue." };
  }

  const employee = await prisma.employee.findUnique({
    where: { employeeId: employeeCode },
    select: { id: true, fullName: true, status: true, employeeId: true },
  });

  if (!employee) {
    return { error: "No employee found with that ID. Check with HR." };
  }

  if (employee.status === "Inactive") {
    return { error: "This employee record is inactive. Please contact HR." };
  }

  const today = todayISO();
  const date = isoToUTCDate(today);
  const existing = await prisma.attendance.findUnique({
    where: { employeeId_date: { employeeId: employee.id, date } },
  });

  if (employee.status === "On Leave" || existing?.status === "On Leave") {
    return {
      error: `${employee.fullName} is marked on leave today. Contact HR before checking in.`,
    };
  }

  const now = currentTimeHM();

  if (intent === "check-out") {
    if (!existing || !existing.checkIn) {
      return { error: "No check-in found for today. Check in first at your site." };
    }

    if (existing.checkOut) {
      return {
        error: `${employee.fullName} already checked out at ${existing.checkOut} today.`,
      };
    }

    await prisma.attendance.update({
      where: { id: existing.id },
      data: {
        checkOut: now,
        status: "Field Site",
        site: siteInput || existing.site,
      },
    });

    revalidatePath("/", "layout");
    revalidatePath("/attendance");
    revalidatePath("/");
    revalidatePath("/employees");

    return {
      success: `Checked out at ${now}. Have a safe trip back!`,
      at: now,
      mode: "check-out",
      employeeName: employee.fullName,
      site: siteInput || existing.site || undefined,
    };
  }

  if (!siteInput) {
    return { error: "Enter the client site or location you are reporting to." };
  }

  if (existing?.checkIn && existing.checkOut) {
    return {
      error: `${employee.fullName} already completed a site check-in today (${existing.checkIn}–${existing.checkOut}).`,
    };
  }

  if (existing?.checkIn) {
    await prisma.attendance.update({
      where: { id: existing.id },
      data: { status: "Field Site", site: siteInput },
    });

    revalidatePath("/", "layout");
    revalidatePath("/attendance");
    revalidatePath("/");
    revalidatePath("/employees");

    return {
      success: `Already checked in at ${existing.checkIn}. Site updated to ${siteInput}.`,
      at: existing.checkIn,
      mode: "check-in",
      employeeName: employee.fullName,
      site: siteInput,
    };
  }

  await prisma.attendance.upsert({
    where: { employeeId_date: { employeeId: employee.id, date } },
    create: {
      employeeId: employee.id,
      date,
      status: "Field Site",
      checkIn: now,
      checkOut: null,
      site: siteInput,
      note: "Self check-in from field crew portal",
    },
    update: {
      status: "Field Site",
      checkIn: now,
      checkOut: null,
      site: siteInput,
      note: "Self check-in from field crew portal",
    },
  });

  revalidatePath("/", "layout");
  revalidatePath("/attendance");
  revalidatePath("/");
  revalidatePath("/employees");

  return {
    success: `Checked in at ${now}. You are marked Field Site.`,
    at: now,
    mode: "check-in",
    employeeName: employee.fullName,
    site: siteInput,
  };
}
