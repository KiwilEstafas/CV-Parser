from pathlib import Path

import pytest

from app.services.pdf_reader import extract_text_from_pdf, extract_text_from_pdf_bytes


def test_extract_text_from_pdf_bytes_returns_text(sample_pdf_bytes: bytes) -> None:
    extracted_text = extract_text_from_pdf_bytes(sample_pdf_bytes)

    assert "Maria Paula Hernandez Garcia" in extracted_text
    assert "QA Engineer at Example Corp" in extracted_text


def test_extract_text_from_pdf_raises_for_missing_file() -> None:
    with pytest.raises(FileNotFoundError):
        extract_text_from_pdf(Path("C:/does/not/exist.pdf"))


def test_extract_text_from_pdf_bytes_raises_for_empty_bytes() -> None:
    with pytest.raises(ValueError):
        extract_text_from_pdf_bytes(b"")
