export const MAX_DOCUMENT_FILE_SIZE_BYTES = 20 * 1024 * 1024;
export const MAX_DOCUMENT_FILE_SIZE_MIB =
  MAX_DOCUMENT_FILE_SIZE_BYTES / (1024 * 1024);
export const DOCUMENT_FILE_ACCEPT =
  ".pdf,.docx,.xlsx,.csv,.png,.jpg,.jpeg";

const MIME_TYPES_BY_EXTENSION: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  csv: "text/csv",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
};

export type DocumentFileValidation =
  | {
      valid: true;
      mimeType: string;
    }
  | {
      valid: false;
      error: string;
    };

export function validateDocumentFileForSelection(
  file: File,
): DocumentFileValidation {
  const fileName = file.name.trim();

  if (
    fileName.length === 0 ||
    fileName.length > 255 ||
    fileName === "." ||
    fileName === ".." ||
    /[\/\\\u0000-\u001f\u007f]/.test(fileName)
  ) {
    return {
      valid: false,
      error: "The filename is invalid.",
    };
  }

  const extensionIndex = fileName.lastIndexOf(".");
  const extension = fileName.slice(extensionIndex + 1).toLowerCase();
  const expectedMimeType = MIME_TYPES_BY_EXTENSION[extension];

  if (extensionIndex <= 0 || !expectedMimeType) {
    return {
      valid: false,
      error: "This file format is not supported.",
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: "The file is empty.",
    };
  }

  if (file.size > MAX_DOCUMENT_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `The file exceeds the ${MAX_DOCUMENT_FILE_SIZE_MIB} MiB limit.`,
    };
  }

  const declaredMimeType = file.type.trim().toLowerCase();

  // Browsers may omit a type or report a generic type; use the supported
  // extension's canonical type in those cases. The server validates again.
  if (
    declaredMimeType &&
    declaredMimeType !== "application/octet-stream" &&
    declaredMimeType !== expectedMimeType
  ) {
    return {
      valid: false,
      error: "The file type does not match its filename extension.",
    };
  }

  return {
    valid: true,
    mimeType: expectedMimeType,
  };
}

export function getDocumentFileSelectionIdentity(file: File) {
  return [
    file.name.trim().toLowerCase(),
    file.size,
    file.type.trim().toLowerCase(),
  ].join("\u0000");
}
