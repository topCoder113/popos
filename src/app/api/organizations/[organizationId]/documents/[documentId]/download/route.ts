import "server-only";

import type { Session } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  authorizeOrganizationMembership,
  OrganizationAuthorizationError,
} from "@/lib/organization-authorization";
import { prisma } from "@/lib/prisma";
import {
  createSignedDownloadUrl,
  SupabaseStorageConfigurationError,
  SupabaseStorageOperationError,
  verifySupabaseStorageConfiguration,
} from "@/lib/supabase-storage";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store",
};

class DocumentLookupError extends Error {}
class AuthenticationRecheckError extends Error {}

function jsonError(
  status: number,
  code: string,
  message: string,
) {
  return NextResponse.json(
    { error: message, code },
    {
      status,
      headers: NO_CACHE_HEADERS,
    },
  );
}

function isMissingStorageObject(error: unknown) {
  if (!(error instanceof SupabaseStorageOperationError)) {
    return false;
  }

  return (
    error.code === "404" ||
    error.code === "NoSuchKey" ||
    error.code === "not_found" ||
    error.code === "object_not_found"
  );
}

export async function GET(
  request: NextRequest,
  context: {
    params: Promise<{
      organizationId: string;
      documentId: string;
    }>;
  },
) {
  let session: Session | null;

  try {
    session = await auth();
  } catch {
    return jsonError(
      500,
      "AUTHENTICATION_FAILED",
      "Authentication could not be verified.",
    );
  }

  const email = session?.user?.email;

  if (!email) {
    return jsonError(
      401,
      "UNAUTHENTICATED",
      "Authentication is required.",
    );
  }

  let user: { id: string } | null;

  try {
    user = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
  } catch {
    return jsonError(
      500,
      "USER_LOOKUP_FAILED",
      "The authenticated account could not be resolved.",
    );
  }

  if (!user) {
    return jsonError(
      401,
      "UNAUTHENTICATED",
      "Authentication is required.",
    );
  }

  const { organizationId, documentId } = await context.params;

  let document: {
    id: string;
    storageObjectPath: string;
    mimeType: string;
    sizeBytes: number;
  };

  try {
    document = await prisma.$transaction(async (transaction) => {
      await authorizeOrganizationMembership(
        transaction,
        user.id,
        organizationId,
        ["OWNER", "ADMIN", "MEMBER"],
      );

      const foundDocument =
        await transaction.document.findFirst({
          where: {
            id: documentId,
            organizationId,
            deletedAt: null,
          },
          select: {
            id: true,
            storageObjectPath: true,
            mimeType: true,
            sizeBytes: true,
          },
        });

      if (!foundDocument) {
        throw new DocumentLookupError();
      }

      return foundDocument;
    });
  } catch (error) {
    if (error instanceof OrganizationAuthorizationError) {
      return jsonError(
        403,
        "FORBIDDEN",
        "You do not have permission to download documents.",
      );
    }

    if (error instanceof DocumentLookupError) {
      return jsonError(
        404,
        "DOCUMENT_NOT_FOUND",
        "The document was not found.",
      );
    }

    console.error(
      "[document-download] Could not load the document.",
    );
    return jsonError(
      500,
      "DOCUMENT_LOOKUP_FAILED",
      "The document could not be loaded.",
    );
  }

  try {
    await verifySupabaseStorageConfiguration();
  } catch {
    return jsonError(
      503,
      "STORAGE_CONFIGURATION_UNAVAILABLE",
      "Document downloads are currently unavailable.",
    );
  }

  try {
    await prisma.$transaction(async (transaction) => {
      const currentUser =
        await transaction.user.findUnique({
          where: { email },
          select: { id: true },
        });

      if (!currentUser || currentUser.id !== user.id) {
        throw new AuthenticationRecheckError();
      }

      await authorizeOrganizationMembership(
        transaction,
        currentUser.id,
        organizationId,
        ["OWNER", "ADMIN", "MEMBER"],
      );

      const currentDocument =
        await transaction.document.findFirst({
          where: {
            id: documentId,
            organizationId,
            deletedAt: null,
          },
          select: {
            storageObjectPath: true,
          },
        });

      if (
        !currentDocument ||
        currentDocument.storageObjectPath !==
          document.storageObjectPath
      ) {
        throw new DocumentLookupError();
      }
    });
  } catch (error) {
    if (error instanceof AuthenticationRecheckError) {
      return jsonError(
        401,
        "UNAUTHENTICATED",
        "Authentication is required.",
      );
    }

    if (error instanceof OrganizationAuthorizationError) {
      return jsonError(
        403,
        "FORBIDDEN",
        "You do not have permission to download documents.",
      );
    }

    if (error instanceof DocumentLookupError) {
      return jsonError(
        404,
        "DOCUMENT_NOT_FOUND",
        "The document was not found.",
      );
    }

    console.error(
      "[document-download] Could not recheck the document.",
    );
    return jsonError(
      500,
      "DOCUMENT_RECHECK_FAILED",
      "The document could not be verified.",
    );
  }

  let signedDownload;

  try {
    signedDownload = await createSignedDownloadUrl(
      document.storageObjectPath,
    );
  } catch (error) {
    if (isMissingStorageObject(error)) {
      return jsonError(
        404,
        "STORAGE_OBJECT_NOT_FOUND",
        "The document was not found.",
      );
    }

    if (error instanceof SupabaseStorageConfigurationError) {
      return jsonError(
        503,
        "STORAGE_CONFIGURATION_UNAVAILABLE",
        "Document downloads are currently unavailable.",
      );
    }

    return jsonError(
      502,
      "SIGNED_DOWNLOAD_URL_FAILED",
      "The document download could not be created.",
    );
  }

  try {
    await prisma.auditEvent.create({
      data: {
        organizationId,
        actorId: user.id,
        action: "document.downloaded",
        resourceType: "Document",
        resourceId: document.id,
        metadata: {
          documentId: document.id,
          mimeType: document.mimeType,
          sizeBytes: document.sizeBytes,
        },
      },
    });
  } catch {
    console.error(
      "[document-download] Could not record the download audit event.",
    );
    return jsonError(
      500,
      "DOCUMENT_DOWNLOAD_AUDIT_FAILED",
      "The document download could not be completed.",
    );
  }

  return NextResponse.json(
    {
      documentId: document.id,
      signedDownloadUrl: signedDownload.signedUrl,
      expiresAt: signedDownload.expiresAt.toISOString(),
    },
    {
      status: 200,
      headers: NO_CACHE_HEADERS,
    },
  );
}
