import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const intentId = "11111111-1111-4111-8111-111111111111";
const organizationId = "org-1";
const userId = "user-1";
const documentId = "doc-1";
const objectPath =
  "organizations/org-1/documents/doc-1/object-key";

const mocks = vi.hoisted(() => {
  const state: {
    intent: Record<string, unknown> | null;
    documents: Record<string, unknown>[];
  } = {
    intent: null,
    documents: [],
  };
  const transaction = {
    membership: { findUnique: vi.fn() },
    documentUploadIntent: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      updateMany: vi.fn(),
    },
    document: { create: vi.fn() },
    auditEvent: { create: vi.fn() },
  };

  return {
    auth: vi.fn(),
    verifyStorage: vi.fn(),
    getStorageObjectMetadata: vi.fn(),
    state,
    transaction,
    prisma: {
      user: { findUnique: vi.fn() },
      $transaction: vi.fn(),
      documentUploadIntent: {
        findUnique: vi.fn(),
        updateMany: vi.fn(),
      },
    },
  };
});

vi.mock("server-only", () => ({}));
vi.mock("@/auth", () => ({ auth: mocks.auth }));
vi.mock("@/lib/prisma", () => ({ prisma: mocks.prisma }));
vi.mock("@/lib/supabase-storage", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/supabase-storage")>();

  return {
    ...actual,
    getStorageObjectMetadata: mocks.getStorageObjectMetadata,
    verifySupabaseStorageConfiguration: mocks.verifyStorage,
  };
});

import { Prisma } from "@/generated/prisma/client";
import { POST } from "@/app/api/organizations/[organizationId]/documents/[documentId]/finalize/route";
import { SupabaseStorageOperationError } from "@/lib/supabase-storage";

function pendingIntent(overrides: Record<string, unknown> = {}) {
  return {
    id: intentId,
    organizationId,
    initiatedById: userId,
    documentId,
    storageObjectPath: objectPath,
    fileName: "report.pdf",
    mimeType: "application/pdf",
    sizeBytes: 120,
    status: "PENDING",
    expiresAt: new Date(Date.now() + 60_000),
    finalizedDocumentId: null,
    finalizedAt: null,
    ...overrides,
  };
}

function makeDocument(overrides: Record<string, unknown> = {}) {
  return {
    id: documentId,
    organizationId,
    uploadedById: userId,
    storageObjectPath: objectPath,
    fileName: "report.pdf",
    mimeType: "application/pdf",
    sizeBytes: 120,
    ...overrides,
  };
}

function makeRequest(
  body: unknown = { intentId },
  routeOrganizationId = organizationId,
  routeDocumentId = documentId,
) {
  return new NextRequest(
    `http://localhost/api/organizations/${routeOrganizationId}/documents/${routeDocumentId}/finalize`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  );
}

function makeContext(
  routeOrganizationId = organizationId,
  routeDocumentId = documentId,
) {
  return {
    params: Promise.resolve({
      organizationId: routeOrganizationId,
      documentId: routeDocumentId,
    }),
  };
}

function configureDefaults() {
  mocks.state.intent = pendingIntent();
  mocks.state.documents = [];
  mocks.auth.mockResolvedValue({
    user: { email: "uploader@example.test" },
  });
  mocks.prisma.user.findUnique.mockResolvedValue({ id: userId });
  mocks.prisma.$transaction.mockImplementation(async (operation) => {
    const intentBefore = mocks.state.intent
      ? { ...mocks.state.intent }
      : null;
    const documentsBefore = [...mocks.state.documents];

    try {
      return await operation(mocks.transaction);
    } catch (error) {
      mocks.state.intent = intentBefore;
      mocks.state.documents = documentsBefore;
      throw error;
    }
  });
  mocks.transaction.membership.findUnique.mockResolvedValue({
    role: "OWNER",
    status: "ACTIVE",
  });
  mocks.transaction.documentUploadIntent.findUnique.mockImplementation(
    async () => mocks.state.intent,
  );
  mocks.transaction.documentUploadIntent.findFirst.mockImplementation(
    async () =>
      mocks.state.intent?.status === "PENDING"
        ? { id: intentId }
        : null,
  );
  mocks.transaction.document.create.mockImplementation(
    async ({ data }) => {
      const document = {
        ...data,
        uploadedAt: new Date(),
      };
      mocks.state.documents.push(document);
      return { id: data.id };
    },
  );
  mocks.transaction.documentUploadIntent.updateMany.mockImplementation(
    async ({ where, data }) => {
      const current = mocks.state.intent;

      if (
        !current ||
        current.id !== where.id ||
        current.status !== where.status ||
        current.finalizedDocumentId !== where.finalizedDocumentId
      ) {
        return { count: 0 };
      }

      Object.assign(current, data);
      return { count: 1 };
    },
  );
  mocks.transaction.auditEvent.create.mockResolvedValue({});
  mocks.prisma.documentUploadIntent.findUnique.mockImplementation(
    async () => {
      const current = mocks.state.intent;

      if (!current) {
        return null;
      }

      return {
        ...current,
        document:
          mocks.state.documents.find(
            (document) => document.id === current.documentId,
          ) ?? null,
      };
    },
  );
  mocks.prisma.documentUploadIntent.updateMany.mockImplementation(
    async ({ where, data }) => {
      const current = mocks.state.intent;

      if (
        !current ||
        current.id !== where.id ||
        current.status !== where.status
      ) {
        return { count: 0 };
      }

      Object.assign(current, data);
      return { count: 1 };
    },
  );
  mocks.verifyStorage.mockResolvedValue({});
  mocks.getStorageObjectMetadata.mockResolvedValue({
    size: 120,
    contentType: "application/pdf",
    lastModified: new Date(),
  });
}

async function finalize(
  body: unknown = { intentId },
  routeOrganizationId = organizationId,
  routeDocumentId = documentId,
) {
  return POST(
    makeRequest(body, routeOrganizationId, routeDocumentId),
    makeContext(routeOrganizationId, routeDocumentId),
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  configureDefaults();
});

describe("POST document finalization", () => {
  it("creates a document and finalizes its matching intent", async () => {
    const response = await finalize();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({
      intentId,
      documentId,
      status: "FINALIZED",
    });
    expect(mocks.getStorageObjectMetadata).toHaveBeenCalledWith(
      objectPath,
    );
    expect(mocks.state.intent).toMatchObject({
      status: "FINALIZED",
      finalizedDocumentId: documentId,
      organizationId,
      initiatedById: userId,
    });
    expect(mocks.state.documents).toEqual([
      expect.objectContaining({
        id: documentId,
        organizationId,
        uploadedById: userId,
        storageObjectPath: objectPath,
        fileName: "report.pdf",
        mimeType: "application/pdf",
        sizeBytes: 120,
      }),
    ]);
  });

  it("allows an ADMIN but rejects a MEMBER from finalizing", async () => {
    mocks.transaction.membership.findUnique.mockResolvedValue({
      role: "ADMIN",
      status: "ACTIVE",
    });

    const adminResponse = await finalize();
    expect(adminResponse.status).toBe(200);

    vi.clearAllMocks();
    configureDefaults();
    mocks.transaction.membership.findUnique.mockResolvedValue({
      role: "MEMBER",
      status: "ACTIVE",
    });

    const memberResponse = await finalize();
    const body = await memberResponse.json();

    expect(memberResponse.status).toBe(403);
    expect(body.code).toBe("FORBIDDEN");
    expect(mocks.verifyStorage).not.toHaveBeenCalled();
    expect(mocks.state.documents).toHaveLength(0);
  });

  it("rejects unauthenticated finalization", async () => {
    mocks.auth.mockResolvedValue(null);

    const response = await finalize();

    expect(response.status).toBe(401);
    expect(mocks.prisma.$transaction).not.toHaveBeenCalled();
    expect(mocks.verifyStorage).not.toHaveBeenCalled();
  });

  it("returns the existing result on a repeated request without creating another document", async () => {
    const first = await finalize();
    const firstBody = await first.json();
    const second = await finalize();
    const secondBody = await second.json();

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(secondBody).toEqual(firstBody);
    expect(mocks.state.documents).toHaveLength(1);
    expect(mocks.transaction.document.create).toHaveBeenCalledTimes(1);
    expect(mocks.prisma.documentUploadIntent.findUnique).toHaveBeenCalled();
  });

  it("recovers a committed matching result after a uniqueness conflict", async () => {
    const conflict = new Prisma.PrismaClientKnownRequestError(
      "Unique constraint conflict",
      {
        code: "P2002",
        clientVersion: "test",
      },
    );
    const realTransaction = mocks.prisma.$transaction.getMockImplementation();
    let transactionCall = 0;
    mocks.prisma.$transaction.mockImplementation(async (operation) => {
      transactionCall += 1;

      if (transactionCall === 1) {
        return operation(mocks.transaction);
      }

      if (transactionCall === 2) {
        mocks.state.intent = {
          ...pendingIntent(),
          status: "FINALIZED",
          finalizedDocumentId: documentId,
          finalizedAt: new Date(),
        };
        mocks.state.documents = [makeDocument()];
        throw conflict;
      }

      return realTransaction?.(operation);
    });

    const response = await finalize();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({
      intentId,
      documentId,
      status: "FINALIZED",
    });
    expect(mocks.state.documents).toHaveLength(1);
  });

  it("rejects unknown, mismatched organization, document, or initiator intents", async () => {
    mocks.state.intent = null;
    const unknown = await finalize();
    expect(unknown.status).toBe(404);

    mocks.state.intent = pendingIntent();
    const wrongOrganization = await finalize(
      { intentId },
      "org-2",
      documentId,
    );
    expect(wrongOrganization.status).toBe(404);

    const wrongDocument = await finalize(
      { intentId },
      organizationId,
      "doc-other",
    );
    expect(wrongDocument.status).toBe(404);

    mocks.state.intent = pendingIntent({ initiatedById: "user-other" });
    const wrongInitiator = await finalize();
    expect(wrongInitiator.status).toBe(404);

    expect(mocks.verifyStorage).not.toHaveBeenCalled();
  });

  it.each(["FAILED", "CANCELLED"])(
    "rejects an intent in the %s state",
    async (status) => {
      mocks.state.intent = pendingIntent({ status });

      const response = await finalize();

      expect(response.status).toBe(409);
      expect(mocks.verifyStorage).not.toHaveBeenCalled();
    },
  );

  it("marks an expired pending intent failed without finalizing it", async () => {
    mocks.state.intent = pendingIntent({
      expiresAt: new Date(Date.now() - 1),
    });

    const response = await finalize();
    const body = await response.json();

    expect(response.status).toBe(409);
    expect(body.code).toBe("UPLOAD_INTENT_EXPIRED");
    expect(mocks.state.intent).toMatchObject({
      status: "FAILED",
      failureCode: "UPLOAD_INTENT_EXPIRED",
      cleanupRequired: false,
    });
    expect(mocks.verifyStorage).not.toHaveBeenCalled();
  });

  it("rejects invalid intent metadata and marks it for cleanup", async () => {
    mocks.state.intent = pendingIntent({ fileName: "payload.exe" });

    const response = await finalize();
    const body = await response.json();

    expect(response.status).toBe(409);
    expect(body.code).toBe("INVALID_INTENT_METADATA");
    expect(mocks.state.intent).toMatchObject({
      status: "FAILED",
      cleanupRequired: true,
    });
  });

  it("rejects a missing Storage object and does not finalize the intent", async () => {
    mocks.getStorageObjectMetadata.mockRejectedValue(
      new SupabaseStorageOperationError(
        "Object missing",
        "NoSuchKey",
      ),
    );

    const response = await finalize();
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.code).toBe("STORAGE_OBJECT_NOT_FOUND");
    expect(mocks.state.intent).toMatchObject({
      status: "FAILED",
      failureCode: "STORAGE_OBJECT_NOT_FOUND",
      cleanupRequired: false,
    });
    expect(mocks.state.documents).toHaveLength(0);
  });

  it.each([
    [{ size: 121, contentType: "application/pdf" }, "STORAGE_SIZE_MISMATCH"],
    [{ size: 120, contentType: "image/png" }, "STORAGE_CONTENT_TYPE_MISMATCH"],
  ])("rejects mismatched Storage metadata", async (metadata, code) => {
    mocks.getStorageObjectMetadata.mockResolvedValue({
      ...metadata,
      lastModified: null,
    });

    const response = await finalize();
    const body = await response.json();

    expect(response.status).toBe(409);
    expect(body.code).toBe(code);
    expect(mocks.state.intent).toMatchObject({
      status: "FAILED",
      cleanupRequired: true,
    });
    expect(mocks.state.documents).toHaveLength(0);
  });

  it("does not finalize an intent when Storage verification fails unexpectedly", async () => {
    mocks.getStorageObjectMetadata.mockRejectedValue(
      new Error("private-storage-detail"),
    );

    const response = await finalize();
    const body = await response.text();

    expect(response.status).toBe(502);
    expect(body).not.toContain("private-storage-detail");
    expect(mocks.state.intent).toMatchObject({ status: "PENDING" });
    expect(mocks.state.documents).toHaveLength(0);
  });

  it("does not report success when the database transaction fails", async () => {
    mocks.transaction.document.create.mockRejectedValue(
      new Error("private-database-detail"),
    );

    const response = await finalize();
    const body = await response.text();

    expect(response.status).toBe(500);
    expect(body).not.toContain("private-database-detail");
    expect(mocks.state.intent).toMatchObject({ status: "PENDING" });
    expect(mocks.state.documents).toHaveLength(0);
  });

  it("does not report an inconsistent finalized intent as successful", async () => {
    mocks.state.intent = pendingIntent({
      status: "FINALIZED",
      finalizedDocumentId: "different-document",
      finalizedAt: new Date(),
    });

    const response = await finalize();
    const body = await response.json();

    expect(response.status).toBe(409);
    expect(body.code).toBe("UPLOAD_INTENT_NOT_PENDING");
    expect(mocks.state.documents).toHaveLength(0);
  });

  it("rejects malformed finalize request bodies", async () => {
    const response = await finalize({ intentId: "not-a-uuid" });
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.code).toBe("INVALID_REQUEST");
    expect(mocks.prisma.$transaction).not.toHaveBeenCalled();
  });
});
