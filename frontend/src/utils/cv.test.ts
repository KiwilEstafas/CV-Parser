import { describe, expect, it } from "vitest";
import { copy } from "../i18n";
import type { CVData } from "../types/cv";
import {
  MAX_UPLOAD_SIZE_BYTES,
  addPlaceholderSection,
  getNextSectionMeta,
  normalizeApiErrorMessage,
  validateUploadFile,
} from "./cv";

describe("validateUploadFile", () => {
  it("accepts a valid pdf file", () => {
    const file = new File(["cv"], "resume.pdf", {
      type: "application/pdf",
    });

    expect(validateUploadFile(file)).toBeNull();
  });

  it("rejects files that do not end in .pdf", () => {
    const file = new File(["cv"], "resume.docx", {
      type: "application/pdf",
    });

    expect(validateUploadFile(file)).toBe(copy.app.onlyPdfError);
  });

  it("rejects files with an unsupported pdf mime type", () => {
    const file = new File(["cv"], "resume.pdf", {
      type: "application/msword",
    });

    expect(validateUploadFile(file)).toBe(copy.app.invalidPdfTypeError);
  });

  it("rejects empty files", () => {
    const file = new File([], "resume.pdf", {
      type: "application/pdf",
    });

    expect(validateUploadFile(file)).toBe(copy.app.emptyFileError);
  });

  it("rejects files larger than the configured limit", () => {
    const file = new File(
      [new Uint8Array(MAX_UPLOAD_SIZE_BYTES + 1)],
      "resume.pdf",
      {
        type: "application/pdf",
      },
    );

    expect(validateUploadFile(file)).toBe(copy.app.fileTooLargeError);
  });
});

describe("normalizeApiErrorMessage", () => {
  it("returns the fallback message when the backend message is empty", () => {
    expect(normalizeApiErrorMessage("   ")).toBe(copy.app.parseFallbackError);
  });

  it("translates known nested parse errors", () => {
    expect(
      normalizeApiErrorMessage(
        "Failed to parse resume: could not extract any text from the uploaded pdf",
      ),
    ).toBe(copy.app.noReadableTextError);
  });

  it("keeps unknown backend messages after trimming them", () => {
    expect(normalizeApiErrorMessage("  Backend custom error  ")).toBe(
      "Backend custom error",
    );
  });
});

describe("addPlaceholderSection", () => {
  const initialData: CVData = {
    contact: {
      email: null,
      linkedin: null,
      location: null,
      phone: null,
      website: null,
    },
    education: [],
    experience: [],
    personal_info: {},
    skills: [],
    summary: null,
    warnings: [],
  };

  it("adds a placeholder skill without mutating the source object", () => {
    const result = addPlaceholderSection(initialData, "skills");

    expect(result.skills).toEqual([copy.preview.sections.skills]);
    expect(initialData.skills).toEqual([]);
  });

  it("adds a placeholder experience entry", () => {
    const result = addPlaceholderSection(initialData, "experience");

    expect(result.experience).toHaveLength(1);
    expect(result.experience[0]).toMatchObject({
      company: copy.preview.infoFieldFallbacks.experienceCompany,
      role: copy.preview.infoFieldFallbacks.experienceTitle,
    });
  });

  it("adds a placeholder education entry", () => {
    const result = addPlaceholderSection(initialData, "education");

    expect(result.education).toHaveLength(1);
    expect(result.education[0]).toMatchObject({
      degree: copy.preview.infoFieldFallbacks.educationTitle,
      institution: copy.preview.infoFieldFallbacks.educationInstitution,
    });
  });
});

describe("getNextSectionMeta", () => {
  it("cycles through the supported section kinds", () => {
    expect(getNextSectionMeta(0)).toMatchObject({ kind: "skills" });
    expect(getNextSectionMeta(1)).toMatchObject({ kind: "experience" });
    expect(getNextSectionMeta(2)).toMatchObject({ kind: "education" });
    expect(getNextSectionMeta(3)).toMatchObject({ kind: "skills" });
  });
});
