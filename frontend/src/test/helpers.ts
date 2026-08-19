import type { CVData } from "../types/cv";

export const animationResponse = {
  fr: 60,
  ip: 0,
  layers: [],
  op: 60,
  v: "5.9.0",
};

export function createJsonResponse(
  data: unknown,
  init: ResponseInit = {},
) {
  return new Response(JSON.stringify(data), {
    headers: {
      "Content-Type": "application/json",
    },
    status: 200,
    ...init,
  });
}

export function createCvData(overrides: Partial<CVData> = {}): CVData {
  const baseData: CVData = {
    contact: {
      email: "juan@example.com",
      linkedin: "linkedin.com/in/juan",
      location: "San Jose, Costa Rica",
      phone: "+506 (8888) 8888",
      website: "juan.dev",
    },
    education: [
      {
        degree: "Ingenieria en Computacion",
        end_date: "2020",
        institution: "UCR",
        start_date: "2016",
      },
    ],
    experience: [
      {
        company: "ACME",
        end_date: "Actualidad",
        highlights: ["Lidero mejoras en la plataforma principal."],
        role: "Senior Developer",
        start_date: "2024",
      },
    ],
    name: "Juan Perez",
    personal_info: {
      first_name: "Juan",
      full_name: "Juan Perez",
      last_name: "Perez",
    },
    skills: ["React", "TypeScript"],
    summary: "Full Stack Engineer con experiencia en producto y arquitectura.",
    warnings: [],
  };

  return {
    ...baseData,
    ...overrides,
    contact: {
      ...baseData.contact,
      ...overrides.contact,
    },
    education: overrides.education
      ? overrides.education.map((item) => ({ ...item }))
      : baseData.education.map((item) => ({ ...item })),
    experience: overrides.experience
      ? overrides.experience.map((item) => ({
          ...item,
          highlights: [...item.highlights],
        }))
      : baseData.experience.map((item) => ({
          ...item,
          highlights: [...item.highlights],
        })),
    personal_info: {
      ...baseData.personal_info,
      ...overrides.personal_info,
    },
    skills: overrides.skills ? [...overrides.skills] : [...baseData.skills],
    warnings: overrides.warnings ? [...overrides.warnings] : [...baseData.warnings],
  };
}
