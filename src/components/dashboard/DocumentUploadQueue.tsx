"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Upload,
  X,
} from "lucide-react";
import {
  DOCUMENT_FILE_ACCEPT,
  getDocumentFileSelectionIdentity,
  MAX_DOCUMENT_FILE_SIZE_MIB,
  validateDocumentFileForSelection,
} from "@/lib/document-upload-validation";

type QueuedFile = {
  id: number;
  file: File;
  status:
    | "validating"
    | "invalid"
    | "ready"
    | "creating-intent"
    | "uploading"
    | "cancelling"
    | "finalizing"
    | "uploaded"
    | "cancelled"
    | "failed";
  error?: string;
  mimeType?: string;
  retryable?: boolean;
  finalizationUncertain?: boolean;
  progressPercent?: number | null;
};

type UploadIntentResponse = {
  intentId: string;
  documentId: string;
  signedUploadUrl: string;
  uploadToken: string;
  expiresAt: string;
};

type FinalizeResponse = {
  intentId: string;
  documentId: string;
  status: "FINALIZED";
};

class UploadWorkflowError extends Error {
  constructor(
    message: string,
    public readonly retryable: boolean,
    public readonly cancelled = false,
  ) {
    super(message);
  }
};

function formatFileSize(sizeBytes: number) {
  if (sizeBytes < 1024) {
    return `${sizeBytes} B`;
  }

  const units = ["KB", "MB", "GB"];
  let value = sizeBytes / 1024;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unitIndex]}`;
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function getErrorCode(value: unknown) {
  if (
    typeof value !== "object" ||
    value === null ||
    !("code" in value) ||
    typeof value.code !== "string"
  ) {
    return "";
  }

  return value.code;
}

function getUploadIntentError(status: number, code: string) {
  if (status === 401 || code === "UNAUTHENTICATED") {
    return "Sign in again before preparing this upload.";
  }

  if (status === 403 || code === "FORBIDDEN") {
    return "Only organization owners and administrators can upload documents.";
  }

  if (
    code === "INVALID_FILE_METADATA" ||
    code === "INVALID_REQUEST"
  ) {
    return "The file metadata was rejected. Remove this file and select it again.";
  }

  if (
    status === 502 ||
    status === 503 ||
    code.includes("STORAGE") ||
    code.includes("SIGNED_UPLOAD")
  ) {
    return "The upload service is temporarily unavailable. You can retry this file.";
  }

  return "An upload could not be prepared. You can retry this file.";
}

function getFinalizationError(status: number, code: string) {
  if (status === 401 || code === "UNAUTHENTICATED") {
    return "Your session could not be verified during finalization. Refresh the document list to check whether the document is available.";
  }

  if (status === 403 || code === "FORBIDDEN") {
    return "You no longer have permission to finalize this upload. Refresh the document list to check its status.";
  }

  if (code === "UPLOAD_INTENT_EXPIRED") {
    return "The upload intent expired before finalization. Refresh the document list before deciding whether to start a new upload.";
  }

  return "Finalization could not be confirmed. Refresh the document list to check whether the document is available. This file will not be retried automatically.";
}

function parseUploadIntentResponse(
  value: unknown,
): UploadIntentResponse | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  const record = value as Record<string, unknown>;

  if (
    typeof record.intentId !== "string" ||
    typeof record.documentId !== "string" ||
    typeof record.signedUploadUrl !== "string" ||
    typeof record.uploadToken !== "string" ||
    typeof record.expiresAt !== "string"
  ) {
    return null;
  }

  return {
    intentId: record.intentId,
    documentId: record.documentId,
    signedUploadUrl: record.signedUploadUrl,
    uploadToken: record.uploadToken,
    expiresAt: record.expiresAt,
  };
}

function parseFinalizeResponse(value: unknown): FinalizeResponse | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  const record = value as Record<string, unknown>;

  if (
    typeof record.intentId !== "string" ||
    typeof record.documentId !== "string" ||
    record.status !== "FINALIZED"
  ) {
    return null;
  }

  return {
    intentId: record.intentId,
    documentId: record.documentId,
    status: "FINALIZED",
  };
}

function validateSignedUploadUrl(intent: UploadIntentResponse) {
  let url: URL;

  try {
    url = new URL(intent.signedUploadUrl);
  } catch {
    throw new UploadWorkflowError(
      "The upload service returned an invalid upload URL. Retry this file.",
      true,
    );
  }

  const isLoopback =
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.hostname === "[::1]";
  const validProtocol =
    url.protocol === "https:" ||
    (url.protocol === "http:" && isLoopback);

  if (
    !validProtocol ||
    !url.pathname.includes("/storage/v1/object/upload/sign/") ||
    url.searchParams.get("token") !== intent.uploadToken
  ) {
    throw new UploadWorkflowError(
      "The upload service returned an invalid upload URL. Retry this file.",
      true,
    );
  }

  const expiresAt = Date.parse(intent.expiresAt);

  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
    throw new UploadWorkflowError(
      "The signed upload URL has expired. Retry this file to request a new one.",
      true,
    );
  }

  return url.href;
}

export default function DocumentUploadQueue({
  organizationId,
  onRefresh,
}: {
  organizationId: string;
  onRefresh: () => Promise<void>;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(0);
  const filesRef = useRef<QueuedFile[]>([]);
  const processingRef = useRef(false);
  const activeUploads = useRef(new Map<number, XMLHttpRequest>());
  const cancellationRequested = useRef(new Set<number>());
  const mountedRef = useRef(true);
  const [files, setFiles] = useState<QueuedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [selectionMessage, setSelectionMessage] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    mountedRef.current = true;
    const uploads = activeUploads.current;
    const cancellations = cancellationRequested.current;

    return () => {
      mountedRef.current = false;

      for (const [id, request] of uploads) {
        cancellations.add(id);
        request.abort();
      }
    };
  }, []);

  useEffect(() => {
    if (!isProcessing) {
      return;
    }

    function warnBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", warnBeforeUnload);
    return () =>
      window.removeEventListener("beforeunload", warnBeforeUnload);
  }, [isProcessing]);

  function updateFile(
    id: number,
    update: (file: QueuedFile) => QueuedFile,
  ) {
    const nextFiles = filesRef.current.map((file) =>
      file.id === id ? update(file) : file,
    );
    filesRef.current = nextFiles;
    if (mountedRef.current) {
      setFiles(nextFiles);
    }
  }

  function uploadToStorage(
    item: QueuedFile,
    signedUploadUrl: string,
    mimeType: string,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = new XMLHttpRequest();
      let settled = false;

      const finish = (error?: UploadWorkflowError) => {
        if (settled) {
          return;
        }

        settled = true;
        activeUploads.current.delete(item.id);
        cancellationRequested.current.delete(item.id);

        if (error) {
          reject(error);
        } else {
          resolve();
        }
      };

      activeUploads.current.set(item.id, request);
      request.upload.addEventListener("progress", (event) => {
        if (
          !event.lengthComputable ||
          event.total <= 0 ||
          !mountedRef.current
        ) {
          return;
        }

        const progressPercent = Math.min(
          100,
          Math.max(0, Math.floor((event.loaded / event.total) * 100)),
        );
        updateFile(item.id, (file) => ({
          ...file,
          progressPercent,
        }));
      });
      request.addEventListener("load", () => {
        if (request.status >= 200 && request.status < 300) {
          finish();
          return;
        }

        if (request.status === 0) {
          finish(
            new UploadWorkflowError(
              "The Storage connection was interrupted. Retry this file to request a new upload URL.",
              true,
            ),
          );
          return;
        }

        if (request.status === 413) {
          finish(
            new UploadWorkflowError(
              "Storage rejected the file size. Choose a smaller file or contact your organization administrator.",
              false,
            ),
          );
          return;
        }

        const message =
          request.status === 400 ||
          request.status === 401 ||
          request.status === 403 ||
          request.status === 404 ||
          request.status === 410
            ? "The signed upload URL expired or was rejected. Retry this file to request a new one."
            : `Storage rejected the upload (HTTP ${request.status}). Retry this file.`;

        finish(new UploadWorkflowError(message, true));
      });
      request.addEventListener("error", () => {
        finish(
          new UploadWorkflowError(
            "The Storage connection was interrupted. Retry this file to request a new upload URL.",
            true,
          ),
        );
      });
      request.addEventListener("timeout", () => {
        finish(
          new UploadWorkflowError(
            "The Storage request timed out. Retry this file to request a new upload URL.",
            true,
          ),
        );
      });
      request.addEventListener("abort", () => {
        const wasCancelled = cancellationRequested.current.delete(item.id);
        finish(
          new UploadWorkflowError(
            wasCancelled
              ? "Upload cancelled in this browser. Storage may still have received the file; no finalization was sent. Retrying starts with a new upload intent."
              : "The Storage request was interrupted. Retry this file to request a new upload URL.",
            true,
            wasCancelled,
          ),
        );
      });

      try {
        request.open("PUT", signedUploadUrl);
        request.withCredentials = false;
        request.setRequestHeader("Content-Type", mimeType);
        request.setRequestHeader("Cache-Control", "max-age=3600");
        request.setRequestHeader("x-upsert", "false");
        request.send(item.file);
      } catch {
        finish(
          new UploadWorkflowError(
            "The Storage request could not be started. Retry this file to request a new upload URL.",
            true,
          ),
        );
      }
    });
  }

  function cancelStorageUpload(id: number) {
    const request = activeUploads.current.get(id);

    if (!request) {
      return;
    }

    cancellationRequested.current.add(id);
    updateFile(id, (file) => ({
      ...file,
      status: "cancelling",
      progressPercent: null,
    }));
    request.abort();
  }

  async function uploadFile(item: QueuedFile) {
    let stage: "intent" | "storage" | "finalization" = "intent";
    updateFile(item.id, (file) => ({
      ...file,
      status: "creating-intent",
      error: undefined,
      retryable: false,
      finalizationUncertain: false,
      progressPercent: null,
    }));

    try {
      if (!item.mimeType) {
        throw new UploadWorkflowError(
          "This file has not passed validation. Remove it and select it again.",
          false,
        );
      }
      const mimeType = item.mimeType;

      const intentResponse = await fetch(
        `/api/organizations/${encodeURIComponent(organizationId)}/documents/upload-intents`,
        {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fileName: item.file.name.trim(),
            mimeType: item.mimeType,
            sizeBytes: item.file.size,
          }),
        },
      );
      const intentBody = await readJson(intentResponse);

      if (!intentResponse.ok) {
        throw new UploadWorkflowError(
          getUploadIntentError(
            intentResponse.status,
            getErrorCode(intentBody),
          ),
          true,
        );
      }

      const intent = parseUploadIntentResponse(intentBody);

      if (!intent) {
        throw new UploadWorkflowError(
          "The upload service returned an invalid response. Retry this file.",
          true,
        );
      }

      if (!mountedRef.current) {
        return { refresh: false };
      }

      const signedUploadUrl = validateSignedUploadUrl(intent);
      stage = "storage";
      updateFile(item.id, (file) => ({
        ...file,
        status: "uploading",
      }));

      await uploadToStorage(item, signedUploadUrl, mimeType);

      if (!mountedRef.current) {
        return { refresh: false };
      }

      stage = "finalization";
      updateFile(item.id, (file) => ({
        ...file,
        status: "finalizing",
      }));

      const finalizationResponse = await fetch(
        `/api/organizations/${encodeURIComponent(organizationId)}/documents/${encodeURIComponent(intent.documentId)}/finalize`,
        {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            intentId: intent.intentId,
          }),
        },
      );
      const finalizationBody = await readJson(finalizationResponse);

      if (!finalizationResponse.ok) {
        throw new UploadWorkflowError(
          getFinalizationError(
            finalizationResponse.status,
            getErrorCode(finalizationBody),
          ),
          false,
        );
      }

      const finalized = parseFinalizeResponse(finalizationBody);

      if (
        !finalized ||
        finalized.intentId !== intent.intentId ||
        finalized.documentId !== intent.documentId
      ) {
        throw new UploadWorkflowError(
          "Finalization returned an unexpected response. Refresh the document list to check its status.",
          false,
        );
      }

      updateFile(item.id, (file) => ({
        ...file,
        status: "uploaded",
        error: undefined,
        retryable: false,
        finalizationUncertain: false,
        progressPercent: null,
      }));

      return { refresh: true };
    } catch (error) {
      const message =
        error instanceof UploadWorkflowError
          ? error.message
          : stage === "finalization"
            ? getFinalizationError(0, "")
            : stage === "storage"
              ? "The Storage connection was interrupted. Retry this file to request a new upload URL."
              : "The upload request could not be completed. Retry this file.";
      const finalizationUncertain = stage === "finalization";

      updateFile(item.id, (file) => ({
        ...file,
        status:
          error instanceof UploadWorkflowError && error.cancelled
            ? "cancelled"
            : "failed",
        error: message,
        retryable:
          error instanceof UploadWorkflowError
            ? error.retryable && !finalizationUncertain
            : !finalizationUncertain,
        finalizationUncertain,
        progressPercent: null,
      }));

      return { refresh: finalizationUncertain };
    }
  }

  async function processFiles(items: QueuedFile[]) {
    if (processingRef.current || items.length === 0) {
      return;
    }

    processingRef.current = true;
    if (mountedRef.current) {
      setIsProcessing(true);
    }
    let refreshRequired = false;

    try {
      for (const item of items) {
        if (!mountedRef.current) {
          break;
        }

        const current = filesRef.current.find(
          (file) => file.id === item.id,
        );

        if (
          !current ||
          (current.status !== "ready" &&
            !(
              (current.status === "failed" ||
                current.status === "cancelled") &&
              current.retryable
            ))
        ) {
          continue;
        }

        const result = await uploadFile(current);
        refreshRequired ||= result.refresh;
      }
    } finally {
      processingRef.current = false;
      if (mountedRef.current) {
        setIsProcessing(false);
      }
    }

    if (refreshRequired && mountedRef.current) {
      await onRefresh();
    }
  }

  function addFiles(selectedFiles: FileList | File[]) {
    const incomingFiles = Array.from(selectedFiles);
    const existingIdentities = new Set(
      filesRef.current.map((item) =>
        getDocumentFileSelectionIdentity(item.file),
      ),
    );
    const addedFiles: QueuedFile[] = [];
    let duplicateCount = 0;

    for (const file of incomingFiles) {
      const identity = getDocumentFileSelectionIdentity(file);

      if (existingIdentities.has(identity)) {
        duplicateCount += 1;
        continue;
      }

      existingIdentities.add(identity);
      addedFiles.push({
        id: ++nextId.current,
        file,
        status: "validating",
      });
    }

    if (addedFiles.length > 0) {
      const nextFiles = [...filesRef.current, ...addedFiles];
      filesRef.current = nextFiles;
      setFiles(nextFiles);

      for (const item of addedFiles) {
        window.setTimeout(() => {
          const validation = validateDocumentFileForSelection(item.file);
          const nextQueue = filesRef.current.map((queuedFile) =>
            queuedFile.id !== item.id
              ? queuedFile
              : validation.valid
                ? {
                    ...queuedFile,
                    status: "ready" as const,
                    mimeType: validation.mimeType,
                  }
                : {
                    ...queuedFile,
                    status: "invalid" as const,
                    error: validation.error,
                  },
          );
          filesRef.current = nextQueue;
          setFiles(nextQueue);
        }, 0);
      }
    }

    setSelectionMessage(
      [
        addedFiles.length > 0
          ? `${addedFiles.length} file${addedFiles.length === 1 ? "" : "s"} added to the selection.`
          : "",
        duplicateCount > 0
          ? `${duplicateCount} duplicate file${duplicateCount === 1 ? " was" : "s were"} already in the selection and ${duplicateCount === 1 ? "was" : "were"} skipped.`
          : "",
      ]
        .filter(Boolean)
        .join(" "),
    );
  }

  function handleFileInputChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.currentTarget.files) {
      addFiles(event.currentTarget.files);
    }

    // Let the same file be selected again after it has been removed.
    event.currentTarget.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);

    if (event.dataTransfer.files.length > 0) {
      addFiles(event.dataTransfer.files);
    }
  }

  return (
    <section
      aria-labelledby="document-upload-heading"
      className="mt-6 rounded-xl border border-white/[0.09] bg-[#111827] p-5 sm:p-6"
    >
      <div>
        <h3
          id="document-upload-heading"
          className="text-lg font-semibold text-white"
        >
          Prepare documents
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Select files to prepare, then start the upload when you are ready.
        </p>
      </div>

      <div
        onDragEnter={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(event) => {
          if (
            !event.currentTarget.contains(
              event.relatedTarget as Node | null,
            )
          ) {
            setIsDragging(false);
          }
        }}
        onDrop={handleDrop}
        className={`mt-5 rounded-xl border border-dashed p-5 text-center transition sm:p-7 ${
          isDragging
            ? "border-[#67d8f0] bg-[#06B6D4]/[0.08]"
            : "border-white/[0.16] bg-white/[0.02]"
        }`}
      >
        <input
          ref={fileInputRef}
          id="document-file-picker"
          type="file"
          accept={DOCUMENT_FILE_ACCEPT}
          multiple
          onChange={handleFileInputChange}
          aria-label="Select document files"
          aria-describedby="document-file-requirements"
          tabIndex={-1}
          className="sr-only"
        />
        <div className="mx-auto grid size-11 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-[#67d8f0]">
          <Upload size={19} aria-hidden="true" />
        </div>
        <p className="mt-4 text-sm font-medium text-slate-100">
          Drop files here, or choose files from your device
        </p>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-4 inline-flex h-10 items-center justify-center rounded-lg border border-white/10 px-4 text-sm font-medium text-slate-200 transition hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
        >
          Choose files
        </button>
      </div>

      <p
        id="document-file-requirements"
        className="mt-3 text-xs leading-5 text-slate-500"
      >
        PDF, DOCX, XLSX, CSV, PNG, JPG, or JPEG. Maximum size:{" "}
        {MAX_DOCUMENT_FILE_SIZE_MIB} MiB per file. File checks here are
        preliminary; the server validates files again.
      </p>
      <p className="mt-2 text-xs leading-5 text-slate-500">
        The selection is kept in this tab’s memory. Refreshing or closing
        discards it; in-app navigation can interrupt an active upload.
      </p>

      {files.some((file) => file.status === "ready") && (
        <button
          type="button"
          disabled={isProcessing}
          onClick={() =>
            void processFiles(
              files.filter((file) => file.status === "ready"),
            )
          }
          className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-[#4F46E5] px-4 text-sm font-medium text-white transition hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
        >
          {isProcessing
            ? "Working through selected files..."
            : `Upload ${files.filter((file) => file.status === "ready").length} ready file${files.filter((file) => file.status === "ready").length === 1 ? "" : "s"}`}
        </button>
      )}

      <p role="status" aria-live="polite" className="sr-only">
        {selectionMessage}
      </p>

      <div className="mt-5 border-t border-white/[0.08] pt-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h4 className="text-sm font-semibold text-slate-100">
            Selected files
            <span className="ml-2 font-normal text-slate-500">
              {files.length}
            </span>
          </h4>
          {files.length > 0 && (
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => {
                filesRef.current = [];
                setFiles([]);
                setSelectionMessage("All selected files were removed.");
              }}
              className="self-start text-xs font-medium text-slate-400 underline decoration-white/20 underline-offset-4 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4] sm:self-auto"
            >
              Clear selection
            </button>
          )}
        </div>

        {files.length === 0 ? (
          <p className="mt-3 rounded-lg border border-white/[0.07] bg-white/[0.02] px-4 py-4 text-sm text-slate-500">
            No files selected.
          </p>
        ) : (
          <ul className="mt-3 space-y-2" aria-label="Selected files">
            {files.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-3 rounded-lg border border-white/[0.07] bg-white/[0.02] p-3 sm:flex-row sm:items-start sm:justify-between sm:p-4"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <FileText
                    size={18}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-slate-500"
                  />
                  <div className="min-w-0">
                    <p className="break-all text-sm font-medium text-slate-100">
                      {item.file.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatFileSize(item.file.size)}
                      {item.mimeType ? ` · ${item.mimeType}` : ""}
                    </p>
                    {item.status === "validating" ? (
                      <p
                        role="status"
                        className="mt-2 text-xs text-slate-400"
                      >
                        Checking file details…
                      </p>
                    ) : item.status === "ready" ? (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-emerald-300">
                        <CheckCircle2 size={14} aria-hidden="true" />
                        Ready to upload
                      </p>
                    ) : item.status === "creating-intent" ? (
                      <p role="status" className="mt-2 text-xs text-slate-300">
                        Preparing secure upload…
                      </p>
                    ) : item.status === "uploading" ? (
                      <div className="mt-2">
                        <p role="status" className="text-xs text-slate-300">
                          Uploading to secure storage…
                        </p>
                        <progress
                          aria-label={`Upload progress for ${item.file.name}`}
                          aria-valuetext={
                            item.progressPercent === null ||
                            item.progressPercent === undefined
                              ? "Upload progress is indeterminate"
                              : `${item.progressPercent}% uploaded`
                          }
                          max={100}
                          value={item.progressPercent ?? undefined}
                          className="mt-2 h-2 w-full accent-[#67d8f0]"
                        />
                        {item.progressPercent !== null &&
                          item.progressPercent !== undefined && (
                            <p className="mt-1 text-xs text-slate-400">
                              {item.progressPercent}% uploaded
                            </p>
                          )}
                        <button
                          type="button"
                          onClick={() => cancelStorageUpload(item.id)}
                          className="mt-2 h-8 rounded-lg border border-white/10 px-3 text-xs font-medium text-slate-200 transition hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
                        >
                          Cancel upload
                        </button>
                      </div>
                    ) : item.status === "cancelling" ? (
                      <p role="status" className="mt-2 text-xs text-slate-300">
                        Cancelling the browser upload request…
                      </p>
                    ) : item.status === "finalizing" ? (
                      <p role="status" className="mt-2 text-xs text-slate-300">
                        Verifying and finalizing…
                      </p>
                    ) : item.status === "uploaded" ? (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-emerald-300">
                        <CheckCircle2 size={14} aria-hidden="true" />
                        Uploaded and available
                      </p>
                    ) : item.status === "cancelled" ? (
                      <div>
                        <p
                          role="status"
                          className="mt-2 text-xs text-amber-200"
                        >
                          {item.error}
                        </p>
                        {item.retryable && (
                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() => void processFiles([item])}
                            className="mt-2 h-8 rounded-lg border border-white/10 px-3 text-xs font-medium text-slate-200 transition hover:bg-white/[0.05] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
                          >
                            Retry with a new upload intent
                          </button>
                        )}
                      </div>
                    ) : (
                      <div>
                        <p
                          role="alert"
                          className="mt-2 inline-flex items-start gap-1.5 text-xs text-rose-300"
                        >
                          <AlertCircle
                            size={14}
                            aria-hidden="true"
                            className="mt-0.5 shrink-0"
                          />
                          <span>{item.error}</span>
                        </p>
                        {item.retryable && (
                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() => void processFiles([item])}
                            className="mt-2 h-8 rounded-lg border border-white/10 px-3 text-xs font-medium text-slate-200 transition hover:bg-white/[0.05] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
                          >
                            Retry with a new upload intent
                          </button>
                        )}
                        {item.finalizationUncertain && (
                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() => void onRefresh()}
                            className="mt-2 h-8 rounded-lg border border-white/10 px-3 text-xs font-medium text-slate-200 transition hover:bg-white/[0.05] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
                          >
                            Refresh document list
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const nextFiles = filesRef.current.filter(
                      (file) => file.id !== item.id,
                    );
                    filesRef.current = nextFiles;
                    setFiles(nextFiles);
                    setSelectionMessage(
                      `${item.file.name} removed from the selection.`,
                    );
                  }}
                  aria-label={`Remove ${item.file.name} from selection`}
                  disabled={
                    item.status === "creating-intent" ||
                    item.status === "uploading" ||
                    item.status === "cancelling" ||
                    item.status === "finalizing"
                  }
                  className="inline-flex h-9 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-white/10 px-3 text-xs font-medium text-slate-300 transition hover:bg-white/[0.05] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4] sm:self-center"
                >
                  <X size={14} aria-hidden="true" />
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
