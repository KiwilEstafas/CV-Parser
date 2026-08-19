export const es = {
  app: {
    onlyPdfError: "Actualmente solo podemos procesar documentos PDF.",
    invalidPdfTypeError:
      "Este archivo no parece ser un PDF válido. Prueba con otro documento.",
    emptyFileError: "El archivo está vacío. Intenta con un PDF que contenga información.",
    fileTooLargeError:
      "El archivo excede nuestro límite de 5 MB. Intenta con una versión más ligera.",
    noFileUploadedError: "No se ha seleccionado ningún archivo para procesar.",
    invalidPayloadError: "No sentimos, no pudimos interpretar el contenido del CV.",
    invalidPdfContentError:
      "El PDF está vacío o no tiene una estructura válida para ser procesado.",
    unreadablePdfError:
      "El PDF está dañado o no se puede leer correctamente.",
    noReadableTextError:
      "No encontramos texto legible en ese PDF. Prueba con un archivo más limpio o con texto seleccionable.",
    genericParseError: "Ocurrió un error al analizar tu CV. Vuelve a intentarlo.",
    parseFallbackError:
      "No pudimos procesar el PDF. Intenta nuevamente con otro archivo.",
    exportFallbackError:
      "No pudimos generar el PDF en este momento. Intenta nuevamente.",
    downloadFallbackName: "perfil-cv",
  },
  upload: {
    title: "Analizador de CV y visualizador de perfiles",
    description:
      "Sube tu archivo en PDF y obtén una lectura estructurada que puedes editar, descargar y seguir enriqueciendo tu perfil para futuros trabajos.",
    loadingTitle: "Analizando CV...",
    loadingDescription:
      "Estamos procesando el documento y preparando la información.",
    readyTitle: "CV procesado",
    readyDescription:
      "Revisa la información del lado derecho o vuelve a subir otro PDF aquí mismo.",
    idleTitle: "Arrastra o sube tu CV aquí",
    idleDescription: "Por ahora, solo se acepta el formato PDF de hasta 5 MB.",
    errorTitle: "No pudimos procesar este archivo",
    selectFileButton: "Seleccionar archivo",
    replaceFileButton: "Subir otro CV",
    currentFileLabel: "Archivo actual",
    readyFallbackBadge: "Documento listo",
  },
  preview: {
    profileLabel: "Perfil",
    emptyProfileName: "Nombre del candidato",
    emptySummary:
      "La información extraída del PDF aparecerá aquí para que la revises antes de descargarla.",
    missingSummary: "No se detectó un resumen profesional en este CV.",
    educationIcon: "Ed",
    statePanel: {
      emptyTitle: "Tu perfil rediseñado aparecerá aquí",
      emptyDescription:
        "Sube un CV en PDF para ver el resumen visual, detectar secciones faltantes y revisar la información antes de continuar.",
      errorTitle: "No pudimos generar este perfil",
      errorDescription:
        "Revisa el error de carga en el lado izquierdo e intenta nuevamente con otro archivo o un PDF más limpio.",
      loadingTitle: "Preparando vista previa",
      loadingDescription:
        "Estamos procesando la extracción para convertir tu CV en este nuevo formato visual.",
    },
    contactLabels: {
      email: "Correo",
      phone: "Teléfono",
      location: "Ubicación",
      linkedin: "LinkedIn",
      website: "Sitio web",
    },
    contactPlaceholder(label: string) {
      return `Tu ${label.toLowerCase()} aparecerá aquí`;
    },
    sections: {
      skills: "Habilidades",
      experience: "Experiencia",
      education: "Educación",
    },
    editButton: "Editar perfil",
    finishEditingButton: "Guardar cambios",
    validationTitle: "Hay datos por corregir",
    validationDescription:
      "Corrige los campos marcados antes de terminar la edicion o descargar el PDF.",
    fieldLabels: {
      fullName: "Nombre completo",
      summary: "Resumen profesional",
      email: "Correo",
      phone: "Teléfono",
      location: "Ubicación",
      linkedin: "LinkedIn",
      website: "Sitio web",
      company: "Empresa",
      role: "Cargo",
      startDate: "Fecha de inicio",
      endDate: "Fecha de fin",
      institution: "Institución",
      degree: "Título o formación",
      highlight: "Logro o responsabilidad",
    },
    actions: {
      addSkill: "Agregar habilidad",
      addExperience: "Agregar experiencia",
      addEducation: "Agregar educación",
      addHighlight: "Agregar logro",
      removeSkill: "Eliminar habilidad",
      removeExperience: "Eliminar experiencia",
      removeEducation: "Eliminar educación",
      removeHighlight: "Eliminar logro",
    },
    validationMessages: {
      phoneInvalid:
        "El teléfono solo puede contener números, espacios, el signo + y paréntesis.",
      dateOrder:
        "La fecha de fin no puede ser anterior a la fecha de inicio.",
      startDateFuture:
        "La fecha de inicio no puede ser posterior a la fecha actual.",
      endDateFuture:
        "La fecha de fin no puede ser posterior a la fecha actual.",
    },
    emptySkillsTitle: "Aún sin habilidades detectadas",
    emptySkills: "Las habilidades detectadas o añadidas aparecerán en este bloque.",
    missingSkillsTitle: "No se detectaron habilidades",
    missingSkills: "No se encontraron habilidades en este CV.",
    emptyExperienceTitle: "Sin experiencia cargada todavía",
    emptyExperienceDescription:
      "Aquí se mostrarán los roles, empresas y logros más relevantes.",
    missingExperienceTitle: "No se detectó experiencia laboral",
    missingExperienceDescription:
      "No se halló experiencia laboral en este CV.",
    emptyEducationTitle: "Sin educación cargada todavía",
    emptyEducationDescription:
      "Los estudios, certificados o formación adicional se verán aquí.",
    missingEducationTitle: "No se detectó educación",
    missingEducationDescription: "No se encontró educación en este CV.",
    downloadButton: "Descargar documento",
    downloadingButton: "Descargando...",
    statusLabels: {
      entryIncomplete: "Datos incompletos",
      fieldMissing: "Sin dato",
      sectionMissing: "Faltan datos",
      summaryMissing: "Sin resumen",
    },
    reviewTitle: "Datos por revisar",
    reviewDescription:
      "Existen campos incompletos o no detectados. Es recomendable revisarlos antes de continuar.",
    warningMessages: {
      contact: "No se detectó información de contacto.",
      education: "No se encontró educación en el CV.",
      experience: "No se detectó experiencia laboral en el CV.",
      skills: "No se identificaron habilidades en el CV.",
      summary: "No se detectó un resumen profesional en el CV.",
    },
    infoFieldFallbacks: {
      experienceTitle: "Nueva experiencia",
      experienceCompany: "Empresa pendiente",
      educationTitle: "Nueva formación",
      educationInstitution: "Institución pendiente",
      datesPending: "Fechas por confirmar",
      timelineYearFallback: "Año",
      entryPlaceholder: "Agrega logros o responsabilidades aquí.",
    },
  },
  download: {
    fallbackName: "Sin nombre",
    noSummary: "Sin resumen disponible",
    noData: "Sin dato para mostrar",
    noSkills: "Sin habilidades para mostrar",
    noExperience: "Sin experiencia para mostrar",
    noEducation: "Sin educación para mostrar",
    roleFallback: "Rol",
    companyFallback: "Empresa",
    educationFallback: "Formación",
    institutionFallback: "Institución",
    sections: {
      name: "Nombre",
      summary: "Resumen",
      contact: "Contacto",
      email: "Correo",
      phone: "Teléfono",
      location: "Ubicación",
      linkedin: "LinkedIn",
      website: "Sitio web",
      skills: "Habilidades",
      experience: "Experiencia",
      education: "Educación",
    },
  },
} as const;
