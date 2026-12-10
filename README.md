# Emerald Windows · HRM & Field-Crew Attendance

A complete, standalone Human Resource Management module for **Emerald Windows**, a window
fabrication and installation company. It covers the employee directory, daily attendance and
field-crew site check-in, leave approvals and a printable monthly payroll summary.

Everything runs locally with **Next.js + TypeScript + Tailwind CSS + SQLite (Prisma)**. There are no
cloud services, API keys or external accounts to configure.

---

## Quick start (Windows)

> On this machine PowerShell blocks `npm.ps1`, so use `npm.cmd` / `npx.cmd`.

```powershell
npm.cmd install
npm.cmd run setup      # creates .env, SQLite DB, Prisma client and demo seed data
npm.cmd run dev
```

Open **http://localhost:3000**.

### Demo HR login

| Field    | Value                     |
| -------- | ------------------------- |
| Email    | `hr@emeraldwindows.com`   |
| Password | `emerald123`              |

The login card also shows these credentials and pre-fills them for the demo.

Field Crew Self Check-In works **without** signing in — open **Attendance → Field crew self
check-in**, or go directly to `/attendance?tab=field`.

---

## What is included

### 1. HR Dashboard (`/`)
- Summary metrics: Total Employees, Present Today, On Leave, Pending Leave Requests.
- Department headcounts for Fabrication & Factory, Field Installation, Sales & Site Survey and
  Admin & Support.
- Today's attendance / field-site check-in feed.
- Pending leave requests with one-click **Approve** / **Reject** (HR sign-in required).

### 2. Employee Directory & Profiles (`/employees`, `/employees/[id]`)
- Search by name, Employee ID (`EMP-5001`) or role; filter by department and employment type.
- Full profile fields: Employee ID, name, designation, department, phone, email, join date, base
  monthly salary, remaining leave balance and status.
- Add-employee modal (HR sign-in required).
- Profile page with contact details, attendance history, leave history and a current-month payroll
  summary.

### 3. Attendance & Field Check-In (`/attendance`)
- Date selector with previous/next navigation (defaults to today).
- Every active employee listed with `Present`, `Field Site`, `Half Day`, `Absent`, `On Leave`,
  check-in/check-out times and assigned site/location.
- Protected daily register for HR.
- Public **Field Crew Self Check-In** tab: select Employee ID, enter the client site, and check in
  or check out with an IST timestamp. Today's field crew log updates live.

### 4. Leave Management (`/leaves`)
- Apply for leave with auto-calculated inclusive day count.
- Leave types: Casual, Sick, Earned and Emergency.
- Status filters for All / Pending / Approved / Rejected.
- HR Approve / Reject actions. Approval deducts days from the employee's remaining balance and, if
  the leave covers today, marks today as On Leave.

### 5. Payroll Summary (`/payroll`)
- Monthly selector with totals for base payroll, leave deductions, field allowances and net pay.
- Per-employee rows: Base Salary, Present / Paid Days, Leave Deductions, Field Allowance / Bonus and
  Net Payable Salary.
- Individual print-ready payslip modal (`@media print` hides the rest of the app).

---

## Tech stack

| Layer      | Choice                          |
| ---------- | ------------------------------- |
| Framework  | Next.js 15 (App Router)         |
| Language   | TypeScript (strict)             |
| Styling    | Tailwind CSS 3                  |
| Database   | SQLite                          |
| ORM        | Prisma 6.19.x (pinned)          |
| Icons      | lucide-react                    |
| Auth       | Signed, HTTP-only demo cookie   |

Prisma is pinned to the 6.x line so the bundled SQLite setup works locally with zero extra
configuration.

---

## Scripts

| Command              | What it does                                                    |
| -------------------- | --------------------------------------------------------------- |
| `npm.cmd run dev`    | Start the development server at http://localhost:3000          |
| `npm.cmd run setup`  | Create `.env` if needed, generate client, push schema, seed data |
| `npm.cmd run build`  | Generate Prisma client and create a production build            |
| `npm.cmd run start`  | Serve the production build                                      |
| `npm.cmd run typecheck` | Run TypeScript with no emit                                  |
| `npm.cmd run prisma:seed` | Re-run only the seed script                               |

`npm.cmd run setup` is safe to re-run: it pushes the schema and reseeds (clearing old demo rows) so
you always get a clean, known dataset.

### Resetting the database completely

Stop the dev server, delete `prisma/dev.db`, then run:

```powershell
npm.cmd run setup
```

---

## Demo data

The seed script (`prisma/seed.mjs`) creates:

- **10 employees** (`EMP-5001` … `EMP-5010`) across all four departments, with realistic roles
  (Lead uPVC Fabricator, Senior Site Installer, Measurement Surveyor, Sales Executive, HR & Admin
  Executive, etc.).
- One employee currently marked **On Leave**, plus a healthy mix of full-time and contract/installer
  crew.
- **6 leave requests**: Pending, Approved and Rejected examples.
- **~610 attendance records** across the last three months (Sundays skipped), including today's
  site locations and field check-ins.
- Today's records include factory, showroom, head office and field sites such as Anna Nagar Villa
  Site, Velachery Apartment Site and OMR Tech Park Site.

---

## Authentication model

This is a deliberately lightweight demo login:

- Credentials are fixed in `lib/constants.ts` (`hr@emeraldwindows.com` / `emerald123`).
- On success, a signed HTTP-only cookie (`emerald_hr_session`) is set for 8 hours.
- HR-only mutations (add employee, save attendance, approve/reject leave) call `requireHR()` on the
  server; the UI hides those controls when signed out.
- Visitors can browse dashboards and directories, submit leave requests, and use field-crew
  self check-in without logging in — ideal for demos on a phone.
- `SESSION_SECRET` in `.env` signs the cookie. It is created automatically by setup.
- Set `SESSION_COOKIE_SECURE=true` only when serving over HTTPS.

---

## Payroll calculation

Payroll is derived from the attendance recorded for the selected month:

- **Daily rate** = base monthly salary ÷ 26 working days.
- **Paid days** = Present + Field Site + ½ × Half Day + approved leave days overlapping the month.
- **Leave deduction** = (Absent days + ½ × Half Day) × daily rate.
- **Field allowance** = Field Site days × ₹300.
- **Net payable** = Base salary − leave deductions + field allowance.

Approved leave is treated as paid. The payslip modal is print-styled for A4.

---

## Project structure

```
app/
  (dashboard)/            Sidebar layout and protected HR workspace
    page.tsx              HR dashboard
    employees/            Directory + employee profile
    attendance/           Daily register + field check-in tabs
    leaves/               Apply + review leave
    payroll/              Monthly payroll + payslip modal
  login/                  Standalone demo login
  actions/                Server actions (auth, employees, attendance, leaves)
components/               Sidebar, tables, modals, badges, forms
lib/                      Prisma client, auth, dates, payroll, formatting
prisma/
  schema.prisma           Employee, Attendance, LeaveRequest
  seed.mjs                Demo data
  dev.db                  Local SQLite database (generated, gitignored)
scripts/setup.mjs         One-command local setup
```

---

## Environment

`.env` is generated by setup (and is gitignored). It contains:

```env
DATABASE_URL="file:./dev.db"          # resolves to prisma/dev.db
SESSION_SECRET="emerald-windows-local-demo-secret"
```

Dates and timestamps use the company timezone **Asia/Kolkata (IST)**. Date-only fields are stored at
UTC midnight to keep SQLite comparisons stable.

---

## Troubleshooting

- **`npm` cannot be loaded / running scripts is disabled** — use `npm.cmd` (this repo's commands all
  use it) or run `Set-ExecutionPolicy -Scope Process Bypass` in the current PowerShell window.
- **`node` is not recognized** — reopen the terminal after installing Node.js, or prepend
  `C:\Program Files\nodejs` to `$env:Path` for the session.
- **Port 3000 already in use** — stop the other process or run `npm.cmd run dev -- -p 3001`.
- **Login redirects back to `/login` over HTTP** — make sure `SESSION_COOKIE_SECURE` is not `true`.
- **Stale data after changing seed data** — stop the server, delete `prisma/dev.db`, run
  `npm.cmd run setup` again.

---

Built for Emerald Windows — fabrication, installation and site survey teams, Chennai.
