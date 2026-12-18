import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function loadDashboardContext() {
  const session = await auth();
  const email = session?.user?.email;

  if (!email) {
    redirect("/");
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        memberships: {
          include: {
            organization: true,
          },
          orderBy: {
            createdAt: "asc",
          },
        },
      },
    });

    if (!user) {
      return {
        status: "missing-user",
      } as const;
    }

    return {
      status: "ready",
      user,
      memberships: user.memberships,
    } as const;
  } catch (error) {
    console.error("[dashboard] Failed to load account data", error);
    return {
      status: "database-error",
    } as const;
  }
}

export const getDashboardContext = cache(loadDashboardContext);

export type DashboardContext = Awaited<
  ReturnType<typeof loadDashboardContext>
>;
