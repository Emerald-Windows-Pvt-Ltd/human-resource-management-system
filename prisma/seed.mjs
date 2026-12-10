import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const TZ = "Asia/Kolkata";

function todayISO() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function isoToDate(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function dateToISO(date) {
  return date.toISOString().slice(0, 10);
}

function addDays(iso, days) {
  const date = isoToDate(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return dateToISO(date);
}

function isSunday(iso) {
  return isoToDate(iso).getUTCDay() === 0;
}

function monthStart(iso) {
  return `${iso.slice(0, 7)}-01`;
}

function addMonths(month, delta) {
  const [year, monthNum] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year, monthNum - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

const TODAY = todayISO();
const CURRENT_MONTH = TODAY.slice(0, 7);

const employees = [
  {
    employeeId: "EMP-5001",
    fullName: "Arun Prakash",
    role: "Lead uPVC Fabricator",
    department: "Fabrication & Factory",
    employmentType: "Full-Time",
    phone: "+91 98400 11221",
    email: "arun.prakash@emeraldwindows.com",
    joinDate: "2019-03-12",
    baseSalary: 48000,
    leaveBalance: 16,
    status: "Active",
    shiftStart: "08:40",
    shiftEnd: "18:10",
  },
  {
    employeeId: "EMP-5002",
    fullName: "Karthik Rajan",
    role: "Fabrication Technician",
    department: "Fabrication & Factory",
    employmentType: "Full-Time",
    phone: "+91 98410 33442",
    email: "karthik.rajan@emeraldwindows.com",
    joinDate: "2020-07-01",
    baseSalary: 32000,
    leaveBalance: 12,
    status: "Active",
    shiftStart: "08:55",
    shiftEnd: "18:05",
  },
  {
    employeeId: "EMP-5003",
    fullName: "Meena Selvam",
    role: "Quality & Dispatch Supervisor",
    department: "Fabrication & Factory",
    employmentType: "Full-Time",
    phone: "+91 98842 55117",
    email: "meena.selvam@emeraldwindows.com",
    joinDate: "2021-01-18",
    baseSalary: 36000,
    leaveBalance: 15,
    status: "On Leave",
    shiftStart: "08:45",
    shiftEnd: "18:00",
  },
  {
    employeeId: "EMP-5004",
    fullName: "Suresh Kumar",
    role: "Senior Site Installer",
    department: "Field Installation",
    employmentType: "Full-Time",
    phone: "+91 94441 88203",
    email: "suresh.kumar@emeraldwindows.com",
    joinDate: "2018-09-05",
    baseSalary: 41000,
    leaveBalance: 10,
    status: "Active",
    shiftStart: "08:15",
    shiftEnd: "18:30",
  },
  {
    employeeId: "EMP-5005",
    fullName: "Dinesh Babu",
    role: "Site Installer",
    department: "Field Installation",
    employmentType: "Contract / Installer",
    phone: "+91 90031 77452",
    email: "dinesh.babu@emeraldwindows.com",
    joinDate: "2022-04-11",
    baseSalary: 30000,
    leaveBalance: 12,
    status: "Active",
    shiftStart: "08:20",
    shiftEnd: "18:15",
  },
  {
    employeeId: "EMP-5006",
    fullName: "Vijay Anand",
    role: "Installation Helper",
    department: "Field Installation",
    employmentType: "Contract / Installer",
    phone: "+91 89392 66418",
    email: "vijay.anand@emeraldwindows.com",
    joinDate: "2023-06-20",
    baseSalary: 22000,
    leaveBalance: 14,
    status: "Active",
    shiftStart: "08:30",
    shiftEnd: "18:00",
  },
  {
    employeeId: "EMP-5007",
    fullName: "Priya Lakshmi",
    role: "Measurement Surveyor",
    department: "Sales & Site Survey",
    employmentType: "Full-Time",
    phone: "+91 99400 21336",
    email: "priya.lakshmi@emeraldwindows.com",
    joinDate: "2021-11-08",
    baseSalary: 35000,
    leaveBalance: 17,
    status: "Active",
    shiftStart: "09:10",
    shiftEnd: "17:45",
  },
  {
    employeeId: "EMP-5008",
    fullName: "Rahul Menon",
    role: "Sales Executive",
    department: "Sales & Site Survey",
    employmentType: "Full-Time",
    phone: "+91 98404 90127",
    email: "rahul.menon@emeraldwindows.com",
    joinDate: "2020-02-17",
    baseSalary: 42000,
    leaveBalance: 13,
    status: "Active",
    shiftStart: "09:05",
    shiftEnd: "18:20",
  },
  {
    employeeId: "EMP-5009",
    fullName: "Sneha Iyer",
    role: "HR & Admin Executive",
    department: "Admin & Support",
    employmentType: "Full-Time",
    phone: "+91 98416 44090",
    email: "sneha.iyer@emeraldwindows.com",
    joinDate: "2019-08-26",
    baseSalary: 38000,
    leaveBalance: 18,
    status: "Active",
    shiftStart: "08:50",
    shiftEnd: "18:00",
  },
  {
    employeeId: "EMP-5010",
    fullName: "Balaji Krishnan",
    role: "Accounts Assistant",
    department: "Admin & Support",
    employmentType: "Full-Time",
    phone: "+91 96001 55874",
    email: "balaji.krishnan@emeraldwindows.com",
    joinDate: "2022-10-03",
    baseSalary: 29000,
    leaveBalance: 11,
    status: "Active",
    shiftStart: "08:58",
    shiftEnd: "18:05",
  },
];

const leaveSeeds = [
  {
    employeeId: "EMP-5003",
    leaveType: "Sick Leave",
    startDate: addDays(TODAY, -1),
    endDate: addDays(TODAY, 1),
    days: 3,
    reason: "Viral fever — doctor advised two days of rest.",
    status: "Approved",
  },
  {
    employeeId: "EMP-5001",
    leaveType: "Casual Leave",
    startDate: addDays(TODAY, 5),
    endDate: addDays(TODAY, 7),
    days: 3,
    reason: "Family function at my hometown in Madurai.",
    status: "Pending",
  },
  {
    employeeId: "EMP-5005",
    leaveType: "Emergency Leave",
    startDate: addDays(TODAY, -3),
    endDate: addDays(TODAY, -2),
    days: 2,
    reason: "Household plumbing emergency at home.",
    status: "Approved",
  },
  {
    employeeId: "EMP-5007",
    leaveType: "Earned Leave",
    startDate: addDays(TODAY, 10),
    endDate: addDays(TODAY, 12),
    days: 3,
    reason: "Pre-planned short holiday with family.",
    status: "Pending",
  },
  {
    employeeId: "EMP-5002",
    leaveType: "Casual Leave",
    startDate: addDays(TODAY, -8),
    endDate: addDays(TODAY, -8),
    days: 1,
    reason: "Personal errand — requested at short notice.",
    status: "Rejected",
  },
  {
    employeeId: "EMP-5008",
    leaveType: "Sick Leave",
    startDate: addDays(TODAY, -15),
    endDate: addDays(TODAY, -14),
    days: 2,
    reason: "Food poisoning, advised bed rest.",
    status: "Approved",
  },
];

const todayOverrides = {
  "EMP-5001": {
    status: "Present",
    checkIn: "08:42",
    checkOut: "18:10",
    site: "Main Factory - Unit 1",
    note: null,
  },
  "EMP-5002": {
    status: "Present",
    checkIn: "08:55",
    checkOut: "18:05",
    site: "Main Factory - Unit 2",
    note: null,
  },
  "EMP-5003": {
    status: "On Leave",
    checkIn: null,
    checkOut: null,
    site: null,
    note: "Approved sick leave",
  },
  "EMP-5004": {
    status: "Field Site",
    checkIn: "08:15",
    checkOut: null,
    site: "Anna Nagar Villa Site",
    note: "Second-floor sliding window fitment",
  },
  "EMP-5005": {
    status: "Field Site",
    checkIn: "08:20",
    checkOut: "18:15",
    site: "Velachery Apartment Site",
    note: "Balcony glazing completed",
  },
  "EMP-5007": {
    status: "Field Site",
    checkIn: "09:10",
    checkOut: "17:45",
    site: "Client Site - Visit",
    note: "Site measurement at Kilpauk residence",
  },
  "EMP-5008": {
    status: "Present",
    checkIn: "09:05",
    checkOut: "18:20",
    site: "Showroom",
    note: null,
  },
  "EMP-5009": {
    status: "Present",
    checkIn: "08:50",
    checkOut: "18:00",
    site: "Head Office",
    note: null,
  },
  "EMP-5010": {
    status: "Present",
    checkIn: "08:58",
    checkOut: "18:05",
    site: "Head Office",
    note: null,
  },
};

const fieldSites = [
  "Anna Nagar Villa Site",
  "Velachery Apartment Site",
  "OMR Tech Park Site",
  "Client Site - Visit",
];
const factorySites = ["Main Factory - Unit 1", "Main Factory - Unit 2"];
const officeSites = ["Head Office", "Showroom"];

function siteFor(employee, index) {
  if (employee.department === "Field Installation") return fieldSites[index % fieldSites.length];
  if (employee.department === "Sales & Site Survey") {
    return index % 3 === 0 ? "Showroom" : fieldSites[index % fieldSites.length];
  }
  if (employee.department === "Fabrication & Factory") {
    return factorySites[index % factorySites.length];
  }
  return officeSites[index % officeSites.length];
}

function pickStatus(employee, index) {
  const roll = (index * 37 + Number(employee.employeeId.slice(-2)) * 11) % 100;
  if (employee.department === "Field Installation") {
    if (roll < 55) return "Field Site";
    if (roll < 91) return "Present";
    if (roll < 96) return "Half Day";
    return "Absent";
  }
  if (employee.department === "Sales & Site Survey") {
    if (roll < 50) return "Field Site";
    if (roll < 93) return "Present";
    if (roll < 97) return "Half Day";
    return "Absent";
  }
  if (employee.department === "Fabrication & Factory") {
    if (roll < 86) return "Present";
    if (roll < 93) return "Half Day";
    if (roll < 98) return "Absent";
    return "Field Site";
  }
  if (roll < 92) return "Present";
  if (roll < 96) return "Half Day";
  return "Absent";
}

function timeFor(status, employee, index) {
  if (status === "Absent" || status === "On Leave") return { checkIn: null, checkOut: null };
  const jitter = (index % 5) * 3;
  const [startHour, startMinute] = employee.shiftStart.split(":").map(Number);
  const start = new Date(Date.UTC(2024, 0, 1, startHour, startMinute + jitter));
  const checkIn = `${String(start.getUTCHours()).padStart(2, "0")}:${String(
    start.getUTCMinutes(),
  ).padStart(2, "0")}`;
  if (status === "Half Day") return { checkIn, checkOut: "14:00" };
  return { checkIn, checkOut: employee.shiftEnd };
}

async function main() {
  console.log("🌿 Seeding Emerald Windows HRM demo data…");

  await prisma.leaveRequest.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.employee.deleteMany();

  const created = [];
  for (const employee of employees) {
    const { shiftStart: _shiftStart, shiftEnd: _shiftEnd, ...data } = employee;
    const record = await prisma.employee.create({
      data: {
        ...data,
        joinDate: isoToDate(data.joinDate),
      },
    });
    created.push({ ...employee, id: record.id });
  }

  console.log(`   • Created ${created.length} employees`);

  const byId = new Map(created.map((employee) => [employee.employeeId, employee]));

  const leaveRecords = leaveSeeds.map((leave, index) => {
    const employee = byId.get(leave.employeeId);
    return {
      id: randomUUID(),
      employeeId: employee.id,
      leaveType: leave.leaveType,
      startDate: isoToDate(leave.startDate),
      endDate: isoToDate(leave.endDate),
      days: leave.days,
      reason: leave.reason,
      status: leave.status,
      createdAt: new Date(Date.now() - (index + 1) * 86_400_000),
      decidedAt:
        leave.status === "Pending"
          ? null
          : new Date(Date.now() - (index + 1) * 86_400_000 + 10_800_000),
    };
  });

  await prisma.leaveRequest.createMany({ data: leaveRecords });
  console.log(`   • Created ${leaveRecords.length} leave requests`);

  const startDate = `${addMonths(CURRENT_MONTH, -2)}-01`;
  const attendanceData = [];
  const approvedLeaves = leaveSeeds.filter((leave) => leave.status === "Approved");

  let cursor = startDate;
  let dayIndex = 0;
  while (cursor <= TODAY) {
    if (!isSunday(cursor)) {
      for (const employee of created) {
        // Leave one field-crew member unmarked today so the self check-in demo has a real gap.
        if (cursor === TODAY && employee.employeeId === "EMP-5006") continue;

        const override = cursor === TODAY ? todayOverrides[employee.employeeId] : undefined;
        const onLeave = approvedLeaves.some(
          (leave) =>
            leave.employeeId === employee.employeeId &&
            cursor >= leave.startDate &&
            cursor <= leave.endDate,
        );

        if (override) {
          attendanceData.push({
            id: randomUUID(),
            employeeId: employee.id,
            date: isoToDate(cursor),
            status: override.status,
            checkIn: override.checkIn,
            checkOut: override.checkOut,
            site: override.site,
            note: override.note,
            createdAt: new Date(),
            updatedAt: new Date(),
          });
          continue;
        }

        if (onLeave) {
          attendanceData.push({
            id: randomUUID(),
            employeeId: employee.id,
            date: isoToDate(cursor),
            status: "On Leave",
            checkIn: null,
            checkOut: null,
            site: null,
            note: "Approved leave",
            createdAt: new Date(),
            updatedAt: new Date(),
          });
          continue;
        }

        const status = pickStatus(employee, dayIndex);
        const times = timeFor(status, employee, dayIndex);
        attendanceData.push({
          id: randomUUID(),
          employeeId: employee.id,
          date: isoToDate(cursor),
          status,
          checkIn: times.checkIn,
          checkOut: times.checkOut,
          site: status === "Absent" ? null : siteFor(employee, dayIndex),
          note: status === "Half Day" ? "Half day — left after shift A" : null,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
      dayIndex += 1;
    }
    cursor = addDays(cursor, 1);
  }

  await prisma.attendance.createMany({ data: attendanceData });
  console.log(`   • Created ${attendanceData.length} attendance records`);

  console.log("\n✅ Seed complete.");
  console.log("   HR login : hr@emeraldwindows.com / emerald123");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
