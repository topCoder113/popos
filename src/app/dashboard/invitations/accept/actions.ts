"use server";

import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { auth } from "@/auth";
import {
  hashInvitationToken,
  isValidInvitationToken,
  normalizeInvitationEmail,
} from "@/lib/invitations";
import { prisma } from "@/lib/prisma";

export type InvitationAcceptanceActionState = {
  status: "idle" | "error";
  message: string;
};

class InvitationAcceptanceError extends Error {}
class InvitationConflictError extends Error {}

function isUniqueConstraintError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

export async function acceptInvitationAction(
  token: string,
  _previousState: InvitationAcceptanceActionState,
  _formData: FormData,
): Promise<InvitationAcceptanceActionState> {
  let organizationId: string | null = null;

  try {
    if (!isValidInvitationToken(token)) {
      throw new InvitationAcceptanceError(
        "This invitation link is invalid.",
      );
    }

    const session = await auth();
    const sessionEmail = session?.user?.email;

    if (!sessionEmail) {
      return {
        status: "error",
        message: "Sign in to accept this invitation.",
      };
    }

    const authenticatedEmail = normalizeInvitationEmail(sessionEmail);
    const tokenHash = hashInvitationToken(token);

    organizationId = await prisma.$transaction(async (transaction) => {
      const now = new Date();
      const user = await transaction.user.findFirst({
        where: {
          email: {
            equals: authenticatedEmail,
            mode: "insensitive",
          },
        },
        select: {
          id: true,
        },
      });

      if (!user) {
        throw new InvitationAcceptanceError(
          "We could not find your clinIQ account.",
        );
      }

      const invitation =
        await transaction.organizationInvitation.findUnique({
          where: { tokenHash },
          select: {
            id: true,
            organizationId: true,
            email: true,
            role: true,
            status: true,
            expiresAt: true,
          },
        });

      if (!invitation) {
        throw new InvitationAcceptanceError(
          "This invitation link is invalid.",
        );
      }

      if (
        normalizeInvitationEmail(invitation.email) !== authenticatedEmail
      ) {
        throw new InvitationAcceptanceError(
          "This invitation is for a different email address.",
        );
      }

      if (invitation.status !== "PENDING") {
        throw new InvitationAcceptanceError(
          invitation.status === "REVOKED"
            ? "This invitation has been revoked."
            : "This invitation has already been accepted.",
        );
      }

      if (invitation.expiresAt.getTime() <= now.getTime()) {
        throw new InvitationAcceptanceError(
          "This invitation has expired.",
        );
      }

      const membership = await transaction.membership.findUnique({
        where: {
          userId_organizationId: {
            userId: user.id,
            organizationId: invitation.organizationId,
          },
        },
        select: {
          status: true,
        },
      });

      if (membership?.status === "ACTIVE") {
        throw new InvitationAcceptanceError(
          "You already have an active membership in this organization.",
        );
      }

      if (membership?.status === "SUSPENDED") {
        throw new InvitationAcceptanceError(
          "Your membership is suspended. Ask an organization administrator to restore access.",
        );
      }

      if (membership) {
        throw new InvitationAcceptanceError(
          "Your membership is not eligible for invitation acceptance.",
        );
      }

      const acceptedInvitation =
        await transaction.organizationInvitation.updateMany({
          where: {
            id: invitation.id,
            tokenHash,
            status: "PENDING",
            email: invitation.email,
            expiresAt: {
              gt: now,
            },
          },
          data: {
            status: "ACCEPTED",
            acceptedAt: now,
            acceptedById: user.id,
          },
        });

      if (acceptedInvitation.count !== 1) {
        throw new InvitationConflictError();
      }

      await transaction.membership.create({
        data: {
          userId: user.id,
          organizationId: invitation.organizationId,
          role: invitation.role,
          status: "ACTIVE",
        },
      });

      await transaction.auditEvent.create({
        data: {
          organizationId: invitation.organizationId,
          actorId: user.id,
          action: "organization.invitation.accepted",
          resourceType: "OrganizationInvitation",
          resourceId: invitation.id,
          metadata: {
            role: invitation.role,
          },
        },
      });

      return invitation.organizationId;
    });
  } catch (error) {
    if (error instanceof InvitationAcceptanceError) {
      return {
        status: "error",
        message: error.message,
      };
    }

    if (error instanceof InvitationConflictError) {
      return {
        status: "error",
        message:
          "This invitation changed while it was being accepted. Please reload and try again.",
      };
    }

    if (isUniqueConstraintError(error)) {
      return {
        status: "error",
        message:
          "This invitation could not be accepted because a membership already exists.",
      };
    }

    console.error(
      "[dashboard] Invitation acceptance failed",
      error instanceof Error ? error.name : "UnknownError",
    );
    return {
      status: "error",
      message:
        "We could not accept this invitation. Please try again.",
    };
  }

  redirect(`/dashboard/organizations/${organizationId}`);
}
