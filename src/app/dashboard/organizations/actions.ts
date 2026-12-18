"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { getDashboardContext } from "@/lib/dashboard";
import {
  createOrganizationSlug,
  createSlugCandidate,
  isValidOrganizationSlug,
} from "@/lib/organizations";
import { prisma } from "@/lib/prisma";

export type OrganizationActionState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors?: {
    name?: string;
    slug?: string;
  };
};

class OrganizationPermissionError extends Error {}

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

function validateName(name: string) {
  if (!name) {
    return "Organization name is required.";
  }

  if (name.length > 80) {
    return "Organization name must be 80 characters or fewer.";
  }

  return null;
}

export async function createOrganizationAction(
  _previousState: OrganizationActionState,
  formData: FormData,
): Promise<OrganizationActionState> {
  const context = await getDashboardContext();

  if (context.status !== "ready") {
    return {
      status: "error",
      message:
        context.status === "missing-user"
          ? "We could not find your clinIQ account."
          : "We could not load your account. Please try again.",
    };
  }

  const name = getString(formData, "name");
  const nameError = validateName(name);

  if (nameError) {
    return {
      status: "error",
      message: "Please correct the organization name.",
      fieldErrors: { name: nameError },
    };
  }

  const baseSlug = createOrganizationSlug(name);
  if (!baseSlug) {
    return {
      status: "error",
      message: "Please correct the organization name.",
      fieldErrors: {
        name: "Use letters or numbers so a URL-friendly slug can be generated.",
      },
    };
  }

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const slug = createSlugCandidate(baseSlug, attempt);

    try {
      await prisma.$transaction(async (transaction) => {
        const organization = await transaction.organization.create({
          data: {
            name,
            slug,
          },
        });

        await transaction.membership.create({
          data: {
            userId: context.user.id,
            organizationId: organization.id,
            role: "OWNER",
            status: "ACTIVE",
          },
        });

        await transaction.auditEvent.create({
          data: {
            organizationId: organization.id,
            actorId: context.user.id,
            action: "organization.created",
            resourceType: "Organization",
            resourceId: organization.id,
            metadata: {
              role: "OWNER",
              status: "ACTIVE",
            },
          },
        });
      });

      revalidatePath("/dashboard");
      revalidatePath("/dashboard/organizations");
      revalidatePath("/dashboard/memberships");

      return {
        status: "success",
        message: `${name} was created successfully.`,
      };
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        continue;
      }

      console.error("[dashboard] Organization creation failed", error);
      return {
        status: "error",
        message: "We could not create the organization. Please try again.",
      };
    }
  }

  return {
    status: "error",
    message:
      "We could not generate a unique organization URL. Please try a slightly different name.",
  };
}

export async function updateOrganizationAction(
  organizationId: string,
  _previousState: OrganizationActionState,
  formData: FormData,
): Promise<OrganizationActionState> {
  const context = await getDashboardContext();

  if (context.status !== "ready") {
    return {
      status: "error",
      message:
        context.status === "missing-user"
          ? "We could not find your clinIQ account."
          : "We could not load your account. Please try again.",
    };
  }

  const name = getString(formData, "name");
  const slug = getString(formData, "slug").toLowerCase();
  const nameError = validateName(name);
  const slugError = !isValidOrganizationSlug(slug)
    ? "Use lowercase letters, numbers, and single hyphens."
    : null;

  if (nameError || slugError) {
    return {
      status: "error",
      message: "Please correct the organization details.",
      fieldErrors: {
        name: nameError || undefined,
        slug: slugError || undefined,
      },
    };
  }

  try {
    await prisma.$transaction(async (transaction) => {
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
        membership.role !== "OWNER"
      ) {
        throw new OrganizationPermissionError();
      }

      const existingOrganization =
        await transaction.organization.findUnique({
          where: { id: organizationId },
          select: {
            id: true,
            name: true,
            slug: true,
          },
        });

      if (!existingOrganization) {
        throw new OrganizationPermissionError();
      }

      if (
        existingOrganization.name === name &&
        existingOrganization.slug === slug
      ) {
        return;
      }

      const updatedOrganization = await transaction.organization.update({
        where: { id: organizationId },
        data: {
          name,
          slug,
        },
      });

      const changedFields = [
        existingOrganization.name !== name ? "name" : null,
        existingOrganization.slug !== slug ? "slug" : null,
      ].filter((field): field is string => field !== null);

      await transaction.auditEvent.create({
        data: {
          organizationId: updatedOrganization.id,
          actorId: context.user.id,
          action: "organization.updated",
          resourceType: "Organization",
          resourceId: updatedOrganization.id,
          metadata: {
            changedFields,
          },
        },
      });
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/organizations");
    revalidatePath(`/dashboard/organizations/${organizationId}`);

    return {
      status: "success",
      message: "Organization details were updated.",
    };
  } catch (error) {
    if (error instanceof OrganizationPermissionError) {
      return {
        status: "error",
        message: "You do not have permission to update this organization.",
      };
    }

    if (isUniqueConstraintError(error)) {
      return {
        status: "error",
        message: "Please correct the organization details.",
        fieldErrors: {
          slug: "This URL slug is already in use.",
        },
      };
    }

    console.error("[dashboard] Organization update failed", error);
    return {
      status: "error",
      message: "We could not update the organization. Please try again.",
    };
  }
}
