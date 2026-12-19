import { notFound } from "next/navigation";
import DashboardUnavailable from "@/components/dashboard/DashboardUnavailable";
import TeamManagement from "@/components/dashboard/TeamManagement";
import { Prisma } from "@/generated/prisma/client";
import { getDashboardContext } from "@/lib/dashboard";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function TeamPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;
  const context = await getDashboardContext();

  if (context.status !== "ready") {
    return <DashboardUnavailable kind={context.status} />;
  }

  const membership = await prisma.membership.findUnique({
    where: {
      userId_organizationId: {
        userId: context.user.id,
        organizationId,
      },
    },
  });

  if (!membership || membership.status !== "ACTIVE") {
    notFound();
  }

  const now = new Date();
  const organizationQueryArgs = {
    where: { id: organizationId },
    select: {
      name: true,
      memberships: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: {
          createdAt: "asc",
        },
      },
    },
  } satisfies Prisma.OrganizationFindUniqueArgs;
  const pendingInvitationQueryArgs = {
    where: {
      organizationId,
      status: "PENDING",
      expiresAt: {
        gt: now,
      },
    },
    select: {
      id: true,
      email: true,
      role: true,
      expiresAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  } satisfies Prisma.OrganizationInvitationFindManyArgs;
  const expiredInvitationQueryArgs = {
    where: {
      organizationId,
      status: "PENDING",
      expiresAt: {
        lte: now,
      },
    },
    select: {
      id: true,
      email: true,
      role: true,
      expiresAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  } satisfies Prisma.OrganizationInvitationFindManyArgs;

  type OrganizationWithMemberships = Prisma.OrganizationGetPayload<
    typeof organizationQueryArgs
  >;
  type InvitationResult = Prisma.OrganizationInvitationGetPayload<
    typeof pendingInvitationQueryArgs
  >;

  const [organization, pendingInvitations, expiredInvitations]: [
    OrganizationWithMemberships | null,
    InvitationResult[],
    InvitationResult[],
  ] =
    await Promise.all([
      prisma.organization.findUnique(organizationQueryArgs),
      prisma.organizationInvitation.findMany(pendingInvitationQueryArgs),
      prisma.organizationInvitation.findMany(expiredInvitationQueryArgs),
    ]);

  if (!organization) {
    notFound();
  }

  return (
    <div>
      <header>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#67d8f0]">
          Team management
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
          {organization.name}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
          Review organization members and manage pending invitations.
        </p>
      </header>

      <div className="mt-8">
        <TeamManagement
          organizationId={organizationId}
          actorRole={membership.role}
          members={organization.memberships.map((item) => ({
            id: item.id,
            role: item.role,
            status: item.status,
            user: item.user,
          }))}
          pendingInvitations={pendingInvitations.map((invitation) => ({
            id: invitation.id,
            email: invitation.email,
            role: invitation.role,
            expiresAt: invitation.expiresAt.toISOString(),
          }))}
          expiredInvitations={expiredInvitations.map((invitation) => ({
            id: invitation.id,
            email: invitation.email,
            role: invitation.role,
            expiresAt: invitation.expiresAt.toISOString(),
          }))}
        />
      </div>
    </div>
  );
}
