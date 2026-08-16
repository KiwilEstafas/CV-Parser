from unittest.mock import patch

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_parse_route_rejects_non_pdf_extension() -> None:
    response = client.post(
        "/api/parse",
        files={"file": ("resume.txt", b"hello", "text/plain")},
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Only PDF files are supported"


def test_parse_route_rejects_empty_file() -> None:
    response = client.post(
        "/api/parse",
        files={"file": ("resume.pdf", b"", "application/pdf")},
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Uploaded file is empty"


def test_parse_route_returns_structured_response(sample_pdf_bytes: bytes) -> None:
    parsed_payload = {
        "name": "Maria Paula Hernandez Garcia",
        "personal_info": {
            "full_name": "Maria Paula Hernandez Garcia",
            "first_name": "Maria",
            "last_name": "Hernandez Garcia",
        },
        "summary": "QA engineer with automation experience.",
        "contact": {
            "email": "maria@example.com",
            "phone": None,
            "location": "Costa Rica",
            "linkedin": None,
            "website": None,
        },
        "experience": [],
        "education": [],
        "skills": ["Python", "React"],
        "warnings": [],
    }

    with patch(
        "app.api.routes.parse.parse_resume_from_pdf_bytes", return_value=parsed_payload
    ):
        response = client.post(
            "/api/parse",
            files={"file": ("resume.pdf", sample_pdf_bytes, "application/pdf")},
        )

    body = response.json()

    assert response.status_code == 202
    assert body["success"] is True
    assert body["data"]["name"] == "Maria Paula Hernandez Garcia"
    assert body["data"]["skills"] == ["Python", "React"]


def test_parse_route_returns_422_when_parser_rejects_text(
    sample_pdf_bytes: bytes,
) -> None:
    with patch(
        "app.api.routes.parse.parse_resume_from_pdf_bytes",
        side_effect=ValueError(
            "It was not possible to extract any text from the provided PDF."
        ),
    ):
        response = client.post(
            "/api/parse",
            files={"file": ("resume.pdf", sample_pdf_bytes, "application/pdf")},
        )

    assert response.status_code == 422
