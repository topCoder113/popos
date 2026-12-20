import "server-only";

import { prisma } from "@/lib/prisma";

export const STALE_PENDING_INTENT_FAILURE_CODE =
  "STALE_PENDING_INTENT";

export async function recoverExpiredPendingDocumentUploadIntents(
  now = new Date(),
) {
  const result =
    await prisma.documentUploadIntent.updateMany({
      where: {
        status: "PENDING",
        expiresAt: {
          lte: now,
        },
      },
      data: {
        status: "FAILED",
        failureCode: STALE_PENDING_INTENT_FAILURE_CODE,
        cleanupRequired: true,
      },
    });

  return result.count;
}
