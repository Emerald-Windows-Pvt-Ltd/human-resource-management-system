import {
  ATTENDANCE_WEIGHTS,
  FIELD_ALLOWANCE_PER_DAY,
  MONTHLY_WORKING_DAYS,
} from "@/lib/constants";
import { dateToISO, isoToUTCDate, monthBounds } from "@/lib/dates";

export type PayrollAttendance = {
  date: Date;
  status: string;
};

export type PayrollLeave = {
  startDate: Date;
  endDate: Date;
  days: number;
  status: string;
};

export type PayrollSummary = {
  presentDays: number;
  fieldDays: number;
  halfDays: number;
  absentDays: number;
  leaveDays: number;
  paidDays: number;
  dailyRate: number;
  leaveDeductions: number;
  fieldAllowance: number;
  netPayable: number;
  recordedDays: number;
};

function overlapDaysInMonth(leave: PayrollLeave, month: string): number {
  if (leave.status !== "Approved") return 0;
  const { startISO, endISO } = monthBounds(month);
  const leaveStart = dateToISO(leave.startDate);
  const leaveEnd = dateToISO(leave.endDate);
  const start = leaveStart > startISO ? leaveStart : startISO;
  const end = leaveEnd < endISO ? leaveEnd : endISO;
  if (end < start) return 0;
  const diff =
    (isoToUTCDate(end).getTime() - isoToUTCDate(start).getTime()) / 86_400_000 + 1;
  return Math.max(0, Math.round(diff));
}

/**
 * Payroll is calculated from recorded attendance for the selected month.
 * Absences (full or half day) are deducted at the daily rate; approved leave
 * is treated as paid and field-site days earn a daily allowance.
 */
export function computePayroll(
  baseSalary: number,
  attendance: PayrollAttendance[],
  leaves: PayrollLeave[],
  month: string,
): PayrollSummary {
  const { startISO, endISO } = monthBounds(month);

  const inMonth = attendance.filter((record) => {
    const iso = dateToISO(record.date);
    return iso >= startISO && iso <= endISO;
  });

  let presentDays = 0;
  let fieldDays = 0;
  let halfDays = 0;
  let absentDays = 0;
  let leaveDays = 0;

  for (const record of inMonth) {
    switch (record.status) {
      case "Present":
        presentDays += 1;
        break;
      case "Field Site":
        fieldDays += 1;
        break;
      case "Half Day":
        halfDays += 1;
        break;
      case "Absent":
        absentDays += 1;
        break;
      case "On Leave":
        leaveDays += 1;
        break;
      default:
        break;
    }
  }

  const approvedLeaveDays = leaves.reduce(
    (total, leave) => total + overlapDaysInMonth(leave, month),
    0,
  );

  const presentEquivalents =
    presentDays * (ATTENDANCE_WEIGHTS.Present ?? 1) +
    fieldDays * (ATTENDANCE_WEIGHTS["Field Site"] ?? 1) +
    halfDays * (ATTENDANCE_WEIGHTS["Half Day"] ?? 0.5);

  const paidDays = presentEquivalents + approvedLeaveDays;
  const dailyRate = baseSalary / MONTHLY_WORKING_DAYS;
  const unpaidUnits = absentDays + halfDays * 0.5;
  const leaveDeductions = Math.round(dailyRate * unpaidUnits);
  const fieldAllowance = fieldDays * FIELD_ALLOWANCE_PER_DAY;
  const netPayable = Math.max(0, Math.round(baseSalary - leaveDeductions + fieldAllowance));

  return {
    presentDays,
    fieldDays,
    halfDays,
    absentDays,
    leaveDays,
    paidDays: Math.round(paidDays * 10) / 10,
    dailyRate: Math.round(dailyRate),
    leaveDeductions,
    fieldAllowance,
    netPayable,
    recordedDays: inMonth.length,
  };
}
