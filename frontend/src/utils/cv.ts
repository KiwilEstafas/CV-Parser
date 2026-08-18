import { copy } from "../i18n";
import type {
  CVData,
  EducationItem,
  ExperienceItem,
  ExtraSectionKind,
} from "../types/cv";

const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  "application/pdf",
  "application/x-pdf",
]);

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024;

const EMPTY_CV_DATA: CVData = {
  name: null,
  personal_info: {
    full_name: null,
    first_name: null,
    last_name: null,
  },
  summary: null,
  contact: {
    email: null,
    phone: null,
    location: null,
    linkedin: null,
    website: null,
  },
  experience: [],
  education: [],
  skills: [],
  warnings: [],
};

const SECTION_META: Array<{ kind: ExtraSectionKind; label: string }> = [
  { kind: "skills", label: "skills" },
  { kind: "experience", label: "experiencia" },
  { kind: "education", label: "educacion" },
];

export function getNextSectionMeta(index: number) {
  return SECTION_META[index % SECTION_META.length];
}

export function validateUploadFile(file: File) {
  const fileName = file.name.toLowerCase();

  if (!fileName.endsWith(".pdf")) {
    return copy.app.onlyPdfError;
  }

  if (file.type && !ALLOWED_UPLOAD_MIME_TYPES.has(file.type)) {
    return copy.app.invalidPdfTypeError;
  }

  if (file.size <= 0) {
    return copy.app.emptyFileError;
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return copy.app.fileTooLargeError;
  }

  return null;
}

export function normalizeApiErrorMessage(message: string) {
  const trimmedMessage = message.trim();

  if (!trimmedMessage) {
    return copy.app.parseFallbackError;
  }

  if (/^failed to parse resume:/i.test(trimmedMessage)) {
    const nestedMessage = trimmedMessage.replace(/^failed to parse resume:\s*/i, "");
    const translatedNestedMessage = translateKnownMessage(nestedMessage);

    return translatedNestedMessage ?? copy.app.genericParseError;
  }

  return translateKnownMessage(trimmedMessage) ?? trimmedMessage;
}

export function addPlaceholderSection(
  currentData: CVData | null,
  sectionKind: ExtraSectionKind,
) {
  const baseData = cloneCvData(currentData ?? EMPTY_CV_DATA);

  if (sectionKind === "skills") {
    return {
      ...baseData,
      skills: [...baseData.skills, copy.preview.sections.skills],
    };
  }

  if (sectionKind === "experience") {
    const newExperience: ExperienceItem = {
      company: copy.preview.infoFieldFallbacks.experienceCompany,
      role: copy.preview.infoFieldFallbacks.experienceTitle,
      start_date: null,
      end_date: null,
      highlights: [copy.preview.infoFieldFallbacks.entryPlaceholder],
    };

    return {
      ...baseData,
      experience: [...baseData.experience, newExperience],
    };
  }

  const newEducation: EducationItem = {
    institution: copy.preview.infoFieldFallbacks.educationInstitution,
    degree: copy.preview.infoFieldFallbacks.educationTitle,
    start_date: null,
    end_date: null,
  };

  return {
    ...baseData,
    education: [...baseData.education, newEducation],
  };
}

export function buildProfileDownload(data: CVData) {
  const lines = [
    `${copy.download.sections.name}: ${getBestName(data)}`,
    "",
    `${copy.download.sections.summary}: ${data.summary ?? copy.download.noSummary}`,
    "",
    `${copy.download.sections.contact}:`,
    `- ${copy.download.sections.email}: ${data.contact.email ?? copy.download.noData}`,
    `- ${copy.download.sections.phone}: ${data.contact.phone ?? copy.download.noData}`,
    `- ${copy.download.sections.location}: ${data.contact.location ?? copy.download.noData}`,
    `- ${copy.download.sections.linkedin}: ${data.contact.linkedin ?? copy.download.noData}`,
    `- ${copy.download.sections.website}: ${data.contact.website ?? copy.download.noData}`,
    "",
    `${copy.download.sections.skills}:`,
    ...(data.skills.length
      ? data.skills.map((skill) => `- ${skill}`)
      : [`- ${copy.download.noSkills}`]),
    "",
    `${copy.download.sections.experience}:`,
    ...buildExperienceLines(data),
    "",
    `${copy.download.sections.education}:`,
    ...buildEducationLines(data),
  ];

  return lines.join("\n");
}

function buildExperienceLines(data: CVData) {
  if (!data.experience.length) {
    return [`- ${copy.download.noExperience}`];
  }

  return data.experience.flatMap((item) => {
    const period = [item.start_date, item.end_date].filter(Boolean).join(" - ");
    const header = `${item.role ?? copy.download.roleFallback} | ${item.company ?? copy.download.companyFallback
      }${period ? ` | ${period}` : ""}`;

    if (!item.highlights.length) {
      return [`- ${header}`];
    }

    return [
      `- ${header}`,
      ...item.highlights.map((highlight) => `  * ${highlight}`),
    ];
  });
}

function buildEducationLines(data: CVData) {
  if (!data.education.length) {
    return [`- ${copy.download.noEducation}`];
  }

  return data.education.map((item) => {
    const period = [item.start_date, item.end_date].filter(Boolean).join(" - ");

    return `- ${item.degree ?? copy.download.educationFallback} | ${item.institution ?? copy.download.institutionFallback
      }${period ? ` | ${period}` : ""}`;
  });
}

function cloneCvData(data: CVData): CVData {
  return {
    ...data,
    personal_info: { ...data.personal_info },
    contact: { ...data.contact },
    experience: data.experience.map((item) => ({
      ...item,
      highlights: [...item.highlights],
    })),
    education: data.education.map((item) => ({ ...item })),
    skills: [...data.skills],
    warnings: [...data.warnings],
  };
}

function getBestName(data: CVData) {
  const fullName =
    data.name ??
    data.personal_info.full_name ??
    [data.personal_info.first_name, data.personal_info.last_name]
      .filter(Boolean)
      .join(" ");

  return fullName && fullName.trim().length > 0
    ? fullName
    : copy.download.fallbackName;
}

function translateKnownMessage(message: string) {
  if (/only pdf files are supported/i.test(message)) {
    return copy.app.onlyPdfError;
  }

  if (/this file does not look like a valid pdf/i.test(message)) {
    return copy.app.invalidPdfTypeError;
  }

  if (/no file uploaded/i.test(message)) {
    return copy.app.noFileUploadedError;
  }

  if (
    /file size exceeds the maximum allowed size/i.test(message) ||
    /content of the uploaded file exceeds the maximum allowed size/i.test(message)
  ) {
    return copy.app.fileTooLargeError;
  }

  if (/uploaded file is empty/i.test(message)) {
    return copy.app.emptyFileError;
  }

  if (/uploaded pdf is empty or invalid/i.test(message)) {
    return copy.app.invalidPdfContentError;
  }

  if (/uploaded pdf is corrupted or unreadable/i.test(message)) {
    return copy.app.unreadablePdfError;
  }

  if (/extract any text/i.test(message) || /contains readable text/i.test(message)) {
    return copy.app.noReadableTextError;
  }

  return null;
}
