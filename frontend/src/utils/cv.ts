import { copy } from "../i18n";
import type {
  ContactInfo,
  CVData,
  EducationItem,
  ExperienceItem,
} from "../types/cv";

const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  "application/pdf",
  "application/x-pdf",
]);

const MONTH_INPUT_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;
const YEAR_ONLY_PATTERN = /^(19|20)\d{2}$/;
const PRESENT_DATE_PATTERN = /^(actualidad|presente|current|present)$/i;
const PHONE_ALLOWED_PATTERN = /^\+?[0-9() ]*$/;
const MONTH_LABELS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];
const MONTH_NAME_TO_NUMBER: Record<string, string> = {
  jan: "01",
  january: "01",
  ene: "01",
  enero: "01",
  feb: "02",
  february: "02",
  febrero: "02",
  mar: "03",
  march: "03",
  marzo: "03",
  apr: "04",
  april: "04",
  abr: "04",
  abril: "04",
  may: "05",
  mayo: "05",
  jun: "06",
  june: "06",
  junio: "06",
  jul: "07",
  july: "07",
  julio: "07",
  aug: "08",
  august: "08",
  ago: "08",
  agosto: "08",
  sep: "09",
  sept: "09",
  september: "09",
  septiembre: "09",
  set: "09",
  setiembre: "09",
  oct: "10",
  october: "10",
  octubre: "10",
  nov: "11",
  november: "11",
  noviembre: "11",
  dec: "12",
  december: "12",
  dic: "12",
  diciembre: "12",
};

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024;

export const FIELD_LIMITS = {
  company: 96,
  degree: 120,
  email: 120,
  fullName: 100,
  highlight: 240,
  institution: 100,
  linkedin: 160,
  location: 100,
  phone: 24,
  role: 96,
  skill: 40,
  summary: 700,
  website: 160,
} as const;

type ContactField = keyof ContactInfo;
type ExperienceField = Exclude<keyof ExperienceItem, "highlights">;
type EducationField = keyof EducationItem;

export type CvValidationErrors = {
  educationDateOrder: Record<number, string>;
  experienceDateOrder: Record<number, string>;
  hasErrors: boolean;
  messages: string[];
  phone: string | null;
};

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

export function getCvValidationErrors(data: CVData): CvValidationErrors {
  const phone = isPhoneValueValid(data.contact.phone)
    ? null
    : copy.preview.validationMessages.phoneInvalid;
  const experienceDateOrder = buildDateOrderErrors(data.experience);
  const educationDateOrder = buildDateOrderErrors(data.education);
  const messages = Array.from(
    new Set(
      [
        phone,
        ...Object.values(experienceDateOrder),
        ...Object.values(educationDateOrder),
      ].filter((message): message is string => Boolean(message)),
    ),
  );

  return {
    educationDateOrder,
    experienceDateOrder,
    hasErrors: messages.length > 0,
    messages,
    phone,
  };
}

export function setFullName(data: CVData, value: string) {
  const baseData = cloneCvData(data);
  const nextValue = limitText(value, FIELD_LIMITS.fullName);

  return {
    ...baseData,
    name: nextValue,
    personal_info: {
      ...baseData.personal_info,
      full_name: nextValue,
    },
  };
}

export function normalizeFullName(data: CVData) {
  const baseData = cloneCvData(data);
  const normalizedName = normalizeNullableText(
    baseData.name ?? baseData.personal_info.full_name,
  );

  return {
    ...baseData,
    name: normalizedName,
    personal_info: {
      ...baseData.personal_info,
      full_name: normalizedName,
    },
  };
}

export function setSummary(data: CVData, value: string) {
  return {
    ...cloneCvData(data),
    summary: limitText(value, FIELD_LIMITS.summary),
  };
}

export function normalizeSummary(data: CVData) {
  const baseData = cloneCvData(data);

  return {
    ...baseData,
    summary: normalizeNullableText(baseData.summary),
  };
}

export function setContactField(
  data: CVData,
  field: ContactField,
  value: string,
) {
  const baseData = cloneCvData(data);

  return {
    ...baseData,
    contact: {
      ...baseData.contact,
      [field]: limitText(value, getContactFieldLimit(field)),
    },
  };
}

export function normalizeContactField(data: CVData, field: ContactField) {
  const baseData = cloneCvData(data);

  return {
    ...baseData,
    contact: {
      ...baseData.contact,
      [field]:
        field === "phone"
          ? normalizePhoneValue(baseData.contact[field])
          : normalizeNullableText(baseData.contact[field]),
    },
  };
}

export function addSkill(data: CVData) {
  const baseData = cloneCvData(data);

  return {
    ...baseData,
    skills: [...baseData.skills, ""],
  };
}

export function setSkill(data: CVData, index: number, value: string) {
  const baseData = cloneCvData(data);

  return {
    ...baseData,
    skills: replaceListItem(baseData.skills, index, () =>
      limitText(value, FIELD_LIMITS.skill),
    ),
  };
}

export function normalizeSkill(data: CVData, index: number) {
  const baseData = cloneCvData(data);
  const currentValue = baseData.skills[index];

  if (typeof currentValue !== "string") {
    return baseData;
  }

  const normalizedValue = normalizeNullableText(currentValue);

  if (!normalizedValue) {
    return removeSkill(baseData, index);
  }

  return {
    ...baseData,
    skills: replaceListItem(baseData.skills, index, () => normalizedValue),
  };
}

export function removeSkill(data: CVData, index: number) {
  const baseData = cloneCvData(data);

  return {
    ...baseData,
    skills: removeListItem(baseData.skills, index),
  };
}

export function addExperience(data: CVData) {
  const baseData = cloneCvData(data);

  return {
    ...baseData,
    experience: [...baseData.experience, createEmptyExperienceItem()],
  };
}

export function setExperienceField(
  data: CVData,
  index: number,
  field: ExperienceField,
  value: string,
) {
  return updateExperienceItem(data, index, (item) => ({
    ...item,
    [field]:
      field === "start_date" || field === "end_date"
        ? value
        : limitText(value, getExperienceFieldLimit(field)),
  }));
}

export function normalizeExperienceField(
  data: CVData,
  index: number,
  field: ExperienceField,
) {
  return updateExperienceItem(data, index, (item) => ({
    ...item,
    [field]: normalizeNullableText(item[field]),
  }));
}

export function removeExperience(data: CVData, index: number) {
  const baseData = cloneCvData(data);

  return {
    ...baseData,
    experience: removeListItem(baseData.experience, index),
  };
}

export function addExperienceHighlight(data: CVData, experienceIndex: number) {
  return updateExperienceItem(data, experienceIndex, (item) => ({
    ...item,
    highlights: [...item.highlights, ""],
  }));
}

export function setExperienceHighlight(
  data: CVData,
  experienceIndex: number,
  highlightIndex: number,
  value: string,
) {
  return updateExperienceItem(data, experienceIndex, (item) => ({
    ...item,
    highlights: replaceListItem(item.highlights, highlightIndex, () =>
      limitText(value, FIELD_LIMITS.highlight),
    ),
  }));
}

export function normalizeExperienceHighlight(
  data: CVData,
  experienceIndex: number,
  highlightIndex: number,
) {
  return updateExperienceItem(data, experienceIndex, (item) => {
    const currentValue = item.highlights[highlightIndex];

    if (typeof currentValue !== "string") {
      return item;
    }

    const normalizedValue = normalizeNullableText(currentValue);

    return {
      ...item,
      highlights: normalizedValue
        ? replaceListItem(item.highlights, highlightIndex, () => normalizedValue)
        : removeListItem(item.highlights, highlightIndex),
    };
  });
}

export function removeExperienceHighlight(
  data: CVData,
  experienceIndex: number,
  highlightIndex: number,
) {
  return updateExperienceItem(data, experienceIndex, (item) => ({
    ...item,
    highlights: removeListItem(item.highlights, highlightIndex),
  }));
}

export function addEducation(data: CVData) {
  const baseData = cloneCvData(data);

  return {
    ...baseData,
    education: [...baseData.education, createEmptyEducationItem()],
  };
}

export function setEducationField(
  data: CVData,
  index: number,
  field: EducationField,
  value: string,
) {
  return updateEducationItem(data, index, (item) => ({
    ...item,
    [field]:
      field === "start_date" || field === "end_date"
        ? value
        : limitText(value, getEducationFieldLimit(field)),
  }));
}

export function normalizeEducationField(
  data: CVData,
  index: number,
  field: EducationField,
) {
  return updateEducationItem(data, index, (item) => ({
    ...item,
    [field]: normalizeNullableText(item[field]),
  }));
}

export function removeEducation(data: CVData, index: number) {
  const baseData = cloneCvData(data);

  return {
    ...baseData,
    education: removeListItem(baseData.education, index),
  };
}

export function normalizeCvData(data: CVData): CVData {
  const baseData = cloneCvData(data);
  const canonicalName = normalizeNullableText(
    baseData.name ??
    baseData.personal_info.full_name ??
    [baseData.personal_info.first_name, baseData.personal_info.last_name]
      .filter(Boolean)
      .join(" "),
  );
  const experience = sortEntriesByDate(
    baseData.experience
      .map((item) => normalizeExperienceItem(item))
      .filter(hasMeaningfulExperience),
  );
  const education = sortEntriesByDate(
    baseData.education
      .map((item) => normalizeEducationItem(item))
      .filter(hasMeaningfulEducation),
  );

  return {
    ...baseData,
    name: canonicalName,
    personal_info: {
      ...baseData.personal_info,
      full_name: canonicalName,
      first_name: normalizeNullableText(baseData.personal_info.first_name),
      last_name: normalizeNullableText(baseData.personal_info.last_name),
    },
    summary: normalizeNullableText(baseData.summary),
    contact: normalizeContact(baseData.contact),
    education,
    experience,
    skills: baseData.skills
      .map((skill) => normalizeNullableText(skill))
      .filter((skill): skill is string => Boolean(skill)),
    warnings: baseData.warnings
      .map((warning) => warning.trim())
      .filter((warning) => warning.length > 0),
  };
}

export function buildProfileDownload(data: CVData) {
  const normalizedData = normalizeCvData(data);
  const lines = [
    `${copy.download.sections.name}: ${getBestName(normalizedData)}`,
    "",
    `${copy.download.sections.summary}: ${normalizedData.summary ?? copy.download.noSummary}`,
    "",
    `${copy.download.sections.contact}:`,
    `- ${copy.download.sections.email}: ${normalizedData.contact.email ?? copy.download.noData}`,
    `- ${copy.download.sections.phone}: ${normalizedData.contact.phone ?? copy.download.noData}`,
    `- ${copy.download.sections.location}: ${normalizedData.contact.location ?? copy.download.noData}`,
    `- ${copy.download.sections.linkedin}: ${normalizedData.contact.linkedin ?? copy.download.noData}`,
    `- ${copy.download.sections.website}: ${normalizedData.contact.website ?? copy.download.noData}`,
    "",
    `${copy.download.sections.skills}:`,
    ...(normalizedData.skills.length
      ? normalizedData.skills.map((skill) => `- ${skill}`)
      : [`- ${copy.download.noSkills}`]),
    "",
    `${copy.download.sections.experience}:`,
    ...buildExperienceLines(normalizedData),
    "",
    `${copy.download.sections.education}:`,
    ...buildEducationLines(normalizedData),
  ];

  return lines.join("\n");
}

export function formatDateLabel(value: string | null | undefined) {
  const normalizedValue = normalizeNullableText(value);

  if (!normalizedValue) {
    return null;
  }

  if (PRESENT_DATE_PATTERN.test(normalizedValue)) {
    return "Actualidad";
  }

  const monthMatch = normalizedValue.match(MONTH_INPUT_PATTERN);

  if (monthMatch) {
    return `${MONTH_LABELS[Number(monthMatch[2]) - 1]} ${monthMatch[1]}`;
  }

  if (YEAR_ONLY_PATTERN.test(normalizedValue)) {
    return normalizedValue;
  }

  return normalizedValue;
}

export function formatDateRange(
  startDate: string | null | undefined,
  endDate: string | null | undefined,
) {
  const formattedStart = formatDateLabel(startDate);
  const formattedEnd = formatDateLabel(endDate);

  if (formattedStart && formattedEnd) {
    return `${formattedStart} - ${formattedEnd}`;
  }

  return formattedStart ?? formattedEnd;
}

export function toMonthInputValue(value: string | null | undefined) {
  const normalizedValue = normalizeNullableText(value);

  if (!normalizedValue) {
    return "";
  }

  if (normalizedValue.match(MONTH_INPUT_PATTERN)) {
    return normalizedValue;
  }

  if (normalizedValue.match(YEAR_ONLY_PATTERN)) {
    return `${normalizedValue}-01`;
  }

  if (PRESENT_DATE_PATTERN.test(normalizedValue)) {
    return getCurrentMonthInputMax();
  }

  const delimitedYearMonth = normalizedValue.match(
    /^(\d{4})[-/.](0?[1-9]|1[0-2])(?:[-/.]\d{1,2})?$/,
  );

  if (delimitedYearMonth) {
    return `${delimitedYearMonth[1]}-${String(Number(delimitedYearMonth[2])).padStart(2, "0")}`;
  }

  const delimitedMonthYear = normalizedValue.match(
    /^(0?[1-9]|1[0-2])[-/.](\d{4})$/,
  );

  if (delimitedMonthYear) {
    return `${delimitedMonthYear[2]}-${String(Number(delimitedMonthYear[1])).padStart(2, "0")}`;
  }

  const monthNameYear = normalizedValue.match(
    /^([a-zA-ZáéíóúÁÉÍÓÚñÑ.]+)\s+(\d{4})$/,
  );

  if (monthNameYear) {
    const monthNumber = getMonthNumberFromToken(monthNameYear[1]);

    if (monthNumber) {
      return `${monthNameYear[2]}-${monthNumber}`;
    }
  }

  const yearMonthName = normalizedValue.match(
    /^(\d{4})\s+([a-zA-ZáéíóúÁÉÍÓÚñÑ.]+)$/,
  );

  if (yearMonthName) {
    const monthNumber = getMonthNumberFromToken(yearMonthName[2]);

    if (monthNumber) {
      return `${yearMonthName[1]}-${monthNumber}`;
    }
  }

  return "";
}

export function getCurrentMonthInputMax() {
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = String(currentDate.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

export function isPhoneValueValid(value: string | null | undefined) {
  const normalizedValue = normalizeNullableText(value);

  if (!normalizedValue) {
    return true;
  }

  return PHONE_ALLOWED_PATTERN.test(normalizedValue);
}

export function cloneCvData(data: CVData): CVData {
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

function buildExperienceLines(data: CVData) {
  if (!data.experience.length) {
    return [`- ${copy.download.noExperience}`];
  }

  return data.experience.flatMap((item) => {
    const period = formatDateRange(item.start_date, item.end_date);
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
    const period = formatDateRange(item.start_date, item.end_date);

    return `- ${item.degree ?? copy.download.educationFallback} | ${item.institution ?? copy.download.institutionFallback
      }${period ? ` | ${period}` : ""}`;
  });
}

function createEmptyExperienceItem(): ExperienceItem {
  return {
    company: null,
    role: null,
    start_date: null,
    end_date: null,
    highlights: [],
  };
}

function createEmptyEducationItem(): EducationItem {
  return {
    institution: null,
    degree: null,
    start_date: null,
    end_date: null,
  };
}

function buildDateOrderErrors<
  T extends { end_date?: string | null; start_date?: string | null },
>(items: T[]) {
  return items.reduce<Record<number, string>>((errors, item, index) => {
    const message = getDateOrderError(item.start_date, item.end_date);

    if (message) {
      errors[index] = message;
    }

    return errors;
  }, {});
}

function getDateOrderError(
  startDate: string | null | undefined,
  endDate: string | null | undefined,
) {
  const comparableStart = getComparableDateValue(startDate);
  const comparableEnd = getComparableDateValue(endDate);
  const currentComparableMonth = getComparableDateValue(getCurrentMonthInputMax());

  if (
    comparableStart !== null &&
    currentComparableMonth !== null &&
    comparableStart > currentComparableMonth
  ) {
    return copy.preview.validationMessages.startDateFuture;
  }

  if (
    comparableEnd !== null &&
    currentComparableMonth !== null &&
    comparableEnd > currentComparableMonth
  ) {
    return copy.preview.validationMessages.endDateFuture;
  }

  if (
    comparableStart !== null &&
    comparableEnd !== null &&
    comparableEnd < comparableStart
  ) {
    return copy.preview.validationMessages.dateOrder;
  }

  return null;
}

function updateExperienceItem(
  data: CVData,
  index: number,
  updater: (item: ExperienceItem) => ExperienceItem,
) {
  const baseData = cloneCvData(data);

  return {
    ...baseData,
    experience: replaceListItem(baseData.experience, index, updater),
  };
}

function updateEducationItem(
  data: CVData,
  index: number,
  updater: (item: EducationItem) => EducationItem,
) {
  const baseData = cloneCvData(data);

  return {
    ...baseData,
    education: replaceListItem(baseData.education, index, updater),
  };
}

function replaceListItem<T>(
  items: T[],
  index: number,
  updater: (item: T) => T,
) {
  return items.map((item, currentIndex) =>
    currentIndex === index ? updater(item) : item,
  );
}

function removeListItem<T>(items: T[], index: number) {
  return items.filter((_, currentIndex) => currentIndex !== index);
}

function sortEntriesByDate<
  T extends { end_date?: string | null; start_date?: string | null },
>(items: T[]) {
  return items
    .map((item, index) => ({
      index,
      item,
      endKey:
        getComparableDateValue(item.end_date) ??
        getComparableDateValue(item.start_date),
      startKey:
        getComparableDateValue(item.start_date) ??
        getComparableDateValue(item.end_date),
    }))
    .sort((left, right) => {
      const startComparison = compareSortKeyDesc(left.startKey, right.startKey);

      if (startComparison !== 0) {
        return startComparison;
      }

      const endComparison = compareSortKeyDesc(left.endKey, right.endKey);

      if (endComparison !== 0) {
        return endComparison;
      }

      return left.index - right.index;
    })
    .map(({ item }) => item);
}

function compareSortKeyDesc(left: number | null, right: number | null) {
  if (left === right) {
    return 0;
  }

  if (left === null) {
    return 1;
  }

  if (right === null) {
    return -1;
  }

  return right - left;
}

function getComparableDateValue(value: string | null | undefined) {
  const normalizedValue = normalizeNullableText(value);

  if (!normalizedValue) {
    return null;
  }

  if (PRESENT_DATE_PATTERN.test(normalizedValue)) {
    const currentDate = new Date();
    return currentDate.getFullYear() * 100 + currentDate.getMonth() + 1;
  }

  const monthMatch = normalizedValue.match(MONTH_INPUT_PATTERN);

  if (monthMatch) {
    return Number(monthMatch[1]) * 100 + Number(monthMatch[2]);
  }

  if (normalizedValue.match(YEAR_ONLY_PATTERN)) {
    return Number(normalizedValue) * 100 + 1;
  }

  return null;
}

function getContactFieldLimit(field: ContactField) {
  if (field === "email") {
    return FIELD_LIMITS.email;
  }

  if (field === "linkedin") {
    return FIELD_LIMITS.linkedin;
  }

  if (field === "location") {
    return FIELD_LIMITS.location;
  }

  if (field === "phone") {
    return FIELD_LIMITS.phone;
  }

  return FIELD_LIMITS.website;
}

function getExperienceFieldLimit(field: ExperienceField) {
  if (field === "company") {
    return FIELD_LIMITS.company;
  }

  if (field === "role") {
    return FIELD_LIMITS.role;
  }

  return 7;
}

function getEducationFieldLimit(field: EducationField) {
  if (field === "institution") {
    return FIELD_LIMITS.institution;
  }

  if (field === "degree") {
    return FIELD_LIMITS.degree;
  }

  return 7;
}

function normalizeContact(contact: ContactInfo): ContactInfo {
  return {
    email: normalizeNullableText(contact.email),
    phone: normalizePhoneValue(contact.phone),
    location: normalizeNullableText(contact.location),
    linkedin: normalizeNullableText(contact.linkedin),
    website: normalizeNullableText(contact.website),
  };
}

function normalizeExperienceItem(item: ExperienceItem): ExperienceItem {
  return {
    company: normalizeNullableText(item.company),
    role: normalizeNullableText(item.role),
    start_date: normalizeNullableText(item.start_date),
    end_date: normalizeNullableText(item.end_date),
    highlights: item.highlights
      .map((highlight) => normalizeNullableText(highlight))
      .filter((highlight): highlight is string => Boolean(highlight)),
  };
}

function normalizeEducationItem(item: EducationItem): EducationItem {
  return {
    institution: normalizeNullableText(item.institution),
    degree: normalizeNullableText(item.degree),
    start_date: normalizeNullableText(item.start_date),
    end_date: normalizeNullableText(item.end_date),
  };
}

function normalizePhoneValue(value: string | null | undefined) {
  const normalizedValue = normalizeNullableText(value);

  if (!normalizedValue) {
    return null;
  }

  return normalizedValue.replace(/[-.]/g, "").replace(/\s+/g, " ").trim();
}

function getMonthNumberFromToken(value: string) {
  const normalizedToken = value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\./g, "");

  return MONTH_NAME_TO_NUMBER[normalizedToken] ?? null;
}

function hasMeaningfulExperience(item: ExperienceItem) {
  return (
    hasText(item.company) ||
    hasText(item.role) ||
    hasText(item.start_date) ||
    hasText(item.end_date) ||
    item.highlights.length > 0
  );
}

function hasMeaningfulEducation(item: EducationItem) {
  return (
    hasText(item.institution) ||
    hasText(item.degree) ||
    hasText(item.start_date) ||
    hasText(item.end_date)
  );
}

function normalizeNullableText(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const trimmedValue = value.trim();
  return trimmedValue.length > 0 ? trimmedValue : null;
}

function limitText(value: string, maxLength: number) {
  return value.slice(0, maxLength);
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

function hasText(value: string | null | undefined) {
  return Boolean(value && value.trim().length > 0);
}
