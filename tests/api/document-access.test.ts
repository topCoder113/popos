import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => {
  const transaction = {
    membership: { findUnique: vi.fn() },
    user: { findUnique: vi.fn() },
    document: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
    },
  };

  return {
    auth: vi.fn(),
    verifyStorage: vi.fn(),
    createSignedDownloadUrl: vi.fn(),
    prisma: {
      user: { findUnique: vi.fn() },
      $transaction: vi.fn(),
      auditEvent: { create: vi.fn() },
    },
    transaction,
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
    createSignedDownloadUrl: mocks.createSignedDownloadUrl,
    verifySupabaseStorageConfiguration: mocks.verifyStorage,
  };
});

import { GET as listDocuments } from "@/app/api/organizations/[organizationId]/documents/route";
import { GET as downloadDocument } from "@/app/api/organizations/[organizationId]/documents/[documentId]/download/route";
import { SupabaseStorageOperationError } from "@/lib/supabase-storage";

const organizationId = "org-1";
const userId = "user-1";
const firstDocumentId = `c${"0".repeat(23)}`;
const secondDocumentId = `c${"1".repeat(23)}`;
const uploadedAt = new Date("2026-12-20T12:00:00.000Z");
const storageObjectPath =
  `organizations/${organizationId}/documents/${firstDocumentId}/object-key`;

function documentRecord(
  id = firstDocumentId,
  timestamp = uploadedAt,
) {
  return {
    id,
    fileName: "report.pdf",
    mimeType: "application/pdf",
    sizeBytes: 120,
    uploadedAt: timestamp,
    uploadedBy: { name: "Uploader" },
    storageObjectPath,
  };
}

function listRequest(query = "") {
  return new NextRequest(
    `http://localhost/api/organizations/${organizationId}/documents${query}`,
  );
}

function downloadRequest(
  routeOrganizationId = organizationId,
  documentId = firstDocumentId,
) {
  return new NextRequest(
    `http://localhost/api/organizations/${routeOrganizationId}/documents/${documentId}/download`,
  );
}

function configureDefaults() {
  mocks.auth.mockResolvedValue({
    user: { email: "reader@example.test" },
  });
  mocks.prisma.user.findUnique.mockResolvedValue({ id: userId });
  mocks.prisma.$transaction.mockImplementation((operation) =>
    operation(mocks.transaction),
  );
  mocks.transaction.membership.findUnique.mockImplementation(
    async ({ where }) =>
      where.userId_organizationId.organizationId === organizationId
        ? { role: "OWNER", status: "ACTIVE" }
        : null,
  );
  mocks.transaction.user.findUnique.mockResolvedValue({ id: userId });
  mocks.transaction.document.findFirst.mockImplementation(
    async ({ where }) =>
      where.organizationId === organizationId &&
      where.id === firstDocumentId
        ? documentRecord()
        : null,
  );
  mocks.transaction.document.findMany.mockResolvedValue([
    documentRecord(),
  ]);
  mocks.prisma.auditEvent.create.mockResolvedValue({});
  mocks.verifyStorage.mockResolvedValue({});
  mocks.createSignedDownloadUrl.mockResolvedValue({
    signedUrl: "https://storage.example.test/signed-download",
    expiresAt: new Date(Date.now() + 120_000),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  configureDefaults();
});

describe("GET organization documents", () => {
  it.each(["OWNER", "ADMIN", "MEMBER"])(
    "allows an active %s to list documents",
    async (role) => {
      mocks.transaction.membership.findUnique.mockResolvedValue({
        role,
        status: "ACTIVE",
      });

      const response = await listDocuments(
        listRequest(),
        { params: Promise.resolve({ organizationId }) },
      );
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.documents).toEqual([
        {
          id: firstDocumentId,
          fileName: "report.pdf",
          mimeType: "application/pdf",
          sizeBytes: 120,
          uploadedAt: uploadedAt.toISOString(),
          uploader: { name: "Uploader" },
        },
      ]);
      expect(body.documents[0]).not.toHaveProperty("storageObjectPath");
      expect(mocks.transaction.document.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ organizationId }),
        }),
      );
    },
  );

  it("uses the cursor and page size to return the next page", async () => {
    mocks.transaction.document.findMany.mockResolvedValue([
      documentRecord(),
      documentRecord(secondDocumentId, new Date(uploadedAt.getTime() - 1)),
    ]);

    const firstResponse = await listDocuments(
      listRequest("?pageSize=1"),
      { params: Promise.resolve({ organizationId }) },
    );
    const firstBody = await firstResponse.json();
    const cursor = firstBody.pagination.nextCursor as string;

    expect(firstBody.documents).toHaveLength(1);
    expect(firstBody.pagination).toMatchObject({
      pageSize: 1,
      hasNextPage: true,
    });
    expect(cursor).toBeTruthy();

    mocks.transaction.document.findFirst.mockResolvedValue({
      uploadedAt,
    });
    mocks.transaction.document.findMany.mockResolvedValue([
      documentRecord(secondDocumentId, new Date(uploadedAt.getTime() - 1)),
    ]);

    const secondResponse = await listDocuments(
      listRequest(`?pageSize=1&cursor=${encodeURIComponent(cursor)}`),
      { params: Promise.resolve({ organizationId }) },
    );
    const secondBody = await secondResponse.json();

    expect(secondResponse.status).toBe(200);
    expect(secondBody.documents[0].id).toBe(secondDocumentId);
    expect(secondBody.pagination.hasNextPage).toBe(false);
    expect(
      mocks.transaction.document.findMany.mock.calls[1][0],
    ).toMatchObject({
      where: expect.objectContaining({ organizationId }),
      take: 2,
      skip: 1,
    });
  });

  it.each([
    "?pageSize=0",
    "?pageSize=101",
    "?pageSize=1&pageSize=2",
    "?unknown=x",
    "?cursor=not-a-cursor",
  ])("rejects invalid pagination: %s", async (query) => {
    const response = await listDocuments(
      listRequest(query),
      { params: Promise.resolve({ organizationId }) },
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.code).toBe("INVALID_PAGINATION");
    expect(mocks.prisma.$transaction).not.toHaveBeenCalled();
  });

  it("rejects a cursor that does not reference a document in the organization", async () => {
    const cursor = Buffer.from(
      JSON.stringify({
        version: 1,
        uploadedAt: uploadedAt.toISOString(),
        id: firstDocumentId,
      }),
    ).toString("base64url");
    mocks.transaction.document.findFirst.mockResolvedValue(null);

    const response = await listDocuments(
      listRequest(`?cursor=${cursor}`),
      { params: Promise.resolve({ organizationId }) },
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.code).toBe("INVALID_CURSOR");
    expect(mocks.transaction.document.findMany).not.toHaveBeenCalled();
  });

  it("rejects an unrelated organization and does not query its documents", async () => {
    const response = await listDocuments(
      listRequest(),
      { params: Promise.resolve({ organizationId: "org-other" }) },
    );

    expect(response.status).toBe(403);
    expect(mocks.transaction.document.findMany).not.toHaveBeenCalled();
  });

  it("rejects unauthenticated requests", async () => {
    mocks.auth.mockResolvedValue(null);

    const response = await listDocuments(
      listRequest(),
      { params: Promise.resolve({ organizationId }) },
    );

    expect(response.status).toBe(401);
    expect(mocks.prisma.$transaction).not.toHaveBeenCalled();
  });
});

describe("GET document download", () => {
  it.each(["OWNER", "ADMIN", "MEMBER"])(
    "allows an active %s to request an authorized download",
    async (role) => {
      mocks.transaction.membership.findUnique.mockResolvedValue({
        role,
        status: "ACTIVE",
      });

      const response = await downloadDocument(
        downloadRequest(),
        {
          params: Promise.resolve({
            organizationId,
            documentId: firstDocumentId,
          }),
        },
      );
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body).toMatchObject({
        documentId: firstDocumentId,
        signedDownloadUrl:
          "https://storage.example.test/signed-download",
        expiresAt: expect.any(String),
      });
      expect(body).not.toHaveProperty("storageObjectPath");
      expect(mocks.createSignedDownloadUrl).toHaveBeenCalledWith(
        storageObjectPath,
      );
      expect(mocks.prisma.auditEvent.create).toHaveBeenCalled();
    },
  );

  it("does not sign an object for an unrelated organization", async () => {
    const response = await downloadDocument(
      downloadRequest("org-other", firstDocumentId),
      {
        params: Promise.resolve({
          organizationId: "org-other",
          documentId: firstDocumentId,
        }),
      },
    );

    expect(response.status).toBe(403);
    expect(mocks.transaction.document.findFirst).not.toHaveBeenCalled();
    expect(mocks.createSignedDownloadUrl).not.toHaveBeenCalled();
  });

  it.each(["not-a-document-id", "c99999999999999999999999"])(
    "does not sign a missing or invalid document identifier",
    async (documentId) => {
      const response = await downloadDocument(
        downloadRequest(organizationId, documentId),
        {
          params: Promise.resolve({
            organizationId,
            documentId,
          }),
        },
      );
      const body = await response.json();

      expect(response.status).toBe(404);
      expect(body.code).toBe("DOCUMENT_NOT_FOUND");
      expect(mocks.createSignedDownloadUrl).not.toHaveBeenCalled();
    },
  );

  it("rechecks membership before creating a signed URL", async () => {
    mocks.transaction.membership.findUnique
      .mockResolvedValueOnce({ role: "OWNER", status: "ACTIVE" })
      .mockResolvedValueOnce(null);

    const response = await downloadDocument(
      downloadRequest(),
      {
        params: Promise.resolve({
          organizationId,
          documentId: firstDocumentId,
        }),
      },
    );

    expect(response.status).toBe(403);
    expect(mocks.createSignedDownloadUrl).not.toHaveBeenCalled();
  });

  it("maps a missing Storage object to a safe not-found response", async () => {
    mocks.createSignedDownloadUrl.mockRejectedValue(
      new SupabaseStorageOperationError(
        "Object missing",
        "NoSuchKey",
      ),
    );

    const response = await downloadDocument(
      downloadRequest(),
      {
        params: Promise.resolve({
          organizationId,
          documentId: firstDocumentId,
        }),
      },
    );
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body).toEqual({
      error: "The document was not found.",
      code: "STORAGE_OBJECT_NOT_FOUND",
    });
  });

  it("does not expose database failures", async () => {
    mocks.prisma.user.findUnique.mockRejectedValue(
      new Error("private-database-detail"),
    );

    const response = await downloadDocument(
      downloadRequest(),
      {
        params: Promise.resolve({
          organizationId,
          documentId: firstDocumentId,
        }),
      },
    );
    const body = await response.text();

    expect(response.status).toBe(500);
    expect(body).not.toContain("private-database-detail");
    expect(mocks.createSignedDownloadUrl).not.toHaveBeenCalled();
  });
});
