# CV Parser

CV Parser is a full-stack challenge built with React and FastAPI.

A user uploads a PDF resume, the backend extracts raw text, an LLM maps that text into a shared CV schema, the frontend renders the result in a redesigned profile layout, and the final edited version can be exported as a downloadable PDF.

## Goal

Upload a CV in PDF format, extract structured data, and present it in a redesigned profile layout that can be downloaded from the app.

## Live Demo

Production URL: https://cv-parser-q360.onrender.com/

This app is deployed on Render's free tier, so the first request can take a little longer while the service wakes up.

## Stack

- Frontend: React + TypeScript + Vite
- Backend: FastAPI + Pydantic
- PDF extraction target: PyMuPDF
- PDF export target: Playwright + Chromium
- Deployment target: Render as a single Docker web service

## Prerequisites

Install these tools before running the project:

- Node.js 20 or newer
- npm 10 or newer
- Python 3.11 or newer

## Architecture

- Frontend: React + TypeScript + Vite
- Backend: FastAPI + Pydantic
- Parsing pipeline: PyMuPDF extracts text, a cleaner normalizes it, and an LLM returns structured JSON validated against a shared `CVData` schema
- Export pipeline: the backend renders HTML from `CVData` and uses Playwright + Chromium to generate the final PDF
- Deployment: a single Docker service, with FastAPI serving both the API and the built frontend

### Why use an LLM for parsing?

Using an LLM made the resume-to-structure step much simpler than maintaining a large set of hand-written parsing rules. It also made it easier to support both Spanish and English CVs with the same flow.

One limitation is that using a free model such as `openai/gpt-oss-20b:free` can make parsing slower and more dependent on provider availability or traffic at a given moment. In this implementation, the parsing request is sent through OpenRouter, which offers several free models from different providers.

### Why Python for the backend?

Python was a practical choice for the backend because it has a strong ecosystem for PDF processing and text extraction. Libraries such as PyMuPDF made it straightforward to analyze PDF content and build the parsing pipeline quickly.

### Why React and TypeScript for the frontend?

I chose React because I already had experience with it, which helped me move faster when building and iterating on the UI. I also preferred TypeScript over plain JavaScript because static typing provides better guardrails, improves maintainability, and makes state-heavy UI code easier to manage.

## Dependencies

### Frontend

Current frontend dependencies:

- `lottie-react`
- `lucide-react`
- `react`
- `react-dom`
- `vite`
- `typescript`
- `@vitejs/plugin-react`
- `@types/react`
- `@types/react-dom`

Install them with:

```bash
cd frontend
npm install
```

### Backend

Current backend dependencies:

- `fastapi`
- `uvicorn[standard]`
- `pydantic`
- `python-multipart`
- `PyMuPDF` for PDF text extraction
- `playwright` for final PDF generation

Install them with:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m playwright install chromium
```

If you want to install the PDF parser manually first, the package command is:

```bash
pip install pymupdf
```

## Production Deployment

The app is configured to deploy as a single public service:

- FastAPI serves the API under `/api/*`
- FastAPI also serves the built React app from `frontend/dist`
- Render builds everything from the root `Dockerfile`
- `render.yaml` provisions one public web service with a `/healthz` health check

Required production environment variables:

- `OPENROUTER_API_KEY`

Optional environment variables:

- `CORS_ORIGINS` for local split-origin development
- `VITE_API_BASE_URL` only if you want the frontend to call a different API origin at build time

## Repository Structure

```text
.
|-- backend/
|   |-- app/
|   |   |-- api/
|   |   |   `-- routes/
|   |   |-- schemas/
|   |   |-- services/
|   |   `-- main.py
|   |-- tests/
|   |-- requirements.txt
|   `-- README.md
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- components/
|   |   |-- config/
|   |   |-- i18n/
|   |   |-- styles/
|   |   |-- test/
|   |   |-- types/
|   |   `-- utils/
|   |-- index.html
|   |-- package.json
|   |-- tsconfig.json
|   |-- vite.config.mjs
|   `-- README.md
`-- .env.example
```

## Implemented Features

- PDF upload validation by file type and size
- Resume parsing into a shared structured `CVData` schema
- Redesigned profile preview with inline editing for summary, contact, skills, experience, and education
- Live validation for phone numbers and date ranges
- Server-side PDF export with text and clickable links
- Automated frontend and backend test coverage

## Local Development

### 1. Clone and prepare env vars

```bash
copy .env.example .env
```

Update the values as needed. For now, the most important one is:

- `OPENROUTER_API_KEY`

Optional:

- `OPENROUTER_MODEL` to override the default parsing model. During development, a free option such as `openai/gpt-oss-20b:free` can be used, but it may respond more slowly depending on traffic.
- `CORS_ORIGINS` for local split-origin development
- `VITE_API_BASE_URL` only if the frontend should call a different API origin

### 2. Run the frontend

In one terminal:

```bash
cd frontend
npm install
npm run dev
```

### 3. Run the backend

In a second terminal:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m playwright install chromium
uvicorn app.main:app --reload
```

### 4. Open the app

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`

## Current Flow

1. Upload a PDF CV from the frontend.
2. The frontend sends the file to `POST /api/parse`.
3. The backend returns structured `CVData`.
4. The frontend renders the redesigned profile preview.
5. The user can edit the profile inline and save the updated ordering/content in the same preview.
6. The frontend sends `CVData` to `POST /api/export-pdf`.
7. The backend generates and returns the final PDF file.

## Verification

Useful local checks:

- Frontend tests: `cd frontend && npm.cmd run test:run`
- Frontend type check: `cd frontend && .\node_modules\.bin\tsc.cmd --noEmit`
- Frontend production build: `cd frontend && npm.cmd run build`
- Backend tests: `cd backend && .\.venv\Scripts\python.exe -m pytest`

If PowerShell blocks `npm.ps1`, use `npm.cmd` instead of `npm`.

## Limitations

- The parser only works for PDF
- Works best with text-based PDFs; image-only scanned PDFs do not have OCR support yet
- Parsing depends on a valid `OPENROUTER_API_KEY` and external LLM availability
- When a free model is used through OpenRouter, parsing can be slower and more sensitive to traffic or temporary provider availability
- Profile edits are session-based and are not persisted in a database

## Potential improvements

- Add OCR support for scanned resumes
- Persistently save edited profiles
- Add end-to-end (E2E) tests for the entire workflow, from upload to export
- Expand frontend test coverage further
- Display parsing warnings more explicitly in the interface
- Improve the UX further to make the flow friendlier for first-time users
- Accept DOC or DOCX files in addition to PDF
- Offer multiple templates for the PDF layout
- Expand the current i18n structure to support additional languages

## AI Usage

Yes. I used AI as a development assistant during this challenge.

I used OpenAI Codex to help with:

- the initial project structure and file/folder organization
- the backend cleaner
- the base frontend visual direction, which I later refined and changed
- integrating Lottie animations
- converting the HTML layout into a PDF export flow
- drafting unit tests, which I then reviewed manually
- organizing UI strings with future internationalization in mind

I implemented the PDF extraction flow and the LLM parsing integration myself, using videos and official documentation, especially OpenRouter's documentation and examples.

I also used AI support for text internationalization so the project can be expanded more easily to multiple languages in the future.

All AI-assisted code was reviewed and adjusted before being kept in the project.
