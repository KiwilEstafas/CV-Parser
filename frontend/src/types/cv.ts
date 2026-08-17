export type PersonalInfo = {
  full_name?: string | null;
  first_name?: string | null;
  last_name?: string | null;
};

export type ContactInfo = {
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  linkedin?: string | null;
  website?: string | null;
};

export type ExperienceItem = {
  company?: string | null;
  role?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  highlights: string[];
};

export type EducationItem = {
  institution?: string | null;
  degree?: string | null;
  start_date?: string | null;
  end_date?: string | null;
};

export type CVData = {
  name?: string | null;
  personal_info: PersonalInfo;
  summary?: string | null;
  contact: ContactInfo;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: string[];
  warnings: string[];
};

export type ParseResponse = {
  success: boolean;
  data: CVData;
  warnings: string[];
  error?: string | null;
};

export type ExtraSectionKind = "skills" | "experience" | "education";
