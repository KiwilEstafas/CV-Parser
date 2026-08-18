import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { copy } from "../i18n";
import { animationResponse, createJsonResponse } from "../test/helpers";
import { UploadPanel } from "./UploadPanel";

function mockAnimationFetch() {
  return vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(createJsonResponse(animationResponse));
}

describe("UploadPanel", () => {
  it("renders the idle state and restricts the input to pdf files", async () => {
    mockAnimationFetch();
    const { container } = render(
      <UploadPanel
        errorMessage={null}
        hasParsedData={false}
        isLoading={false}
        onFileSelected={vi.fn()}
        selectedFileName={null}
      />,
    );

    expect(screen.getByText(copy.upload.idleTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.upload.selectFileButton)).toBeInTheDocument();

    const input = container.querySelector('input[type="file"]');

    expect(input).toHaveAttribute("accept", "application/pdf,.pdf");

    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledTimes(2);
    });
  });

  it("calls onFileSelected when the user chooses a file", () => {
    mockAnimationFetch();
    const onFileSelected = vi.fn();
    const { container } = render(
      <UploadPanel
        errorMessage={null}
        hasParsedData={false}
        isLoading={false}
        onFileSelected={onFileSelected}
        selectedFileName={null}
      />,
    );

    const input = container.querySelector('input[type="file"]');
    const file = new File(["resume"], "resume.pdf", {
      type: "application/pdf",
    });

    if (!input) {
      throw new Error("No se encontro el input de archivos.");
    }

    fireEvent.change(input, {
      target: {
        files: [file],
      },
    });

    expect(onFileSelected).toHaveBeenCalledWith(file);
  });

  it("shows the translated upload error in an alert", () => {
    mockAnimationFetch();
    render(
      <UploadPanel
        errorMessage={copy.app.onlyPdfError}
        hasParsedData={false}
        isLoading={false}
        onFileSelected={vi.fn()}
        selectedFileName="resume.docx"
      />,
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText(copy.upload.errorTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.app.onlyPdfError)).toBeInTheDocument();
    expect(screen.getByText("resume.docx")).toBeInTheDocument();
  });
});
