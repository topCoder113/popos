import "server-only";

import type { Session } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { auth } from "@/auth";
import {
  authorizeOrganizationMembership,
  OrganizationAuthorizationError,
} from "@/lib/organization-authorization";
import { prisma } from "@/lib/prisma";
import {
  DocumentFileValidationError,
  MAX_DOCUMENT_FILE_SIZE_BYTES,
  validateDocumentFile,
} from "@/lib/document-file-validation";
import {
  getStorageObjectMetadata,
  SupabaseStorageConfigurationError,
  SupabaseStorageOperationError,
  verifySupabaseStorageConfiguration,
} from "@/lib/supabase-storage";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  Pragma: "no-cache",
  "Surrogate-Control": "no-store",
};

const INTENT_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type FinalizeRequest = {
  intentId: string;
};

type FinalizeResponse = {
  intentId: string;
  documentId: string;
  status: "FINALIZED";
};

type UploadIntent = {
  id: string;
  organizationId: string;
  initiatedById: string;
  documentId: string;
  storageObjectPath: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  status: "PENDING" | "FINALIZED" | "FAILED" | "CANCELLED";
  expiresAt: Date;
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

function jsonFinalized(response: FinalizeResponse) {
  return NextResponse.json(response, {
    status: 200,
    headers: NO_CACHE_HEADERS,
  });
}

async function findCommittedFinalization(
  intentId: string,
  organizationId: string,
  userId: string,
  documentId: string,
): Promise<FinalizeResponse | null> {
  const intent = await prisma.documentUploadIntent.findUnique({
    where: { id: intentId },
    select: {
      id: true,
      organizationId: true,
      initiatedById: true,
      documentId: true,
      finalizedDocumentId: true,
      storageObjectPath: true,
      fileName: true,
      mimeType: true,
      sizeBytes: true,
      status: true,
      finalizedAt: true,
      document: {
        select: {
          id: true,
          organizationId: true,
          uploadedById: true,
          storageObjectPath: true,
          fileName: true,
          mimeType: true,
          sizeBytes: true,
        },
      },
    },
  });

  if (
    !intent ||
    intent.organizationId !== organizationId ||
    intent.initiatedById !== userId ||
    intent.documentId !== documentId ||
    intent.finalizedDocumentId !== documentId ||
    intent.status !== "FINALIZED" ||
    !intent.finalizedAt
  ) {
    return null;
  }

  const document = intent.document;

  if (
    !document ||
    document.id !== documentId ||
    document.organizationId !== organizationId ||
    document.uploadedById !== userId ||
    document.storageObjectPath !== intent.storageObjectPath ||
    document.fileName !== intent.fileName ||
    document.mimeType !== intent.mimeType ||
    document.sizeBytes !== intent.sizeBytes
  ) {
    return null;
  }

  return {
    intentId: intent.id,
    documentId: intent.documentId,
    status: "FINALIZED",
  };
}

function parseFinalizeRequest(
  body: unknown,
): FinalizeRequest | null {
  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body)
  ) {
    return null;
  }

  const keys = Object.keys(body);

  if (
    keys.length !== 1 ||
    keys[0] !== "intentId"
  ) {
    return null;
  }

  const intentId = (body as Record<string, unknown>).intentId;

  if (
    typeof intentId !== "string" ||
    !INTENT_ID_PATTERN.test(intentId)
  ) {
    return null;
  }

  return { intentId };
}

async function markIntentFailed(
  intentId: string,
  failureCode: string,
  cleanupRequired: boolean,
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
          cleanupRequired,
        },
      });

    if (result.count !== 1) {
      console.error(
        "[document-finalize] Could not mark the upload intent failed.",
      );
      return false;
    }

    return true;
  } catch {
    console.error(
      "[document-finalize] Could not mark the upload intent failed.",
    );
    return false;
  }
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

export async function POST(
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

  const requestMetadata = parseFinalizeRequest(body);

  if (!requestMetadata) {
    return jsonError(
      400,
      "INVALID_REQUEST",
      "The request body must contain only a valid intentId.",
    );
  }

  const { organizationId, documentId } = await context.params;

  let intent: UploadIntent;

  try {
    intent = await prisma.$transaction(async (transaction) => {
      await authorizeOrganizationMembership(
        transaction,
        user.id,
        organizationId,
        ["OWNER", "ADMIN"],
      );

      const foundIntent =
        await transaction.documentUploadIntent.findUnique({
          where: {
            id: requestMetadata.intentId,
          },
          select: {
            id: true,
            organizationId: true,
            initiatedById: true,
            documentId: true,
            storageObjectPath: true,
            fileName: true,
            mimeType: true,
            sizeBytes: true,
            status: true,
            expiresAt: true,
          },
        });

      if (!foundIntent) {
        throw new UploadIntentCompletionError();
      }

      return foundIntent;
    });
  } catch (error) {
    if (error instanceof OrganizationAuthorizationError) {
      return jsonError(
        403,
        "FORBIDDEN",
        "You do not have permission to finalize uploads.",
      );
    }

    if (error instanceof UploadIntentCompletionError) {
      return jsonError(
        404,
        "UPLOAD_INTENT_NOT_FOUND",
        "The upload intent was not found.",
      );
    }

    console.error(
      "[document-finalize] Could not load the upload intent.",
    );
    return jsonError(
      500,
      "UPLOAD_INTENT_LOOKUP_FAILED",
      "The upload intent could not be loaded.",
    );
  }

  if (
    intent.organizationId !== organizationId ||
    intent.documentId !== documentId ||
    intent.initiatedById !== user.id
  ) {
    return jsonError(
      404,
      "UPLOAD_INTENT_NOT_FOUND",
      "The upload intent was not found.",
    );
  }

  if (intent.status === "FINALIZED") {
    try {
      const finalized = await findCommittedFinalization(
        intent.id,
        organizationId,
        user.id,
        documentId,
      );

      if (finalized) {
        return jsonFinalized(finalized);
      }
    } catch {
      console.error(
        "[document-finalize] Could not verify the committed finalization.",
      );
      return jsonError(
        500,
        "UPLOAD_FINALIZATION_LOOKUP_FAILED",
        "The existing finalization could not be verified.",
      );
    }

    return jsonError(
      409,
      "UPLOAD_INTENT_NOT_PENDING",
      "The upload intent cannot be finalized.",
    );
  }

  if (intent.status !== "PENDING") {
    return jsonError(
      409,
      "UPLOAD_INTENT_NOT_PENDING",
      "The upload intent cannot be finalized.",
    );
  }

  if (intent.expiresAt.getTime() <= Date.now()) {
    const markedFailed = await markIntentFailed(
      intent.id,
      "UPLOAD_INTENT_EXPIRED",
      false,
    );

    if (!markedFailed) {
      return jsonError(
        500,
        "UPLOAD_INTENT_FAILURE_UPDATE_FAILED",
        "The expired upload intent could not be updated.",
      );
    }

    return jsonError(
      409,
      "UPLOAD_INTENT_EXPIRED",
      "The upload intent has expired.",
    );
  }

  let validatedFile;

  try {
    validatedFile = validateDocumentFile({
      fileName: intent.fileName,
      mimeType: intent.mimeType,
      sizeBytes: intent.sizeBytes,
    });
  } catch (error) {
    if (error instanceof DocumentFileValidationError) {
      const markedFailed = await markIntentFailed(
        intent.id,
        "INVALID_INTENT_METADATA",
        true,
      );

      if (!markedFailed) {
        return jsonError(
          500,
          "UPLOAD_INTENT_FAILURE_UPDATE_FAILED",
          "The invalid upload intent could not be updated.",
        );
      }

      return jsonError(
        409,
        "INVALID_INTENT_METADATA",
        "The upload intent metadata is invalid.",
      );
    }

    console.error(
      "[document-finalize] Could not validate intent metadata.",
    );
    return jsonError(
      500,
      "INTENT_METADATA_VALIDATION_FAILED",
      "The upload intent metadata could not be validated.",
    );
  }

  try {
    await verifySupabaseStorageConfiguration();
  } catch {
    return jsonError(
      503,
      "STORAGE_CONFIGURATION_UNAVAILABLE",
      "Storage verification is currently unavailable.",
    );
  }

  let objectMetadata;

  try {
    objectMetadata = await getStorageObjectMetadata(
      intent.storageObjectPath,
    );
  } catch (error) {
    if (isMissingStorageObject(error)) {
      const markedFailed = await markIntentFailed(
        intent.id,
        "STORAGE_OBJECT_NOT_FOUND",
        false,
      );

      if (!markedFailed) {
        return jsonError(
          500,
          "UPLOAD_INTENT_FAILURE_UPDATE_FAILED",
          "The missing object state could not be recorded.",
        );
      }

      return jsonError(
        404,
        "STORAGE_OBJECT_NOT_FOUND",
        "The uploaded object was not found.",
      );
    }

    if (error instanceof SupabaseStorageConfigurationError) {
      return jsonError(
        503,
        "STORAGE_CONFIGURATION_UNAVAILABLE",
        "Storage verification is currently unavailable.",
      );
    }

    return jsonError(
      502,
      "STORAGE_METADATA_UNAVAILABLE",
      "The uploaded object could not be verified.",
    );
  }

  const verifiedSize = objectMetadata.size;

  if (
    verifiedSize === null ||
    verifiedSize !== intent.sizeBytes ||
    verifiedSize > MAX_DOCUMENT_FILE_SIZE_BYTES
  ) {
    const markedFailed = await markIntentFailed(
      intent.id,
      "STORAGE_SIZE_MISMATCH",
      true,
    );

    if (!markedFailed) {
      return jsonError(
        500,
        "UPLOAD_INTENT_FAILURE_UPDATE_FAILED",
        "The storage size mismatch could not be recorded.",
      );
    }

    return jsonError(
      409,
      "STORAGE_SIZE_MISMATCH",
      "The uploaded object size does not match the intent.",
    );
  }

  const actualContentType =
    objectMetadata.contentType?.trim().toLowerCase();

  if (
    !actualContentType ||
    actualContentType !== validatedFile.mimeType
  ) {
    const markedFailed = await markIntentFailed(
      intent.id,
      "STORAGE_CONTENT_TYPE_MISMATCH",
      true,
    );

    if (!markedFailed) {
      return jsonError(
        500,
        "UPLOAD_INTENT_FAILURE_UPDATE_FAILED",
        "The storage content mismatch could not be recorded.",
      );
    }

    return jsonError(
      409,
      "STORAGE_CONTENT_TYPE_MISMATCH",
      "The uploaded object content type does not match the intent.",
    );
  }

  try {
    await prisma.$transaction(async (transaction) => {
      await authorizeOrganizationMembership(
        transaction,
        user.id,
        organizationId,
        ["OWNER", "ADMIN"],
      );

      const now = new Date();

      const currentIntent =
        await transaction.documentUploadIntent.findFirst({
          where: {
            id: intent.id,
            organizationId,
            initiatedById: user.id,
            documentId,
            storageObjectPath: intent.storageObjectPath,
            status: "PENDING",
            expiresAt: {
              gt: now,
            },
          },
          select: {
            id: true,
          },
        });

      if (!currentIntent) {
        throw new UploadIntentCompletionError();
      }

      const document =
        await transaction.document.create({
          data: {
            id: documentId,
            organizationId,
            uploadedById: user.id,
            fileName: validatedFile.fileName,
            storageObjectPath: intent.storageObjectPath,
            mimeType: validatedFile.mimeType,
            sizeBytes: verifiedSize,
          },
          select: {
            id: true,
          },
        });

      const finalizedIntent =
        await transaction.documentUploadIntent.updateMany({
          where: {
            id: intent.id,
            organizationId,
            initiatedById: user.id,
            documentId,
            storageObjectPath: intent.storageObjectPath,
            status: "PENDING",
            finalizedDocumentId: null,
            expiresAt: {
              gt: now,
            },
          },
          data: {
            status: "FINALIZED",
            finalizedAt: now,
            finalizedDocumentId: document.id,
          },
        });

      if (finalizedIntent.count !== 1) {
        throw new UploadIntentCompletionError();
      }

      await transaction.auditEvent.create({
        data: {
          organizationId,
          actorId: user.id,
          action: "document.upload.completed",
          resourceType: "Document",
          resourceId: document.id,
          metadata: {
            documentId: document.id,
            intentId: intent.id,
            mimeType: validatedFile.mimeType,
            sizeBytes: verifiedSize,
          },
        },
      });
    });
  } catch (error) {
    const isFinalizationConflict =
      error instanceof UploadIntentCompletionError ||
      (error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002");

    if (isFinalizationConflict) {
      try {
        const finalized = await findCommittedFinalization(
          intent.id,
          organizationId,
          user.id,
          documentId,
        );

        if (finalized) {
          return jsonFinalized(finalized);
        }
      } catch {
        console.error(
          "[document-finalize] Could not verify the committed finalization.",
        );
        return jsonError(
          500,
          "UPLOAD_FINALIZATION_LOOKUP_FAILED",
          "The finalization result could not be verified.",
        );
      }

      return jsonError(
        409,
        "UPLOAD_INTENT_ALREADY_FINALIZED",
        "The upload intent cannot be finalized.",
      );
    }

    console.error(
      "[document-finalize] Could not finalize the upload intent.",
    );
    return jsonError(
      500,
      "UPLOAD_FINALIZATION_FAILED",
      "The upload could not be finalized.",
    );
  }

  return jsonFinalized({
    intentId: intent.id,
    documentId,
    status: "FINALIZED",
  });
}
