from pydantic import BaseModel, Field


class PersonalInfo(BaseModel):
    full_name: str | None = None
    first_name: str | None = None
    last_name: str | None = None


class ContactInfo(BaseModel):
    email: str | None = None
    phone: str | None = None
    location: str | None = None
    linkedin: str | None = None
    website: str | None = None


class ExperienceItem(BaseModel):
    company: str | None = None
    role: str | None = None
    start_date: str | None = None
    end_date: str | None = None
    highlights: list[str] = Field(default_factory=list)


class EducationItem(BaseModel):
    institution: str | None = None
    degree: str | None = None
    start_date: str | None = None
    end_date: str | None = None


class CVData(BaseModel):
    name: str | None = None
    personal_info: PersonalInfo = Field(default_factory=PersonalInfo)
    summary: str | None = None
    contact: ContactInfo = Field(default_factory=ContactInfo)
    experience: list[ExperienceItem] = Field(default_factory=list)
    education: list[EducationItem] = Field(default_factory=list)
    skills: list[str] = Field(default_factory=list)
    warnings: list[str] = Field(default_factory=list)


class ParseResponse(BaseModel):
    success: bool
    data: CVData
    warnings: list[str] = Field(default_factory=list)
    error: str | None = None


class ExportPdfRequest(BaseModel):
    data: CVData
    file_name: str | None = None
