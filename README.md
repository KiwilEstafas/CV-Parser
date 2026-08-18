# CV Parser

A monorepo for a CV parser challenge built with a React frontend and a FastAPI backend.

## Goal

Upload a CV in PDF format, extract structured data, and present it in a redesigned profile layout that can be downloaded from the app.

## Stack

- Frontend: React + TypeScript + Vite
- Backend: FastAPI + Pydantic
- PDF extraction target: PyMuPDF
- PDF export target: Playwright + Chromium
- Deployment target: Vercel or Netlify for the frontend, Render or Railway for the backend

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
- Backend-generated PDF export with text and links

## Local Development

### 1. Clone and prepare env vars

```bash
copy .env.example .env
```

Update the values as needed. For now, the most important one is:

- `VITE_API_BASE_URL=http://localhost:8000`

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
5. The frontend sends `CVData` to `POST /api/export-pdf`.
6. The backend generates and returns the final PDF file.

## Installation Notes

- The current MVP is still `PDF only`.
- The profile visual on the right side uses a Lottie animation rendered from `frontend/public/assets/Person - profile.json`.
- The frontend depends on `lottie-react` for animations and `lucide-react` for section/contact icons.
- `PyMuPDF` is included in `backend/requirements.txt`.
- `playwright` is also included in `backend/requirements.txt`, but you still need to install Chromium locally with `python -m playwright install chromium`.
- The downloaded PDF layout is generated in `backend/app/services/pdf_exporter.py`.
- The frontend preview layout is rendered with `frontend/src/components/ResumeLayout.tsx`.
- Do not commit `.env`, `.venv`, `node_modules`, or build output folders.
