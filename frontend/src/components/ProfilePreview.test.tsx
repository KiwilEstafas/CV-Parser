import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { copy } from "../i18n";
import { animationResponse, createCvData, createJsonResponse } from "../test/helpers";
import { ProfilePreview } from "./ProfilePreview";

function mockProfileAnimationFetch() {
  return vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(createJsonResponse(animationResponse));
}

describe("ProfilePreview", () => {
  it("shows the loading banner while the profile is being prepared", () => {
    mockProfileAnimationFetch();

    render(
      <ProfilePreview
        data={null}
        errorMessage={null}
        hasParsedData={false}
        isEditMode={false}
        isDownloading={false}
        isLoading
        onDataChange={vi.fn()}
        onDownload={vi.fn()}
        onToggleEditMode={vi.fn()}
      />,
    );

    expect(screen.getByText(copy.preview.statePanel.loadingTitle)).toBeInTheDocument();
    expect(
      screen.getByText(copy.preview.statePanel.loadingDescription),
    ).toBeInTheDocument();
  });

  it("renders contact links and missing inline states after parsing", () => {
    mockProfileAnimationFetch();
    const data = createCvData({
      contact: {
        email: "juan@example.com",
        linkedin: "linkedin.com/in/juan",
        location: null,
        phone: null,
        website: "juan.dev",
      },
      summary: null,
    });

    render(
      <ProfilePreview
        data={data}
        errorMessage={null}
        hasParsedData
        isEditMode={false}
        isDownloading={false}
        isLoading={false}
        onDataChange={vi.fn()}
        onDownload={vi.fn()}
        onToggleEditMode={vi.fn()}
      />,
    );

    expect(screen.getByText(copy.preview.missingSummary)).toBeInTheDocument();
    expect(screen.getByText(copy.preview.statusLabels.summaryMissing)).toBeInTheDocument();
    expect(screen.getAllByText(copy.preview.statusLabels.fieldMissing)).toHaveLength(2);

    expect(screen.getByRole("link", { name: "juan@example.com" })).toHaveAttribute(
      "href",
      "mailto:juan@example.com",
    );

    const websiteLink = screen.getByRole("link", { name: "juan.dev" });
    expect(websiteLink).toHaveAttribute("href", "https://juan.dev");
    expect(websiteLink).toHaveAttribute("target", "_blank");

    const linkedInLink = screen.getByRole("link", {
      name: "linkedin.com/in/juan",
    });
    expect(linkedInLink).toHaveAttribute(
      "href",
      "https://linkedin.com/in/juan",
    );
    expect(linkedInLink).toHaveAttribute("target", "_blank");
  });

  it("shows missing section blocks when experience and education are absent", () => {
    mockProfileAnimationFetch();
    const data = createCvData({
      education: [],
      experience: [],
      skills: [],
    });

    render(
      <ProfilePreview
        data={data}
        errorMessage={null}
        hasParsedData
        isEditMode={false}
        isDownloading={false}
        isLoading={false}
        onDataChange={vi.fn()}
        onDownload={vi.fn()}
        onToggleEditMode={vi.fn()}
      />,
    );

    expect(screen.getByText(copy.preview.missingSkillsTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.preview.missingExperienceTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.preview.missingEducationTitle)).toBeInTheDocument();
  });

  it("shows a downloading state while the pdf export is in progress", () => {
    mockProfileAnimationFetch();

    render(
      <ProfilePreview
        data={createCvData()}
        errorMessage={null}
        hasParsedData
        isEditMode={false}
        isDownloading
        isLoading={false}
        onDataChange={vi.fn()}
        onDownload={vi.fn()}
        onToggleEditMode={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", { name: copy.preview.downloadingButton }),
    ).toBeDisabled();
  });

  it("renders inline editors when edit mode is active", () => {
    mockProfileAnimationFetch();

    render(
      <ProfilePreview
        data={createCvData()}
        errorMessage={null}
        hasParsedData
        isEditMode
        isDownloading={false}
        isLoading={false}
        onDataChange={vi.fn()}
        onDownload={vi.fn()}
        onToggleEditMode={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("textbox", { name: copy.preview.fieldLabels.fullName }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: copy.preview.finishEditingButton }),
    ).toBeInTheDocument();
  });
});
