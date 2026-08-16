import sys
from pathlib import Path

import pymupdf
import pytest

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.append(str(BACKEND_ROOT))


@pytest.fixture
def sample_pdf_bytes() -> bytes:
    document = pymupdf.open()
    page = document.new_page()
    page.insert_text(
        (72, 72),
        "Maria Paula Hernandez Garcia\n"
        "maria@example.com\n"
        "Python React Testing\n"
        "Experience\nQA Engineer at Example Corp",
    )
    return document.tobytes()
