# CV Parser

A monorepo for a CV parser challenge built with a React frontend and a FastAPI backend.

## Goal

Upload a CV in PDF format, extract structured data, and present it in a redesigned profile layout that can be downloaded from the app.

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
|   |-- vite.config.ts
|   `-- README.md
`-- .env.example
```

## Current Milestones

The current implementation includes:

- Monorepo structure
- React app shell
- FastAPI app shell
- PDF upload and parsing flow
- Redesigned profile preview in the frontend
- Inline profile editing for summary, contact, skills, experience, and education
- Live validation for phone numbers and date ranges while editing
- Month-and-year date inputs with current-month limits
- Backend-generated PDF export with text and links

## Local Development

### 1. Clone and prepare env vars

```bash
copy .env.example .env
```

Update the values as needed. For now, the most important one is:

- `VITE_API_BASE_URL=http://localhost:8000`
- `CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173`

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

Current useful checks:

- Frontend type check: `cd frontend && .\node_modules\.bin\tsc.cmd --noEmit`
- Frontend tests: `cd frontend && npm run test:run`
- Backend tests: `.\.venv\Scripts\python.exe -m pytest`

## Render Deployment Steps

1. Push this repository to GitHub.
2. In Render, create a new Blueprint or Web Service from the repo.
3. If using the Blueprint flow, Render will read `render.yaml`.
4. Add `OPENROUTER_API_KEY` in the Render dashboard.
5. Deploy and wait for `/healthz` to report healthy.
6. Open the generated public URL and test upload plus PDF download.

## Installation Notes

- The current MVP is still `PDF only`.
- The profile visual on the right side uses a Lottie animation rendered from `frontend/public/assets/Person - profile.json`.
- The frontend depends on `lottie-react` for animations and `lucide-react` for section/contact icons.
- The inline editor keeps changes in the frontend session and uses the latest saved profile state for PDF export.
- `PyMuPDF` is included in `backend/requirements.txt`.
- `playwright` is also included in `backend/requirements.txt`, but you still need to install Chromium locally with `python -m playwright install chromium`.
- The downloaded PDF layout is generated in `backend/app/services/pdf_exporter.py`.
- The frontend preview layout is rendered with `frontend/src/components/ResumeLayout.tsx`.
- Do not commit `.env`, `.venv`, `node_modules`, or build output folders.
