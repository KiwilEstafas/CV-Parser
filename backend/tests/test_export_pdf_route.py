from unittest.mock import AsyncMock, patch
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_export_pdf_route_returns_pdf_attachment() -> None:
    payload = {
        "data": {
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
            "experience": [],
            "education": [],
            "skills": ["React", "TypeScript"],
            "warnings": [],
        },
        "file_name": "laura-campos",
    }

    with patch(
        "app.api.routes.export_pdf.generate_resume_pdf",
        new=AsyncMock(return_value=b"%PDF-1.4 fake"),
    ):
        response = client.post("/api/export-pdf", json=payload)

    assert response.status_code == 200
    assert response.content == b"%PDF-1.4 fake"
    assert response.headers["content-type"] == "application/pdf"
    assert (
        response.headers["content-disposition"]
        == 'attachment; filename="laura-campos.pdf"'
    )
