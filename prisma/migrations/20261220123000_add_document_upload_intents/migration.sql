-- CreateEnum
CREATE TYPE "DocumentUploadIntentStatus" AS ENUM ('PENDING', 'FINALIZED', 'FAILED', 'CANCELLED');

-- CreateTable
CREATE TABLE "DocumentUploadIntent" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "initiatedById" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "finalizedDocumentId" TEXT,
    "storageObjectPath" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "status" "DocumentUploadIntentStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "finalizedAt" TIMESTAMP(3),
    "cleanupRequired" BOOLEAN NOT NULL DEFAULT false,
    "cleanupAttemptAt" TIMESTAMP(3),
    "cleanupAttemptCount" INTEGER NOT NULL DEFAULT 0,
    "failureCode" TEXT,
    "cleanupErrorCode" TEXT,

    CONSTRAINT "DocumentUploadIntent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DocumentUploadIntent_documentId_key" ON "DocumentUploadIntent"("documentId");

-- CreateIndex
CREATE UNIQUE INDEX "DocumentUploadIntent_finalizedDocumentId_key" ON "DocumentUploadIntent"("finalizedDocumentId");

-- CreateIndex
CREATE UNIQUE INDEX "DocumentUploadIntent_storageObjectPath_key" ON "DocumentUploadIntent"("storageObjectPath");

-- CreateIndex
CREATE INDEX "DocumentUploadIntent_organizationId_status_expiresAt_idx" ON "DocumentUploadIntent"("organizationId", "status", "expiresAt");

-- CreateIndex
CREATE INDEX "DocumentUploadIntent_initiatedById_createdAt_idx" ON "DocumentUploadIntent"("initiatedById", "createdAt");

-- CreateIndex
CREATE INDEX "DocumentUploadIntent_cleanupRequired_cleanupAttemptAt_idx" ON "DocumentUploadIntent"("cleanupRequired", "cleanupAttemptAt");

-- AddForeignKey
ALTER TABLE "DocumentUploadIntent" ADD CONSTRAINT "DocumentUploadIntent_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentUploadIntent" ADD CONSTRAINT "DocumentUploadIntent_initiatedById_fkey" FOREIGN KEY ("initiatedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentUploadIntent" ADD CONSTRAINT "DocumentUploadIntent_finalizedDocumentId_fkey" FOREIGN KEY ("finalizedDocumentId") REFERENCES "Document"("id") ON DELETE SET NULL ON UPDATE CASCADE;
