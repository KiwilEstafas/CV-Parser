export const es = {
  app: {
    onlyPdfError: "Por ahora solo podemos procesar archivos PDF.",
    invalidPayloadError: "No pudimos interpretar el contenido del CV.",
    genericParseError: "Ocurrio un error al procesar tu CV.",
    parseFallbackError:
      "No pudimos procesar el PDF. Intenta de nuevo con otro archivo.",
    downloadFallbackName: "perfil-cv",
  },
  upload: {
    title: "Analizador de CV y visor de perfiles",
    description:
      "Sube tu archivo en PDF y obten una lectura estructurada para editar, descargar y seguir enriqueciendo tu perfil para futuros trabajos.",
    loadingTitle: "Analizando CV...",
    loadingDescription:
      "El LLM esta escaneando el documento y preparando la informacion.",
    readyTitle: "CV procesado",
    readyDescription:
      "Revisa la informacion del lado derecho o vuelve a cargar otro PDF aqui mismo.",
    idleTitle: "Arrastra o sube aca tu CV",
    idleDescription: "Por el momento solo se admite formato PDF.",
    selectFileButton: "Seleccionar archivo",
    replaceFileButton: "Subir otro CV",
    currentFileLabel: "Archivo actual",
    readyFallbackBadge: "Documento listo",
  },
  preview: {
    profileLabel: "Perfil",
    emptyProfileName: "Nombre del candidato",
    emptySummary:
      "La informacion extraida del PDF aparecera aqui para que la revises antes de descargarla.",
    contactLabels: {
      email: "Correo",
      phone: "Telefono",
      location: "Ubicacion",
      linkedin: "LinkedIn",
      website: "Sitio web",
    },
    contactPlaceholder(label: string) {
      return `Tu ${label.toLowerCase()} aparecera aqui`;
    },
    sections: {
      skills: "Skills",
      experience: "Experiencia",
      education: "Educacion",
    },
    emptySkills: "Las skills detectadas o anadidas se veran en este bloque.",
    emptyExperienceTitle: "Sin experiencia cargada todavia",
    emptyExperienceDescription:
      "Aqui apareceran los roles, empresas y logros mas relevantes.",
    emptyEducationTitle: "Sin educacion cargada todavia",
    emptyEducationDescription:
      "Los estudios, certificados o formacion adicional se veran aca.",
    downloadButton: "Descargar documento",
    warningsTitle: "Revisa estos detalles",
    infoFieldFallbacks: {
      experienceTitle: "Nueva experiencia",
      experienceCompany: "Empresa pendiente",
      educationTitle: "Nueva formacion",
      educationInstitution: "Institucion pendiente",
      datesPending: "Fechas por confirmar",
      entryPlaceholder: "Agrega logros o responsabilidades aqui.",
    },
  },
  download: {
    fallbackName: "Sin nombre",
    noSummary: "Sin resumen disponible",
    noData: "Sin dato",
    noSkills: "Sin skills",
    noExperience: "Sin experiencia",
    noEducation: "Sin educacion",
    roleFallback: "Rol",
    companyFallback: "Empresa",
    educationFallback: "Formacion",
    institutionFallback: "Institucion",
    sections: {
      name: "Nombre",
      summary: "Resumen",
      contact: "Contacto",
      email: "Correo",
      phone: "Telefono",
      location: "Ubicacion",
      linkedin: "LinkedIn",
      website: "Sitio web",
      skills: "Skills",
      experience: "Experiencia",
      education: "Educacion",
    },
  },
} as const;
