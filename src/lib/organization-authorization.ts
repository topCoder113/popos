import { Prisma } from "@/generated/prisma/client";
import { getDashboardContext } from "@/lib/dashboard";

export type OrganizationRole = "OWNER" | "ADMIN" | "MEMBER";

export class OrganizationAuthorizationError extends Error {}

export async function authorizeOrganizationMutation(
  transaction: Prisma.TransactionClient,
  organizationId: string,
  allowedRoles: readonly OrganizationRole[],
) {
  const context = await getDashboardContext();

  if (context.status !== "ready") {
    throw new OrganizationAuthorizationError();
  }

  const membership = await transaction.membership.findUnique({
    where: {
      userId_organizationId: {
        userId: context.user.id,
        organizationId,
      },
    },
  });

  if (
    !membership ||
    membership.status !== "ACTIVE" ||
    !allowedRoles.includes(membership.role)
  ) {
    throw new OrganizationAuthorizationError();
  }

  return {
    userId: context.user.id,
    membership,
  };
}

export function canInviteOrganizationRole(
  actorRole: OrganizationRole,
  invitationRole: "ADMIN" | "MEMBER",
) {
  if (actorRole === "OWNER") {
    return invitationRole === "ADMIN" || invitationRole === "MEMBER";
  }

  return actorRole === "ADMIN" && invitationRole === "MEMBER";
}

export function canRevokeOrganizationInvitation(
  actorRole: OrganizationRole,
  invitationRole: "ADMIN" | "MEMBER",
) {
  return canInviteOrganizationRole(actorRole, invitationRole);
}
