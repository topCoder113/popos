import { beforeEach, describe, expect, it, vi } from "vitest";

const { updateMany } = vi.hoisted(() => ({
  updateMany: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    documentUploadIntent: { updateMany },
  },
}));

import {
  recoverExpiredPendingDocumentUploadIntents,
  STALE_PENDING_INTENT_FAILURE_CODE,
} from "@/lib/document-upload-intent-recovery";

describe("recoverExpiredPendingDocumentUploadIntents", () => {
  beforeEach(() => {
    updateMany.mockReset();
  });

  it("fails only expired pending intents and marks them for cleanup", async () => {
    const now = new Date("2026-12-22T12:00:00.000Z");
    updateMany.mockResolvedValue({ count: 2 });

    await expect(
      recoverExpiredPendingDocumentUploadIntents(now),
    ).resolves.toBe(2);

    expect(updateMany).toHaveBeenCalledWith({
      where: {
        status: "PENDING",
        expiresAt: { lte: now },
      },
      data: {
        status: "FAILED",
        failureCode: STALE_PENDING_INTENT_FAILURE_CODE,
        cleanupRequired: true,
      },
    });
  });

  it("returns zero when no eligible intents are changed", async () => {
    updateMany.mockResolvedValue({ count: 0 });

    await expect(
      recoverExpiredPendingDocumentUploadIntents(),
    ).resolves.toBe(0);
  });

  it("can safely run again after previously recovered rows stop matching", async () => {
    updateMany
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 0 });

    await expect(
      recoverExpiredPendingDocumentUploadIntents(),
    ).resolves.toBe(1);
    await expect(
      recoverExpiredPendingDocumentUploadIntents(),
    ).resolves.toBe(0);

    expect(updateMany).toHaveBeenCalledTimes(2);
    expect(updateMany).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        where: expect.objectContaining({ status: "PENDING" }),
      }),
    );
  });
});
