import { describe, expect, it } from "vitest";
import { copy } from "../i18n";
import type { CVData } from "../types/cv";
import {
  MAX_UPLOAD_SIZE_BYTES,
  addExperience,
  addSkill,
  formatDateRange,
  getCurrentMonthInputMax,
  getCvValidationErrors,
  normalizeCvData,
  normalizeEducationField,
  normalizeExperienceHighlight,
  normalizeExperienceField,
  normalizeSkill,
  normalizeApiErrorMessage,
  toMonthInputValue,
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

describe("editing helpers", () => {
  const initialData: CVData = {
    name: null,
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

  it("adds an empty skill without mutating the source object", () => {
    const result = addSkill(initialData);

    expect(result.skills).toEqual([""]);
    expect(initialData.skills).toEqual([]);
  });

  it("adds an empty experience entry", () => {
    const result = addExperience(initialData);

    expect(result.experience).toHaveLength(1);
    expect(result.experience[0]).toMatchObject({
      company: null,
      role: null,
      highlights: [],
    });
  });

  it("removes blank skills and highlights during normalization on blur", () => {
    const result = normalizeCvData({
      ...initialData,
      education: [
        {
          degree: "MBA",
          end_date: "2025-06",
          institution: "U Latina",
          start_date: "2024-01",
        },
        {
          degree: "Ingenieria",
          end_date: "2020-12",
          institution: "UCR",
          start_date: "2016-01",
        },
      ],
      experience: [
        {
          company: " ACME ",
          end_date: " 2024-08 ",
          highlights: ["  ", " shipped improvements "],
          role: " Senior Dev ",
          start_date: " 2024-01 ",
        },
        {
          company: " Beta ",
          end_date: " 2026-04 ",
          highlights: [" Led migration "],
          role: " Lead ",
          start_date: " 2025-03 ",
        },
      ],
      name: "  Laura Campos ",
      personal_info: {
        full_name: null,
      },
      skills: ["React", "   "],
      summary: "  Ingeniera full stack.  ",
    });

    expect(result.name).toBe("Laura Campos");
    expect(result.personal_info.full_name).toBe("Laura Campos");
    expect(result.summary).toBe("Ingeniera full stack.");
    expect(result.skills).toEqual(["React"]);
    expect(result.experience[0]).toMatchObject({
      company: "Beta",
      end_date: "2026-04",
      highlights: ["Led migration"],
      role: "Lead",
      start_date: "2025-03",
    });
    expect(result.experience[1]).toMatchObject({
      company: "ACME",
      end_date: "2024-08",
      highlights: ["shipped improvements"],
      role: "Senior Dev",
      start_date: "2024-01",
    });
    expect(result.education[0]).toMatchObject({
      degree: "MBA",
      start_date: "2024-01",
    });
  });

  it("drops a highlight when it is left blank on blur", () => {
    const result = normalizeExperienceHighlight(
      {
        ...initialData,
        experience: [
          {
            company: "ACME",
            end_date: null,
            highlights: ["Keep me", "   "],
            role: "Engineer",
            start_date: "2024",
          },
        ],
      },
      0,
      1,
    );

    expect(result.experience[0].highlights).toEqual(["Keep me"]);
  });

  it("removes a skill when it is left blank on blur", () => {
    const result = normalizeSkill(
      {
        ...initialData,
        skills: ["React", "   "],
      },
      1,
    );

    expect(result.skills).toEqual(["React"]);
  });

  it("keeps experience order while editing date fields", () => {
    const result = normalizeExperienceField(
      {
        ...initialData,
        experience: [
          {
            company: "ACME",
            end_date: "2024-06",
            highlights: [],
            role: "Engineer",
            start_date: "2024-01",
          },
          {
            company: "Beta",
            end_date: "2026-02",
            highlights: [],
            role: "Lead",
            start_date: "2025-03",
          },
        ],
      },
      0,
      "start_date",
    );

    expect(result.experience.map((item) => item.company)).toEqual([
      "ACME",
      "Beta",
    ]);
  });

  it("keeps education order while editing date fields", () => {
    const result = normalizeEducationField(
      {
        ...initialData,
        education: [
          {
            degree: "MBA",
            end_date: "2020-12",
            institution: "UCR",
            start_date: "2019-01",
          },
          {
            degree: "Bootcamp",
            end_date: "2024-08",
            institution: "Acme Academy",
            start_date: "2024-01",
          },
        ],
      },
      0,
      "end_date",
    );

    expect(result.education.map((item) => item.institution)).toEqual([
      "UCR",
      "Acme Academy",
    ]);
  });

  it("builds validation errors for phone and reversed date ranges", () => {
    const result = getCvValidationErrors({
      ...initialData,
      contact: {
        ...initialData.contact,
        phone: "abc123",
      },
      education: [
        {
          degree: "MBA",
          end_date: "2022-01",
          institution: "UCR",
          start_date: "2023-02",
        },
      ],
      experience: [
        {
          company: "ACME",
          end_date: "2023-01",
          highlights: [],
          role: "Engineer",
          start_date: "2024-01",
        },
      ],
    });

    expect(result.phone).toBe(copy.preview.validationMessages.phoneInvalid);
    expect(result.experienceDateOrder[0]).toBe(
      copy.preview.validationMessages.dateOrder,
    );
    expect(result.educationDateOrder[0]).toBe(
      copy.preview.validationMessages.dateOrder,
    );
    expect(result.hasErrors).toBe(true);
  });

  it("formats month-year ranges for display", () => {
    expect(formatDateRange("2025-03", "2026-01")).toBe("mar 2025 - ene 2026");
    expect(formatDateRange("2024", null)).toBe("2024");
  });

  it("maps existing year-only and present dates into visible month inputs", () => {
    expect(toMonthInputValue("2024")).toBe("2024-01");
    expect(toMonthInputValue("Actualidad")).toBe("2026-08");
    expect(toMonthInputValue("May 2024")).toBe("2024-05");
    expect(toMonthInputValue("2024-05-01")).toBe("2024-05");
  });

  it("rejects end dates later than the current month", () => {
    const result = getCvValidationErrors({
      ...initialData,
      experience: [
        {
          company: "ACME",
          end_date: "2026-09",
          highlights: [],
          role: "Engineer",
          start_date: "2026-01",
        },
      ],
    });

    expect(getCurrentMonthInputMax()).toBe("2026-08");
    expect(result.experienceDateOrder[0]).toBe(
      copy.preview.validationMessages.endDateFuture,
    );
  });

  it("rejects start dates later than the current month", () => {
    const result = getCvValidationErrors({
      ...initialData,
      experience: [
        {
          company: "ACME",
          end_date: null,
          highlights: [],
          role: "Engineer",
          start_date: "2026-09",
        },
      ],
    });

    expect(result.experienceDateOrder[0]).toBe(
      copy.preview.validationMessages.startDateFuture,
    );
  });
});
