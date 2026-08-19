from __future__ import annotations
import asyncio
from html import escape
from pathlib import Path
from playwright.sync_api import Error as PlaywrightError
from playwright.sync_api import sync_playwright
from app.schemas.cv import CVData, EducationItem, ExperienceItem

BASE_DIR = Path(__file__).resolve().parents[2]
TEMP_DIR = BASE_DIR / "tmp"


class PdfExportError(RuntimeError):
    """Raised when the PDF export pipeline fails."""


async def generate_resume_pdf(data: CVData) -> bytes:
    html = build_resume_html(data)
    TEMP_DIR.mkdir(parents=True, exist_ok=True)
    return await asyncio.to_thread(_render_resume_pdf_sync, html)


def _render_resume_pdf_sync(html: str) -> bytes:
    with sync_playwright() as playwright:
        try:
            browser = playwright.chromium.launch()
        except PlaywrightError as error:
            raise PdfExportError(
                "No se pudo iniciar Chromium para exportar el PDF."
            ) from error

        try:
            page = browser.new_page()
            page.set_content(html, wait_until="load")
            page.emulate_media(media="screen")

            return page.pdf(
                format="A4",
                margin={
                    "top": "0",
                    "right": "0",
                    "bottom": "0",
                    "left": "0",
                },
                print_background=True,
                prefer_css_page_size=True,
            )
        except PlaywrightError as error:
            raise PdfExportError("No se pudo renderizar el PDF del CV.") from error
        finally:
            browser.close()


def build_resume_html(data: CVData) -> str:
    profile_name = escape(get_profile_name(data))
    summary = (
        escape(data.summary.strip())
        if has_text(data.summary)
        else escape("No se detectó un resumen profesional en este CV.")
    )
    contact_items = build_contact_items(data)
    skills_markup = build_skills_markup(data)
    experience_markup = build_experience_markup(data.experience)
    education_markup = build_education_markup(data.education)

    return f"""<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{profile_name}</title>
    <style>
      @page {{
        size: A4;
        margin: 0;
      }}

      * {{
        box-sizing: border-box;
      }}

      html, body {{
        margin: 0;
        padding: 0;
        background: #f8f4f1;
        color: #262626;
        font-family: "Segoe UI", "Trebuchet MS", sans-serif;
      }}

      body {{
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }}

      .page {{
        width: 210mm;
        margin: 0 auto;
        padding: 14mm 14mm 18mm;
        background: #f8f4f1;
      }}

      .document {{
        display: block;
      }}

      .document > * + * {{
        margin-top: 22px;
      }}

      .hero {{
        display: block;
      }}

      .hero > * + * {{
        margin-top: 12px;
      }}

      .profile-label, .contact-label {{
        margin: 0;
        text-transform: uppercase;
        letter-spacing: 0.18em;
        font-size: 10px;
        color: rgba(38, 38, 38, 0.72);
      }}

      .profile-name {{
        margin: 0;
        font-family: Georgia, "Times New Roman", serif;
        font-size: 38px;
        line-height: 0.95;
        color: #262626;
      }}

      .summary {{
        margin: 0;
        padding: 14px 16px;
        border-radius: 18px;
        background: #ffffff;
        color: rgba(38, 38, 38, 0.78);
        line-height: 1.6;
      }}

      .info-grid {{
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
      }}

      .info-field {{
        display: grid;
        gap: 8px;
        padding: 16px 18px;
        border: 1px solid rgba(38, 38, 38, 0.1);
        border-radius: 18px;
        background: #f1eeed;
      }}

      .contact-label {{
        display: block;
      }}

      .info-field-value,
      .info-field-link {{
        color: #262626;
        font-weight: 600;
        line-height: 1.55;
        text-decoration: none;
        word-break: break-word;
      }}

      .info-field-link {{
        color: #56695e;
        text-decoration: underline;
      }}

      .band {{
        display: grid;
        gap: 16px;
        padding: 22px 32px 24px;
        border-top: 1px solid rgba(38, 38, 38, 0.1);
        border-bottom: 1px solid rgba(38, 38, 38, 0.1);
        background: #edf1ed;
      }}

      .section-title {{
        margin: 0;
        color: #262626;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.22em;
        text-transform: uppercase;
      }}

      .skill-cloud {{
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }}

      .skill-pill {{
        display: inline-flex;
        align-items: center;
        min-height: 38px;
        padding: 0 16px;
        border: 1px solid rgba(38, 38, 38, 0.1);
        border-radius: 999px;
        background: #ffffff;
        color: #262626;
        font-weight: 700;
      }}

      .main-stack {{
        display: block;
      }}

      .career-section,
      .education-section {{
        padding: 28px 32px 32px;
        position: relative;
        z-index: 1;
      }}

      .education-section {{
        margin-top: 28px;
        padding-top: 32px;
        border-top: 1px solid rgba(38, 38, 38, 0.1);
        background: #f8f4f1;
      }}

      .timeline-list {{
        position: relative;
        display: block;
      }}

      .timeline-list::before {{
        content: "";
        position: absolute;
        top: 8px;
        bottom: 8px;
        left: 88px;
        width: 1px;
        background: rgba(38, 38, 38, 0.12);
      }}

      .timeline-entry {{
        position: relative;
        display: block;
        min-height: 52px;
        padding-left: 88px;
        page-break-inside: avoid;
        break-inside: avoid;
        break-inside: avoid-page;
      }}

      .timeline-entry + .timeline-entry {{
        margin-top: 24px;
      }}

      .timeline-entry::before {{
        content: "";
        position: absolute;
        top: 9px;
        left: 84px;
        width: 9px;
        height: 9px;
        border: 2px solid #f8f4f1;
        border-radius: 999px;
        background: #9eb2a4;
      }}

      .timeline-year {{
        position: absolute;
        top: 2px;
        left: 0;
        width: 64px;
        color: rgba(38, 38, 38, 0.54);
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }}

      .timeline-body {{
        display: block;
        padding-left: 26px;
      }}

      .timeline-body > * + * {{
        margin-top: 8px;
      }}

      .entry-heading {{
        margin: 0;
        color: #262626;
        font-size: 16px;
      }}

      .timeline-role,
      .timeline-period,
      .timeline-highlights,
      .card-copy,
      .empty-copy {{
        margin: 0;
        color: rgba(38, 38, 38, 0.72);
        line-height: 1.6;
      }}

      .timeline-period,
      .card-period {{
        font-size: 13px;
        color: rgba(38, 38, 38, 0.54);
      }}

      .timeline-highlights {{
        margin-bottom: 0;
        padding-left: 18px;
      }}

      .timeline-highlights li + li {{
        margin-top: 8px;
      }}

      .stack-list {{
        display: block;
      }}

      .stack-list > * + * {{
        margin-top: 12px;
      }}

      .entry-card,
      .empty-card {{
        padding: 18px;
        border: 1px solid rgba(38, 38, 38, 0.1);
        border-radius: 22px;
        background: #ffffff;
        page-break-inside: avoid;
        break-inside: avoid;
        break-inside: avoid-page;
      }}

      .entry-card {{
        border-left: 4px solid rgba(158, 178, 164, 0.32);
      }}

      .card-title {{
        margin: 0;
        color: #262626;
        font-size: 16px;
      }}

      .card-stack {{
        display: grid;
        gap: 6px;
      }}

      .page-end-spacer {{
        height: 6mm;
      }}

      @media print {{
        .page {{
          margin: 0;
        }}
      }}
    </style>
  </head>
  <body>
    <main class="page">
      <article class="document">
        <header class="hero">
          <p class="profile-label">Perfil</p>
          <h1 class="profile-name">{profile_name}</h1>
          <p class="summary">{summary}</p>
        </header>

        <section class="info-grid">
          {contact_items}
        </section>

        <section class="band">
          <h2 class="section-title">Habilidades</h2>
          {skills_markup}
        </section>

        <section class="main-stack">
          <div class="career-section">
            <h2 class="section-title">Experiencia</h2>
            {experience_markup}
          </div>

          <section class="education-section">
            <h2 class="section-title">Educación</h2>
            {education_markup}
          </section>
        </section>

        <div class="page-end-spacer" aria-hidden="true"></div>
      </article>
    </main>
  </body>
</html>
"""


def build_contact_items(data: CVData) -> str:
    items = [
        (
            "Correo",
            data.contact.email,
            create_contact_href("email", data.contact.email),
            data.contact.email,
        ),
        ("Teléfono", data.contact.phone, None, data.contact.phone),
        ("Ubicación", data.contact.location, None, data.contact.location),
        (
            "LinkedIn",
            data.contact.linkedin,
            create_contact_href("linkedin", data.contact.linkedin),
            normalize_external_url(data.contact.linkedin),
        ),
        (
            "Sitio web",
            data.contact.website,
            create_contact_href("website", data.contact.website),
            normalize_external_url(data.contact.website),
        ),
    ]

    markup: list[str] = []

    for label, value, href, print_value in items:
        text = escape(value.strip()) if has_text(value) else "Sin dato"
        value_markup = (
            f'<a class="info-field-link" href="{escape(href, quote=True)}">{escape((print_value or value or "").strip())}</a>'
            if href and has_text(print_value or value)
            else f'<span class="info-field-value">{text}</span>'
        )
        markup.append(f"""
            <article class="info-field">
              <span class="contact-label">{escape(label)}</span>
              {value_markup}
            </article>
            """)

    return "".join(markup)


def build_skills_markup(data: CVData) -> str:
    if not data.skills:
        return '<div class="empty-card"><p class="empty-copy">No se detectaron habilidades en este CV.</p></div>'

    skills = "".join(
        f'<span class="skill-pill">{escape(skill)}</span>' for skill in data.skills
    )
    return f'<div class="skill-cloud">{skills}</div>'


def build_experience_markup(items: list[ExperienceItem]) -> str:
    if not items:
        return '<div class="empty-card"><p class="empty-copy">No se detectó experiencia laboral en este CV.</p></div>'

    entries = "".join(build_experience_entry(item) for item in items)
    return f'<div class="timeline-list">{entries}</div>'


def build_experience_entry(item: ExperienceItem) -> str:
    company = (
        escape(item.company.strip()) if has_text(item.company) else "Empresa pendiente"
    )
    role = escape(item.role.strip()) if has_text(item.role) else "Nueva experiencia"
    year = extract_year(item.start_date) or extract_year(item.end_date) or "Año"
    period = format_date_range(item.start_date, item.end_date)

    if item.highlights:
        highlights = "".join(
            f"<li>{escape(highlight)}</li>" for highlight in item.highlights
        )
        highlights_markup = f'<ul class="timeline-highlights">{highlights}</ul>'
    else:
        highlights_markup = (
            '<p class="timeline-role">Agrega logros o responsabilidades aquí.</p>'
        )

    period_markup = f'<p class="timeline-period">{escape(period)}</p>' if period else ""

    return f"""
    <article class="timeline-entry">
      <div class="timeline-year">{escape(str(year))}</div>
      <div class="timeline-body">
        <h3 class="entry-heading">{company}</h3>
        <p class="timeline-role">{role}</p>
        {period_markup}
        {highlights_markup}
      </div>
    </article>
    """


def build_education_markup(items: list[EducationItem]) -> str:
    if not items:
        return '<div class="empty-card"><p class="empty-copy">No se detectó educación en este CV.</p></div>'

    cards = "".join(build_education_card(item) for item in items)
    return f'<div class="stack-list">{cards}</div>'


def build_education_card(item: EducationItem) -> str:
    institution = (
        escape(item.institution.strip())
        if has_text(item.institution)
        else "Institución pendiente"
    )
    degree = escape(item.degree.strip()) if has_text(item.degree) else "Nueva formación"
    period = format_date_range(item.start_date, item.end_date)
    period_markup = (
        f'<span class="card-period">{escape(period)}</span>' if period else ""
    )

    return f"""
    <article class="entry-card">
      <div class="card-stack">
        <h3 class="card-title">{institution}</h3>
        <p class="card-copy">{degree}</p>
        {period_markup}
      </div>
    </article>
    """


def get_profile_name(data: CVData) -> str:
    personal_name = (
        data.name
        or data.personal_info.full_name
        or " ".join(
            part
            for part in [data.personal_info.first_name, data.personal_info.last_name]
            if has_text(part)
        )
    )
    return personal_name.strip() if has_text(personal_name) else "Nombre del candidato"


def create_contact_href(
    kind: str,
    value: str | None,
) -> str | None:
    if not has_text(value):
        return None

    trimmed_value = value.strip()

    if kind == "email":
        return f"mailto:{trimmed_value}"

    return normalize_external_url(trimmed_value)


def normalize_external_url(value: str | None) -> str | None:
    if not has_text(value):
        return None

    trimmed_value = value.strip()
    return (
        trimmed_value
        if trimmed_value.startswith(("http://", "https://"))
        else f"https://{trimmed_value}"
    )


def format_date_range(start_date: str | None, end_date: str | None) -> str:
    start_label = format_date_label(start_date)
    end_label = format_date_label(end_date)

    if start_label and end_label:
        return f"{start_label} - {end_label}"

    return start_label or end_label or ""


def format_date_label(value: str | None) -> str | None:
    if not has_text(value):
        return None

    trimmed_value = value.strip()

    if trimmed_value.lower() in {"actualidad", "presente", "current", "present"}:
        return "Actualidad"

    import re

    month_match = re.fullmatch(r"(\d{4})-(0[1-9]|1[0-2])", trimmed_value)

    if month_match:
        month_labels = [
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
        ]
        year, month = month_match.groups()
        return f"{month_labels[int(month) - 1]} {year}"

    if re.fullmatch(r"(19|20)\d{2}", trimmed_value):
        return trimmed_value

    return trimmed_value


def extract_year(value: str | None) -> str | None:
    if not has_text(value):
        return None

    import re

    match = re.search(r"\b(19|20)\d{2}\b", value or "")
    return match.group(0) if match else None


def has_text(value: str | None) -> bool:
    return bool(value and value.strip())
