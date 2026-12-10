import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-5 text-center">
      <BrandMark className="h-12 w-12" />
      <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-600">
        404 · Emerald Windows
      </p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-slate-500">
        That page isn&apos;t part of the HR workspace. Head back to the dashboard to continue.
      </p>
      <Link href="/" className="btn-primary mt-6">
        Back to dashboard
      </Link>
    </div>
  );
}
