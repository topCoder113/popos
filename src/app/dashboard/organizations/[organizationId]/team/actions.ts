"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import {
  authorizeOrganizationMutation,
  OrganizationAuthorizationError,
  canInviteOrganizationRole,
  canRevokeOrganizationInvitation,
} from "@/lib/organization-authorization";
import {
  buildInvitationUrl,
  createInvitationToken,
  hashInvitationToken,
  INVITATION_EXPIRATION_MS,
  InvitationUrlConfigurationError,
  isValidInvitationEmail,
  normalizeInvitationEmail,
} from "@/lib/invitations";
import { prisma } from "@/lib/prisma";

export type InvitationActionState = {
  status: "idle" | "success" | "error";
  message: string;
  invitationUrl?: string;
  invitationEmail?: string;
  fieldErrors?: {
    email?: string;
    role?: string;
  };
};

export type RevokeInvitationActionState = {
  status: "idle" | "success" | "error";
  message: string;
};

class InvitationStateError extends Error {}
class InvitationConflictError extends Error {}

function isUniqueConstraintError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

function getString(formData: FormData, field: string) {
  const value = formData.get(field);
  return typeof value === "string" ? value.trim() : "";
}

export async function createInvitationAction(
  organizationId: string,
  _previousState: InvitationActionState,
  formData: FormData,
): Promise<InvitationActionState> {
  const email = normalizeInvitationEmail(getString(formData, "email"));
  const role = getString(formData, "role");

  if (!isValidInvitationEmail(email)) {
    return {
      status: "error",
      message: "Please correct the invitation details.",
      fieldErrors: {
        email: "Enter a valid email address.",
      },
    };
  }

  if (role !== "ADMIN" && role !== "MEMBER") {
    return {
      status: "error",
      message: "Please correct the invitation details.",
      fieldErrors: {
        role: "Select an ADMIN or MEMBER role.",
      },
    };
  }

  try {
    const rawToken = createInvitationToken();
    const tokenHash = hashInvitationToken(rawToken);
    const expiresAt = new Date(Date.now() + INVITATION_EXPIRATION_MS);
    const invitationUrl = buildInvitationUrl(rawToken);
    let action = "organization.invitation.created";

    await prisma.$transaction(async (transaction) => {
      const actor = await authorizeOrganizationMutation(
        transaction,
        organizationId,
        ["OWNER", "ADMIN"],
      );

      if (!canInviteOrganizationRole(actor.membership.role, role)) {
        throw new OrganizationAuthorizationError();
      }

      const existingUser = await transaction.user.findFirst({
        where: {
          email: {
            equals: email,
            mode: "insensitive",
          },
        },
        include: {
          memberships: {
            where: {
              organizationId,
              status: "ACTIVE",
            },
          },
        },
      });

      if (existingUser && existingUser.memberships.length > 0) {
        throw new InvitationStateError(
          "This email already has an active membership.",
        );
      }

      const existingInvitation =
        await transaction.organizationInvitation.findUnique({
          where: {
            organizationId_email: {
              organizationId,
              email,
            },
          },
        });

      if (
        existingInvitation?.status === "ACCEPTED" &&
        existingUser &&
        existingUser.memberships.length > 0
      ) {
        throw new InvitationStateError(
          "This invitation has already been accepted.",
        );
      }

      let invitationId: string;

      if (existingInvitation) {
        action = "organization.invitation.reinvited";
        if (existingInvitation.status === "ACCEPTED") {
          await transaction.auditEvent.create({
            data: {
              organizationId,
              actorId: actor.userId,
              action,
              resourceType: "OrganizationInvitation",
              resourceId: existingInvitation.id,
              metadata: {
                role,
                expirationDays: 7,
                previousStatus: existingInvitation.status,
                previousAcceptedAt:
                  existingInvitation.acceptedAt?.toISOString() ?? null,
                previousAcceptedById: existingInvitation.acceptedById,
              },
            },
          });
        }

        const updatedInvitation =
          await transaction.organizationInvitation.updateMany({
            where: {
              id: existingInvitation.id,
              status: existingInvitation.status,
              tokenHash: existingInvitation.tokenHash,
            },
            data: {
              role,
              tokenHash,
              expiresAt,
              status: "PENDING",
              invitedById: actor.userId,
              acceptedById: null,
              acceptedAt: null,
              revokedAt: null,
            },
          });

        if (updatedInvitation.count !== 1) {
          throw new InvitationConflictError();
        }

        invitationId = existingInvitation.id;
      } else {
        const createdInvitation =
          await transaction.organizationInvitation.create({
            data: {
              organizationId,
              email,
              role,
              tokenHash,
              expiresAt,
              status: "PENDING",
              invitedById: actor.userId,
            },
            select: { id: true },
          });
        invitationId = createdInvitation.id;
      }

      if (existingInvitation?.status !== "ACCEPTED") {
        await transaction.auditEvent.create({
          data: {
            organizationId,
            actorId: actor.userId,
            action,
            resourceType: "OrganizationInvitation",
            resourceId: invitationId,
            metadata: {
              role,
              expirationDays: 7,
            },
          },
        });
      }
    });

    revalidatePath(`/dashboard/organizations/${organizationId}/team`);
    revalidatePath(`/dashboard/organizations/${organizationId}`);

    return {
      status: "success",
      message:
        action === "organization.invitation.reinvited"
          ? "Invitation updated successfully."
          : "Invitation created successfully.",
      invitationUrl,
      invitationEmail: email,
    };
  } catch (error) {
    if (error instanceof OrganizationAuthorizationError) {
      return {
        status: "error",
        message: "You do not have permission to invite team members.",
      };
    }

    if (error instanceof InvitationStateError) {
      return {
        status: "error",
        message: error.message,
      };
    }

    if (error instanceof InvitationConflictError) {
      return {
        status: "error",
        message:
          "This invitation changed while it was being updated. Please review it and try again.",
      };
    }

    if (error instanceof InvitationUrlConfigurationError) {
      return {
        status: "error",
        message:
          "Invitation links are unavailable because the application URL configuration is invalid.",
      };
    }

    if (isUniqueConstraintError(error)) {
      return {
        status: "error",
        message:
          "This invitation could not be created. Please try again.",
      };
    }

    console.error(
      "[dashboard] Invitation creation failed",
      error instanceof Error ? error.name : "UnknownError",
    );
    return {
      status: "error",
      message:
        "We could not create the invitation. Please try again.",
    };
  }
}

export async function revokeInvitationAction(
  organizationId: string,
  invitationId: string,
  _previousState: RevokeInvitationActionState,
): Promise<RevokeInvitationActionState> {
  try {
    await prisma.$transaction(async (transaction) => {
      const actor = await authorizeOrganizationMutation(
        transaction,
        organizationId,
        ["OWNER", "ADMIN"],
      );

      const invitation =
        await transaction.organizationInvitation.findUnique({
          where: { id: invitationId },
          select: {
            id: true,
            organizationId: true,
            role: true,
            status: true,
            tokenHash: true,
            expiresAt: true,
          },
        });

      if (
        !invitation ||
        invitation.organizationId !== organizationId ||
        invitation.status !== "PENDING"
      ) {
        throw new InvitationStateError(
          "This invitation is no longer pending.",
        );
      }

      if (invitation.expiresAt.getTime() <= Date.now()) {
        throw new InvitationStateError(
          "This invitation has expired.",
        );
      }

      if (
        !canRevokeOrganizationInvitation(
          actor.membership.role,
          invitation.role,
        )
      ) {
        throw new OrganizationAuthorizationError();
      }

      const revokedInvitation =
        await transaction.organizationInvitation.updateMany({
          where: {
            id: invitation.id,
            status: "PENDING",
            tokenHash: invitation.tokenHash,
          },
          data: {
            status: "REVOKED",
            revokedAt: new Date(),
          },
        });

      if (revokedInvitation.count !== 1) {
        throw new InvitationConflictError();
      }

      await transaction.auditEvent.create({
        data: {
          organizationId,
          actorId: actor.userId,
          action: "organization.invitation.revoked",
          resourceType: "OrganizationInvitation",
          resourceId: invitation.id,
          metadata: {
            role: invitation.role,
          },
        },
      });
    });

    revalidatePath(`/dashboard/organizations/${organizationId}/team`);
    revalidatePath(`/dashboard/organizations/${organizationId}`);

    return {
      status: "success",
      message: "Invitation revoked.",
    };
  } catch (error) {
    if (error instanceof OrganizationAuthorizationError) {
      return {
        status: "error",
        message: "You do not have permission to revoke this invitation.",
      };
    }

    if (error instanceof InvitationStateError) {
      return {
        status: "error",
        message: error.message,
      };
    }

    if (error instanceof InvitationConflictError) {
      return {
        status: "error",
        message:
          "This invitation changed while it was being revoked. Please review it and try again.",
      };
    }

    console.error(
      "[dashboard] Invitation revocation failed",
      error instanceof Error ? error.name : "UnknownError",
    );
    return {
      status: "error",
      message:
        "We could not revoke the invitation. Please try again.",
    };
  }
}
