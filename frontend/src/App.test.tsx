import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { copy } from "./i18n";
import { animationResponse, createCvData, createJsonResponse } from "./test/helpers";
import App from "./App";

function requestUrl(input: Parameters<typeof fetch>[0]) {
  if (typeof input === "string") {
    return input;
  }

  if (input instanceof URL) {
    return input.toString();
  }

  return input.url;
}

function mockAppFetch(options?: {
  exportResponse?: Response;
  parseResponse?: Response;
}) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = requestUrl(input);

    if (url.includes("/api/parse")) {
      return (
        options?.parseResponse ??
        createJsonResponse({
          data: createCvData(),
          success: true,
          warnings: [],
        })
      );
    }

    if (url.includes("/api/export-pdf")) {
      return (
        options?.exportResponse ??
        new Response(new Blob(["%PDF-1.4"], { type: "application/pdf" }), {
          headers: {
            "Content-Type": "application/pdf",
          },
          status: 200,
        })
      );
    }

    return createJsonResponse(animationResponse);
  });
}

describe("App", () => {
  beforeEach(() => {
    document.title = "CV Parser";
    vi.restoreAllMocks();
  });

  it("shows a validation error and skips the parse request for non-pdf files", async () => {
    const fetchMock = mockAppFetch();
    const { container } = render(<App />);
    const input = container.querySelector('input[type="file"]');

    if (!input) {
      throw new Error("No se encontro el input de archivos.");
    }

    fireEvent.change(input, {
      target: {
        files: [
          new File(["resume"], "resume.docx", {
            type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          }),
        ],
      },
    });

    expect(await screen.findByRole("alert")).toHaveTextContent(copy.app.onlyPdfError);
    expect(await screen.findAllByText(copy.app.onlyPdfError)).toHaveLength(2);

    const parseCalls = fetchMock.mock.calls.filter(([request]) =>
      requestUrl(request).includes("/api/parse"),
    );

    expect(parseCalls).toHaveLength(0);
  });

  it("renders the parsed profile after a successful upload", async () => {
    const parsedData = createCvData({
      name: "Laura Campos",
      summary: "Ingeniera full stack enfocada en producto y experiencia de usuario.",
    });
    const fetchMock = mockAppFetch({
      parseResponse: createJsonResponse({
        data: parsedData,
        success: true,
        warnings: [],
      }),
    });
    const { container } = render(<App />);
    const input = container.querySelector('input[type="file"]');

    if (!input) {
      throw new Error("No se encontro el input de archivos.");
    }

    fireEvent.change(input, {
      target: {
        files: [
          new File(["resume"], "resume.pdf", {
            type: "application/pdf",
          }),
        ],
      },
    });

    expect(await screen.findByRole("heading", { name: "Laura Campos" })).toBeInTheDocument();
    expect(screen.getByText(parsedData.summary as string)).toBeInTheDocument();

    await waitFor(() => {
      const parseCalls = fetchMock.mock.calls.filter(([request]) =>
        requestUrl(request).includes("/api/parse"),
      );

      expect(parseCalls).toHaveLength(1);
    });
  });

  it("downloads the generated PDF after preparing the CV", async () => {
    const parsedData = createCvData({
      name: "Laura Campos",
    });
    const clickMock = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);
    const createObjectUrlMock = vi
      .spyOn(URL, "createObjectURL")
      .mockReturnValue("blob:resume-pdf");
    const revokeObjectUrlMock = vi
      .spyOn(URL, "revokeObjectURL")
      .mockImplementation(() => undefined);

    const fetchMock = mockAppFetch({
      parseResponse: createJsonResponse({
        data: parsedData,
        success: true,
        warnings: [],
      }),
    });

    const { container } = render(<App />);
    const input = container.querySelector('input[type="file"]');

    if (!input) {
      throw new Error("No se encontro el input de archivos.");
    }

    fireEvent.change(input, {
      target: {
        files: [
          new File(["resume"], "resume.pdf", {
            type: "application/pdf",
          }),
        ],
      },
    });

    await screen.findByRole("heading", { name: "Laura Campos" });

    const printButton = screen.getByRole("button", {
      name: copy.preview.downloadButton,
    });

    await waitFor(() => {
      expect(printButton).toBeEnabled();
    });

    fireEvent.click(printButton);

    await waitFor(() => {
      const exportCalls = fetchMock.mock.calls.filter(([request]) =>
        requestUrl(request).includes("/api/export-pdf"),
      );

      expect(exportCalls).toHaveLength(1);
    });

    expect(clickMock).toHaveBeenCalledTimes(1);
    expect(createObjectUrlMock).toHaveBeenCalledTimes(1);
    expect(revokeObjectUrlMock).toHaveBeenCalledWith("blob:resume-pdf");
  });
});
