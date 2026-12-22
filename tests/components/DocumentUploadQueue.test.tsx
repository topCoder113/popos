// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import DocumentUploadQueue from "@/components/dashboard/DocumentUploadQueue";

class MockXMLHttpRequest extends EventTarget {
  static requests: MockXMLHttpRequest[] = [];

  readonly upload = new EventTarget();
  readonly headers = new Map<string, string>();
  method = "";
  url = "";
  body: File | null = null;
  status = 200;
  withCredentials = true;

  constructor() {
    super();
    MockXMLHttpRequest.requests.push(this);
  }

  open(method: string, url: string) {
    this.method = method;
    this.url = url;
  }

  setRequestHeader(name: string, value: string) {
    this.headers.set(name, value);
  }

  send(body: File) {
    this.body = body;
  }

  abort() {
    this.status = 0;
    this.dispatchEvent(new Event("abort"));
  }

  reportProgress(
    loaded: number,
    total: number,
    lengthComputable = true,
  ) {
    const event = new Event("progress");
    Object.defineProperties(event, {
      lengthComputable: { value: lengthComputable },
      loaded: { value: loaded },
      total: { value: total },
    });
    this.upload.dispatchEvent(event);
  }

  complete(status = 200) {
    this.status = status;
    this.dispatchEvent(new Event("load"));
  }
}

const fetchMock = vi.fn();
const signedUploadUrl =
  "https://storage.example.test/storage/v1/object/upload/sign/mock-bucket/mock-object?token=fake-test-token";
const intentId = "11111111-1111-4111-8111-111111111111";
const secondIntentId = "22222222-2222-4222-8222-222222222222";
const documentId = "doc-1";

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

function uploadIntent(
  nextIntentId = intentId,
  token = "fake-test-token",
) {
  return {
    intentId: nextIntentId,
    documentId,
    signedUploadUrl: signedUploadUrl.replace(
      "fake-test-token",
      token,
    ),
    uploadToken: token,
    expiresAt: new Date(Date.now() + 300_000).toISOString(),
  };
}

function finalizedResponse(nextIntentId = intentId) {
  return {
    intentId: nextIntentId,
    documentId,
    status: "FINALIZED",
  };
}

function makeFile(
  name = "report.pdf",
  type = "application/pdf",
) {
  return new File(["test document"], name, { type });
}

function renderQueue(onRefresh = vi.fn().mockResolvedValue(undefined)) {
  const result = render(
    <DocumentUploadQueue
      organizationId="org-1"
      onRefresh={onRefresh}
    />,
  );
  return { ...result, onRefresh };
}

async function selectFile(
  user: ReturnType<typeof userEvent.setup>,
  file = makeFile(),
) {
  await user.upload(
    screen.getByLabelText("Select document files"),
    file,
  );
}

async function startUpload(
  user: ReturnType<typeof userEvent.setup>,
  file = makeFile(),
) {
  await selectFile(user, file);
  await screen.findByText("Ready to upload");
  await user.click(screen.getByRole("button", { name: "Upload 1 ready file" }));
  await waitFor(() => {
    expect(MockXMLHttpRequest.requests).toHaveLength(1);
  });
  return MockXMLHttpRequest.requests[0];
}

beforeEach(() => {
  MockXMLHttpRequest.requests = [];
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("XMLHttpRequest", MockXMLHttpRequest);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("DocumentUploadQueue", () => {
  it("selects multiple files, reports validation failures, and announces duplicates", async () => {
    const user = userEvent.setup({ applyAccept: false });
    renderQueue();
    const first = makeFile("Report.PDF");
    const duplicate = makeFile(" report.pdf ");
    const unsupported = makeFile("payload.exe", "application/octet-stream");

    await user.upload(
      screen.getByLabelText("Select document files"),
      [first, duplicate, unsupported],
    );

    expect(await screen.findAllByRole("alert")).toHaveLength(1);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "This file format is not supported.",
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "1 duplicate file was already in the selection and was skipped.",
    );
    expect(screen.getByRole("list", { name: "Selected files" }).children)
      .toHaveLength(2);
  });

  it("allows a removed duplicate to be selected again", async () => {
    const user = userEvent.setup({ applyAccept: false });
    renderQueue();
    const file = makeFile();
    const input = screen.getByLabelText("Select document files");

    await user.upload(input, file);
    await screen.findByText("Ready to upload");
    await user.upload(input, makeFile(" REPORT.PDF "));
    expect(screen.getByRole("list", { name: "Selected files" }).children)
      .toHaveLength(1);

    await user.click(
      screen.getByRole("button", {
        name: "Remove report.pdf from selection",
      }),
    );
    expect(screen.getByText("No files selected.")).toBeInTheDocument();

    await user.upload(input, file);
    expect(await screen.findByText("Ready to upload")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Selected files" }).children)
      .toHaveLength(1);
  });

  it("clears the queue and supports selecting files by drag and drop", async () => {
    const user = userEvent.setup({ applyAccept: false });
    renderQueue();
    const dropTarget = screen.getByText(
      "Drop files here, or choose files from your device",
    ).parentElement;

    if (!dropTarget) {
      throw new Error("The document drop target was not rendered.");
    }

    fireEvent.drop(dropTarget, {
      dataTransfer: { files: [makeFile("dropped.pdf")] },
    });
    expect(await screen.findByText("Ready to upload")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(screen.getByText("No files selected.")).toBeInTheDocument();
  });

  it("supports keyboard activation of the file chooser", async () => {
    const user = userEvent.setup();
    renderQueue();
    const input = screen.getByLabelText("Select document files");
    const inputClick = vi.spyOn(input, "click").mockImplementation(() => {});
    const chooseFiles = screen.getByRole("button", { name: "Choose files" });

    chooseFiles.focus();
    await user.keyboard("{Enter}");

    expect(inputClick).toHaveBeenCalledOnce();
  });

  it("sends the intent, uploads to the fake signed URL, reports progress, then finalizes", async () => {
    const user = userEvent.setup({ applyAccept: false });
    const { onRefresh } = renderQueue();
    const file = makeFile();
    fetchMock
      .mockResolvedValueOnce(jsonResponse(uploadIntent()))
      .mockResolvedValueOnce(jsonResponse(finalizedResponse()));

    const xhr = await startUpload(user, file);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(
      "/api/organizations/org-1/documents/upload-intents",
    );
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      fileName: file.name,
      mimeType: "application/pdf",
      sizeBytes: file.size,
    });
    expect(xhr.method).toBe("PUT");
    expect(xhr.url).toBe(signedUploadUrl);
    expect(xhr.withCredentials).toBe(false);
    expect(xhr.headers.get("Content-Type")).toBe("application/pdf");
    expect(xhr.headers.get("x-upsert")).toBe("false");
    expect(xhr.body).toBe(file);

    await act(async () => {
      xhr.reportProgress(55, 100);
    });
    expect(
      screen.getByRole("progressbar", {
        name: "Upload progress for report.pdf",
      }),
    ).toHaveAttribute("aria-valuetext", "55% uploaded");
    expect(screen.getByText("55% uploaded")).toBeInTheDocument();

    await act(async () => {
      xhr.complete();
    });

    expect(
      await screen.findByText("Uploaded and available"),
    ).toBeInTheDocument();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock.mock.calls[1][0]).toBe(
      "/api/organizations/org-1/documents/doc-1/finalize",
    );
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({
      intentId,
    });
    expect(onRefresh).toHaveBeenCalledOnce();
    expect(
      screen.getByText("1 file added to the selection."),
    ).toHaveAttribute("aria-live", "polite");
  });

  it("shows indeterminate progress and cancels without finalizing", async () => {
    const user = userEvent.setup({ applyAccept: false });
    renderQueue();
    fetchMock.mockResolvedValueOnce(jsonResponse(uploadIntent()));

    const xhr = await startUpload(user);
    await act(async () => {
      xhr.reportProgress(0, 0, false);
    });

    expect(
      screen.getByRole("progressbar", {
        name: "Upload progress for report.pdf",
      }),
    ).toHaveAttribute(
      "aria-valuetext",
      "Upload progress is indeterminate",
    );

    await user.click(screen.getByRole("button", { name: "Cancel upload" }));
    expect(
      await screen.findByText(/Upload cancelled in this browser/),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", {
      name: "Retry with a new upload intent",
    })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(xhr.status).toBe(0);
  });

  it("retries a failed Storage upload with a fresh intent", async () => {
    const user = userEvent.setup({ applyAccept: false });
    renderQueue();
    fetchMock
      .mockResolvedValueOnce(jsonResponse(uploadIntent(intentId)))
      .mockResolvedValueOnce(jsonResponse(uploadIntent(secondIntentId, "second-fake-token")))
      .mockResolvedValueOnce(
        jsonResponse(finalizedResponse(secondIntentId)),
      );

    const firstXhr = await startUpload(user);
    await act(async () => {
      firstXhr.complete(500);
    });
    expect(
      await screen.findByText(/Storage rejected the upload \(HTTP 500\)/),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await user.click(
      screen.getByRole("button", {
        name: "Retry with a new upload intent",
      }),
    );
    await waitFor(() => {
      expect(MockXMLHttpRequest.requests).toHaveLength(2);
    });
    const secondXhr = MockXMLHttpRequest.requests[1];

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(secondXhr.url).toContain("token=second-fake-token");
    await act(async () => {
      secondXhr.complete();
    });

    expect(
      await screen.findByText("Uploaded and available"),
    ).toBeInTheDocument();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    expect(JSON.parse(fetchMock.mock.calls[2][1].body)).toEqual({
      intentId: secondIntentId,
    });
  });

  it("does not automatically retry uncertain finalization and offers a refresh", async () => {
    const user = userEvent.setup({ applyAccept: false });
    const { onRefresh } = renderQueue();
    fetchMock
      .mockResolvedValueOnce(jsonResponse(uploadIntent()))
      .mockRejectedValueOnce(new Error("network response was lost"));

    const xhr = await startUpload(user);
    await act(async () => {
      xhr.complete();
    });

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent("Finalization could not be confirmed.");
    expect(
      screen.getByRole("button", { name: "Refresh document list" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", {
        name: "Retry with a new upload intent",
      }),
    ).not.toBeInTheDocument();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(onRefresh).toHaveBeenCalledOnce();

    await user.click(
      screen.getByRole("button", { name: "Refresh document list" }),
    );
    expect(onRefresh).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
