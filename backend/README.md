# Backend

FastAPI service for file upload, text extraction, and structured CV parsing.

## Planned Responsibilities

- Accept CV uploads
- Extract PDF text
- Normalize parsed data into a shared schema
- Return warnings for missing or uncertain fields

## Run Locally

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Dependencies

- `PyMuPDF` is the library planned for PDF parsing in the MVP.
- Manual install command: `pip install pymupdf`
- Project install command: `pip install -r requirements.txt`
