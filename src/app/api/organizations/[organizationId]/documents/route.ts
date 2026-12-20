import "server-only";

import type { Session } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  authorizeOrganizationMembership,
  OrganizationAuthorizationError,
} from "@/lib/organization-authorization";
import { prisma } from "@/lib/prisma";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store",
};

const DEFAULT_PAGE_SIZE = 25;
const MAX_PAGE_SIZE = 100;
const MAX_CURSOR_LENGTH = 2048;
const DOCUMENT_ID_PATTERN = /^c[0-9a-z]{23}$/;

type Pagination = {
  pageSize: number;
  cursor: DocumentCursor | null;
};

type DocumentCursor = {
  uploadedAt: Date;
  id: string;
};

class PaginationValidationError extends Error {}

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

function parsePageSize(
  value: string,
) {
  if (!/^[1-9]\d*$/.test(value)) {
    throw new PaginationValidationError();
  }

  const parsed = Number(value);

  if (
    !Number.isSafeInteger(parsed) ||
    parsed > MAX_PAGE_SIZE
  ) {
    throw new PaginationValidationError();
  }

  return parsed;
}

function encodeCursor(
  uploadedAt: Date,
  id: string,
) {
  return Buffer.from(
    JSON.stringify({
      version: 1,
      uploadedAt: uploadedAt.toISOString(),
      id,
    }),
    "utf8",
  ).toString("base64url");
}

function decodeCursor(value: string): DocumentCursor {
  if (
    value.length === 0 ||
    value.length > MAX_CURSOR_LENGTH ||
    !/^[A-Za-z0-9_-]+$/.test(value)
  ) {
    throw new PaginationValidationError();
  }

  let decodedBytes: Buffer;
  let decoded: unknown;

  try {
    decodedBytes = Buffer.from(value, "base64url");

    if (
      decodedBytes.toString("base64url") !== value
    ) {
      throw new PaginationValidationError();
    }

    decoded = JSON.parse(
      decodedBytes.toString("utf8"),
    );
  } catch {
    throw new PaginationValidationError();
  }

  if (
    typeof decoded !== "object" ||
    decoded === null ||
    Array.isArray(decoded)
  ) {
    throw new PaginationValidationError();
  }

  const record = decoded as Record<string, unknown>;
  const keys = Object.keys(record);

  if (
    keys.length !== 3 ||
    !keys.includes("version") ||
    !keys.includes("uploadedAt") ||
    !keys.includes("id") ||
    record.version !== 1 ||
    typeof record.uploadedAt !== "string" ||
    typeof record.id !== "string" ||
    !DOCUMENT_ID_PATTERN.test(record.id)
  ) {
    throw new PaginationValidationError();
  }

  const uploadedAt = new Date(record.uploadedAt);

  if (
    Number.isNaN(uploadedAt.getTime()) ||
    uploadedAt.toISOString() !== record.uploadedAt
  ) {
    throw new PaginationValidationError();
  }

  return {
    uploadedAt,
    id: record.id,
  };
}

function parsePagination(
  request: NextRequest,
): Pagination {
  const searchParams = request.nextUrl.searchParams;
  const keys = [...new Set(searchParams.keys())];

  if (
    keys.some((key) => key !== "cursor" && key !== "pageSize") ||
    keys.some((key) => searchParams.getAll(key).length !== 1)
  ) {
    throw new PaginationValidationError();
  }

  const cursorValue = searchParams.get("cursor");
  const pageSizeValue = searchParams.get("pageSize");

  return {
    cursor: cursorValue !== null
      ? decodeCursor(cursorValue)
      : null,
    pageSize: pageSizeValue !== null
      ? parsePageSize(pageSizeValue)
      : DEFAULT_PAGE_SIZE,
  };
}

export async function GET(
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

  let pagination: Pagination;

  try {
    pagination = parsePagination(request);
  } catch {
    return jsonError(
      400,
      "INVALID_PAGINATION",
      "The pagination parameters are invalid.",
    );
  }

  const { organizationId } = await context.params;

  try {
    const result = await prisma.$transaction(async (transaction) => {
      await authorizeOrganizationMembership(
        transaction,
        user.id,
        organizationId,
        ["OWNER", "ADMIN", "MEMBER"],
      );

      let cursorDocument:
        | { uploadedAt: Date }
        | null = null;

      if (pagination.cursor) {
        cursorDocument =
          await transaction.document.findFirst({
            where: {
              id: pagination.cursor.id,
              organizationId,
              deletedAt: null,
              uploadedAt: pagination.cursor.uploadedAt,
            },
            select: {
              uploadedAt: true,
            },
          });

        if (!cursorDocument) {
          throw new PaginationValidationError();
        }
      }

      const documents =
        await transaction.document.findMany({
          where: {
            organizationId,
            deletedAt: null,
            ...(pagination.cursor
              ? {
                  OR: [
                    {
                      uploadedAt: {
                        lt: pagination.cursor.uploadedAt,
                      },
                    },
                    {
                      uploadedAt:
                        pagination.cursor.uploadedAt,
                      id: {
                        lt: pagination.cursor.id,
                      },
                    },
                  ],
                }
              : {}),
          },
          orderBy: [
            { uploadedAt: "desc" },
            { id: "desc" },
          ],
          ...(pagination.cursor
            ? {
                cursor: {
                  id: pagination.cursor.id,
                },
                skip: 1,
              }
            : {}),
          take: pagination.pageSize + 1,
          select: {
            id: true,
            fileName: true,
            mimeType: true,
            sizeBytes: true,
            uploadedAt: true,
            uploadedBy: {
              select: {
                name: true,
              },
            },
          },
        });

      return documents;
    });

    const hasNextPage = result.length > pagination.pageSize;
    const documents = result.slice(0, pagination.pageSize);
    const lastDocument = documents.at(-1);
    const nextCursor =
      hasNextPage && lastDocument
        ? encodeCursor(
            lastDocument.uploadedAt,
            lastDocument.id,
          )
        : null;

    return NextResponse.json(
      {
        documents: documents.map((document) => ({
          id: document.id,
          fileName: document.fileName,
          mimeType: document.mimeType,
          sizeBytes: document.sizeBytes,
          uploadedAt: document.uploadedAt.toISOString(),
          uploader: document.uploadedBy.name
            ? { name: document.uploadedBy.name }
            : null,
        })),
        pagination: {
          pageSize: pagination.pageSize,
          hasNextPage,
          nextCursor,
        },
      },
      {
        status: 200,
        headers: NO_CACHE_HEADERS,
      },
    );
  } catch (error) {
    if (error instanceof PaginationValidationError) {
      return jsonError(
        400,
        "INVALID_CURSOR",
        "The pagination cursor is invalid.",
      );
    }

    if (error instanceof OrganizationAuthorizationError) {
      return jsonError(
        403,
        "FORBIDDEN",
        "You do not have permission to list documents.",
      );
    }

    console.error(
      "[document-list] Could not list organization documents.",
    );
    return jsonError(
      500,
      "DOCUMENT_LIST_FAILED",
      "Documents could not be listed.",
    );
  }
}
