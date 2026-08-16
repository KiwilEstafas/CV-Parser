from unittest.mock import Mock, patch

import pytest

from app.services.resume_parser import parse_resume_from_pdf_bytes, parse_resume_text


def test_parse_resume_text_returns_structured_json() -> None:
    response_content = """
    {
      "name": "Maria Paula Hernandez Garcia",
      "personal_info": {
        "full_name": "Maria Paula Hernandez Garcia",
        "first_name": "Maria",
        "last_name": "Hernandez Garcia"
      },
      "summary": "QA engineer with frontend experience.",
      "contact": {
        "email": "maria@example.com",
        "phone": null,
        "location": "Costa Rica",
        "linkedin": null,
        "website": null
      },
      "experience": [],
      "education": [],
      "skills": ["Python", "React", "Testing"],
      "warnings": []
    }
    """

    mock_response = Mock()
    mock_response.choices = [Mock(message=Mock(content=response_content))]

    with patch("app.services.resume_parser.get_llm_client") as mock_get_client:
        mock_client = Mock()
        mock_client.chat.completions.create.return_value = mock_response
        mock_get_client.return_value = mock_client

        parsed_resume = parse_resume_text("Maria Paula Hernandez Garcia resume text", model="test-model")

    assert parsed_resume["name"] == "Maria Paula Hernandez Garcia"
    assert parsed_resume["contact"]["email"] == "maria@example.com"
    assert parsed_resume["skills"] == ["Python", "React", "Testing"]


def test_parse_resume_text_rejects_empty_cleaned_text() -> None:
    with pytest.raises(ValueError, match="not possible to extract any text"):
        parse_resume_text("   \n\t  ")


def test_parse_resume_from_pdf_bytes_reads_pdf_and_calls_parser(
    sample_pdf_bytes: bytes,
) -> None:
    response_content = """
    {
      "name": "Maria Paula Hernandez Garcia",
      "personal_info": {
        "full_name": "Maria Paula Hernandez Garcia",
        "first_name": "Maria",
        "last_name": "Hernandez Garcia"
      },
      "summary": null,
      "contact": {
        "email": "maria@example.com",
        "phone": null,
        "location": null,
        "linkedin": null,
        "website": null
      },
      "experience": [],
      "education": [],
      "skills": ["Python"],
      "warnings": []
    }
    """

    mock_response = Mock()
    mock_response.choices = [Mock(message=Mock(content=response_content))]

    with patch("app.services.resume_parser.get_llm_client") as mock_get_client:
        mock_client = Mock()
        mock_client.chat.completions.create.return_value = mock_response
        mock_get_client.return_value = mock_client

        parsed_resume = parse_resume_from_pdf_bytes(
            sample_pdf_bytes, model="test-model"
        )

    assert parsed_resume["name"] == "Maria Paula Hernandez Garcia"
    assert parsed_resume["skills"] == ["Python"]
