"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { BrandMark } from "@/components/BrandMark";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/employees", label: "Employees", icon: Users },
  { href: "/attendance", label: "Attendance", icon: CalendarDays },
  { href: "/leaves", label: "Leave Requests", icon: CalendarDays },
  { href: "/payroll", label: "Payroll", icon: Wallet },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({
  pathname,
  pendingLeaves,
  onNavigate,
}: {
  pathname: string;
  pendingLeaves: number;
  onNavigate?: () => void;
}) {
  return (
    <nav className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              active
                ? "bg-emerald-50 text-emerald-700"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                active
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-emerald-600"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="flex-1">{item.label}</span>
            {item.href === "/leaves" && pendingLeaves > 0 ? (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-700">
                {pendingLeaves}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

function SessionCard({ isAuthenticated }: { isAuthenticated: boolean }) {
  if (isAuthenticated) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
            HR
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-slate-800">HR Administrator</p>
            <p className="truncate text-[11px] text-slate-500">hr@emeraldwindows.com</p>
          </div>
        </div>
        <form action={logoutAction} className="mt-3">
          <button type="submit" className="btn-ghost w-full justify-start px-2 py-1.5 text-xs">
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign out
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
      <p className="text-xs font-bold text-emerald-900">Demo mode</p>
      <p className="mt-0.5 text-[11px] leading-relaxed text-emerald-800/80">
        Sign in to add employees, mark attendance or decide leave requests.
      </p>
      <Link href="/login" className="btn-primary mt-3 w-full py-2 text-xs">
        <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
        HR sign in
      </Link>
    </div>
  );
}

export function Sidebar({
  isAuthenticated,
  pendingLeaves,
}: {
  isAuthenticated: boolean;
  pendingLeaves: number;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [mobileOpen]);

  return (
    <>
      <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600"
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <Link href="/" className="flex items-center gap-2">
          <BrandMark className="h-8 w-8" />
          <span className="text-sm font-bold text-slate-900">Emerald Windows</span>
        </Link>
        {isAuthenticated ? (
          <Link
            href="/leaves"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600"
            aria-label="Pending leave requests"
          >
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
            {pendingLeaves > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-bold text-white">
                {pendingLeaves}
              </span>
            ) : null}
          </Link>
        ) : (
          <Link
            href="/login"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white"
            aria-label="HR sign in"
          >
            <LogIn className="h-5 w-5" aria-hidden="true" />
          </Link>
        )}
      </header>

      {mobileOpen ? (
        <div className="no-print fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
          />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5">
                <BrandMark className="h-9 w-9" />
                <div>
                  <p className="text-sm font-bold leading-tight text-slate-900">Emerald Windows</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600">
                    HR Workspace
                  </p>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                Workspace
              </p>
              <NavLinks
                pathname={pathname}
                pendingLeaves={pendingLeaves}
                onNavigate={() => setMobileOpen(false)}
              />
            </div>
            <div className="border-t border-slate-100 p-3">
              <SessionCard isAuthenticated={isAuthenticated} />
            </div>
          </div>
        </div>
      ) : null}

      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="px-6 pb-5 pt-6">
          <Link href="/" className="flex items-center gap-3">
            <BrandMark className="h-10 w-10" />
            <div>
              <p className="text-[15px] font-bold leading-tight text-slate-900">Emerald Windows</p>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-600">
                HR Workspace
              </p>
            </div>
          </Link>
        </div>

        <div className="mx-6 mb-4 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 px-4 py-3 text-white">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-100">
            People & Field Ops
          </p>
          <p className="mt-1 text-xs leading-relaxed text-emerald-50/90">
            Fabrication, installation and site teams — all in one place.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-4">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            Workspace
          </p>
          <NavLinks pathname={pathname} pendingLeaves={pendingLeaves} />
        </div>

        <div className="border-t border-slate-100 p-3">
          <SessionCard isAuthenticated={isAuthenticated} />
          <p className="mt-3 px-2 text-[10px] text-slate-400">
            Emerald Windows HRM · Demo build
          </p>
        </div>
      </aside>
    </>
  );
}
