import type { Metadata } from "next";
import type { ReactNode } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { getDashboardContext } from "@/lib/dashboard";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const context = await getDashboardContext();
  const userName =
    context.status === "ready" ? context.user.name || undefined : undefined;
  const userEmail =
    context.status === "ready" ? context.user.email || undefined : undefined;
  const organizations =
    context.status === "ready"
      ? context.memberships
          .filter((membership) => membership.status === "ACTIVE")
          .map((membership) => ({
            id: membership.organization.id,
            name: membership.organization.name,
          }))
      : [];

  return (
    <DashboardShell
      userName={userName}
      userEmail={userEmail}
      organizations={organizations}
    >
      {children}
    </DashboardShell>
  );
}
