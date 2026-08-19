# Backend

FastAPI service for file upload, PDF text extraction, structured CV parsing, and final PDF generation.

The backend accepts a PDF resume, extracts text with PyMuPDF, cleans that text, sends it to an LLM for structured parsing, validates the response against a shared schema, and generates the final downloadable PDF from the edited profile data.

## Current Routes

- `POST /api/parse` for PDF parsing
- `POST /api/export-pdf` for final PDF export

## Additional Route

- `GET /healthz` for health checks

## Environment Variables

Required:

- `OPENROUTER_API_KEY`

Optional:

- `OPENROUTER_MODEL`
- `CORS_ORIGINS`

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

## Parsing Flow

1. Receive PDF bytes from the upload request
2. Extract text with PyMuPDF
3. Clean whitespace and bullet formatting
4. Send the cleaned text to the LLM
5. Validate the parsed response against `CVData`

## Run Tests

```bash
.\.venv\Scripts\python.exe -m pytest
```

For the PDF exporter only:

```bash
.\.venv\Scripts\python.exe -m pytest backend/tests/test_pdf_exporter.py
```

## Windows Note

If pytest cannot create temporary directories because of local permissions, run:

```powershell
New-Item -ItemType Directory -Force .tmp | Out-Null
$env:TEMP = "$PWD\.tmp"
$env:TMP = "$PWD\.tmp"
.\.venv\Scripts\python.exe -m pytest --basetemp .\.tmp\pytest -o cache_dir=.\.tmp\.pytest_cache
