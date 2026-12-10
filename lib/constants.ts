export const COMPANY_NAME = "Emerald Windows";
export const COMPANY_TAGLINE = "Fabrication · Installation · Site Survey";

export const DEPARTMENTS = [
  "Fabrication & Factory",
  "Field Installation",
  "Sales & Site Survey",
  "Admin & Support",
] as const;

export type Department = (typeof DEPARTMENTS)[number];

export const EMPLOYMENT_TYPES = ["Full-Time", "Contract / Installer"] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export const EMPLOYEE_STATUSES = ["Active", "On Leave", "Inactive"] as const;
export type EmployeeStatus = (typeof EMPLOYEE_STATUSES)[number];

export const ATTENDANCE_STATUSES = [
  "Present",
  "Field Site",
  "Half Day",
  "Absent",
  "On Leave",
] as const;
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];

export const LEAVE_TYPES = [
  "Casual Leave",
  "Sick Leave",
  "Earned Leave",
  "Emergency Leave",
] as const;
export type LeaveType = (typeof LEAVE_TYPES)[number];

export const LEAVE_STATUSES = ["Pending", "Approved", "Rejected"] as const;
export type LeaveStatus = (typeof LEAVE_STATUSES)[number];

export const SITE_LOCATIONS = [
  "Main Factory - Unit 1",
  "Main Factory - Unit 2",
  "Anna Nagar Villa Site",
  "Velachery Apartment Site",
  "OMR Tech Park Site",
  "Showroom",
  "Head Office",
  "Client Site - Visit",
] as const;

export const MONTHLY_WORKING_DAYS = 26;
export const FIELD_ALLOWANCE_PER_DAY = 300;

export const DEMO_EMAIL = "hr@emeraldwindows.com";
export const DEMO_PASSWORD = "emerald123";

export const ATTENDANCE_WEIGHTS: Record<string, number> = {
  Present: 1,
  "Field Site": 1,
  "Half Day": 0.5,
  Absent: 0,
  "On Leave": 0,
};

export const DEPARTMENT_SHORT: Record<string, string> = {
  "Fabrication & Factory": "Fabrication",
  "Field Installation": "Installation",
  "Sales & Site Survey": "Sales & Survey",
  "Admin & Support": "Admin",
};
