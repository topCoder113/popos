import "server-only";

export const MAX_DOCUMENT_FILE_SIZE_BYTES = 20 * 1024 * 1024;

export class DocumentFileValidationError extends Error {
  public readonly field:
    | "fileName"
    | "mimeType"
    | "sizeBytes";

  constructor(
    message: string,
    field:
      | "fileName"
      | "mimeType"
      | "sizeBytes",
  ) {
    super(message);
    this.field = field;
  }
}

type DocumentFileInput = {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
};

type ValidatedDocumentFile = {
  fileName: string;
  extension: "pdf" | "docx" | "xlsx" | "csv" | "png" | "jpg" | "jpeg";
  mimeType: string;
  sizeBytes: number;
};

const MIME_TYPES_BY_EXTENSION = {
  pdf: ["application/pdf"],
  docx: [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  xlsx: [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ],
  csv: ["text/csv"],
  png: ["image/png"],
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
} as const;

function validateFileName(fileName: string) {
  if (typeof fileName !== "string") {
    throw new DocumentFileValidationError(
      "The filename is invalid.",
      "fileName",
    );
  }

  const normalized = fileName.trim();

  if (
    normalized.length === 0 ||
    normalized.length > 255 ||
    normalized === "." ||
    normalized === ".." ||
    /[\/\\\u0000-\u001f\u007f]/.test(normalized)
  ) {
    throw new DocumentFileValidationError(
      "The filename is invalid.",
      "fileName",
    );
  }

  return normalized;
}

function validateExtension(fileName: string) {
  const extension = fileName
    .slice(fileName.lastIndexOf(".") + 1)
    .toLowerCase();

  if (
    fileName.lastIndexOf(".") <= 0 ||
    !(extension in MIME_TYPES_BY_EXTENSION)
  ) {
    throw new DocumentFileValidationError(
      "The filename extension is not supported.",
      "fileName",
    );
  }

  return extension as keyof typeof MIME_TYPES_BY_EXTENSION;
}

export function validateDocumentFile(
  input: DocumentFileInput,
): ValidatedDocumentFile {
  const fileName = validateFileName(input.fileName);
  const extension = validateExtension(fileName);
  if (typeof input.mimeType !== "string") {
    throw new DocumentFileValidationError(
      "The file MIME type is not supported.",
      "mimeType",
    );
  }

  const mimeType = input.mimeType.trim().toLowerCase();

  if (
    !mimeType ||
    !(MIME_TYPES_BY_EXTENSION[extension] as readonly string[]).includes(
      mimeType,
    )
  ) {
    throw new DocumentFileValidationError(
      "The file MIME type is not supported.",
      "mimeType",
    );
  }

  if (
    !Number.isInteger(input.sizeBytes) ||
    input.sizeBytes <= 0 ||
    input.sizeBytes > MAX_DOCUMENT_FILE_SIZE_BYTES
  ) {
    throw new DocumentFileValidationError(
      "The file size is invalid.",
      "sizeBytes",
    );
  }

  return {
    fileName,
    extension,
    mimeType,
    sizeBytes: input.sizeBytes,
  };
}
