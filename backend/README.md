# Backend

FastAPI service for file upload, text extraction, structured CV parsing, and final PDF generation.

## Current Responsibilities

- Accept CV uploads
- Extract PDF text
- Normalize parsed data into a shared schema
- Return warnings for missing or uncertain fields
- Generate the final downloadable PDF from structured `CVData`
- Keep the exported PDF aligned with the redesigned preview content and section labels

## Current Routes

- `POST /api/parse` for PDF parsing
- `POST /api/export-pdf` for final PDF export

## Run Locally

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m playwright install chromium
uvicorn app.main:app --reload
```

## Dependencies

- `PyMuPDF` is the library used for PDF parsing.
- `playwright` is used to render the final PDF export through Chromium.
- Manual parser install command: `pip install pymupdf`
- Project install command: `pip install -r requirements.txt`
- Browser install command for PDF export: `python -m playwright install chromium`

## Run Tests

```bash
.\.venv\Scripts\python.exe -m pytest
```

For the PDF exporter only:

```bash
.\.venv\Scripts\python.exe -m pytest backend/tests/test_pdf_exporter.py
```
