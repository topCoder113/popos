import { describe, expect, it } from "vitest";
import {
  getDocumentFileSelectionIdentity,
  MAX_DOCUMENT_FILE_SIZE_BYTES,
  validateDocumentFileForSelection,
} from "@/lib/document-upload-validation";

const supportedFiles = [
  ["report.pdf", "application/pdf"],
  [
    "report.docx",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  [
    "report.xlsx",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ],
  ["report.csv", "text/csv"],
  ["report.png", "image/png"],
  ["report.jpg", "image/jpeg"],
  ["report.jpeg", "image/jpeg"],
] as const;

function makeFile(
  name: string,
  type = "application/pdf",
  sizeBytes = 1,
) {
  const file = new File(["x"], name, { type });
  Object.defineProperty(file, "size", { value: sizeBytes });
  return file;
}

describe("validateDocumentFileForSelection", () => {
  it.each(supportedFiles)(
    "accepts %s with its supported MIME type",
    (name, mimeType) => {
      expect(
        validateDocumentFileForSelection(
          makeFile(name, mimeType),
        ),
      ).toEqual({ valid: true, mimeType });
    },
  );

  it("normalizes the filename and extension case", () => {
    expect(
      validateDocumentFileForSelection(
        makeFile("  Quarterly.PDF  ", "application/pdf"),
      ),
    ).toEqual({ valid: true, mimeType: "application/pdf" });
  });

  it.each([
    "report.exe",
    "report",
    ".pdf",
  ])("rejects unsupported extensions and names: %s", (name) => {
    expect(
      validateDocumentFileForSelection(makeFile(name)),
    ).toMatchObject({
      valid: false,
      error: "This file format is not supported.",
    });
  });

  it("rejects a MIME type that does not match the extension", () => {
    expect(
      validateDocumentFileForSelection(
        makeFile("report.pdf", "image/png"),
      ),
    ).toMatchObject({
      valid: false,
      error: "The file type does not match its filename extension.",
    });
  });

  it("rejects empty files and files over the size limit", () => {
    expect(
      validateDocumentFileForSelection(
        makeFile("empty.pdf", "application/pdf", 0),
      ),
    ).toMatchObject({
      valid: false,
      error: "The file is empty.",
    });

    expect(
      validateDocumentFileForSelection(
        makeFile(
          "large.pdf",
          "application/pdf",
          MAX_DOCUMENT_FILE_SIZE_BYTES + 1,
        ),
      ),
    ).toMatchObject({
      valid: false,
      error: expect.stringContaining("20 MiB"),
    });

    expect(
      validateDocumentFileForSelection(
        makeFile(
          "at-limit.pdf",
          "application/pdf",
          MAX_DOCUMENT_FILE_SIZE_BYTES,
        ),
      ),
    ).toEqual({ valid: true, mimeType: "application/pdf" });
  });

  it.each([
    "",
    "   ",
    ".",
    "..",
    "../report.pdf",
    "folder\\report.pdf",
    "bad\u0000name.pdf",
    `${"a".repeat(252)}.pdf`,
  ])("rejects invalid filenames: %s", (name) => {
    expect(
      validateDocumentFileForSelection(makeFile(name)),
    ).toMatchObject({
      valid: false,
      error: "The filename is invalid.",
    });
  });

  it.each(["", "application/octet-stream"])(
    "uses the extension MIME type when the browser reports %s",
    (mimeType) => {
      expect(
        validateDocumentFileForSelection(
          makeFile("report.pdf", mimeType),
        ),
      ).toEqual({ valid: true, mimeType: "application/pdf" });
    },
  );
});

describe("getDocumentFileSelectionIdentity", () => {
  it("normalizes filename and MIME case and surrounding whitespace", () => {
    const first = makeFile(" Report.PDF ", " Application/PDF ");
    const second = makeFile("report.pdf", "application/pdf");

    expect(getDocumentFileSelectionIdentity(first)).toBe(
      getDocumentFileSelectionIdentity(second),
    );
  });

  it("keeps files with different size or MIME type distinct", () => {
    const baseline = makeFile("report.pdf", "application/pdf", 10);

    expect(
      getDocumentFileSelectionIdentity(baseline),
    ).not.toBe(
      getDocumentFileSelectionIdentity(
        makeFile("report.pdf", "application/pdf", 11),
      ),
    );
    expect(
      getDocumentFileSelectionIdentity(baseline),
    ).not.toBe(
      getDocumentFileSelectionIdentity(
        makeFile("report.pdf", "application/octet-stream", 10),
      ),
    );
  });
});
