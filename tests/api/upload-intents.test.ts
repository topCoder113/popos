import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => {
  const transaction = {
    membership: { findUnique: vi.fn() },
    documentUploadIntent: {
      create: vi.fn(),
      updateMany: vi.fn(),
    },
    auditEvent: { create: vi.fn() },
  };

  return {
    auth: vi.fn(),
    verifyStorage: vi.fn(),
    createSignedUploadUrl: vi.fn(),
    prisma: {
      user: { findUnique: vi.fn() },
      $transaction: vi.fn(),
      documentUploadIntent: { updateMany: vi.fn() },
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
    createSignedUploadUrl: mocks.createSignedUploadUrl,
    verifySupabaseStorageConfiguration: mocks.verifyStorage,
  };
});

import { POST } from "@/app/api/organizations/[organizationId]/documents/upload-intents/route";
import { MAX_DOCUMENT_FILE_SIZE_BYTES } from "@/lib/document-file-validation";

const context = {
  params: Promise.resolve({ organizationId: "org-1" }),
};

function makeRequest(body: unknown) {
  return new NextRequest(
    "http://localhost/api/organizations/org-1/documents/upload-intents",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  );
}

function validBody() {
  return {
    fileName: " Quarterly.pdf ",
    mimeType: "application/pdf",
    sizeBytes: 120,
  };
}

function configureDefaults() {
  mocks.auth.mockResolvedValue({
    user: { email: "uploader@example.test" },
  });
  mocks.prisma.user.findUnique.mockResolvedValue({ id: "user-1" });
  mocks.prisma.$transaction.mockImplementation((operation) =>
    operation(mocks.transaction),
  );
  mocks.transaction.membership.findUnique.mockResolvedValue({
    role: "OWNER",
    status: "ACTIVE",
  });
  mocks.transaction.documentUploadIntent.create.mockImplementation(
    ({ data }) => ({
      id: data.id,
      documentId: data.documentId,
    }),
  );
  mocks.transaction.documentUploadIntent.updateMany.mockResolvedValue({
    count: 1,
  });
  mocks.transaction.auditEvent.create.mockResolvedValue({});
  mocks.prisma.documentUploadIntent.updateMany.mockResolvedValue({
    count: 1,
  });
  mocks.verifyStorage.mockResolvedValue({});
  mocks.createSignedUploadUrl.mockImplementation(async (objectPath) => ({
    signedUrl: "https://storage.example.test/signed-upload",
    token: "test-upload-token",
    objectPath,
    expiresAt: new Date(Date.now() + 300_000),
  }));
}

beforeEach(() => {
  vi.clearAllMocks();
  configureDefaults();
});

describe("POST upload-intents", () => {
  it.each(["OWNER", "ADMIN"])(
    "allows an active %s to create an upload intent",
    async (role) => {
      mocks.transaction.membership.findUnique.mockResolvedValue({
        role,
        status: "ACTIVE",
      });

      const response = await POST(makeRequest(validBody()), context);
      const body = await response.json();
      const created =
        mocks.transaction.documentUploadIntent.create.mock.calls[0][0]
          .data;

      expect(response.status).toBe(200);
      expect(body).toMatchObject({
        intentId: expect.any(String),
        documentId: expect.any(String),
        signedUploadUrl: "https://storage.example.test/signed-upload",
        uploadToken: "test-upload-token",
        expiresAt: expect.any(String),
      });
      expect(created).toMatchObject({
        organizationId: "org-1",
        initiatedById: "user-1",
        fileName: "Quarterly.pdf",
        mimeType: "application/pdf",
        sizeBytes: 120,
        status: "PENDING",
        cleanupRequired: false,
      });
      expect(created.storageObjectPath).toMatch(
        /^organizations\/org-1\/documents\/[^/]+\/[^/]+$/,
      );
      expect(mocks.transaction.auditEvent.create).toHaveBeenCalled();
    },
  );

  it.each([
    ["MEMBER", "ACTIVE"],
    ["OWNER", "SUSPENDED"],
  ])("rejects a %s with %s membership", async (role, status) => {
    mocks.transaction.membership.findUnique.mockResolvedValue({
      role,
      status,
    });

    const response = await POST(makeRequest(validBody()), context);
    const body = await response.json();

    expect(response.status).toBe(403);
    expect(body).toEqual({
      error: "You do not have permission to initiate uploads.",
      code: "FORBIDDEN",
    });
    expect(
      mocks.transaction.documentUploadIntent.create,
    ).not.toHaveBeenCalled();
    expect(mocks.createSignedUploadUrl).not.toHaveBeenCalled();
  });

  it("rejects an organization with no active membership", async () => {
    mocks.transaction.membership.findUnique.mockResolvedValue(null);

    const response = await POST(makeRequest(validBody()), context);

    expect(response.status).toBe(403);
    expect(
      mocks.transaction.documentUploadIntent.create,
    ).not.toHaveBeenCalled();
  });

  it("rejects unauthenticated requests before looking up an account", async () => {
    mocks.auth.mockResolvedValue(null);

    const response = await POST(makeRequest(validBody()), context);

    expect(response.status).toBe(401);
    expect(mocks.prisma.user.findUnique).not.toHaveBeenCalled();
    expect(mocks.prisma.$transaction).not.toHaveBeenCalled();
  });

  it("does not expose authentication dependency errors", async () => {
    mocks.auth.mockRejectedValue(
      new Error("private-auth-provider-detail"),
    );

    const response = await POST(makeRequest(validBody()), context);
    const body = await response.text();

    expect(response.status).toBe(500);
    expect(body).not.toContain("private-auth-provider-detail");
  });

  it("rejects a session whose account cannot be resolved", async () => {
    mocks.prisma.user.findUnique.mockResolvedValue(null);

    const response = await POST(makeRequest(validBody()), context);

    expect(response.status).toBe(401);
    expect(mocks.prisma.$transaction).not.toHaveBeenCalled();
  });

  it.each([
    ["missing body", null, "INVALID_REQUEST"],
    [
      "unexpected field",
      { ...validBody(), unexpected: true },
      "INVALID_REQUEST",
    ],
    [
      "unsupported extension",
      { ...validBody(), fileName: "payload.exe" },
      "INVALID_FILE_METADATA",
    ],
    [
      "mismatched MIME type",
      { ...validBody(), mimeType: "image/png" },
      "INVALID_FILE_METADATA",
    ],
    [
      "oversized file",
      {
        ...validBody(),
        sizeBytes: MAX_DOCUMENT_FILE_SIZE_BYTES + 1,
      },
      "INVALID_FILE_METADATA",
    ],
  ])(
    "rejects %s metadata with the expected error code",
    async (_name, body, code) => {
      const response = await POST(makeRequest(body), context);
      const responseBody = await response.json();

      expect(response.status).toBe(400);
      expect(responseBody.code).toBe(code);
      expect(
        mocks.transaction.documentUploadIntent.create,
      ).not.toHaveBeenCalled();
    },
  );

  it("rejects an invalid organization path before database writes", async () => {
    const invalidContext = {
      params: Promise.resolve({ organizationId: "org/other" }),
    };

    const response = await POST(
      makeRequest(validBody()),
      invalidContext,
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.code).toBe("INVALID_ORGANIZATION");
    expect(mocks.prisma.$transaction).not.toHaveBeenCalled();
  });

  it("marks the intent failed and returns a safe response when Storage is unavailable", async () => {
    mocks.createSignedUploadUrl.mockRejectedValue(
      new Error("private-storage-detail"),
    );

    const response = await POST(makeRequest(validBody()), context);
    const body = await response.text();

    expect(response.status).toBe(502);
    expect(body).not.toContain("private-storage-detail");
    expect(mocks.prisma.documentUploadIntent.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ status: "PENDING" }),
        data: expect.objectContaining({
          status: "FAILED",
          failureCode: "SIGNED_UPLOAD_URL_FAILED",
        }),
      }),
    );
  });
});
