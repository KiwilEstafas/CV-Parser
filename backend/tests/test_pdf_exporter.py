from app.schemas.cv import CVData
from app.services.pdf_exporter import build_resume_html


def test_build_resume_html_uses_print_safe_timeline_markup() -> None:
    data = CVData.model_validate(
        {
            "name": "Laura Campos",
            "personal_info": {
                "full_name": "Laura Campos",
                "first_name": "Laura",
                "last_name": "Campos",
            },
            "summary": "Ingeniera full stack.",
            "contact": {
                "email": "laura@example.com",
                "phone": "+506 8888-8888",
                "location": "San Jose, Costa Rica",
                "linkedin": "linkedin.com/in/laura",
                "website": "laura.dev",
            },
            "experience": [
                {
                    "company": "Example Corp",
                    "role": "Frontend Engineer",
                    "start_date": "2022",
                    "end_date": "2024",
                    "highlights": [
                        "Built design system components.",
                        "Improved candidate profile flows.",
                        "Documented the rollout for support teams.",
                    ],
                }
            ],
            "education": [],
            "skills": ["React", "TypeScript"],
            "warnings": [],
        }
    )

    html = build_resume_html(data)

    assert "page-break-inside: avoid;" in html
    assert "break-inside: avoid-page;" in html
    assert 'class="page-end-spacer"' in html
    assert "Documented the rollout for support teams." in html


def test_build_resume_html_keeps_spanish_accents_in_labels() -> None:
    data = CVData.model_validate(
        {
            "name": "Laura Campos",
            "personal_info": {
                "full_name": "Laura Campos",
            },
            "summary": "Perfil con énfasis en atención al cliente.",
            "contact": {
                "email": "laura@example.com",
                "phone": "+506 8888-8888",
                "location": "San José, Costa Rica",
                "linkedin": "linkedin.com/in/laura",
                "website": "laura.dev",
            },
            "experience": [],
            "education": [],
            "skills": [],
            "warnings": [],
        }
    )

    html = build_resume_html(data)

    assert "Educación" in html
    assert "Teléfono" in html
    assert "Ubicación" in html
    assert "No se detectó experiencia laboral en este CV." in html
    assert "No se detectó educación en este CV." in html
