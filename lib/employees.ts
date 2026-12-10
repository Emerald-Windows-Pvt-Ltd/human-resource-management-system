import { prisma } from "@/lib/prisma";

export async function getNextEmployeeId(): Promise<string> {
  const last = await prisma.employee.findFirst({
    orderBy: { employeeId: "desc" },
    select: { employeeId: true },
  });

  if (!last) return "EMP-5001";

  const match = /^EMP-(\d+)$/.exec(last.employeeId);
  if (!match) return "EMP-5001";
  const next = Number(match[1]) + 1;
  return `EMP-${String(next).padStart(4, "0")}`;
}
