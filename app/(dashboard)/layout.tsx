import { Sidebar } from "@/components/Sidebar";
import { isHRAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [isAuthenticated, pendingLeaves] = await Promise.all([
    isHRAuthenticated(),
    prisma.leaveRequest.count({ where: { status: "Pending" } }),
  ]);

  return (
    <div className="min-h-screen">
      <Sidebar isAuthenticated={isAuthenticated} pendingLeaves={pendingLeaves} />
      <div className="lg:pl-72">
        <main className="mx-auto w-full max-w-[1400px] px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-8">
          {children}
        </main>
      </div>
    </div>
  );
}
