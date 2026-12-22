"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import DocumentUploadQueue from "@/components/dashboard/DocumentUploadQueue";

type DocumentRecord = {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  uploader: {
    name: string;
  } | null;
};

type ListResponse = {
  documents: DocumentRecord[];
  pagination: {
    pageSize: number;
    hasNextPage: boolean;
    nextCursor: string | null;
  };
};

type ErrorResponse = {
  error?: string;
  code?: string;
};

type DownloadResponse = {
  signedDownloadUrl: string;
};

function formatFileSize(sizeBytes: number) {
  if (sizeBytes < 1024) {
    return `${sizeBytes} B`;
  }

  const units = ["KB", "MB", "GB"];
  let value = sizeBytes / 1024;
  let unitIndex = 0;

  while (
    value >= 1024 &&
    unitIndex < units.length - 1
  ) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unitIndex]}`;
}

function formatFileType(mimeType: string) {
  const subtype = mimeType.split("/")[1] || mimeType;

  return subtype
    .replace("vnd.openxmlformats-officedocument.", "")
    .replace("wordprocessingml.", "")
    .replace("spreadsheetml.", "")
    .toUpperCase();
}

function parseErrorResponse(
  value: unknown,
): ErrorResponse {
  if (
    typeof value !== "object" ||
    value === null
  ) {
    return {};
  }

  const record = value as Record<string, unknown>;

  return {
    error:
      typeof record.error === "string"
        ? record.error
        : undefined,
    code:
      typeof record.code === "string"
        ? record.code
        : undefined,
  };
}

async function readJson(response: Response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

export default function DocumentManagement({
  organizationId,
}: {
  organizationId: string;
}) {
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [loadMoreError, setLoadMoreError] = useState("");
  const [failedCursor, setFailedCursor] = useState<string | null>(
    null,
  );
  const [downloadId, setDownloadId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState("");
  const requestInFlight = useRef(false);
  const refreshAfterCurrentRequest = useRef(false);
  const loadFirstPageRef = useRef<(() => Promise<void>) | null>(null);
  const downloadInFlight = useRef(false);

  const loadDocuments = useCallback(
    async (cursor?: string) => {
      if (requestInFlight.current) {
        if (!cursor) {
          refreshAfterCurrentRequest.current = true;
        }

        return;
      }

      requestInFlight.current = true;
      const isLoadMore = Boolean(cursor);

      if (isLoadMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError("");
      }

      try {
        const params = new URLSearchParams({
          pageSize: "25",
        });

        if (cursor) {
          params.set("cursor", cursor);
        }

        const response = await fetch(
          `/api/organizations/${encodeURIComponent(organizationId)}/documents?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
            credentials: "same-origin",
          },
        );
        const value = await readJson(response);

        if (!response.ok) {
          const errorResponse = parseErrorResponse(value);
          throw new Error(
            errorResponse.error ||
              "Documents could not be loaded.",
          );
        }

        const listResponse = value as Partial<ListResponse>;

        if (
          !Array.isArray(listResponse.documents) ||
          typeof listResponse.pagination !== "object" ||
          listResponse.pagination === null ||
          typeof listResponse.pagination.hasNextPage !== "boolean" ||
          (listResponse.pagination.nextCursor !== null &&
            typeof listResponse.pagination.nextCursor !== "string")
        ) {
          throw new Error(
            "The document list response was invalid.",
          );
        }

        setDocuments((current) => {
          if (!isLoadMore) {
            return listResponse.documents!;
          }

          const existingIds = new Set(
            current.map((document) => document.id),
          );
          const appendedDocuments =
            listResponse.documents!.filter(
              (document) => !existingIds.has(document.id),
            );

          return [...current, ...appendedDocuments];
        });
        setHasNextPage(
          listResponse.pagination.hasNextPage,
        );
        setNextCursor(
          listResponse.pagination.nextCursor,
        );

        if (isLoadMore) {
          setFailedCursor(null);
          setLoadMoreError("");
        }
      } catch (caughtError) {
        const message =
          caughtError instanceof Error
            ? caughtError.message
            : "Documents could not be loaded.";

        if (isLoadMore && cursor) {
          setFailedCursor(cursor);
          setLoadMoreError(message);
        } else {
          setError(message);
        }
      } finally {
        requestInFlight.current = false;
        setLoading(false);
        setLoadingMore(false);

        if (refreshAfterCurrentRequest.current) {
          refreshAfterCurrentRequest.current = false;
          window.setTimeout(() => {
            void loadFirstPageRef.current?.();
          }, 0);
        }
      }
    },
    [organizationId],
  );

  useEffect(() => {
    loadFirstPageRef.current = () => loadDocuments();
    void loadDocuments();

    return () => {
      loadFirstPageRef.current = null;
    };
  }, [loadDocuments]);

  async function downloadDocument(documentId: string) {
    if (downloadInFlight.current) {
      return;
    }

    downloadInFlight.current = true;
    setDownloadId(documentId);
    setDownloadError("");

    try {
      const response = await fetch(
        `/api/organizations/${encodeURIComponent(organizationId)}/documents/${encodeURIComponent(documentId)}/download`,
        {
          method: "GET",
          cache: "no-store",
          credentials: "same-origin",
        },
      );
      const value = await readJson(response);

      if (!response.ok) {
        const errorResponse = parseErrorResponse(value);
        throw new Error(
          errorResponse.error ||
            "The document could not be downloaded.",
        );
      }

      const downloadResponse =
        value as Partial<DownloadResponse>;

      if (
        typeof downloadResponse.signedDownloadUrl !== "string" ||
        downloadResponse.signedDownloadUrl.length === 0
      ) {
        throw new Error(
          "The download response was invalid.",
        );
      }

      const link = window.document.createElement("a");
      link.href = downloadResponse.signedDownloadUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.style.display = "none";
      window.document.body.appendChild(link);

      try {
        link.click();
      } finally {
        link.remove();
      }
    } catch (caughtError) {
      setDownloadError(
        caughtError instanceof Error
          ? caughtError.message
          : "The document could not be downloaded.",
      );
    } finally {
      downloadInFlight.current = false;
      setDownloadId(null);
    }
  }

  return (
    <section
      aria-labelledby="documents-heading"
      className="mt-8"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="documents-heading"
            className="text-xl font-semibold text-white"
          >
            Documents
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Organization documents available to your current membership.
          </p>
        </div>
      </div>

      {downloadError && (
        <p
          role="alert"
          className="mt-5 rounded-lg border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-sm text-rose-300"
        >
          {downloadError}
        </p>
      )}

      <DocumentUploadQueue
        organizationId={organizationId}
        onRefresh={() => loadDocuments()}
      />

      {loading ? (
        <div
          role="status"
          className="mt-5 animate-pulse rounded-xl border border-white/[0.09] bg-[#111827] p-5"
        >
          <span className="sr-only">Loading documents</span>
          <div className="h-4 w-48 rounded bg-white/[0.07]" />
          <div className="mt-4 h-20 rounded bg-white/[0.04]" />
        </div>
      ) : error ? (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-rose-400/20 bg-rose-400/[0.05] p-5"
        >
          <p className="text-sm text-rose-300">{error}</p>
          <button
            type="button"
            onClick={() => void loadDocuments()}
            className="mt-4 h-10 rounded-lg border border-white/10 px-4 text-sm font-medium text-slate-200 transition hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
          >
            Try again
          </button>
        </div>
      ) : documents.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.02] p-6 sm:p-8">
          <h3 className="text-lg font-semibold text-white">
            No documents yet
          </h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Documents finalized for this organization will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-5 overflow-hidden rounded-xl border border-white/[0.09] bg-[#111827]">
            <div className="divide-y divide-white/[0.07]">
              {documents.map((document) => (
                <article
                  key={document.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-medium text-slate-100">
                      {document.fileName}
                    </h3>
                    <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                      <div>
                        <dt className="sr-only">File type</dt>
                        <dd>{formatFileType(document.mimeType)}</dd>
                      </div>
                      <div>
                        <dt className="sr-only">File size</dt>
                        <dd>{formatFileSize(document.sizeBytes)}</dd>
                      </div>
                      <div>
                        <dt className="sr-only">Upload date</dt>
                        <dd>
                          {new Date(
                            document.uploadedAt,
                          ).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </dd>
                      </div>
                      {document.uploader && (
                        <div>
                          <dt className="sr-only">Uploader</dt>
                          <dd>
                            Uploaded by{" "}
                            {document.uploader.name}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                  <button
                    type="button"
                    disabled={downloadId !== null}
                    onClick={() =>
                      void downloadDocument(document.id)
                    }
                    className="h-10 shrink-0 rounded-lg border border-white/10 px-4 text-sm font-medium text-slate-200 transition hover:bg-white/[0.04] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
                  >
                    {downloadId === document.id
                      ? "Preparing..."
                      : "Download"}
                  </button>
                </article>
              ))}
            </div>
          </div>

          {hasNextPage && nextCursor ? (
            <div className="mt-5">
              {loadMoreError && (
                <div
                  role="alert"
                  className="mb-3 rounded-lg border border-rose-400/20 bg-rose-400/[0.05] px-4 py-3"
                >
                  <p className="text-sm text-rose-300">
                    {loadMoreError}
                  </p>
                  {failedCursor && (
                    <button
                      type="button"
                      disabled={loadingMore}
                      onClick={() =>
                        void loadDocuments(failedCursor)
                      }
                      className="mt-3 h-10 rounded-lg border border-white/10 px-4 text-sm font-medium text-slate-200 transition hover:bg-white/[0.04] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
                    >
                      {loadingMore
                        ? "Retrying..."
                        : "Retry load more"}
                    </button>
                  )}
                </div>
              )}
              <button
                type="button"
                disabled={loadingMore}
                onClick={() =>
                  void loadDocuments(nextCursor)
                }
                className="h-11 rounded-lg border border-white/10 px-5 text-sm font-medium text-slate-200 transition hover:bg-white/[0.04] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
              >
                {loadingMore ? "Loading..." : "Load more"}
              </button>
            </div>
          ) : (
            <p
              aria-live="polite"
              className="mt-5 text-xs text-slate-500"
            >
              All documents loaded.
            </p>
          )}
        </>
      )}
    </section>
  );
}
