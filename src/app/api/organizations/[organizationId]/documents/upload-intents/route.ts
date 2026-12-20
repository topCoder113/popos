import "server-only";

import { randomUUID } from "node:crypto";
import type { Session } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  authorizeOrganizationMembership,
  OrganizationAuthorizationError,
} from "@/lib/organization-authorization";
import { prisma } from "@/lib/prisma";
import {
  DocumentFileValidationError,
  validateDocumentFile,
} from "@/lib/document-file-validation";
import {
  createDocumentStorageObjectPath,
  createSignedUploadUrl,
  SupabaseStorageConfigurationError,
  UPLOAD_URL_EXPIRATION_SECONDS,
  verifySupabaseStorageConfiguration,
} from "@/lib/supabase-storage";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  Pragma: "no-cache",
  "Surrogate-Control": "no-store",
};

const MIN_UPLOAD_URL_VALIDITY_SECONDS = 30;

type UploadIntentRequest = {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
};

class UploadIntentCompletionError extends Error {}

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

function parseUploadIntentRequest(
  body: unknown,
): UploadIntentRequest | null {
  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body)
  ) {
    return null;
  }

  const keys = Object.keys(body);
  const requiredKeys = ["fileName", "mimeType", "sizeBytes"];

  if (
    keys.length !== requiredKeys.length ||
    !requiredKeys.every((key) => keys.includes(key))
  ) {
    return null;
  }

  const record = body as Record<string, unknown>;

  if (
    typeof record.fileName !== "string" ||
    typeof record.mimeType !== "string" ||
    typeof record.sizeBytes !== "number"
  ) {
    return null;
  }

  return {
    fileName: record.fileName,
    mimeType: record.mimeType,
    sizeBytes: record.sizeBytes,
  };
}

async function markIntentFailed(
  intentId: string,
  failureCode: string,
) {
  try {
    const result =
      await prisma.documentUploadIntent.updateMany({
        where: {
          id: intentId,
          status: "PENDING",
        },
        data: {
          status: "FAILED",
          failureCode,
        },
      });

    if (result.count !== 1) {
      console.error(
        "[upload-intents] Could not mark the upload intent failed.",
      );
      return false;
    }

    return true;
  } catch {
    console.error(
      "[upload-intents] Could not mark the upload intent failed.",
    );
    return false;
  }
}

export async function POST(
  request: NextRequest,
  context: {
    params: Promise<{ organizationId: string }>;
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

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return jsonError(
      400,
      "INVALID_REQUEST",
      "The request body is invalid.",
    );
  }

  const requestMetadata = parseUploadIntentRequest(body);

  if (!requestMetadata) {
    return jsonError(
      400,
      "INVALID_REQUEST",
      "The request body must contain only fileName, mimeType, and sizeBytes.",
    );
  }

  let validatedFile: ReturnType<typeof validateDocumentFile>;

  try {
    validatedFile = validateDocumentFile(requestMetadata);
  } catch (error) {
    if (error instanceof DocumentFileValidationError) {
      return jsonError(
        400,
        "INVALID_FILE_METADATA",
        "The file metadata is invalid.",
      );
    }

    return jsonError(
      500,
      "FILE_METADATA_VALIDATION_FAILED",
      "The file metadata could not be validated.",
    );
  }

  const { organizationId } = await context.params;
  const intentId = randomUUID();
  const documentId = randomUUID();

  try {
    await verifySupabaseStorageConfiguration();
  } catch {
    return jsonError(
      503,
      "STORAGE_CONFIGURATION_UNAVAILABLE",
      "Signed upload URLs are currently unavailable.",
    );
  }

  let storageObjectPath: string;

  try {
    storageObjectPath = createDocumentStorageObjectPath(
      organizationId,
      documentId,
    );
  } catch (error) {
    if (error instanceof SupabaseStorageConfigurationError) {
      return jsonError(
        400,
        "INVALID_ORGANIZATION",
        "The organization ID is invalid.",
      );
    }

    return jsonError(
      500,
      "STORAGE_PATH_CREATION_FAILED",
      "The storage object path could not be created.",
    );
  }

  const initialExpiresAt = new Date(
    Date.now() + UPLOAD_URL_EXPIRATION_SECONDS * 1000,
  );

  let intent: {
    id: string;
    documentId: string;
  };

  try {
    intent = await prisma.$transaction(async (transaction) => {
      await authorizeOrganizationMembership(
        transaction,
        user.id,
        organizationId,
        ["OWNER", "ADMIN"],
      );

      return transaction.documentUploadIntent.create({
        data: {
          id: intentId,
          organizationId,
          initiatedById: user.id,
          documentId,
          storageObjectPath,
          fileName: validatedFile.fileName,
          mimeType: validatedFile.mimeType,
          sizeBytes: validatedFile.sizeBytes,
          status: "PENDING",
          expiresAt: initialExpiresAt,
          cleanupRequired: false,
        },
        select: {
          id: true,
          documentId: true,
        },
      });
    });
  } catch (error) {
    if (error instanceof OrganizationAuthorizationError) {
      return jsonError(
        403,
        "FORBIDDEN",
        "You do not have permission to initiate uploads.",
      );
    }

    console.error(
      "[upload-intents] Could not create the upload intent.",
    );
    return jsonError(
      500,
      "UPLOAD_INTENT_CREATION_FAILED",
      "The upload intent could not be created.",
    );
  }

  let signedUpload: Awaited<
    ReturnType<typeof createSignedUploadUrl>
  >;

  try {
    signedUpload = await createSignedUploadUrl(storageObjectPath);

    if (signedUpload.objectPath !== storageObjectPath) {
      throw new SupabaseStorageConfigurationError(
        "The signed upload URL returned an unexpected object path.",
      );
    }
  } catch (error) {
    const markedFailed = await markIntentFailed(
      intent.id,
      "SIGNED_UPLOAD_URL_FAILED",
    );

    if (!markedFailed) {
      return jsonError(
        500,
        "UPLOAD_INTENT_FAILURE_UPDATE_FAILED",
        "The upload intent could not be completed.",
      );
    }

    if (error instanceof SupabaseStorageConfigurationError) {
      return jsonError(
        503,
        "STORAGE_UNAVAILABLE",
        "Signed upload URLs are currently unavailable.",
      );
    }

    return jsonError(
      502,
      "SIGNED_UPLOAD_URL_FAILED",
      "The signed upload URL could not be created.",
    );
  }

  const minimumValidUntil =
    Date.now() + MIN_UPLOAD_URL_VALIDITY_SECONDS * 1000;

  if (signedUpload.expiresAt.getTime() < minimumValidUntil) {
    const markedFailed = await markIntentFailed(
      intent.id,
      "SIGNED_UPLOAD_URL_INSUFFICIENT_VALIDITY",
    );

    if (!markedFailed) {
      return jsonError(
        500,
        "UPLOAD_INTENT_FAILURE_UPDATE_FAILED",
        "The upload intent could not be completed.",
      );
    }

    return jsonError(
      503,
      "SIGNED_UPLOAD_URL_INSUFFICIENT_VALIDITY",
      "A usable signed upload URL could not be created.",
    );
  }

  try {
    await prisma.$transaction(async (transaction) => {
      const expirationUpdate =
        await transaction.documentUploadIntent.updateMany({
          where: {
            id: intent.id,
            status: "PENDING",
          },
          data: {
            expiresAt: signedUpload.expiresAt,
          },
        });

      if (expirationUpdate.count !== 1) {
        throw new UploadIntentCompletionError();
      }

      await transaction.auditEvent.create({
        data: {
          organizationId,
          actorId: user.id,
          action: "document.upload.initiated",
          resourceType: "DocumentUploadIntent",
          resourceId: intent.id,
          metadata: {
            intentId: intent.id,
            documentId: intent.documentId,
            mimeType: validatedFile.mimeType,
            sizeBytes: validatedFile.sizeBytes,
          },
        },
      });
    });
  } catch {
    const markedFailed = await markIntentFailed(
      intent.id,
      "UPLOAD_INTENT_COMPLETION_FAILED",
    );

    if (!markedFailed) {
      return jsonError(
        500,
        "UPLOAD_INTENT_FAILURE_UPDATE_FAILED",
        "The upload intent could not be completed.",
      );
    }

    return jsonError(
      500,
      "UPLOAD_INTENT_COMPLETION_FAILED",
      "The upload intent could not be completed.",
    );
  }

  return NextResponse.json(
    {
      intentId: intent.id,
      documentId: intent.documentId,
      signedUploadUrl: signedUpload.signedUrl,
      uploadToken: signedUpload.token,
      expiresAt: signedUpload.expiresAt.toISOString(),
    },
    {
      status: 200,
      headers: NO_CACHE_HEADERS,
    },
  );
}
