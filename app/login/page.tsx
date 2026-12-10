import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck2,
  HardHat,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { LoginForm } from "@/components/LoginForm";
import { BrandMark } from "@/components/BrandMark";
import { isHRAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "HR sign in",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const safeNext =
    typeof params.next === "string" &&
    params.next.startsWith("/") &&
    !params.next.startsWith("//")
      ? params.next
      : "/";

  if (await isHRAuthenticated()) {
    redirect(safeNext);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto grid min-h-screen max-w-[1500px] lg:grid-cols-[1.05fr_1fr]">
        <aside className="relative hidden overflow-hidden bg-gradient-to-br from-emerald-700 via-emerald-800 to-emerald-950 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative">
            <Link href="/" className="inline-flex items-center gap-3">
              <BrandMark className="h-11 w-11" inverted />
              <div>
                <p className="text-base font-bold leading-tight">Emerald Windows</p>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-200">
                  Human Resource Management
                </p>
              </div>
            </Link>

            <div className="mt-20 max-w-md">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-100">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                People & field operations
              </p>
              <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight xl:text-5xl">
                Every installer,
                <br />
                every site, every day.
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-emerald-50/80">
                Emerald Windows brings fabrication, installation, survey and office teams into one
                calm workspace — attendance, leave and payroll without the paperwork.
              </p>
            </div>

            <div className="mt-12 grid max-w-md grid-cols-3 gap-3">
              <div className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 backdrop-blur-sm">
                <Users className="h-4 w-4 text-emerald-200" aria-hidden="true" />
                <p className="mt-2 text-xl font-bold">10</p>
                <p className="text-[10px] text-emerald-100/70">Team members</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 backdrop-blur-sm">
                <MapPin className="h-4 w-4 text-emerald-200" aria-hidden="true" />
                <p className="mt-2 text-xl font-bold">4</p>
                <p className="text-[10px] text-emerald-100/70">Site locations</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 backdrop-blur-sm">
                <CalendarCheck2 className="h-4 w-4 text-emerald-200" aria-hidden="true" />
                <p className="mt-2 text-xl font-bold">Live</p>
                <p className="text-[10px] text-emerald-100/70">Daily register</p>
              </div>
            </div>
          </div>

          <div className="relative mt-12 flex items-center gap-2 text-[11px] text-emerald-100/60">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Demo login · cookie-based session · local SQLite data
          </div>
        </aside>

        <main className="flex min-h-screen flex-col">
          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 lg:hidden">
            <Link href="/" className="flex items-center gap-2.5">
              <BrandMark className="h-9 w-9" />
              <div>
                <p className="text-sm font-bold leading-tight text-slate-900">Emerald Windows</p>
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-600">
                  HR Workspace
                </p>
              </div>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-emerald-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Dashboard
            </Link>
          </div>

          <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
            <div className="w-full max-w-md">
              <div className="mb-7">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-600">
                  HR sign in
                </p>
                <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
                  Welcome back
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Sign in to manage employee records, attendance and leave decisions.
                </p>
              </div>

              <div className="card p-5 sm:p-6">
                <LoginForm next={safeNext} />
              </div>

              <div className="mt-5 flex flex-col gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-xs sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-slate-500">
                  <HardHat className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Field crew? Check in without HR login.
                </div>
                <Link
                  href="/attendance?tab=field"
                  className="font-bold text-emerald-600 hover:text-emerald-700"
                >
                  Open self check-in →
                </Link>
              </div>

              <div className="mt-6 flex items-center justify-between text-[11px] text-slate-400">
                <Link href="/" className="inline-flex items-center gap-1 hover:text-slate-600">
                  <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                  View dashboard in demo mode
                </Link>
                <span>Emerald Windows HRM</span>
              </div>
            </div>
          </div>

          <footer className="border-t border-slate-200 px-5 py-4 text-center text-[10px] text-slate-400 lg:text-left">
            Emerald Windows · Fabrication & Installation · Chennai
          </footer>
        </main>
      </div>
    </div>
  );
}
